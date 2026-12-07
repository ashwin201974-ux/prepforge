# 03b — DIAGNOSTIC FINAL 15 (LOCKED v1)
**Selected by Product Owners from `DIAGNOSTIC_CANDIDATES_V1.md` (45 candidates).**
*Status: LOCKED for MVP build. Sentinel F-01 fix applied to S15-C1. S13-C3 excluded (replaced by S13-C1).*

This file is the single source of truth for the MVP Learning Diagnostic. The UX (Agent 06) and engineering (Agent 07) teams build against THIS set.

---

## Selection principles (applied)
1. One candidate per slot (15 total), preserving the framework's slot→dimension allocation.
2. Reinforce **D2 (quantitative)**: slots 2 & 10 carry numeric items.
3. Include **D8 (error recognition)**: slot 13 = S13-C1 (clean, high-diagnostic), avoiding the SEV-2 S13-C3.
4. Confidence items kept at **slots 5, 12, 15** (framework §5).
5. Mechanical-weighted per launch branch, with Aptitude/Reasoning for placement context.
6. Sentinel SEV-1 (S15-C1) fixed before inclusion.

---

## Coverage map
| # | Slot | Candidate | Primary | Secondary | Conf | Subj/Topic |
|---|------|-----------|---------|-----------|------|------------|
| 1 | 1 | S1-C1 | D1 | — | | Thermo / First law |
| 2 | 2 | S2-C2 | D2 | D6 | | Aptitude / Time & Work |
| 3 | 3 | S3-C1 | D3 | D5 | | Eng.Mech / Kinematics |
| 4 | 4 | S4-C1 | D1 | D4 | | SOM / Stress–Strain |
| 5 | 5 | S5-C2 | D1 | D7 | ✅ | Thermo / Carnot |
| 6 | 6 | S6-C1 | D3 | D1 | | TOM / Gear trains |
| 7 | 7 | S7-C3 | D4 | D2 | | Reasoning / Syllogism |
| 8 | 8 | S8-C1 | D5 | D9 | | SOM / Beam approach |
| 9 | 9 | S9-C1 | D1 | — | | TOM / Kinematic pair |
| 10 | 10 | S10-C2 | D5 | D6 | | Aptitude / Compound Interest |
| 11 | 11 | S11-C1 | D3 | D4 | | Fluid / Buoyancy (applied) |
| 12 | 12 | S12-C1 | D6 | D7 | ✅ | Aptitude / Percentage (timed) |
| 13 | 13 | S13-C1 | D8 | D4 | | Thermo / Carnot error |
| 14 | 14 | S14-C1 | D9 | D5 | | Learning / Error recovery |
| 15 | 15 | S15-C1 | D3/D4 | D7 | ✅ | Eng.Mech / Incline+friction |

Signal counts delivered: D1×4, D2×2, D3×4, D4×4, D5×4, D6×3, D7×3, D8×1, D9×2 — meets framework §7 floors; D8 remains practice-loop-deepened.

---

## THE LOCKED 15

### Q1 — S1-C1 · Technical concept
- **D1** · Mechanical / Thermodynamics / First law · E · 45s
- **Q:** Which statement best expresses the First Law of Thermodynamics?
- **Options:** A) Heat always flows from cold to hot · B) Energy cannot be created or destroyed, only converted (ΔU = Q − W) · C) Entropy of an isolated system always decreases · D) Pressure is inversely proportional to volume
- **Answer:** B
- **Explanation:** First law = conservation of energy for a closed system: ΔU = Q − W.
- **Why selected:** Cleanest core-knowledge anchor for D1.

### Q2 — S2-C2 · Short numerical
- **D2 / D6** · Aptitude / Time & Work · E · 50s
- **Q:** A completes a task in 10 days, B in 15 days. Together they finish in:
- **Options:** A) 5 days · B) 6 days · C) 12 days · D) 25 days
- **Answer:** B
- **Explanation:** 1/10 + 1/15 = 5/30 = 1/6 per day → 6 days.
- **Why selected:** Standard placement arithmetic; reinforces D2.

### Q3 — S3-C1 · Real-world scenario
- **D3 / D5** · Mechanical / Engineering Mechanics / Kinematics · M · 60s
- **Q:** A car at 20 m/s brakes at 5 m/s² constant deceleration. Stopping distance ≈ ?
- **Options:** A) 10 m · B) 40 m · C) 80 m · D) 200 m
- **Answer:** B
- **Explanation:** v² = u² + 2as → 0 = 400 + 2(−5)s → s = 40 m.
- **Why selected:** Transfers kinematics to a real situation.

### Q4 — S4-C1 · Conceptual distinction
- **D1 / D4** · Mechanical / SOM / Stress–Strain · M · 50s
- **Q:** The clearest distinction between stress and strain is:
- **Options:** A) Stress is internal resistance per area; strain is resulting deformation per unit length · B) They are the same quantity in different units · C) Strain causes stress · D) Stress is always larger than strain
- **Answer:** A
- **Explanation:** Stress σ = F/A (Pa); strain ε = ΔL/L (dimensionless). Cause vs effect.
- **Why selected:** Concept-clarity check that predicts SOM application weakness.

### Q5 — S5-C2 · Problem + confidence ✅
- **D1 / D7** · Mechanical / Thermodynamics / Carnot · M · 55s
- **Q:** A Carnot engine operates between 400 K and 300 K. Max efficiency is:
- **Options:** A) 25% · B) 75% · C) 100% · D) 33.3%
- **Answer:** A
- **Explanation:** η = 1 − 300/400 = 0.25 = 25%.
- **Why selected:** Knowledge + calc; confidence gives first calibration read.

### Q6 — S6-C1 · Engineering application
- **D3 / D1** · Mechanical / TOM / Gear trains · M · 55s
- **Q:** Driver gear 20 teeth, driven gear 40 teeth. Driven rotates:
- **Options:** A) Twice as fast · B) Half as fast · C) Same speed · D) Four times as fast
- **Answer:** B
- **Explanation:** Speed ratio = 40/20 = 2 → driven turns at ½ driver speed.
- **Why selected:** Transfers gear-ratio knowledge to a mechanism.

### Q7 — S7-C3 · Logic / pattern
- **D4 / D2** · Reasoning / Syllogism · M · 50s
- **Q:** All alloys are metals. Some metals are magnetic. Which MUST be true?
- **Options:** A) All alloys are magnetic · B) Some alloys may be magnetic · C) No alloys are magnetic · D) All metals are alloys
- **Answer:** B
- **Explanation:** Only "some may be" follows safely; "all" over-generalises.
- **Why selected:** Deductive discipline with a strong distractor design.

### Q8 — S8-C1 · "What would you do first?" 
- **D5 / D9** · Mechanical / SOM / Beam deflection · M · 50s
- **Q:** Need beam deflection but forgot the formula. Best FIRST step?
- **Options:** A) Guess the closest formula · B) Draw FBD, label loads/supports, note boundary conditions · C) Look up final answer · D) Assume beam is rigid
- **Answer:** B
- **Explanation:** Establishing FBD + conditions is the correct decomposition.
- **Why selected:** Reveals problem-solving approach, not recall.

### Q9 — S9-C1 · Technical concept
- **D1** · Mechanical / TOM / Kinematic pairs · M · 45s
- **Q:** A kinematic pair is:
- **Options:** A) Two gears meshing · B) A joint between two links constraining relative motion · C) A pair of identical mechanisms · D) Two pulleys on one shaft
- **Answer:** B
- **Explanation:** Two elements in contact permitting only specified relative motion.
- **Why selected:** Core TOM vocabulary (definition vs example).

### Q10 — S10-C2 · Multi-step problem
- **D5 / D6** · Aptitude / Compound Interest · M · 60s
- **Q:** ₹10,000 at 10% p.a. compounded annually. CI after 2 years =
- **Options:** A) ₹1,000 · B) ₹2,000 · C) ₹2,100 · D) ₹1,900
- **Answer:** C
- **Explanation:** A = 10000×1.1² = 12,100; CI = 2,100.
- **Why selected:** Two-step growth; reinforces D2 + decomposition.

### Q11 — S11-C1 · Unfamiliar scenario
- **D3 / D4** · Mechanical / Fluid Mechanics / Buoyancy (applied) · M · 55s
- **Q:** A hot-air balloon rises because heated air inside is:
- **Options:** A) Denser, pushing up · B) Less dense, so buoyancy exceeds weight · C) Magnetically repelled · D) Heavier, creating downward thrust
- **Answer:** B
- **Explanation:** Heated air is less dense; displaced cooler air's buoyant force > weight.
- **Why selected:** Transfers Archimedes to a non-textbook context.

### Q12 — S12-C1 · Timed challenge ✅
- **D6 / D7** · Aptitude / Percentage (timed) · E · 20s target
- **Q:** 15% of 240 =
- **Options:** A) 32 · B) 36 · C) 40 · D) 24
- **Answer:** B
- **Explanation:** 10% = 24; 5% = 12; total 36.
- **Why selected:** Fast item isolating fluency + confidence under time pressure.

### Q13 — S13-C1 · Error-analysis
- **D8 / D4** · Mechanical / Thermodynamics / Carnot error · M · 55s
- **Q:** Student computes Carnot efficiency between 127°C and 27°C as 1 − 27/127 ≈ 0.79. Wrong because:
- **Options:** A) Method correct · B) Must use Kelvin: 1 − 300/400 = 0.25 · C) Should be 27/127 without subtracting from 1 · D) Efficiency can't exceed 50%
- **Answer:** B
- **Explanation:** Carnot needs absolute T: 400 K and 300 K → η = 0.25.
- **Why selected:** Highest-information metacognition item; D8 anchor.

### Q14 — S14-C1 · Learning-behaviour
- **D9 / D5** · Learning / Error recovery · E · 40s
- **Q:** After getting a practice problem wrong, most effective next action:
- **Options:** A) Move on · B) Review concept, re-solve it + a similar problem · C) Memorise the answer · D) Skip the topic
- **Answer:** B
- **Explanation:** Retrieval + elaboration is the evidence-backed durable-learning path.
- **Why selected:** Observes study strategy (behavioural, not psychological).

### Q15 — S15-C1 · Hard unfamiliar ✅ (F-01 FIXED)
- **D3/D4 / D7** · Mechanical / Engineering Mechanics / Incline+friction · H · 90s
- **Q:** A 10 kg block rests on a 30° incline (μ_s = 0.3). Minimum force parallel to the plane preventing it sliding down ≈ ? (g ≈ 10 m/s²)
- **Options:** A) 0 N · B) 50 N · C) 25 N · D) 75 N
- **Answer:** C
- **Explanation:** Down-component = mg sin30 = 50 N. N = mg cos30 ≈ 86.6 N. Max static friction = μ_s N = 0.3×86.6 ≈ 26 N. Net down = 50 − 26 ≈ 24 N → ≈25 N force up the plane needed. Option C correct.
- **Why selected:** Combined-concept hard item; confidence here is the edge-of-ability calibration signal.

---

## Learner-profile model — lock note
The scoring/gap engine from `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` is adopted as the MVP intelligence layer. The following remain **provisional (owner decision, not yet locked)** per framework §9–10:
- Readiness-score weights (currently placeholder).
- Confidence-calibration thresholds.
- Response-time thresholds (1.3 / 1.8 ratios).
- Min-evidence rule before a gap moves "probable" → "established".

These are calibrated against pilot response-time data before public launch (blueprint §13, §57 Phase 11–13).

## Hand-off
→ **Agent 06 (Canvas):** build the 3-screen UX against this exact set (intro → question → result).
→ **Agent 07 (Blueprint):** implement schema + scoring pipeline consuming these 15 signal bundles.
→ **Agent 08 (Redline):** red-team against this locked set (adversarial learners from `08_REDTEAM`).
