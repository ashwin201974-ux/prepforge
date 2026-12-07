# PrepForge

Personalized learning & practice platform for Indian engineering students.
MVP centerpiece: a **15-question Learning Diagnostic → Personal Learning Profile → Personalized Practice** loop.

> Tagline: **Practice Made Personal**

## Repository purpose
This is the shared external memory for the 10-agent PrepForge team (blueprint §38–50).
One private GitHub repo, ten specialized agents. Each agent reads the repo; it is the source of truth.

## Structure
```
PROJECT_CONSTITUTION.md   product/MVP/principles/AI boundaries
AGENT_PROTOCOL.md         how every agent operates
AGENT_REGISTRY.md         the 10 agents + ownership
CURRENT_STATE.md          live snapshot
DECISIONS.md              decision ledger (LOCKED + PENDING)
TASK_BOARD.md             agent deliverables + status

01_PRODUCT/   02_ASSESSMENT/   03_QUESTIONS/   04_VERIFICATION/
05_INTELLIGENCE/   06_UX/   07_ENGINEERING/   08_REDTEAM/
09_GROWTH/   10_CONTROL_TOWER/

.github/workflows/repo-pulse.yml   automatic repo monitoring (blueprint §46)
.ops/                                      pulse outputs
```

## Agent deliverables (completed v1)
| Agent | File |
|-------|------|
| 01 North Star | `01_PRODUCT/COMPETITIVE_AND_PRODUCT_ANALYSIS.md` |
| 02 Lens | `02_ASSESSMENT/LEARNING_DIAGNOSTIC_FRAMEWORK.md` |
| 03 Forge | `03_QUESTIONS/DIAGNOSTIC_CANDIDATES_V1.md` (+ `DIAGNOSTIC_FINAL_15_LOCKED.md`) |
| 04 Sentinel | `04_VERIFICATION/QUESTION_QA_PROTOCOL.md` |
| 05 Cortex | `05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md` |
| 06 Canvas | `06_UX/UX_PROTOTYPE_NOTES.md`, `06_UX/prototype.html` |
| 07 Blueprint | `07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md` |
| 08 Redline | `08_REDTEAM/SYNTHETIC_LEARNERS_V1.md` |
| 09 Signal | `09_GROWTH/GROWTH_STRATEGY_V1.md` |
| 10 Control Tower | `10_CONTROL_TOWER/CONTROL_TOWER_REPORT.md` |

## Status
Diagnostic intelligence complete (Agents 02–09). DEC-PENDING-1 (F-R1 readiness gate) and
DEC-PENDING-2 (readiness hidden in MVP; thresholds locked) RESOLVED. **Phase 10 MVP build unblocked.**

## Uploading to GitHub
This repo was prepared locally. To publish to the one private PrepForge repo:
```bash
git remote add origin <your-private-repo-url>
git push -u origin main
```
(Requires the GitHub app to be connected in Arena, or a token/SSH remote.)
