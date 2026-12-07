# AGENT PROTOCOL
*How every PrepForge agent operates (blueprint §43, §44, §52).*

## Start of every serious session
1. Sync repository (pull latest).
2. Read `PROJECT_CONSTITUTION.md`.
3. Read `CURRENT_STATE.md`.
4. Read `DECISIONS.md`.
5. Read `TASK_BOARD.md`.
6. Read role instructions (this folder's role prompt).
7. Read relevant skill (`skills/<n>-...`).
8. Read relevant existing outputs.
9. Confirm current task.
10. Begin work.

## End of every session
1. State what was completed.
2. Key findings.
3. Decisions recommended.
4. Conflicts / risks.
5. Files produced.
6. Dependencies.
7. Next action.

## Context strategy (load only what you need)
- **Agent 03 (Forge):** constitution, state, decisions, assessment, questions.
- **Agent 05 (Cortex):** constitution, state, assessment, questions, verification, intelligence.
- **Agent 07 (Blueprint):** assessment, questions(locked), intelligence, UX contract.
- **Agent 09 (Signal):** constitution, state, product, growth.
- **Agent 10 (Control Tower):** governance, repository metrics, all agent reports.

## Output discipline
- Every serious deliverable lands as a Markdown file in its `NN_*` folder.
- Never silently fix another agent's work; report via protocol (Agent 04) or findings (Agent 08).
- Cite evidence; distinguish fact / inference / hypothesis.
