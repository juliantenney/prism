/**
 * Sprint 101E discipline-first requirements now live on the Practice sibling prompts.
 * Obsolete LD-PRACTICE-PRESENTATION-CONTRACTS overlay retired in Sprint 109 M4.
 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const sibling = require("../lib/practice-sibling-prompts.js");
const { loadPrismAppJsTestApi, DEFAULT_LIBS } = require("./prism-vm-lib-bootstrap.js");

test("101E discipline-first: live Practice prompts keep repertoire and control-led guidance", () => {
  const dla = sibling.buildDesignLearningActivitiesPrompt();
  const gam = sibling.buildGenerateActivityMaterialsPrompt();
  assert.match(dla, /control-led/i);
  assert.match(dla, /Do not invent dropdown-in-cell/);
  assert.match(dla, /single_select/);
  assert.match(gam, /selection/);
  assert.doesNotMatch(dla, /dropdown_in_cell|reasoning_matrix_widget/);
});

test("101E discipline-first: Practice receives sibling guidance; Interactive does not", () => {
  const { api } = loadPrismAppJsTestApi({ libs: DEFAULT_LIBS.slice() });
  const practiceDla = api.applyWorkflowStepRuntimePromptAugmentations(
    "Design Practice learning activities.\n",
    { canonical_step_id: "step_design_learning_activities", title: "Design Learning Activities" },
    {
      product: "practice",
      startingPoint: "generate_from_topic",
      pageEnrichmentV2: true,
      partialPageOutputs: true,
      workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true }
    },
    {}
  );
  assert.match(practiceDla, /control-led|Practice local instructional design/i);
  assert.doesNotMatch(practiceDla, /LD-PRACTICE-PRESENTATION-CONTRACTS/);
  const interactiveDla = api.applyWorkflowStepRuntimePromptAugmentations(
    "Design Interactive learning activities.\n",
    { canonical_step_id: "step_design_learning_activities", title: "Design Learning Activities" },
    {
      product: "interactive",
      variant: "self_study",
      startingPoint: "generate_from_topic",
      pageEnrichmentV2: true,
      partialPageOutputs: true,
      workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true }
    },
    {}
  );
  assert.doesNotMatch(interactiveDla, /Practice local instructional design/);
});
