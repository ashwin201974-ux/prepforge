# 09 — GROWTH, SEO & MONETIZATION STRATEGY V1
**Agent 09 · Signal · Growth Lab**
*Target audience: Indian engineering students (blueprint §36). Initial branch: Mechanical (blueprint §3).*
*Research-backed. Built on `07_ENGINEERING` (Next.js/SSG for SEO) and the diagnostic intelligence (02–05).*
*Status: v1 strategy for Product Owners. Not yet executed.*

---

## 1. Competitive landscape (what the research shows)

| Player | Strength | Weakness (our opening) |
|--------|----------|------------------------|
| **IndiaBIX** | ~2.2M visits/mo; massive free aptitude bank [2](https://www.top5india.com/education-sites/reviews/indiabix/) | Ad-heavy, not updated in years, no personalization, no "next step," no difficulty tiers [2](https://www.top5india.com/education-sites/reviews/indiabix/) |
| **Lofoya** | Difficulty bands (Easy/Mod/Difficult), peer comments [1](https://faceprep.in/article/best-sites-to-prepare-for-placements-comparison-between-indiabix-face-pre-p-lofoya-and-geeks-for-geeks/) | Small bank, no mocks |
| **PrepInsta / PlacementPreparation.io** | Company-pattern mocks (TCS/Infosys/Wipro) | Paid-gated; not diagnostic |
| **GeeksforGeeks** | DSA + interview archive | Almost no aptitude/verbal; CS-only |
| **FACE Prep, Testbook, Sanfoundry, Examveda, placd, Unstop** | Niche: company/coding/branch | None do personalized diagnosis + practice loop |

**The gap we fit:** every incumbent is a *question bank* or a *mock test*. None tells a student *what to practise next*, and **core/mechanical students are underserved** — the category is CS/IT-dominated even though aptitude is the #1 elimination round for mechanicals [2](https://papersadda.com/article/placement-preparation-mechanical-students-2026/). This aligns exactly with the blueprint's differentiation (§25): *not* "IndiaBIX with a prettier UI," but an **intelligent assessment + practice loop**.

## 2. Differentiation wedges (from North Star, blueprint §28)
1. **Diagnostic-first, not topic-first.** "Discover My Learning Profile" vs "pick a topic."
2. **Personalized practice (Practice Made Personal).** Engine-generated daily sets from *your* gaps (blueprint §16).
3. **Mechanical-first niche.** Underserved, defensible, and the blueprint's deliberate starting branch (§3).
4. **Serious, ad-light UX.** Direct contrast to IndiaBIX's mobile-ad clutter (§26).
5. **Honest claims.** We say "probable gap," never pseudo-psychological scoring (framework §6). Trust is a moat.

## 3. Persona (MVP)
- **Primary:** Final-year mechanical (and adjacent core) engineering student at a Tier-2/3 Indian college, preparing for campus placements / core roles, 8–16 weeks out.
- **Pain:** "I don't know what I'm weak at; I keep solving random questions." Aptitude cuts them before the technical round [2](https://papersadda.com/article/placement-preparation-mechanical-students-2026/)[5](https://talenlio.ai/blogs/campus-placement-tips-india).
- **Behaviour:** mobile-first, heavy on WhatsApp/Telegram/YouTube Shorts, trusts peers and college seniors over ads.

## 4. SEO strategy (the long-term acquisition engine, blueprint §24, §57 Phase 14)

### 4.1 Why SEO fits our architecture
Next.js App Router (chosen in `07_ENGINEERING`) gives SSG + per-route metadata + `sitemap.xml` + JSON-LD. We build a **content engine** of crawlable, genuinely useful pages — the opposite of ad-spam.

### 4.2 Page types (each a topical entry point)
| Page type | Example URL slug | Search intent |
|-----------|------------------|---------------|
| Topic explainer + solved Qs | `/learn/thermodynamics/carnot-cycle` | "carnot cycle explained" |
| Aptitude drill page | `/aptitude/time-and-work/questions` | "time and work questions" |
| Mechanical subject hub | `/mechanical/thermodynamics` | "thermodynamics for mechanical placements" |
| Company-style practice | `/company/tcs-nqt/aptitude` | "tcs nqt aptitude pattern" (use "company-style", never fake claims — blueprint §22) |
| Diagnostic landing | `/diagnostic` | "know my weak areas placement" |
| Comparison/article | `/blog/best-mechanical-placement-prep-2026` | informational |

### 4.3 Keyword themes (high intent, lower competition via niche)
- **Mechanical-specific** (underserved gold): *"thermodynamics aptitude questions mechanical"*, *"strength of materials placement questions"*, *"fluid mechanics MCQ for core companies"* — competitors barely cover these [2](https://papersadda.com/article/placement-preparation-mechanical-students-2026/).
- **Aptitude fundamentals:** *"time and work questions"*, *"syllogism questions with explanation"*, *"percentage problems placement"* (high volume, we win on UX + explanations).
- **Diagnostic intent:** *"test my aptitude weak areas"*, *"free learning profile placement"* (own the new category).
- **Long-tail how-to:** *"how to improve time and work speed"* → links to our timed practice.

### 4.4 Content principles (anti-spam, blueprint §25)
- Every page must teach something real; no spun text, no cloaking.
- Use the **question metadata schema** (`05`/`07`) so each solved page is accurate and internally linked to practice.
- Add `FAQ`/`HowTo` JSON-LD; capture featured snippets on definition queries.

## 5. First 1,000 users (zero-budget)
1. **College placement-cell partnerships.** Offer the free diagnostic as a "readiness check" for their students; placement officers share it (institutional wedge, blueprint §23).
2. **Campus ambassadors (10–15 colleges).** A student per college posts the diagnostic in their batch WhatsApp/Telegram; leaderboard of "most improved" (lightweight, not gamified-to-distraction per §26).
3. **Quora + Reddit (r/IndianEnggStudents, r/Btechtards).** Answer "how to prepare for TCS NQT / mechanical placements" with genuine value; soft-link the diagnostic. No spam.
4. **YouTube Shorts / Instagram Reels.** 30–60s "spot the misconception" clips drawn from our error-analysis items (slot 13 style) → link in bio.
5. **Shareable diagnostic result.** After the profile, "Share my Learning Profile" card (anonymous snapshot) seeds peer curiosity.
6. **Seniors → juniors.** A "prepare your junior" referral in the result page.

## 6. Retention & referral loops (our product IS the loop)
- **The practice loop (blueprint §15–16) is the retention engine:** Diagnostic → Profile → Today's Practice → reassessment → measured growth. Return visits are the metric, not sessions.
- **Referral mechanic:** "Invite a study partner — compare learning profiles" (peer accountability, very Indian-campus).
- **Streak / consistency nudge:** gentle, not cartoonish (§26). "3-day streak: your Probability gap is shrinking."
- **Measured-improvement moment:** when reassessment shows a gap closed, celebrate with data ("Your SOM application went 40%→72%"). This is inherently shareable.

## 7. Analytics (measure the loop, not vanity)
- **Plausible** (privacy-friendly, no cookie wall — fits serious brand).
- **Core events:** diagnostic_start → diagnostic_complete (target ≥60% completion), profile_viewed, practice_started, return_within_7d, gap_closed (the holy metric).
- **Guardrail:** watch the Redline F-R1 issue (08) — don't optimise for "readiness number" clicks; optimise for *return + gap closure*.

## 8. Monetization (free-first, blueprint §23)
| Layer | When | Form |
|-------|------|------|
| **Free** | MVP + always | Diagnostic + useful practice + SEO content |
| **Ads** | Phase 15, after traffic | Single AdSense slot, low-density (anti-IndiaBIX) |
| **Premium** | traffic validates | Ad-free, advanced analytics, unlimited custom tests (blueprint §17), deeper history, AI-assisted practice |
| **Sponsorship** | later | "Company Placement Challenge" / sponsored assessments (blueprint §23) |
| **Institutional** | later | College placement-cell plans (blueprint §23) |

**Rule:** ads/premium are a *later layer*, never the purpose (blueprint §24). The growth loop must work on free value first.

## 9. What NOT to do (blueprint §25 guardrails)
- No pseudo-psychological claims in marketing ("we analyze your mind").
- No AI-wrapper vibe; the intelligence is the assessment+loop, not "ask AI."
- No scraped/spun SEO content; it breaks trust and rankings.
- No feature-bloat MVP (§56): no social network, certificates, mobile app yet.

## 10. 90-day plan (post-MVP build, Phase 12+)
- **Days 1–30:** Ship MVP; seed 10 campus ambassadors; place diagnostic in 5 placement cells; launch Quora/Reddit answer sprint.
- **Days 31–60:** Publish 30 foundational SEO pages (mechanical subjects + top aptitude topics); start Shorts series; instrument Plausible.
- **Days 61–90:** First reassessment cohort; measure gap-closure; introduce lightweight referral; evaluate AdSense threshold.

## 11. Hand-off
- → **Agent 01 (North Star):** validate wedge priority (mechanical-first + diagnostic) vs spreading to CSE.
- → **Agent 07 (Blueprint):** confirm SSG/SEO architecture can ship the page types in §4.2.
- → **Agent 10 (Control Tower):** track 1,000-user plan + SEO page count as program metrics.
- → **Product Owners:** approve the free-first monetization sequence before any ad code lands.

*Sources: IndiaBIX review [2](https://www.top5india.com/education-sites/reviews/indiabix/); IndiaBIX vs Lofoya vs GfG [1](https://faceprep.in/article/best-sites-to-prepare-for-placements-comparison-between-indiabix-face-pre-p-lofoya-and-geeks-for-geeks/); mechanical placement prep [2](https://papersadda.com/article/placement-preparation-mechanical-students-2026/); campus placement funnel [5](https://talenlio.ai/blogs/campus-placement-tips-india); company-mock landscape [4](https://www.placementpreparation.io/blog/websites-to-practice-mock-tests/).*
