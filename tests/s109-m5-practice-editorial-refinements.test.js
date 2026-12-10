/**
 * Sprint 109 M5 — Practice editorial refinements after integrated heteroscedasticity QA.
 * Prompt/guidance only; no regeneration and no validator weakening.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const sibling = require("../lib/practice-sibling-prompts.js");
const typography = require("../lib/ld-learner-facing-prose-typography.js");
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

test("Practice DLA and GAM prompts require instructional distinctness, heading economy, and editorial economy", () => {
  const dla = sibling.buildDesignLearningActivitiesPrompt();
  const gam = sibling.buildGenerateActivityMaterialsPrompt();

  [dla, gam].forEach((body) => {
    assert.match(body, /Instructional distinctness/i);
    assert.match(body, /each must make a distinct contribution/i);
    assert.match(body, /Heading economy/i);
    assert.match(body, /do not repeat the same learner-facing heading/i);
    assert.match(body, /Editorial economy/i);
    assert.match(body, /concise, purposeful explanations and feedback/i);
    assert.match(body, /Do not impose arbitrary word limits/i);
    assert.match(body, /Markdown italics/i);
  });

  assert.match(dla, /learner_study_flow/);
  assert.match(dla, /action is the learner-facing instruction/i);
  assert.match(gam, /body may hold a short stem only when that stem adds something/i);
  assert.match(gam, /Material titles must not merely copy the activity title/i);
});

test("shared typography rule for LJ component titles reaches Practice and Learning Journey routes", () => {
  const block = typography.buildLearnerFacingProseTypographyPromptBlock();
  assert.match(block, /Learning Journey component titles/i);
  assert.match(block, /Markdown italics/i);

  const { api } = boot();
  const practiceDla = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_design_learning_activities", "Design Learning Activities"),
    practiceWf(),
    {}
  );
  assert.match(practiceDla, /Instructional distinctness/i);
  assert.match(practiceDla, /LD-LEARNER-FACING-PROSE-TYPOGRAPHY \(auto-applied\)/i);
  assert.match(practiceDla, /Learning Journey component titles/i);

  const journey = api.applyWorkflowStepRuntimePromptAugmentations(
    "Generate journey Design Page.\n",
    step("step_design_page", "Design Page"),
    {
      product: "learning_journey",
      goal: "Journey",
      desiredOutputs: "Learning Journey",
      selectedDomains: ["learning-design"]
    }
  );
  assert.match(journey, /Learning Journey component titles/i);
  assert.match(journey, /reproduce that exact title in Markdown italics/i);
  assert.match(journey, /must not use discretionary inline bold, italic or underline/i);
});
