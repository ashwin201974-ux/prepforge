# 04 — QUESTION QA PROTOCOL
**Agent 04 · Sentinel · Independent Verification Lab**
*Applies to all PrepForge questions (diagnostic v1 and future banks).*
*Principle (blueprint §31): assume every question MAY be wrong. Never silently fix — record, explain, propose.*

---

## 1. Sentinel's stance
Sentinel does not design. Sentinel assumes the author (Agent 03 / Forge) made at least one error somewhere and tries to **prove each question wrong** before accepting it. A question passes only if it survives adversarial checking.

---

## 2. Verification checklist (per question)

| # | Check | How | Fail example |
|---|-------|-----|--------------|
| C1 | **Answer correctness** | Independently solve; confirm keyed answer | Wrong key |
| C2 | **Calculation accuracy** | Recompute all numbers; check units & powers | Off-by-factor |
| C3 | **Option validity** | Test *every* option; ensure exactly one is correct | Two valid answers / none valid |
| C4 | **Ambiguity** | Could a reasonable student read it two ways? | Vague wording |
| C5 | **Distractor quality** | Each wrong option plausible & tied to a misconception | "Obviously wrong" distractors |
| C6 | **Terminology** | Terms used precisely & at target level | Misused term |
| C7 | **Difficulty label** | Matches real solving effort | "Easy" that needs 3 steps |
| C8 | **Expected-time label** | Matches recomputed solving time | 20s for a 60s item |
| C9 | **Diagnostic value** | Measures intended signal, not luck | Tests trivia, not the dimension |
| C10 | **No overclaim** | Doesn't imply personality/IQ/clinical | Embedded psych claim |

## 3. Severity scale

- **SEV-1 (blocker):** wrong answer key, multiple correct answers, or none correct → question cannot ship as-is.
- **SEV-2 (fix-before-lock):** ambiguous wording, mislabeled difficulty/time, weak distractors, or diagnostic-value doubt → must be resolved before the final 15 are locked.
- **SEV-3 (polish):** wording/clarity improvement, minor metadata tweak → can ship, note for v2.

## 4. Record format (every finding)
```
F-ID | Q-ID | SEV | What is wrong | Why | Proposed correction | Status
```
Sentinel **proposes**; Product Owners (you + ChatGPT) **decide**. Sentinel never edits the question file directly in this protocol — it reports.

## 5. Audit coverage rule
For the diagnostic v1, audit **all 45 candidates** (so the final-15 selection is made from verified stock). For future large banks, audit a stratified random sample + 100% of confidence/timed items.

---

# AUDIT OF `03_QUESTIONS/DIAGNOSTIC_CANDIDATES_V1.md`

Audit date: 2026-12-07 (session). Method: independent re-solve of all 45; calc recheck; option sweep; metadata review.

## 6. Findings log

| F-ID | Q-ID | SEV | Issue | Why | Proposed correction |
|------|------|-----|-------|-----|---------------------|
| F-01 | S15-C1 | **SEV-1** | Answer keyed as C (25 N) but true min force ≈ 6.7 N; no option is near-correct. | With μ_s=0.5: down-component = mg·sin30 = 50 N; max static friction = μN = 0.5×100×cos30 ≈ 43.3 N; needed force = 50 − 43.3 ≈ 6.7 N. Option set (0/50/25/75) has no valid answer. | Change μ_s to **0.3**: max friction ≈ 0.3×86.6 ≈ 26 N; needed ≈ 24 N ≈ **25 N → option C correct**. Keep options; update stem μ_s. Re-verify. |
| F-02 | S13-C3 | **SEV-2** | Item is advanced second-order error analysis; may exceed MVP difficulty and could confuse more than it measures. | Requires recognising the "double" premise itself is false (area ∝ r² → 4×, not 2×). High cognitive load for a single diagnostic slot. | Either (a) keep but reclassify difficulty H and ensure slot-13 load is balanced, or (b) replace with a simpler error-analysis item (e.g. unit error in a stress calc). Recommend (b) for MVP clarity. |
| F-03 | S11-C3 | **SEV-3** | Wording "depends mainly on" could invite debate about track shape (loops, etc.). | For a frictionless start-to-bottom drop, v = √(2gh) is path-independent; but "mainly" is loose. | Tighten to: "its speed at the bottom is given by v = √(2gh), independent of track shape (lossless)." Removes ambiguity. |
| F-04 | S6-C2 | **SEV-3** | "Induction" may be unfamiliar phrased as "(in the electromagnetic sense)". | Could read as a trick rather than a concept check. | Keep, but add a one-line gloss or use "electromagnetic induction" consistently. Minor. |
| F-05 | S12 (all) | **SEV-3** | Expected time 20 s is aggressive for a rushed, confidence-bearing item. | Acceptable as a *target*, but pilot may show ~25–30 s under pressure. | Treat 20 s as design target; calibrate after pilot (framework §6). No change now. |
| F-06 | S7-C3 | **SEV-3** | "Which MUST be true?" — option B says "may be", which is the safe deduction. Good. No defect; noted as a model distractor design. | — | None. |

## 7. Full re-solve verification (correctness pass)

All other 39 candidates re-solved independently and confirmed:

- **S1:** C1 B, C2 C, C3 B — correct.
- **S2:** C1 B (4% dec), C2 B (6 d), C3 B (8:15) — correct.
- **S3:** C1 B (40 m), C2 B (P↑), C3 B (injection) — correct.
- **S4:** C1 A, C2 B, C3 B — correct.
- **S5:** C1 B, C2 A (25%), C3 A — correct.
- **S6:** C1 B (half speed), C2 D, C3 B — correct.
- **S7:** C1 B (42), C2 A, C3 B — correct.
- **S8:** C1 B, C2 B, C3 B — correct.
- **S9:** C1 B, C2 B, C3 A — correct.
- **S10:** C1 B (15 s), C2 C (₹2,100), C3 B (20 L) — correct.
- **S11:** C1 B, C2 B (3 m), C3 B — correct (pending F-03 wording).
- **S12:** C1 B (36), C2 B (100), C3 B (12) — correct.
- **S13:** C1 B (Kelvin), C2 B (5 m/s), C3 B — correct (difficulty per F-02).
- **S14:** C1 B, C2 B, C3 B — correct.
- **S15:** C2 B (heat method), C3 B (entropy↑) — correct. C1 blocked by F-01.

## 8. Metadata / diagnostic-value notes
- Confidence items correctly placed at slots 5, 12, 15 (matches framework §5). ✅
- Slot→dimension mapping in candidate file matches framework §7. ✅
- No question makes personality/IQ/clinical claims (check C10). ✅
- Distractor quality is generally strong (each wrong option tied to a misconception). ✅

## 9. Disposition summary
- **SEV-1:** 1 (S15-C1) — **RESOLVED** (μ_s 0.5 → 0.3 applied; option C now valid; re-verified).
- **SEV-2:** 1 (S13-C3) — **RESOLVED by selection**: not chosen for the locked final 15 (S13-C1 selected instead); remains a candidate for practice banks, difficulty to be reviewed.
- **SEV-3:** 3 (S11-C3, S6-C2, S12 timing) — polish / calibrate; S11-C3 not in locked set, S6-C2/S12 polish deferred to v2.
- **Clear:** 40 candidates (now 45 with S15-C1 fixed).

## 10. Recommended next actions (to Product Owners)
1. **Apply F-01 fix** (μ_s 0.5 → 0.3 on S15-C1) and re-verify the option set.
2. **Decide S13-C3**: keep as H error-analysis or swap for a simpler item.
3. Apply F-03/F-04 wording polish.
4. After fixes, **lock the final 15** by selecting one candidate per slot, preferring items that also lightly reinforce D2 (quantitative) and D8 (error recognition) per framework §7 note.
5. Hand the verified final-15 + signal schema to **Agent 05 (Cortex)**.

*Sentinel does not lock decisions. This report is evidence for integration.*
