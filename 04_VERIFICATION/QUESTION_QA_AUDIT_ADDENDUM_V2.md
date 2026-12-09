# 04 — QUESTION QA AUDIT ADDENDUM V2
**Agent 04 · Sentinel · Independent Verification Lab**
*Re-audit of the **current** `03_QUESTIONS/DIAGNOSTIC_CANDIDATES_V1.md` (45/45), per `QUESTION_QA_PROTOCOL.md` §5 (audit all candidates for diagnostic v1).*
Date: 2026-12-08 · Branch: `arena/0479fa16-prepforge` · Companion to `AGENT_04_MVP_QA_V1.md` (findings A-01…A-07)
Status: **Issued for Product Owner review.** Sentinel proposes; Product Owners decide; Sentinel never edits the question file.

> **Relationship to the 2026-12-07 audit (`QUESTION_QA_PROTOCOL.md` §7):** that audit remains the record of the revision it saw. This addendum re-audits the stock **as it exists in the repo today** and is the disposition of record for the current file. Where the two disagree, §7's §7 lines describe a different revision — see §3.

---

## 0. Why this addendum exists (provenance context)

`AGENT_04_MVP_QA_V1.md` A-01/A-03 established that 7 of the 15 locked citations (`S5-C2, S6-C1, S7-C3, S8-C1, S9-C1, S10-C2, S11-C1`) do not resolve to matching content in the current candidates file, and that the prior audit's §7 re-solve log matches a different revision for slots 5–11.

The V1 report's Next Action offered two paths: *(a) restore the audited revision*, or *(b) treat the current file as the stock and re-audit all 45.*

**Path (a) is objectively impossible in this checkout (fact):** `git log --all` shows a single commit (`6a790f1`), `git reflog` shows only clone + branch checkout, `git fsck --lost-found` finds no dangling objects, and `git log --all -- <candidates file>` shows one revision. The audited draft does not exist in this repository's history.

**Therefore this addendum executes path (b): full re-audit of the current 45.**

**Sequencing deviation (declared):** V1 said the re-audit would follow the A-02 fixes. The fixes belong to Agent 03/owners (protocol §4: Sentinel reports, never edits the question file), and were not applied at audit time. The audit therefore proceeds **as-is**, carrying the two known wrong keys as open SEV-1 findings with exact proposed corrections. Re-verification after the fixes is the final step of §7 below.

---

## 1. Method

1. **Independent re-solve** of all 45 items (answers derived before consulting the key), then **option sweep** (exactly-one-valid test) — checks C1, C2, C3.
2. **Ambiguity pass** (C4), **distractor-quality + distractor-rationale check** (C5 — rationale text tested against the options, not just trusted), **terminology** (C6), **difficulty & expected-time labels** (C7/C8), **diagnostic value** (C9), **overclaim sweep** (C10).
3. **Metadata/structure checks:** slot headers vs framework §7 slot table, confidence markers at slots 5/12/15, candidate count, coverage claims.
4. **Bank-level analysis:** answer-key position distribution (new check — see V2-03).
5. **Cross-artifact trace:** current file ↔ prior audit §7 ↔ locked 15 ↔ coverage line.
6. Arithmetic recomputed in Node (percentages, rates, unit conversions, √, friction incline).

---

## 2. Full re-solve results — 45/45

| ID | Independent solution | Key | Verdict |
|---|---|---|---|
| S1-C1 | 1st law = conservation, ΔU = Q − W | B | ✅ |
| S1-C2 | Newton's First Law (net force = 0) | C | ✅ |
| S1-C3 | Annealing relieves stress / softens | B | ✅ |
| S2-C1 | 100 → 120 → 96 = −4% | B | ✅ |
| S2-C2 | 1/10 + 1/15 = 1/6 → 6 days | B | ✅ (key) · rationale note V2-04 |
| S2-C3 | (2/3)×(4/5) → A:C = 8:15 | B | ✅ (key) · rationale note V2-04 |
| S3-C1 | 0 = 400 − 10s → 40 m | B | ✅ (key) · rationale note V2-04 (A-06) |
| S3-C2 | V const, P ∝ T → rises | B | ✅ |
| S3-C3 | High-volume small plastic parts → injection moulding | B | ✅ |
| S4-C1 | σ = F/A vs ε = ΔL/L | A | ✅ |
| S4-C2 | Heat = energy in transit; T = avg KE | B | ✅ |
| S4-C3 | Clustered far from true → precise, not accurate | B | ✅ |
| S5-C1 | η = 1 − 300/400 = 25% | A | ✅ |
| S5-C2 | E = σ/ε (linear elastic) | A | ✅ |
| S5-C3 | Higher speed → more heat, shorter tool life | B | ✅ |
| S6-C1 | d/2 → A/4 → V × 4 | C | ✅ |
| S6-C2 | Motional emf max when v ⊥ B | B | ✅ |
| S6-C3 | Q̇ = kAΔT/L → L×2 → Q̇/2 | B | ✅ |
| S7-C1 | Diffs 4,6,8,10 → +12 → 42 | B | ✅ |
| S7-C2 | Some students are engineers + all engineers are PS → some students are PS | B | ✅ (valid syllogism) |
| S7-C3 | A ⊆ B ⊆ C → A ⊆ C | C | ✅ |
| S8-C1 | Map knowns/unknowns via governing relation | B | ✅ |
| S8-C2 | Translate conditions into knowns/unknowns/relationships | B | ✅ |
| S8-C3 | Audit assumptions/units/signs on impossible result | B | ✅ |
| S9-C1 | H = U + PV | B | ✅ |
| S9-C2 | ν = lateral / longitudinal strain (conventional sign) | B | ✅ |
| S9-C3 | Pattern forms the mould cavity | B | ✅ |
| S10-C1 | 72 km/h = 20 m/s; 300/20 = **15 s** | C (keyed) | ❌ **SEV-1 — true answer B** (V2-01) |
| S10-C2 | 2000×0.9 = 1800; ×1.15 = **₹2,070** — option absent | C (keyed) | ❌ **SEV-1 — none valid** (V2-02) |
| S10-C3 | Remove 5 L, replace 5 L → volume unchanged | C | ✅ (key) · metadata note V2-06 |
| S11-C1 | ½mv² = mgh → v = √(2gh), path-independent | B | ✅ (key) · wording F-03 carried (V2-07), distractor note V2-08 |
| S11-C2 | Bernoulli: v↑ → static p↓ | B | ✅ |
| S11-C3 | √(2×9.81×3) = 7.67 ≈ 7.7 m/s | B | ✅ (key) · option-text note V2-09 |
| S12-C1 | 10% = 24, 5% = 12 → 36 | B | ✅ |
| S12-C2 | 80 + 20 = 100 | B | ✅ |
| S12-C3 | √144 = 12 | B | ✅ |
| S13-C1 | 400 K / 300 K → η = 0.25 | B | ✅ |
| S13-C2 | √(3²+4²) = 5 m/s vectorially | B | ✅ |
| S13-C3 | A ∝ r²; d-for-r → area 4× → stress ¼, not ½ — premise false | B | ✅ (key) · F-02 difficulty review carried |
| S14-C1 | Review concept + re-solve + similar problem | B | ✅ |
| S14-C2 | Target weak areas, maintain strengths | B | ✅ |
| S14-C3 | Fundamentals before attempt | B | ✅ |
| S15-C1 | 50 − 0.3×86.6 ≈ 24 N ≈ **25 N** (μ_s 0.3 fix holds) | C | ✅ |
| S15-C2 | Heat signature: lit / warm-dark / cold-dark, one entry | B | ✅ |
| S15-C3 | Irreversible heat flow → total entropy increases | B | ✅ |

**Result: 43/45 keys correct; 2 SEV-1 (both in slot 10, both self-flagged in-file, both absent from the prior audit's disposition).** No item has two valid answers; S10-C2 has none.

**Metadata/structure checks that pass:** 45 items = 3×15 ✅ · confidence markers at slots 5/12/15 ✅ · every slot header matches framework §7's slot→dimension table ✅ · no personality/IQ/clinical claims anywhere (C10) ✅ · expected-time calibration remains deferred to pilot (F-05 stance upheld) ✅.

---

## 3. Reconciliation with the 2026-12-07 audit (closes A-03)

| Slot | Prior audit §7 says | Current file | Status |
|---|---|---|---|
| 1 | C1 B, C2 C, C3 B | B, C, B | ✅ match |
| 2 | C1 B (4% dec), C2 B (6 d), C3 B (8:15) | B, B, B — annotations match items | ✅ match |
| 3 | C1 B (40 m), C2 B (P↑), C3 B (injection) | B, B, B — annotations match | ✅ match |
| 4 | C1 A, C2 B, C3 B | A, B, B | ✅ match |
| 5 | C1 B, C2 A (25 %), C3 A | C1 **A (Carnot 25 %)**, C2 **A (Young's modulus)**, C3 **B** | ❌ different revision |
| 6 | C1 B (half speed), C2 D, C3 B | C1 **C (continuity)**, C2 **B (induction)**, C3 **B (conduction)** | ❌ different revision |
| 7 | C1 B (42), C2 **A**, C3 **B** | C1 B (42) ✓, C2 **B (engineers)**, C3 **C (transitivity)** | ❌ C2/C3 differ |
| 8 | C1 B, C2 B, C3 B | B, B, B (keys match; locked Q8 content ≠ S8-C1 — A-01) | ⚠ keys match, content unresolved (A-01) |
| 9 | C1 B, C2 B, C3 **A** | C1 B, C2 B, C3 **B (casting)** | ❌ C3 differs (keys for C1/C2 match; locked Q9 content ≠ S9-C1 — A-01) |
| 10 | C1 **B (15 s)**, C2 **C (₹2,100 CI)**, C3 **B (20 L)** | C1 **C (train)**, C2 **C (P&L)**, C3 **C (20 L)** | ❌ all three differ |
| 11 | C1 B, C2 B (3 m), C3 B (track, per F-03) | C1 **B (track)**, C2 **B (Bernoulli)**, C3 **B (7.7 m/s)** | ❌ content reshuffled (keys match) |
| 12 | C1 B (36), C2 B (100), C3 B (12) | B (36), B (100), B (12) | ✅ match |
| 13 | C1 B (Kelvin), C2 B (5 m/s), C3 B | B, B, B | ✅ match |
| 14 | C1 B, C2 B, C3 B | B, B, B | ✅ match |
| 15 | C1 blocked F-01, C2 B (heat), C3 B (entropy) | C1 **C with μ_s 0.3 fix** ✓, C2 B, C3 B | ✅ match (post-F-01 state) |

**Conclusion (fact):** slots **1–4 and 12–15 are consistent** with the prior audit; slots **5–11 were revised after the audit**. Corroborating evidence *inside* the file: the "Candidate count" coverage line (line 754) claims coverage of **TOM, CI, and Analogy** — none of which exist anywhere in the current file (grep: no "gear", "compound interest", "analogy" items), while the locked set contains TOM and CI items. The coverage line describes the *older* stock. **A-03 is now documented; A-01 remains an owner decision (§7).**

---

## 4. Findings log (protocol §4 record format + evidence + acceptance criteria)

### V2-01 · S10-C1 · **SEV-1** · Wrong answer key
- **What:** Keyed **C (20 s)**; correct answer **B (15 s)**. 72 km/h = 20 m/s; t = 300/20 = 15 s (recomputed). The file's own explanation admits it ("the originally keyed C is wrong… flagged for audit", line 470) — the flag was never dispositioned by the prior audit (which recorded this item as clean under a different revision).
- **Why:** SEV-1 per protocol §3 — cannot ship keyed wrong; C (20 s) is in fact the classic "answered the intermediate m/s value" distractor, so the fix is trivial.
- **Proposed correction:** re-key **Answer: B**; rewrite the explanation (remove the "Wait —" meta-commentary); keep all four options (A 10 s, C 20 s, D 25 s remain plausible).
- **Acceptance criteria:** independent re-solve yields exactly one valid option (B); explanation states 72 km/h = 20 m/s → 15 s without meta-text; QA log records the change (protocol §4).
- **Status:** OPEN · owner: Agent 03 → Agent 04 re-verify.

### V2-02 · S10-C2 · **SEV-1** · No valid option (correct answer absent)
- **What:** 2000 × 0.90 = 1800; 1800 × 1.15 = **₹2,070** (recomputed). Options are 1,980 / 2,000 / 2,100 / 2,200 — **2,070 absent** — yet keyed **C (₹2,100)**. In-file flag at line 485, never dispositioned.
- **Why:** SEV-1 — none correct; a student doing the arithmetic correctly is marked wrong. ₹2,100 is the valuable distractor (adds 15 % of the *original* price: 1800 + 300), so it must survive the fix.
- **Proposed correction:** restructure options to **A) ₹1,980 · B) ₹2,000 · C) ₹2,070 · D) ₹2,100** with **key C** (drops only the weakest distractor, ₹2,200 = "+10 % of original"); or add a fifth option if the format allows. Update explanation + distractor rationale accordingly.
- **Acceptance criteria:** correct arithmetic (₹2,070) present and keyed; ₹2,100 retained as the primary misconception distractor; exactly one valid answer; re-verified by Sentinel.
- **Status:** OPEN · owner: Agent 03 → Agent 04 re-verify.

### V2-03 · Bank-level (pool **and** locked 15) · **SEV-2** · Answer-key position imbalance
- **What (fact, computed):** pool keys — **B 35/45 (77.8 %), A 3/45 (6.7 %), C 7/45 (15.6 %), D 0/45 (0 %)**. Locked 15 — **B 11/15 (73.3 %), A 2, C 2, D 0**. Nine of fifteen slots have all three candidates keyed identically (S2, S3, S8, S9, S11, S12, S13, S14 = B; S10 = C).
- **Why:** position-predictable keys let test-wise learners score far above chance (a "never pick D, mostly pick B" strategy yields ≈78 % on the pool, ≈73 % on the locked set), which (a) inflates accuracy through the F-R1 readiness gate (floor 0.40), (b) contaminates the confidence-calibration signal at slots 5/12/15, and (c) weakens C5 distractor value — the instrument rewards answer-position habits, not the measured dimensions. The prior audit checked "exactly one correct" (C3) but never the distribution; this is a bank-level defect invisible item-by-item.
- **Proposed correction (content-neutral, owner decision):** reorder options so keys are spread — no content change, only position. Target: in the pool, each position 15–35 %; in the locked 15, no position >50 % and each of A–D used at least once. Any locked-set reorder must be applied to `DIAGNOSTIC_FINAL_15_LOCKED.md` **and** `06_UX/prototype.html` in sync (keys are index-mapped), then re-verified by Sentinel.
- **Acceptance criteria:** position histogram recomputed and within targets for pool and locked set; prototype keys still match locked file after reorder; re-solve of reordered items unchanged (keys follow the options).
- **Status:** OPEN · owner: Product Owners (approve reorder) → Agent 03/06 apply → Agent 04 re-verify.

### V2-04 · S2-C2, S2-C3, S3-C1 · **SEV-3** · Distractor-rationale text mislabels the misconception (keys unaffected)
- **What:**
  - **S2-C2:** rationale says "A is the average; C is the sum". Actually A (5) = *difference* (15−10); C (12) ≈ *average* (12.5); D (25) = sum ("D adds days" is correct). A/C descriptions are swapped/misattributed.
  - **S2-C3:** rationale says "A multiplies ratios directly (wrong)" — but direct multiplication (2/3)×(4/5) = 8/15 is the **correct** method and yields option B. A (2:5) actually comes from taking the outer terms (2 and 5).
  - **S3-C1 (carried as A-06):** rationale says option A (10 m) comes from "s = v/a" — v/a = 4 m, not 10 m.
- **Why:** C5/rationale accuracy drives future item review and practice-bank explanations; a rationale that describes the wrong method will mislead whoever reuses it. Keys and options themselves are fine.
- **Proposed correction:** rewrite the three rationale lines to the actual misconception for each option (S2-C2: A = difference, C ≈ average, D = sum; S2-C3: A = outer terms; S3-C1: name the actual mis-step that yields 10 m or replace A with a misconception-derived value and re-check the key set).
- **Acceptance criteria:** each rationale, when executed as a method, produces the option it claims to explain.
- **Status:** OPEN (non-blocking) · owner: Agent 03.

### V2-05 · File-level (line 754) · **SEV-3** · Coverage line describes stock that no longer exists
- **What:** "Covers Mechanical (… **TOM** …), Aptitude (… **TSD, CI**, Mixtures), Reasoning (Series, **Analogy**, Syllogism, Puzzle)" — the current file has **no TOM item, no compound-interest item, no analogy item** (verified by full read + grep). TSD/mixtures/series/syllogism/puzzle are present.
- **Why:** stale metadata; also the strongest internal corroboration of A-01 (the line was written for the pre-revision stock).
- **Proposed correction:** update the coverage line to the actual inventory once A-01's canonical-revision decision is made (or restore the stock the line describes).
- **Acceptance criteria:** every subject/topic claimed in the coverage line maps to ≥1 existing candidate.
- **Status:** OPEN (non-blocking; sequences behind A-01) · owner: Agent 03.

### V2-06 · S10-C3 · **SEV-3** · Difficulty/time label overstates effort
- **What:** remove-and-replace volume item labeled **M · 70 s**; solving effort is a single sequencing step (E · ~25–30 s). Slot 10's other two items are genuinely M/70 s.
- **Why:** C7/C8 — mislabeled difficulty/time distorts the time-ratio thresholds (1.3/1.8 × expected) once time capture exists, and misrepresents the slot's load.
- **Proposed correction:** relabel **E · 30 s** (or replace with a genuinely multi-step mixture item).
- **Acceptance criteria:** label matches recomputed solving effort; expected time within 2× of observed median in pilot.
- **Status:** OPEN (non-blocking) · owner: Agent 03/04 (calibration with pilot per F-05).

### V2-07 · S11-C1 (was cited as S11-C3) · **SEV-3** · Carried wording finding F-03, now under a new ID
- **What:** the frictionless-track item ("depends primarily on…") sits at **S11-C1** today; the prior audit recorded F-03 against **S11-C3**. The wording issue (loose "depends primarily on" inviting track-shape debate) is unchanged and still open; option A ("exact shape of the track only") makes the intended answer clear, so severity stays SEV-3.
- **Proposed correction:** as F-03 — tighten to "its speed at the bottom is given by v = √(2gh), independent of track shape (lossless)", or accept current wording with a note.
- **Status:** OPEN (non-blocking; item not in the locked 15) · owner: Agent 03.

### V2-08 · S11-C1 · **SEV-3** · Non-plausible distractor
- **What:** option D "The colour of the track" — no learner misconception maps to it (C5).
- **Proposed correction:** replace with a plausible misconception (e.g., "the mass of the object and the track length"), keeping key B.
- **Status:** OPEN (non-blocking) · owner: Agent 03.

### V2-09 · S11-C3 · **SEV-3** · Correct option embeds the formula
- **What:** option B reads "√(2gh) ≈ 7.7 m/s" — displaying the relation hands the method to anyone reading the options, reducing the item to recognition + arithmetic.
- **Proposed correction:** state the value only ("≈ 7.7 m/s"); keep the derivation in the explanation.
- **Status:** OPEN (non-blocking; item not in the locked 15) · owner: Agent 03.

### Carried findings (status update)
| ID | SEV | Status after this re-audit |
|---|---|---|
| **A-01** (7/15 locked citations unresolvable) | SEV-2 | **OPEN — owner decision required**; path (a) impossible (§0), path (b) executed by this addendum; coverage-line evidence added (V2-05) |
| **A-02** (S10 wrong keys) | SEV-1 | **OPEN** → re-issued as V2-01/V2-02 with exact corrections |
| **A-03** (audit §7 stale) | SEV-2 | **DOCUMENTED & CLOSED as far as Sentinel can** — reconciliation matrix in §3; re-audit now exists; owners to accept this addendum as the current disposition of record |
| **A-04** (locked Q6 "speed ratio" label) | SEV-3 | OPEN (locked-set copy fix; not in pool) |
| **A-05** (locked Q7 modal "may") | SEV-3 | NOTED/upheld (pool's own S7-C2 is the stronger pattern for v2) |
| **A-06** (S3-C1 rationale) | SEV-3 | OPEN → folded into V2-04 |
| **A-07** (framework D2×1 count) | SEV-3 | OPEN (Agent 02 doc fix) |
| **F-02** (S13-C3 advanced error-analysis, difficulty review) | SEV-2→resolved-by-selection | Still **OPEN for pool use**: labeled M; recommend H before any practice-bank reuse |
| **F-05** (expected-time calibration) | SEV-3 | Deferred to pilot — stance upheld |

---

## 5. Disposition summary (current stock, this addendum)

- **SEV-1:** **2** — S10-C1 (wrong key), S10-C2 (no valid option). Both in slot 10; both self-flagged in-file; both **outside the locked 15** (locked Q10 is the CI item, absent from this file — A-01).
- **SEV-2:** **1 (bank-level)** — key-position imbalance, pool *and* locked set (V2-03); plus carried A-01 (provenance) pending owner decision.
- **SEV-3:** **6 new** (V2-04…V2-09) + carried A-04, A-05, A-07, F-02-pool, F-05.
- **Clear:** **43/45 keys independently verified correct**; no item with two correct answers; no C10 overclaims; slot/dimension/confidence structure intact.
- **Not superseded:** the 2026-12-07 audit's records for slots 1–4 and 12–15 (re-confirmed here).

---

## 6. What this addendum does **not** do

- Does not edit `DIAGNOSTIC_CANDIDATES_V1.md`, the locked 15, the prototype, or any other agent's file (protocol §4).
- Does not decide A-01 (Product Owners).
- Does not re-verify the locked 15 — that remains `AGENT_04_MVP_QA_V1.md` §2.1 (15/15 PASS), unaffected by anything here: **the shipping diagnostic's answers are all correct.**

---

## 7. BLOCKERS · NON-BLOCKING · DEPENDENCIES · NEXT ACTION

### Blockers
1. **V2-01 + V2-02 (SEV-1):** both slot-10 keys must be fixed by Agent 03 before the candidates file may be called verified stock or seeded anywhere. (Locked 15 unaffected.)
2. **A-01 (owner decision):** canonical-revision ruling still outstanding; history cannot supply the old draft (§0), so the realistic ruling is *"current file is canonical, corrections applied as per this addendum"* — Product Owners must record it in `DECISIONS.md`.
3. **V2-03 (SEV-2):** key-position rebalance needs owner approval before MVP ship (content-neutral reorder of locked set + prototype kept in sync).

### Non-blocking findings
V2-04, V2-05, V2-06, V2-07, V2-08, V2-09 · carried A-04, A-05, A-07, F-02 (pool), F-05 calibration deferral.

### Dependencies
- **Agent 03:** apply V2-01, V2-02 (mandatory), then V2-04…V2-09 as capacity allows — via QA log, not silently.
- **Product Owners:** A-01 ruling in DECISIONS.md; approve/reject V2-03 reorder.
- **Agent 06/07:** if V2-03 approved, reorder options in locked file + prototype together (index-mapped keys).
- **Agent 10:** track V2-01…V2-09 alongside F-R* in the task board.
- **Agent 02:** A-07 (separate, unchanged).

### Next action
1. **Product Owners record the A-01 ruling** (current stock canonical + corrections from this addendum) — one line in `DECISIONS.md`.
2. **Agent 03 applies V2-01/V2-02** (exact corrections specified above).
3. **Agent 04 re-verifies slot 10** (5-minute targeted pass) and closes A-02/V2-01/V2-02 in a short confirmation note.
4. In parallel: owners rule on V2-03 (reorder) — then Agent 04 re-runs the position histogram + full locked-set re-solve as the final pre-build QA gate for Phase 10.

*Sentinel does not lock decisions. This addendum is evidence for integration.*
