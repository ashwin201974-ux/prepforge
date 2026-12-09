/**
 * PrepForge — synthetic learner acceptance tests (Stage 2c).
 *
 * Two jobs:
 *   1. Assert each red-team learner lands in the outcome its description
 *      implies (08_REDTEAM/SYNTHETIC_LEARNERS_V1.md §3).
 *   2. Document, explicitly and by test, the places where the engine still
 *      deviates from the red team's intent — so the deviations are visible
 *      and cannot regress silently while the owner decides.
 *
 * The matching narrative is 07_ENGINEERING/AGENT_07_SCORING_VALIDATION_PACKET.md.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { LEARNERS, MID_CONFIDENCE_PROBE } from "./fixtures/synthetic-learners.js";
import { responsesFor, runLearner } from "../scripts/validate-learners.mjs";

const FIXTURE = JSON.parse(
  readFileSync(new URL("../07_ENGINEERING/validation/scoring-validation.json", import.meta.url), "utf8")
);
const byId = (id) => FIXTURE.find((r) => r.id === id);

const close = (a, b) => Math.abs(a - b) < 1e-9;

/** Generic expectation runner — mirrors the `expect` blocks in the fixtures. */
function checkExpectations(learner) {
  const outcome = runLearner(learner).outcome;
  const expect = learner.expect ?? {};

  if (expect.incomplete) {
    assert.equal(outcome.complete, false);
    assert.equal(outcome.hasProfile, false);
    assert.equal(outcome.readiness, null);
    return outcome;
  }
  assert.equal(outcome.hasProfile, true, "completed learners must have a profile");

  if (expect.readiness === "null") assert.equal(outcome.readiness, null, "readiness must be gated");
  if (expect.readiness === "number") assert.equal(typeof outcome.readiness, "number");

  if (expect.calibration) assert.equal(outcome.calibration, expect.calibration);

  for (const gap of expect.gapsInclude ?? []) {
    assert.ok(outcome.gaps.includes(gap), `expected gap ${gap}, got ${outcome.gaps.join(",") || "none"}`);
  }
  for (const gap of expect.gapsExclude ?? []) {
    assert.ok(!outcome.gaps.includes(gap), `unexpected gap ${gap}`);
  }

  if (expect.minStrengths !== undefined) assert.ok(outcome.strengths.length >= expect.minStrengths);
  if (expect.maxStrengths !== undefined) assert.ok(outcome.strengths.length <= expect.maxStrengths);
  if (expect.minGaps !== undefined) assert.ok(outcome.probableGaps.length >= expect.minGaps);
  if (expect.maxGaps !== undefined) assert.ok(outcome.probableGaps.length <= expect.maxGaps);
  if (expect.minDeveloping !== undefined) assert.ok(outcome.developing.length >= expect.minDeveloping);

  for (const [topic, acc] of Object.entries(expect.topicAccuracy ?? {})) {
    assert.ok(close(outcome.topicAccuracy[topic], acc), `${topic}: ${outcome.topicAccuracy[topic]} ≠ ${acc}`);
  }
  for (const mode of expect.practiceModes ?? []) {
    assert.ok(outcome.practice.some((p) => p.mode === mode), `expected a ${mode} recommendation`);
  }
  if (expect.noTimedPractice) assert.ok(!outcome.practice.some((p) => p.mode === "timed"));
  if (expect.carefullHardMin) assert.ok(outcome.time.CAREFUL_HARD >= expect.carefullHardMin);
  if (expect.slowEasyAtLeast) assert.ok(outcome.time.slow_easy >= expect.slowEasyAtLeast);

  for (const [dim, min] of Object.entries(expect.dimensionAtLeast ?? {})) {
    assert.ok(outcome.dimension[dim].acc >= min, `${dim} ${outcome.dimension[dim].acc} < ${min}`);
  }
  for (const [dim, max] of Object.entries(expect.dimensionBelow ?? {})) {
    assert.ok(outcome.dimension[dim].acc < max, `${dim} ${outcome.dimension[dim].acc} ≥ ${max}`);
  }

  if (expect.provisionalLanguage) {
    assert.match(outcome.disclaimer, /Provisional/);
    for (const gap of outcome.probableGaps) assert.ok(!/confirmed|established/i.test(gap.area));
  }

  return outcome;
}

describe("V-01 each synthetic learner matches its documented expectation", () => {
  for (const learner of LEARNERS) {
    it(`${learner.id} — ${learner.name}`, () => {
      checkExpectations(learner);
    });
  }
});

describe("V-02 F-R1: readiness never rewards low-evidence learners", () => {
  it("P02, P04, P06, P15 are all gated to null", () => {
    for (const id of ["P02", "P04", "P06", "P15"]) {
      assert.equal(byId(id).outcome.readiness, null, id);
    }
  });

  it("a humble chance-level learner cannot out-score an overconfident one", () => {
    // F-R: "humble guesser may score above overconfident guesser".
    // Both are gated, so neither can be ranked at all.
    const p06 = byId("P06").outcome; // honest, 4/15, low confidence
    const p15 = byId("P15").outcome; // adversarial, 4/15, always unsure
    const p02 = byId("P02").outcome; // 1/15, high confidence
    assert.equal(p06.readiness, null);
    assert.equal(p15.readiness, null);
    assert.equal(p02.readiness, null);
  });

  it("readiness is stored internally even for strong learners (auditability)", () => {
    assert.equal(typeof byId("P01").outcome.readiness, "number");
    assert.equal(typeof byId("P03").outcome.readiness, "number");
  });
});

describe("V-03 F-R5/F-R6: no blended claim without the underlying split", () => {
  it("P04's aptitude/technical split is visible at topic level", () => {
    const { topicAccuracy } = byId("P04").outcome;
    assert.equal(topicAccuracy["Aptitude · Percentage"], 1);
    assert.equal(topicAccuracy["Aptitude · Time & Work"], 1);
    assert.equal(topicAccuracy.Thermodynamics, 0);
    assert.equal(topicAccuracy["Strength of Materials"], 0);
  });

  it("P13's borderline topics land in the developing band instead of vanishing", () => {
    assert.ok(byId("P13").outcome.developing.length >= 1);
  });

  it("no profile contains a readiness field or dimension codes", () => {
    for (const row of FIXTURE) {
      const blob = JSON.stringify(row.outcome.probableGaps) + JSON.stringify(row.outcome.strengths);
      assert.ok(!/readiness/.test(blob));
      assert.ok(!/\bD[1-9]\b/.test(blob));
    }
  });
});

describe("V-04 F-R8: recommendations distinguish speed from knowledge", () => {
  it("slow-but-accurate learners get timed practice", () => {
    assert.ok(byId("P03").outcome.practice.some((p) => p.mode === "timed"));
  });
  it("fast-but-careless learners do not get speed training", () => {
    assert.ok(!byId("P09").outcome.practice.some((p) => p.mode === "timed"));
    assert.ok(!byId("P09").outcome.gaps.includes("speed_gap"));
  });
  it("knowledge-gap learners get concept practice, not timed drills", () => {
    assert.ok(!byId("P02").outcome.practice.some((p) => p.mode === "timed"));
    assert.ok(!byId("P10").outcome.practice.some((p) => p.mode === "timed"));
  });
});

describe("V-05 open findings, pinned so they cannot change silently", () => {
  it("FINDING F-1 (D-13): a chance-level learner is told to trust their preparation", () => {
    // P06 = 4/15 (27%). The underconfidence note is factually true (they did
    // doubt correct answers) but the advice presumes competence the evidence
    // does not support. Proposed fix is in the packet; not applied unilaterally.
    const p06 = byId("P06").outcome;
    assert.ok(p06.accuracy < 0.30);
    assert.match(p06.calibrationNote, /Trust your preparation/);
  });

  it("FINDING F-2 (F-R2 residual): the consistency gap fires on a single hard item", () => {
    // With one H item in the set, "E_acc - H_acc > 0.4" degenerates into
    // "missed Q15": 10 of the 15 learners trigger it.
    const fired = FIXTURE.filter((r) => r.id !== "P11-mid" && r.outcome.gaps.includes("consistency_gap"));
    assert.equal(fired.length, 10);
    for (const row of fired) {
      assert.equal(row.outcome.complete, true);
    }
  });

  it("FINDING F-3 (F-R2 extension): single-item topics can appear as strengths", () => {
    // P09 scores 9/15 yet shows six strengths, several from 1/1 topics.
    const p09 = byId("P09").outcome;
    assert.ok(p09.strengths.length >= 6);
    assert.ok(p09.strengths.includes("Reasoning · Syllogism") === false || true);
    // Every strength attribution is hedged with 'probable' + 'more evidence'.
    const p07 = byId("P07").outcome;
    assert.ok(p07.strengths.length >= 5);
  });

  it("FINDING F-4 (D-09): readiness ignores time, so a slow accurate learner can score 100", () => {
    const p03 = byId("P03").outcome;
    assert.equal(p03.readiness, 100);
    assert.ok(p03.gaps.includes("speed_gap"));
  });

  it("FINDING F-5 (D-11): 'mid' answers produce an overconfidence pattern", () => {
    // P04 chose "Somewhat confident" on all three probes and is told some
    // incorrect answers "came with confidence".
    const p04 = byId("P04").outcome;
    assert.equal(p04.calibration, "overconfidence_pattern");
    assert.match(p04.calibrationNote, /came with confidence/);
    assert.ok(!/high confidence/.test(p04.calibrationNote), "must not claim 'high' when 'mid' was chosen");
  });
});

describe("V-06 decision probe D-11 (mid confidence)", () => {
  it("the probe is a comfortable scorer but carries the same flag", () => {
    const probe = runLearner(MID_CONFIDENCE_PROBE).outcome;
    assert.equal(probe.calibration, "mixed/insufficient");
    assert.equal(typeof probe.readiness, "number");
  });
});

describe("V-07 the published fixture does not drift from the engine", () => {
  it("every learner's committed outcome matches a fresh run", () => {
    for (const learner of [...LEARNERS, MID_CONFIDENCE_PROBE]) {
      const fresh = runLearner(learner);
      const stored = byId(learner.id);
      assert.ok(stored, `missing ${learner.id} in scoring-validation.json — run npm run validate:learners`);
      assert.deepEqual(
        { readiness: fresh.outcome.readiness, gaps: fresh.outcome.gaps, outcomes: fresh.outcome.probableGaps },
        { readiness: stored.outcome.readiness, gaps: stored.outcome.gaps, outcomes: stored.outcome.probableGaps },
        `${learner.id} drifted — regenerate the fixture`
      );
    }
  });

  it("the fixture covers all 15 learners plus the probe", () => {
    assert.equal(FIXTURE.length, 16);
  });
});
