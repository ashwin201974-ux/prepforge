/**
 * PrepForge — canonical diagnostic types
 * ---------------------------------------------------------------------------
 * Derived from:
 *  - 07_ENGINEERING/MVP_TECHNICAL_ARCHITECTURE.md §5 (data model), §6 (Question)
 *  - 05_INTELLIGENCE/LEARNER_PROFILE_ENGINE_V1.md §2.1 (per-question signal),
 *    §2.2 (aggregations), §2.3 (time ratio), §2.4 (calibration), §2.5 (readiness)
 *  - 02_ASSESSMENT/LEARNING_DIAGNOSTIC_FRAMEWORK.md §3 (9 dimensions + floors)
 *
 * Owner: Agent 03 (Forge) for question-shaped types; Agent 05 (Cortex) for the
 * engine-shaped types. This file exists so the field contract is explicit BEFORE
 * the MVP build — see 03_QUESTIONS/AGENT_03_LOCKED_SET_IMPLEMENTATION_AUDIT.md §8.
 *
 * No runtime dependencies. Safe to import from server or client code.
 */

/* ==========================================================================
 * 1. Dimensions (framework §3)
 * ========================================================================== */

/** The nine directly-measured dimensions. Consistency is derived, not a signal. */
export type Signal = "D1" | "D2" | "D3" | "D4" | "D5" | "D6" | "D7" | "D8" | "D9";

export const SIGNALS: readonly Signal[] = [
  "D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8", "D9",
] as const;

/** Human-readable labels. Never shown to the learner during the diagnostic
 *  (framework §4: "the diagnostic never shows dimension labels"). */
export const DIMENSION_LABELS: Record<Signal, string> = {
  D1: "Conceptual knowledge",
  D2: "Quantitative reasoning",
  D3: "Applied transfer",
  D4: "Reasoning & pattern recognition",
  D5: "Problem decomposition",
  D6: "Efficiency",
  D7: "Confidence calibration",
  D8: "Error recognition",
  D9: "Learning strategy",
};

/**
 * Minimum distinct items before a dimension may support ANY claim
 * (framework §3). For dimensions whose floor is a range (D5, D8, D9) the
 * lower bound is used, so the dimension stays usable; any claim resting on a
 * single item must be rendered with an explicit "single item" caveat by the UI.
 */
export const DIMENSION_MIN_SIGNALS: Record<Signal, number> = {
  D1: 3, D2: 2, D3: 2, D4: 2, D5: 1, D6: 3, D7: 3, D8: 1, D9: 1,
};

/* ==========================================================================
 * 2. Item primitives
 * ========================================================================== */

export type Difficulty = "E" | "M" | "H";
export type OptionPosition = "A" | "B" | "C" | "D";

/** blueprint §8 / framework §5 — three options only. */
export type ConfidenceLevel = "high" | "mid" | "low";

export interface QuestionOption {
  position: OptionPosition;
  text: string;
  isCorrect: boolean;
}

/**
 * Provenance for the audit trail.
 * The implementation audit (2026-12-08) found 7 of 15 locked items citing a
 * candidate ID that holds a different question — AUD-05. Recording origin
 * explicitly is what prevents that recurring (risk R5).
 */
export interface Provenance {
  /** "candidate" = traced to a specific ID in DIAGNOSTIC_CANDIDATES_V1.md.
   *  "post-stock-unaudited" = authored after the 45-candidate stock was audited,
   *  so it has never passed Sentinel C1–C10. */
  origin: "candidate" | "post-stock-unaudited";
  /** The true originating candidate ID, when origin === "candidate". */
  candidateId?: string;
  /** Free-text note where locked text deviates from the candidate text. */
  note?: string;
}

/** Whether Agent 04 has verified THIS text (not merely the cited ID). */
export type VerificationStatus = "audited" | "re-audit-required" | "unaudited";

export interface Question {
  /** Stable identity. Equals the locked candidate code (e.g. "S15-C1"). */
  id: string;
  /** 1..15. Never rely on array order for scoring — see AUD-01. */
  slot: number;
  /** Must match `QuestionSetMeta.setVersion` so profiles stay comparable. */
  setVersion: string;
  /** Item style label (framework §7 slot table). */
  style: string;
  subject: string;
  topic: string;
  subtopic?: string;
  difficulty: Difficulty;
  /** Authored solving time in seconds. Q12 is a 20 s *target* (Sentinel F-05). */
  expectedTimeSec: number;
  /** Q12 only — the item is presented as a timed challenge. */
  isTimed: boolean;
  primarySignal: Signal;
  /** Empty for single-signal items. Q15 ("D3/D4" in the locked file) carries D4 here. */
  secondarySignals: Signal[];
  /** True on slots 5, 12, 15 only (DEC-007). */
  confidenceAsked: boolean;
  prompt: string;
  options: QuestionOption[];
  /** Shown in the practice loop, never during the diagnostic (audit D6). */
  explanation: string;
  provenance: Provenance;
  verificationStatus: VerificationStatus;
}

export interface QuestionSetMeta {
  setVersion: string;
  lockedBy: string;
  lockedOn: string;
  decisionRef: string;
  sourceFile: string;
}

/* ==========================================================================
 * 3. Responses (05 §2.1 superset)
 * ========================================================================== */

export interface Response {
  /** Question identity — NOT an array index. */
  qid: string;
  slot: number;
  selected: OptionPosition;
  correct: boolean;
  /** Measured from item render to OPTION SELECTION, not to "Next".
   *  Confidence items must stop the clock at option click, otherwise the
   *  confidence prompt is charged to response time (audit R6). */
  timeMs: number;
  expectedMs: number;
  confidence: ConfidenceLevel | null;
  difficulty: Difficulty;
  primary: Signal;
  secondarySignals: Signal[];
}

/* ==========================================================================
 * 4. Objective evidence (05 §2.2–§2.5, §4)
 * ========================================================================== */

export interface DimensionEvidence {
  signal: Signal;
  /** Distinct items bearing on this dimension (primary OR secondary). */
  n: number;
  correct: number;
  acc: number;
  /** True when n < DIMENSION_MIN_SIGNALS[signal] — no claim may be made. */
  underSampled: boolean;
}

export type TimeClass =
  | "EFFICIENT"
  | "NORMAL"
  | "SPEED_GAP"
  | "CAREFUL_HARD"
  | "SLOW_WRONG"
  | "NO_EVIDENCE";

export interface ItemTiming {
  qid: string;
  slot: number;
  ratio: number;
  classification: TimeClass;
  difficulty: Difficulty;
  correct: boolean;
}

export type CalibrationFlag =
  | "overconfidence_pattern"
  | "underconfidence_pattern"
  | "mixed/insufficient";

export interface CalibrationSummary {
  itemsAnswered: number;
  overconfidentWrong: number;
  underconfidentCorrect: number;
  flag: CalibrationFlag;
}

export type GapType =
  | "knowledge_gap"
  | "application_gap"
  | "speed_gap"
  | "consistency_gap";

/** A single diagnostic may only ever produce a PROBABLE gap (framework §9, 05 §3). */
export interface ProbableGap {
  type: GapType;
  area: string;
  /** The objective metric that produced it — required by 05 §7.1. */
  evidence: string;
  confidence: "probable";
}

export interface Readiness {
  /** null when the evidence gate fails (05 §2.5 / F-R1). Never a guess. */
  value: number | null;
  gatePassed: boolean;
  reason: string;
}

export interface ObjectiveEvidence {
  schemaVersion: string;
  setVersion: string;
  answered: number;
  correct: number;
  accuracy: number;
  dimensions: DimensionEvidence[];
  timings: ItemTiming[];
  calibration: CalibrationSummary;
  /** Derived consistency index — null until >= 2 hard-tier items exist (F-R2). */
  consistencyDrop: number | null;
  gaps: ProbableGap[];
  /** Computed but NOT displayed in the MVP (DEC-PENDING-2). */
  readiness: Readiness;
}
