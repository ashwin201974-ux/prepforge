# 03c — LOCKED SET IMPLEMENTATION AUDIT
**Agent 03 · Forge · Question Designer**
*Audit date: 2026-12-08 · Branch `arena/1be2af06-prepforge` · Base commit `6a790f1`*
*Scope: compare the code implementation against `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` (DEC-006).*
*Mode: **audit only**. Nothing in the locked set, the prototype, or any other file was edited. Every correction below is a proposal for Product Owner review.*

---

## 0. Headline

> **There is no code implementation to audit.** The requested file `src/lib/questions.ts` does not exist, and no `src/` tree, `package.json`, or application code exists anywhere in the repository (fact: `find . -type f` returns 26 files, all Markdown/HTML/JSON/YAML; single commit `6a790f1`; no branch contains the file).

The only executable representation of the 15 questions in the repo is `06_UX/prototype.html` (lines 170–233). I therefore audited:

1. **The locked 15 against itself** (internal consistency of prompts, options, keys, times, difficulty, topics, signals, confidence slots) — §3.
2. **The locked 15 against the prototype**, which is the de-facto implementation today — §4.
3. **The locked 15 against its own stated provenance** (the 45 candidates and the Agent 04 audit) — §6.

**Verdict: the prototype is a faithful *content* implementation (15/15 answer keys and 3/3 confidence slots correct, no semantic drift) but not a *usable instrument* — 4 of the 9 requested fields are entirely absent and a fifth is only partially carried, so 3 of the 4 locked gap rules can never fire. Separately, the locked file's provenance chain is broken for 7 of 15 items, and the answer-key distribution (11 of 15 = "B") lets a constant-B guesser score 73%.**

---

## 1. Evidence base

| Artifact | Role | Lines |
|---|---|---|
| `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` | Canonical set (DEC-006) | 179 |
| `03_QUESTIONS/DIAGNOSTIC_CANDIDATES_V1.md` | 45-candidate stock (audit source) | — |
| `06_UX/prototype.html` | **De-facto implementation** | 357 (questions at 170–233) |
| `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` | Scoring contract | 179 |
| `07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md` | Schema contract (§5, §6) | 265 |
| `04_VERIFICATION/QUESTION_QA_PROTOCOL.md` | Verification stamp | 99 |
| `02_ASSESSMENT/LEARNING_DIAGNOSTIC_FRAMEWORK.md` | Signal floors (§3, §7) | 218 |

**Method [F]:** parsed the 15 Markdown blocks and the `const Q = [...]` array programmatically; compared prompt, each of the 4 options, the key, the confidence flag, and the topic string with Unicode/whitespace normalisation; recomputed the key distribution, signal counts, and expected-time totals; re-solved all 15 items independently; cross-matched every locked item against the candidate stock by stem and by cited ID; cross-checked the Agent 04 re-solve log against the candidate file key-by-key.

**Convention:** `[F]` fact from files · `[I]` inference · `[H]` hypothesis. Severity uses the Agent 04 scale (SEV-1 blocker / SEV-2 fix-before-build / SEV-3 polish).

---

## 2. Field coverage summary

| Field required by locked set + 07 §6 | Present in implementation? | Count |
|---|---|---|
| Prompt (`q`) | ✅ yes | 15/15 (5 verbatim, 10 paraphrase) |
| Options (`o`) | ✅ yes | 15/15 (same 4 options, same order; 12 reworded) |
| Answer key (`a`) | ✅ yes | **15/15 correct** |
| Confidence slot (`conf`) | ✅ yes | **3/3 correct** (5, 12, 15) |
| Explanation | ❌ no field, never displayed | 0/15 |
| Expected time | ❌ no field, no target, no cap | 0/15 |
| Difficulty (E/M/H) | ❌ no field | 0/15 |
| Subject/topic/subtopic | ⚠️ one flat `topic` string | 5/15 faithful · 9/15 subtopic lost · 1/15 renamed |
| Primary / secondary signal (D1–D9) | ❌ absent everywhere | 0/15 |
| ID / slot / candidate code / set version | ❌ absent (positional coupling) | 0/15 |

Implementation item shape is 6 fields: `{style, topic, conf, q, o[], a}` (prototype 170–233). The canonical shape is 16 fields (07 §6, lines 127–147). **The gap is structural, not editorial.**

---

## 3. The locked 15 — internal audit (field by field)

Re-solved independently. All arithmetic, units, and keys check out.

| # | ID | Subject / Topic | Diff | Exp. | Key | Key verified | Primary/Sec. | Conf |
|---|---|---|---|---|---|---|---|---|
| 1 | S1-C1 | Mech / Thermo / First law | E | 45s | B | ✅ | D1 / — | |
| 2 | S2-C2 | Aptitude / Time & Work | E | 50s | B | ✅ 1/10+1/15=1/6→6d | D2 / D6 | |
| 3 | S3-C1 | Mech / Eng.Mech / Kinematics | M | 60s | B | ✅ 400/(2·5)=40 m | D3 / D5 | |
| 4 | S4-C1 | Mech / SOM / Stress–Strain | M | 50s | A | ✅ | D1 / D4 | |
| 5 | S5-C2 | Mech / Thermo / Carnot | M | 55s | A | ✅ 1−300/400=0.25 | D1 / D7 | ✅ |
| 6 | S6-C1 | Mech / TOM / Gear trains | M | 55s | B | ✅ 20/40 → half speed | D3 / D1 | |
| 7 | S7-C3 | Reasoning / Syllogism | M | 50s | B | ✅ (see AUD-08) | D4 / D2 | |
| 8 | S8-C1 | Mech / SOM / Beam deflection | M | 50s | B | ✅ | D5 / D9 | |
| 9 | S9-C1 | Mech / TOM / Kinematic pairs | M | 45s | B | ✅ (see AUD-08) | D1 / — | |
| 10 | S10-C2 | Aptitude / Compound Interest | M | 60s | C | ✅ 10000·1.1²−10000=2100 | D5 / D6 | |
| 11 | S11-C1 | Mech / Fluid / Buoyancy | M | 55s | B | ✅ | D3 / D4 | |
| 12 | S12-C1 | Aptitude / Percentage (timed) | E | 20s | B | ✅ 24+12=36 | D6 / D7 | ✅ |
| 13 | S13-C1 | Mech / Thermo / Carnot error | M | 55s | B | ✅ 400K/300K→0.25 | D8 / D4 | |
| 14 | S14-C1 | Learning / Error recovery | E | 40s | B | ✅ | D9 / D5 | |
| 15 | S15-C1 | Mech / Eng.Mech / Incline+friction | H | 90s | C | ✅ 50−0.3·86.6≈24 N | D3/D4 / D7 | ✅ |

**Aggregate facts:**
- Difficulty: E×4 (Q1, Q2, Q12, Q14), M×10, **H×1 (Q15)**.
- Expected time: 780 s total = **13.0 min** pure solving; mean 52 s; range 20 s–90 s.
- Confidence: slots 5, 12, 15 — matches DEC-007 and framework §5. ✅
- All 15 items have an explanation; none makes a personality/IQ/clinical claim (Constitution §4). ✅

**Internal metadata issues found here** are recorded as AUD-05, AUD-06, AUD-07, AUD-10 below.

---

## 4. Locked 15 vs the implementation (de-facto: `prototype.html`)

### 4.1 Prompts — PASS (5 verbatim, 10 paraphrased, **zero semantic drift**)

Verbatim: Q1, Q4, Q7, Q9, Q12.
Paraphrased for readability, meaning unchanged: Q2, Q3, Q5, Q6, Q8, Q10, Q11, Q13, Q14, Q15. Examples:

| # | Locked | Prototype |
|---|---|---|
| Q3 | "A car at 20 m/s brakes at 5 m/s² constant deceleration. Stopping distance ≈ ?" | "A car travelling at 20 m/s applies brakes producing a constant deceleration of 5 m/s². Approximately what distance does it cover before stopping?" |
| Q8 | "Need beam deflection but forgot the formula. Best FIRST step?" | "You must find the deflection of a loaded beam but cannot recall the exact formula. What is the best FIRST step?" |
| Q15 | "…preventing it sliding down ≈ ? (g ≈ 10 m/s²)" | "…preventing it from sliding down is closest to: (g ≈ 10 m/s²)" |

No paraphrase changes the correct answer, the number of valid options, or the difficulty of the reasoning. **The prototype wording is often closer to the *candidate* file than to the locked file: 8 of its 15 stems (Q1, Q2, Q3, Q4, Q12, Q13, Q14, Q15) are verbatim candidate text**, which is the version-skew symptom in §6.

### 4.2 Options — PASS (same four options, same order, 12 reworded)

All 15 items have the identical option *set* in the identical *position*; the key index is unchanged in every case. 12 options were expanded for readability, e.g.

- Q1 B–D: identical (letter prefixes only).
- Q4 A: "…strain is resulting deformation…" → "…strain is the resulting deformation…" (grammar only).
- Q6 A–C: "Twice as fast" → "Twice as fast as the driver".
- Q8 A–D: "Guess the closest formula" → "Guess the closest formula you remember" etc.
- Q9 B: "A joint between two links constraining relative motion" → "…that constrains their relative motion".
- Q11 A–C: "Denser, pushing up" → "Denser than the surrounding air, pushing it up".
- Q13 A–D: "Method correct" → "Nothing; the method is correct".
- Q15 A: "0 N" → "0 N (it won't slide)".

One item is arguably *improved* by the paraphrase: Q15 option A now reads as a statement a student could actually hold, restoring the misconception it was meant to capture.

### 4.3 Answer keys — PASS 15/15

Every keyed letter matches; no item has a wrong key in the implementation. (The key *distribution* is a different matter — AUD-04.)

### 4.4 Explanations — **ABSENT 0/15** → AUD-01

The locked set carries 15 explanation strings and 07 §5 lists `explanation` as a `questions` column. The prototype has no explanation field and never shows one, including on the result screen. The result screen nevertheless promises practice "with explanations" (line 345) — a promise no data in the repo can keep.

### 4.5 Expected time — **ABSENT 0/15** → AUD-01 (most consequential)

- No `expectedTimeSec` value for any item; no per-item target or time cap.
- One generic stopwatch runs on *all 15* items (lines 272–274) and **is discarded** — `res.answers.push({i, sel, correct, topic, conf})` (line 281) stores no timing.
- Consequence: `time_ratio = actual/expected` (05 §2.3) and the locked 1.3/1.8 thresholds (DEC-PENDING-2) are uncomputable. **D6 (needs 3 signals) has zero evidence; SPEED_GAP and CAREFUL_HARD can never be produced.**
- Q12's locked status is "Timed challenge · E · **20s target**". In the prototype Q12 is indistinguishable from the 90 s hard item: no countdown, no pressure, no record. Its two declared signals (D6, D7) are both unmeasured.
- Q15's 90 s allowance is equally unenforced: a learner may spend five minutes on it and nothing distinguishes that from a 20 s answer.

*Forward-looking trap:* on Q5, Q12 and Q15 the confidence row appears **after** the answer and blocks "Next" (lines 183–190, 264–269). Any future timing wired to the `Next` click will charge confidence deliberation to the item's response time — contaminating exactly the three items whose timing is most diagnostic (Q12 is the timed item). The clock must stop at option selection.

### 4.6 Difficulty — **ABSENT 0/15** → AUD-01

No E/M/H value exists. Difficulty is required by three separate contracts: time classification (`difficulty <= M` vs `== H`, 05 §2.3), `difficulty_perf {E, M, H}` (05 §2.2), and the consistency gap ("hard/unfamiliar drop > 0.4 vs easy", 05 §3). With one hard item in the set (Q15), even a correct implementation could not compute a stability index — this is Redline F-R2, still open and still unreachable.

### 4.7 Subject / topic — **PARTIAL** 5/15 faithful → AUD-09

The prototype's single flat `topic` string is the **only grouping key** in the entire scoring path (line 296). Nine items lose their subtopic and one is renamed:

| # | Locked Subj/Topic/Subtopic | Prototype `topic` | Status |
|---|---|---|---|
| 1 | Mechanical / Thermodynamics / First law | Thermodynamics | subtopic lost |
| 2 | Aptitude / Time & Work | Aptitude · Time & Work | ✅ |
| 3 | Mechanical / Eng.Mech / Kinematics | Engineering Mechanics | subject + subtopic lost |
| 4 | Mechanical / SOM / Stress–Strain | Strength of Materials | subject + subtopic lost |
| 5 | Mechanical / Thermodynamics / Carnot | Thermodynamics | subtopic lost |
| 6 | Mechanical / TOM / Gear trains | TOM · Gear trains | ✅ |
| 7 | Reasoning / Syllogism | Reasoning · Syllogism | ✅ |
| 8 | Mechanical / SOM / Beam deflection | Strength of Materials | subtopic lost |
| 9 | Mechanical / TOM / Kinematic pairs | TOM · Kinematic pairs | ✅ |
| 10 | Aptitude / Compound Interest | Aptitude · Compound Interest | ✅ |
| 11 | Mechanical / Fluid / Buoyancy (applied) | Fluid Mechanics | subtopic lost |
| 12 | Aptitude / Percentage (timed) | Aptitude · Percentage | "timed" lost |
| 13 | Mechanical / Thermodynamics / Carnot error | Thermodynamics | subtopic lost |
| 14 | Learning / Error recovery | **Learning Strategy** | **renamed** |
| 15 | Mechanical / Eng.Mech / Incline+friction | Engineering Mechanics | subject + subtopic lost |

This is not cosmetic: collapsing Q1/Q5/Q13 into "Thermodynamics" and Q3/Q15 into "Engineering Mechanics" changes the profile output (§5, worked example 3).

### 4.8 Primary / secondary signals — **ABSENT 0/15** → AUD-01

Not one D1–D9 label exists in the implementation. Consequences are structural:

| Locked gap rule (05 §3, 07 §7) | Reachable in prototype? |
|---|---|
| Knowledge gap — `D1.acc < 0.5` | ❌ no D1 aggregate (a *topic* proxy is used instead — see AUD-02) |
| Application gap — `D1 ≥ 0.6 AND D3 < 0.5` | ❌ impossible |
| Speed gap — `SPEED_GAP ≥ 2` | ❌ impossible (no time) |
| Consistency gap — hard drop > 0.4 | ❌ impossible (no difficulty) |

The prototype substitutes a rule that is **not in the locked taxonomy**: any topic whose accuracy is `< 0.5` (line 316) becomes `"<topic> — priority"`. Three of the four locked gaps are unreachable, and the one that is reachable is a different construct.

### 4.9 Confidence slots — PASS 3/3, with one copy contradiction → AUD-03

- `conf:true` on Q5, Q12, Q15 only (prototype 189, 216, 230) — matches DEC-007 and framework §5. ✅
- Third-party gate: confidence row appears only after an option is chosen and must be answered before "Next" enables (lines 264–269) — matches UX notes line 29. ✅
- `mid` is correctly treated as "confident" in the overconfidence test (`c.conf==="high"||c.conf==="mid"`, line 301), matching DEC-PENDING-2's "high/mid = confident, low = unsure". ✅
- **Contradiction:** the intro copy promises "**two** quick confidence checks" (line 103) while the code asks three, and `UX_PROTOTYPE_NOTES.md` line 29 correctly says slots 5, 12, 15. The learner-facing copy is wrong.

### 4.10 Readiness + calibration — PASS

- Gate implemented exactly as 05 §2.5: `total >= 12 && acc >= 0.40`, `calAdj = −0.08 / +0.03 / 0`, `clamp`, `round` (lines 304–309). ✅
- Value computed and **not displayed**, per DEC-PENDING-2 (comment at lines 320–323). ✅
- Calibration flag thresholds (`over ≥ 2`, `under ≥ 2`) match 05 §2.4. ✅
- Nit: the *displayed* calibration note fires on a **single** event (`over >= 1`, `under >= 1`, lines 336–339) and says *"You often doubted answers you actually got right (1 case(s))"* — "often" on n=1 overstates, against Constitution §3 (honest claims). SEV-3, see AUD-11.

---

## 5. Behavioural audit — does the implementation reproduce the engine's intended behaviour?

Four worked runs of the prototype's actual logic, using the locked vectors from `08_REDTEAM` and the key distribution.

**Run 1 — constant-B guesser (does not exist in the red-team set; new adversarial learner).**
Answers B everywhere → 11/15 correct (**73.3%**). Evidence gate passes (≥12 items, ≥0.40). Calibration: Q5 ✅ high, Q12 ✅ high, Q15 ❌ high → 1 overconfident event → flag `mixed` → **no penalty**. Output: **7 strengths** (Time & Work, Gear trains, Syllogism, Kinematic pairs, Fluid Mechanics, Percentage, Learning Strategy), 1 gap (Compound Interest), 2 silent, and a hidden readiness of 73.
→ A learner with zero knowledge is profiled as strong across seven areas. This is F-R1's original failure mode re-entering through the **answer-key distribution** rather than through the formula. SEV-1 (AUD-04).

**Run 2 — P03 "strong but slow" (Redline):** 15/15, ratio > 1.8 on moderate items. Prototype sees all topics at 100% → all strengths, **no speed gap**, and with no gaps the recommendation falls to "Mixed refresher / Timed Percentage". The learner needs timed practice; they get a generic refresher. F-R8 ("recommendation must distinguish speed from knowledge") remains unimplemented. SEV-2.

**Run 3 — only Q13 (Carnot error item) wrong:** 2/3 in "Thermodynamics" → **"Thermodynamics — priority"** from a single D8 error-recognition failure. A metacognition weakness is reported as a thermodynamics knowledge gap. The instrument's only D8 signal is destroyed by the topic bucket. SEV-2.

**Run 4 — only Q15 (the one hard item) wrong:** 1/2 in "Engineering Mechanics" → accuracy 0.50, which is ≥ 0.5 and < 0.67 → **neither strength nor gap: the item produces no output at all.** The edge-of-ability item is silent, and with only one H item, consistency inference is structurally impossible. SEV-2 (ties to F-R2).

**Structural evidence behind runs 2–4:**
- 11 topic buckets, **8 of them contain a single item**. Any wrong answer in those 8 instantly produces a "priority" gap from n=1.
- No minimum-evidence floor on strengths/gaps, although the framework sets explicit per-dimension floors (D1≥3, D2≥2, D3≥2, D4≥2, D5 1–2, D6≥3, D7≥3, D8 1–2, D9 1–2 — framework §3, lines 52–61) and 05 §7.5 requires *"insufficient evidence"* below those floors.
- The 0.5–0.67 band is silent — Redline F-R5 ("add a developing/borderline band", mitigation assigned to 05/06) is not implemented.
- 08 P05 mitigation *"surface dimension-level evidence"* is not implemented (no dimensions exist).

---

## 6. Provenance and audit-chain integrity (**the most serious class of finding**)

### 6.1 Seven locked items cite a candidate ID that contains a different question — AUD-05

`DIAGNOSTIC_FINAL_15_LOCKED.md` says (line 6) *"Selected by Product Owners from `DIAGNOSTIC_CANDIDATES_V1.md` (45 candidates)"*. Comparing each locked item with the candidate it cites:

| Locked | Cites | Cited candidate's actual content (file line) | Locked content | Verdict |
|---|---|---|---|---|
| Q5 | S5-C2 | **SOM / Young's modulus**, key A (229) | Thermo / Carnot, key A | wrong ID (content is S5-C1, line 214) |
| Q6 | S6-C1 | **Fluid / Continuity**, key **C** (263) | TOM / Gear trains, key **B** | different item *and* different key |
| Q7 | S7-C3 | **Reasoning / Logical relations**, key **C** (342) | Reasoning / Syllogism, key **B** | different item *and* different key |
| Q8 | S8-C1 | **Problem solving / Missing information**, key B, E/45s (361) | SOM / Beam deflection, key B, M/50s | different item, difficulty & time changed |
| Q9 | S9-C1 | **Thermo / Enthalpy**, key B, E/45s (410) | TOM / Kinematic pairs, key B, M/45s | different item |
| Q10 | S10-C2 | **Aptitude / Profit & Loss**, self-flagged broken key (474) | Aptitude / Compound Interest | different item |
| Q11 | S11-C1 | **Eng.Mech / Potential energy**, key B (508) | Fluid / Buoyancy, key B | different item |

**Fact:** the stems of Q6, Q7, Q8, Q9, Q10 and Q11 appear **nowhere** in the 45-candidate file (verified by normalised full-stem search: 0 matches). Six items in the locked 15 were never part of the audited stock. Q5's text matches S5-C1, not the cited S5-C2.

**Consequence:** Sentinel's coverage rule — *"audit all 45 candidates so the final-15 selection is made from verified stock"* (04 §5) — is satisfied for only **8 of 15** items. Those seven items have not passed checklist C1–C10 as locked.

**Inference [I]:** an auditor working from IDs (as 04 §7 does) verifies the wrong item and records the wrong key — which is exactly what happened, see 6.2.

### 6.2 The Agent 04 verification stamp is stale — AUD-06

Comparing all 44 keys recorded in `QUESTION_QA_PROTOCOL.md` §7 against the candidate file key-by-key: **9 disagree**.

| ID | 04 §7 log says | Candidate file says |
|---|---|---|
| S5-C1 | B | **A** |
| S5-C3 | A | **B** |
| S6-C1 | B | **C** |
| S6-C2 | D | **B** |
| S7-C2 | A | **B** |
| S7-C3 | B | **C** |
| S9-C3 | A | **B** |
| S10-C1 | B | **C** |
| S10-C3 | B | **C** |

Independently checked: S10-C1 (72 km/h over 300 m = 20 m/s → 15 s) is option **C**, so the *file* is right and the *log* is stale. The pattern (keys shifted by one position on several items) is consistent with **option re-ordering after the audit** [I]. Likewise 04 §7 line 68 records "S5: C1 B, C2 A (25%)" — neither matches the file (S5-C1 = A, S5-C2 = Young's modulus).

**Net effect:** the file `04_VERIFICATION` claims *"Clear: 40 candidates (now 45)"* (line 90), but that stamp does not correspond to the current text of the candidate file, and the locked file does not correspond to the candidate file for 7 items. **The locked set is not currently traceable to a verified source.** No implementation built on it can inherit a clean audit chain.

---

## 7. Signal-count recheck (locked file line 38)

The locked file claims: `D1×4, D2×2, D3×4, D4×4, D5×4, D6×3, D7×3, D8×1, D9×2` (27 total). Recomputed from the locked table itself (primary **or** secondary on an item):

| Dim | Items | Reached | Floor (framework §3) | Meets? |
|---|---|---|---|---|
| D1 | Q1, Q4, Q5, **Q6(sec)**, Q9 | **5** | 3 | ✅ |
| D2 | Q2, **Q7(sec)** | 2 | 2 | ✅ (only via one secondary) |
| D3 | Q3, Q6, Q11, Q15 | 4 | 2 | ✅ |
| D4 | Q7, **Q15(dual)**, Q4(sec), Q11(sec), Q13(sec) | **5** | 2 | ✅ |
| D5 | Q8, Q10, Q3(sec), Q14(sec) | 4 | 1–2 | ✅ |
| D6 | Q12, Q2(sec), Q10(sec) | 3 | 3 | ✅ (only via secondaries) |
| D7 | Q5(sec), Q12(sec), Q15(sec) | 3 | 3 | ✅ — **but zero primary signals** |
| D8 | Q13 | 1 | 1–2 | ✅ at floor |
| D9 | Q14, Q8(sec) | 2 | 1–2 | ✅ |

Total **29**, not 27. The claimed line mixes counting bases: D1 is counted primaries-only (ignoring Q6's D1 secondary), while D4 omits Q15's second primary. Two structural notes: **D7 (calibration) is measured only through secondary signals**, and **D2 and D6 meet their floors only through one secondary each** — so any implementation that honours "primary signal only" silently drops three dimensions below floor.

---

## 8. Proposed implementation contract (`src/lib/questions.ts`) — for owner approval, not created

Derived strictly from 07 §6 and 05 §2.1, so the build starts from a complete field set rather than the prototype's 6:

```ts
type Signal = "D1"|"D2"|"D3"|"D4"|"D5"|"D6"|"D7"|"D8"|"D9";

interface Question {
  id: string;            // "S1-C1" — the *true* candidate code (see D3)
  slot: number;          // 1..15 — never rely on array order
  setVersion: string;    // e.g. "locked-v1" — required (AUD-05/R5)
  style: string;         // "Technical concept" …
  subject: string;       // "Mechanical" | "Aptitude" | "Reasoning" | "Learning"
  topic: string;         // "Thermodynamics" | "Time & Work" …
  subtopic?: string;     // "First law", "Carnot error", "Incline+friction" …
  difficulty: "E"|"M"|"H";
  expectedTimeSec: number;   // 45, 50, 60, 20 … (Q12 target = 20)
  primarySignal: Signal;     // Q15 needs an explicit resolution — see AUD-06/§7
  secondarySignal?: Signal;
  confidenceAsked: boolean;  // true on slots 5, 12, 15 only
  prompt: string;
  options: { position: "A"|"B"|"C"|"D"; text: string; isCorrect: boolean }[];
  explanation: string;       // present for all 15 in the locked file
}

interface Response {         // superset of 05 §2.1
  qid: string; slot: number; selected: "A"|"B"|"C"|"D";
  correct: boolean; timeMs: number; expectedMs: number;
  confidence: "high"|"mid"|"low"|null;
  primary: Signal; secondary?: Signal; difficulty: "E"|"M"|"H";
}
```

Open schema question that must be answered before this file is written: **Q15's `primarySignal` is "D3/D4"** in the locked file — a single-primary column cannot store it (AUD-06/§7). Either split it into `primarySignal: D3` + `secondarySignal: D4` (losing D7, which is currently secondary) or extend the type to `primarySignals: Signal[]`.

---

## 9. Consolidated discrepancies

| ID | Sev | Where | What | Evidence |
|---|---|---|---|---|
| **AUD-01** | **SEV-1** | `src/lib/questions.ts` (requested) | **File does not exist.** No `src/`, no `package.json`, no application code; single commit; no branch has it. Code-level comparison impossible; `prototype.html` audited as de-facto implementation. | `find`, `git log --all`, `git branch -a` |
| **AUD-02** | **SEV-1** | `prototype.html` 295–316 | Strengths/gaps are computed from **topic accuracy**, not the locked gap taxonomy. Application, speed and consistency gaps are unreachable; the emitted "priority" gap is a construct absent from 05 §3. | 05 §3; prototype 315–316 |
| **AUD-03** | SEV-2 | `prototype.html` 103 | Intro copy promises "**two** quick confidence checks"; code asks **three** (Q5, Q12, Q15) and UX notes say three. | line 103 vs 189/216/230; DEC-007 |
| **AUD-04** | **SEV-1** | Locked 15 keys | **Key position bias: A×2, B×11, C×2, D×0.** A constant-B respondent scores 11/15 (73.3%), passes the evidence gate, gets 7 strengths, and incurs no calibration penalty. | recomputed distribution; §5 Run 1 |
| **AUD-05** | **SEV-1** | Locked file 76–131 | **Provenance broken for 7/15 items.** Q5–Q11 cite candidate IDs holding different questions; Q6/Q7 also cite different keys; content of Q6–Q11 is absent from the 45. Only 8/15 items come from audited stock. | §6.1; normalised stem search |
| **AUD-06** | **SEV-1** | `04_VERIFICATION` §7 | **9 of 44 logged keys disagree with the candidate file** (S5-C1, S5-C3, S6-C1, S6-C2, S7-C2, S7-C3, S9-C3, S10-C1, S10-C3). Audit stamp is stale; option re-ordering after audit is the likely cause [I]. | §6.2 |
| **AUD-07** | SEV-2 | Prototype data model | **No explanation, time, difficulty, subject/subtopic, signal or ID fields** (6 of 16 canonical fields present). 07 §6 and 05 §2.1 cannot be satisfied; the AI evidence bundle has 6 of 9 inputs missing. | 07 §6 (127–147); 05 §2.1 (15–20) |
| **AUD-08** | SEV-2 | Locked line 38 | Signal-count line is arithmetically inconsistent (27 claimed, 29 actual) and mixes counting bases. | §7 |
| **AUD-09** | SEV-2 | Prototype `topic` strings | 9/15 lose subtopic; Q14 renamed "Learning Strategy"; the flat string is the sole scoring key, merging distinct dimensions (Q1/Q5/Q13; Q3/Q15). | §4.7 |
| **AUD-10** | SEV-2 | Locked file 166–175 | Lock note still calls readiness weights, calibration thresholds, **1.3/1.8 time ratios** and the min-evidence rule "provisional (not yet locked)", contradicting DEC-PENDING-2, which locks them "as final". The source-of-truth file disagrees with the decision ledger. | DECISIONS.md DEC-PENDING-2 |
| **AUD-11** | SEV-3 | Prototype 336–339 | Calibration note fires on one event and says "You **often** doubted… (1 case(s))" — overclaim against Constitution §3. | lines 336–339 |
| **AUD-12** | SEV-3 | Prototype 332–333 | Strengths are hedged ("probable strength… more evidence needed") but gaps are not ("— priority", "Targeted practice recommended"). Asymmetric hedging; 05 §3 requires every gap to carry "probable". | lines 327 vs 332 |
| **AUD-13** | SEV-3 | Locked Q7, Q9 | Q7 asks "Which MUST be true?" with a **"may be"** key (category mismatch, defensible by convention, no better option exists); Q9 option A "Two gears meshing" is a true *example* of a kinematic pair, so the item relies on an implicit "definition" reading. Both survive, both are ambiguity-adjacent (C4), and neither has actually been through Sentinel because neither is in the stock. | Q7/Q9 blocks |
| **AUD-14** | SEV-3 | Prototype 99–103 | Copy says "~8–15 minutes" but locked expected times already total **13.0 min** of pure solving, before reading and three confidence prompts; the 8-minute floor is unattainable and the 15-minute ceiling is likely exceeded. | sum of 45+50+…+90 = 780 s |
| **AUD-15** | SEV-3 | Prototype 103 | Copy says "a few timed questions"; only **one** item (Q12) is timed in the locked design, and in code no item is timed at all (a stopwatch displays on all 15 with no target). | line 103; §4.5 |

**Items with *no* discrepancy:** all 15 prompts (semantics), all 60 options (set + order), all 15 answer keys, all 3 confidence slots, readiness gate, calibration flag, and the "probable / not a validated score" disclaimer language.

---

## 10. Risks

| # | Risk | Likelihood | Impact | Note |
|---|---|---|---|---|
| R1 | **Build starts from a locked file that cannot be traced to a verified source** (AUD-05/06) | High [F] | High | A database seeded from `03b` would carry 7 unverified items and 2 keys that contradict the cited candidates. Fixing item text after seeding becomes a migration. |
| R2 | **Answer-key bias survives into production** (AUD-04) | Certain [F] | High | A 73% floor for a constant-B guesser invalidates every strength claim and re-opens F-R1. Cheap to fix now (option re-ordering), expensive after launch data exists. |
| R3 | **The instrument cannot measure what it claims** (AUD-01/07) | High [F] | High | Without time, difficulty and dimension labels, 3 of 4 gaps are unreachable and D6/D8 are permanently unmeasured — regardless of how good the UI is. |
| R4 | **Single-item topics produce "priority" gaps** (AUD-02/09) | Certain if shipped as-is [F] | Medium-High | 8 of 11 buckets are n=1; contradicts framework §3 floors and 05 §7.5. Erodes the "honest claims" moat (Constitution §3). |
| R5 | **Provenance drift recurs** (AUD-05/06 pattern) | High [I] | Medium | Text was edited in ≥3 places (candidates, locked, prototype) with no version marker and no re-verification. There is no `set_version` in the prototype (07 §5 has one). |
| R6 | **Timing contaminated by the confidence prompt** when timing is finally implemented (Q5/Q12/Q15) | Medium [I] | Medium | The clock currently runs until "Next"; Q12 is both the timed item and a confidence item. |
| R7 | **Governance text contradicts the ledger** (AUD-10) | Certain [F] | Medium | Readers of `03b` will treat locked thresholds as provisional; implementers of 05/07 will treat them as final. |
| R8 | **`src/lib/questions.ts` never existed, so "compare implementation" may have been requested against a file the requester believes exists** | — | Medium | Confirm whether a branch, PR, or local build is missing from the repo before the next audit. |

---

## 11. Decisions needed (owner sign-off; nothing below has been applied)

| # | Decision | Options | Agent 03 recommendation |
|---|---|---|---|
| **D1** | Where is the implementation? | (a) confirm no code exists yet and re-scope this audit to the prototype; (b) point to the missing branch/PR | **(a)** — proceed to build the canonical TS module next (§8, §12). |
| **D2** | Key-position bias (AUD-04) | (a) re-order options on the 9 non-numeric items to reach ≈A3/B4/C5/D2; (b) keep as-is and rely on the practice loop; (c) rebalance all 15 | **(a)**. Keep numeric items (Q2, Q3, Q5, Q10, Q12, Q15) in ascending value order — their key position is then determined by the value and should not be forced. Proposal only: Q1 B→D, Q6 B→C, Q7 B→A, Q8 B→C, Q9 B→D, Q11 B→A, Q13 B→D, Q14 B→A (swap option text; keys follow). Requires DEC-006 amendment + full Sentinel re-verify. |
| **D3** | Provenance (AUD-05/06) | (a) re-cite each locked item to its true candidate ID and mark the 6 new items "authored post-stock — unaudited"; (b) revert Q6–Q11 to their cited candidates and rebuild the set; (c) run a fresh Sentinel pass over the locked 15 as text | **(c) + (a)**: correctness first, paper trail second. A re-audit of 15 items is cheap; a wrong key at launch is not. |
| **D4** | Gap taxonomy in the MVP (AUD-02) | (a) implement 05 §3 exactly (dimension-level, min-evidence floors, 4 gap types); (b) keep topic-level output but add an n≥2 floor and a "developing" band; (c) ship topic-level as-is | **(a)** for the MVP build; **(b)** only as an interim for the prototype so demos stop over-claiming. |
| **D5** | Timing semantics (AUD-07) | (a) store `time_ms` + `expected_ms`, stop the clock at option-click for confidence items, enforce no cap; (b) also cap Q12 at 20 s | **(a)**. Capping changes what D6 measures; keep 20 s as a *target*, per Sentinel F-05. |
| **D6** | Explanation surface | (a) show explanations in the practice loop only (not the diagnostic); (b) show after completion in a review screen; (c) never | **(a)** — preserves "no right/wrong pressure" in the diagnostic while making Q13's error-analysis teachable. |
| **D7** | Stale lock note (AUD-10) | (a) update `03b` to reference DEC-PENDING-2; (b) leave and let 05/07 govern | **(a)** — the source-of-truth file must not contradict the ledger. |
| **D8** | ID and version discipline for future revisions | (a) adopt `set_version` + immutable option order; (b) continue free editing with manual re-verify | **(a)** — cheap, and it prevents a repeat of AUD-05/06 and of the 8 verbatim-candidate stems now living in the prototype. |

---

## 12. Next action

1. **Owner:** answer D1 (where the implementation is / confirm none) and D2 (key rebalance) — these gate everything else.
2. **Agent 03 (me), on approval only:** amend `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` to (a) correct the 7 candidate citations, (b) recompute the signal-count line to 29 with one stated counting basis, (c) resolve Q15's dual primary, (d) replace the stale "provisional" lock note with the DEC-PENDING-2 status — as a **v2 re-lock**, with a diff table for owner sign-off.
3. **Agent 04 (Sentinel):** re-run C1–C10 over the locked 15 **as locked text** (not by ID), and re-stamp the 9 stale keys.
4. **Agent 07 (Blueprint):** implement `src/lib/questions.ts` against the §8 contract, then the 05 §3 gap engine — **before** the UI is wired to a scoring model that cannot produce three of its four gap types.

**Files produced (first pass):** this file only — the locked set, the prototype, the engine and the architecture were untouched, pending owner decisions D1–D8. **Second pass (same session, owner-authorised) is recorded in §13 below.**

**Dependencies:** owner decisions D1–D8 → Agent 03 v2 re-lock → Agent 04 re-audit of the locked text → Agent 07 build of `src/lib/questions.ts` + the 05 §3 gap engine. Until those land, any scoring UI built on the current prototype will emit a profile that cannot measure D6, D8, speed gaps, application gaps, or consistency gaps — and will report them with a top-line answer-key bias of B×11/D×0.


---

## 13. Status update — second pass, 2026-12-08

Owner directed all three next actions. The **locked question set was not touched** (`DIAGNOSTIC_FINAL_15_LOCKED.md` is unchanged); everything below is code or a proposal document.

**New files**

| File | Purpose |
|---|---|
| `src/lib/types.ts` | Canonical types: 16-field `Question`, `Response` (05 §2.1 superset), `ObjectiveEvidence` (05 §4), framework §3 floors, evidence/readiness constants |
| `src/lib/questions.ts` | `locked-v1` transcription with `provenance` + `verificationStatus`; `validateQuestionSet()`, `dimensionCoverage()`, `getQuestionBySlot()` |
| `03_QUESTIONS/AGENT_03_LOCKED_SET_V2_RELOCK_PROPOSAL.md` | DT-1…DT-7 diffs for the 7 remaining findings, itemised for per-item sign-off |

**Verification performed** (not assertions — executed)
- `tsc --strict --noUnusedLocals --noUnusedParameters` → 0 errors on both modules.
- `validateQuestionSet()` → PASS, 0 errors (15 items, unique slots, 4 options each, exactly one key, confidence on 5/12/15, one timed item, every dimension above its floor).
- Locked-text fidelity: every prompt, all 60 options and all 15 explanations matched the Markdown verbatim — **0 mismatches**.
- Engine vectors (10): all-B guesser, perfect/normal, perfect/slow (>1.8×), P01 strong-but-shy, P02 weak/high-confidence, abandoner (9 items), only-Q13-wrong, only-Q15-wrong, application gap, speed+knowledge gap. Each produced the expected gap type or an explicit "no claim".
- Full page driven through a stub DOM: 15 items answered, all four result sections rendered, no runtime error, Next correctly gated by the confidence row.

**Finding-by-finding status**

| ID | Status | Where |
|---|---|---|
| AUD-01 | **Partially resolved** — the data implementation now exists (`src/lib/questions.ts`); no application code yet (that is 07/T-12) | `src/lib/` |
| AUD-02 · gap taxonomy | **Fixed in prototype** — dimension-level rules, all four locked gap types reachable, no topic-level "priority" construct | prototype `computeProfile` |
| AUD-03 · "two" confidence checks | **Fixed** — copy now says three | prototype line 103 |
| AUD-04 · key bias B×11/D×0 | **Open** — needs an owner decision; proposal **DT-5** | — |
| AUD-05 · 7 wrong citations | **Open in the locked file**; truth is now encoded in `provenance` per item; proposal **DT-1** | `questions.ts` |
| AUD-06 · 9 stale audited keys | **Open** — Agent 04 must re-stamp | — |
| AUD-07 · missing fields | **Fixed** — 16 fields in the module, full field set in the prototype | `types.ts`, prototype |
| AUD-08 · signal count 27 vs 29 | **Open** — proposal **DT-2** | — |
| AUD-09 · topic fidelity | **Fixed** — `subject`/`topic`/`subtopic` stored and displayed; Q14 restored to "Error recovery" | `questions.ts` |
| AUD-10 · stale lock note | **Open** — proposal **DT-4** | — |
| AUD-11 · "often" on 1 case | **Fixed** — a pattern is claimed only at ≥2 events; single events are described as single | prototype |
| AUD-12 · asymmetric hedging | **Fixed** — every gap reads "probable gap" and cites its metric | prototype |
| AUD-13 · Q7/Q9 ambiguity | **Q9 proposed** (DT-6); Q7 documented as a convention | proposal |
| AUD-14/15 · time and count copy | **Fixed** — "~13–18 minutes", "one timed challenge" | prototype |

**New behaviour that closes the honest-claims gap:** a strength or gap now needs ≥2 items *and* the dimension floor; a single item (D8) is reported as an observation with no claim; below 12 answered items all claims are withheld; consistency requires ≥2 hard-tier items (F-R2); the clock stops at option selection so the confidence prompt is not charged to response time (R6).

**Still open and blocking a launch:** AUD-04 (key bias), AUD-05/06 (provenance and audit stamp), AUD-08 (count basis), AUD-10 (lock note) — all four are owner/Agent-04 decisions, not code.
