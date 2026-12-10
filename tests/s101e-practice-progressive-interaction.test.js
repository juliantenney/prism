/**
 * Progressive interaction requirements retained on Practice sibling prompts (Sprint 109 M4).
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const sibling = require("../lib/practice-sibling-prompts.js");

test("progressive interaction: study flow may place explanation before or after attempt", () => {
  const dla = sibling.buildDesignLearningActivitiesPrompt();
  assert.match(dla, /Do not force attempt-before-explanation/);
  assert.match(dla, /Do not force explanation-before-attempt/);
  assert.match(dla, /learner_study_flow/);
});

test("progressive interaction: Design Page does not redesign activity surfaces", () => {
  const dp = sibling.buildDesignPagePrompt();
  assert.match(dp, /Do not redesign the activities|do not redesign/i);
  assert.doesNotMatch(dp, /Construct Learning Sequence/);
});
