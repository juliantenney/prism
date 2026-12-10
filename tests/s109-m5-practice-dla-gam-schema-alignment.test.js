/**
 * Sprint 109 M5 — Practice DLA/GAM prompts must carry the machine-readable
 * schema the validators enforce, without restoring Interactive pedagogy.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const dlaContract = require("../lib/ld-dla-page-enrich-contract.js");
const sibling = require("../lib/practice-sibling-prompts.js");
const { loadPrismAppJsTestApi, DEFAULT_LIBS } = require("./prism-vm-lib-bootstrap.js");

function boot() {
  return loadPrismAppJsTestApi({ libs: DEFAULT_LIBS.slice() });
}

function practiceWf() {
  return {
    product: "practice",
    startingPoint: "generate_from_topic",
    goal: "What does household income tell us about expenditure?",
    desiredOutputs: "Practice learner page",
    selectedDomains: ["learning-design"],
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true }
  };
}

function interactiveWf() {
  return {
    product: "interactive",
    variant: "self_study",
    startingPoint: "generate_from_topic",
    goal: "Interactive learner page",
    desiredOutputs: "Learner-facing page",
    selectedDomains: ["learning-design"],
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true }
  };
}

function step(id, title) {
  return { canonical_step_id: id, canonical_title: title, title: title };
}

test("Practice DLA machine-readable contract matches validator-required fields", () => {
  const schema = dlaContract.buildPracticeDlaMachineReadableContract({
    practiceProduct: true,
    workbookOverlay: false,
    includeExamples: false
  });
  assert.match(schema, /assembly_state\.current_stage:\s*"dla"/);
  assert.match(schema, /assembly_state\.enriched_by must include "dla"/);
  assert.match(schema, /task_material_decision/);
  assert.match(schema, /separate_inputs_required/);
  assert.match(schema, /evidence_decision/);
  assert.match(schema, /provider_material_ids/);
  assert.match(schema, /reason/);
  assert.match(schema, /response_kind/);
  assert.match(schema, /selection_choose/);
  assert.match(schema, /contract_version:\s*2/);
  assert.match(schema, /response_items/);
  assert.match(schema, /each activities\[\] row must include title/i);
  assert.match(schema, /purpose and specification MUST be non-empty strings/i);
  assert.match(schema, /non-empty purpose and specification/);
  assert.doesNotMatch(schema, /## 1\. DLA ROLE AND AUTHORITY/);
  assert.doesNotMatch(schema, /## 4\. LEARNER PRODUCTION/);
  assert.doesNotMatch(schema, /page_synthesis\.knowledge_summary is mandatory/i);
});

test("Practice runtime DLA prompt joins sibling pedagogy with shared schema authority", () => {
  const { api } = boot();
  const practiceDla = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_design_learning_activities", "Design Learning Activities"),
    practiceWf(),
    {}
  );
  assert.match(practiceDla, /Practice local instructional design/);
  assert.match(practiceDla, /learner_study_flow/);
  assert.match(practiceDla, /## Practice DLA machine-readable contract/);
  assert.match(practiceDla, /assembly_state\.current_stage:\s*"dla"/);
  assert.match(practiceDla, /task_material_decision/);
  assert.match(practiceDla, /selection_choose/);
  assert.match(practiceDla, /evidence_decision/);
  assert.match(practiceDla, /each activities\[\] row must include title/i);
  assert.doesNotMatch(practiceDla, /## 1\. DLA ROLE AND AUTHORITY/);
  assert.doesNotMatch(practiceDla, /EDUCATIONAL-QUALITY-FRAMEWORK \(auto-applied\)/i);
  assert.doesNotMatch(practiceDla, /page_synthesis\.knowledge_summary is mandatory/i);

  const interactiveDla = api.applyWorkflowStepRuntimePromptAugmentations(
    "Design Interactive learning activities.",
    step("step_design_learning_activities", "Design Learning Activities"),
    interactiveWf(),
    {}
  );
  assert.match(interactiveDla, /## 1\. DLA ROLE AND AUTHORITY/);
  assert.doesNotMatch(interactiveDla, /## Practice DLA machine-readable contract/);
});

test("Practice runtime GAM prompt restores shared schema envelope", () => {
  const { api } = boot();
  const practiceGam = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_generate_activity_materials", "Generate Activity Materials"),
    practiceWf(),
    {}
  );
  assert.match(practiceGam, /Practice local instructional design/);
  assert.match(practiceGam, /assembly_state/);
  assert.match(practiceGam, /current_stage/);
  assert.match(practiceGam, /"gam"/);
  assert.match(practiceGam, /materials\[\]/);
  assert.match(practiceGam, /Canonical GAM partial shape|OUTPUT CONTRACT|Required top-level envelope/i);
  assert.doesNotMatch(practiceGam, /page_synthesis\.knowledge_summary is mandatory/i);
});

test("Practice GAM scatterplot prompt matches GAM-SCATTER-01 reference_line accessibility", () => {
  const gamContract = require("../lib/ld-gam-page-enrich-contract.js");
  const sharedLine = gamContract.buildPracticeGamScatterplotAuthoringLine();
  assert.match(sharedLine, /reference_lines\?: \[\{ label, accessible_description/);
  assert.match(sharedLine, /EVERY entry MUST include non-empty label and accessible_description/);
  assert.match(sharedLine, /GAM-SCATTER-01/);
  assert.match(sharedLine, /GAM-SCATTER-02/);
  assert.match(sharedLine, /GAM-SVG-01/);

  const siblingLine = sibling.buildGenerateActivityMaterialsPrompt();
  assert.match(siblingLine, /reference_lines\?: \[\{ label, accessible_description/);
  assert.match(siblingLine, /EVERY entry MUST include non-empty label and accessible_description/);
  assert.doesNotMatch(
    siblingLine,
    /optional reference_lines with from and to coordinates the commission already determined/
  );

  const { api } = boot();
  const practiceGam = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_generate_activity_materials", "Generate Activity Materials"),
    practiceWf(),
    {}
  );
  assert.match(practiceGam, /reference_lines\?: \[\{ label, accessible_description/);
  assert.match(practiceGam, /EVERY entry MUST include non-empty label and accessible_description/);
  assert.match(
    practiceGam,
    /"accessible_description": "Straight fitted line from \(0, 5\) to \(30, 40\)\."/
  );
  assert.doesNotMatch(
    practiceGam,
    /optional reference_lines with from and to coordinates the commission already determined/
  );
});

test("Practice Design Page runtime retains Practice envelope and Sprint 38; no Interactive KS mandate", () => {
  const { api } = boot();
  const practiceDp = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_design_page", "Design Page"),
    practiceWf(),
    {}
  );
  assert.match(practiceDp, /assembly_state\.current_stage "design_page"/);
  assert.match(practiceDp, /editorial_opening_image/);
  assert.match(practiceDp, /visual_affordance_schema_version "38\.4"/);
  assert.match(practiceDp, /Sprint 38 visual affordance authoring contract \(auto-applied\)/i);
  assert.match(practiceDp, /preamble/);
  assert.match(practiceDp, /closure/);
  assert.doesNotMatch(practiceDp, /page_synthesis\.knowledge_summary is mandatory/i);
  assert.doesNotMatch(practiceDp, /overview and page_synthesis\.learning_purpose — transport upstream/i);
});

test("sibling pedagogy alone still omits DLA schema; assembly supplies it", () => {
  const pedagogy = sibling.buildDesignLearningActivitiesPrompt();
  assert.doesNotMatch(pedagogy, /## Practice DLA machine-readable contract/);
  assert.doesNotMatch(pedagogy, /task_material_decision \{ separate_inputs_required/);
});
