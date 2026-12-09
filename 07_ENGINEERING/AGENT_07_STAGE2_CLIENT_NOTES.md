# AGENT 07 — STAGE 2b: API-Backed Client + Wiring Notes

**Agent:** 07 — Blueprint (Technical Architect)
**Branch:** `arena/631aa889-prepforge`
**Date:** 2026-12-08
**Status:** Implemented, 92/92 tests passing, running locally. **Requires Agent 06 (UX) sign-off on four additive UI decisions (§4).**
**Follows:** `07_ENGINEERING/AGENT_07_STAGE2_PROGRESS.md` §7 "Next action".

---

## 1. Why this exists

Stage 2 proved the API with tests, but the only learner-facing surface was still the prototype, which scores **in the browser** — the exact thing the architecture forbids (DEC-004: the application computes objective metrics server-side; the client renders them). This delivery wires the 3-screen flow to the real endpoints so the hidden-readiness rule, the forward-only rule, and the confidence gate are proven **through the actual page**, not only through unit assertions.

**The UX contract was not edited.** `06_UX/prototype.html` is byte-for-byte unchanged and still served at `/prototype` for reference. The new client is a separate implementation in `src/web/`, so Agent 06 retains ownership of the contract and can accept or reject the four additions below without a merge conflict.

---

## 2. What changed relative to the prototype

| Concern | Prototype (`/prototype`) | New client (`/`) |
|---|---|---|
| Question source | Locked 15 embedded in the page, including `a: 1` answer indices | Fetched from `POST /api/diagnostic/start`; **no answer key in the browser** |
| Correctness | Computed client-side (`sel === Q[i].a`) | Never sent; the server stores `is_correct` and withholds all feedback |
| Scoring | `finish()` aggregates topics, calibration, readiness, gaps in JS | `POST /api/diagnostic/complete` returns a server-built profile; the page only renders |
| Readiness | Computed client-side, hidden by comment | Not computed in the browser at all; the API never sends it |
| Progress | `i / 15` | `answered_count` from the server response |
| Answers | Batched locally, lost on refresh | Persisted per answer; tab close and return resumes at the next slot |
| Failures | None handled | Inline message + Retry; no silent data loss |

**Unchanged, deliberately:** three screens; forward-only (no back control); no running score; no per-question correctness; informational timer only; confidence gate appears only on slots 5/12/15; result shows strengths, development areas, calibration note, recommended practice; no numeric score ring.

---

## 3. How the flow behaves

1. **Landing** → `POST /api/diagnostic/start` (sets the `pf_anon` cookie) → slot 1.
2. **Question** → options render from the server; "Next" stays disabled until an option is chosen, and until a confidence value is chosen on slots 5/12/15. Timer starts at render and is display-only.
3. **Submit** → `time_ms` = elapsed since render, clamped to 1 ms…30 min; button disabled while in flight (no double-submit).
4. **Slot 15 accepted** → automatically `POST /api/diagnostic/complete` → profile.
5. **Result** → strengths / development areas / still developing / calibration note / recommended practice / progression. The disclaimer comes from the server.
6. **Retake** → new session (new token). The previous session is not overwritten; it simply becomes unreachable from this browser, which is an accepted consequence of cookie-only identity (see `AGENT_07_STAGE2_PROGRESS.md` §4).

**Recovery paths (all tested):**
- Network failure on submit → answer is *not* stored, message says so, Retry re-submits.
- `409 already_answered` / `422 out_of_order` / `409 session_closed` → the page re-syncs from `GET /api/diagnostic/session` instead of guessing.
- Expired or missing session → back to landing with an honest message.

---

## 4. Additions that need Agent 06's decision

These are additive and reversible; each exists to close a red-team finding or a real failure mode, not to change the contract.

| # | Addition | Rationale | Revert cost |
|---|---|---|---|
| A-1 | **Resume affordance** on the landing screen ("Resume — question 8 of 15") when an in-progress session exists | F-R9: closing the tab mid-diagnostic previously threw away 7 answers. The button only appears when a session exists; a fresh start is still one click. | Delete one block in `checkExisting()` |
| A-2 | **"Still developing" section** on the result screen, for topics in the 0.50–0.67 band (F-R5) | The prototype showed such topics in neither strengths nor gaps, so a learner at 1/2 saw nothing at all about that topic. | Hide `#developingWrap` |
| A-3 | **Loading state and inline error + Retry** | The prototype assumed an instant, local computation. Network calls can fail; silent failure would lose an answer. | Cosmetic only |
| A-4 | **Server disclaimer text replaces the prototype's fixed experimental banner** | One source of truth for claim language; the server already owns the "provisional" wording. | Hardcode the prototype banner |

Everything else — copy, layout, colours, ordering, gating — follows the prototype.

---

## 5. What the client is forbidden to do (and how it is enforced)

| Rule | Enforcement |
|---|---|
| No answer key in the browser | `C-05`: scans shipped HTML/JS for every question stem, `is_correct`, `correctPosition`, and the `a:` answer array |
| No client-side scoring | `C-05`: scans for aggregation calls (`byTopic`, `strengths.push`, `gaps.push`, accuracy math); the client only maps API fields to cards |
| No readiness handling | `C-05`: the string `readiness` cannot appear in executable client code (comments stripped before scanning) |
| Only documented endpoints | `C-05`: every `/api/...` literal in the client must be one of the four diagnostic routes |
| Forward-only | `C-05`: no back control exists; `C-02`/`D-01` assert gating |
| Real end-to-end behaviour | `D-01`: a stub DOM drives the shipped `mountApp` against the **real HTTP server** — start, 15 answers, confidence gates, completion, render |

`D-01` is a harness, not a browser: it proves wiring and gating, **not** visual fidelity, accessibility, or cross-browser behaviour. Those remain Agent 06's review.

---

## 6. Files

```
src/web/app.html            new client (3 screens + loading), no embedded questions
src/web/app.js              view-model helpers + DOM wiring; no scoring
tests/client.test.js        22 assertions: helpers, result mapping, asset scanning, static routes
tests/client.dom.test.js    stub-DOM flow: start → 15 slots (with gates) → result
src/server.js               + allowlisted static routes: / , /app.js , /prototype
```

Run: `npm test` (92 assertions) · `npm start` → `http://localhost:3000` (app) and `/prototype` (reference).

---

## 7. Risks and open items

| Risk | Severity | Note |
|---|---|---|
| No real-browser verification | Medium | No browser automation in this environment. The stub-DOM harness covers logic; a human pass on mobile Safari/Chrome is still required before pilot. |
| Accessibility not audited | Medium | Focus order, screen-reader labels, and the timer's `aria-live` behaviour need Agent 06/UX review. |
| Timer measures render→submit, not reading time | Low | Includes any tab-switch time; server flags implausible values but does not correct them. |
| Cookie-only identity | Low-Medium | Retake on a new device loses the old profile; account claim remains reserved. |
| Rate limits still in-memory | Medium | Unchanged from Stage 2 (§4 of the progress report). |

---

## 8. Next action

**Ask Agent 06 to accept or reject A-1…A-4**, then run one human browser pass (desktop + one mobile viewport) against `npm start`.

Once that lands, the remaining backend work is unchanged and still owner-gated: provision PostgreSQL (D-01), run `db/migrations/0001–0004`, and implement `src/db/postgres-store.js`.
