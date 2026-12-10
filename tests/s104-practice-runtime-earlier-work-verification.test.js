/**
 * Runtime earlier-work guidance retired with the Practice overlay.
 * Enduring study-flow and material placement stay on sibling prompts (Sprint 109 M4).
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const sibling = require("../lib/practice-sibling-prompts.js");

test("Practice DLA and GAM no longer inject the retired earlier-work overlay", () => {
  const dla = sibling.buildDesignLearningActivitiesPrompt();
  const gam = sibling.buildGenerateActivityMaterialsPrompt();
  assert.doesNotMatch(dla, /Runtime-provided earlier learner work/);
  assert.doesNotMatch(gam, /Runtime-provided earlier learner work/);
  assert.match(dla, /learner_study_flow/);
});
