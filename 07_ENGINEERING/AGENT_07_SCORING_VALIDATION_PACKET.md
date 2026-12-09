# AGENT 07 — SCORING VALIDATION PACKET
## Re-running Agent 08's synthetic learners against the shipped engine

**From:** 07 — Blueprint (Technical Architect)
**To:** 08 — Redline (adversarial verification), 05 — Cortex (engine owner), Product Owners
**Branch:** `arena/631aa889-prepforge`
**Date:** 2026-12-08
**Status:** Evidence packet. **No threshold changed.** Two wording/shape fixes applied and listed in §5.
**Reproduce:** `npm run validate:learners` → table below + `07_ENGINEERING/validation/scoring-validation.json`

---

## 1. Why this exists

The Control Tower's standing risk is that the scoring thresholds were **locked as final without pilot data**. Until now, the only defence was that they were implemented faithfully — which says nothing about whether the resulting profiles are defensible.

Agent 08's `SYNTHETIC_LEARNERS_V1.md` describes 15 adversarial learners, but in prose. Prose cannot be executed, so "the engine handles P06" was an assertion. This packet turns all 15 into **concrete response vectors** (`tests/fixtures/synthetic-learners.js`), runs them through the shipped engine, and records exactly what each learner would see.

Anyone can re-run it. If the engine changes, `tests/validation.test.js` V-07 fails when the published results drift.

---

## 2. Results — what each learner actually gets

`Readiness` is computed and stored but **never returned by any endpoint** (DEC-PENDING-2). It is shown here only because this is an audit document.

| Learner | Input | Readiness (internal) | Calibration | Engine gaps | Learner-facing gaps | Strengths | Practice mode |
|---|---|---|---|---|---|---|---|
| P01 | 13/15 · ratio 1 | 90 | underconfidence_pattern | consistency_gap | 1 | 9 | practice |
| P02 | 1/15 · ratio 1 | null (gated) | overconfidence_pattern | knowledge_gap | 11 | 0 | practice |
| P03 | 15/15 · ratio 2 | 100 | mixed/insufficient | speed_gap | 1 | 11 | timed |
| P04 | 4/15 · ratio 1 | null (gated) | overconfidence_pattern | knowledge_gap, consistency_gap | 8 | 4 | practice |
| P05 | 11/15 · ratio 1 | 73 | mixed/insufficient | consistency_gap | 3 | 7 | practice |
| P06 | 4/15 · ratio 1 | null (gated) | underconfidence_pattern | knowledge_gap, consistency_gap | 9 | 3 | practice |
| P07 | 8/15 · ratio 1 | 53 | mixed/insufficient | none | 6 | 5 | practice |
| P08 | 13/15 · ratio 1 | 87 | mixed/insufficient | speed_gap, consistency_gap | 2 | 9 | timed, practice |
| P09 | 9/15 · ratio 0.3 | 60 | mixed/insufficient | consistency_gap | 4 | 6 | practice |
| P10 | 11/15 · ratio 1 | 73 | mixed/insufficient | application_gap, consistency_gap | 5 | 8 | practice |
| P11 | 12/15 · ratio 1 | 80 | mixed/insufficient | consistency_gap | 3 | 9 | practice |
| P12 | 9/9 (incomplete) | null (gated) | — | none | 0 | 0 | — |
| P13 | 7/15 · ratio 1 | 47 | mixed/insufficient | consistency_gap | 6 | 4 | practice |
| P14 | 10/15 · ratio 1 | 67 | mixed/insufficient | knowledge_gap | 3 | 7 | practice |
| P15 | 4/15 · ratio 1 | null (gated) | mixed/insufficient | knowledge_gap, consistency_gap | 8 | 4 | practice |
| *P11-mid* | *12/15 (D-11 probe)* | *80* | *mixed/insufficient* | *consistency_gap* | *3* | *9* | *practice* |

**Headline:** 5 of 15 are gated out of readiness (P02, P04, P06, P12, P15), and **no learner is gated while being genuinely strong** — the gate is not suppressing usable signal in this set. P03 and P01, the strongest learners, both receive readiness values.

---

## 3. Verdict on Agent 08's findings

| ID | Finding | Verdict | Evidence |
|---|---|---|---|
| **F-R1** | Readiness rewarded low-accuracy humble/unengaged users | **Resolved** | P02, P04, P06, P15 all `null`. No humble learner out-ranks an overconfident one, because neither is ranked. |
| **F-R2** | Consistency gap can rest on one hard item | **Partially resolved — new finding F-2** | The label is hedged ("based on a single hard item"), but the rule still *fires* on that single item for **10 of 15 learners**. |
| **F-R3** | Single diagnostic is unstable across retakes | **Mitigated, not solved** | Every profile carries "Provisional… more evidence needed" and "re-take to confirm gaps". Retake produces a new independent session; no stability claim is made. |
| **F-R4** | Speed gap confused with overthinking | **Resolved** | P08 (slow even on easy items) fires `speed_gap` **and** reports `slow_easy`; P03's slow-correct hard item is `CAREFUL_HARD`, not `SPEED_GAP`; P09 (fast/careless) fires no speed gap. |
| **F-R5** | Threshold blindness in the 0.5–0.65 band | **Resolved** | P13 lands 1 topic in `developing`; the band is rendered as "Still developing" rather than vanishing. |
| **F-R6** | Blended readiness hides the aptitude/technical split | **Resolved by omission** | No number is shown; P04's split is visible as 1.00 on two aptitude topics vs 0.00 on Thermodynamics and SOM. |
| **F-R7** | AI output needs validation | **Not applicable yet** | No AI call exists in the backend. `evidence_json` is stored for that future gate. |
| **F-R8** | Recommendations must distinguish speed from knowledge | **Resolved** | Only P03 and P08 get `timed`; P02/P04/P10 (knowledge/application gaps) get concept practice. |
| **F-R9** | No resume / partial profile on abandonment | **Resolved at the API/UI level** | P12 produces **no** partial profile (`complete: false`, no profile row); `GET /api/diagnostic/session` resumes at the next slot, proven in `tests/api.test.js` I-02 and the client harness. |
| **F-R10** | Reading-comprehension confound | **Open by design** | P14 (capable, misreads wording) looks like a concept gap. No signal in a 15-item diagnostic can separate these. Must be stated as a product limitation, not fixed. |

---

## 4. New findings from this run

### F-1 — A chance-level learner is told to trust their preparation (severity: **HIGH**)

**Learner:** P06 (4/15, 27%) and, in the same shape, P15.
**What they see:** *"You often doubted answers you actually got right. Trust your preparation — you know more than you think."*

The flag is technically correct — two of the three confidence items were correct and marked "unsure" — but the advice presumes competence the evidence does not support. This is F-R1 leaking from the *score* into the *copy*: the gate hides the number, then the note makes the same claim in words.

**Proposed fix (owner decision D-13), one line in `buildProfile`:**
> When the evidence floor fails (`answered < 12 || accuracy < 0.40`), replace the underconfidence note with a neutral statement — *"Too little evidence in this short set to read your confidence reliably; the practice set will tell us more."* — and keep the overconfidence nudge, which is safe advice at any accuracy.

**Not applied.** This is learner-facing copy owned by Agent 05/06; it changes what every gated learner reads.

### F-2 — The consistency gap is currently a "missed Q15" detector (severity: **MEDIUM-HIGH**)

**Evidence:** 10 of 15 learners fire `consistency_gap`, including strong ones (P01 at 13/15, P08 at 13/15, P10, P11). The set contains exactly **one** H item, so `E_acc − H_acc > 0.4` reduces to "the learner missed the hard item".

It is not false — missing the only hard item *is* weak evidence about hard items — but every one of those learners gets a medium-priority "Harder / unfamiliar problems" development area, which dilutes the areas that actually matter.

**Options for Agent 05:**
- **(a)** Require H n ≥ 2 before the gap is emitted (suppresses it entirely until the set gains a second hard item);
- **(b)** Keep it but demote single-item consistency to a note inside another gap rather than its own card;
- **(c)** Add a second H item in the next question-set version.

### F-3 — Single-item topics appear as "Strengths" (severity: **MEDIUM**)

P09 scores 9/15 and still shows **6 strengths**; P07 (8/15) shows 5; P15 (4/15) shows 4. Most are 1/1 topics at accuracy 1.00, which clears the 0.67 strength rule by construction. Each card is hedged ("probable strength. More evidence needed to confirm"), but four green cards beside eight amber ones is a conflicting message.

**Options:** require n ≥ 2 for a strength card (recommended — the topics with n = 3 are Thermodynamics, SOM, Engineering Mechanics and would carry the strongest claims), or relabel single-item strengths as "Promising (1 item)". Volume of strengths should be capped (e.g. top 3).

### F-4 — Readiness ignores time entirely (severity: **MEDIUM**, relevant to D-09)

P03 is 15/15 but slow on everything: readiness **100**, plus a speed gap. A perfect number sitting beside "you are slow" is exactly the blended-score trap (F-R6). It is invisible today because readiness is never returned — but it is the strongest argument for keeping it hidden, and a blocker for ever exposing it without a time term or a footnote.

### F-5 — "mid" confidence produces an overconfidence pattern (severity: **MEDIUM**, decision D-11)

P04 answered *"Somewhat confident"* on all three probes, got two wrong, and is labelled `overconfidence_pattern`. The wording has been corrected in this pass (it no longer claims "high confidence" when "mid" was chosen), but the classification itself is unchanged: `mid` counts as confident per framework §9.

**Question for the owner:** is "Somewhat confident" on a hard item really overconfidence, or should calibration use only the extremes (`high` / `low`) and treat `mid` as insufficient evidence? The probe `P11-mid` is in the fixture so either decision can be re-run immediately.

---

## 5. Changes made in this pass (and what was deliberately not changed)

| Change | Why | Risk |
|---|---|---|
| **Removed the "Foundations" placeholder strength** and the equivalent placeholder gap | With the placeholder in place, a learner scoring **1/15** received one green "Strengths" card reading "Foundations — no clear strength yet". An empty array lets the UI say nothing was found, which is what it means. | Low: the client already renders an explicit empty state; no thresholds touched. |
| **"with high confidence" → "with confidence"** in the calibration note | `mid` maps to confident, so the old text misstated what the learner chose. | None: wording only, no rule changed. |
| **Not changed:** any threshold from DEC-PENDING-2, the readiness formula, the consistency rule, strength cutoffs, or the confidence mapping | D-11/D-13 and F-2/F-3 belong to Agent 05/06 and the owners. | — |

All 124 tests pass after these changes (`npm test`).

---

## 6. Questions for Agent 08

1. **F-2:** is "missed the only hard item" an acceptable meaning for a consistency gap, or should it be suppressed until a second H item exists?
2. **F-3:** is a 1/1 topic a strength, a "promising" note, or nothing?
3. **F-1:** does the red team agree the gate should also mute *interpretive* copy, not just the number?
4. **P01 source conflict:** the doc says "13/15, misses only hard Q15" — 13/15 cannot miss only one item. I encoded 13/15 (Q13 + Q15). Which did you mean?
5. **P03 readiness = 100:** should a 15/15-but-slow learner be pinnable at a perfect internal value at all, or should readiness require no unresolved speed gap?
6. **P06 vs P15:** both score 4/15; P06 is labelled underconfident and P15 "mixed". Are those two learners meaningfully distinguishable from three confidence items?

---

## 7. What this packet does **not** prove

- **No real learners.** These are constructed vectors; they prove the rules execute as written, not that the rules are right.
- **Thresholds remain unvalidated** against pilot data (Control Tower risk note stands).
- **n = 1 topics dominate**: 8 of 11 topics have a single item, so most topic-level claims rest on one answer. F-3 is a symptom, not the disease.
- **No retake stability test** (F-R3): running the same learner twice produces the same result by construction; the real question needs different item samples.
- **Two learners are encodings, not quotations**: P01's conflict is noted above; all others follow the documented vector.

---

## 8. Next action

**Agent 08: answer §6.1–§6.6.** Agent 05: decide F-2/F-3 options. Owners: decide **D-11** (mid confidence) and **D-13** (mute interpretive copy when the gate fails).

Whichever way those land, implementation is small — each is a conditional in `src/lib/scoring.js` plus a fixture run to confirm the deltas. The validation harness now makes the cost of each decision visible in one command.
