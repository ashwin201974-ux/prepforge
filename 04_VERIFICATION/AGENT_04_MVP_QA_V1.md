# AGENT 04 — MVP QA V1
**Sentinel · Independent Verification Lab · PrepForge**
*Protocol: `AGENT_PROTOCOL.md` · Method standard: `04_VERIFICATION/QUESTION_QA_PROTOCOL.md`*
Date: 2026-12-08 · Branch: `arena/0479fa16-prepforge` (base `6a790f1`) · Status: **v1 issued for Product Owner review**
Principle: assume every artifact may be wrong; never silently fix — record, explain, propose. Sentinel proposes; Product Owners decide.

---

## 0. Scope, inputs, and method

### 0.1 Documents read (evidence base)
`PROJECT_CONSTITUTION.md` · `CURRENT_STATE.md` · `DECISIONS.md` · `TASK_BOARD.md` · `AGENT_PROTOCOL.md` · `AGENT_REGISTRY.md` · `04_VERIFICATION/QUESTION_QA_PROTOCOL.md` (prior audit) · `02_ASSESSMENT/LEARNING_DIAGNOSTIC_FRAMEWORK.md` · `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` · `03_QUESTIONS/DIAGNOSTIC_CANDIDATES_V1.md` · `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` · `06_UX/UX_PROTOTYPE_NOTES.md` · `06_UX/prototype.html` · `07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md` · `08_REDTEAM/SYNTHETIC_LEARNERS_V1.md` · `10_CONTROL_TOWER/CONTROL_TOWER_REPORT.md` · `skills/02-assessment-science/SKILL.md`.

### 0.2 Scope note — there is no `src/` (fact)
The brief asks for verification of "the current application under `src/`". **No `src/` directory exists in this checkout** (verified by full tree listing; `07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md` §4 only *plans* `src/app/...`). `CURRENT_STATE.md` and `TASK_BOARD.md` (T-12) confirm Phase 10 MVP build is *unblocked but not started*. Therefore the **current application = `06_UX/prototype.html`** (the only executable artifact in the repo), and this report verifies it as such. Application-level verification against the real MVP build (persistence, API, AI layer) is a **dependency**, not a pass — see §11.

### 0.3 Method (how each area was checked)
1. **Independent re-solve** of all 15 locked questions (keys recomputed from physics/math, not read first), then option sweep (exactly-one-correct test).
2. **Locked ↔ prototype fidelity diff** (stem, option order, key index, confidence flag).
3. **Static code review** of `prototype.html` (flow, gating, state, scoring) + `node --check` syntax validation (SYNTAX_OK).
4. **Threshold simulation** of `finish()` logic in Node (borderline cases: 2/3 topic, n=1 topics, acc = 0.40/0.333, all-wrong run).
5. **Cross-artifact consistency trace**: locked file ↔ candidates file ↔ QA audit §7 ↔ Redline findings ↔ DECISIONS ledger.
6. **Copy/claim audit** against constitution §3 (honest claims) and DEC-007 (confidence slots).

### 0.4 Severity legend (adapted from QA protocol §3 to app/docs findings)
- **SEV-1 (blocker):** wrong answer key / no valid option / stock-integrity failure — content cannot ship or be called "verified".
- **SEV-2 (fix before MVP build or launch):** factual copy error contradicting a locked decision, missing required measurement/behavior, spec-vs-implementation contradiction.
- **SEV-3 (polish):** wording, edge-case threshold, cosmetics, doc drift — ship-with-note.

---

## 1. Verdict summary

| Verification area (per brief) | Verdict | Reference |
|---|---|---|
| Answer correctness — locked 15 | **PASS (15/15)** | §2.1 |
| Wording ambiguity — locked 15 | **PASS with 2 inherited notes** (Q7 modal wording; Q6 explanation label) | A-04, A-05 |
| Confidence gating on slots 5/12/15 | **PASS** (exactly 3, enforced) | §2.3 |
| Forward-only flow | **PASS** (no back path; retake = new session) | §2.4 |
| Completion behavior | **PASS** (forced-answer; results computable at extremes) | §2.5 |
| Partial-progress behavior | **FAIL — not implemented** (inherited Redline F-R9, still open) | B-08 |
| Profile claims supported by answers | **CONDITIONAL** — evidence cited inline ✅, but 2 unsupported/contradicted claims (speed; "two confidence checks") | B-02, B-03, B-05 |
| Readiness hidden + gated (DEC-PENDING-2 / F-R1) | **PASS** (verified in code; never displayed) | §2.6 |
| Question-stock integrity & audit trail | **FAIL — 3 findings** (7/15 provenance mismatch; 2 wrong keys in pool; audit §7 stale) | A-01, A-02, A-03 |
| Personality/IQ/clinical overclaim (C10 sweep) | **PASS** — none found in locked 15 or prototype copy | §2.7 |

**Headline (fact):** the shipping set — the locked 15 as implemented in the prototype — is correct, gated, and honest enough to build on. **The failure is in the question *stock* and *audit trail* around it, plus two honest-claims copy defects and one missing measurement in the prototype.**

---

## 2. What passed — evidence

### 2.1 Independent re-solve of the locked 15 (C1/C2/C3 checks)

| Q | Source ID | My independent solution | Keyed | Match |
|---|---|---|---|---|
| 1 | S1-C1 | 1st law = conservation (ΔU = Q − W) | B | ✅ |
| 2 | S2-C2 | 1/10 + 1/15 = 1/6 → 6 days | B | ✅ |
| 3 | S3-C1 | 0 = 20² + 2(−5)s → s = 40 m | B | ✅ |
| 4 | S4-C1 | σ = F/A vs ε = ΔL/L — option A only valid | A | ✅ |
| 5 | S5-C2 | η = 1 − 300/400 = 0.25 | A | ✅ |
| 6 | S6-C1 | ω ∝ 1/N → 40-tooth runs at ½ driver speed | B | ✅ |
| 7 | S7-C3 | Only "some may be" is safe (see A-05) | B | ✅ (upheld) |
| 8 | S8-C1 | FBD + boundary conditions is correct first step | B | ✅ |
| 9 | S9-C1 | Kinematic pair = constrained relative motion joint | B | ✅ |
| 10 | S10-C2 | 10000 × 1.1² = 12100 → CI = ₹2,100 | C | ✅ |
| 11 | S11-C1 | Heated air less dense → buoyancy > weight | B | ✅ |
| 12 | S12-C1 | 10% = 24, 5% = 12 → 36 | B | ✅ |
| 13 | S13-C1 | 127 °C = 400 K, 27 °C = 300 K → η = 0.25 | B | ✅ |
| 14 | S14-C1 | Review + re-solve + similar problem | B | ✅ |
| 15 | S15-C1 | mg sin30 = 50; μN = 0.3 × 86.6 ≈ 26 → ≈24 N ≈ **25 N** | C | ✅ (F-01 fix holds) |

Option sweep (C3): every item has exactly one defensible answer; distractors are tied to misconceptions (notably Q15-A "it won't slide" correctly fails μ = 0.3 < tan 30° ≈ 0.577). **No SEV-1 in the locked set.**

### 2.2 Locked ↔ prototype fidelity (fact)
All 15 stems, option orders, and key indices in `prototype.html` (lines 171–234) match `DIAGNOSTIC_FINAL_15_LOCKED.md` — only harmless clarity expansions (e.g., Q6 "Twice as fast **as the driver**"). Key-index mapping verified one-by-one (a:1→B ×11, a:0→A ×2, a:2→C ×2 — all consistent with locked answers). No content drift, no reordering, no silent edits.

### 2.3 Confidence gating — slots 5, 12, 15 only (DEC-007) — PASS
- `conf:true` at array indices 4, 11, 14 = **slots 5, 12, 15** (`prototype.html:189, 216, 230`); all others `conf:false`. ✅ DEC-007.
- Confidence row appears only **after** an option is chosen (`prototype.html:262`), labels match framework §5 exactly (Very / Somewhat / Unsure → `high/mid/low`, matching DEC-PENDING-2 "high/mid = confident, low = unsure").
- **Hard gate:** `checkNext()` (`prototype.html:277`) keeps "Next →" disabled until `confSel` is set on conf questions. Re-render resets both `sel` and `confSel` (`prototype.html:253–254`) — no stale-confidence carryover between questions.
- `res.conf` receives exactly 3 entries per run → calibration matrix inputs are complete.

### 2.4 Forward-only flow — PASS
No back/review control exists anywhere in screen 2; `i` only increments (`prototype.html:279–287`). Browser back exits the page (no history manipulation), so in-flow revisiting is impossible — as required by UX notes §2 ("forward only… revisiting can distort time/confidence signals"). The only backwards paths are `startBtn` / `restartBtn`, both of which **reset state and start a new session** (not a flow violation). Within-question option changes before pressing Next are allowed and do not break forward-only semantics.

### 2.5 Completion behavior — PASS
- There is no skip path: Next is disabled until an answer is selected (and confidence where required), so a completed run always has `total = 15`.
- `finish()` fires only when `i === Q.length` (`prototype.html:284–285`), computes topic accuracy, calibration, strengths/gaps, and renders screen 3.
- Extreme-case simulations (Node): **all-correct** → all topics strengths + "No major gaps flagged" + mixed refresher; **all-wrong** → no strengths, 11 gap cards, overconfidence note with `over=3`; both render without error. Strength copy says "probable strength. More evidence needed to confirm mastery" ✅ (no mastery overclaim, constitution §4).

### 2.6 Readiness gating & hidden display (F-R1 / DEC-PENDING-2) — PASS
Code (`prototype.html:303–309`): `EVIDENCE_OK = total ≥ 12 && acc ≥ 0.40`; `calAdj = −0.08 / +0.03 / 0`; clamp 0–100. Simulation confirms: acc 0.40 → number computed; acc 0.333 → `null`. The value is **assigned but never rendered** — no ring element exists in screen 3 (only dead `.ring` CSS remains, folded into B-10). Matches DEC-PENDING-2, `05 §2.5`, and `07 §7` exactly. Note: because skipping is impossible, the `≥12` half of the gate is inert in this artifact — acceptable, but the MVP build must keep both halves (framework §4 anticipates `skipped` → NO_EVIDENCE).

### 2.7 Overclaim sweep (C10) — PASS
No personality/IQ/clinical/psychological language in any locked question or any prototype string (result copy stays topic- and behaviour-based: "Trust your preparation", "watch overconfidence" — coaching tone, constitution §4 compliant). Gap labels carry evidence ("X/Y correct") and the whole screen is wrapped in the experimental/probable disclaimer (`prototype.html:142`).

---

## 3. Findings — canonical question stock & audit trail (INHERITED)

> These are content/governance issues, not prototype code bugs. None of them changes a locked answer key.

### A-01 · SEV-2 · Provenance break: 7 of 15 locked items do not exist under their cited candidate IDs

- **What:** `DIAGNOSTIC_FINAL_15_LOCKED.md` cites candidates `S5-C2, S6-C1, S7-C3, S8-C1, S9-C1, S10-C2, S11-C1` (lines 76, 84, 92, 100, 108, 116, 124), but the current `DIAGNOSTIC_CANDIDATES_V1.md` holds **different questions** under those IDs:

| Locked Q | Locked content (source of truth) | Same ID in current candidates file |
|---|---|---|
| Q5 (S5-C2) | Carnot 400/300, options 25/75/100/33.3, key A | Young's modulus, key A (Carnot exists only as S5-C1 with *different* options 25/33/75/43) |
| Q6 (S6-C1) | Gear train 20/40 teeth, key B | Fluid continuity (pipe halves diameter), key C — **no "gear" string anywhere in candidates** |
| Q7 (S7-C3) | "All alloys are metals…" key B | "Every A is B…" transitivity, key C — **no "alloys" string in candidates** |
| Q8 (S8-C1) | Beam deflection first step (FBD), key B | Missing-information first step, key B |
| Q9 (S9-C1) | Kinematic pair definition, key B | Enthalpy H = U + PV, key B — **no "kinematic pair" in candidates** |
| Q10 (S10-C2) | ₹10,000 CI @10% 2 yr → ₹2,100, key C | Profit & loss successive change, key C (itself wrongly keyed — see A-02) — **no "compound interest" in candidates** |
| Q11 (S11-C1) | Hot-air balloon buoyancy, key B | Frictionless track speed depends on h, key B — **no "balloon" in candidates** |

- **Why it matters (fact + inference):** `QUESTION_QA_PROTOCOL.md` §5 requires the final 15 be selected *from verified stock*; `07` §5 data model carries `source` / `verification_status` per question; the locked file states it was "Selected … from `DIAGNOSTIC_CANDIDATES_V1.md`". As the repo stands, that selection claim is **false for 7/15** (fact). Inference: the candidates file was revised *after* the 2026-12-07 audit and lock (its own hand-off at line 757 references the post-audit F-01 fix), and the audited revision was not preserved.
- **Proposed correction (owner decision required):** either (a) restore the candidates revision that was audited at lock time (recover from history/backup), or (b) declare the current candidates file canonical and **re-audit all 45**, then annotate the locked file's provenance. Sentinel will re-verify whichever the owners choose.
- **Acceptance criteria:** every `### QN — Sx-Cy` citation in the locked file resolves to a candidates entry whose stem/options/key match; a dated audit addendum covers the reconciled stock; `07` seed data can populate `source` truthfully.
- **Status:** OPEN · owner: Product Owners (decision), Agent 03 (stock), Agent 04 (re-verify).

### A-02 · SEV-1 (candidate pool only) · Two wrong keys sit unresolved in the candidates file

- **What:**
  - `S10-C1` (candidates line 470): train 72 km/h over 300 m → true answer **B (15 s)**; file keys **C**. Its own explanation admits: *"the originally keyed C is wrong … intentionally flagged for audit."*
  - `S10-C2` (candidates line 485): ₹2,000 −10% then +15% → **₹2,070**; option set has no ₹2,070; file keys **C (₹2,100)**. Explanation: *"audit-flagged: correct price ₹2,070 is absent."*
- **Why:** By protocol §3 these are SEV-1 (wrong key / none correct). The prior audit's disposition (QA protocol lines 87, 90) records **only one SEV-1 ever (S15-C1, resolved)** and "Clear: 40 candidates", and §7 line 73 asserts S10 was re-solved "correct" — which cannot be true of the current file. **Neither item is in the locked 15**, so the MVP diagnostic itself is unaffected; but the pool cannot be called "verified stock" and must not be seeded into practice banks.
- **Proposed correction:** re-key S10-C1 → B; for S10-C2 either add ₹2,070 as an option (re-key) or replace the item. Do not delete silently — record the change in the QA log per protocol §4.
- **Acceptance criteria:** both items independently re-solved with exactly one correct option present; QA disposition summary updated (SEV-1 count and S10 line corrected); no other pool item left with an embedded "flagged" note that the audit does not cover.
- **Status:** OPEN · owner: Agent 03 (fix) → Agent 04 (re-verify).

### A-03 · SEV-2 · The prior audit's §7 re-solve log does not match the current candidates file

- **What:** QA protocol §7 (lines 68–74) records e.g. `S5: C1 B, C2 A (25%)` (current S5-C1 is Carnot key A but S5-C2 is Young's key A — the "(25%)" annotation points at a different entry), `S6: C1 B (half speed)` (current S6-C1 = continuity key C), `S10: C1 B (15 s), C2 C (₹2,100), C3 B (20 L)` (current S10 keys are C/C/C with different items), `S11: C2 B (3 m)` (current S11-C2 = Bernoulli, no 3 m). Slots 1–4 and 12–15, by contrast, **do** match.
- **Why:** audit coverage rule (§5) is invalidated for the drifted entries; a future agent reading §7 would believe slots 5–11 were verified in their current form (they were not — fact: annotations differ).
- **Proposed correction:** date-stamp a re-audit addendum for slots 5–11 (and any changed entries elsewhere) once A-01's canonical revision is chosen; leave §7 intact as a historical record of the 2026-12-07 audit.
- **Acceptance criteria:** §7 and the stock it describes agree, or an addendum explicitly maps old→new; disposition summary reflects current content.
- **Status:** OPEN · owner: Agent 04 (re-audit after A-01 decision).

### A-04 · SEV-3 (inherited) · Locked Q6 explanation mislabels the ratio

- **What:** `DIAGNOSTIC_FINAL_15_LOCKED.md:89` — *"Speed ratio = 40/20 = 2 → driven turns at ½ driver speed."* 40/20 = 2 is the **tooth ratio**; the speed ratio is 1/2. The key (B) and the conclusion are correct; the quantity name is wrong (check C6).
- **Acceptance criteria:** explanation reworded to "tooth ratio 40/20 = 2 ⇒ speed ratio 1/2 ⇒ ½ speed"; prototype unaffected (it ships no explanations).
- **Status:** OPEN (non-blocking) · owner: Agent 03/owners.

### A-05 · SEV-3 (inherited, previously cleared) · Locked Q7 rests on modal "may", not a categorical consequence

- **What:** "All alloys are metals. Some metals are magnetic. Which MUST be true?" → B "Some alloys **may** be magnetic". Strictly, none of A–D follows as a categorical syllogistic proposition; B is uniquely safe only under a possibility reading. Prior audit F-06 cleared this as "model distractor design".
- **Sentinel position:** key **upheld** (B is the only non-overclaiming option; A/C/D are all contestable) — but the item is weaker than the pool's own valid-consequence syllogism (`S7-C2`: "Some students are problem-solvers" follows deductively). Inference: a rigorous student could object that nothing *must* be true.
- **Acceptance criteria (v2, not MVP-blocking):** replace with a valid-consequence item or add a justification note to the locked file; until then ship as-is with this note on record.
- **Status:** NOTED (upheld, residual risk) · owner: Product Owners (v2 call).

### A-06 · SEV-3 (inherited) · Candidates S3-C1 distractor rationale does not produce option A

- **What:** candidates line 129 says option A (10 m) comes from "s = v/a (misses square)" — but v/a = 20/5 = **4 m**, not 10. Option C's rationale (v²/a = 80) checks out; A's does not.
- **Why:** distractor-rationale accuracy matters for future item review and practice-bank explanations; the distractor itself still functions as a "too short" numeric.
- **Acceptance criteria:** rationale corrected to the actual misconception that yields 10 m, or A replaced with a misconception-derived value (e.g., 4 m — which would then require re-checking the key set).
- **Status:** OPEN (non-blocking, pool only) · owner: Agent 03.

### A-07 · SEV-3 (inherited) · Framework §7 signal-count line undercounts D2

- **What:** `LEARNING_DIAGNOSTIC_FRAMEWORK.md:168` says `D2×1`, but its own slot table gives D2 two signals (slot 2 primary + slot 7 secondary) — and `DIAGNOSTIC_FINAL_15_LOCKED.md:38` correctly says `D2×2`. The framework's "except D2" caveat is therefore overstated (D8×1 vs floor 1–2 remains valid).
- **Acceptance criteria:** framework count line corrected to D2×2 (or an explicit note that only slot 2 is *primary* D2); no change to locked coverage claims.
- **Status:** OPEN (non-blocking) · owner: Agent 02.

---

## 4. Findings — application implementation (`06_UX/prototype.html`)

### B-01 · SEV-2 · Response time is never recorded — the entire efficiency dimension is missing

- **What:** `prototype.html:281` pushes `{i, sel, correct, topic, conf}` — **no `time_ms`**. `t0` (line 272) and the live `⏱` clock interval (line 274) exist only for display and are discarded on Next.
- **Evidence/contradictions:** `UX_PROTOTYPE_NOTES.md:30` claims the timer "records time for the engine"; `05 §2.1/2.3` requires `time_ms` + `expected_ms` for EFFICIENT/NORMAL/SPEED_GAP/CAREFUL_HARD/SLOW_WRONG; `07 §5` `responses.time_ms`; DEC-PENDING-2 locked time ratios 1.3/1.8. None of it can function.
- **Impact:** D6 efficiency never computed; Redline F-R4/F-R8 unimplementable; "speed" claims unsupported (see B-03); ratio thresholds locked without a single recorded value.
- **Repro:** open prototype → finish any question → inspect `res.answers` (devtools): no duration field.
- **Acceptance criteria:** per-question elapsed ms stored at Next; `difficulty` + `expected_time_sec` carried from locked metadata; unit tests for the five ratio classes at boundaries (1.3, 1.8); clock paused or excluded while the tab is backgrounded (visibility handling) so ratios aren't inflated by tab-switching.
- **Status:** OPEN · owner: Agent 06/07 (prototype + MVP build).

### B-02 · SEV-2 · Landing copy says "two quick confidence checks" — there are three (contradicts DEC-007)

- **What:** `prototype.html:103` — *"…a few timed questions, and two quick confidence checks."* Implementation collects confidence on **slots 5, 12, 15 = 3 items** (DEC-007, framework §5, verified §2.3 above).
- **Why:** user-facing fact about the instrument is wrong; contradicts a locked decision; cheap to fix, embarrassing if shipped.
- **Acceptance criteria:** copy says three (or "a quick confidence check on three questions"); grep confirms no other count claims; count in code still exactly 3.
- **Status:** OPEN · owner: Agent 06.

### B-03 · SEV-2 · Result screen claims the profile uses "speed" (and "application") that the code never measures

- **What:** `prototype.html:145` — *"Based on your responses across concepts, application, reasoning, speed and confidence."* `finish()` computes **topic accuracy + confidence calibration only** — no time (B-01), no dimension split (application/reasoning are not aggregated separately; e.g. Q3 and Q15 both land in the single bucket "Engineering Mechanics").
- **Why:** constitution §3 "honest claims only"; the app must not imply measurement it doesn't perform (application = objective measurement; this is the measurement layer claiming more than it measures).
- **Acceptance criteria:** either compute the claimed signals (requires B-01 + dimension tags) **or** reword to what is actually computed (e.g. "concept and problem topics you answered, plus how well your confidence matched your accuracy"); no claim without a corresponding metric.
- **Status:** OPEN · owner: Agent 06 (copy) / Agent 07 (metrics).

### B-04 · SEV-3 · Strength threshold `a ≥ 0.67` excludes the exact 2/3 case (float edge)

- **What:** `prototype.html:315` uses `a >= 0.67`; 2/3 = 0.6666… < 0.67 (verified in simulation). A learner with 2/3 on Thermodynamics (a very common split —3 items) gets **neither** strength nor gap.
- **Acceptance criteria:** integer comparison (`c*3 >= n*2`) or threshold `2/3`; test case: Thermo 2/3 → listed as strength; test: 1/2 → not strength (belongs to the developing band, B-09).
- **Status:** OPEN · owner: Agent 06/07.

### B-05 · SEV-3 · Single-item topics receive strength/gap claims; extreme runs flood the screen

- **What:** 10 of 12 topic buckets have n = 1, so `c/n` is 0 or 1 → every single correct answer becomes a "probable strength" and every single miss a "priority gap" (simulation: n=1 case produced **11 strengths**; all-wrong case produced **11 gap cards + 11 practice cards**). Assessment-science skill: *"Never infer a learner's ability from one item alone"*; framework §3 min signals are 1–3 per dimension.
- **Mitigating fact:** every card cites "X/Y correct" and the screen carries the probable/experimental disclaimer — claims are *evidenced*, just thin.
- **Acceptance criteria:** items with n = 1 labelled "single-item signal — weak evidence" (or aggregated to dimension level per `05 §2.2` in the MVP build); recommended-practice list capped at top 3 priorities; test: single miss does not render as an unqualified "priority gap".
- **Status:** OPEN · owner: Agent 06 (prototype) / Agent 05+07 (dimension aggregation in build).

### B-06 · SEV-3 · Underconfidence message says "often" from a single case

- **What:** `prototype.html:338` triggers at `under >= 1` but phrases *"You often doubted answers…"*; the engine's `underconfidence_pattern` flag is `>= 2` (`05 §2.4`). Display rule and pattern rule disagree in tone.
- **Acceptance criteria:** "often"/"pattern" wording only at ≥ 2; at 1 case use "in 1 case"; engine flag logic unchanged.
- **Status:** OPEN · owner: Agent 06.

### B-07 · SEV-3 · Progress bar never reaches 100%

- **What:** `prototype.html:252` sets width to `i/15` — 0% on Q1, 93.3% on Q15; the bar lags one question behind the "Question N of 15" text.
- **Acceptance criteria:** width = `(i+1)/Q.length*100` (or answered-count based); Q15 shows 100%.
- **Status:** OPEN · owner: Agent 06.

### B-08 · SEV-2 · Partial-progress behavior absent — inherited Redline F-R9 still unimplemented

- **What:** no `localStorage`/`sessionStorage`/server persistence, no resume prompt, no abandon path, no skip (grep confirms zero storage/history calls). Refresh or tab-close at Q9 loses the entire run (Redline P12 scenario: "Abandoner completes 9/15 → no profile, no resume, wasted effort").
- **Status vs ledger:** F-R9 is listed in Redline §6 *Required fixes* (owner: 06) and in TASK_BOARD's open-findings line — **still open** (fact). UX notes' open-decisions list does not even mention resume, so the requirement currently lives only in the Redline document.
- **Acceptance criteria:** autosave after each answer (client store for anonymous MVP, server session per `07 §9` once built); on return, offer "Resume at Question N of 15"; abandoning mid-run yields either a partial-state handling path or an explicit discard; Redline §6.7 satisfied and F-R9 closed in the ledger by owners.
- **Status:** OPEN (required fix) · owner: Agent 06 → Agent 07 for server-side.

### B-09 · SEV-3 · No "developing" band — inherited Redline F-R5 still unimplemented

- **What:** `0.5 ≤ a < 0.67` topics are silently dropped (neither line 315 nor 316 fires). Simulation: 1/2 SOM and 2/3 Thermo both vanish; a mixed learner can see **"No clear strength yet" and "No major gaps flagged" on the same screen** while middling on multi-item topics. Redline F-R5 (owner: 05) required a developing/borderline band — not present in prototype or engine doc outputs.
- **Acceptance criteria:** a third "developing" category (or explicit low-evidence label) renders for the band; test: 1/2 topic appears somewhere; F-R5 closed in ledger.
- **Status:** OPEN (required fix) · owner: Agent 05 (rule) + Agent 06 (render).

### B-10 · SEV-3 · UX notes §2 still specifies the readiness ring — contradicts DEC-PENDING-2 in the same file

- **What:** `UX_PROTOTYPE_NOTES.md:35` describes Screen 3 as showing a "Placement Readiness number" ring, while `UX_PROTOTYPE_NOTES.md:65` (§6.2) records DEC-PENDING-2: **hidden in MVP, no numeric ring**. The prototype itself **complies** (verified: no ring element; readiness computed but never rendered — `prototype.html:303–320`). Dead `.ring` CSS remains (lines 65–72).
- **Why:** Agent 07 builds from the notes; §2 is the screen spec. Stale spec risks re-introducing the number the owners locked out.
- **Acceptance criteria:** §2 updated to match DEC-PENDING-2 (strengths/gaps/calibration/practice only); dead ring CSS removed or marked reserved-for-later-phase; Control Tower contradiction #2 (see C-01) refreshed.
- **Status:** OPEN · owner: Agent 06.

---

## 5. Findings — governance/document drift

### C-01 · SEV-3 · Several status documents are stale relative to `DECISIONS.md`

- **What (facts):**
  - `10_CONTROL_TOWER/CONTROL_TOWER_REPORT.md:64` still says "06 shows the readiness ring prominently" (the prototype no longer does), and lines 68–69 still list DEC-PENDING-1/2 under "Decisions ledger (open, need owner sign-off)" although both are RESOLVED in `DECISIONS.md`.
  - `.ops/REPO_PULSE.md` reports latest commit `3e4d8bb` while HEAD is `6a790f1` (stale until the daily workflow reruns — cosmetic).
  - `TASK_BOARD.md` "Open findings to track: F-R1…" reads ambiguously next to T-11 which marks F-R1 done.
- **Why:** Control Tower is the program monitor; stale status invites duplicate work or false confidence.
- **Acceptance criteria:** CT report refreshed against DECISIONS.md (both PENDINGs resolved; ring removed); pulse self-heals on next run; task-board line drops F-R1 or marks it resolved.
- **Status:** OPEN (non-blocking) · owner: Agent 10.

---

## 6. Redline findings — status re-verification (independent check)

| ID | Redline severity | Status in current artifacts | Verified how |
|---|---|---|---|
| F-R1 readiness exploit | HIGH | **RESOLVED** ✅ | Gate + hidden number verified in code & simulation (§2.6) |
| F-R2 consistency rests on one hard item | HIGH | **OPEN** — prototype has no consistency gap at all; engine rule (`05 §3`, drop > 0.4) unimplemented anywhere runnable | code review |
| F-R3 single-diagnostic instability | HIGH | **PARTIAL** — copy disclaimers present (`prototype.html:142, 145`) but ledger still open; retake-difference risk inherent | copy audit |
| F-R4 speed vs overthinking | Med | **OPEN / blocked by B-01** — no time data, cannot track slow-easy separately | B-01 |
| F-R5 0.5–0.65 threshold blindness | Med | **OPEN** → B-09 | simulation |
| F-R6 blended score hides split | Med | **MITIGATED** — readiness hidden; topic-level bands shown (though n=1 thin, B-05) | §2.6 |
| F-R7 AI output validation | Med | **PENDING MVP** — no AI layer exists yet; `07 §8` must implement server-side validation before AI ships | dependency |
| F-R8 speed gap ≠ concept review | Med | **OPEN / blocked by B-01** (no speed signal exists to route) | B-01 |
| F-R9 resume / partial profile | Med | **OPEN** → B-08 (required fix, unimplemented) | grep: no persistence |
| F-R10 reading-comprehension confound | Low-Med | **OPEN (inherent)** — wording is plain; no mitigation recorded; document as known limitation | copy review |

---

## 7. Method notes — fact vs inference

- **Facts** are marked inline with file:line or simulation output (re-solve table §2.1; Node threshold runs; `node --check` = SYNTAX_OK; full-repo tree listing showing no `src/`).
- **Inference:** the candidates file was revised after the 2026-12-07 audit (A-01/A-03) — inferred from content mismatches plus the candidates file referencing the post-audit F-01 fix. Git history in this checkout is a single squashed commit (`6a790f1`), so the exact old revision could not be recovered here.
- **Hypothesis (low confidence):** the two self-flagged S10 items may be deliberate audit fixtures planted by Agent 03 ("intentionally flagged for audit"). Whether fixtures or errors, they are open SEV-1s under the protocol until dispositioned.
- Sentinel changed **no** question, prototype line, or governance file in this session — this report is the only artifact added.

---

## 8. BLOCKERS

> "Blocker" = must be cleared before Phase 10 MVP build sign-off / before this lab can certify the question stock or the application.

1. **BLK-1 — Question-stock provenance (A-01, SEV-2).** 7/15 locked citations do not resolve in the current candidates file; the "selected from verified stock" claim is false as the repo stands. *Owner decision needed: restore the audited revision, or re-audit the current file.* Until then QA cannot certify the pool.
2. **BLK-2 — Two wrong keys in the candidate pool (A-02, SEV-1 pool-scope).** `S10-C1` (keyed C, true B) and `S10-C2` (keyed C, true ₹2,070 absent) are unresolved and unrecorded in the prior disposition. Blocks any reuse of the pool (practice banks, seeds). Not in the locked 15 — the MVP diagnostic itself is not blocked by this.
3. **BLK-3 — Prior audit no longer matches the stock (A-03, SEV-2).** Re-audit addendum required for slots 5–11 after BLK-1's decision.
4. **BLK-4 — No application under `src/` (scope).** The requested application-level verification (persistence, partial progress at the data layer, API, AI validation) cannot run against a build that does not exist. This report certifies the **prototype only**; a post-build re-verification pass is mandatory before launch sign-off.
5. **BLK-5 — Missing measurement + contradicted claims in the prototype (B-01, B-02, B-03, SEV-2 ×3).** No time capture (engine/DEC-PENDING-2 time thresholds unusable), "two confidence checks" copy (contradicts DEC-007), and a result screen claiming "speed" it never measures (constitution §3). All three are small fixes; all three are launch-gating.
6. **BLK-6 — Required Redline fixes still open (B-08/F-R9 resume; B-09/F-R5 developing band).** Both are on Redline's §6 required-fix list with named owners and remain unimplemented.

---

## 9. NON-BLOCKING FINDINGS (ship-with-note / v2)

- **A-04** locked Q6 explanation mislabels tooth ratio as speed ratio (key correct).
- **A-05** locked Q7 modal-"may" syllogism — key upheld, residual rigor risk; v2 replacement candidate noted (prior F-06 cleared).
- **A-06** candidates S3-C1 distractor rationale doesn't yield option A (pool only).
- **A-07** framework §7 `D2×1` count should be `D2×2`.
- **B-04** 2/3 strength-threshold float edge.
- **B-05** n=1 strength/gap claims + extreme-run card flooding.
- **B-06** "often" wording at 1 underconfidence case.
- **B-07** progress bar max 93.3%.
- **B-10** UX notes §2 ring spec stale (prototype complies).
- **C-01** Control Tower report / pulse / task-board drift.
- **F-R10** reading-comprehension confound — record as known limitation of the instrument (no code fix).

---

## 10. DEPENDENCIES

1. **Product Owners:** canonical-revision decision for `DIAGNOSTIC_CANDIDATES_V1.md` (BLK-1) — everything in §3 sequences behind it.
2. **Agent 03 (Forge):** apply A-02 re-keys/replacements and A-06 rationale fix; never silently — via QA log per protocol §4.
3. **Agent 06 (Canvas):** B-02 copy, B-04/B-05/B-06/B-07 rendering, B-08 autosave/resume, B-10 notes fix; owns prototype edits.
4. **Agent 05 + 07:** dimension aggregation, time-ratio pipeline, four-gap rules, developing band (B-05/B-09), AI output validation (F-R7) — all in the Phase 10 build, none runnable today.
5. **Agent 10:** refresh Control Tower status (C-01); keep F-R* ledger current as items close.
6. **Pilot data (external):** locked-but-unvalidated thresholds (DEC-PENDING-2 risk note) — revisit in Phase 11–13; out of scope for this QA pass.
7. **Process:** the role skill `skills/04-question-audit` referenced in `AGENT_REGISTRY.md` does not exist in the repo; this pass followed `04_VERIFICATION/QUESTION_QA_PROTOCOL.md` instead.

---

## 11. NEXT ACTION

**One action, in order:** Product Owners rule on BLK-1 (which candidates revision is canonical). On that decision:
- if **restore audited revision** → Agent 04 re-verifies the restored stock against the existing §7 log and closes A-01/A-03;
- if **current file is canonical** → Agent 04 re-audits all 45 (with A-02 fixes applied first) and issues `QUESTION_QA_AUDIT_ADDENDUM_V2`.

In parallel (independent of BLK-1), **Agent 06 clears the three SEV-2 copy/measurement defects B-01/B-02/B-03 and starts B-08 (resume)**, since the Phase 10 build (T-12) is unblocked and should not inherit them. After the MVP build lands under `src/`, **Agent 04 re-runs this checklist end-to-end against the real application** (persistence, partial progress, API-level confidence gating, server-side readiness gate, AI validation) — this report's §2 areas become regression tests.

*Sentinel does not lock decisions. This report is evidence for integration.*
