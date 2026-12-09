#!/usr/bin/env node
/**
 * PrepForge — synthetic learner validation run.
 *
 * Runs every fixture from tests/fixtures/synthetic-learners.js through the
 * deterministic engine, prints a Markdown summary table, and writes the full
 * outcome set to 07_ENGINEERING/validation/scoring-validation.json.
 *
 * Why: the engine's behaviour under adversarial input should be reproducible
 * by anyone (Agent 08, owners) without reading the code or trusting a report.
 *
 * Run: npm run validate:learners
 *      node scripts/validate-learners.mjs --json   (machine output only)
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { LEARNERS, MID_CONFIDENCE_PROBE } from "../tests/fixtures/synthetic-learners.js";
import { scoreDiagnostic } from "../src/lib/scoring.js";
import { QUESTIONS, SET_VERSION } from "../src/lib/questions.js";

const bySlot = new Map(QUESTIONS.map((q) => [q.slot, q]));

export function responsesFor(learner) {
  const answered = learner.answeredSlots ?? 15;
  const rows = [];
  for (let slot = 1; slot <= answered; slot += 1) {
    const q = bySlot.get(slot);
    const ratio = learner.ratioBySlot?.[slot] ?? learner.ratio ?? 1;
    const row = {
      slot,
      correct: !learner.wrongSlots.includes(slot),
      timeMs: Math.round(q.expectedTimeSec * 1000 * ratio),
      confidence: q.requiresConfidence ? (learner.confidence?.[slot] ?? "mid") : null,
    };
    rows.push(row);
  }
  return rows;
}

export function runLearner(learner) {
  const responses = responsesFor(learner);
  const result = scoreDiagnostic({ sessionId: `validation-${learner.id}`, setVersion: SET_VERSION, responses });
  const correct = responses.filter((r) => r.correct).length;
  return {
    id: learner.id,
    name: learner.name,
    source: learner.sourceRef,
    input: {
      answered: responses.length,
      correct: responses.filter((r) => r.correct).length,
      ratio: learner.ratio,
    },
    outcome: {
      complete: result.complete,
      hasProfile: result.profile !== null,
      answered: result.answered,
      correct,
      accuracy: responses.length ? correct / responses.length : 0,
      readiness: result.readiness,
      calibration: result.evidence?.objective.calibration.flag ?? null,
      dimension: result.evidence?.objective.dimension ?? null,
      topicAccuracy: result.evidence?.objective.topic_accuracy ?? null,
      time: result.evidence?.objective.time ?? null,
      gaps: (result.evidence?.objective.gaps ?? []).map((g) => g.type),
      strengths: (result.profile?.strengths ?? []).map((s) => s.area),
      probableGaps: (result.profile?.probable_gaps ?? []).map((g) => ({ area: g.area, type: g.type })),
      developing: (result.profile?.developing ?? []).map((d) => d.area),
      practice: (result.profile?.recommended_practice ?? []).map((p) => ({ area: p.area, mode: p.mode })),
      calibrationNote: result.profile?.calibration_note ?? null,
      disclaimer: result.profile?.disclaimer ?? null,
    },
  };
}

function mdCell(value) {
  if (value === null || value === undefined) return "—";
  return String(value).replace(/\|/g, "\\|");
}

function toMarkdown(rows) {
  const head = [
    "| Learner | Input | Readiness (internal) | Calibration | Engine gaps | Learner-facing gaps | Strengths | Practice mode |",
    "|---|---|---|---|---|---|---|---|",
  ];
  const body = rows.map((r) => {
    const o = r.outcome;
    const modes = [...new Set(o.practice.map((p) => p.mode))].join(", ") || "—";
    const input = `${r.input.correct}/${r.input.answered}${o.complete ? "" : " (incomplete)"}`;
    return `| ${r.id} | ${input} · ratio ${r.input.ratio} | ${
      o.readiness === null ? "null (gated)" : o.readiness
    } | ${mdCell(o.calibration)} | ${o.gaps.join(", ") || "none"} | ${o.probableGaps.length} | ${
      o.strengths.length
    } | ${mdCell(modes)} |`;
  });
  return [...head, ...body].join("\n");
}

const results = [...LEARNERS, MID_CONFIDENCE_PROBE].map(runLearner);

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(results, null, 2));
} else {
  console.log("# Synthetic learner validation\n");
  console.log(toMarkdown(results));
  console.log("\n## Detail\n");
  for (const r of results) {
    const o = r.outcome;
    console.log(`### ${r.id} — ${r.name}`);
    console.log(`- input: ${r.input.correct}/${r.input.answered} correct, ratio ${r.input.ratio}`);
    console.log(`- readiness (internal, never returned): ${o.readiness === null ? "null (gated)" : o.readiness}`);
    console.log(`- calibration: ${o.calibration ?? "n/a"} — ${o.calibrationNote ?? "n/a"}`);
    console.log(`- gaps: ${o.gaps.join(", ") || "none"}`);
    console.log(`- strengths: ${o.strengths.join(", ") || "none"}`);
    console.log(`- probable gaps: ${o.probableGaps.map((g) => g.area).join(", ") || "none"}`);
    console.log(`- developing: ${o.developing.join(", ") || "none"}`);
    console.log(`- practice: ${o.practice.map((p) => `${p.area} (${p.mode})`).join("; ") || "none"}`);
    console.log("");
  }
}

const outDir = fileURLToPath(new URL("../07_ENGINEERING/validation/", import.meta.url));
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}scoring-validation.json`, `${JSON.stringify(results, null, 2)}\n`);
console.error(`\nwrote 07_ENGINEERING/validation/scoring-validation.json (${results.length} learners)`);
