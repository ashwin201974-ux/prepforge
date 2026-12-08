# 05 — SCORING IMPLEMENTATION AUDIT
**Agent 05 · Cortex · Intelligence Architect**
*Audit of the learner-profile / scoring implementation against `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` ("Engine Spec"), the locked decision ledger, and Redline findings F-R2, F-R4, F-R5, F-R7, F-R8.*
*Branch `arena/cf5f6d1a-prepforge` · base `6a790f1` · audit date 2026-12-08.*

> **Status: AUDIT ONLY.** Per owner instruction: no scoring behavior has been changed, no locked threshold has been touched, and no readiness number is exposed — in code or in this document. Every rule change discussed below is a **proposal awaiting owner approval**. Regression tests are proposed, not yet written.

---

## 0. Mandate, scope & method

### 0.1 What was audited
| Input | Role in this audit |
|---|---|
| `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` §2–§7 | The normative engine spec (metrics, gates, gap rules, schemas, explainability) |
| `DECISIONS.md` — DEC-007, DEC-PENDING-2 | Locked constants and the hidden-readiness display rule |
| `02_ASSESSMENT/LEARNING_DIAGNOSTIC_FRAMEWORK.md` §5–§8 | Confidence slots, time-classification intent, gap categories |
| `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` | Canonical question metadata (difficulty, expected time, signals) |
| `07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md` §4–§7 | Intended code structure and scoring pipeline |
| `08_REDTEAM/SYNTHETIC_LEARNERS_V1.md` §5–§7 | Findings F-R2, F-R4, F-R5, F-R7, F-R8 and required fixes |
| `06_UX/prototype.html` (`finish()` + question array) | **The current executable scoring/profile implementation** |
| `06_UX/UX_PROTOTYPE_NOTES.md`, `10_CONTROL_TOWER/CONTROL_TOWER_REPORT.md` | Display contract and known tensions |

### 0.2 Implementation reality check (fact)
The brief points to "the current scoring/profile code under `src/lib/` and `src/app/`." **At the audited commit there is no `src/` tree in the repository** (verified by full file enumeration; the repo contains only the `NN_*` knowledge folders, governance files, `skills/`, and `06_UX/prototype.html`). The architecture (07 §4) *plans* `src/lib/scoring.ts`, `src/lib/evidence.ts`, `src/lib/ai.ts`, `src/lib/types.ts`, `src/app/...` for the Phase 10 MVP build, which is unblocked but not started.

Therefore this audit treats **`06_UX/prototype.html` (inline JS) as the current implementation** — consistent with 06 §4, which calls it "the real scoring pipeline's stand-in" — and additionally audits the *spec and architecture* for areas where no code exists yet (timing buckets, gap engine, AI validation). Consequences:

- **H-1 (fact):** scoring is embedded in UI code (`finish()`) and is not unit-testable. The regression suite in §5 requires the extraction seam already planned in 07 §4 (`src/lib/scoring.ts`). Extraction is a non-behavioral refactor but still gates testability.

### 0.3 Evidence discipline
**Fact** = verifiable in a repo file (cited). **Inference** = reasoned from files. **Proposal** = requires owner approval before implementation.

---

## 1. Conformance scorecard

| # | Area | Spec source | Implementation status | Verdict |
|---|------|-------------|----------------------|---------|
| C-1 | Readiness gate `total ≥ 12 AND acc ≥ 0.40` | 05 §2.5 | `if (total >= 12 && acc >= 0.40)` — identical | ✅ conforms |
| C-2 | calAdj −0.08 / +0.03 / 0 | 05 §2.5 | identical | ✅ conforms |
| C-3 | Readiness **hidden** in MVP (computed only) | DEC-PENDING-2 | computed in `finish()`, never rendered; result copy says "We don't show a single score yet" | ✅ conforms (residual note L-3) |
| C-4 | Confidence on slots 5, 12, 15 only | DEC-007 | `conf:true` exactly on Q5, Q12, Q15 | ✅ conforms |
| C-5 | 3 confidence options; high/mid → confident, low → unsure | framework §5, DEC-PENDING-2 lock note | `over` counts `high‖mid`, `under` counts `low` | ✅ conforms (spec text stale — M-7) |
| C-6 | Calibration flag thresholds (≥2) | 05 §2.4 | `over>=2 / under>=2` | ⚠️ value-name drift (`"mixed"` vs spec `"mixed/insufficient"`) |
| C-7 | Time buckets (1.3 / 1.8 ratios) | 05 §2.3, 07 §7 | **Not implemented** — `time_ms` is never captured | ❌ H-2 |
| C-8 | Dimension aggregation D1–D9 | 05 §2.2 | Absent — question records carry no signal metadata | ❌ H-3 |
| C-9 | `difficulty_perf` E/M/H | 05 §2.2 | Absent — no difficulty field | ❌ H-3 |
| C-10 | Four-type gap engine + `confidence:"probable"` | 05 §3 | Absent — topic-threshold substitute only | ❌ H-4 |
| C-11 | `topic_accuracy` | 05 §2.2 | Present (flat topic strings) | ⚠️ partial (M-4, M-8, L-4) |
| C-12 | Subject-level evidence (aptitude vs technical split, F-R6 mitigation) | 08 F-R6 | Absent; Engine Spec has no subject aggregate either | ⚠️ spec + code gap |
| C-13 | Explainability rules 05 §7 | 05 §7 | Strengths copy compliant; gaps/calibration copy drifts | ⚠️ M-7, M-8 |
| C-14 | Evidence bundle JSON (AI input schema) | 05 §4 | Not produced anywhere | ❌ H-3 |
| C-15 | AI output schema + server-side validation | 05 §5, F-R7 | No AI layer exists; validation contract unspecified | ❌ M-6 |
| C-16 | Locked constants show no drift | DEC-PENDING-2 | Implemented constants (gate 12/0.40, calAdj, gap cutoffs 0.5/0.6) match the ledger exactly | ✅ no drift (time constants not yet implemented) |

**Bottom line (inference):** the parts of the Engine Spec that *are* implemented (readiness gating, hidden display, confidence collection & folding, calAdj) are **correct and faithful to the locked decisions**. The layers that carry most of the diagnostic intelligence — **timing evidence, dimension evidence, and the four-gap engine** — are **not implemented at all**, and Redline's F-R2/F-R4/F-R5 are unfixed in *both* spec and code.

---

## 2. Detailed findings by area

### 2.1 Readiness gating & hidden display ✅ (with notes)

**What conforms (fact):**
- Gate: prototype `if (total >= 12 && acc >= 0.40)` ≡ spec `EVIDENCE_OK = (total_answered >= 12) AND (accuracy >= 0.40)` (05 §2.5).
- Formula: `round(clamp(acc + calAdj, 0, 1) * 100)` implemented as `Math.max(0, Math.min(100, Math.round((acc + calAdj) * 100)))` — mathematically equivalent.
- Hidden display: `readiness` is computed and then never referenced by any render path (comment cites DEC-PENDING-2). Screen 3 shows only strengths / gaps / calibration note / recommended practice. 07 §7 agrees ("MVP does not display the readiness number").

**Discrepancies:**
1. **(M-9) Gate denominator semantics for partial completions are unspecified.** The prototype's forward-only flow forces 15/15 answers (Next is disabled until an option — and on confidence items a confidence — is chosen), so `total` is always 15 and the `≥ 12` branch is currently **unreachable** (fact). The spec's own signal model anticipates skips (`NO_EVIDENCE`, `completion` ratio in 05 §2.2/§2.3). When skip/partial handling arrives (F-R9), "accuracy" must be defined over *answered* items vs *all 15* — the spec does not say which. **Owner decision D-08.**
2. **(L-3) Display hidden ≠ value hidden.** The value is computed client-side and is reproducible from devtools (the formula is in page source). Acceptable for a prototype; the MVP build must compute it server-side (07 §3) and omit it from the profile payload sent to the browser. Any *future* display of the number requires a new owner decision — DEC-PENDING-2 covers MVP only (watch item; the prototype comment "remains available server-side for future/analytics use" must not be read as display approval).
3. **(L-2) The gate cannot be exercised by the current UI flow** (no skip, no abandonment path — abandoner P12 gets no `finish()` at all, see F-R9/UX). Regression tests must therefore drive the scoring function with crafted inputs (§5), which again requires the H-1 extraction seam.
4. **(fact, quirk to pin, not fix):** a lucky guesser landing at exactly 6/15 = 0.40 passes the gate and receives a low readiness value. This is the locked behavior; a test should pin it so it is never silently "improved" without owner approval.
5. **(L-1) Stale display documentation.** `06_UX/UX_PROTOTYPE_NOTES.md` §2 ("Snapshot ring: 'Placement Readiness' number…") still describes the ring that DEC-PENDING-2 removed; the prototype's `.ring`/`.score` CSS is dead code. Someone building Screen 3 from 06 §2 would **re-expose the readiness number**. Doc cleanup is a text-only fix (no behavior) but should be owner-ratified since it rewrites another agent's deliverable — flagged to Agent 06/10 rather than silently fixed.

### 2.2 Confidence calibration ⚠️ (behavior conforms; spec text and copy drift)

**What conforms (fact):** collection slots (DEC-007), the three UI options ("Very confident / Somewhat confident / Unsure"), the locked folding rule (high/mid → confident; low → unsure) in `over`/`under` counts, and the flag thresholds (≥2 → pattern) per 05 §2.4.

**Discrepancies:**
1. **(M-7a) Spec text is stale relative to the decision ledger.** 05 §2.4's matrix only defines `high` and `low` cells; the mid → confident folding lives only in the DEC-PENDING-2 lock note (via framework §10.1). The code follows the *decision* correctly, but the normative spec must be amended to encode it (doc alignment of an already-locked rule — still proposed as D-07 rather than edited unilaterally).
2. **(M-7b) Calibration-note copy misattributes evidence.** The note says *"…incorrect answer(s) were submitted with high confidence"* but `over` counts **high or mid** answers (fact). An answer given "Somewhat confident" would be described to the learner as "high confidence" — an explainability violation of 05 §7.1 (the note must cite the actual metric).
3. **(M-7c) Sensitivity mismatch:** the *flag* needs ≥2 cells, but the *note* fires at ≥1 (`if(over>=1)`), and over-branch always wins over under-branch. A single wrong+confident answer with two correct+low answers yields flag `"mixed"` yet an overconfidence-flavored note. The relationship between flag and note is unspecified in 05 §5. **Owner decision D-07.**
4. **(M-9) Enum drift:** code emits `'mixed'`; spec value is `'mixed/insufficient'`. The AI input schema (05 §4) carries this string — downstream validation will compare against *some* enum; canon must be fixed before `src/lib/ai.ts` exists.
5. **(fact, minor)** `res.conf` entries store `{correct, conf}` with no qid/slot linkage (L-5) — fragile for evidence bundles and tests.

### 2.3 Timing buckets ❌ (largest single implementation gap)

**What conforms:** nothing — the layer is absent.

**Discrepancies:**
1. **(H-2, fact) `time_ms` is never captured.** The timer (`t0 = Date.now()`) exists only to render the live "⏱ Ns" display; the elapsed value is discarded when Next is pressed (the response record is `{i, sel, correct, topic, conf}`). Consequently: no ratio, no bucket, no `speed_gap` count, no `careful_hard`, no D6 efficiency evidence. The UX meta line shows the learner a timer whose data the engine never receives.
2. **(H-3, fact) Expected times and difficulty are not in the code's question records.** The locked 15 carry per-item `expected_time_sec` (45s…90s, incl. the 20s target on slot 12) and `difficulty` (E×4: slots 1, 2, 12, 14 · M×10 · H×1: slot 15) — the prototype's `Q[]` array has only `style, topic, conf, q, o, a`. Ratio computation is therefore impossible even if `time_ms` were captured.
3. **(M-2, spec-internal inconsistency, fact)** The three bucket vocabularies disagree:
   - 05 §2.2 example: `time: {"slow_easy": 2, "careful_hard": 1, "efficient": 5}` — includes a `slow_easy` counter that appears **nowhere** in the classification rules;
   - 05 §2.3 rules: `EFFICIENT / NORMAL / SPEED_GAP / CAREFUL_HARD / SLOW_WRONG / NO_EVIDENCE`;
   - 05 §4 AI schema: `{"SPEED_GAP": …, "CAREFUL_HARD": …, "EFFICIENT": …}`;
   - framework §6: `CAREFUL` (not CAREFUL_HARD), `SLOW+WRONG`.
   A canonical enum must be locked before implementation (Proposal: 05 §2.3 UPPER_SNAKE names; add `SLOW_EASY` as a **sub-count of SPEED_GAP on E-difficulty items** per F-R4 — see below).
4. **(M-3, spec hole, fact)** Bucket coverage is incomplete: 05 §2.3 classifies **wrong** responses only when `ratio > 1.8` (`SLOW_WRONG`). Wrong + fast (ratio ≤ 1.3, learner P09 "fast and careless") and wrong + normal (1.3 < ratio ≤ 1.8) fall into **no bucket** and vanish from the `time` aggregate. F-R8 needs exactly this signal (checking-accuracy practice, not pace training). **Owner decision D-04.**
5. **(M-2/F-R4, unfixed)** `SPEED_GAP` lumps difficulty ≤ M together, so the overthinker (P08: 13/15 correct, ratio > 1.8 *even on easy items*) and the genuine speed-deficient learner are indistinguishable — the F-R4 required fix ("track slow-easy items separately from slow-moderate items", 08 §6.4) is present only as a ghost (`slow_easy`) in the §2.2 example, not as a rule. **Owner decision D-03.**
6. Slot 12's "20s target / timed challenge" is label-only: no time pressure or target is enforced or recorded (fact) — acceptable design (timer is informational per 06 §2) but the expected-time metadata must still feed the ratio engine.

### 2.4 Topic / subject evidence ⚠️ (present but over-claiming and mis-scoped)

**What conforms:** `topic_accuracy` is computed per 05 §2.2; strengths/gaps are topic-level, which partially serves the F-R6 mitigation ("topic-level bands, not one blended score") — and the blended number is hidden anyway.

**Discrepancies:**
1. **(M-4, fact) The topic strength cutoff `a >= 0.67` is an unratified threshold.** It appears in no spec section and in no DECISIONS entry (DEC-PENDING-2 locked *gap* cutoffs, not a strength cutoff). It must be ratified or replaced (**D-01**).
2. **(M-4, fact) Topic gap rule is mis-scoped.** Spec: *"topic_accuracy < 0.5 **on direct items**"* (05 §3, knowledge gap). Code applies `a < 0.5` to **all** items in the topic regardless of dimension role. Without primary/secondary signal metadata (H-3) the spec rule cannot be evaluated at all.
3. **(M-8, fact) No minimum-n / insufficient-evidence handling (05 §7.5).** Most topics in the locked 15 have n = 1–3. A 1/1 topic renders "1/1 correct — probable strength"; framework §3 floors (D1 needs ≥ 3 signals, etc.) are ignored. A one-item claim is exactly what 05 §7.5 forbids without an "insufficient evidence" qualifier.
4. **(M-1, fact — concrete F-R5 evidence) Threshold blindness is reproducible today:**
   - Topic at exactly 0.5 (Engineering Mechanics 1/2, SOM 1/2) → neither strength nor gap → **invisible**;
   - Thermodynamics 2/3 = 0.6667 < 0.67 → also invisible (float vs cutoff);
   - Only 0/3, 1/3 and 3/3 topics ever surface. The borderline learner P13 (~50% across topics) gets the bland profile Redline predicted.
5. **(C-12) Subject-level rollup absent.** Locked metadata has subject (Mechanical / Aptitude / Reasoning / Learning) and 07's `questions` table has `subject`; 05 §2.2 has `topic_accuracy` only; the code has one flat string per question. F-R4/F-R6 both lean on an aptitude-vs-technical read (P04 split). **Proposal: add `subject_accuracy` to the §2.2 aggregate and §4 bundle (additive metric, no threshold change) — D-02.**
6. **(L-4, fact) Topic naming drifts from the locked file** ("Aptitude · Time & Work" vs "Aptitude / Time & Work"; "Thermodynamics" vs "Thermo / Carnot"; "Learning Strategy" vs "Learning / Error recovery"). Harmless in the prototype; breaks joins against seeded metadata in the MVP.

### 2.5 Gap engine (knowledge / application / speed / consistency) ❌ (not implemented; spec fixes outstanding)

The prototype's gap list is *topic accuracy < 0.5* only. The spec's four typed gaps — each with `type`, `evidence`, `confidence:"probable"` (05 §3) — do not exist in code (fact):

| Gap | Spec rule (05 §3) | In code? | Redline issue |
|---|---|---|---|
| `knowledge_gap` | D1.acc < 0.5 **or** topic_acc < 0.5 on direct items | Partially, mis-scoped (2.4.2) | — |
| `application_gap` | D1.acc ≥ 0.6 **but** D3.acc < 0.5 | No — needs dimension data | — |
| `speed_gap` | `time.SPEED_GAP ≥ 2` | No — needs timing data | F-R4, F-R8 |
| `consistency_gap` | hard/unfamiliar drop > 0.4 vs easy | No | **F-R2** |

1. **(H-5) F-R2 is unfixed in spec *and* code.** The required fix (08 §6.2: *"require at least two hard/unfamiliar signals before a consistency gap becomes strong"*) is absent from 05 §3's rule. Worse, the locked 15 make the fragility structural: **exactly one H item exists (slot 15)** (fact). "Hard/unfamiliar signals" can reach 2 only if unfamiliar-*style* items count (slot 11 "Unfamiliar scenario", slot 15 "Hard unfamiliar"); the evidence set is undefined. A single wrong on slot 15 with all E items correct gives a 1.0 drop → `consistency_gap` from one item. **Owner decision D-05** (evidence set + rule wording).
2. **(M-1) F-R5 is unfixed in spec and code** — required fix "add a developing/borderline band" (08 §6.5) appears nowhere; concrete blindness cases in 2.4.4. **Owner decision D-06.**
3. **(M-5) F-R8 is unfixed as normative rules.** 05 §5's *example* output distinguishes "practice mode" vs "timed … reason: speed_gap", but no rule maps gap type → recommendation mode exists anywhere (fact). The code always emits "3 questions, practice mode with explanations" per gap and hard-codes "Timed Percentage" in the no-gaps fallback (fact). Golden cases: P03 (15/15, slow on moderate) → all topics strength → generic fallback (lucky copy, not evidence-driven); P09 (fast, careless) → concept-practice copy, no checking/accuracy framing. **Owner decision D-04/D-09.**
4. **(M-3) "Fast wrong" has no signal** (2.3.4) — P09's diagnostic read depends on it.

### 2.6 Explainability (05 §7) ⚠️

| Rule | Status | Evidence |
|---|---|---|
| 1. Every gap/priority cites its metric | Partial | Cards cite "X/Y correct" ✅; but typed gaps (when built) must cite D1/D3/ratio evidence; calibration note misattributes mid as high (2.2.2) |
| 2. "probable"/"suggests" language | Partial | Strengths: "probable strength. More evidence needed to confirm mastery." ✅ Gaps: "— priority" / "Targeted practice recommended" — **no "probable"** ❌ Calibration note asserts flatly ("You often doubted…") ❌ |
| 3. No personality/IQ/clinical language | ✅ | None found in any rendered copy |
| 4. Recommend, not diagnose | ✅ | No AI layer; template copy stays in lane |
| 5. Below minimum signal → "insufficient evidence" | ❌ | No min-n handling (2.4.3) |

Additionally the required gap payload shape (`{type, evidence, confidence:"probable"}`) is missing entirely (H-4): even a perfect topic-threshold list cannot satisfy 05 §3/§4 as written.

### 2.7 Redline findings status (in-scope five)

| ID | Finding | Fix owner | Status at audit | Blocking? |
|---|---|---|---|---|
| **F-R2** | Consistency gap can rest on one hard item | 02 + 05 | **Unfixed** — rule text unchanged in 05 §3; gap engine unimplemented; only one H item in the set | Yes, before consistency_gap ships (D-05) |
| **F-R4** | Speed gap confused with overthinking | 05 | **Unfixed** — `slow_easy` exists only in an example aggregate; SPEED_GAP still lumps E+M; no time code at all (H-2) | Yes, before speed_gap ships (D-03) |
| **F-R5** | Threshold blindness 0.5–0.65 band | 05 | **Unfixed** — no developing band; reproducible in the prototype (2.4.4) | Yes, before gap/strength lists ship (D-06) |
| **F-R7** | AI output needs schema + post-validation | 07 | **Not started** — no AI layer; 05 §5 gives the output schema and §4 the `must_not_claim` constraints, but **no validation procedure, violation taxonomy, or fallback policy is specified** (M-6) | Contract must be locked before `src/lib/ai.ts` (D-09) |
| **F-R8** | Recommendations must distinguish speed vs knowledge gaps | 05 | **Unfixed** as rules — example-only in §5; code emits one generic mode (M-5) | Yes, before recommendations ship (D-04) |

(F-R1 is confirmed **resolved and correctly implemented** — gate + hidden display; F-R3/F-R6/F-R9/F-R10 are tracked but out of this audit's scope, except where noted: F-R6 → D-02, F-R9 → L-2.)

### 2.8 Code-structure gap (H-1)
07 §4's structure (`src/lib/scoring.ts`, `evidence.ts`, `ai.ts`, `types.ts`, `src/app/...`) does not exist; there is no `package.json`, no TypeScript, no test runner, no `supabase/` schema (fact). The prototype cannot be imported by a test harness in its current form. Everything in §5 presumes the extraction seam; extraction must not change behavior (golden tests should pass identically before/after).

---

## 3. Spec-internal inconsistencies (for the spec patch, not code)

1. **Bucket enum triple-drift** — 05 §2.2 (`slow_easy`, `careful_hard`, `efficient`) vs §2.3 (`EFFICIENT/NORMAL/SPEED_GAP/CAREFUL_HARD/SLOW_WRONG/NO_EVIDENCE`) vs §4 (`SPEED_GAP/CAREFUL_HARD/EFFICIENT`) vs framework §6 (`CAREFUL`, `SLOW+WRONG`) (M-2).
2. **Uncovered time cells** — wrong + fast and wrong + normal are unclassifiable in §2.3 (M-3).
3. **Calibration matrix omits "mid"** while the locked folding rule uses it; enum value `mixed/insufficient` vs `mixed` (M-7/M-9).
4. **Strengths have no spec-side definition** — §5 shows a strength in the AI output example ("D1 acc 0.75 on 4 items") but §2/§3 define only *gap* cutoffs; the code invented 0.67 (M-4).
5. **Accuracy denominator** for the gate undefined under partial completion (M-9).
6. **`completion` metric and `NO_EVIDENCE`** are specified but have no producer in the current flow (L-2).
7. **Consistency rule operands undefined** — "hard/unfamiliar performance" and "easy performance": difficulty tiers (`difficulty_perf.E` vs `.H`) or dimension accs by tier? (feeds D-05).

*None of the above has been edited in `LEARNER_PROFILE_ENGINE_V1.md` by this audit — spec changes are owner-ratified (see §6).*

---

## 4. Prioritized findings

### P0 — blocks a faithful Engine Spec implementation
| ID | Finding | Where | Evidence |
|---|---|---|---|
| **H-1** | No `src/lib` / `src/app` implementation exists; the only scoring code is inline JS in `06_UX/prototype.html`, untestable and UI-coupled | repo / 07 §4 | file enumeration; `finish()` |
| **H-2** | Timing layer entirely unimplemented: `time_ms` never captured; ratios/buckets/D6 absent | prototype | response record `{i, sel, correct, topic, conf}` |
| **H-3** | Question signal metadata (id, slot, difficulty, expected time, primary/secondary) absent from code → dimension & difficulty aggregates and the §4 evidence bundle cannot exist | prototype `Q[]` vs 03b | field comparison |
| **H-4** | Four-type gap engine with `{type, evidence, confidence:"probable"}` payload unimplemented; current gap output violates 05 §3/§7 shape | prototype | gap cards |
| **H-5** | **F-R2 unfixed**: consistency rule can fire on a single hard item (only one H item in the locked 15); min-2 hard/unfamiliar signal rule missing from spec and code | 05 §3, 03b | required fix 08 §6.2 |

### P1 — correctness / trustworthiness of what ships next
| ID | Finding | Where |
|---|---|---|
| **M-1** | **F-R5 unfixed**: 0.5–0.67 band invisible (exact-0.5 topics and 2/3 Thermo vanish); no developing band | prototype; 05 §3 |
| **M-2** | **F-R4 unfixed**: no slow-easy separation; bucket enums inconsistent across 05 §2.2/§2.3/§4, framework §6 | spec; code absent |
| **M-3** | Time-bucket coverage hole: wrong+fast and wrong+normal responses unclassifiable (P09 signal lost) | 05 §2.3 |
| **M-4** | Unratified strength threshold 0.67 in code; topic gap rule applied to all items instead of "direct items" | prototype vs 05 §3 |
| **M-5** | **F-R8 unfixed**: no gap-type → recommendation-mode routing rules; one generic practice mode + hard-coded fallback | 05 §5; prototype |
| **M-6** | **F-R7 contract missing**: no AI-output validation procedure, violation taxonomy, or fallback policy; validation layer unimplemented | 05 §5; 07 §8 |
| **M-7** | Calibration: spec matrix omits "mid"; note copy misattributes mid as "high confidence"; flag (≥2) vs note (≥1) sensitivity mismatch | 05 §2.4; prototype |
| **M-8** | No min-signal / "insufficient evidence" handling: 1/1 topics claim "probable strength" (05 §7.5) | prototype |
| **M-9** | Enum drift `mixed` vs `mixed/insufficient`; gate denominator semantics undefined for partial completion | 05 §2.4/§2.5 |

### P2 — hygiene and watch items
| ID | Finding | Where |
|---|---|---|
| **L-1** | Stale display docs: 06 §2 still describes the readiness ring; dead `.ring` CSS — rebuild-from-notes risk of re-exposing the number | 06_UX |
| **L-2** | Skip/NO_EVIDENCE/abandonment paths unreachable in the flow (F-R9 UX); gate branch untestable via UI | prototype |
| **L-3** | Readiness computed client-side — hidden in display but reproducible from devtools; compute server-side in MVP | prototype / 07 §3 |
| **L-4** | Topic naming drift vs 03b (granularity and separators) — will break metadata joins | prototype vs 03b |
| **L-5** | `res.conf` entries lack qid/slot linkage | prototype |
| **L-6** | Registry lists `skills/05-learner-intelligence` but the folder does not exist (protocol step 7 gap) | `skills/` |

---

## 5. Proposed regression tests (do not implement until owner approves)

**Harness (proposal):** after the non-behavioral extraction of scoring into `src/lib/scoring.ts` + `src/lib/thresholds.ts` (07 §4), run with the MVP's chosen runner (vitest suggested). Golden fixtures from `08_REDTEAM` P01–P15 as `tests/fixtures/synthetic_learners.json`. **T-00 precondition:** extraction must not change outputs — same fixtures pass against the prototype's `finish()` logic and the module.

### RT-A · Readiness gating & hidden display
| ID | Case | Expected |
|---|---|---|
| RT-A1 | 11 answered, 100% correct | `readiness === null` |
| RT-A2 | 15 answered, 5/15 (0.333) | `null` (below 0.40) |
| RT-A3 | 15 answered, 6/15 (0.40 exactly) | non-null (pin the locked boundary, incl. lucky-guesser quirk §2.1.4) |
| RT-A4 | 12 answered, exactly ≥ 0.40 vs just below | non-null / `null` — pins D-08 denominator once decided |
| RT-A5 | 15/15, no pattern | 100 |
| RT-A6 | overconfidence pattern | `round((acc − 0.08)×100)`; underconfidence → `+0.03`; mixed → `+0` |
| RT-A7 | 15/15 + underconfidence (clamp) | 100, never 103 |
| RT-A8 | Render contract: any response set → result DOM contains **no** readiness/ring/number; profile payload to UI omits `readiness` | pass |
| RT-A9 | Constants identity: thresholds module equals locked set {1.3, 1.8, −0.08, +0.03, 0.5, 0.6, 2, 0.4-drop, 0.40, 12} | any drift fails CI |

### RT-B · Confidence calibration
| ID | Case | Expected |
|---|---|---|
| RT-B1 | wrong + high | overconf cell +1 |
| RT-B2 | wrong + mid | overconf cell +1 (locked folding) |
| RT-B3 | correct + low | underconf cell +1 |
| RT-B4 | correct + mid | no cell |
| RT-B5 | exactly 2 over | `overconfidence_pattern`; 1 over → mixed/insufficient |
| RT-B6 | 2 over + 2 under | pins precedence (spec order: over first) |
| RT-B7 | 0 confidence items | `mixed/insufficient` (canon name per D-07) |
| RT-B8 | Note copy: wrong+mid never described as "high confidence"; note sensitivity matches flag per D-07 | pass |

### RT-C · Timing buckets (spec §2.3 + D-03/D-04 decisions)
| ID | Case | Expected |
|---|---|---|
| RT-C1 | ratio = 1.3 exactly, correct | EFFICIENT |
| RT-C2 | ratio just > 1.3, correct | NORMAL |
| RT-C3 | ratio = 1.8 exactly, correct | NORMAL |
| RT-C4 | ratio just > 1.8, M/E, correct | SPEED_GAP (with `slow_easy` sub-count iff difficulty E) |
| RT-C5 | ratio just > 1.8, H, correct | CAREFUL_HARD |
| RT-C6 | ratio > 1.8, wrong (any difficulty) | SLOW_WRONG |
| RT-C7 | skipped | NO_EVIDENCE |
| RT-C8 | wrong + ratio ≤ 1.8 | pins D-04 bucket decision (today: unclassified) |
| RT-C9 | **F-R4 golden (P08):** 13/15 correct, slow on easy items | `slow_easy ≥ 1` tracked separately; profile ≠ plain speed_gap; recommendation ≠ concept review |

### RT-D · Gap engine & bands
| ID | Case | Expected |
|---|---|---|
| RT-D1 | D1 acc 0.40 | `knowledge_gap` (probable) |
| RT-D2 | D1 0.75, D3 0.40 | `application_gap` (probable) |
| RT-D3 | D1 0.75, D3 0.50 | no application gap (boundary 0.5 strict) |
| RT-D4 | D1 0.55, D3 0.30 | no application gap (D1 < 0.6) → surfaces via developing band (D-06), not silence |
| RT-D5 | SPEED_GAP count = 1 / = 2 | no gap / `speed_gap` |
| RT-D6 | **F-R2 golden:** one hard item wrong, easy strong | consistency signal **weak/probable only**; with ≥ 2 hard/unfamiliar signals wrong → `consistency_gap` per D-05 |
| RT-D7 | **F-R5 golden:** topic at 0.5 and at 2/3 | each surfaces as developing/band entry — never disappears |
| RT-D8 | topic n = 1 | never emits bare strength/gap; requires "insufficient evidence" qualifier (05 §7.5) |
| RT-D9 | **P04 golden:** aptitude 100%, technical low | subject-level split visible (D-02); no blended number anywhere |

### RT-E · Recommendations (F-R8) & explainability
| ID | Case | Expected |
|---|---|---|
| RT-E1 | `speed_gap` present | timed-mode recommendation, reason cites speed_gap |
| RT-E2 | `knowledge_gap`/`application_gap` | practice-mode + explanations, reason cites gap |
| RT-E3 | **P03 golden** (15/15, slow) | timed practice, **not** concept review |
| RT-E4 | **P09 golden** (fast, wrong) | accuracy/checking practice, **not** speed training |
| RT-E5 | every gap payload | has `type`, `evidence`, `confidence:"probable"` |
| RT-E6 | every strength/gap card | cites its metric; no mastery-confirmation language |

### RT-F · F-R7 AI output validation (contract per D-09)
| ID | Case | Expected |
|---|---|---|
| RT-F1 | valid schema output | accepted |
| RT-F2 | contains `must_not_claim` term (mastery confirmed / IQ / personality / clinical) | rejected |
| RT-F3 | contains a numeric claim absent from the evidence bundle | rejected |
| RT-F4 | missing `snapshot_disclaimer` | rejected |
| RT-F5 | gap without evidence citation / without "probable" | rejected |
| RT-F6 | validation failure ×N | fallback template used (per D-09), never raw model output |

### RT-G · Synthetic-learner golden suite (08 §3)
P01 → underconfidence pattern + strengths surfaced (not drowned in uncertainty); P02 → overconfidence pattern + knowledge gap + readiness **null** (1/15 = 0.067 fails the 0.40 floor — pin this); P06/P15 → readiness null (gate); P07 → probable-only language + stability disclaimer; P10 → `application_gap`; P13 → developing band populated. Each asserts the full §4 evidence bundle shape.

---

## 6. Owner decisions required (blocking sign-off)

| ID | Decision | Why it blocks |
|---|---|---|
| **D-01** | Ratify or replace the topic **strength** cutoff (code has 0.67; spec has none) and confirm strengths remain topic-level vs dimension-level (05 §5 example is dimension-based) | Unratified threshold is live in code (M-4) |
| **D-02** | Approve additive `subject_accuracy` rollup (Aptitude/Reasoning/Mechanical/Learning) in 05 §2.2 + §4 | F-R6 split + P04; no spec field exists |
| **D-03** | **F-R4:** slow-easy handling — (a) `SLOW_EASY` sub-count of SPEED_GAP (items difficulty E), and (b) does slow-easy count toward the `speed_gap ≥ 2` trigger or only toward an overthinker note? Also ratify canonical bucket enum (proposal: 05 §2.3 names) | Rule change; spec enums conflict (M-2) |
| **D-04** | **F-R8 + M-3:** bucket name and role for wrong+fast / wrong+normal responses (proposal: `FAST_WRONG`/`CARELESS` signal feeding checking-practice recommendations), and the gap-type → recommendation-mode routing table (proposal: speed→timed; knowledge/application→practice+explanations; consistency→graduated difficulty; careless→verification practice) | Spec hole + routing rules don't exist |
| **D-05** | **F-R2:** define the hard/unfamiliar evidence set (proposal: difficulty H **or** unfamiliar-style → slots 11 + 15) and rule wording: gap "strong" requires ≥ 2 such signals; with 1 signal → weak/probable only. Also define the drop operands (proposal: `difficulty_perf` E-acc minus H/unfamiliar-acc) | Rule change on locked gap cutoffs' semantics |
| **D-06** | **F-R5:** developing/band definition (proposal: 0.5 ≤ acc < strength-cutoff → "developing" band, always surfaced) and its learner-facing label | Rule change |
| **D-07** | Calibration: codify high/mid→confident in 05 §2.4 text (already locked in ledger — doc alignment); fix note copy ("high or somewhat confident"); align note sensitivity with flag (≥ 2 vs ≥ 1); canon enum `mixed/insufficient` | Copy + spec-text changes |
| **D-08** | Gate denominator for partial completion: accuracy over **answered** items (proposal) vs all 15 | Gate semantics under F-R9 skip/resume |
| **D-09** | **F-R7:** validation procedure + fallback policy (proposal: server-side validator; reject & regenerate up to N=2, then render template fallback; validation checks = schema + `must_not_claim` lexicon + numeric-claim ⊆ evidence bundle + required disclaimer + evidence citations). Note: prescriptive recommendation counts ("3 questions") are *not* metric claims — validator must distinguish | Contract for `src/lib/ai.ts` |

*Explicitly reaffirmed, not reopened: readiness remains **hidden** in MVP; all DEC-PENDING-2 constants (1.3/1.8, ±0.08/±0.03, 0.5/0.6/2/0.4 gap cutoffs, 0.40/12 floor) stay **locked and unchanged**. Any future display of the readiness number requires a new owner decision.*

---

## 7. Dependencies

| # | Dependency | Blocks |
|---|---|---|
| 1 | Non-behavioral extraction of scoring from `prototype.html` into `src/lib/scoring.ts` + `src/lib/thresholds.ts` (07 §4 scaffold) — **not yet approved to start** | entire regression suite (RT-*) |
| 2 | 03b locked-15 metadata (id, slot, difficulty, expected_time_sec, primary/secondary signals, subject/topic) must exist as machine-readable seed (`supabase/seed_questions.sql`, 07 §4) | H-3 metrics, RT-D, RT-C |
| 3 | Owner decisions D-01…D-09 | spec patch v1.1 (F-R2/R4/R5/R8 rules, enums, calibration text) and all behavior-touching code |
| 4 | F-R7 validation contract (D-09) → Agent 07 (`src/lib/ai.ts` + validator) | RT-F, AI integration |
| 5 | F-R9 (UX: skip/autosave/resume, Agent 06) | `completion`/`NO_EVIDENCE` producers, RT-A4/C7 |
| 6 | F-R3 stability disclaimers (Agent 06/02) | P07 golden language assertions |
| 7 | Test runner/tooling choice inside Phase 10 scaffold (Agent 07) | harness execution |
| 8 | Synthetic learner vectors (08 §3) — available now | RT-G fixtures (no blocker) |

---

## 8. Next action

1. **Owner reviews §4 (prioritized findings) and signs off / amends §6 (D-01…D-09)** — especially D-03/D-04/D-05/D-06 (the F-R2/R4/R5/R8 rule changes). *Until then: no scoring behavior changes, per instruction; this audit changes nothing.*
2. On approval, in order:
   a. **Agent 05** issues `LEARNER_PROFILE_ENGINE_V1.1` spec patch: F-R2 min-2 rule, F-R4 slow-easy split + canonical enums, F-R5 developing band, F-R8 routing table, calibration-matrix "mid" row + note rules, gate denominator, `subject_accuracy`, F-R7 validation contract.
   b. **Agent 07** scaffolds Phase 10 (`src/lib/…`), extracts scoring **without behavior change** (RT-00), then implements the approved rules behind the locked constants module.
   c. Tests RT-A…RT-G land with the extraction/rule PRs; Agent 08 re-runs P01–P15 against the engine as acceptance.
   d. **Agent 10** adds Task Board row (proposal: *T-13 · 05 · Scoring implementation audit + regression plan → this file*) and updates the open-findings tracker (F-R2/R4/R5 unfixed-in-spec status; F-R7 contract pending).
3. Also route the two text-only cleanups (L-1 ring docs, L-6 missing skill folder) to Agents 06/10 — not silently fixed here (protocol §Output discipline).

*Cortex will re-audit against the implemented `src/lib/scoring.ts` once Phase 10 lands, using RT-A…RT-G as the acceptance gate.*

---
*End of audit. Facts cited to file/section; inferences labelled; no locked threshold modified; no readiness number exposed.*
