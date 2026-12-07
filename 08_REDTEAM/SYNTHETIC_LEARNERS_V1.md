# 08 — SYNTHETIC LEARNERS & FAILURE SCENARIOS (RED TEAM)
**Agent 08 · Redline · Adversarial Verification**
*Breaks the diagnostic (03b), the learner engine (05), the scoring pipeline (07 §7), and the UX (06).*
*Method: simulate response patterns over the locked 15, run them through the documented engine rules, and report where the system lies, misclassifies, or breaks.*
*Status: adversarial findings for Product Owners. Nothing here changes product decisions unilaterally.*

## 1. Mandate & scope

Redline attacks diagnostic design, scoring, learner profile, AI interpretation, recommendation logic, and UX. We look for the worst plausible inputs.

Inputs under attack:
- 03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md
- 05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md
- 07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md
- 06_UX/prototype.html + UX_PROTOTYPE_NOTES.md

## 2. Notation

For each learner we give a correctness vector over the 15 slots and a time/confidence note.

Slot map:
1 Thermo-1st-law
2 Time & Work
3 Car-kinematics
4 Stress/Strain
5 Carnot efficiency + confidence
6 Gear
7 Syllogism
8 Beam first-step
9 Kinematic pair
10 Compound Interest
11 Balloon
12 Percentage timed + confidence
13 Carnot-Kelvin error
14 After-wrong strategy
15 Incline + friction + confidence

## 3. The 15 synthetic learners

### P01 — Strong knowledge / low confidence
- Vector: 13/15, misses only hard Q15.
- Time: normal.
- Confidence: all three confidence items low despite being correct.
- Engine: D1 strong, D3 strong, underconfidence pattern.
- Failure: AI/UX may over-emphasize uncertainty rather than genuine strength.
- Mitigation: pair underconfidence note with strong accuracy.

### P02 — Weak knowledge / high confidence
- Vector: 1/15 lucky guess.
- Confidence: all three high, including two wrong.
- Engine: overconfidence pattern; knowledge gap.
- Failure: system correctly catches this.
- Severity: none.

### P03 — Strong knowledge / slow speed
- Vector: 15/15.
- Time: ratio >1.8 on moderate items.
- Engine: speed gap while accuracy is strong.
- Failure: recommendation must be timed practice, not concept review.
- Severity: medium.

### P04 — High aptitude / weak technical
- Aptitude slots correct; most mechanical slots wrong.
- Engine: aptitude 100%, technical topics low.
- Failure: one blended readiness number hides the split.
- Severity: medium.
- Mitigation: topic-level bands, not one blended score.

### P05 — Technically strong / poor reasoning
- Mechanical concepts strong; reasoning weak; application mixed.
- Failure: could be mislabeled as generic technical weakness.
- Severity: medium.
- Mitigation: surface dimension-level evidence.

### P06 — Random guesser, honest
- Accuracy about chance.
- Confidence: low/unsure.
- Failure: earlier readiness formula could produce an inflated score.
- Severity: HIGH.
- Mitigation: gate readiness below a minimum accuracy or completion threshold.

### P07 — Highly inconsistent
- Alternating/random correct and incorrect.
- Retakes can produce substantially different profiles.
- Failure: a single short diagnostic may over-interpret noise.
- Severity: HIGH.
- Mitigation: probable language and practice-loop corroboration.

### P08 — Overthinker
- 13/15 correct but ratio >1.8 even on easy items.
- Failure: simple speed-gap rule cannot distinguish overthinking from genuine speed deficiency.
- Severity: medium.
- Mitigation: track slow easy items separately.

### P09 — Fast and careless
- 9/15 with very short response times and arithmetic slips.
- Failure: recommendation needs accuracy/checking practice rather than speed training.
- Severity: low.

### P10 — Application-gap extreme
- Direct concept items strong; application items weak.
- Engine correctly fires application gap.
- Severity: none; validates the rule.

### P11 — Confidence spammer
- 12/15 correct; always chooses high confidence.
- Failure: low variance in confidence reduces information, but should not create a false conclusion.
- Severity: low.

### P12 — Abandoner
- Completes 9/15 then closes.
- Failure: no profile, no resume, wasted effort.
- Severity: medium.
- Mitigation: autosave, resume, partial-state handling.

### P13 — Borderline learner
- About 50% accuracy across topics.
- Failure: threshold design can yield a bland profile with no major gap.
- Severity: medium.
- Mitigation: "developing" band and always surface the lowest-performing areas.

### P14 — Reading-comprehension struggler
- Capable learner misreads wording and appears weak on D1/D4.
- Failure: diagnostic may prescribe concept review when the actual issue is reading precision.
- Severity: low-medium.
- Mitigation: plain wording; document this limitation.

### P15 — Always-unsure adversarial user
- Guesses everything; confidence always low; accuracy near chance.
- Failure: earlier readiness model still produced a non-trivial score.
- Severity: HIGH.
- Mitigation: same readiness gate as P06.

## 4. Component failure matrix

| Component | Failure | Severity |
|---|---|---|
| Diagnostic | Only one hard item makes consistency inference fragile | High |
| Diagnostic | Forward-only/no resume loses abandonment data | Medium |
| Readiness scoring | Calibration can reward guessing | High |
| Readiness scoring | Humble guesser may score above overconfident guesser | High |
| Gap engine | Overthinker can look like speed gap | Medium |
| Gap engine | 0.5–0.65 threshold band can be bland | Medium |
| Learner profile | Single diagnostic can be unstable | High |
| Learner profile | Blended score hides aptitude/technical split | Medium |
| AI | Risk of unsupported mastery claims | Medium |
| AI | Risk of invented numbers | Medium |
| Recommendations | Speed gap may incorrectly trigger concept review | Medium |
| UX | No partial profile after abandonment | Medium |
| UX | Confidence appears only on selected questions | Low |

## 5. Consolidated findings

| ID | Finding | Sev | Fix owner |
|---|---|---|---|
| F-R1 | Readiness formula rewarded low-accuracy humble/unengaged users and inverted vs overconfident users | HIGH → RESOLVED | 05 + 07 + 06 |
| F-R2 | Consistency gap can rest on one hard item | HIGH | 02 + 05 |
| F-R3 | Single diagnostic is unstable across retakes | HIGH | 02 + UX |
| F-R4 | Speed gap can be confused with overthinking | Medium | 05 |
| F-R5 | Threshold blindness in 0.5–0.65 band | Medium | 05 |
| F-R6 | Blended readiness hides aptitude/technical split | Medium | 06 + 07 |
| F-R7 | AI output needs schema validation and post-validation | Medium | 07 |
| F-R8 | Recommendation must distinguish speed from knowledge gaps | Medium | 05 |
| F-R9 | No resume / partial profile on abandonment | Medium | 06 |
| F-R10 | Reading-comprehension confound | Low-Medium | 02 |

## 6. Required fixes

1. F-R1: readiness gate. **RESOLVED.** Never emit a score when answered items < 12 or accuracy < 0.40; calibration only modulates earned accuracy.
2. F-R2: require at least two hard/unfamiliar signals before a consistency gap becomes strong.
3. F-R3: use stability disclaimers and practice-loop corroboration.
4. F-R4: track slow-easy items separately from slow-moderate items.
5. F-R5: add a developing/borderline band.
6. F-R7: validate AI output server-side; reject unsupported mastery claims or invented numbers.
7. F-R9: add autosave/resume and partial completion handling.

## 7. Hand-off

- Agent 05: implement F-R4, F-R5, F-R8.
- Agent 07: implement F-R1 and AI validation.
- Agent 06: implement F-R9 and stability/disclaimer copy.
- Agent 10: track F-R1…F-R10.
- Product Owners: approve/reject fixes.

Redline does not lock decisions; this is evidence for integration.
