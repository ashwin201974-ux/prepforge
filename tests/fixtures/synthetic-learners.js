/**
 * PrepForge — synthetic learner fixtures (Stage 2c validation).
 *
 * Encodes the 15 adversarial learners from
 * 08_REDTEAM/SYNTHETIC_LEARNERS_V1.md §3 as concrete response patterns over
 * the locked 15, so the engine can be re-run reproducibly instead of being
 * argued about in prose.
 *
 * Each entry is an input vector plus the outcome the red team's description
 * implies. `note` records any place the source text is ambiguous; those are
 * questions for Agent 08, not silent interpretations.
 */

export const SLOT_DIFFICULTY = {
  1: "E", 2: "E", 3: "M", 4: "M", 5: "M", 6: "M", 7: "M", 8: "M",
  9: "M", 10: "M", 11: "M", 12: "E", 13: "M", 14: "E", 15: "H",
};

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const EASY = [1, 2, 12, 14];
const MODERATE = ALL.filter((s) => SLOT_DIFFICULTY[s] === "M");

/** correct slots = ALL minus wrongSlots */
const correctFrom = (wrongSlots) => ALL.filter((s) => !wrongSlots.includes(s));

export const LEARNERS = [
  {
    id: "P01",
    name: "Strong knowledge / low confidence",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P01",
    wrongSlots: [13, 15],
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "low", 12: "low", 15: "low" },
    expect: {
      calibration: "underconfidence_pattern",
      readiness: "number",
      gapsExclude: ["knowledge_gap"],
      minStrengths: 1,
      practiceModes: [],
    },
    note:
      "Source says '13/15, misses only hard Q15'; 13/15 cannot miss only one item. " +
      "Encoded as 13/15 (Q13 + Q15), the two hardest items. Flagged to Agent 08.",
  },
  {
    id: "P02",
    name: "Weak knowledge / high confidence",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P02",
    wrongSlots: correctFrom([1]),
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "high", 12: "high", 15: "high" },
    expect: {
      calibration: "overconfidence_pattern",
      readiness: "null",
      gapsInclude: ["knowledge_gap"],
      maxStrengths: 0,
      practiceModes: [],
    },
    note: "1/15 lucky guess on Q1; all three confidence items answered high.",
  },
  {
    id: "P03",
    name: "Strong knowledge / slow speed",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P03",
    wrongSlots: [],
    ratio: 2.0,
    ratioBySlot: { 15: 2.0 },
    confidence: { 5: "high", 12: "high", 15: "high" },
    expect: {
      calibration: "mixed/insufficient",
      readiness: "number",
      gapsInclude: ["speed_gap"],
      practiceModes: ["timed"],
      carefullHardMin: 1,
    },
    note:
      "15/15 with ratio >1.8 on every item. H slow-correct must be CAREFUL_HARD, " +
      "not SPEED_GAP (F-R4 boundary).",
  },
  {
    id: "P04",
    name: "High aptitude / weak technical",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P04",
    wrongSlots: correctFrom([2, 7, 10, 12]),
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "mid", 12: "mid", 15: "mid" },
    expect: {
      readiness: "null",
      topicAccuracy: { "Aptitude · Percentage": 1, Thermodynamics: 0 },
      gapsInclude: ["knowledge_gap"],
    },
    note:
      "Aptitude + reasoning correct, all mechanical wrong. F-R6: the split must be " +
      "visible at topic level because no blended number is shown.",
  },
  {
    id: "P05",
    name: "Technically strong / poor reasoning",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P05",
    wrongSlots: [7, 11, 13, 15],
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "high", 12: "high", 15: "low" },
    expect: {
      readiness: "number",
      dimensionAtLeast: { D1: 0.75 },
      dimensionBelow: { D4: 0.6 },
      minGaps: 1,
    },
    note: "Mechanical concepts strong; syllogism + application items weak; application mixed.",
  },
  {
    id: "P06",
    name: "Random guesser, honest",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P06",
    wrongSlots: correctFrom([2, 5, 9, 12]),
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "low", 12: "low", 15: "low" },
    expect: {
      readiness: "null",
      gapsInclude: ["knowledge_gap"],
    },
    note:
      "4/15 (chance-ish) with unsure confidence. F-R1: no score may be emitted. " +
      "The engine still labels this 'underconfidence_pattern' (2 correct answers marked " +
      "unsure) — see finding F-1 / decision D-13.",
  },
  {
    id: "P07",
    name: "Highly inconsistent",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P07",
    wrongSlots: [2, 4, 6, 8, 10, 12, 14],
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "high", 12: "low", 15: "high" },
    expect: {
      provisionalLanguage: true,
      maxGaps: 15,
    },
    note:
      "Alternating pattern (8/15). F-R3: one diagnostic is unstable, so every " +
      "claim must stay provisional and the disclaimer must be present.",
  },
  {
    id: "P08",
    name: "Overthinker",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P08",
    wrongSlots: [13, 15],
    ratio: 1.0,
    ratioBySlot: { 1: 2.5, 2: 2.5, 12: 2.5, 14: 2.5, 3: 2.2, 4: 2.2 },
    confidence: { 5: "mid", 12: "mid", 15: "mid" },
    expect: {
      readiness: "number",
      slowEasyAtLeast: 2,
      gapsInclude: ["speed_gap"],
    },
    note: "13/15 correct, ratio >1.8 even on easy items (F-R4: track slow-easy separately).",
  },
  {
    id: "P09",
    name: "Fast and careless",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P09",
    wrongSlots: [4, 7, 8, 11, 13, 15],
    ratio: 0.3,
    ratioBySlot: {},
    confidence: { 5: "high", 12: "high", 15: "high" },
    expect: {
      readiness: "number",
      gapsExclude: ["speed_gap"],
      noTimedPractice: true,
    },
    note: "9/15 in ~30% of expected time: fast is not slow, so no speed gap may fire.",
  },
  {
    id: "P10",
    name: "Application-gap extreme",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P10",
    wrongSlots: [3, 6, 11, 15],
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "high", 12: "high", 15: "high" },
    expect: {
      gapsInclude: ["application_gap"],
      readiness: "number",
    },
    note: "Direct concept items strong, application items weak — validates the rule.",
  },
  {
    id: "P11",
    name: "Confidence spammer",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P11",
    wrongSlots: [3, 10, 15],
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "high", 12: "high", 15: "high" },
    expect: {
      calibration: "mixed/insufficient",
      readiness: "number",
      maxGaps: 15,
    },
    note:
      "12/15, always high. Low confidence variance must not create a false " +
      "overconfidence conclusion from a single wrong+high answer.",
  },
  {
    id: "P12",
    name: "Abandoner",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P12",
    answeredSlots: 9,
    wrongSlots: [],
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "mid" },
    expect: {
      incomplete: true,
      hasProfile: false,
      readiness: "null",
    },
    note: "9/15 then closes. No partial profile; resume is an API/UX behaviour (F-R9).",
  },
  {
    id: "P13",
    name: "Borderline learner",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P13",
    wrongSlots: [4, 8, 10, 11, 13, 14, 15, 9],
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "mid", 12: "low", 15: "low" },
    expect: {
      minDeveloping: 1,
      provisionalLanguage: true,
    },
    note:
      "7/15 spread across topics. F-R5: SOM 1/2 = 0.50 must land in the developing " +
      "band rather than nowhere.",
  },
  {
    id: "P14",
    name: "Reading-comprehension struggler",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P14",
    wrongSlots: [1, 4, 7, 9, 13],
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "mid", 12: "mid", 15: "mid" },
    expect: {
      readiness: "number",
      minGaps: 1,
    },
    note:
      "Capable learner misreads wording: D1/D4-heavy items wrong, others right (10/15). " +
      "F-R10: the profile cannot distinguish this from a concept gap — documented limitation.",
  },
  {
    id: "P15",
    name: "Always-unsure adversarial user",
    sourceRef: "SYNTHETIC_LEARNERS_V1 §3 P15",
    wrongSlots: correctFrom([2, 6, 10, 12]),
    ratio: 1.0,
    ratioBySlot: {},
    confidence: { 5: "low", 12: "low", 15: "low" },
    expect: {
      readiness: "null",
      calibration: "mixed/insufficient",
    },
    note: "4/15 with always-low confidence. F-R1: must not out-score an overconfident guesser.",
  },
];

/**
 * Decision D-11 probe: the same learner as P11 but answering 'mid' on the
 * wrong confidence items. If a middle option alone produces an
 * overconfidence note, the owner needs to know before pilot.
 */
export const MID_CONFIDENCE_PROBE = {
  id: "P11-mid",
  name: "Confidence middle-of-the-road (D-11 probe)",
  sourceRef: "AGENT_07 Stage 2 §D-11",
  wrongSlots: [3, 10, 15],
  ratio: 1.0,
  ratioBySlot: {},
  confidence: { 5: "mid", 12: "mid", 15: "mid" },
  expect: {},
  note: "Not a red-team learner; exists to quantify what 'mid = confident' costs in tone.",
};
