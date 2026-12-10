/**
 * Sprint 109 M5 — Practice GAM material activity_id ownership.
 * Prompt/contract strengthening only; validation unchanged.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const sibling = require("../lib/practice-sibling-prompts.js");
const { loadPrismAppJsTestApi, DEFAULT_LIBS } = require("./prism-vm-lib-bootstrap.js");

function boot() {
  return loadPrismAppJsTestApi({ libs: DEFAULT_LIBS.slice() });
}

function practiceWf() {
  return {
    product: "practice",
    startingPoint: "generate_from_topic",
    goal: "Practice stop",
    desiredOutputs: "Practice learner page",
    selectedDomains: ["learning-design"],
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true }
  };
}

function step(id, title) {
  return { canonical_step_id: id, canonical_title: title, title: title };
}

test("Practice GAM output contract requires material activity_id matching the enclosing activity", () => {
  const gam = sibling.buildGenerateActivityMaterialsPrompt();

  assert.match(gam, /Material ownership:/i);
  assert.match(
    gam,
    /every materials\[\] row MUST carry a non-empty activity_id that exactly matches its enclosing activities\[\]\.activity_id/i
  );
  assert.match(gam, /Do not omit activity_id on material rows/i);
  assert.match(gam, /Minimal canonical material-ownership shape:/i);
  assert.match(gam, /"activity_id": "A1"/);
  assert.match(
    gam,
    /"materials": \[\s*\{\s*"material_id": "A1-M1"[\s\S]*?"activity_id": "A1"/
  );
  assert.match(
    gam,
    /Pre-emission consistency check:[\s\S]*each material\.activity_id exactly equals its enclosing activity's activity_id/i
  );
  assert.match(
    gam,
    /Reject any material row that omits activity_id or points at a different activity/i
  );
});

test("assembled Practice GAM runtime prompt retains material activity_id ownership example and check", () => {
  const { api } = boot();
  const practiceGam = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_generate_activity_materials", "Generate Activity Materials"),
    practiceWf(),
    {}
  );

  assert.match(practiceGam, /Practice local instructional design/);
  assert.match(
    practiceGam,
    /every materials\[\] row MUST carry a non-empty activity_id that exactly matches its enclosing activities\[\]\.activity_id/i
  );
  assert.match(practiceGam, /Minimal canonical material-ownership shape:/i);
  assert.match(practiceGam, /Pre-emission consistency check:/i);
  assert.match(
    practiceGam,
    /"material_id": "A1-M1"[\s\S]*?"activity_id": "A1"[\s\S]*?"material_id": "A1-M2"[\s\S]*?"activity_id": "A1"/
  );
});
