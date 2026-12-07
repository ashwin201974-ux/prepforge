# 02 — LEARNING DIAGNOSTIC FRAMEWORK
**Agent 02 · Lens · Learning Scientist**
*Part of the PrepForge diagnostic-core workstream (02 → 03 → 04 → 05).*
*Status: Draft v1 for review. Nothing in this file is a locked product decision.*

---

## 0. How to read this document

This is the **scientific blueprint** for the 15-question Learning Diagnostic. It defines:

- the learning-relevant dimensions we are allowed to infer,
- the evidence each question must produce,
- how confidence and response time are used,
- the limits of what we may claim.

It is written so that **Agent 03 (Forge)** can design questions against it, **Agent 04 (Sentinel)** can verify them, and **Agent 05 (Cortex)** can build the scoring/learner model on top of it.

> **North Star rule (from blueprint §13):** The application calculates *objective* metrics. The AI *interprets* them. This framework is about what objective evidence we collect — not about inventing scores.

---

## 1. Why a diagnostic, not an exam

The blueprint's central move is to replace "choose a topic, take a quiz" with "let's understand where you stand." That is the right instinct, and it is supported by learning science:

- **Retrieval practice** strengthens memory, but a diagnostic's job is *measurement*, not drilling. We measure first; the practice loop (blueprint §15–16) does the drilling.
- **Metacognition** — the ability to monitor one's own understanding — is one of the strongest predictors of learning gain. Confidence-calibration items measure a slice of it without making personality claims.
- **Transfer** (applying a known concept to an unfamiliar context) is where real placement readiness lives, and it is poorly captured by a flat question bank.

So the diagnostic is an **instrument**, not a test. We optimise for *diagnostic richness per question* (blueprint §5), not coverage.

---

## 2. What the diagnostic must answer

From blueprint §6, the instrument answers four questions:

1. What does the learner currently **know**?
2. What concepts appear **weak**?
3. How does the learner handle **unfamiliar / applied** problems?
4. What kind of **practice** should come next?

And it collects evidence about (blueprint §6 list): conceptual knowledge, reasoning, application, problem decomposition, efficiency, accuracy, confidence calibration, response to unfamiliar problems, error recognition, and learning-related decision behaviour.

---

## 3. The measured dimensions (9 direct + 1 derived)

We define **nine directly-measured dimensions** and one **derived consistency index**. This sits inside the blueprint's "8–10 realistic learning-relevant dimensions" guidance.

| # | Dimension | One-line definition | Primary evidence | Min. signals* |
|---|-----------|---------------------|------------------|---------------|
| D1 | **Conceptual Knowledge** | Recall & correct understanding of core principles | Correctness on concept/distinction items | 3 |
| D2 | **Quantitative Reasoning** | Solve numerical problems correctly | Correctness + time on numerical items | 2 |
| D3 | **Applied Transfer** | Use a known concept in a novel context | Correctness on application/unfamiliar items | 2 |
| D4 | **Reasoning & Pattern Recognition** | Infer rules / logical structure | Correctness on logic/pattern items | 2 |
| D5 | **Problem Decomposition** | Break a multi-step problem into steps | Correctness + path on multi-step items | 1–2 |
| D6 | **Efficiency** | Accuracy vs. time relative to difficulty | Time ratio across items | 3 |
| D7 | **Confidence Calibration** | Confidence matches correctness | Confidence × correctness matrix | 3 |
| D8 | **Error Recognition / Metacognition** | Spot a flawed solution | Correctness on error-analysis items | 1–2 |
| D9 | **Learning Strategy** | Adaptive behaviour when stuck / studying | Choice on behaviour-scenario items | 1–2 |
| — | **Consistency (derived)** | Stability as difficulty/unfamiliarity rises | Variance of D1–D5 across tiers | derived |

* *Minimum signals = the number of distinct items that must bear on the dimension for any inference to be made. With only 15 items, several dimensions are **under-sampled**; the practice loop (blueprint §16) is how we gather the additional evidence needed before a dimension is "established" (blueprint §12).*

### Critical boundary (blueprint §6, §25)
We **do not** measure or claim: personality, intelligence/IQ, mental health, psychological disorders, or clinical traits. "Learning strategy" (D9) observes *study/problem-solving behaviour* relevant to practice — it is an educational signal, not a psychological diagnosis.

---

## 4. Evidence model — what every question yields

Each question produces a **signal bundle**:

```json
{
  "question_id": "S07-C2",
  "slot": 7,
  "correct": true,
  "selected": "B",
  "time_ms": 18400,
  "expected_time_ms": 25000,
  "confidence": null,
  "primary_signal": "D4",
  "secondary_signal": "D3"
}
```

The deterministic layer (Agent 05) aggregates these into per-dimension and per-topic evidence. The diagnostic never shows dimension labels to the learner (blueprint §7) — questions feel like a sequence of challenges.

---

## 5. Confidence calibration — used sparingly

Following blueprint §9, confidence is collected on **three** questions only, chosen because they carry strong knowledge signals and sit at different difficulty points:

| Slot | Why confidence is asked here |
|------|------------------------------|
| **5**  | Early knowledge check — captures baseline calibration |
| **12** | Timed/efficiency item — captures calibration under time pressure |
| **15** | Hard, unfamiliar item — captures calibration on the edge of ability |

Confidence options (blueprint §8): **Very confident / Somewhat confident / Unsure**.

The 2×2 calibration matrix (blueprint §9):

| | Correct | Wrong |
|---|---|---|
| **High confidence** | Well-calibrated (good) | Overconfidence (risk signal) |
| **Low confidence** | Underconfidence (coachable) | Honest uncertainty (acceptable) |

Three confidence items give a *first* read. We deliberately avoid asking after every question (blueprint §8) to keep the experience from feeling like a survey.

**Limit:** With 3 confidence items we can flag *patterns* ("several wrong answers given with high confidence") but not compute a validated calibration score. Any calibration output is provisional and explicitly labelled as such.

---

## 6. Response time — "slow" is not automatically "bad"

From blueprint §10, we record `question_started`, `answer_submitted`, `total_time`, and `skipped`. We interpret time **relative to**:

- the item's **expected solving time** (authored by Agent 03, verified by Agent 04),
- the item's **difficulty**,
- the item **type**.

### Time classification logic

```
ratio = actual_time / expected_time

if ratio <= 1.3 and correct:        EFFICIENT
if ratio > 1.8 and difficulty<=MED: SPEED_GAP (slow despite moderate ease)
if ratio > 1.8 and difficulty==HARD and correct: CAREFUL (acceptable; hard item)
if correct and 1.3 < ratio <= 1.8: NORMAL
if wrong and ratio > 1.8:          SLOW+WRONG (effort without result)
if skipped:                        NO_EVIDENCE
```

This operationalises the blueprint's distinction between *"slow because it's genuinely hard"* and *"slow despite moderate/easy difficulty"* — i.e. a **speed gap** without penalising careful reasoning.

**Limit:** Expected times are *estimates* from one author + one verifier. They must be re-calibrated against real pilot data before thresholds are locked (see §9).

---

## 7. Question-to-dimension allocation

This maps the blueprint §7 slot table onto the dimensions in §3. Agent 03 designs 3 candidates per slot (45 total); the final 15 are selected so this allocation holds.

| Slot | Style | Primary | Secondary | Confidence? |
|------|-------|---------|-----------|-------------|
| 1  | Technical concept | D1 | — | |
| 2  | Short numerical | D2 | D6 | |
| 3  | Real-world scenario | D3 | D5 | |
| 4  | Conceptual distinction | D1 | D4 | |
| 5  | Problem + confidence | D1 | D7 | ✅ |
| 6  | Engineering application | D3 | D1 | |
| 7  | Logic / pattern | D4 | D2 | |
| 8  | "What would you do first?" | D5 | D9 | |
| 9  | Technical concept | D1 | — | |
| 10 | Multi-step problem | D5 | D6 | |
| 11 | Unfamiliar scenario | D3 | D4 | |
| 12 | Timed challenge | D6 | D7 | ✅ |
| 13 | Error-analysis | D8 | D4 | |
| 14 | Learning-behaviour | D9 | D5 | |
| 15 | Hard unfamiliar | D3/D4 | D7 | ✅ |

Signal counts delivered (using one item per slot): D1×4, D2×1, D3×4, D4×4, D5×4, D6×3, D7×3, D8×1, D9×2. This meets or exceeds most of the minimum-signal floors in §3 except D2 (quantitative) and D8 (error recognition), which rely on the *candidates* being selected carefully and on the practice loop to deepen. **Recommendation:** when locking the final 15, prefer candidates that also lightly reinforce D2 and D8 where possible.

---

## 8. Four gap categories (hand-off to Agent 05)

The early learner model (blueprint §11) must support:

1. **Knowledge gap** — low correctness on direct conceptual items (D1).
2. **Application gap** — D1 strong but D3 (transfer) weak.
3. **Speed/efficiency gap** — correct but `SPEED_GAP` flagged repeatedly (D6).
4. **Consistency gap** — performance drops as difficulty / unfamiliarity / combination / time-pressure rise (derived Consistency index).

Agent 05 turns these into rules and a profile. This framework only specifies the *evidence* each gap requires.

---

## 9. Reliability, validity, and the limits of inference

- **Small N:** 15 items is a *screening* instrument, not a psychometric test. We cannot claim reliability coefficients.
- **Sparse constructs:** several dimensions have 1–2 signals. We may produce a *hypothesis*, never a *conclusion* (blueprint §12). Example wording we must use: *"Your performance suggests a probable strength in Thermodynamics. More evidence is needed to establish reliable mastery."*
- **No causal claims:** we describe *current* patterns, not causes.
- **Practice loop is the validator:** the only way a "gap" becomes "established" is through repeated evidence from personalized practice and reassessment (blueprint §12, §15).
- **Pilot calibration needed before lock:** expected-time thresholds (§6) and confidence interpretation (§5) are provisional until real response-time distributions exist.

---

## 10. Open questions for the Product Owners (you + ChatGPT)

These are **provisional** items the blueprint explicitly leaves open (§55). Lens flags them as blocking for a *validated* model, though not for a v1 launch:

1. Exact confidence-calibration thresholds (currently 3 binary/ternary items). → **RESOLVED (DEC-PENDING-2):** 3 confidence items, high/mid = confident, low = unsure; locked.
2. Response-time thresholds (currently `1.3` / `1.8` ratios — placeholders). → **RESOLVED (DEC-PENDING-2):** `1.3` (efficient) and `1.8` (slow) **locked as final** (residual risk: unvalidated without pilot data).
3. How to weight D1–D9 into any "readiness" number, and whether to show a number at all (blueprint §14 shows 68/100 as a *provisional internal design concept* only). → **RESOLVED (DEC-PENDING-2):** readiness **hidden in MVP**; gated formula locked (items<12 OR acc<0.40 → no number; calAdj ±0.08/±0.03 within accuracy).
4. Whether a 4th confidence item is worth the friction. → Deferred; 3 retained.
5. Minimum evidence rule before a gap is promoted from "probable" to "established." → Rule stands: single diagnostic = "probable"; promotion requires practice-loop corroboration.

---

## 11. Hand-off checklist

- [x] Dimensions defined (9 + 1 derived) — §3
- [x] Evidence model specified — §4
- [x] Confidence usage fixed to 3 slots — §5
- [x] Response-time logic specified — §6
- [x] Slot→dimension allocation — §7
- [x] Gap categories handed to Agent 05 — §8
- [x] Inference limits stated — §9
- [x] Owner sign-off on open questions — §10

**Next agent:** Agent 03 (Forge) designs 45 candidates against this framework. Agent 04 (Sentinel) verifies them. Agent 05 (Cortex) consumes the verified signal bundles.
