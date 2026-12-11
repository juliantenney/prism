/**
 * Stage 1 Situation handoff: generation prompt must match the authoritative
 * string schema for prior_learner_work.earlier_work / how_used.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const prompts = require("../lib/situated-task-sibling-prompts.js");
const assemble = require("../lib/situated-task-assemble.js");

function baseSituation(handoff) {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "situation",
    purpose: {
      learning_intent: "Judge evidence in situ.",
      activity_rationale: "Judgement develops through doing."
    },
    learner_context: "Undergraduate students with workplace access.",
    authentic_opportunity: "Observe two live handovers.",
    constraints: "Agreed access only.",
    product_fit: "situated_task",
    handoff: handoff
  };
}

test("progressive Situation prompt requires string earlier_work/how_used and shows a valid example", () => {
  const situation = prompts.resolveTemplate("situation", { progressive: true });
  assert.match(situation, /earlier_work and how_used are both required non-empty strings/);
  assert.match(situation, /not arrays, not objects/);
  assert.match(
    situation,
    /"kind": "prior_learner_work"/
  );
  assert.match(
    situation,
    /"earlier_work": "The investigation question and plan designed in the preceding Learning Journey experience"/
  );
  assert.match(
    situation,
    /"how_used": "Learners bring that question and plan forward and carry out the investigation against them/
  );
  assert.doesNotMatch(situation, /earlier_work":\s*\[/);
});

test("validation accepts string prior_learner_work handoff and rejects array earlier_work", () => {
  const ok = assemble.validateSituationPartial(
    baseSituation({
      kind: "prior_learner_work",
      earlier_work: "The investigation question and plan from the preceding experience",
      how_used: "Learners carry out the investigation against that prior plan"
    })
  );
  assert.equal(ok.ok, true, String((ok.errors || []).join("; ")));

  const arrayHandoff = assemble.validateSituationPartial(
    baseSituation({
      kind: "prior_learner_work",
      earlier_work: [
        {
          dependency_kind: "prior_learner_artefact",
          source: "preceding experience",
          artefact: "investigation question and plan"
        }
      ],
      how_used: "Learners carry out the investigation against that prior plan"
    })
  );
  assert.equal(arrayHandoff.ok, false);
  assert.ok(
    (arrayHandoff.errors || []).some((err) => err === "handoff.earlier_work required"),
    String((arrayHandoff.errors || []).join("; "))
  );
});
