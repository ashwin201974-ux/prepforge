/**
 * PrepForge — Deterministic scoring engine (server-side, pure functions).
 *
 * Port of 05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md §§2–3 and
 * 07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md §7, with DEC-PENDING-2
 * locked constants. No threshold changes. No AI. No dependencies.
 *
 * Core rule (DEC-004): the application computes objective metrics;
 * AI (deferred) would only interpret them. This module never invents
 * scores and never emits personality/IQ/clinical/mastery claims.
 *
 * Locked constants (DEC-PENDING-2):
 * - time ratios 1.3 / 1.8
 * - calibration adjustments -0.08 / +0.03
 * - gap cutoffs: D1<0.5, D1>=0.6 & D3<0.5, speedGap>=2, consistency drop>0.4
 * - evidence floor: answered>=12 AND accuracy>=0.40
 * - readiness computed but NEVER included in the learner-facing profile.
 *
 * Confidence mapping (framework §9, locked): high/mid = confident,
 * low = unsure. Overconfident = wrong + confident. Underconfident =
 * correct + unsure.
 *
 * Dimension counting:
 * - D1..D6, D8, D9: count primary + secondary signals.
 * - D7: derived from the three confidence slots (5,12,15) — n = number of
 *   confidence responses, correct = number correct among them. This matches
 *   the framework's D7 minimum of 3 signals (the confidence items).
 * - Q15 (primary D3 / secondary D4) therefore counts toward D3 and D4;
 *   its D7 evidence comes via the confidence slot.
 *
 * Note on claimed signal counts: 03b claims D1×4/D4×4, but dual counting
 * yields D1 n=5 (Q1,Q4,Q5,Q6-sec,Q9) and D4 n=5 (Q4-sec,Q7,Q11-sec,Q13-sec,
 * Q15-sec). Tests assert the computed values; the discrepancy is documented
 * in 07_ENGINEERING/AGENT_07_STAGE2_PROGRESS.md (D-04 follow-up, not a
 * threshold change).
 */

import { QUESTIONS, CONFIDENCE_SLOTS, MODEL_VERSION } from "./questions.js";

export const CONSTANTS = Object.freeze({
  TIME_EFFICIENT_RATIO: 1.3,
  TIME_SLOW_RATIO: 1.8,
  CAL_ADJ_OVERCONFIDENCE: -0.08,
  CAL_ADJ_UNDERCONFIDENCE: 0.03,
  GAP_D1_KNOWLEDGE_MAX: 0.5, // D1.acc < 0.5
  GAP_D1_APPLICATION_MIN: 0.6, // D1.acc >= 0.6
  GAP_D3_APPLICATION_MAX: 0.5, // D3.acc < 0.5
  GAP_SPEED_COUNT_MIN: 2, // SPEED_GAP >= 2
  GAP_CONSISTENCY_DROP_MIN: 0.4, // E_acc - H_acc > 0.4
  EVIDENCE_MIN_ANSWERED: 12,
  EVIDENCE_MIN_ACCURACY: 0.4,
  STRENGTH_TOPIC_ACC_MIN: 0.67, // prototype: >=0.67
  GAP_TOPIC_ACC_MAX: 0.5, // prototype: <0.5
  DEVELOPING_ACC_MIN: 0.5,
  DEVELOPING_ACC_MAX: 0.67, // [0.5, 0.67) — F-R5 band
});

export const DISCLAIMER =
  "Provisional. Based on one short diagnostic; more evidence needed.";
export const PROGRESSION =
  "After practice set, re-take to confirm gaps.";

/**
 * Classify one response by time ratio.
 * @param {{correct:boolean, timeMs:number, expectedMs:number, difficulty:string}} r
 * @returns {"EFFICIENT"|"NORMAL"|"SPEED_GAP"|"CAREFUL_HARD"|"SLOW_WRONG"|"WRONG_NORMAL"|"NO_EVIDENCE"}
 */
export function classifyTime({ correct, timeMs, expectedMs, difficulty }) {
  if (timeMs == null || expectedMs == null || expectedMs <= 0) return "NO_EVIDENCE";
  const ratio = timeMs / expectedMs;
  if (correct) {
    if (ratio <= CONSTANTS.TIME_EFFICIENT_RATIO) return "EFFICIENT";
    if (ratio <= CONSTANTS.TIME_SLOW_RATIO) return "NORMAL";
    // ratio > 1.8 and correct
    if (difficulty === "H") return "CAREFUL_HARD";
    return "SPEED_GAP"; // E or M
  }
  // wrong
  if (ratio > CONSTANTS.TIME_SLOW_RATIO) return "SLOW_WRONG";
  return "WRONG_NORMAL";
}

/**
 * Calibration from confidence responses (slots 5,12,15 only).
 * @param {Array<{correct:boolean, confidence:"high"|"mid"|"low"}>} confResponses
 */
export function computeCalibration(confResponses) {
  const isConfident = (c) => c === "high" || c === "mid";
  let overconfWrong = 0;
  let underconfCorrect = 0;
  const cells = confResponses.map(({ correct, confidence }) => {
    let cell;
    if (correct && isConfident(confidence)) cell = "calibrated_ok";
    else if (correct && confidence === "low") {
      cell = "underconfident";
      underconfCorrect += 1;
    } else if (!correct && isConfident(confidence)) {
      cell = "overconfident";
      overconfWrong += 1;
    } else {
      cell = "honest_uncertain";
    }
    return { correct, confidence, cell };
  });
  const flag =
    overconfWrong >= 2
      ? "overconfidence_pattern"
      : underconfCorrect >= 2
        ? "underconfidence_pattern"
        : "mixed/insufficient";
  return { flag, overconfWrong, underconfCorrect, cells };
}

/**
 * Gated readiness (F-R1). Returns null when evidence floor fails.
 * Internal only — never exposed in the learner profile (DEC-PENDING-2).
 */
export function computeReadiness({ answered, correctCount, calibrationFlag }) {
  const accuracy = answered > 0 ? correctCount / answered : 0;
  if (
    answered < CONSTANTS.EVIDENCE_MIN_ANSWERED ||
    accuracy < CONSTANTS.EVIDENCE_MIN_ACCURACY
  ) {
    return null;
  }
  const calAdj =
    calibrationFlag === "overconfidence_pattern"
      ? CONSTANTS.CAL_ADJ_OVERCONFIDENCE
      : calibrationFlag === "underconfidence_pattern"
        ? CONSTANTS.CAL_ADJ_UNDERCONFIDENCE
        : 0;
  const v = Math.min(1, Math.max(0, accuracy + calAdj));
  return Math.round(v * 100);
}

/**
 * Aggregate responses joined to question metadata.
 * @param {Array<{slot:number, correct:boolean, timeMs:number, confidence:null|"high"|"mid"|"low"}>} responses
 *   Server-computed `correct` (never client-supplied). Metadata is looked up
 *   from QUESTIONS by slot so callers cannot forge topic/difficulty/signals.
 */
export function computeAggregations(responses) {
  const bySlot = new Map(QUESTIONS.map((q) => [q.slot, q]));
  const enriched = responses.map((r) => {
    const q = bySlot.get(r.slot);
    if (!q) throw new Error(`Unknown slot: ${r.slot}`);
    return {
      slot: r.slot,
      topic: q.topic,
      difficulty: q.difficulty,
      expectedMs: q.expectedTimeSec * 1000,
      primary: q.primarySignal,
      secondary: q.secondarySignal,
      correct: r.correct,
      timeMs: r.timeMs,
      confidence: r.confidence ?? null,
      timeClass: classifyTime({
        correct: r.correct,
        timeMs: r.timeMs,
        expectedMs: q.expectedTimeSec * 1000,
        difficulty: q.difficulty,
      }),
    };
  });

  const answered = enriched.length;
  const correctCount = enriched.filter((r) => r.correct).length;
  const accuracy = answered > 0 ? correctCount / answered : 0;

  // topic_accuracy
  const topicMap = new Map();
  for (const r of enriched) {
    if (!topicMap.has(r.topic)) topicMap.set(r.topic, { n: 0, correct: 0 });
    const t = topicMap.get(r.topic);
    t.n += 1;
    if (r.correct) t.correct += 1;
  }
  const topicAccuracy = {};
  for (const [topic, v] of topicMap) {
    topicAccuracy[topic] = { n: v.n, correct: v.correct, acc: v.n > 0 ? v.correct / v.n : 0 };
  }

  // dimension (D1..D9)
  const dims = ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9"];
  const dimMap = new Map(dims.map((d) => [d, { n: 0, correct: 0 }]));
  for (const r of enriched) {
    for (const sig of [r.primary, r.secondary]) {
      if (!sig) continue;
      if (sig === "D7") continue; // D7 derived from confidence slots below
      const d = dimMap.get(sig);
      if (!d) continue;
      d.n += 1;
      if (r.correct) d.correct += 1;
    }
  }
  // D7 from confidence slots
  const confItems = enriched.filter((r) => CONFIDENCE_SLOTS.includes(r.slot));
  const d7 = dimMap.get("D7");
  d7.n = confItems.length;
  d7.correct = confItems.filter((r) => r.correct).length;

  const dimension = {};
  for (const d of dims) {
    const v = dimMap.get(d);
    if (v.n > 0) dimension[d] = { n: v.n, correct: v.correct, acc: v.correct / v.n };
  }

  // difficulty_perf
  const diffMap = { E: { n: 0, correct: 0 }, M: { n: 0, correct: 0 }, H: { n: 0, correct: 0 } };
  for (const r of enriched) {
    diffMap[r.difficulty].n += 1;
    if (r.correct) diffMap[r.difficulty].correct += 1;
  }
  const difficultyPerf = {};
  for (const k of ["E", "M", "H"]) {
    const v = diffMap[k];
    if (v.n > 0) difficultyPerf[k] = v.correct / v.n;
  }

  // time counts
  const time = {
    EFFICIENT: 0,
    NORMAL: 0,
    SPEED_GAP: 0,
    CAREFUL_HARD: 0,
    SLOW_WRONG: 0,
    WRONG_NORMAL: 0,
    slow_easy: 0, // F-R4: SPEED_GAP on difficulty E
  };
  for (const r of enriched) {
    time[r.timeClass] += 1;
    if (r.timeClass === "SPEED_GAP" && r.difficulty === "E") time.slow_easy += 1;
  }

  return {
    answered,
    correctCount,
    accuracy,
    completion: answered / 15,
    topicAccuracy,
    dimension,
    difficultyPerf,
    time,
    enriched,
  };
}

/**
 * Rule-based gap engine (locked cutoffs). All gaps are "probable".
 * F-R2 guard: consistency with H n<2 is labeled single-item evidence.
 */
export function computeGaps(aggregations) {
  const { dimension, time, difficultyPerf } = aggregations;
  const gaps = [];

  const d1 = dimension["D1"];
  const d3 = dimension["D3"];

  if (d1 && d1.acc < CONSTANTS.GAP_D1_KNOWLEDGE_MAX) {
    gaps.push({
      type: "knowledge_gap",
      evidence: { D1_acc: d1.acc, D1_n: d1.n, D1_correct: d1.correct },
      confidence: "probable",
    });
  }

  if (
    d1 &&
    d3 &&
    d1.acc >= CONSTANTS.GAP_D1_APPLICATION_MIN &&
    d3.acc < CONSTANTS.GAP_D3_APPLICATION_MAX
  ) {
    gaps.push({
      type: "application_gap",
      evidence: { D1_acc: d1.acc, D3_acc: d3.acc, D1_n: d1.n, D3_n: d3.n },
      confidence: "probable",
    });
  }

  if (time.SPEED_GAP >= CONSTANTS.GAP_SPEED_COUNT_MIN) {
    gaps.push({
      type: "speed_gap",
      evidence: { SPEED_GAP: time.SPEED_GAP, slow_easy: time.slow_easy },
      confidence: "probable",
    });
  }

  // Consistency: E vs H drop (H is Q15 only in MVP)
  const eAcc = difficultyPerf["E"];
  const hAcc = difficultyPerf["H"];
  if (eAcc != null && hAcc != null) {
    const drop = eAcc - hAcc;
    if (drop > CONSTANTS.GAP_CONSISTENCY_DROP_MIN) {
      // H n: count H items in enriched
      const hN = aggregations.enriched.filter((r) => r.difficulty === "H").length;
      gaps.push({
        type: "consistency_gap",
        evidence: { E_acc: eAcc, H_acc: hAcc, drop, H_n: hN },
        confidence: hN < 2 ? "based on a single hard item" : "based on multiple items",
      });
    }
  }

  return gaps;
}

/**
 * Evidence bundle (05 §4). Stored as evidence_json; future AI input.
 */
export function buildEvidenceBundle({ sessionId, setVersion, aggregations, calibration, gaps }) {
  const topicAcc = {};
  for (const [t, v] of Object.entries(aggregations.topicAccuracy)) topicAcc[t] = v.acc;
  return {
    schema_version: "1.0",
    model_version: MODEL_VERSION,
    set_version: setVersion,
    session_id: sessionId,
    objective: {
      topic_accuracy: topicAcc,
      dimension: aggregations.dimension,
      difficulty_perf: aggregations.difficultyPerf,
      time: {
        SPEED_GAP: aggregations.time.SPEED_GAP,
        CAREFUL_HARD: aggregations.time.CAREFUL_HARD,
        EFFICIENT: aggregations.time.EFFICIENT,
        NORMAL: aggregations.time.NORMAL,
        SLOW_WRONG: aggregations.time.SLOW_WRONG,
        slow_easy: aggregations.time.slow_easy,
      },
      calibration: {
        flag: calibration.flag,
        overconf_wrong: calibration.overconfWrong,
        underconf_correct: calibration.underconfCorrect,
      },
      gaps: gaps.map((g) => ({
        type: g.type,
        evidence: g.evidence,
        confidence: g.confidence,
      })),
    },
    constraints: {
      must_not_claim: ["personality", "IQ", "clinical", "mastery_confirmed"],
      language: "en-IN",
      tone: "coaching",
    },
  };
}

/**
 * Deterministic learner-facing profile (MVP, no AI).
 * NEVER includes readiness (DEC-PENDING-2). All gaps are "probable".
 */
export function buildProfile({ aggregations, calibration, gaps }) {
  const { topicAccuracy } = aggregations;

  // Strengths: topics >= 0.67 (prototype rule)
  const strengths = Object.entries(topicAccuracy)
    .filter(([, v]) => v.acc >= CONSTANTS.STRENGTH_TOPIC_ACC_MIN)
    .map(([area, v]) => ({
      area,
      evidence: `${v.correct}/${v.n} correct — probable strength. More evidence needed to confirm.`,
      acc: v.acc,
    }))
    .sort((a, b) => b.acc - a.acc)
    .map(({ area, evidence }) => ({ area, evidence }));

  // Topic gaps: topics < 0.5 (prototype rule)
  const topicGaps = Object.entries(topicAccuracy)
    .filter(([, v]) => v.acc < CONSTANTS.GAP_TOPIC_ACC_MAX)
    .map(([area, v]) => ({ area, acc: v.acc, n: v.n, correct: v.correct }))
    .sort((a, b) => a.acc - b.acc);

  // Developing band [0.5, 0.67) — F-R5
  const developing = Object.entries(topicAccuracy)
    .filter(
      ([, v]) =>
        v.acc >= CONSTANTS.DEVELOPING_ACC_MIN && v.acc < CONSTANTS.DEVELOPING_ACC_MAX
    )
    .map(([area, v]) => ({
      area,
      evidence: `${v.correct}/${v.n} correct — developing. Lowest areas are surfaced first.`,
    }))
    .sort((a, b) => a.area.localeCompare(b.area));

  // Probable gaps (learner-facing): topic gaps + non-knowledge dimension gaps.
  // Knowledge dimension gap is represented via topic gaps when present;
  // if D1 fires with no topic gap, emit a core-concepts entry.
  const probableGaps = [];
  for (const g of topicGaps) {
    probableGaps.push({
      type: "knowledge_gap",
      area: g.area,
      why: `${g.correct}/${g.n} correct in this topic — probable gap. Targeted practice recommended before reassessment.`,
      priority: "high",
    });
  }
  const hasKnowledgeGap = gaps.some((g) => g.type === "knowledge_gap");
  if (hasKnowledgeGap && topicGaps.length === 0) {
    const d1 = aggregations.dimension["D1"];
    probableGaps.push({
      type: "knowledge_gap",
      area: "Core concepts",
      why: `Conceptual accuracy ${d1.correct}/${d1.n} — probable knowledge gap.`,
      priority: "high",
    });
  }
  for (const g of gaps) {
    if (g.type === "knowledge_gap") continue; // already represented
    if (g.type === "application_gap") {
      probableGaps.push({
        type: "application_gap",
        area: "Applied problems",
        why: `Direct concepts stronger (D1 acc ${g.evidence.D1_acc.toFixed(2)}) but transfer weaker (D3 acc ${g.evidence.D3_acc.toFixed(2)}) — probable application gap.`,
        priority: "medium-high",
      });
    } else if (g.type === "speed_gap") {
      const slowEasyNote =
        g.evidence.slow_easy >= 2
          ? ` Slow even on easy items (${g.evidence.slow_easy}) — consider overthinking vs speed.`
          : "";
      probableGaps.push({
        type: "speed_gap",
        area: "Pace / efficiency",
        why: `${g.evidence.SPEED_GAP} slow responses on moderate/easy items — probable speed gap.${slowEasyNote}`,
        priority: "medium",
      });
    } else if (g.type === "consistency_gap") {
      probableGaps.push({
        type: "consistency_gap",
        area: "Harder / unfamiliar problems",
        why: `Easy accuracy ${g.evidence.E_acc.toFixed(2)} vs hard ${g.evidence.H_acc.toFixed(2)} (drop ${g.evidence.drop.toFixed(2)}) — probable consistency gap, ${g.confidence}.`,
        priority: "medium",
      });
    }
  }

  // Calibration note (templated, honest)
  let calibrationNote;
  if (calibration.flag === "overconfidence_pattern") {
    calibrationNote =
      "Heads-up: some incorrect answers came with high confidence. Slowing down to verify each step usually helps.";
  } else if (calibration.flag === "underconfidence_pattern") {
    calibrationNote =
      "You often doubted answers you actually got right. Trust your preparation — you know more than you think.";
  } else if (calibration.overconfWrong >= 1) {
    calibrationNote = `Heads-up: ${calibration.overconfWrong} incorrect answer${calibration.overconfWrong === 1 ? " came" : "s came"} with high confidence. Slowing down to verify each step usually helps.`;
  } else if (calibration.underconfCorrect >= 1) {
    calibrationNote = `You doubted ${calibration.underconfCorrect} answer${calibration.underconfCorrect === 1 ? "" : "s"} you actually got right. Trust your preparation — you know more than you think.`;
  } else {
    calibrationNote =
      "Your confidence tracked your accuracy well — a healthy signal.";
  }

  // Recommended practice (F-R8: speed vs knowledge distinguished)
  const recommendedPractice = [];
  const ordered = [...probableGaps].sort((a, b) => {
    const rank = { high: 0, "medium-high": 1, medium: 2 };
    return (rank[a.priority] ?? 9) - (rank[b.priority] ?? 9);
  });
  for (const g of ordered.slice(0, 3)) {
    recommendedPractice.push({
      area: g.area,
      count: 3,
      mode: g.type === "speed_gap" ? "timed" : "practice",
      reason: g.type === "speed_gap" ? "probable speed gap — timed practice" : "highest-priority gap",
    });
  }
  if (recommendedPractice.length === 0) {
    recommendedPractice.push(
      { area: "Mixed refresher", count: 5, mode: "practice", reason: "keep sharp across tested topics" },
      { area: "Timed Percentage", count: 2, mode: "timed", reason: "build pace" }
    );
  }

  return {
    disclaimer: DISCLAIMER,
    strengths:
      strengths.length > 0
        ? strengths
        : [
            {
              area: "Foundations",
              evidence: "No clear strength yet from this short set — practise fundamentals and retake.",
            },
          ],
    probable_gaps:
      probableGaps.length > 0
        ? probableGaps
        : [
            {
              type: "none",
              area: "No major gaps flagged",
              why: "Keep a light, mixed practice to stay sharp.",
              priority: "low",
            },
          ],
    developing,
    calibration_note: calibrationNote,
    recommended_practice: recommendedPractice,
    progression: PROGRESSION,
  };
}

/**
 * Full deterministic scoring for a completed session.
 * @param {{sessionId:string, setVersion:string, responses:Array}} input
 *   responses: [{slot, correct, timeMs, confidence}] — server-computed correct.
 * @returns {{complete:boolean, answered:number, readiness:number|null, evidence:object|null, profile:object|null}}
 */
export function scoreDiagnostic({ sessionId, setVersion, responses }) {
  const answered = responses.length;
  if (answered < 15) {
    return { complete: false, answered, readiness: null, evidence: null, profile: null };
  }
  const aggregations = computeAggregations(responses);
  const confResponses = aggregations.enriched
    .filter((r) => CONFIDENCE_SLOTS.includes(r.slot))
    .map((r) => ({ correct: r.correct, confidence: r.confidence }));
  const calibration = computeCalibration(confResponses);
  const gaps = computeGaps(aggregations);
  const readiness = computeReadiness({
    answered: aggregations.answered,
    correctCount: aggregations.correctCount,
    calibrationFlag: calibration.flag,
  });
  const evidence = buildEvidenceBundle({
    sessionId,
    setVersion,
    aggregations,
    calibration,
    gaps,
  });
  const profile = buildProfile({ aggregations, calibration, gaps });
  return { complete: true, answered, readiness, evidence, profile };
}
