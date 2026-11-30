"use strict";

/**
 * Sprint 104 — Practice GAM verification recognises declared incoming artefact references
 * ({commission_id}.{elicitation_id}) as runtime-provided by the assembled Learning Journey shell,
 * while continuing to verify genuine material completeness.
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const repoRoot = path.join(__dirname, "..");
const reviewLib = require(path.join(repoRoot, "lib", "gam-operational-suitability-review.js"));
const contracts = require(path.join(repoRoot, "lib", "ld-practice-presentation-contracts.js"));

function dlaWithIncoming() {
  return {
    activities: [
      {
        activity_id: "A1",
        learner_task: "1. Re-read your earlier response.\n2. Evaluate it against the criteria.",
        expected_output: "A revised judgement.",
        task_material_decision: { task_input_material_ids: ["A1-M1", "A1-M2"] },
        required_materials: [
          {
            material_id: "A1-M1",
            material_type: "text",
            purpose: "Present the learner's earlier contribution comm_9.E9 for review.",
            specification: "Displays the learner-authored response bound to comm_9.E9."
          },
          {
            material_id: "A1-M2",
            material_type: "scenario",
            purpose: "Supply the case the learner evaluates.",
            specification: "One self-contained case with all figures."
          }
        ]
      }
    ]
  };
}

function gam() {
  return {
    activities: [
      {
        activity_id: "A1",
        materials: [
          { material_id: "A1-M1", material_type: "text", activity_id: "A1", title: "Your earlier response", body_format: "markdown", body: "Review your earlier response." },
          { material_id: "A1-M2", material_type: "scenario", activity_id: "A1", title: "Case", body_format: "markdown", body: "Case summary." }
        ]
      }
    ]
  };
}

test("review prompt states the runtime-provided division of responsibility", () => {
  const prompt = reviewLib.buildReviewPrompt(dlaWithIncoming(), gam());
  assert.match(prompt, /Runtime-provided earlier learner work/);
  assert.match(prompt, /assembled Learning Journey shell/);
  assert.match(prompt, /does not present the learner's actual wording/);
  assert.match(prompt, /does not establish a binding/);
});

test("review prompt annotates only the material that names a declared reference", () => {
  const prompt = reviewLib.buildReviewPrompt(dlaWithIncoming(), gam());
  const lines = prompt.split("\n").filter((l) => /^runtime_provided_artefacts:/.test(l));
  assert.equal(lines.length, 1, "exactly one material carries the annotation");
  assert.match(lines[0], /comm_9\.E9/);
});

test("completeness of every other particular is still verified", () => {
  const prompt = reviewLib.buildReviewPrompt(dlaWithIncoming(), gam());
  assert.match(prompt, /Still judge every other particular/);
  assert.match(prompt, /sufficiency/i);
  assert.match(prompt, /model completeness|incomplete_model/i);
  // The exemption does not remove the failing verdict path for a genuinely insufficient material.
  const obligations = reviewLib.collectObligations(dlaWithIncoming());
  const fingerprint = reviewLib.fingerprintGamMaterials(dlaWithIncoming(), gam());
  const failing = JSON.stringify({
    artifact_type: "gam_operational_suitability_review",
    schema_version: "1.0.0",
    gam_fingerprint: fingerprint,
    verdicts: obligations.map((o) => ({
      activity_id: o.activity_id,
      material_id: o.material_id,
      suitable: o.material_id !== "A1-M2",
      failure_class: o.material_id === "A1-M2" ? "insufficiency" : "none",
      reason: o.material_id === "A1-M2" ? "Case omits the figures the task needs." : ""
    }))
  });
  assert.equal(reviewLib.evaluateReviewGate(dlaWithIncoming(), gam(), failing).accepted, false);
});

test("no annotation when no reference is declared", () => {
  const without = dlaWithIncoming();
  without.activities[0].required_materials[0].purpose = "Present the learner's earlier contribution for review.";
  without.activities[0].required_materials[0].specification = "Displays the learner-authored response.";
  const prompt = reviewLib.buildReviewPrompt(without, gam());
  assert.equal(/^runtime_provided_artefacts:/m.test(prompt), false);
});

test("Practice DLA contract: earlier work is not commissioned, copied or bound", () => {
  const block = contracts.buildPracticePresentationContractBlock("dla");
  assert.match(block, /Runtime-provided earlier learner work/);
  assert.match(block, /displayed read-only at runtime by the assembled Learning Journey shell/);
  assert.match(block, /do not give it response_fulfilment or artefact_elicitation_id/);
  assert.match(block, /Never expose \{commission_id\}\.\{elicitation_id\} identifiers/);
});

test("Practice GAM contract: no invented wording or binding, other completeness retained", () => {
  const block = contracts.buildPracticePresentationContractBlock("gam");
  assert.match(block, /Never invent, reconstruct, paraphrase or placeholder the learner's earlier wording/);
  assert.match(block, /do not invent a binding/);
  assert.match(block, /does not relax any other completeness requirement/);
});

test("other Practice stages do not carry the runtime-provided block", () => {
  ["episode_plan", "learning_sequence", "design_page"].forEach((stage) => {
    assert.equal(
      /Runtime-provided earlier learner work/.test(contracts.buildPracticePresentationContractBlock(stage)),
      false,
      stage
    );
  });
});
