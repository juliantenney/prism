/**
 * Sprint 109 M1 — Practice prompt route.
 * Dedicated bodies replace the Interactive catalogue-plus-waiver layer.
 * No practice_presentation stamp. Interactive prompts stay on their contracts.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const sibling = require("../lib/practice-sibling-prompts.js");
const dlaEnrich = require("../lib/page-dla-enrich.js");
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

const FORBIDDEN = [
  /LD-PRACTICE-PRESENTATION-CONTRACTS \(auto-applied\)/,
  /page_synthesis\.knowledge_summary is mandatory/i,
  /independent attempt precedes complete formal explanation/,
  /practice_presentation"\s*:\s*"109"/,
  /Purpose-driven page_synthesis furniture/i
];

function assertPracticeBody(text, label) {
  sibling.SECTION_TITLES.forEach(function (title) {
    assert.match(text, new RegExp("## " + title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  });
  FORBIDDEN.forEach(function (pattern) {
    assert.doesNotMatch(text, pattern, label + " still contains " + pattern);
  });
}

test("109 M1: four dedicated bodies use the seven sections and do not stamp", () => {
  const bodies = {
    episode_plan: sibling.buildEpisodePlanPrompt({
      title: "What does household income tell us about expenditure?",
      purpose: "Distinguish fitted expenditure from individual expenditure.",
      durationMinutes: 10,
      journeyContext: "Heteroscedasticity learning journey"
    }),
    dla: sibling.buildDesignLearningActivitiesPrompt(),
    gam: sibling.buildGenerateActivityMaterialsPrompt(),
    design_page: sibling.buildDesignPagePrompt()
  };
  Object.keys(bodies).forEach(function (key) {
    assertPracticeBody(bodies[key], key);
  });
  assert.match(bodies.dla, /learner_study_flow/);
  assert.match(bodies.dla, /Do not split the material/);
  assert.match(bodies.dla, /anticipatory explanation/);
  assert.match(bodies.dla, /another try inside the one material/);
  assert.match(bodies.gam, /submits, explains, and retries/);
  assert.match(bodies.dla, /only learner-facing instruction|action is the learner-facing instruction/i);
  assert.match(bodies.gam, /Do not split a selection/);
  assert.match(bodies.gam, /scatterplot/);
  assert.match(bodies.design_page, /preamble/);
  assert.match(bodies.design_page, /closure/);
  assert.match(bodies.design_page, /region preamble or closure/);
  assert.match(bodies.design_page, /Preamble and closure stay optional/);
  assert.match(bodies.episode_plan, /evaluative_core/);
  assert.doesNotMatch(bodies.episode_plan, /learner_study_flow is the local order/);
});

test("109 M1: Practice runtime prompts are the dedicated bodies; Interactive DLA is unchanged", () => {
  const { api } = boot();
  const practiceDla = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_design_learning_activities", "Design Learning Activities"),
    practiceWf(),
    {}
  );
  const practiceGam = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_generate_activity_materials", "Generate Activity Materials"),
    practiceWf(),
    {}
  );
  const practiceDp = api.applyWorkflowStepRuntimePromptAugmentations(
    "catalogue draft that must be replaced",
    step("step_design_page", "Design Page"),
    practiceWf(),
    {}
  );
  assertPracticeBody(practiceDla, "runtime dla");
  assertPracticeBody(practiceGam, "runtime gam");
  assertPracticeBody(practiceDp, "runtime dp");
  assert.match(practiceDp, /Sprint 38 visual affordance authoring contract \(auto-applied\)/i);
  assert.doesNotMatch(practiceGam, /Sprint 38 visual affordance authoring contract \(auto-applied\)/i);
  assert.doesNotMatch(practiceDla, /EDUCATIONAL-QUALITY-FRAMEWORK \(auto-applied\)/i);
  assert.doesNotMatch(practiceDla, /## 1\. DLA ROLE AND AUTHORITY/);

  const interactiveDla = api.applyWorkflowStepRuntimePromptAugmentations(
    "Design Interactive learning activities.",
    step("step_design_learning_activities", "Design Learning Activities"),
    interactiveWf(),
    {}
  );
  assert.match(interactiveDla, /## 1\. DLA ROLE AND AUTHORITY/);
  assert.match(interactiveDla, /Conditional attempt-before-complete-explanation/);
  assert.doesNotMatch(interactiveDla, /Practice local instructional design/);
});

test("109 M2: Practice sequence is not a model brief", () => {
  const { api } = boot();
  const brief = api.buildLearningSequenceV2CopyAuthoringBrief(practiceWf());
  assert.match(brief, /do not include Construct Learning Sequence/);
  assert.match(brief, /learner_study_flow/);
  assert.doesNotMatch(brief, /independent attempt precedes complete formal explanation/);

  const interactiveBrief = api.buildLearningSequenceV2CopyAuthoringBrief(interactiveWf());
  assert.match(interactiveBrief, /independent attempt precedes complete formal explanation/);
  assert.doesNotMatch(interactiveBrief, /Practice local instructional design/);
});

test("109 M1: Practice enrichment does not write generic cognition filler", () => {
  const shell = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Practice",
    audience: "Learners",
    page_profile: { profile_type: "learner" },
    assembly_state: { current_stage: "episode_plan", enriched_by: ["episode_plan"] },
    page_synthesis: {},
    learning_outcomes: [{ id: "LO1", statement: "Interpret a residual." }],
    source_artefacts: [],
    generation_notes: {},
    activities: [
      {
        activity_id: "A1",
        title: "Interpret",
        learning_outcome_ids: ["LO1"],
        learner_task: "Interpret the other household.",
        expected_output: "A residual interpretation.",
        required_materials: [],
        materials: [],
        episode_plan: {
          archetype: "analyse",
          beats: [{ function: "activation" }, { function: "framing" }, { function: "transfer" }]
        }
      }
    ]
  };
  const enriched = dlaEnrich.enrichPageWithDla(shell, { practiceProduct: true });
  const activity = enriched.activities[0];
  assert.equal(activity.prior_knowledge_activation, undefined);
  assert.equal(activity.reasoning_orientation, undefined);
  assert.equal(activity.transfer_or_application_task, undefined);
  assert.equal(activity.learner_task, "Interpret the other household.");
});

test("109 M1: Practice Episode Plan prompt does not consume itself or later stages", () => {
  const { api } = boot();
  const wf = practiceWf();
  wf.id = "wf-practice-bindings";
  wf.steps = [
    step("ep", "Design Episode Plan"),
    step("dla", "Design Learning Activities"),
    step("gam", "Generate Activity Materials"),
    step("ls", "Construct Learning Sequence"),
    step("dp", "Design Page")
  ].map(function (row, index) {
    const ids = [
      "step_design_episode_plan",
      "step_design_learning_activities",
      "step_generate_activity_materials",
      "step_construct_learning_sequence",
      "step_design_page"
    ];
    return Object.assign({ id: ["ep", "dla", "gam", "ls", "dp"][index], outputName: "page", canonical_step_id: ids[index] }, row);
  });
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  const ep = api.buildWorkflowStepInstructions(wf.steps[0], 0, null);
  assert.doesNotMatch(ep, /Input artefacts for this step/);
  assert.doesNotMatch(ep, /from step "Construct Learning Sequence"/);
  assert.doesNotMatch(ep, /from step "Generate Activity Materials"/);
  assert.doesNotMatch(ep, /from step "Design Episode Plan"/);
  const dla = api.resolveEffectiveInputBindingsForPromptStep(wf.steps[1], null, wf);
  assert.equal(dla.length, 1);
  assert.equal(String(dla[0].sourceStepId), "ep");
});

test("109 M1: Practice GAM commission carries study-flow placement and not the whole activity", () => {
  const { api } = boot();
  const wf = practiceWf();
  wf.id = "wf-practice-gam-flow";
  wf.steps = [
    { id: "dla", title: "Design Learning Activities", canonical_step_id: "step_design_learning_activities", outputName: "page" },
    { id: "gam", title: "Generate Activity Materials", canonical_step_id: "step_generate_activity_materials", outputName: "page" }
  ];
  const dlaPage = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "dla", enriched_by: ["episode_plan", "dla"] },
    activities: [
      {
        activity_id: "A1",
        learner_task: "Interpret the other household.",
        expected_output: "A residual reading.",
        learner_study_flow: [
          { step: 1, action: "Read the plot.", material_ids: ["M1"], disclosure: "available" },
          { step: 2, action: "Choose the reading.", material_ids: ["M2"], disclosure: "initial_attempt" }
        ],
        required_materials: [
          { material_id: "M1", material_type: "text", purpose: "plot" },
          { material_id: "M2", material_type: "selection", purpose: "response" }
        ]
      }
    ]
  };
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  api.setWorkflowRunCapturedOutputsForTest({ dla: JSON.stringify(dlaPage) });
  const instr = api.buildWorkflowStepInstructions(wf.steps[1], 1, null);
  assert.match(instr, /learner_study_flow/);
  assert.match(instr, /"disclosure": "available"/);
  assert.doesNotMatch(instr, /Interpret the other household/);
});
