/**
 * Control-led justification retained on Practice sibling prompts (Sprint 109 M4).
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const sibling = require("../lib/practice-sibling-prompts.js");

test("control-led justification remains in DLA and GAM Practice prompts", () => {
  const dla = sibling.buildDesignLearningActivitiesPrompt();
  const gam = sibling.buildGenerateActivityMaterialsPrompt();
  assert.match(dla, /control-led/i);
  assert.match(gam, /control-led|justification/i);
  assert.match(dla, /single_select|selection/);
});
