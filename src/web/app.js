/**
 * PrepForge — API-backed diagnostic client (Stage 2, Agent 07).
 *
 * Replaces the prototype's client-side scoring with calls to the server.
 * The visual contract is 06_UX/prototype.html (3 screens, forward-only, no
 * running score, confidence gate on the marked slots, informational timer).
 * No scoring, no correctness, and no answer keys live in this file: every
 * judgement comes from the API.
 *
 * Pure functions are exported for tests; the DOM wiring is mounted only when
 * a real document exists.
 */

/* ------------------------------ pure helpers ------------------------------ */

export function progressPercent(answered, total) {
  if (!Number.isFinite(answered) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((answered / total) * 100)));
}

export function formatTimer(ms) {
  const seconds = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  return `⏱ ${seconds}s`;
}

/** Confidence is mandatory exactly on slots the server marks requires_confidence. */
export function canAdvance({ optionId = null, confidence = null, requiresConfidence = false } = {}) {
  if (!optionId) return false;
  if (requiresConfidence) return confidence === "high" || confidence === "mid" || confidence === "low";
  return true;
}

/** Request body for POST /api/diagnostic/respond. time_ms is a positive integer. */
export function buildAnswerPayload({ question, optionId, confidence = null, elapsedMs = 0 }) {
  if (!question?.question_id) throw new Error("question is required");
  if (!optionId) throw new Error("optionId is required");
  const payload = {
    question_id: question.question_id,
    selected_option_id: optionId,
    time_ms: Math.max(1, Math.min(30 * 60 * 1000, Math.round(Number(elapsedMs) || 0))),
  };
  if (question.requires_confidence) payload.confidence = confidence;
  return payload;
}

const ERROR_COPY = {
  not_found: "We lost this session. Start again — nothing is lost except this attempt.",
  out_of_order: "That answer arrived out of order. Reloading your current question…",
  already_answered: "That question was already saved. Moving you to the next one.",
  session_closed: "This attempt is already complete.",
  rate_limited: "Slow down for a moment, then try again.",
  invalid_time: "That took an unexpected amount of time. Please try once more.",
  confidence_required: "Pick how confident you feel before continuing.",
  confidence_not_allowed: "This question does not use a confidence check.",
  incomplete: "The diagnostic isn't finished yet.",
  invalid_uuid: "Something went wrong with that answer. Please retry.",
  invalid_option: "That option doesn't belong to this question. Please pick again.",
  internal_error: "Something went wrong on our side. Please retry.",
};

export function describeApiError(status, body) {
  const code = body?.error;
  if (code && ERROR_COPY[code]) return { code, message: ERROR_COPY[code], recoverable: true };
  if (status === 422) return { code: "unprocessable", message: ERROR_COPY.incomplete, recoverable: true };
  if (status >= 500) return { code: "server", message: ERROR_COPY.internal_error, recoverable: true };
  if (status === 0 || status === undefined) {
    return { code: "network", message: "Can't reach the server. Check your connection and retry.", recoverable: true };
  }
  return { code: "unknown", message: "Something went wrong. Please retry.", recoverable: true };
}

/**
 * Profile payload → view model. The server never sends readiness, a score, or
 * dimension codes; this function must not invent one either.
 */
export function buildResultView(profile) {
  if (!profile) throw new Error("profile is required");
  const list = (items) =>
    (items ?? []).map((item) => ({
      title: item.area ?? "—",
      detail: item.evidence ?? item.why ?? "",
      ...(item.priority ? { priority: item.priority } : {}),
    }));

  return {
    disclaimer:
      profile.disclaimer ?? "Provisional. Based on one short diagnostic; more evidence needed.",
    strengths: list(profile.strengths),
    gaps: list(profile.probable_gaps),
    developing: list(profile.developing),
    calibration: profile.calibration_note ?? "",
    practice: (profile.recommended_practice ?? []).map((p) => ({
      title: p.area ?? "—",
      detail: `${p.count ?? 3} questions, ${p.mode ?? "practice"} mode${p.reason ? ` — ${p.reason}` : ""}`,
    })),
    progression: profile.progression ?? "After practice set, re-take to confirm gaps.",
  };
}

export const LABELS = Object.freeze({
  strengthsEmpty: "No clear strength yet from this short set — practise fundamentals and retake.",
  gapsEmpty: "No major gaps flagged — keep a light, mixed practice to stay sharp.",
  practiceEmpty: "Mixed refresher — 5 questions across your tested topics.",
  start: "Discover My Learning Profile →",
  resume: (slot) => `Resume — question ${slot} of 15`,
  viewProfile: "View my last profile →",
});

/* ------------------------------- DOM wiring ------------------------------- */

async function post(fetchImpl, url, body) {
  const res = await fetchImpl(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body ?? {}),
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { ok: res.ok, status: res.status, data };
}

export function mountApp(doc, fetchImpl = globalThis.fetch) {
  const $ = (id) => doc.getElementById(id);
  const state = { question: null, optionId: null, confidence: null, startAt: 0, timer: null, busy: false };

  const show = (id) => {
    for (const s of ["screen1", "screen2", "screen3", "screenLoading"]) {
      const el = $(s);
      if (el) el.classList.toggle("hidden", s !== id);
    }
    doc.defaultView?.scrollTo?.(0, 0);
  };

  /** Notices render inside whichever screen is visible (one per screen). */
  const visibleNotice = () => {
    for (const section of ["screenLoading", "screen1", "screen2", "screen3"]) {
      const el = $(section);
      if (el && !el.classList.contains("hidden")) return el.querySelector("[data-notice]");
    }
    return null;
  };

  const notice = (message, { retry = null } = {}) => {
    const box = visibleNotice();
    if (!box) return;
    box.textContent = "";
    box.appendChild(doc.createTextNode(message));
    if (retry) {
      const btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "linkbtn";
      btn.textContent = "Retry";
      btn.onclick = () => {
        box.classList.add("hidden");
        retry();
      };
      box.appendChild(btn);
    }
    box.classList.remove("hidden");
  };
  const clearNotice = () => {
    for (const el of doc.querySelectorAll("[data-notice]")) el.classList.add("hidden");
  };

  function stopTimer() {
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
  }

  function renderQuestion(session) {
    const q = session.question;
    if (!q) return finish();
    state.question = q;
    state.optionId = null;
    state.confidence = null;
    state.busy = false;

    $("qstyle").textContent = q.style;
    $("qtext").textContent = q.question_text;
    $("qtopic").textContent = q.topic;
    $("pcount").textContent = `Question ${q.slot} of ${session.total ?? 15}`;
    $("bar").style.width = `${progressPercent(q.slot - 1, session.total ?? 15)}%`;
    $("nextBtn").disabled = true;
    $("nextBtn").textContent = q.slot === (session.total ?? 15) ? "Finish →" : "Next →";
    $("conf").classList.toggle("hidden", !q.requires_confidence);

    const opts = $("opts");
    opts.textContent = "";
    q.options.forEach((option, index) => {
      const btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "opt";
      const key = doc.createElement("span");
      key.className = "k";
      key.textContent = ["A", "B", "C", "D"][option.position ?? index] ?? "?";
      btn.appendChild(key);
      btn.appendChild(doc.createTextNode(` ${option.text}`));
      btn.onclick = () => {
        for (const el of opts.querySelectorAll(".opt")) el.classList.remove("sel");
        btn.classList.add("sel");
        state.optionId = option.option_id;
        if (q.requires_confidence) $("conf").classList.remove("hidden");
        $("nextBtn").disabled = !canAdvance({
          optionId: state.optionId,
          confidence: state.confidence,
          requiresConfidence: q.requires_confidence,
        });
      };
      opts.appendChild(btn);
    });

    for (const btn of doc.querySelectorAll(".cbtn")) {
      btn.classList.remove("sel");
      btn.onclick = () => {
        for (const el of doc.querySelectorAll(".cbtn")) el.classList.remove("sel");
        btn.classList.add("sel");
        state.confidence = btn.dataset.c;
        $("nextBtn").disabled = !canAdvance({
          optionId: state.optionId,
          confidence: state.confidence,
          requiresConfidence: q.requires_confidence,
        });
      };
    }

    state.startAt = Date.now();
    $("qtime").textContent = formatTimer(0);
    stopTimer();
    state.timer = setInterval(() => {
      $("qtime").textContent = formatTimer(Date.now() - state.startAt);
    }, 500);

    clearNotice();
    show("screen2");
  }

  async function submitAnswer() {
    if (state.busy || !state.question) return;
    state.busy = true;
    $("nextBtn").disabled = true;
    const elapsed = Date.now() - state.startAt;
    const payload = buildAnswerPayload({
      question: state.question,
      optionId: state.optionId,
      confidence: state.confidence,
      elapsedMs: elapsed,
    });

    let result;
    try {
      result = await post(fetchImpl, "/api/diagnostic/respond", payload);
    } catch {
      state.busy = false;
      $("nextBtn").disabled = false;
      return notice("Can't reach the server. Your answer was not saved — please retry.", {
        retry: submitAnswer,
      });
    }

    if (!result.ok) {
      const error = describeApiError(result.status, result.data);
      state.busy = false;
      $("nextBtn").disabled = false;
      if (error.code === "session_closed" || error.code === "already_answered" || error.code === "out_of_order") {
        return sync();
      }
      return notice(error.message, { retry: submitAnswer });
    }

    stopTimer();
    if (result.data.question) renderQuestion(result.data);
    else finish();
  }

  async function finish() {
    stopTimer();
    show("screenLoading");
    let result;
    try {
      result = await post(fetchImpl, "/api/diagnostic/complete", {});
    } catch {
      show("screen2");
      return notice("Can't reach the server to build your profile. Please retry.", { retry: finish });
    }
    if (!result.ok) {
      show("screen2");
      const error = describeApiError(result.status, result.data);
      return notice(error.message, { retry: finish });
    }
    renderResult(result.data.profile);
  }

  function renderResult(profile) {
    const view = buildResultView(profile);
    $("disclaimer").textContent = view.disclaimer;

    const strengths = $("strengths");
    strengths.textContent = "";
    if (view.strengths.length) {
      for (const item of view.strengths) strengths.appendChild(card("strength", item.title, item.detail));
    } else {
      strengths.appendChild(emptyLine(LABELS.strengthsEmpty));
    }

    const gaps = $("gaps");
    gaps.textContent = "";
    if (view.gaps.length) {
      for (const item of view.gaps) gaps.appendChild(card("gap", item.title, item.detail));
    } else {
      gaps.appendChild(emptyLine(LABELS.gapsEmpty));
    }

    const developing = $("developing");
    developing.textContent = "";
    const developingBlock = $("developingWrap");
    if (view.developing.length) {
      developingBlock?.classList.remove("hidden");
      for (const item of view.developing) developing.appendChild(card("dev", item.title, item.detail));
    } else if (developingBlock) {
      developingBlock.classList.add("hidden");
    }

    $("calib").textContent = view.calibration;

    const practice = $("practice");
    practice.textContent = "";
    if (view.practice.length) {
      view.practice.forEach((item, index) => {
        const row = doc.createElement("div");
        row.className = "pr";
        const strong = doc.createElement("b");
        strong.textContent = `${index + 1}. ${item.title}`;
        row.appendChild(strong);
        const span = doc.createElement("span");
        span.textContent = ` — ${item.detail}`;
        row.appendChild(span);
        practice.appendChild(row);
      });
    } else {
      practice.appendChild(emptyLine(LABELS.practiceEmpty));
    }

    $("progression").textContent = view.progression;
    show("screen3");
  }

  function card(kind, title, detail) {
    const wrap = doc.createElement("div");
    wrap.className = kind;
    const dot = doc.createElement("span");
    dot.className = "dot";
    wrap.appendChild(dot);
    const body = doc.createElement("div");
    const tt = doc.createElement("div");
    tt.className = "tt";
    tt.textContent = title;
    const td = doc.createElement("div");
    td.className = "td";
    td.textContent = detail;
    body.appendChild(tt);
    body.appendChild(td);
    wrap.appendChild(body);
    return wrap;
  }

  function emptyLine(text) {
    const p = doc.createElement("div");
    p.className = "td";
    p.style.padding = "8px 0";
    p.textContent = text;
    return p;
  }

  async function start() {
    show("screenLoading");
    let result;
    try {
      result = await post(fetchImpl, "/api/diagnostic/start", {});
    } catch {
      show("screen1");
      return notice("Can't reach the server. Please retry.", { retry: start });
    }
    if (!result.ok) {
      show("screen1");
      return notice(describeApiError(result.status, result.data).message, { retry: start });
    }
    renderQuestion(result.data);
  }

  /** Re-syncs with the server after a stale tab / retry collision. */
  async function sync() {
    let res;
    try {
      res = await fetchImpl("/api/diagnostic/session", { credentials: "same-origin" });
    } catch {
      return notice("Can't reach the server. Please retry.", { retry: sync });
    }
    const data = await res.json().catch(() => null);
    if (!data || data.status === "none") {
      show("screen1");
      return notice("We lost this session. Start again when you're ready.");
    }
    clearNotice();
    if (data.status === "completed") return loadProfile();
    renderQuestion(data);
  }

  async function loadProfile() {
    show("screenLoading");
    const sessionRes = await fetchImpl("/api/diagnostic/session", { credentials: "same-origin" })
      .then((r) => r.json())
      .catch(() => null);
    if (!sessionRes?.profile_url) {
      show("screen1");
      return;
    }
    const res = await fetchImpl(sessionRes.profile_url, { credentials: "same-origin" }).catch(() => null);
    const profile = res && res.ok ? await res.json().catch(() => null) : null;
    if (!profile) {
      show("screen1");
      return notice("Couldn't load your last profile. Please start a new diagnostic.");
    }
    renderResult(profile);
  }

  /** Landing screen: offer resume/view when a session already exists. */
  async function checkExisting() {
    try {
      const res = await fetchImpl("/api/diagnostic/session", { credentials: "same-origin" });
      const data = await res.json();
      const wrap = $("resumeWrap");
      const btn = $("resumeBtn");
      if (!wrap || !btn) return;
      if (data.status === "in_progress") {
        btn.textContent = LABELS.resume(data.next_slot);
        btn.onclick = () => renderQuestion(data);
        wrap.classList.remove("hidden");
      } else if (data.status === "completed") {
        btn.textContent = LABELS.viewProfile;
        btn.onclick = loadProfile;
        wrap.classList.remove("hidden");
      }
    } catch {
      /* offline: the primary button reports the error instead */
    }
  }

  $("startBtn").onclick = start;
  $("nextBtn").onclick = submitAnswer;
  $("retakeBtn")?.addEventListener("click", start);
  $("practiceBtn").onclick = () =>
    doc.defaultView.alert(
      "Practice module planned (Agent 07 / Phase 11). This build stops at the profile."
    );

  if (doc.defaultView?.addEventListener) {
    doc.defaultView.addEventListener("pagehide", stopTimer);
    doc.defaultView.addEventListener("beforeunload", stopTimer);
  }

  checkExisting();
  return { state, renderQuestion, renderResult, start, checkExisting, destroy: stopTimer };
}

if (typeof document !== "undefined" && document.getElementById("startBtn")) {
  mountApp(document);
}
