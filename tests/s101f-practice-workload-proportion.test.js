/**
 * Practice workload economy retained via shared principles on sibling prompts (Sprint 109 M4).
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const sibling = require("../lib/practice-sibling-prompts.js");
const principles = require("../lib/workload-authoring-principles.js");

test("Practice prompts carry shared workload principles", () => {
  const dla = sibling.buildDesignLearningActivitiesPrompt();
  const heading = principles.PROMPT_HEADING || "Shared workload principles";
  assert.ok(
    dla.includes(heading) || /workload|duration|charge the cognition/i.test(dla),
    "Practice DLA carries workload guidance"
  );
});
