# 05 — LEARNER PROFILE ENGINE V1
**Agent 05 · Cortex · Learner Intelligence Architect**
*Consumes verified signal bundles from Agent 03/04. Produces structured evidence for AI interpretation.*
*Core rule (blueprint §13): the application computes OBJECTIVE metrics deterministically. The AI INTERPRETS them. The AI never invents scores.*

---

## 1. Architecture in one line
Raw responses → Objective metrics (deterministic) → Gap engine (rule-based) → Evidence bundle (JSON) → AI interpretation → Profile + recommendations

---

## 2. Objective metrics (computed by the app, never by AI)

### 2.1 Per-question signal (input)
{
  "qid": "S05-C2", "slot": 5, "topic": "Thermodynamics/Carnot",
  "correct": true, "time_ms": 41000, "expected_ms": 55000,
  "confidence": "high",
  "primary": "D1", "secondary": "D7", "difficulty": "M"
}

### 2.2 Aggregations
{
  "topic_accuracy": { "Thermodynamics": 0.67, "SOM": 0.50, "Aptitude/Percentage": 1.0 },
  "dimension": {
    "D1": {"n": 4, "correct": 3, "acc": 0.75},
    "D3": {"n": 4, "correct": 2, "acc": 0.50},
    "D6": {"n": 3, "correct": 3, "time_ratio_avg": 1.9},
    "D7": {"n": 3, "overconf_wrong": 1, "underconf_correct": 0}
  },
  "difficulty_perf": { "E": 1.0, "M": 0.6, "H": 0.2 },
  "time": { "slow_easy": 2, "careful_hard": 1, "efficient": 5 },
  "completion": 1.0
}

### 2.3 Time ratio (from framework §6)
ratio = actual_ms / expected_ms
EFFICIENT      ratio <= 1.3 and correct
NORMAL         1.3 < ratio <= 1.8 and correct
SPEED_GAP      ratio > 1.8 and difficulty <= M and correct
CAREFUL_HARD   ratio > 1.8 and difficulty == H and correct
SLOW_WRONG     ratio > 1.8 and wrong
NO_EVIDENCE    skipped

### 2.4 Confidence calibration (from framework §5, 3 items)
cell = (correct, confidence)
Correct + high      -> calibrated_ok
Correct + low       -> underconfident
Wrong   + high      -> OVERCONFIDENT (risk signal)
Wrong   + low       -> honest_uncertain
calibration_flag = OVERCONFIDENT_count >= 2 ? "overconfidence_pattern"
                 : underconfident_count >= 2 ? "underconfidence_pattern"
                 : "mixed/insufficient"

### 2.5 Provisional readiness score — GATED (F-R1 fix applied)
Blueprint §14 shows 68/100 as a provisional internal design concept. It is NOT a precise measurement and must never be emitted for low-evidence responses.

F-R1 finding: the earlier additive formula allowed a low-accuracy humble guesser to score too highly. Fix: gate the number; let calibration only modulate within earned accuracy.

EVIDENCE_OK = (total_answered >= 12) AND (accuracy >= 0.40)
if NOT EVIDENCE_OK:
    readiness = null
else:
    calAdj = -0.08 if overconfidence_pattern
           = +0.03 if underconfidence_pattern
           = 0.00 otherwise
    readiness = round(clamp(accuracy + calAdj, 0, 1) * 100)

A low-evidence learner yields no readiness number. Calibration is never an independent score. DEC-PENDING-2: in the MVP the readiness value is computed but not displayed — the result screen shows only strengths, gaps, calibration note and recommended practice.

---

## 3. Gap classification engine (rule-based, transparent)

| Gap | Rule | Output label |
|-----|------|--------------|
| Knowledge | dimension.D1.acc < 0.5 OR topic_accuracy < 0.5 on direct items | knowledge_gap |
| Application | D1.acc >= 0.6 BUT D3.acc < 0.5 | application_gap |
| Speed/Efficiency | time.SPEED_GAP >= 2 | speed_gap |
| Consistency | hard/unfamiliar performance drops > 0.4 vs easy performance | consistency_gap |

Each emitted gap carries type, evidence and confidence: probable. A single diagnostic must never produce a confirmed gap.

---

## 4. AI input schema

{
  "schema_version": "1.0",
  "learner_id": "anon_8f2",
  "objective": {
    "topic_accuracy": { "...": "..." },
    "dimension": { "D1": {}, "D3": {}, "D6": {}, "D7": {} },
    "difficulty_perf": { "E": 1.0, "M": 0.6, "H": 0.2 },
    "time": { "SPEED_GAP": 2, "CAREFUL_HARD": 1, "EFFICIENT": 5 },
    "calibration": { "flag": "overconfidence_pattern", "overconf_wrong": 2 },
    "gaps": [{"type":"application_gap","evidence":{},"confidence":"probable"}]
  },
  "constraints": {
    "must_not_claim": ["personality","IQ","clinical","mastery_confirmed"],
    "language": "en-IN",
    "tone": "coaching"
  }
}

## 5. AI output schema

{
  "snapshot_disclaimer": "Provisional. Based on one short diagnostic; more evidence needed.",
  "strengths": [
    {"area":"Thermodynamics","evidence":"D1 acc 0.75 on 4 items"}
  ],
  "probable_gaps": [
    {
      "type":"application_gap",
      "area":"SOM application",
      "why":"Strong direct concepts but weaker transfer items",
      "priority":"medium-high"
    }
  ],
  "calibration_note": "Two wrong answers given with high confidence — watch overconfidence.",
  "recommended_practice": [
    {"area":"SOM application","count":3,"mode":"practice","reason":"highest-priority gap"},
    {"area":"Timed Time & Work","count":2,"mode":"timed","reason":"speed_gap"}
  ],
  "progression": "After practice set, re-take to confirm gaps."
}

The model narrativises the objective fields; it must not invent metrics not present in the input.

---

## 6. Synthetic examples

### Example A — Strong-but-shy
D1 0.85, D3 0.70, confidence low even when correct, efficient time.
→ Underconfidence pattern; no major knowledge gap.
→ Recommendation: mixed-difficulty reinforcement.

### Example B — Overconfident learner
D1 0.40, D3 0.30, two wrong answers with high confidence.
→ Knowledge gap + overconfidence pattern.
→ Recommendation: concept-first practice plus step verification.

### Example C — Slow-and-steady
D1 0.80, D3 0.75, several moderate items with speed-gap flag.
→ Speed gap.
→ Recommendation: timed practice without sacrificing correctness.

### Example D — Fragile under pressure
Easy performance high, medium/hard and unfamiliar performance much lower.
→ Consistency + probable application gap.
→ Recommendation: graduated difficulty and applied scenarios.

### Example E — Random guesser
Accuracy near chance and insufficient reliable evidence.
→ Broad foundational support; no fine-grained profile claim.
→ Recommendation: fundamentals, then reassessment.

---

## 7. Explainability rules

1. Every gap/priority must cite the metric that produced it.
2. Use "probable" or "suggests" for a single diagnostic.
3. Never output personality/IQ/clinical language.
4. AI may recommend, not diagnose mental traits.
5. If sample size is below the minimum signal threshold, say "insufficient evidence."

---

## 8. Hand-off

- Consumes: 03 candidates verified by 04 and the final-15 signal schema.
- Feeds: Agent 06 UX, Agent 08 red-team, Agent 07 scoring implementation.
- Product Owners lock thresholds and display rules.

*Cortex designs the engine; Product Owners + ChatGPT lock the thresholds.*
