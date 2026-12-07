# 07 — MVP TECHNICAL ARCHITECTURE
**Agent 07 · Blueprint · Technical Architect**
Builds on 02 framework, 03b locked 15, 04 verification, 05 learner engine, 06 UX.
Principle: simple enough for a solo founder, structured enough to scale.
Status: working recommendation — NOT a final technology lock.

---

## 1. Goals & constraints

| Goal | Implication |
|------|-------------|
| MVP centerpiece = 15-question Learning Diagnostic → profile → practice | Build assessment + scoring + AI interpretation first |
| Solo founder | Managed services, minimal ops, one deploy target |
| Scale cleanly | Separate deterministic objective metrics from AI interpretation |
| Free first | Auth optional for diagnostic; accounts unlock history/practice |
| SEO later | Next.js SSR/SSG supports future content engine |

## 2. Recommended stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js App Router + TypeScript | One UI/API codebase; SEO later |
| Styling | Tailwind CSS | Fast, consistent, serious/minimal UX |
| Database | PostgreSQL via Supabase | Good relational fit; managed |
| Auth | Supabase Auth | Email/OAuth + RLS |
| Hosting | Vercel | Simple Next.js deployment |
| AI interpretation | Claude / OpenAI API | Structured evidence → profile |
| Analytics | Plausible or PostHog | Privacy-friendly |
| Future | Stripe, AdSense | Later layers only |

## 3. System architecture

Browser (Next.js App Router)
→ Landing / Diagnostic / Profile
→ Next.js API route handlers
→ deterministic scoring
→ evidence bundle
→ AI interpretation
→ learner profile
→ personalized practice

Critical boundary: scoring computes objective metrics. AI interprets them and must not invent numbers.

## 4. Repository / application structure

prepforge/
- agent knowledge folders 01_PRODUCT … 10_CONTROL_TOWER
- supabase/schema.sql
- supabase/seed_questions.sql
- src/app/page.tsx
- src/app/diagnostic/page.tsx
- src/app/profile/[session]/page.tsx
- src/app/practice/page.tsx (future)
- src/lib/db.ts
- src/lib/scoring.ts
- src/lib/evidence.ts
- src/lib/ai.ts
- src/lib/types.ts
- src/components/
- .github/workflows/repo-pulse.yml

## 5. Data model

Canonical tables:

questions:
- id
- slot
- style
- subject
- topic
- subtopic
- difficulty
- expected_time_sec
- concept_tested
- primary_signal
- secondary_signal
- common_misconception
- source
- verification_status
- is_locked
- explanation
- created_at

question_options:
- id
- question_id
- position
- option_text
- is_correct

diagnostic_sessions:
- id
- user_id
- status
- set_version
- started_at
- completed_at

responses:
- id
- session_id
- question_id
- selected_option_id
- selected_position
- is_correct
- confidence
- time_ms
- created_at

learner_profiles:
- id
- user_id
- session_id
- snapshot_json
- readiness
- strengths
- probable_gaps
- calibration_note
- recommended_practice
- model_version
- generated_at

Practice tables are future scope, not MVP.

## 6. Canonical question type

DiagnosticSignal = D1 through D9.

Question:
- id
- slot
- style
- subject
- topic
- subtopic
- difficulty E/M/H
- expectedTimeSec
- conceptTested
- primarySignal
- secondarySignal
- commonMisconception
- source
- verificationStatus
- isLocked
- explanation
- options

## 7. Deterministic scoring pipeline

The scoring implementation follows Agent 05.

Metrics include:
- topic accuracy
- dimension accuracy
- confidence calibration
- response-time ratios
- speed-gap count
- careful-hard count
- easy/hard performance
- probable gap rules

Time thresholds:
- ratio <= 1.3 and correct → EFFICIENT
- 1.3 < ratio <= 1.8 and correct → NORMAL
- ratio > 1.8 on moderate/easy correct item → SPEED_GAP
- ratio > 1.8 on hard correct item → CAREFUL_HARD
- ratio > 1.8 and wrong → SLOW_WRONG

Confidence:
- wrong + confident → overconfidence signal
- correct + low confidence → underconfidence signal
- MVP confidence collected on slots 5, 12 and 15

Gap rules:
- D1 below 0.5 → probable knowledge gap
- D1 >= 0.6 and D3 below 0.5 → probable application gap
- speed-gap count >= 2 → probable speed gap
- hard/unfamiliar performance drop > 0.4 vs easy → probable consistency gap

Readiness is gated:
- fewer than 12 answered OR accuracy below 0.40 → no readiness number
- calibration only modulates earned accuracy
- MVP does not display the readiness number

## 8. AI interpretation

AI receives structured evidence:
- topic accuracy
- dimension evidence
- difficulty performance
- time evidence
- calibration flag
- probable gaps

AI must:
- use probable/suggests for one-diagnostic conclusions
- cite the evidence behind every gap
- never claim personality/IQ/clinical traits
- never invent numeric scores
- produce recommendations that follow from the evidence

Output is stored in learner_profiles.

## 9. API

POST /api/diagnostic/start
POST /api/diagnostic/respond
POST /api/diagnostic/complete
GET /api/profile/[session]
POST /api/practice/start (future)

Anonymous users can complete the diagnostic; user_id remains nullable until signup.

## 10. Auth and data safety

- Diagnostic works without login.
- Supabase RLS limits user access to their own records.
- MVP collects no sensitive PII.
- Confidence/time are behavioral assessment data and still require normal access controls.

## 11. SEO

Next.js App Router supports future static/SEO content pages. The diagnostic itself remains dynamic. SEO is a later phase.

## 12. Deployment

- Vercel for Next.js
- Supabase for PostgreSQL/Auth
- Environment variables for Supabase and LLM credentials
- Existing repo-pulse GitHub workflow remains the Control Tower monitoring layer

## 13. Monetization hooks

Only placeholders:
- free/premium plan field
- future AdSlot
- future Stripe webhook

No monetization implementation in MVP.

## 14. Open engineering decisions

- synchronous AI call vs queue
- anonymous-session retention period
- migration tooling
- exact LLM provider

## 15. Build sequence

1. Scaffold Next.js + Tailwind + Supabase.
2. Create database schema.
3. Seed the locked 15.
4. Implement deterministic scoring/evidence/AI.
5. Build the three screens.
6. Wire API + RLS.
7. Test with Agent 08 synthetic learners.
8. Only then begin real public traffic.

## 16. Hand-off

Consumes: 03b, 05, 06.
Feeds: Agent 08 Redline.
Next phase: MVP implementation, then internal testing.
