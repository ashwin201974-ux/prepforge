/**
 * PrepForge — canonical question set, Learning Diagnostic v1
 * ---------------------------------------------------------------------------
 * SOURCE OF TRUTH: 03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md (DEC-006).
 * This module is a faithful transcription of that file. If the two ever
 * disagree, the Markdown wins and this file is wrong — see `validateQuestionSet`
 * and the comparison note in 03_QUESTIONS/AGENT_03_LOCKED_SET_IMPLEMENTATION_AUDIT.md.
 *
 * Transcription rules applied:
 *  - Prompt, all four options, the correct option, the explanation, difficulty
 *    and expected time are copied VERBATIM from the locked file.
 *  - "SOM" / "TOM" are expanded to "Strength of Materials" / "Theory of Machines"
 *    in `topic`; the locked abbreviation is preserved in `provenance.note`.
 *  - The locked file writes Q15's primary as "D3/D4". A scalar primary is
 *    required for the engine (05 §2.1), so D3 is primary and D4 moves to
 *    `secondarySignals` alongside D7 — all three signals are retained.
 *    This is proposal item DT-3 in AGENT_03_LOCKED_SET_V2_RELOCK_PROPOSAL.md.
 *  - `provenance` and `verificationStatus` encode the audit findings AUD-05/06
 *    so a consumer can tell verified stock from post-stock content.
 *
 * DO NOT EDIT THE QUESTION TEXT without an owner-approved re-lock (DEC-006)
 * followed by a fresh Sentinel pass (04 §2). Changing an option ORDER silently
 * changes the stored answer key.
 */

import type { Question, QuestionSetMeta, Signal } from "./types";
import { DIMENSION_MIN_SIGNALS, SIGNALS } from "./types";

export const QUESTION_SET_META: QuestionSetMeta = {
  setVersion: "locked-v1",
  lockedBy: "Product Owners (DEC-006)",
  lockedOn: "2026-12-07",
  decisionRef: "DEC-006",
  sourceFile: "03_QUESTIONS/DIAGNOSTIC_FINAL_15_LOCKED.md",
};

const SET_VERSION = QUESTION_SET_META.setVersion;

export const QUESTIONS: Question[] = [
  {
    id: "S1-C1",
    slot: 1,
    setVersion: SET_VERSION,
    style: "Technical concept",
    subject: "Mechanical",
    topic: "Thermodynamics",
    subtopic: "First law",
    difficulty: "E",
    expectedTimeSec: 45,
    isTimed: false,
    primarySignal: "D1",
    secondarySignals: [],
    confidenceAsked: false,
    prompt: "Which statement best expresses the First Law of Thermodynamics?",
    options: [
      { position: "A", text: "Heat always flows from cold to hot", isCorrect: false },
      {
        position: "B",
        text: "Energy cannot be created or destroyed, only converted (ΔU = Q − W)",
        isCorrect: true,
      },
      { position: "C", text: "Entropy of an isolated system always decreases", isCorrect: false },
      { position: "D", text: "Pressure is inversely proportional to volume", isCorrect: false },
    ],
    explanation: "First law = conservation of energy for a closed system: ΔU = Q − W.",
    provenance: { origin: "candidate", candidateId: "S1-C1" },
    verificationStatus: "audited",
  },

  {
    id: "S2-C2",
    slot: 2,
    setVersion: SET_VERSION,
    style: "Short numerical",
    subject: "Aptitude",
    topic: "Time & Work",
    subtopic: "Combined rate",
    difficulty: "E",
    expectedTimeSec: 50,
    isTimed: false,
    primarySignal: "D2",
    secondarySignals: ["D6"],
    confidenceAsked: false,
    prompt: "A completes a task in 10 days, B in 15 days. Together they finish in:",
    options: [
      { position: "A", text: "5 days", isCorrect: false },
      { position: "B", text: "6 days", isCorrect: true },
      { position: "C", text: "12 days", isCorrect: false },
      { position: "D", text: "25 days", isCorrect: false },
    ],
    explanation: "1/10 + 1/15 = 5/30 = 1/6 per day → 6 days.",
    provenance: {
      origin: "candidate",
      candidateId: "S2-C2",
      note: "Locked stem condenses the candidate wording ('Together they finish in'); meaning unchanged.",
    },
    verificationStatus: "audited",
  },

  {
    id: "S3-C1",
    slot: 3,
    setVersion: SET_VERSION,
    style: "Real-world scenario",
    subject: "Mechanical",
    topic: "Engineering Mechanics",
    subtopic: "Kinematics",
    difficulty: "M",
    expectedTimeSec: 60,
    isTimed: false,
    primarySignal: "D3",
    secondarySignals: ["D5"],
    confidenceAsked: false,
    prompt: "A car at 20 m/s brakes at 5 m/s² constant deceleration. Stopping distance ≈ ?",
    options: [
      { position: "A", text: "10 m", isCorrect: false },
      { position: "B", text: "40 m", isCorrect: true },
      { position: "C", text: "80 m", isCorrect: false },
      { position: "D", text: "200 m", isCorrect: false },
    ],
    explanation: "v² = u² + 2as → 0 = 400 + 2(−5)s → s = 40 m.",
    provenance: {
      origin: "candidate",
      candidateId: "S3-C1",
      note: "Locked stem condenses the candidate wording; values and options identical.",
    },
    verificationStatus: "audited",
  },

  {
    id: "S4-C1",
    slot: 4,
    setVersion: SET_VERSION,
    style: "Conceptual distinction",
    subject: "Mechanical",
    topic: "Strength of Materials",
    subtopic: "Stress–Strain",
    difficulty: "M",
    expectedTimeSec: 50,
    isTimed: false,
    primarySignal: "D1",
    secondarySignals: ["D4"],
    confidenceAsked: false,
    prompt: "The clearest distinction between stress and strain is:",
    options: [
      {
        position: "A",
        text: "Stress is internal resistance per area; strain is resulting deformation per unit length",
        isCorrect: true,
      },
      { position: "B", text: "They are the same quantity in different units", isCorrect: false },
      { position: "C", text: "Strain causes stress", isCorrect: false },
      { position: "D", text: "Stress is always larger than strain", isCorrect: false },
    ],
    explanation: "Stress σ = F/A (Pa); strain ε = ΔL/L (dimensionless). Cause vs effect.",
    provenance: { origin: "candidate", candidateId: "S4-C1", note: "Locked file abbreviates SOM." },
    verificationStatus: "audited",
  },

  {
    id: "S5-C2",
    slot: 5,
    setVersion: SET_VERSION,
    style: "Problem + confidence",
    subject: "Mechanical",
    topic: "Thermodynamics",
    subtopic: "Carnot",
    difficulty: "M",
    expectedTimeSec: 55,
    isTimed: false,
    primarySignal: "D1",
    secondarySignals: ["D7"],
    confidenceAsked: true,
    prompt: "A Carnot engine operates between 400 K and 300 K. Max efficiency is:",
    options: [
      { position: "A", text: "25%", isCorrect: true },
      { position: "B", text: "75%", isCorrect: false },
      { position: "C", text: "100%", isCorrect: false },
      { position: "D", text: "33.3%", isCorrect: false },
    ],
    explanation: "η = 1 − 300/400 = 0.25 = 25%.",
    provenance: {
      origin: "candidate",
      candidateId: "S5-C1",
      note:
        "ID COLLISION (AUD-05): the locked id is S5-C2, but the candidate file's S5-C2 is a " +
        "different question (SOM / Young's modulus, key A). This content belongs to S5-C1, " +
        "whose options were 25/33/75/43 — the locked option set is a post-audit revision. " +
        "The id is kept as locked so DEC-006 references stay stable; provenance carries the " +
        "truth. Proposal DT-1 covers renumbering vs keeping.",
    },
    verificationStatus: "re-audit-required",
  },

  {
    id: "S6-C1",
    slot: 6,
    setVersion: SET_VERSION,
    style: "Engineering application",
    subject: "Mechanical",
    topic: "Theory of Machines",
    subtopic: "Gear trains",
    difficulty: "M",
    expectedTimeSec: 55,
    isTimed: false,
    primarySignal: "D3",
    secondarySignals: ["D1"],
    confidenceAsked: false,
    prompt: "Driver gear 20 teeth, driven gear 40 teeth. Driven rotates:",
    options: [
      { position: "A", text: "Twice as fast", isCorrect: false },
      { position: "B", text: "Half as fast", isCorrect: true },
      { position: "C", text: "Same speed", isCorrect: false },
      { position: "D", text: "Four times as fast", isCorrect: false },
    ],
    explanation: "Speed ratio = 40/20 = 2 → driven turns at ½ driver speed.",
    provenance: {
      origin: "post-stock-unaudited",
      note:
        "Content does not exist anywhere in the 45-candidate stock (cited S6-C1 is Fluid " +
        "Mechanics / continuity, key C). Locked file abbreviates TOM.",
    },
    verificationStatus: "unaudited",
  },

  {
    id: "S7-C3",
    slot: 7,
    setVersion: SET_VERSION,
    style: "Logic / pattern",
    subject: "Reasoning",
    topic: "Syllogism",
    difficulty: "M",
    expectedTimeSec: 50,
    isTimed: false,
    primarySignal: "D4",
    secondarySignals: ["D2"],
    confidenceAsked: false,
    prompt: "All alloys are metals. Some metals are magnetic. Which MUST be true?",
    options: [
      { position: "A", text: "All alloys are magnetic", isCorrect: false },
      { position: "B", text: "Some alloys may be magnetic", isCorrect: true },
      { position: "C", text: "No alloys are magnetic", isCorrect: false },
      { position: "D", text: "All metals are alloys", isCorrect: false },
    ],
    explanation: "Only \"some may be\" follows safely; \"all\" over-generalises.",
    provenance: {
      origin: "post-stock-unaudited",
      note:
        "Content does not exist in the stock (cited S7-C3 is an A/B/C transitivity item, " +
        "key C). Ambiguity note AUD-13: 'MUST be true' with a 'may be' key.",
    },
    verificationStatus: "unaudited",
  },

  {
    id: "S8-C1",
    slot: 8,
    setVersion: SET_VERSION,
    style: "What would you do first?",
    subject: "Mechanical",
    topic: "Strength of Materials",
    subtopic: "Beam deflection",
    difficulty: "M",
    expectedTimeSec: 50,
    isTimed: false,
    primarySignal: "D5",
    secondarySignals: ["D9"],
    confidenceAsked: false,
    prompt: "Need beam deflection but forgot the formula. Best FIRST step?",
    options: [
      { position: "A", text: "Guess the closest formula", isCorrect: false },
      {
        position: "B",
        text: "Draw FBD, label loads/supports, note boundary conditions",
        isCorrect: true,
      },
      { position: "C", text: "Look up final answer", isCorrect: false },
      { position: "D", text: "Assume beam is rigid", isCorrect: false },
    ],
    explanation: "Establishing FBD + conditions is the correct decomposition.",
    provenance: {
      origin: "post-stock-unaudited",
      note:
        "Content does not exist in the stock (cited S8-C1 is a missing-information item, " +
        "E/45s). Locked file abbreviates SOM.",
    },
    verificationStatus: "unaudited",
  },

  {
    id: "S9-C1",
    slot: 9,
    setVersion: SET_VERSION,
    style: "Technical concept",
    subject: "Mechanical",
    topic: "Theory of Machines",
    subtopic: "Kinematic pairs",
    difficulty: "M",
    expectedTimeSec: 45,
    isTimed: false,
    primarySignal: "D1",
    secondarySignals: [],
    confidenceAsked: false,
    prompt: "A kinematic pair is:",
    options: [
      { position: "A", text: "Two gears meshing", isCorrect: false },
      {
        position: "B",
        text: "A joint between two links constraining relative motion",
        isCorrect: true,
      },
      { position: "C", text: "A pair of identical mechanisms", isCorrect: false },
      { position: "D", text: "Two pulleys on one shaft", isCorrect: false },
    ],
    explanation: "Two elements in contact permitting only specified relative motion.",
    provenance: {
      origin: "post-stock-unaudited",
      note:
        "Content does not exist in the stock (cited S9-C1 is Thermodynamics / enthalpy). " +
        "Ambiguity note AUD-13: option A is a valid EXAMPLE of a kinematic pair.",
    },
    verificationStatus: "unaudited",
  },

  {
    id: "S10-C2",
    slot: 10,
    setVersion: SET_VERSION,
    style: "Multi-step problem",
    subject: "Aptitude",
    topic: "Compound Interest",
    difficulty: "M",
    expectedTimeSec: 60,
    isTimed: false,
    primarySignal: "D5",
    secondarySignals: ["D6"],
    confidenceAsked: false,
    prompt: "₹10,000 at 10% p.a. compounded annually. CI after 2 years =",
    options: [
      { position: "A", text: "₹1,000", isCorrect: false },
      { position: "B", text: "₹2,000", isCorrect: false },
      { position: "C", text: "₹2,100", isCorrect: true },
      { position: "D", text: "₹1,900", isCorrect: false },
    ],
    explanation: "A = 10000×1.1² = 12,100; CI = 2,100.",
    provenance: {
      origin: "post-stock-unaudited",
      note:
        "Content does not exist in the stock. The cited S10-C2 (Profit & Loss) was itself " +
        "audit-flagged as having no correct option — so this item is a genuine improvement, " +
        "but it has never been verified.",
    },
    verificationStatus: "unaudited",
  },

  {
    id: "S11-C1",
    slot: 11,
    setVersion: SET_VERSION,
    style: "Unfamiliar scenario",
    subject: "Mechanical",
    topic: "Fluid Mechanics",
    subtopic: "Buoyancy (applied)",
    difficulty: "M",
    expectedTimeSec: 55,
    isTimed: false,
    primarySignal: "D3",
    secondarySignals: ["D4"],
    confidenceAsked: false,
    prompt: "A hot-air balloon rises because heated air inside is:",
    options: [
      { position: "A", text: "Denser, pushing up", isCorrect: false },
      { position: "B", text: "Less dense, so buoyancy exceeds weight", isCorrect: true },
      { position: "C", text: "Magnetically repelled", isCorrect: false },
      { position: "D", text: "Heavier, creating downward thrust", isCorrect: false },
    ],
    explanation: "Heated air is less dense; displaced cooler air's buoyant force > weight.",
    provenance: {
      origin: "post-stock-unaudited",
      note:
        "Content does not exist in the stock (cited S11-C1 is a frictionless-track energy item).",
    },
    verificationStatus: "unaudited",
  },

  {
    id: "S12-C1",
    slot: 12,
    setVersion: SET_VERSION,
    style: "Timed challenge",
    subject: "Aptitude",
    topic: "Percentage",
    subtopic: "Timed",
    difficulty: "E",
    expectedTimeSec: 20,
    isTimed: true,
    primarySignal: "D6",
    secondarySignals: ["D7"],
    confidenceAsked: true,
    prompt: "15% of 240 =",
    options: [
      { position: "A", text: "32", isCorrect: false },
      { position: "B", text: "36", isCorrect: true },
      { position: "C", text: "40", isCorrect: false },
      { position: "D", text: "24", isCorrect: false },
    ],
    explanation: "10% = 24; 5% = 12; total 36.",
    provenance: {
      origin: "candidate",
      candidateId: "S12-C1",
      note: "20 s is a TARGET, not a cap (Sentinel F-05, DEC-PENDING-2).",
    },
    verificationStatus: "audited",
  },

  {
    id: "S13-C1",
    slot: 13,
    setVersion: SET_VERSION,
    style: "Error-analysis",
    subject: "Mechanical",
    topic: "Thermodynamics",
    subtopic: "Carnot error",
    difficulty: "M",
    expectedTimeSec: 55,
    isTimed: false,
    primarySignal: "D8",
    secondarySignals: ["D4"],
    confidenceAsked: false,
    prompt:
      "Student computes Carnot efficiency between 127°C and 27°C as 1 − 27/127 ≈ 0.79. Wrong because:",
    options: [
      { position: "A", text: "Method correct", isCorrect: false },
      { position: "B", text: "Must use Kelvin: 1 − 300/400 = 0.25", isCorrect: true },
      { position: "C", text: "Should be 27/127 without subtracting from 1", isCorrect: false },
      { position: "D", text: "Efficiency can't exceed 50%", isCorrect: false },
    ],
    explanation: "Carnot needs absolute T: 400 K and 300 K → η = 0.25.",
    provenance: { origin: "candidate", candidateId: "S13-C1" },
    verificationStatus: "audited",
  },

  {
    id: "S14-C1",
    slot: 14,
    setVersion: SET_VERSION,
    style: "Learning-behaviour",
    subject: "Learning",
    topic: "Error recovery",
    difficulty: "E",
    expectedTimeSec: 40,
    isTimed: false,
    primarySignal: "D9",
    secondarySignals: ["D5"],
    confidenceAsked: false,
    prompt: "After getting a practice problem wrong, most effective next action:",
    options: [
      { position: "A", text: "Move on", isCorrect: false },
      { position: "B", text: "Review concept, re-solve it + a similar problem", isCorrect: true },
      { position: "C", text: "Memorise the answer", isCorrect: false },
      { position: "D", text: "Skip the topic", isCorrect: false },
    ],
    explanation: "Retrieval + elaboration is the evidence-backed durable-learning path.",
    provenance: { origin: "candidate", candidateId: "S14-C1" },
    verificationStatus: "audited",
  },

  {
    id: "S15-C1",
    slot: 15,
    setVersion: SET_VERSION,
    style: "Hard unfamiliar",
    subject: "Mechanical",
    topic: "Engineering Mechanics",
    subtopic: "Incline + friction",
    difficulty: "H",
    expectedTimeSec: 90,
    isTimed: false,
    primarySignal: "D3",
    secondarySignals: ["D4", "D7"],
    confidenceAsked: true,
    prompt:
      "A 10 kg block rests on a 30° incline (μ_s = 0.3). Minimum force parallel to the plane preventing it sliding down ≈ ? (g ≈ 10 m/s²)",
    options: [
      { position: "A", text: "0 N", isCorrect: false },
      { position: "B", text: "50 N", isCorrect: false },
      { position: "C", text: "25 N", isCorrect: true },
      { position: "D", text: "75 N", isCorrect: false },
    ],
    explanation:
      "Down-component = mg sin30 = 50 N. N = mg cos30 ≈ 86.6 N. Max static friction = " +
      "μ_s N = 0.3×86.6 ≈ 26 N. Net down = 50 − 26 ≈ 24 N → ≈25 N force up the plane " +
      "needed. Option C correct.",
    provenance: {
      origin: "candidate",
      candidateId: "S15-C1",
      note:
        "Sentinel F-01 fix applied (μ_s 0.5 → 0.3). Locked primary is 'D3/D4'; stored as " +
        "primary D3 + secondary [D4, D7] — proposal DT-3.",
    },
    verificationStatus: "audited",
  },
];

/* ==========================================================================
 * Lookups
 * ========================================================================== */

export const QUESTION_COUNT = QUESTIONS.length;

/** Slots that collect confidence — 5, 12, 15 only (DEC-007). */
export const CONFIDENCE_SLOTS: readonly number[] = QUESTIONS.filter(
  (q) => q.confidenceAsked,
).map((q) => q.slot);

const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
const BY_SLOT = new Map(QUESTIONS.map((q) => [q.slot, q]));

export function getQuestionById(id: string): Question | undefined {
  return BY_ID.get(id);
}

export function getQuestionBySlot(slot: number): Question | undefined {
  return BY_SLOT.get(slot);
}

/** Every dimension that a question bears on, primary first. */
export function signalsFor(q: Question): Signal[] {
  return [q.primarySignal, ...q.secondarySignals];
}

/** The keyed option. Throws if the item is malformed — validated at build time. */
export function correctOption(q: Question) {
  const opt = q.options.find((o) => o.isCorrect);
  if (!opt) throw new Error(`Question ${q.id} has no correct option`);
  return opt;
}

/**
 * Total item count per dimension (primary OR secondary).
 * Locked-v1 expectation: D1 5, D2 2, D3 4, D4 5, D5 4, D6 3, D7 3, D8 1, D9 2.
 */
export function dimensionCoverage(): Record<Signal, number> {
  const out = Object.fromEntries(SIGNALS.map((s) => [s, 0])) as Record<Signal, number>;
  for (const q of QUESTIONS) for (const s of signalsFor(q)) out[s] += 1;
  return out;
}

/**
 * Structural validation. Run this in CI and at app boot.
 * Returns a list of human-readable failures; empty means the set is well-formed.
 */
export function validateQuestionSet(qs: readonly Question[] = QUESTIONS): string[] {
  const errors: string[] = [];
  const seenIds = new Set<string>();
  const seenSlots = new Set<number>();

  if (qs.length !== 15) errors.push(`Expected 15 questions, found ${qs.length}`);

  for (const q of qs) {
    const tag = `${q.id} (slot ${q.slot})`;
    if (seenIds.has(q.id)) errors.push(`${tag}: duplicate id`);
    if (seenSlots.has(q.slot)) errors.push(`${tag}: duplicate slot`);
    seenIds.add(q.id);
    seenSlots.add(q.slot);

    if (q.setVersion !== QUESTION_SET_META.setVersion) {
      errors.push(`${tag}: setVersion '${q.setVersion}' != '${QUESTION_SET_META.setVersion}'`);
    }
    if (!Number.isInteger(q.slot) || q.slot < 1 || q.slot > 15) {
      errors.push(`${tag}: slot out of range`);
    }
    if (q.options.length !== 4) errors.push(`${tag}: expected 4 options, found ${q.options.length}`);
    const correct = q.options.filter((o) => o.isCorrect);
    if (correct.length !== 1) {
      errors.push(`${tag}: expected exactly 1 correct option, found ${correct.length}`);
    }
    const positions = q.options.map((o) => o.position).join("");
    if (positions !== "ABCD") errors.push(`${tag}: option positions must be A,B,C,D (got ${positions})`);
    if (q.options.some((o) => o.text.trim() === "")) errors.push(`${tag}: empty option text`);
    if (q.prompt.trim() === "") errors.push(`${tag}: empty prompt`);
    if (q.explanation.trim() === "") errors.push(`${tag}: empty explanation`);
    if (!["E", "M", "H"].includes(q.difficulty)) errors.push(`${tag}: bad difficulty`);
    if (!Number.isFinite(q.expectedTimeSec) || q.expectedTimeSec <= 0) {
      errors.push(`${tag}: expectedTimeSec must be > 0`);
    }
    if (q.secondarySignals.includes(q.primarySignal)) {
      errors.push(`${tag}: primary signal repeated in secondarySignals`);
    }
    if (q.secondarySignals.length > 2) errors.push(`${tag}: too many secondary signals`);
    if (!SIGNALS.includes(q.primarySignal)) errors.push(`${tag}: unknown primary signal`);
    if (q.provenance.origin === "candidate" && !q.provenance.candidateId) {
      errors.push(`${tag}: candidate provenance requires candidateId`);
    }
  }

  // Coverage: every dimension must clear its framework §3 floor.
  const coverage = Object.fromEntries(SIGNALS.map((s) => [s, 0])) as Record<Signal, number>;
  for (const q of qs) for (const s of signalsFor(q)) coverage[s] += 1;
  for (const s of SIGNALS) {
    if (coverage[s] < DIMENSION_MIN_SIGNALS[s]) {
      errors.push(
        `dimension ${s}: only ${coverage[s]} item(s), below floor ${DIMENSION_MIN_SIGNALS[s]}`,
      );
    }
  }

  // DEC-007: confidence on slots 5, 12, 15 only.
  const confSlots = qs.filter((q) => q.confidenceAsked).map((q) => q.slot).sort((a, b) => a - b);
  if (confSlots.join(",") !== "5,12,15") {
    errors.push(`confidence slots must be 5,12,15 (DEC-007); found ${confSlots.join(",")}`);
  }

  // Q12 is the only timed item and carries the 20 s target.
  if (qs.filter((q) => q.isTimed).length !== 1) errors.push("exactly one timed item expected (slot 12)");

  return errors;
}
