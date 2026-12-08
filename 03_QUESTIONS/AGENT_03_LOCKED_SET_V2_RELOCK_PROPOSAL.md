# 03d — LOCKED SET v2 RE-LOCK PROPOSAL
**Agent 03 · Forge · Question Designer**
*Date: 2026-12-08 · Branch `arena/1be2af06-prepforge` · Base `6a790f1`*

> **STATUS: PROPOSAL ONLY. NOTHING IN THIS DOCUMENT HAS BEEN APPLIED.**
> `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` is **unchanged** and remains the canonical source of truth at `locked-v1`.
> Adopting any item below requires (a) Product Owner sign-off, (b) a DEC-006 amendment recorded in `DECISIONS.md`, and (c) a fresh Sentinel pass over the changed items. Agent 03 proposes; owners decide (04 §4).

**Why this exists.** The implementation audit (`AGENT_03_LOCKED_SET_IMPLEMENTATION_AUDIT.md`, same date) found six defects that live *inside* the locked file rather than in any implementation — AUD-04 (key-position bias), AUD-05 (7 wrong candidate citations), AUD-06 (9 stale audited keys), AUD-08 (signal count wrong), AUD-10 (lock note contradicts the ledger), plus the unrepresented dual-primary on Q15. Every one is cheap to fix now and expensive after the database is seeded.

**What has already been built (code, not the locked file):**

| File | State | Note |
|---|---|---|
| `src/lib/types.ts` | new | 16-field `Question` + `Response` + the 05 §4 evidence shapes; framework §3 floors as constants |
| `src/lib/questions.ts` | new | `locked-v1` transcription, `validateQuestionSet()` passes, 0 fidelity mismatches vs the locked file; carries `provenance` + `verificationStatus` per item |
| `06_UX/prototype.html` | new engine | full field set, time capture, dimension-level rules, evidence floors, copy fixes |

Both code artifacts are `setVersion: "locked-v1"` and will need a `locked-v2` bump if any proposal below is approved.

---

## DT-1 — Citation repair and an explicit provenance column (fixes AUD-05)

**Current** (locked file line 6): *"Selected by Product Owners from `DIAGNOSTIC_CANDIDATES_V1.md` (45 candidates)."*
**Current** (coverage map, line 20): the `Candidate` column names one ID per slot, and 7 of those IDs hold a *different question* in the candidate file.

**Proposed:** keep every locked ID exactly as it is (so all existing references — audit, red-team, decisions — stay valid), add an **Origin** column and a footnote. Do **not** invent new candidate IDs for content that never existed.

| # | Locked ID | Candidate file's same ID contains | True origin | Proposed `Origin` |
|---|---|---|---|---|
| 1 | S1-C1 | First law (verbatim) | same | `candidate S1-C1` |
| 2 | S2-C2 | Time & Work (wording condensed) | same | `candidate S2-C2` |
| 3 | S3-C1 | Kinematics (wording condensed) | same | `candidate S3-C1` |
| 4 | S4-C1 | Stress–Strain (verbatim) | same | `candidate S4-C1` |
| 5 | S5-C2 | **SOM / Young's modulus, key A** | content is **S5-C1**; options revised post-audit | `candidate S5-C1 (options revised)` |
| 6 | S6-C1 | **Fluid / continuity, key C** | not in stock | `post-stock — unaudited` |
| 7 | S7-C3 | **A⊆B⊆C transitivity, key C** | not in stock | `post-stock — unaudited` |
| 8 | S8-C1 | **Missing-information, E/45s** | not in stock | `post-stock — unaudited` |
| 9 | S9-C1 | **Thermo / enthalpy** | not in stock | `post-stock — unaudited` |
| 10 | S10-C2 | **Profit & Loss (itself audit-broken)** | not in stock | `post-stock — unaudited` |
| 11 | S11-C1 | **Frictionless track / energy** | not in stock | `post-stock — unaudited` |
| 12 | S12-C1 | Percentage (verbatim) | same | `candidate S12-C1` |
| 13 | S13-C1 | Carnot error (wording condensed) | same | `candidate S13-C1` |
| 14 | S14-C1 | Error recovery (wording condensed) | same | `candidate S14-C1` |
| 15 | S15-C1 | Incline + friction (verbatim, F-01 fixed) | same | `candidate S15-C1` |

Proposed footnote under the coverage map:

> **Provenance note (v2):** 8 of 15 items come from candidate text that passed Sentinel C1–C10. Q5's id collides with an unrelated candidate (S5-C2); its content is S5-C1 with a revised option set, so it needs re-verification. 6 items (Q6–Q11) were authored after the 45-item stock was audited and have **never** been verified — they are marked `unaudited` and carry no Sentinel clearance. Option A: keep IDs and rely on this column. Option B: renumber Q6–Q11 as `S*-C1r` revisions. **Agent 03 recommends A** (stable references beat tidy IDs).

**If rejected:** `src/lib/questions.ts` must drop `provenance` and revert `verificationStatus` to a single `audited` flag — i.e. it would assert 15/15 verified, which is false.

---

## DT-2 — Signal count: 27 → 29, on one stated basis (fixes AUD-08)

**Current** (line 38): `Signal counts delivered: D1×4, D2×2, D3×4, D4×4, D5×4, D6×3, D7×3, D8×1, D9×2` (= 27).

**Proposed replacement:**

> Signal counts (basis: **primary OR secondary**, one item counted once per dimension):
> **D1×5, D2×2, D3×4, D4×5, D5×4, D6×3, D7×3, D8×1, D9×2 = 29.**
> Floors met on this basis. Three caveats that must be stated with the counts: **D7 has no primary signal** anywhere (all three are secondaries); **D2 and D6 clear their floor only because one secondary each is counted**; **D8 rests on a single item** and stays practice-loop-deepened.

Recomputation from the locked table:

| Dimension | Items | Count | Framework §3 floor |
|---|---|---|---|
| D1 | Q1, Q4, Q5, Q6(sec), Q9 | **5** | 3 |
| D2 | Q2, Q7(sec) | 2 | 2 |
| D3 | Q3, Q6, Q11, Q15 | 4 | 2 |
| D4 | Q7, Q15(dual), Q4(sec), Q11(sec), Q13(sec) | **5** | 2 |
| D5 | Q8, Q10, Q3(sec), Q14(sec) | 4 | 1–2 |
| D6 | Q12, Q2(sec), Q10(sec) | 3 | 3 |
| D7 | Q5(sec), Q12(sec), Q15(sec) | 3 | 3 |
| D8 | Q13 | 1 | 1–2 |
| D9 | Q14, Q8(sec) | 2 | 1–2 |

**Alternative considered and rejected:** primary-only counting gives D1 4, D2 1, D3 4, D4 2, D5 2, D6 1, D7 0, D8 1, D9 1 — which fails the floors for D2, D6 and D7. The set cannot be claimed compliant on a primary-only basis, which is exactly why the basis has to be written down.

**Decision required:** does a secondary signal count toward a dimension's floor? If **no**, the locked set is non-compliant for three dimensions and the set must change, not the sentence.

---

## DT-3 — Q15's dual primary must be resolvable by the engine (schema defect)

**Current** (line 157): `- **D3/D4 / D7** · Mechanical / Engineering Mechanics / Incline+friction · H · 90s`
The engine contract (`05 §2.1`, `07 §6`) has **one** `primarySignal` string. A free-text `"D3/D4"` cannot be stored or aggregated without a parsing rule that no document defines.

**Options:**

| Option | Shape | Consequence | Verdict |
|---|---|---|---|
| **A** | primary `D3`, secondary `[D4, D7]` | scalar primary preserved; all three signals retained; D4 primary count drops to 1 (union stays 5) | **Recommended** — already how `src/lib/questions.ts` and the prototype store it |
| B | `primarySignals: Signal[]` | faithful to "D3/D4"; needs a schema change in 05 §2.1, 07 §6 and the DB (`primary_signal` column → junction table or `text[]`) | Defer past MVP |
| C | primary `D4`, secondary `[D3, D7]` | same as A with different emphasis; over-weights logical reasoning on an incline-friction calculation | Reject |

**Proposed wording change in the locked file:** `- **D3 (primary) / D4, D7 (secondary)** · …` plus one line in the hand-off: *"Slot 15 carries three signals; the first is primary."*

---

## DT-4 — Replace the stale lock note (fixes AUD-10)

**Current** (lines 166–175) declares readiness weights, confidence thresholds, **the 1.3/1.8 response-time ratios** and the min-evidence rule to be *"provisional (owner decision, not yet locked)"*. `DECISIONS.md` DEC-PENDING-2 says the opposite: those constants are **LOCKED as final**. The source-of-truth file currently contradicts the decision ledger.

**Proposed replacement** for the whole `## Learner-profile model — lock note` section:

> The scoring/gap engine from `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` is the MVP intelligence layer.
> **Thresholds are LOCKED as final (DEC-PENDING-2):**
> - Readiness gate — fewer than 12 answered **or** accuracy below 0.40 → no number; the number is **hidden in the MVP**.
> - Calibration — overconfidence −0.08, underconfidence +0.03, applied only within earned accuracy; a *pattern* is flagged at ≥2 events, never at 1.
> - Response time — ratios 1.3 (efficient) / 1.8 (slow).
> - Gap cutoffs — D1 < 0.5; D1 ≥ 0.6 with D3 < 0.5; speed-gap count ≥ 2; consistency drop > 0.4 (requires ≥2 hard-tier items, per F-R2).
> - Minimum evidence — a claim needs the framework §3 floor **and** ≥2 items; one item is an observation, never a claim; a single diagnostic yields *probable* only.
>
> **Recorded residual risk (not blocking):** these constants are reproducible but unvalidated without pilot data (DEC-PENDING-2 risk note, blueprint §55/§57). Revisit if Phase 11–13 shows misclassification.

---

## DT-5 — Key-position rebalance (fixes AUD-04, the highest-value change)

**Current distribution: A×2, B×11, C×2, D×0.** A respondent who picks B every time scores **11/15 (73%)**, clears the 0.40 evidence gate, is handed **4 strengths** after the new claim rules, and reports a *consistency* gap — the exact failure F-R1 was fixed to prevent, arriving through key placement instead of the formula.

**Proposed:** swap the *text* of the correct option with a distractor on seven items. Option positions stay A–D; only which letter holds the key changes.

| # | Item | Key now | Key after | Action |
|---|---|---|---|---|
| 1 | Q1 (S1-C1) | B | **D** | swap option text B ↔ D |
| 2 | Q6 (S6-C1) | B | **C** | swap B ↔ C |
| 3 | Q7 (S7-C3) | B | **A** | swap B ↔ A |
| 4 | Q8 (S8-C1) | B | **C** | swap B ↔ C |
| 5 | Q9 (S9-C1) | B | **D** | swap B ↔ D |
| 6 | Q11 (S11-C1) | B | **A** | swap B ↔ A |
| 7 | Q13 (S13-C1) | B | **D** | swap B ↔ D |

**Resulting distribution: A×4, B×4, C×4, D×3** (unchanged: Q2 B, Q3 B, Q4 A, Q5 A, Q10 C, Q12 B, Q14 B, Q15 C).

**Constraint honoured:** the six numeric items (Q2, Q3, Q5, Q10, Q12, Q15) are **not touched**, so option order stays in its authored sequence and no arithmetic distractor is displaced.

**Effect on the constant-B respondent:** 4/15 = **27%**, below the 0.40 gate → **no readiness, no strengths, no gaps** — the gate finally bites. Their D1 becomes 0/5, so a knowledge gap is correctly reported instead of four false strengths.

**Impact:** `prototype.html` `a:` values (7 edits) and `questions.ts` `isCorrect` flags (7 items, text moved, not rewritten); red-team vectors are keyed by slot, so `08_REDTEAM` needs no change; the DB stores `is_correct` per row, so a seed of `locked-v2` is unaffected. **Every changed item needs a Sentinel re-check** — changing which letter is correct invalidates the previous C1/C3 sign-off.

**If rejected:** record it as an accepted risk in `DECISIONS.md`, because otherwise a 73% floor for a non-reader is a live property of the instrument.

---

## DT-6 — Q9 wording: two true options (SEV-2 on C3)

**Current Q9:** *"A kinematic pair is:"* with option A *"Two gears meshing"* and key B *"A joint between two links constraining relative motion"*.
Meshing gears **are** a kinematic (higher) pair, so option A is a true statement about the world; the item only works if the learner reads "is" as "is defined as". Sentinel C3 ("ensure exactly one correct answer") is not satisfied on a literal reading — and this item has never actually been audited (DT-1 row 9).

**Proposed minimal fix:** change the stem to *"Which of these best **defines** a kinematic pair?"* — key stays B, distractors stay intact, no re-verification of arithmetic needed. Option A remains plausible to a student who confuses example with definition, which is the point of the item.

**Q7 (related, lower severity):** *"Which MUST be true?"* with a "may be" key is a modal mismatch that survives only by MCQ convention. Agent 03 recommends **keeping it** and recording the convention in a short `## Known ambiguities` section, because every alternative stem makes an unintended option consistent.

---

## DT-7 — Time metadata vs learner-facing copy (AUD-14/15)

The 15 authored times total **780 s = 13.0 min** of pure solving (mean 52 s; range 20–90 s), before reading, option scanning and three confidence prompts. Two consequences:

1. *"~8–15 minutes"* (prototype line 99) had an unattainable floor and a probably-exceeded ceiling. **Already corrected in the prototype to "~13–18 minutes"** — this needs to be confirmed as the intended claim, since it is now a product promise about a 15-item diagnostic.
2. *"a few timed questions"* was wrong: exactly **one** item (Q12) is timed. **Already corrected to "one timed challenge"**.

**Proposed:** no change to the authored times in `locked-v2`; Q12's 20 s stays a *target*, not a cap (Sentinel F-05). If the owner prefers an 8–15 minute promise, the four 55–60 s items are the lever — but that is a question-set change, not a copy change.

---

## Consolidated diff table for sign-off

| Ref | Locked-file location | Change | Sev | Owner decision |
|---|---|---|---|---|
| DT-1 | line 6 + coverage map line 20 | add `Origin` column + provenance footnote | 1 | approve / reject |
| DT-2 | line 38 | counts 27 → 29, state the basis and three caveats | 2 | approve / reject; **also answer: do secondaries count toward floors?** |
| DT-3 | line 157 + hand-off | Q15 `D3/D4` → `D3 (primary) / D4, D7 (secondary)` | 2 | choose A / B / C |
| DT-4 | lines 166–175 | replace provisional lock note with DEC-PENDING-2 status | 2 | approve / reject |
| DT-5 | Q1, Q6, Q7, Q8, Q9, Q11, Q13 | swap correct option with a distractor → A4/B4/C4/D3 | 1 | approve / reject |
| DT-6 | Q9 stem | "A kinematic pair is:" → "Which best defines a kinematic pair?" | 2 | approve / reject |
| DT-7 | prototype copy | times/count claim alignment | 3 | confirm wording |

---

## Re-lock procedure (only after approval)

1. **Owner** signs DT-1…DT-7 individually and records a new decision, e.g. **DEC-009 "Locked set v2"**, amending DEC-006.
2. **Agent 03** edits `DIAGNOSTIC_FINAL_15_LOCKED.md` (v2), bumps `setVersion` to `locked-v2` in `src/lib/questions.ts` + prototype, and applies DT-5/DT-6 to both.
3. **Agent 04** re-runs C1–C10 on the **9 items touched by DT-1/DT-5/DT-6** — Q1, Q5, Q6, Q7, Q8, Q9, Q10, Q11, Q13 — and re-stamps the 9 stale keys from AUD-06. (Q15 needs an engine-mapping confirmation under DT-3, not a content re-audit.)
4. **Agent 05/07** confirm the 29-signal recount and Q15's primary before the DB seed.
5. **Agent 10** updates `TASK_BOARD.md` / `CURRENT_STATE.md`; `DECISIONS.md` records DEC-009.

---

## Decisions needed

| # | Question | Recommendation |
|---|---|---|
| **P-1** | Adopt DT-1 (provenance column, IDs unchanged) — or renumber Q6–Q11? | Adopt with IDs unchanged |
| **P-2** | Do secondary signals count toward dimension floors? | Yes, with the three caveats in DT-2 recorded |
| **P-3** | Q15 dual primary: scalar + secondaries (A), array (B), or re-weighted (C)? | **A** for MVP |
| **P-4** | Rebalance keys (DT-5)? | **Yes** — highest value per unit of risk |
| **P-5** | Q9 stem tightening (DT-6)? | Yes |
| **P-6** | Adopt the DEC-PENDING-2 lock note (DT-4)? | Yes |
| **P-7** | Keep "~13–18 minutes" as the learner-facing promise? | Yes, pending pilot data |

## Risks of *not* acting

- **AUD-04 persists:** a constant-B respondent keeps a 73% accuracy floor and four probable strengths — a claim the Constitution (§3, honest claims) does not permit.
- **Untraceable stock enters the database:** 6 unverified items plus one id collision are seeded as if verified, and every downstream profile inherits that.
- **AUD-06 never closes:** the Sentinel stamp disagrees with the file on 9 keys, so "audited" is not a property anyone can rely on.
- **D8 stays invisible:** error recognition — the instrument's flagship metacognition item — cannot be reported at all while it rests on one item and the floors are undocumented.

## Next action

1. **Owner:** sign P-1…P-7 (per item; partial approval is fine and the diff table is itemised for that).
2. **On approval — Agent 03:** publish `locked-v2` to `03b`, bump `setVersion` in `src/lib/questions.ts` + prototype, and hand a 9-item change list to Agent 04.
3. **In parallel — Agent 07:** build scoring against `src/lib/questions.ts` and the §8 types, which are already typed, validated and independent of these decisions except for `setVersion`.

---

*Agent 03 proposes; Product Owners decide. No locked-set text has been modified.*
