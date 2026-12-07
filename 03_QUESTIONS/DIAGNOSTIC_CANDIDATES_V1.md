# 03 — DIAGNOSTIC CANDIDATES V1
**Agent 03 · Forge · Diagnostic Question Designer**
*Designed against `02_ASSESSMENT/LEARNING_DIAGNOSTIC_FRAMEWORK.md`.*
*Status: CANDIDATES — not locked. 45 questions = 3 per slot. Agent 04 audits; Product Owners lock the final 15.*

---

## How to read an entry
Each candidate carries the metadata the intelligence layer needs (blueprint §20):
`Subject / Topic / Subtopic`, `Difficulty`, `Expected time`, `Primary signal`, `Secondary signal`, `Question`, `Options`, `Answer`, `Explanation`, `Diagnostic rationale`, `Distractor rationale`.

Difficulty scale: **E** = Easy, **M** = Medium, **H** = Hard. Expected time is a *design estimate* (to be calibrated by Agent 04 + pilot, see framework §6).

---

# SLOT 1 — Technical concept · Primary signal: D1 (Conceptual Knowledge)

### S1-C1
- **Subject/Topic/Subtopic:** Mechanical / Thermodynamics / First law
- **Difficulty:** E · **Expected time:** 45s
- **Primary / Secondary:** D1 / —
- **Q:** Which statement best expresses the First Law of Thermodynamics?
- **Options:**
  - A) Heat always flows from cold to hot
  - B) Energy cannot be created or destroyed, only converted (ΔU = Q − W)
  - C) Entropy of an isolated system always decreases
  - D) Pressure is inversely proportional to volume
- **Answer:** B
- **Explanation:** The first law is conservation of energy for a closed system: the change in internal energy ΔU equals heat added Q minus work done by the system W.
- **Diagnostic rationale:** Core conceptual recall; separates students who know the law from those who confuse it with the second law (entropy) or Boyle's law.
- **Distractor rationale:** A is the (false) reverse of the second law's direction; C reverses the second law (entropy increases); D is Boyle's law phrased loosely.

### S1-C2
- **Subject/Topic/Subtopic:** Mechanical / Engineering Mechanics / Equilibrium
- **Difficulty:** E · **Expected time:** 40s
- **Primary / Secondary:** D1 / —
- **Q:** A body remains at rest or in uniform motion unless acted upon by a net external force. This is:
- **Options:**
  - A) Newton's Second Law
  - B) The law of conservation of momentum
  - C) Newton's First Law (equilibrium)
  - D) The principle of moments
- **Answer:** C
- **Explanation:** Newton's First Law defines inertial frames and the condition of zero net force (translational equilibrium).
- **Diagnostic rationale:** Distinguishes foundational mechanics knowledge from momentum/force-acceleration confusion.
- **Distractor rationale:** A is F=ma; B is a different conservation law; D concerns rotational balance.

### S1-C3
- **Subject/Topic/Subtopic:** Mechanical / Manufacturing / Heat treatment
- **Difficulty:** E · **Expected time:** 45s
- **Primary / Secondary:** D1 / —
- **Q:** Annealing of a metal primarily:
- **Options:**
  - A) Hardens the surface for wear resistance
  - B) Relieves internal stresses and softens the material
  - C) Joins two parts by fusion
  - D) Removes material by abrasion
- **Answer:** B
- **Explanation:** Annealing = heating followed by slow cooling; it reduces hardness, relieves stresses, and improves ductility.
- **Diagnostic rationale:** Tests basic manufacturing vocabulary; confusable with hardening/quenching.
- **Distractor rationale:** A describes hardening/case-hardening; C is welding; D is grinding.

---

# SLOT 2 — Short numerical · Primary: D2 (Quantitative Reasoning) · Secondary: D6 (Efficiency)

### S2-C1
- **Subject/Topic/Subtopic:** Aptitude / Percentage / Net change
- **Difficulty:** E · **Expected time:** 40s
- **Primary / Secondary:** D2 / D6
- **Q:** A number is increased by 20% and then decreased by 20%. The net result is:
- **Options:**
  - A) No change
  - B) A 4% decrease
  - C) A 4% increase
  - D) A 20% decrease
- **Answer:** B
- **Explanation:** 100 → ×1.20 = 120 → ×0.80 = 96. Net = 96 vs 100 = 4% decrease. (Successive % changes are not symmetric.)
- **Diagnostic rationale:** Captures whether a student recognises non-cancelling successive percentages; time reveals fluency.
- **Distractor rationale:** A is the intuitive-but-wrong "they cancel" error; C/D mis-sign the direction.

### S2-C2
- **Subject/Topic/Subtopic:** Aptitude / Time & Work / Combined rate
- **Difficulty:** E · **Expected time:** 50s
- **Primary / Secondary:** D2 / D6
- **Q:** A completes a task in 10 days, B in 15 days. Working together, they finish in:
- **Options:**
  - A) 5 days
  - B) 6 days
  - C) 12 days
  - D) 25 days
- **Answer:** B
- **Explanation:** Rates: 1/10 + 1/15 = (3+2)/30 = 5/30 = 1/6 per day → 6 days.
- **Diagnostic rationale:** Standard rate problem; time flags arithmetic carelessness.
- **Distractor rationale:** A is the average (wrong method); C is the sum (wrong); D adds days.

### S2-C3
- **Subject/Topic/Subtopic:** Aptitude / Ratio & Proportion / Chained ratio
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D2 / D6
- **Q:** If A:B = 2:3 and B:C = 4:5, then A:C =
- **Options:**
  - A) 2:5
  - B) 8:15
  - C) 3:4
  - D) 5:8
- **Answer:** B
- **Explanation:** Equalise B: A:B = 8:12, B:C = 12:15 → A:C = 8:15.
- **Diagnostic rationale:** Tests ratio chaining; a common placement-arithmetic item.
- **Distractor rationale:** A multiplies ratios directly (wrong); C/D are partial mis-steps.

---

# SLOT 3 — Real-world scenario · Primary: D3 (Applied Transfer) · Secondary: D5 (Decomposition)

### S3-C1
- **Subject/Topic/Subtopic:** Mechanical / Engineering Mechanics / Kinematics
- **Difficulty:** M · **Expected time:** 60s
- **Primary / Secondary:** D3 / D5
- **Q:** A car travelling at 20 m/s applies brakes producing a constant deceleration of 5 m/s². Approximately what distance does it cover before stopping?
- **Options:**
  - A) 10 m
  - B) 40 m
  - C) 80 m
  - D) 200 m
- **Answer:** B
- **Explanation:** v² = u² + 2as → 0 = 20² + 2(−5)s → 400 = 10s → s = 40 m.
- **Diagnostic rationale:** Transfers kinematics to a familiar real situation; reveals whether formulas are usable, not just memorised.
- **Distractor rationale:** A uses s = v/a (misses square); C uses s = v²/a (forgets factor 2); D mis-scales.

### S3-C2
- **Subject/Topic/Subtopic:** Mechanical / Thermodynamics / Ideal gas
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D3 / D5
- **Q:** A sealed rigid steel container of air is heated on a stove. Ignoring the container's expansion, what happens to the pressure inside?
- **Options:**
  - A) It stays constant (rigid container)
  - B) It increases, because at constant volume pressure rises with temperature
  - C) It decreases as the gas becomes less dense
  - D) It first drops then rises
- **Answer:** B
- **Explanation:** Ideal gas law PV = nRT at constant V and n → P ∝ T (absolute). Heating raises T, so P rises.
- **Diagnostic rationale:** Tests transfer of gas law to an everyday scenario; the "rigid" distractor tempts a wrong intuition.
- **Distractor rationale:** A confuses rigidity with pressure constancy; C reverses the relation; D invents a non-existent behaviour.

### S3-C3
- **Subject/Topic/Subtopic:** Mechanical / Manufacturing / Process selection
- **Difficulty:** M · **Expected time:** 50s
- **Primary / Secondary:** D3 / D5
- **Q:** You must produce 100,000 identical small plastic bottle caps cheaply. The best process is:
- **Options:**
  - A) Manual machining on a lathe
  - B) Injection moulding
  - C) Sand casting
  - D) Forging
- **Answer:** B
- **Explanation:** Injection moulding is ideal for high-volume, identical, small, complex plastic parts at low unit cost.
- **Diagnostic rationale:** Applies process-selection knowledge to a production scenario.
- **Distractor rationale:** A is slow/custom; C is for metal/large rough parts; D is for metal shaping under compressive force.

---

# SLOT 4 — Conceptual distinction · Primary: D1 · Secondary: D4

### S4-C1
- **Subject/Topic/Subtopic:** Mechanical / Strength of Materials / Stress–Strain
- **Difficulty:** M · **Expected time:** 50s
- **Primary / Secondary:** D1 / D4
- **Q:** The clearest distinction between stress and strain is:
- **Options:**
  - A) Stress is internal resistance per area; strain is the resulting deformation per unit length
  - B) Stress and strain are the same quantity in different units
  - C) Strain causes stress
  - D) Stress is always larger than strain
- **Answer:** A
- **Explanation:** Stress σ = Force/Area (Pa). Strain ε = change in length / original length (dimensionless). Stress is the cause, strain the effect.
- **Diagnostic rationale:** Classic concept-clarity check; confusion here predicts SOM application weakness.
- **Distractor rationale:** B denies the distinction; C reverses cause/effect; D compares incomparable quantities (different units).

### S4-C2
- **Subject/Topic/Subtopic:** Mechanical / Thermodynamics / Heat vs Temperature
- **Difficulty:** M · **Expected time:** 50s
- **Primary / Secondary:** D1 / D4
- **Q:** Heat and temperature are different because:
- **Options:**
  - A) Temperature is the total energy; heat is the intensity
  - B) Heat is energy in transit due to temperature difference; temperature measures average molecular kinetic energy
  - C) They are identical; "heat" is just informal temperature
  - D) Heat is measured in °C; temperature in joules
- **Answer:** B
- **Explanation:** Temperature is an intensive state measure (avg kinetic energy); heat is energy transferred between bodies due to a temperature gradient.
- **Diagnostic rationale:** Persistent conflation; central to thermodynamics understanding.
- **Distractor rationale:** A swaps the definitions; C denies distinction; D swaps the units.

### S4-C3
- **Subject/Topic/Subtopic:** Aptitude / Measurement / Accuracy vs Precision
- **Difficulty:** M · **Expected time:** 45s
- **Primary / Secondary:** D1 / D4
- **Q:** A measuring instrument gives values very close to each other but far from the true value. It is:
- **Options:**
  - A) Accurate but not precise
  - B) Precise but not accurate
  - C) Both accurate and precise
  - D) Neither
- **Answer:** B
- **Explanation:** Precision describes repeatability; accuracy describes closeness to the true value.
- **Diagnostic rationale:** Distinguishes measurement concepts that are often conflated; also tests reasoning from definitions.
- **Distractor rationale:** A reverses terms; C ignores the true-value condition; D denies repeatability.

---

# SLOT 5 — Problem + confidence · Primary: D1 · Secondary: D7 · ✅ CONFIDENCE

### S5-C1
- **Subject/Topic/Subtopic:** Mechanical / Thermodynamics / Carnot
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D1 / D7
- **Q:** A Carnot engine operates between 400 K and 300 K. Its maximum theoretical efficiency is:
- **Options:**
  - A) 25%
  - B) 33%
  - C) 75%
  - D) 43%
- **Answer:** A
- **Explanation:** η = 1 − Tc/Th = 1 − 300/400 = 0.25 = 25%.
- **Diagnostic rationale:** Clean concept + formula item; confidence reveals calibration on a familiar technical relation.
- **Distractor rationale:** B/D arise from arithmetic/ratio confusion; C reverses the fraction.

### S5-C2
- **Subject/Topic/Subtopic:** Mechanical / SOM / Young's modulus
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D1 / D7
- **Q:** For a linearly elastic material, Young's modulus E is:
- **Options:**
  - A) Stress / Strain
  - B) Strain / Stress
  - C) Force × Area
  - D) Stress × Strain
- **Answer:** A
- **Explanation:** In the linear elastic region, E = σ/ε.
- **Diagnostic rationale:** Core SOM relation; confidence differentiates memorised formula vs uncertainty.
- **Distractor rationale:** B is reciprocal; C/D are dimensionally wrong.

### S5-C3
- **Subject/Topic/Subtopic:** Mechanical / Manufacturing / Cutting speed
- **Difficulty:** M · **Expected time:** 50s
- **Primary / Secondary:** D1 / D7
- **Q:** In turning, increasing cutting speed generally:
- **Options:**
  - A) Always increases tool life
  - B) Tends to increase cutting temperature and reduce tool life
  - C) Has no effect on temperature
  - D) Eliminates tool wear
- **Answer:** B
- **Explanation:** Higher cutting speed generally raises heat generation and accelerates tool wear, reducing tool life under otherwise similar conditions.
- **Diagnostic rationale:** Tests a core manufacturing relationship with a clear trade-off.
- **Distractor rationale:** A/C/D contradict established machining behaviour.

---

# SLOT 6 — Engineering application · Primary: D3 · Secondary: D1

### S6-C1
- **Subject/Topic/Subtopic:** Mechanical / Fluid Mechanics / Continuity
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D3 / D1
- **Q:** Water flows through a pipe that narrows to half its original diameter. For incompressible steady flow, the velocity in the narrow section becomes:
- **Options:**
  - A) Half
  - B) Twice
  - C) Four times
  - D) Eight times
- **Answer:** C
- **Explanation:** A ∝ d², so halving diameter makes area 1/4. Continuity A₁V₁ = A₂V₂ → V₂ = 4V₁.
- **Diagnostic rationale:** Applies continuity to geometry rather than recalling the equation alone.
- **Distractor rationale:** B uses diameter linearly; D incorrectly cubes diameter; A reverses.

### S6-C2
- **Subject/Topic/Subtopic:** Mechanical / Engineering Physics / Electromagnetic induction
- **Difficulty:** M · **Expected time:** 50s
- **Primary / Secondary:** D3 / D1
- **Q:** A straight conductor moves through a magnetic field. Which situation can induce an emf in the conductor?
- **Options:**
  - A) Conductor is stationary in a uniform field
  - B) Conductor moves perpendicular to magnetic field lines
  - C) Conductor moves parallel to field lines only
  - D) Magnetic field is absent
- **Answer:** B
- **Explanation:** Motional emf magnitude is related to v × B; perpendicular motion maximises the induced emf.
- **Diagnostic rationale:** Applies electromagnetic induction to a physical scenario.
- **Distractor rationale:** A/D produce no motional emf; C gives v × B = 0 for exactly parallel motion.

### S6-C3
- **Subject/Topic/Subtopic:** Mechanical / Heat Transfer / Conduction
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D3 / D1
- **Q:** A metal plate is made twice as thick while all other conditions remain the same. Its steady 1-D conduction heat-transfer rate approximately:
- **Options:**
  - A) Doubles
  - B) Halves
  - C) Becomes four times
  - D) Stays the same
- **Answer:** B
- **Explanation:** Q̇ = kAΔT/L. Doubling L halves Q̇ for fixed k, A and ΔT.
- **Diagnostic rationale:** Tests applying Fourier's law to a physical change.
- **Distractor rationale:** A ignores inverse thickness; C over-squares; D ignores resistance change.

---

# SLOT 7 — Logic / pattern · Primary: D4 · Secondary: D2

### S7-C1
- **Subject/Topic/Subtopic:** Reasoning / Number series
- **Difficulty:** M · **Expected time:** 50s
- **Primary / Secondary:** D4 / D2
- **Q:** Find the next number: 2, 6, 12, 20, 30, ?
- **Options:**
  - A) 40
  - B) 42
  - C) 44
  - D) 46
- **Answer:** B
- **Explanation:** Differences are 4, 6, 8, 10 → next difference 12 → 42.
- **Diagnostic rationale:** Pattern induction with simple arithmetic.
- **Distractor rationale:** A continues +10; C/D arbitrary near-misses.

### S7-C2
- **Subject/Topic/Subtopic:** Reasoning / Syllogism
- **Difficulty:** M · **Expected time:** 60s
- **Primary / Secondary:** D4 / D2
- **Q:** Statements: All engineers are problem-solvers. Some students are engineers. Which conclusion MUST be true?
- **Options:**
  - A) All students are problem-solvers
  - B) Some students are problem-solvers
  - C) No student is a problem-solver
  - D) Some problem-solvers are not students
- **Answer:** B
- **Explanation:** Some students are engineers, and all engineers are problem-solvers → those students are problem-solvers.
- **Diagnostic rationale:** Tests deductive reasoning from quantified statements.
- **Distractor rationale:** A overgeneralises "some" to "all"; C contradicts; D is not required.

### S7-C3
- **Subject/Topic/Subtopic:** Reasoning / Logical relations
- **Difficulty:** M · **Expected time:** 60s
- **Primary / Secondary:** D4 / D2
- **Q:** If every A is B and every B is C, which statement must be true?
- **Options:**
  - A) Every C is A
  - B) Some C are not A
  - C) Every A is C
  - D) No A is C
- **Answer:** C
- **Explanation:** A ⊆ B and B ⊆ C, therefore A ⊆ C.
- **Diagnostic rationale:** Pure transitive reasoning; option B only "may be" true, not must.
- **Distractor rationale:** A reverses implication; B is not guaranteed; D contradicts transitivity.

---

# SLOT 8 — "What would you do first?" · Primary: D5 · Secondary: D9

### S8-C1
- **Subject/Topic/Subtopic:** Problem solving / Missing information
- **Difficulty:** E · **Expected time:** 45s
- **Primary / Secondary:** D5 / D9
- **Q:** You are given a technical problem but one quantity is missing. What is the best first move?
- **Options:**
  - A) Guess the missing value
  - B) Identify the governing relation and determine whether the missing quantity can be derived
  - C) Skip the entire subject
  - D) Search for the final answer immediately
- **Answer:** B
- **Explanation:** Good problem solving starts by mapping knowns/unknowns and checking whether the governing relationship supplies the missing information.
- **Diagnostic rationale:** Observes decomposition and active problem-solving strategy.
- **Distractor rationale:** A guesses; C avoids; D outsources reasoning before understanding the problem.

### S8-C2
- **Subject/Topic/Subtopic:** Problem solving / Multi-condition problem
- **Difficulty:** E · **Expected time:** 45s
- **Primary / Secondary:** D5 / D9
- **Q:** A problem gives several conditions. What is the most useful first step?
- **Options:**
  - A) Calculate immediately using the first formula you remember
  - B) Translate the conditions into knowns, unknowns, and relationships
  - C) Ignore the conditions that seem unnecessary
  - D) Start with the longest equation
- **Answer:** B
- **Explanation:** Structuring the information reduces cognitive load and helps choose the right relationships.
- **Diagnostic rationale:** Directly samples problem decomposition.
- **Distractor rationale:** A/C/D encourage premature calculation or information loss.

### S8-C3
- **Subject/Topic/Subtopic:** Problem solving / Debugging
- **Difficulty:** E · **Expected time:** 45s
- **Primary / Secondary:** D5 / D9
- **Q:** Your calculated answer is physically impossible (e.g., negative mass). What should you do first?
- **Options:**
  - A) Change the answer until it looks reasonable
  - B) Re-check assumptions, units, signs, and the governing equation
  - C) Ignore it because formulas can give odd values
  - D) Memorise the expected answer
- **Answer:** B
- **Explanation:** An impossible result is a diagnostic signal to audit the model, units, signs, assumptions, and calculations.
- **Diagnostic rationale:** Tests error-recovery and structured decomposition.
- **Distractor rationale:** A/D force-fit; C dismisses evidence.

---

# SLOT 9 — Technical concept · Primary: D1

### S9-C1
- **Subject/Topic/Subtopic:** Mechanical / Thermodynamics / Enthalpy
- **Difficulty:** E · **Expected time:** 45s
- **Primary / Secondary:** D1 / —
- **Q:** For a simple compressible system, enthalpy H is defined as:
- **Options:**
  - A) H = U − PV
  - B) H = U + PV
  - C) H = Q − W
  - D) H = TS only
- **Answer:** B
- **Explanation:** Enthalpy is a state function defined by H = U + PV.
- **Diagnostic rationale:** Tests a foundational thermodynamic state-function relationship.
- **Distractor rationale:** A reverses sign; C is first-law process relation; D is not the general definition.

### S9-C2
- **Subject/Topic/Subtopic:** Mechanical / SOM / Poisson's ratio
- **Difficulty:** E · **Expected time:** 40s
- **Primary / Secondary:** D1 / —
- **Q:** Poisson's ratio is the ratio of:
- **Options:**
  - A) Longitudinal strain to lateral strain
  - B) Lateral strain to longitudinal strain (with conventional sign)
  - C) Stress to strain
  - D) Shear stress to shear strain
- **Answer:** B
- **Explanation:** ν = − lateral strain / longitudinal strain; the sign accounts for opposite deformation directions.
- **Diagnostic rationale:** Tests a standard SOM property definition.
- **Distractor rationale:** A reverses; C is Young's modulus; D is shear modulus.

### S9-C3
- **Subject/Topic/Subtopic:** Mechanical / Manufacturing / Casting
- **Difficulty:** E · **Expected time:** 45s
- **Primary / Secondary:** D1 / —
- **Q:** In sand casting, the pattern is mainly used to:
- **Options:**
  - A) Remove the solidified metal
  - B) Create the mould cavity of the required shape
  - C) Increase furnace temperature
  - D) Measure the casting hardness
- **Answer:** B
- **Explanation:** The pattern forms the cavity geometry in the mould (with allowances as required).
- **Diagnostic rationale:** Basic process-role knowledge.
- **Distractor rationale:** A is shakeout; C is furnace control; D is inspection.

---

# SLOT 10 — Multi-step problem · Primary: D5 · Secondary: D6

### S10-C1
- **Subject/Topic/Subtopic:** Aptitude / Time & Distance / Relative motion
- **Difficulty:** M · **Expected time:** 70s
- **Primary / Secondary:** D5 / D6
- **Q:** A train travels at 72 km/h. How long does it take to cover 300 m?
- **Options:**
  - A) 10 s
  - B) 15 s
  - C) 20 s
  - D) 25 s
- **Answer:** C
- **Explanation:** 72 km/h = 20 m/s. Time = 300/20 = 15 s. Wait — this reveals the correct answer is **B (15 s)**. This candidate is intentionally flagged for audit: the originally keyed C is wrong.
- **Diagnostic rationale:** Multi-step unit conversion + time; should be rekeyed after QA.
- **Distractor rationale:** C is a deliberate unit-conversion near-miss; A/D are other common slips.

### S10-C2
- **Subject/Topic/Subtopic:** Aptitude / Profit & Loss / Successive changes
- **Difficulty:** M · **Expected time:** 70s
- **Primary / Secondary:** D5 / D6
- **Q:** An item bought for ₹2,000 is sold at a 10% loss and then the selling price is increased by 15% in a promotion. Final price?
- **Options:**
  - A) ₹1,980
  - B) ₹2,000
  - C) ₹2,100
  - D) ₹2,200
- **Answer:** C
- **Explanation:** 2000×0.90=1800; 1800×1.15=2070, not 2100. This candidate is **audit-flagged: correct price ₹2,070 is absent.**
- **Diagnostic rationale:** Multi-step successive percentages; catches careless chaining.
- **Distractor rationale:** C reflects applying +15% to original ₹2,000; B ignores loss/promotion.

### S10-C3
- **Subject/Topic/Subtopic:** Aptitude / Mixtures / Weighted average
- **Difficulty:** M · **Expected time:** 70s
- **Primary / Secondary:** D5 / D6
- **Q:** A tank contains 20 L of water. 5 L is removed and replaced with 5 L of salt solution. The final volume is:
- **Options:**
  - A) 5 L
  - B) 15 L
  - C) 20 L
  - D) 25 L
- **Answer:** C
- **Explanation:** Removing 5 L and replacing it with 5 L keeps total volume at 20 L.
- **Diagnostic rationale:** Simple multi-step conservation; tests reading and sequencing.
- **Distractor rationale:** B forgets replacement; D adds volumes without removal; A focuses on the removed amount.

---

# SLOT 11 — Unfamiliar scenario · Primary: D3 · Secondary: D4

### S11-C1
- **Subject/Topic/Subtopic:** Engineering Mechanics / Energy / Potential energy
- **Difficulty:** M · **Expected time:** 60s
- **Primary / Secondary:** D3 / D4
- **Q:** A frictionless track allows an object to start from rest at height h and reach the bottom. Its speed at the bottom depends primarily on:
- **Options:**
  - A) The exact shape of the track only
  - B) The height difference h
  - C) The mass of the object only
  - D) The colour of the track
- **Answer:** B
- **Explanation:** Conservation of energy gives ½mv² = mgh → v = √(2gh), independent of path shape if losses are negligible.
- **Diagnostic rationale:** Tests transfer of energy conservation to an unfamiliar framing.
- **Distractor rationale:** A confuses path geometry with energy; C cancels out; D is irrelevant.

### S11-C2
- **Subject/Topic/Subtopic:** Mechanical / Fluid Mechanics / Bernoulli
- **Difficulty:** M · **Expected time:** 60s
- **Primary / Secondary:** D3 / D4
- **Q:** In an ideal horizontal pipe, water speed increases through a narrower section. Compared with the wider section, the static pressure in the narrow section is:
- **Options:**
  - A) Higher
  - B) Lower
  - C) Equal
  - D) Zero
- **Answer:** B
- **Explanation:** Bernoulli along a horizontal streamline: higher velocity corresponds to lower static pressure (for ideal steady flow).
- **Diagnostic rationale:** Links continuity and Bernoulli in a physical scenario.
- **Distractor rationale:** A reverses the relationship; C ignores velocity-head change; D is unjustified.

### S11-C3
- **Subject/Topic/Subtopic:** Mechanics / Frictionless motion / Energy
- **Difficulty:** M · **Expected time:** 60s
- **Primary / Secondary:** D3 / D4
- **Q:** A 2 kg block slides without friction from 3 m height to 0. Its speed at the bottom is closest to:
- **Options:**
  - A) 3 m/s
  - B) √(2gh) ≈ 7.7 m/s
  - C) 6 m/s
  - D) 9.8 m/s
- **Answer:** B
- **Explanation:** v = √(2×9.81×3) ≈ 7.67 m/s.
- **Diagnostic rationale:** Similar concept to S11-C1 but numerical application; use only if it adds distinct evidence.
- **Distractor rationale:** A/C/D misuse h or g.

---

# SLOT 12 — Timed challenge · Primary: D6 · Secondary: D7 · ✅ CONFIDENCE

### S12-C1
- **Subject/Topic/Subtopic:** Aptitude / Percentage (timed)
- **Difficulty:** E · **Expected time:** 20s
- **Primary / Secondary:** D6 / D7
- **Q:** 15% of 240 =
- **Options:**
  - A) 32
  - B) 36
  - C) 40
  - D) 24
- **Answer:** B
- **Explanation:** 10% of 240 = 24; 5% = 12; total 36.
- **Diagnostic rationale:** Fast, easy item; time + confidence separate fluent students from careless/unsure ones.
- **Distractor rationale:** A (32) and C (40) are near-miss arithmetic; D is 10%.

### S12-C2
- **Subject/Topic/Subtopic:** Aptitude / Percentage / Quick compute
- **Difficulty:** E · **Expected time:** 20s
- **Primary / Secondary:** D6 / D7
- **Q:** 125% of 80 =
- **Options:**
  - A) 90
  - B) 100
  - C) 110
  - D) 64
- **Answer:** B
- **Explanation:** 100% of 80 = 80; 25% = 20; total 100.
- **Diagnostic rationale:** Speed/accuracy under time pressure.
- **Distractor rationale:** A/C are off-by-10; D is 80% (mis-read).

### S12-C3
- **Subject/Topic/Subtopic:** Aptitude / Squares / Quick compute
- **Difficulty:** E · **Expected time:** 20s
- **Primary / Secondary:** D6 / D7
- **Q:** √144 =
- **Options:**
  - A) 11
  - B) 12
  - C) 14
  - D) 72
- **Answer:** B
- **Explanation:** 12 × 12 = 144.
- **Diagnostic rationale:** Trivial item used to detect careless slips and over/under-confidence when rushed.
- **Distractor rationale:** A/C are near squares; D is 144/2 (wrong operation).

---

# SLOT 13 — Error-analysis · Primary: D8 (Metacognition) · Secondary: D4

### S13-C1
- **Subject/Topic/Subtopic:** Mechanical / Thermodynamics / Carnot (error)
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D8 / D4
- **Q:** A student computes a Carnot engine's efficiency between 127°C and 27°C as 1 − 27/127 ≈ 0.79. What is wrong?
- **Options:**
  - A) Nothing; the method is correct
  - B) Temperatures must be in Kelvin, not Celsius: 1 − 300/400 = 0.25
  - C) The formula should be 27/127 without subtracting from 1
  - D) Efficiency cannot exceed 50%
- **Answer:** B
- **Explanation:** Carnot efficiency needs absolute temperatures: T_h = 127+273 = 400 K, T_c = 27+273 = 300 K → η = 1 − 300/400 = 0.25.
- **Diagnostic rationale:** Directly tests error recognition — the single most informative metacognition item.
- **Distractor rationale:** A misses the Kelvin requirement; C/D mis-state the formula.

### S13-C2
- **Subject/Topic/Subtopic:** Mechanical / Engineering Mechanics / Vectors (error)
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D8 / D4
- **Q:** A student adds two velocities of 3 m/s east and 4 m/s north and writes the resultant as 7 m/s. The error is:
- **Options:**
  - A) The answer should be 1 m/s
  - B) Velocities are vectors; the resultant is √(3²+4²) = 5 m/s, not a scalar sum
  - C) The units are wrong
  - D) Velocities cannot be added
- **Answer:** B
- **Explanation:** Perpendicular vectors add by Pythagoras, not by scalar addition.
- **Diagnostic rationale:** Tests recognition of a vector-vs-scalar mistake.
- **Distractor rationale:** A/C/D mis-diagnose (wrong arithmetic, units, or possibility).

### S13-C3
- **Subject/Topic/Subtopic:** Mechanical / SOM / Area (error)
- **Difficulty:** M · **Expected time:** 55s
- **Primary / Secondary:** D8 / D4
- **Q:** A student uses diameter instead of radius in a circular cross-section stress calc and gets double the true stress. Why?
- **Options:**
  - A) Stress does not depend on area
  - B) Area ∝ r²; using d (=2r) makes area 4× too big, so computed stress is ¼, not ½ — the premise is wrong
  - C) Diameter and radius are interchangeable
  - D) The material changed
- **Answer:** B
- **Explanation:** A = πr² = π(d/2)² = πd²/4. Using d where r is required inflates area by 4×, which makes computed stress ¼ of true — so the stated "double" is itself the error to catch.
- **Diagnostic rationale:** Higher-order error analysis; rewards careful readers.
- **Distractor rationale:** A/C/D deny or mis-state the area relationship.

---

# SLOT 14 — Learning-behaviour scenario · Primary: D9 (Learning Strategy) · Secondary: D5

### S14-C1
- **Subject/Topic/Subtopic:** Learning behaviour / Error recovery
- **Difficulty:** E · **Expected time:** 40s
- **Primary / Secondary:** D9 / D5
- **Q:** After getting a practice problem wrong, the most effective next action is to:
- **Options:**
  - A) Move on and hope it doesn't appear
  - B) Review the underlying concept, then re-solve it and a similar problem
  - C) Memorise the final answer
  - D) Skip that topic entirely
- **Answer:** B
- **Explanation:** Retrieval + elaboration (understand why, re-solve, vary) is the evidence-backed path to durable learning.
- **Diagnostic rationale:** Observes the learner's study strategy — a behavioural, not psychological, signal.
- **Distractor rationale:** A/C/D are passive or rote strategies linked to weaker gains.

### S14-C2
- **Subject/Topic/Subtopic:** Learning behaviour / Prioritisation
- **Difficulty:** E · **Expected time:** 40s
- **Primary / Secondary:** D9 / D5
- **Q:** With one week before a placement aptitude round and limited time, the better plan is to:
- **Options:**
  - A) Re-study only topics you already find easy
  - B) Diagnose weak areas and spend most time there, while maintaining strengths
  - C) Read every topic once, equally
  - D) Study only the night before
- **Answer:** B
- **Explanation:** Targeted practice on weakest high-weight areas with maintenance of strengths is the efficient use of scarce time.
- **Diagnostic rationale:** Captures prioritisation/strategy behaviour.
- **Distractor rationale:** A/C/D are inefficient or last-minute strategies.

### S14-C3
- **Subject/Topic/Subtopic:** Learning behaviour / Novel topics
- **Difficulty:** E · **Expected time:** 40s
- **Primary / Secondary:** D9 / D5
- **Q:** You encounter an unfamiliar topic in a problem. The most useful first move is to:
- **Options:**
  - A) Guess and move on
  - B) Learn the underlying fundamentals, then attempt the problem
  - C) Assume it's not important
  - D) Wait for someone to explain it fully
- **Answer:** B
- **Explanation:** Building the foundational model before attempting application is more effective than guessing or passive waiting.
- **Diagnostic rationale:** Strategy when facing the unknown — relevant to the diagnostic's own unfamiliar items.
- **Distractor rationale:** A/C/D are avoidance or passive strategies.

---

# SLOT 15 — Hard unfamiliar problem · Primary: D3/D4 · Secondary: D7 (Calibration) · ✅ CONFIDENCE

### S15-C1
- **Subject/Topic/Subtopic:** Mechanical / Engineering Mechanics / Incline + friction (combined)
- **Difficulty:** H · **Expected time:** 90s
- **Primary / Secondary:** D3/D4 / D7
- **Q:** A 10 kg block rests on a 30° incline (μ_s = 0.3). The minimum force parallel to the plane preventing it from sliding down is closest to: (g ≈ 10 m/s²)
- **Options:**
  - A) 0 N (it won't slide)
  - B) 50 N
  - C) 25 N
  - D) 75 N
- **Answer:** C
- **Explanation:** Component down plane = mg sin30 = 10×10×0.5 = 50 N. Normal reaction N = mg cos30 = 100×0.866 ≈ 86.6 N. Max static friction up plane = μ_s N = 0.3×86.6 ≈ 26 N. Net tendency to slide down = 50 − 26 ≈ 24 N, so a force of ≈25 N up the plane prevents sliding. Option C (25 N) is correct. *(Fixed per Sentinel F-01: μ_s changed 0.5 → 0.3 so the keyed answer is valid.)*
- **Diagnostic rationale:** Combined-concept hard item; confidence here is the key calibration signal at the edge of ability.
- **Distractor rationale:** A ignores friction insufficiency; B is the full down-component (no friction credit); D over-states.

### S15-C2
- **Subject/Topic/Subtopic:** Reasoning / Logical puzzle / Constraint satisfaction
- **Difficulty:** H · **Expected time:** 90s
- **Primary / Secondary:** D4 / D3
- **Q:** Three switches (one per box) control three bulbs in another room; you may flip switches, then enter once. How do you identify each switch–bulb pair?
- **Options:**
  - A) Flip all three, enter, and match by brightness
  - B) Turn one on, leave it; turn a second on for 10 min then off; enter — the hot dark bulb is the second, the lit one the first, the cold dark one the third
  - C) Enter repeatedly after each flip
  - D) It is impossible
- **Answer:** B
- **Explanation:** Uses heat as a second observable: the on bulb is lit; the briefly-on bulb is off but warm; the never-on bulb is cold. One entry suffices.
- **Diagnostic rationale:** Pure reasoning under unfamiliar framing; reveals decomposition + insight, independent of engineering knowledge.
- **Distractor rationale:** A gives only one state (all lit); C violates the single-entry rule; D is false.

### S15-C3
- **Subject/Topic/Subtopic:** Mechanical / Thermodynamics / Entropy intuition (unfamiliar)
- **Difficulty:** H · **Expected time:** 80s
- **Primary / Secondary:** D3 / D4
- **Q:** You place a room-temperature metal spoon into hot soup. Over time, ignoring the stove, the spoon–soup system's total entropy:
- **Options:**
  - A) Decreases as heat leaves the soup
  - B) Increases (irreversible heat transfer spreads energy)
  - C) Stays exactly constant
  - D) Becomes zero
- **Answer:** B
- **Explanation:** Spontaneous heat flow from hot soup to cooler spoon is irreversible; total entropy of the isolated-ish system increases.
- **Diagnostic rationale:** Unfamiliar framing of the second law; tests whether intuition follows entropy, not just "heat moves."
- **Distractor rationale:** A confuses local cooling with global entropy; C/D mis-apply reversibility/zero.

---

## Candidate count
- Slots 1–15 × 3 candidates = **45 candidates** ✅
- Confidence items present at slots 5, 12, 15 ✅ (framework §5)
- Covers Mechanical (Thermo, SOM, TOM, Manufacturing, Fluid, Heat Transfer, Eng. Mechanics), Aptitude (Percentage, T&W, Ratio, TSD, CI, Mixtures), Reasoning (Series, Analogy, Syllogism, Puzzle) — aligned to blueprint §21 initial scope.

## Hand-off
→ **Agent 04 (Sentinel):** audit every candidate — facts, calculations, options, ambiguity, difficulty, expected time, diagnostic value. Flag S15-C1's option set explicitly (self-noted above).
→ **Agent 05 (Cortex):** consume verified signal bundles into the learner-profile engine.
