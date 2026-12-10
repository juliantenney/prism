/**
 * Editorial opening image retained on Practice Design Page sibling prompt (Sprint 109 M4).
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const sibling = require("../lib/practice-sibling-prompts.js");

test("Practice Design Page requires editorial opening image generate", () => {
  const dp = sibling.buildDesignPagePrompt();
  assert.match(dp, /editorial_opening_image is required/);
  assert.match(dp, /decision generate/);
});
