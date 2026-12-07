# DECISIONS
*Decision ledger (blueprint §42). LOCKED = accepted; PENDING = owner sign-off needed.*

## LOCKED
- **DEC-001** MVP diagnostic length ≈ 15 questions. Reason: diagnostic richness with low friction.
- **DEC-002** Working tagline: **Practice Made Personal**.
- **DEC-003** One GitHub account · one private repo · ten agents (not ten accounts).
- **DEC-004** Application computes objective metrics; AI interprets; AI does **not** invent scores.
- **DEC-005** Initial audience: Indian engineering students; initial branch: **Mechanical**.
- **DEC-006** Final 15 questions LOCKED via `03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md` (Sentinel F-01 fixed; S13-C3 excluded).
- **DEC-007** Confidence collected on slots 5, 12, 15 only.
- **DEC-008** Product differentiation wedge locked (Agent 01): diagnostic-first, personalized practice loop, mechanical-first niche, honest "probable"-only claims, serious ad-light UX. Reject "IndiaBIX clone" framing.

## PENDING (owner sign-off)
- **DEC-PENDING-1** Fix Redline **F-R1**: gate the readiness number (acc floor + min items) or hide it in MVP. *RESOLVED — gated in 05 §2.5, 07 §7, 06/prototype.html. Remaining: decide display (DEC-PENDING-2).*
- **DEC-PENDING-2** Engine thresholds & readiness display — **RESOLVED (owner decision).** (1) **Readiness number is HIDDEN in MVP** — the result screen shows only strengths / gaps / calibration note / recommended practice (no numeric ring). (2) **Threshold constants are LOCKED as final**: time ratios 1.3/1.8, calAdj ±0.08/±0.03, gap cutoffs (D1<0.5, D1≥0.6 & D3<0.5, speedGap≥2, consistency drop >0.4), evidence floor 0.40 / 12 items. *Risk note: this overrides the blueprint's "calibrate post-pilot" guidance (§55, §57) without pilot data; values are reproducible but unvalidated. Revisit if Phase 11–13 shows misclassification.*
- **DEC-PENDING-3** Timing of CSE/IT branch expansion.
- **DEC-PENDING-4** Confirm free-first → ads (Phase 15) → premium/sponsorship sequence.

## Rejected / parked
- Building the whole website before the diagnostic intelligence. (Rejected per §60.)
- Pseudo-psychological scoring / personality claims. (Rejected per §6, §25.)
