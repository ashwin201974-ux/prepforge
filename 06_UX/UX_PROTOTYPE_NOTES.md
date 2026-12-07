# 06 — UX PROTOTYPE NOTES
**Agent 06 · Canvas · UX Lab**
*Companion to the interactive artifact `prototype.html`. Designed against the locked 15 (`03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md`) and the framework (`02_ASSESSMENT/...`).*
*Status: v1 prototype for review.*

---

## 1. Design intent
The diagnostic must feel like **an engaging challenge**, not a school exam (blueprint §33, §7). The moment it reads as "test," learners game it or disengage. So:

- **No running score.** The learner never sees "8/15" mid-flow. Progress is shown as position ("Question 3 of 15"), not performance.
- **Framing is diagnostic, not evaluative.** Screen 1 says *"Let's understand where you stand,"* not *"Choose a topic and start a quiz."*
- **Variety is visible, labels are hidden.** Question styles change (concept → numeric → scenario → confidence → error-analysis), but we never show "This measures application." That keeps the instrument unpredictable (framework §7).

## 2. Three screens

### Screen 1 — Landing / Assessment introduction
- **Brand:** PrepForge · *Practice Made Personal*.
- **Headline:** "Let's understand where you stand."
- **Sub-copy:** explains it's a Learning Diagnostic that figures out what to practise, then gives that practice.
- **Expectation chips:** 15 challenges · ~8–15 min · no right/wrong pressure.
- **CTA:** `Discover My Learning Profile →`
- **Purpose:** set expectation of low friction + personalization before any question appears (builds the "challenge" frame).

### Screen 2 — Diagnostic question
- **Persistent header:** brand + slim progress bar + "Question N of 15".
- **Question style label** (e.g. "Real-world scenario") — genre only, never the measured dimension.
- **Options:** full-width tappable cards (A–D), single select, large hit area for mobile.
- **Confidence gate:** on slots 5, 12, 15 only, the confidence row (Very / Somewhat / Unsure) appears *after* an answer is chosen and must be selected before "Next" enables. This avoids the tedium of asking every question (framework §8/§5).
- **Meta line:** topic + live timer. Timer is informational (records time for the engine); it is **not** shown as a countdown or alarm — no exam anxiety.
- **Forward only:** no "back" in v1 (keeps it a clean diagnostic pass; revisiting can distort time/confidence signals). Open decision (§6).

### Screen 3 — Personalized result
- **Header:** "Your Learning Profile" + *experimental* disclaimer.
- **Snapshot ring:** "Placement Readiness" number, explicitly labelled **experimental** and sourced from one short diagnostic (echoes blueprint §14's provisional 68/100 concept; never presented as precise).
- **Strengths:** topics with ≥67% accuracy, worded as *probable* strengths needing more evidence (framework §12).
- **Development areas:** topics <50% accuracy, framed as priorities, not failures.
- **Calibration note:** derived live from the 3 confidence answers (overconfidence / underconfidence phrasing).
- **Recommended practice:** generated from the weakest topics — the literal instantiation of *Practice Made Personal* (blueprint §16).
- **CTA:** `Start My Practice →` then `Retake diagnostic`.

## 3. Visual direction (blueprint §26)
- **Dark, focused, serious.** Deep navy background, single indigo→violet brand gradient. Communicates "serious practice," not a children's app.
- **No clutter / no flashing / no heavy gradients / no cartoons.** One primary action per screen.
- **Type:** system font stack (no external fonts — works offline/in-iframe). Generous spacing, 16–19px question text, high contrast.
- **Motion:** only a subtle progress-bar transition. Nothing decorative.

## 4. The interactive artifact — `prototype.html`
A **single self-contained HTML file** (inline CSS + vanilla JS, zero external requests) implementing all three screens wired to the **actual locked 15**:

- Clicking through produces a **real, computed result** from the user's own answers (per-topic accuracy, overall accuracy, confidence calibration, experimental readiness).
- Confidence gating, live timer, progress bar, and result generation all function.
- "Start My Practice" currently shows a placeholder (the practice engine is a later phase); "Retake" resets state.
- Fully responsive (mobile-first `max-width` card; tap targets ≥44px).

**To view:** open `06_UX/prototype.html` in a browser (the workspace viewer renders it in a sandboxed iframe; all styling is inline so it displays fully).

## 5. Accessibility & mobile
- Semantic buttons, visible focus/selection states, AA-contrast text.
- Tap targets sized for thumbs; no hover-only interactions (confidence appears on tap).
- `viewport` meta set; layout reflows to single column on narrow screens.

## 6. Open UX decisions (owner call)
1. **Back navigation:** v1 is forward-only to protect time/confidence signal integrity. Allow "review" only after completion?
2. **Readiness display:** **RESOLVED (DEC-PENDING-2)** — the number is **hidden in MVP**. The result screen shows only strengths / gaps / calibration note / recommended practice (no numeric ring). Revisit adding a qualitative band or number in a later phase after pilot data (Phase 11–13).
3. **Confidence phrasing:** "Unsure" vs "Not sure" A/B test for Indian-English fluency.
4. **Result depth:** how much to show pre-practice vs gate behind sign-up (growth/monetization tension — Agent 09).

## 7. Hand-off
- → **Agent 07 (Blueprint):** the result screen's data contract = the objective metrics the engine (`05_INTELLIGENCE/...`) emits; the prototype's live computation is a stand-in for the real scoring pipeline.
- → **Agent 08 (Redline):** red-team the flow — random guessers, speed-clickers, confidence-spam, abandonment, and the "all-correct" vs "all-wrong" result extremes.
- → **Product Owners:** validate the "challenge not exam" feel with 3–5 real students before engineering.
