/**
 * Sprint 109 M5 — Practice Episode Plan precedes overlay.
 * Analyse may place guided_practice before guided_inquiry; evaluate may place
 * guided_reasoning before guided_inquiry. Shared Interactive grammar unchanged.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const grammar = require(path.join(repoRoot, "lib", "episode-plan-v1-archetype-grammar.js"));
const practiceEp = require(path.join(repoRoot, "lib", "practice-episode-plan.js"));

const C1_ANALYSE_SEQUENCE = [
  "orientation",
  "observation",
  "explanation",
  "worked_thinking",
  "guided_practice",
  "guided_inquiry",
  "verification",
  "transition"
];

const EVALUATE_REASONING_BEFORE_INQUIRY = [
  "worked_thinking",
  "guided_reasoning",
  "guided_inquiry",
  "verification"
];

test("shared Interactive analyse grammar still rejects practice before inquiry", () => {
  const analyse = grammar.getArchetypeGrammar("analyse");
  assert.ok(
    analyse.precedes.some(function (pair) {
      return pair[0] === "guided_inquiry" && pair[1] === "guided_practice";
    })
  );
  const result = grammar.validateSequenceAgainstGrammar("analyse", C1_ANALYSE_SEQUENCE);
  assert.equal(result.valid, false);
  assert.ok(
    result.violations.some(function (v) {
      return (
        v.code === "PRECEDES_VIOLATION" &&
        /guided_inquiry must appear before guided_practice/.test(String(v.detail || ""))
      );
    }),
    JSON.stringify(result.violations)
  );
});

test("shared Interactive evaluate grammar still rejects reasoning before inquiry", () => {
  const evaluate = grammar.getArchetypeGrammar("evaluate");
  assert.ok(
    evaluate.precedes.some(function (pair) {
      return pair[0] === "guided_inquiry" && pair[1] === "guided_reasoning";
    })
  );
  const result = grammar.validateSequenceAgainstGrammar(
    "evaluate",
    EVALUATE_REASONING_BEFORE_INQUIRY
  );
  assert.equal(result.valid, false);
  assert.ok(
    result.violations.some(function (v) {
      return (
        v.code === "PRECEDES_VIOLATION" &&
        /guided_inquiry must appear before guided_reasoning/.test(String(v.detail || ""))
      );
    }),
    JSON.stringify(result.violations)
  );
});

test("Practice overlay accepts the C1 analyse sequence that Interactive rejects", () => {
  const effective = practiceEp.getEffectivePracticeArchetypeGrammar("analyse", grammar);
  assert.ok(
    !effective.precedes.some(function (pair) {
      return pair[0] === "guided_inquiry" && pair[1] === "guided_practice";
    })
  );
  const result = practiceEp.validatePracticeSequenceAgainstGrammar(
    "analyse",
    C1_ANALYSE_SEQUENCE,
    grammar
  );
  assert.equal(result.valid, true, JSON.stringify(result.violations));
});

test("Practice overlay permits evaluate guided_reasoning before guided_inquiry", () => {
  const effective = practiceEp.getEffectivePracticeArchetypeGrammar("evaluate", grammar);
  assert.ok(
    !effective.precedes.some(function (pair) {
      return pair[0] === "guided_inquiry" && pair[1] === "guided_reasoning";
    })
  );
  const result = practiceEp.validatePracticeSequenceAgainstGrammar(
    "evaluate",
    EVALUATE_REASONING_BEFORE_INQUIRY,
    grammar
  );
  assert.equal(result.valid, true, JSON.stringify(result.violations));
});

test("Practice EP capture validation accepts the C1 analyse beats", () => {
  const shell = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "C1 residuals practice",
    audience: "Learners",
    page_profile: { profile_type: "learner" },
    assembly_state: { enriched_by: ["episode_plan"], current_stage: "episode_plan" },
    page_synthesis: {},
    learning_outcomes: [
      {
        id: "LO1",
        statement: "Interpret a residual for a household relative to the fitted line."
      }
    ],
    episode_plans: [
      {
        activity_id: "A1",
        mapped_learning_outcome_ids: ["LO1"],
        episode_plan: {
          archetype: "analyse",
          beats: C1_ANALYSE_SEQUENCE.map(function (fn) {
            return { function: fn };
          })
        }
      }
    ],
    activities: [
      {
        activity_id: "A1",
        title: "Residuals from the household scatterplot",
        learning_outcome_ids: ["LO1"],
        learner_task: "—",
        expected_output: "—",
        activity_preamble: "—",
        required_materials: [],
        materials: [],
        episode_plan: {
          archetype: "analyse",
          beats: C1_ANALYSE_SEQUENCE.map(function (fn) {
            return { function: fn };
          })
        }
      }
    ],
    source_artefacts: [
      {
        artefact_type: "learning_outcomes",
        source_label: "Authoritative commissioned learning outcomes",
        role: "structural"
      }
    ],
    generation_notes: {
      validation: {
        activity_coverage: "shell_only",
        material_coverage: "pending_gam",
        episode_plan_attachment: "attached",
        self_containment: "shell_only",
        schema_compliance: "episode_plan_boundary",
        known_issues: []
      }
    }
  };

  const check = practiceEp.validatePracticeEpisodePlanCapture(shell, { grammarMod: grammar });
  assert.equal(check.ok, true, JSON.stringify(check.errors));
});

test("Practice grammar prompt lists effective precedes, not the dropped peer pairs", () => {
  const summary = practiceEp.formatPracticeGrammarSummary(grammar);
  assert.match(summary, /precedes=\[/);
  assert.match(summary, /cardinality=\[/);
  assert.match(summary, /phases=\[/);
  assert.doesNotMatch(summary, /guided_inquiry before guided_practice/);
  assert.doesNotMatch(summary, /guided_inquiry before guided_reasoning/);
  assert.match(summary, /worked_thinking before guided_inquiry/);
  assert.doesNotMatch(
    summary,
    /explanation\/worked examples\/criteria before practice\/inquiry\/performance/
  );
});
