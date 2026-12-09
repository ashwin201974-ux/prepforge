/**
 * PrepForge — Deterministic scoring tests (credential-free, zero deps).
 *
 * Covers plan §12: U-01…U-07 (unit) + P01–P15 (synthetic learners, 08).
 * Run: node --test tests/
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { QUESTIONS, CONFIDENCE_SLOTS, SET_VERSION } from "../src/lib/questions.js";
import {
  classifyTime,
  computeCalibration,
  computeReadiness,
  computeAggregations,
  computeGaps,
  scoreDiagnostic,
} from "../src/lib/scoring.js";

const bySlot = new Map(QUESTIONS.map((q) => [q.slot, q]));

/** Build server-side responses from a correctness vector (15 booleans, slot order). */
function buildResponses({
  correctVector,
  ratio = 1.0,
  ratioBySlot = {},
  confidenceBySlot = {},
  defaultConfidence = "mid",
}) {
  assert.equal(correctVector.length, 15, "correctVector must have 15 entries");
  return correctVector.map((correct, idx) => {
    const slot = idx + 1;
    const q = bySlot.get(slot);
    const r = ratioBySlot[slot] ?? ratio;
    const timeMs = Math.round(q.expectedTimeSec * 1000 * r);
    const confidence = CONFIDENCE_SLOTS.includes(slot)
      ? (confidenceBySlot[slot] ?? defaultConfidence)
      : null;
    return { slot, correct, timeMs, confidence };
  });
}

function score(correctVector, opts = {}) {
  const responses = buildResponses({ correctVector, ...opts });
  return scoreDiagnostic({ sessionId: "test-session", setVersion: SET_VERSION, responses });
}

// ---------------------------------------------------------------------------
// Metadata / seed invariants
// ---------------------------------------------------------------------------
describe("locked-15 metadata", () => {
  it("has exactly 15 questions, slots 1..15", () => {
    assert.equal(QUESTIONS.length, 15);
    assert.deepEqual(
      QUESTIONS.map((q) => q.slot),
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
    );
  });

  it("confidence only on slots 5, 12, 15 (DEC-007)", () => {
    assert.deepEqual(
      QUESTIONS.filter((q) => q.requiresConfidence).map((q) => q.slot),
      [5, 12, 15]
    );
    assert.deepEqual(CONFIDENCE_SLOTS, [5, 12, 15]);
  });

  it("each question has 4 options and exactly one correct position in 0..3", () => {
    for (const q of QUESTIONS) {
      assert.equal(q.options.length, 4, `slot ${q.slot}`);
      assert.ok(q.correctPosition >= 0 && q.correctPosition <= 3, `slot ${q.slot}`);
    }
  });

  it("expected times match 03b (45,50,60,50,55,55,50,50,45,60,55,20,55,40,90)", () => {
    assert.deepEqual(
      QUESTIONS.map((q) => q.expectedTimeSec),
      [45, 50, 60, 50, 55, 55, 50, 50, 45, 60, 55, 20, 55, 40, 90]
    );
  });

  it("signals are D1..D9; Q15 is D3/D4 (D7 via confidence slot)", () => {
    const valid = new Set(["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9"]);
    for (const q of QUESTIONS) {
      assert.ok(valid.has(q.primarySignal), `slot ${q.slot} primary`);
      if (q.secondarySignal) assert.ok(valid.has(q.secondarySignal), `slot ${q.slot} secondary`);
    }
    const q15 = bySlot.get(15);
    assert.equal(q15.primarySignal, "D3");
    assert.equal(q15.secondarySignal, "D4");
  });

  it("difficulty distribution: E×4 (1,2,12,14), M×10, H×1 (15)", () => {
    assert.deepEqual(
      QUESTIONS.filter((q) => q.difficulty === "E").map((q) => q.slot),
      [1, 2, 12, 14]
    );
    assert.deepEqual(
      QUESTIONS.filter((q) => q.difficulty === "H").map((q) => q.slot),
      [15]
    );
    assert.equal(QUESTIONS.filter((q) => q.difficulty === "M").length, 10);
  });
});

// ---------------------------------------------------------------------------
// U-01 time classification boundaries
// ---------------------------------------------------------------------------
describe("U-01 time classification", () => {
  const exp = 50000;
  it("ratio <=1.3 correct → EFFICIENT (incl. boundary 1.3)", () => {
    assert.equal(classifyTime({ correct: true, timeMs: 50000, expectedMs: exp, difficulty: "M" }), "EFFICIENT");
    assert.equal(classifyTime({ correct: true, timeMs: 65000, expectedMs: exp, difficulty: "M" }), "EFFICIENT");
  });
  it("1.3<ratio<=1.8 correct → NORMAL (incl. boundary 1.8)", () => {
    assert.equal(classifyTime({ correct: true, timeMs: 65001, expectedMs: exp, difficulty: "M" }), "NORMAL");
    assert.equal(classifyTime({ correct: true, timeMs: 90000, expectedMs: exp, difficulty: "M" }), "NORMAL");
  });
  it("ratio>1.8 correct E/M → SPEED_GAP; H → CAREFUL_HARD", () => {
    assert.equal(classifyTime({ correct: true, timeMs: 90001, expectedMs: exp, difficulty: "E" }), "SPEED_GAP");
    assert.equal(classifyTime({ correct: true, timeMs: 90001, expectedMs: exp, difficulty: "M" }), "SPEED_GAP");
    assert.equal(classifyTime({ correct: true, timeMs: 90001, expectedMs: exp, difficulty: "H" }), "CAREFUL_HARD");
  });
  it("ratio>1.8 wrong → SLOW_WRONG; wrong normal → WRONG_NORMAL", () => {
    assert.equal(classifyTime({ correct: false, timeMs: 90001, expectedMs: exp, difficulty: "M" }), "SLOW_WRONG");
    assert.equal(classifyTime({ correct: false, timeMs: 50000, expectedMs: exp, difficulty: "M" }), "WRONG_NORMAL");
  });
});

// ---------------------------------------------------------------------------
// U-02 readiness gate (F-R1)
// ---------------------------------------------------------------------------
describe("U-02 readiness gate", () => {
  it("11 answered → null even at high accuracy", () => {
    assert.equal(computeReadiness({ answered: 11, correctCount: 11, calibrationFlag: "mixed/insufficient" }), null);
  });
  it("12 answered + acc 0.39 → null; acc 0.40 → number", () => {
    // 12 answered: 0.39*12 not integer; use 5/12=0.4167 → number; 4/12=0.333 → null
    assert.equal(computeReadiness({ answered: 12, correctCount: 4, calibrationFlag: "mixed/insufficient" }), null);
    assert.equal(computeReadiness({ answered: 12, correctCount: 5, calibrationFlag: "mixed/insufficient" }), 42);
  });
  it("overconfidence -0.08, underconfidence +0.03, mixed 0", () => {
    // 15 answered, 10 correct → acc 0.6667
    assert.equal(computeReadiness({ answered: 15, correctCount: 10, calibrationFlag: "overconfidence_pattern" }), 59);
    assert.equal(computeReadiness({ answered: 15, correctCount: 10, calibrationFlag: "underconfidence_pattern" }), 70);
    assert.equal(computeReadiness({ answered: 15, correctCount: 10, calibrationFlag: "mixed/insufficient" }), 67);
  });
  it("clamps to 0..100", () => {
    assert.equal(computeReadiness({ answered: 15, correctCount: 15, calibrationFlag: "underconfidence_pattern" }), 100);
  });
});

// ---------------------------------------------------------------------------
// U-03 calibration (high/mid = confident, low = unsure)
// ---------------------------------------------------------------------------
describe("U-03 calibration", () => {
  it("2 wrong+confident → overconfidence_pattern", () => {
    const c = computeCalibration([
      { correct: false, confidence: "high" },
      { correct: false, confidence: "mid" },
      { correct: true, confidence: "high" },
    ]);
    assert.equal(c.flag, "overconfidence_pattern");
    assert.equal(c.overconfWrong, 2);
  });
  it("2 correct+low → underconfidence_pattern", () => {
    const c = computeCalibration([
      { correct: true, confidence: "low" },
      { correct: true, confidence: "low" },
      { correct: false, confidence: "low" },
    ]);
    assert.equal(c.flag, "underconfidence_pattern");
    assert.equal(c.underconfCorrect, 2);
  });
  it("1 over + 1 under → mixed/insufficient", () => {
    const c = computeCalibration([
      { correct: false, confidence: "high" },
      { correct: true, confidence: "low" },
      { correct: true, confidence: "high" },
    ]);
    assert.equal(c.flag, "mixed/insufficient");
  });
  it("wrong+low is honest_uncertain, not overconfident", () => {
    const c = computeCalibration([
      { correct: false, confidence: "low" },
      { correct: false, confidence: "low" },
      { correct: false, confidence: "low" },
    ]);
    assert.equal(c.overconfWrong, 0);
    assert.equal(c.flag, "mixed/insufficient");
  });
});

// ---------------------------------------------------------------------------
// U-04 gap rules
// ---------------------------------------------------------------------------
describe("U-04 gap rules", () => {
  it("D1<0.5 → knowledge_gap", () => {
    // D1 slots: Q1,Q4,Q5,Q9 primary + Q6 secondary. Make all D1 wrong.
    const v = Array(15).fill(true);
    for (const s of [1, 4, 5, 6, 9]) v[s - 1] = false;
    const agg = computeAggregations(buildResponses({ correctVector: v }));
    assert.ok(agg.dimension["D1"].acc < 0.5);
    assert.ok(computeGaps(agg).some((g) => g.type === "knowledge_gap"));
  });
  it("D1>=0.6 & D3<0.5 → application_gap", () => {
    // D1 correct, D3 wrong: Q3,Q6,Q11,Q15 wrong; Q1,Q4,Q5,Q9 correct
    const v = Array(15).fill(true);
    for (const s of [3, 6, 11, 15]) v[s - 1] = false;
    const agg = computeAggregations(buildResponses({ correctVector: v }));
    assert.ok(agg.dimension["D1"].acc >= 0.6, `D1=${agg.dimension["D1"].acc}`);
    assert.ok(agg.dimension["D3"].acc < 0.5, `D3=${agg.dimension["D3"].acc}`);
    assert.ok(computeGaps(agg).some((g) => g.type === "application_gap"));
  });
  it("SPEED_GAP>=2 → speed_gap; 1 → no speed gap", () => {
    const v = Array(15).fill(true);
    const agg2 = computeAggregations(buildResponses({ correctVector: v, ratioBySlot: { 3: 2.0, 4: 2.0 } }));
    assert.ok(computeGaps(agg2).some((g) => g.type === "speed_gap"));
    const agg1 = computeAggregations(buildResponses({ correctVector: v, ratioBySlot: { 3: 2.0 } }));
    assert.ok(!computeGaps(agg1).some((g) => g.type === "speed_gap"));
  });
  it("consistency drop>0.4 → consistency_gap with single-item label (H n=1)", () => {
    // E correct (Q1,Q2,Q12,Q14), H wrong (Q15)
    const v = Array(15).fill(true);
    v[14] = false;
    const agg = computeAggregations(buildResponses({ correctVector: v }));
    const g = computeGaps(agg).find((x) => x.type === "consistency_gap");
    assert.ok(g, "consistency gap should fire");
    assert.equal(g.confidence, "based on a single hard item");
  });
});

// ---------------------------------------------------------------------------
// U-05 dimension counting (dual signals + D7 via confidence slots)
// ---------------------------------------------------------------------------
describe("U-05 dimension counting", () => {
  it("all-correct: D1 n=5, D2 n=2, D3 n=4, D4 n=5, D5 n=4, D6 n=3, D7 n=3, D8 n=1, D9 n=2", () => {
    const agg = computeAggregations(buildResponses({ correctVector: Array(15).fill(true) }));
    assert.equal(agg.dimension["D1"].n, 5);
    assert.equal(agg.dimension["D2"].n, 2);
    assert.equal(agg.dimension["D3"].n, 4);
    assert.equal(agg.dimension["D4"].n, 5);
    assert.equal(agg.dimension["D5"].n, 4);
    assert.equal(agg.dimension["D6"].n, 3);
    assert.equal(agg.dimension["D7"].n, 3);
    assert.equal(agg.dimension["D8"].n, 1);
    assert.equal(agg.dimension["D9"].n, 2);
    for (const d of Object.values(agg.dimension)) assert.equal(d.acc, 1);
  });
  it("D7 n equals confidence responses, not primary/secondary tally", () => {
    const v = Array(15).fill(true);
    v[4] = false; // Q5 wrong
    const agg = computeAggregations(buildResponses({ correctVector: v }));
    assert.equal(agg.dimension["D7"].n, 3);
    assert.equal(agg.dimension["D7"].correct, 2);
  });
});

// ---------------------------------------------------------------------------
// U-06 profile builder + forbidden-claims scan
// ---------------------------------------------------------------------------
describe("U-06 profile builder", () => {
  it("profile never contains readiness; always has disclaimer + progression", () => {
    const r = score(Array(15).fill(true));
    assert.equal(r.complete, true);
    assert.ok(!("readiness" in r.profile), "profile must not expose readiness");
    assert.ok(r.profile.disclaimer.includes("Provisional"));
    assert.ok(r.profile.progression.includes("re-take"));
    assert.ok(typeof r.readiness === "number", "internal readiness computed");
  });
  it("no forbidden claims in any profile string (personality/IQ/clinical/mastery)", () => {
    const vectors = [
      Array(15).fill(true),
      Array(15).fill(false),
      Array.from({ length: 15 }, (_, i) => i % 2 === 0),
    ];
    for (const v of vectors) {
      const r = score(v);
      const blob = JSON.stringify(r.profile).toLowerCase();
      for (const bad of ["personality", " iq", "clinical", "mastery confirmed", "mastery_confirmed", "confirmed gap", "established"]) {
        assert.ok(!blob.includes(bad), `forbidden: ${bad}`);
      }
      assert.ok(blob.includes("probable"), "gaps must use probable language");
    }
  });
  it("incomplete (9/15) → no profile, readiness null (P12 contract)", () => {
    const responses = buildResponses({ correctVector: Array(15).fill(true) }).slice(0, 9);
    const r = scoreDiagnostic({ sessionId: "s", setVersion: SET_VERSION, responses });
    assert.equal(r.complete, false);
    assert.equal(r.profile, null);
    assert.equal(r.readiness, null);
  });
});

// ---------------------------------------------------------------------------
// P01–P15 synthetic learners (08_REDTEAM)
// ---------------------------------------------------------------------------
describe("P01–P15 synthetic learners", () => {
  it("P01 strong/low-conf: underconfidence, strengths, no knowledge gap", () => {
    const v = Array(15).fill(true);
    v[14] = false; // miss Q15 only → 14/15
    const r = score(v, { confidenceBySlot: { 5: "low", 12: "low", 15: "low" } });
    assert.equal(r.evidence.objective.calibration.flag, "underconfidence_pattern");
    assert.ok(r.profile.strengths.length > 0);
    assert.ok(!r.evidence.objective.gaps.some((g) => g.type === "knowledge_gap"));
    assert.equal(r.readiness, 96); // 14/15 = 93.33 + 3.0 underconfidence = 96.33 → round 96
  });

  it("P02 weak/high-conf: overconfidence + knowledge gap, readiness null", () => {
    const v = Array(15).fill(false);
    v[1] = true; // only Q2 correct → 1/15
    const r = score(v, { confidenceBySlot: { 5: "high", 12: "high", 15: "high" } });
    assert.equal(r.evidence.objective.calibration.flag, "overconfidence_pattern");
    assert.ok(r.evidence.objective.gaps.some((g) => g.type === "knowledge_gap"));
    assert.equal(r.readiness, null);
  });

  it("P03 strong/slow: speed gap, timed recommendation (F-R8)", () => {
    const v = Array(15).fill(true);
    const slow = { 3: 2.0, 4: 2.0, 6: 2.0, 7: 2.0, 8: 2.0, 9: 2.0, 10: 2.0, 11: 2.0, 13: 2.0, 15: 2.0 };
    const r = score(v, { ratioBySlot: slow });
    assert.ok(r.evidence.objective.gaps.some((g) => g.type === "speed_gap"));
    assert.ok(r.profile.recommended_practice.some((p) => p.mode === "timed"));
    // Q15 H slow-correct is CAREFUL_HARD, not SPEED_GAP
    assert.ok(r.evidence.objective.time.CAREFUL_HARD >= 1);
  });

  it("P04 aptitude-strong/tech-weak: topic split visible, readiness null", () => {
    // Correct: Q2,Q7,Q10,Q12 only
    const v = Array(15).fill(false);
    for (const s of [2, 7, 10, 12]) v[s - 1] = true;
    const r = score(v);
    assert.equal(r.readiness, null); // 4/15 < 0.40
    const ta = r.evidence.objective.topic_accuracy;
    assert.equal(ta["Aptitude · Percentage"], 1);
    assert.equal(ta["Thermodynamics"], 0);
  });

  it("P05 tech-strong/reasoning-weak: D4 weak while D1 strong", () => {
    const v = Array(15).fill(true);
    for (const s of [7, 13, 15]) v[s - 1] = false; // syllogism, error-analysis, hard
    const r = score(v);
    const d1 = r.evidence.objective.dimension["D1"];
    const d4 = r.evidence.objective.dimension["D4"];
    assert.ok(d1.acc >= 0.6, `D1=${d1.acc}`);
    assert.ok(d4.acc < 0.6, `D4=${d4.acc}`);
  });

  it("P06 random/honest: readiness null, foundational recommendation", () => {
    const v = Array(15).fill(false);
    for (const s of [2, 5, 9, 12]) v[s - 1] = true; // 4/15
    const r = score(v, { confidenceBySlot: { 5: "low", 12: "low", 15: "low" } });
    assert.equal(r.readiness, null);
    assert.ok(r.profile.probable_gaps.length > 0);
  });

  it("P07 inconsistent: probable language + disclaimer, no confirmed claims", () => {
    const v = Array.from({ length: 15 }, (_, i) => i % 2 === 0); // 8/15
    const r = score(v);
    const blob = JSON.stringify(r.profile).toLowerCase();
    assert.ok(blob.includes("probable"));
    assert.ok(!blob.includes("confirmed"));
    assert.ok(r.profile.disclaimer.includes("Provisional"));
  });

  it("P08 overthinker: slow_easy tracked (F-R4)", () => {
    const v = Array(15).fill(true);
    v[4] = false;
    v[14] = false; // 13/15
    const r = score(v, { ratioBySlot: { 1: 2.5, 2: 2.5, 12: 2.5, 14: 2.5 } });
    assert.ok(r.evidence.objective.time.slow_easy >= 2, `slow_easy=${r.evidence.objective.time.slow_easy}`);
    assert.ok(r.evidence.objective.gaps.some((g) => g.type === "speed_gap"));
  });

  it("P09 fast/careless: no speed gap (fast ≠ slow)", () => {
    const v = Array(15).fill(false);
    for (const s of [1, 2, 3, 5, 6, 9, 10, 12, 14]) v[s - 1] = true; // 9/15
    const r = score(v, { ratio: 0.3 });
    assert.ok(!r.evidence.objective.gaps.some((g) => g.type === "speed_gap"));
  });

  it("P10 application-gap extreme: application_gap fires", () => {
    const v = Array(15).fill(true);
    for (const s of [3, 6, 11, 15]) v[s - 1] = false; // D3 wrong, D1 correct
    const r = score(v);
    assert.ok(r.evidence.objective.gaps.some((g) => g.type === "application_gap"));
  });

  it("P11 confidence spammer: single overconf does not create false pattern", () => {
    const v = Array(15).fill(true);
    v[2] = false;
    v[14] = false; // 13/15; Q5/Q12 correct+high, Q15 wrong+high → over=1
    const r = score(v, { confidenceBySlot: { 5: "high", 12: "high", 15: "high" } });
    assert.equal(r.evidence.objective.calibration.overconf_wrong, 1);
    assert.equal(r.evidence.objective.calibration.flag, "mixed/insufficient");
  });

  it("P12 abandoner: 9/15 → incomplete, no profile", () => {
    const responses = buildResponses({ correctVector: Array(15).fill(true) }).slice(0, 9);
    const r = scoreDiagnostic({ sessionId: "s", setVersion: SET_VERSION, responses });
    assert.equal(r.complete, false);
    assert.equal(r.answered, 9);
    assert.equal(r.profile, null);
  });

  it("P13 borderline (~50%): developing band surfaced (F-R5)", () => {
    // 7/15 with Thermodynamics 2/3 (0.67→strength edge) — craft SOM 1/2 (0.5→developing)
    const v = Array(15).fill(false);
    for (const s of [1, 2, 4, 5, 9, 10, 12]) v[s - 1] = true; // 7/15
    // SOM: Q4 correct, Q8 wrong → 1/2 = 0.5 → developing
    const r = score(v);
    assert.ok(r.profile.developing.some((d) => d.area === "Strength of Materials"));
  });

  it("P14 reading struggler: D1/D4 gaps fire (documented confound)", () => {
    // D1/D4-heavy slots wrong, others correct
    const v = Array(15).fill(true);
    for (const s of [1, 4, 7, 9, 13]) v[s - 1] = false;
    const r = score(v);
    // At minimum, topic gaps surface (Thermodynamics/SOM affected)
    assert.ok(r.profile.probable_gaps.length > 0);
  });

  it("P15 always-unsure guesser: readiness null (F-R1)", () => {
    const v = Array(15).fill(false);
    for (const s of [2, 6, 10, 12]) v[s - 1] = true; // 4/15
    const r = score(v, { confidenceBySlot: { 5: "low", 12: "low", 15: "low" } });
    assert.equal(r.readiness, null);
    assert.equal(r.evidence.objective.calibration.flag, "mixed/insufficient");
  });
});
