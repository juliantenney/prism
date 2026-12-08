"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const assemble = require("../lib/situated-task-assemble.js");
const prompts = require("../lib/situated-task-sibling-prompts.js");
const family = require("../lib/first-class-workflow-family.js");
const intake = require("../lib/first-class-commission-intake.js");
const { loadPrismAppJsTestApi, createPrismVmElementStub } = require("./prism-vm-lib-bootstrap.js");

function wordCount(text) {
  return String(text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function situationCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "situation",
    purpose: {
      learning_intent: "Notice consequential features of a live handover.",
      activity_rationale: "Carrying out the observation is the principal learning vehicle."
    },
    learner_context: "Undergraduate students with agreed workplace access.",
    authentic_opportunity: "Two live customer-enquiry handovers in one setting.",
    constraints: "Access, privacy, and the authoritative duration bound what can be observed.",
    product_fit: "situated_task",
    handoff: { kind: "none" }
  };
}

function activityCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "activity",
    activity: {
      undertaking: "Observe two live handovers and record what was said and left unsaid.",
      context: "One agreed workplace setting.",
      learner_agency: "What you notice stays yours."
    },
    scope: "Two handovers."
  };
}

function supportCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "support",
    boundaries: "Stay within the access agreement. Do not record names.",
    intentionally_absent: ["attention", "adaptation", "social_configuration", "stopping"]
  };
}

function learningReturnCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "learning_return",
    record: {
      retain: "The expectation you brought and what you observed.",
      entries: [
        {
          entry_id: "expectation",
          order: 1,
          label: "What you expected",
          artefact: { elicitation_id: "E4", response_kind: "constructed_text" }
        }
      ]
    },
    reconnection: {
      destination: "The later interpretation.",
      use: "That later work uses this record."
    }
  };
}

function designCapture() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Observing the handover",
    sections: [
      {
        section_id: "task",
        title: "What you will do",
        order: 1,
        exposition: "Observe two live handovers. The judgement stays with you."
      }
    ],
    editorial_opening_image: {
      decision: "generate",
      subject: "A workplace enquiry desk.",
      context: "Atmosphere only.",
      caption_intent: "Opening image of the setting.",
      alt_text: "",
      detailed_description: "An illustration of a workplace enquiry setting."
    },
    record_placement: [],
    assembly_state: {
      current_stage: "design_page",
      enriched_by: ["design_page"],
      calls_model: true
    }
  };
}

function progressiveWorkflow() {
  const built = family.buildFirstClassWorkflowFamily({
    product: "situated_task",
    focus: "Workplace handover observation",
    startingPoint: "topic"
  });
  assert.equal(built.ok, true);
  return {
    id: "wf-s107-m2",
    product: "situated_task",
    ldCreateOutputType: "situated_task",
    progressive_capture_version: built.deliverySeed.progressive_capture_version,
    outputSpec: built.outputSpec,
    steps: built.steps.map((step, index) => Object.assign({}, step, { id: "s" + (index + 1) })),
    workflowBriefResolution: {
      resolvedFactors: {
        topic: "Workplace handover observation",
        progressive_capture_version: "s107_v1",
        required_learner_artefacts: [
          { artefactId: "comm_4.E4", elicitationId: "E4", title: "Original judgement" }
        ]
      },
      initialBrief: { topic: "Workplace handover observation" }
    }
  };
}

function loadHarness() {
  const loaded = loadPrismAppJsTestApi({
    extraLibs: [
      "lib/prism-workflow-resources.js",
      "lib/generation-failure-recovery.js",
      "lib/generation-failure-diagnostics.js",
      "lib/sprint38-visual-affordances.js",
      "lib/situated-task-assemble.js",
      "lib/situated-task-design-page.js",
      "lib/situated-task-sibling-prompts.js"
    ]
  });
  const host = loaded.window || loaded.sandbox;
  if (host) host.PRISM_SITUATED_TASK_ASSEMBLE = assemble;
  if (loaded.sandbox && loaded.sandbox.globalThis) {
    loaded.sandbox.globalThis.PRISM_SITUATED_TASK_ASSEMBLE = assemble;
  }
  return loaded;
}

test("progressive prompts are stage-owned and shorter than the legacy essays", () => {
  ["situation", "activity", "support", "learning_return", "design_page"].forEach((stage) => {
    const progressive = prompts.resolveTemplate(stage, { progressive: true });
    const legacy = prompts.resolveTemplate(stage);
    assert.ok(progressive, stage);
    assert.ok(wordCount(progressive) < wordCount(legacy), stage + " progressive prompt is not shorter");
    assert.doesNotMatch(progressive, /REASON ABOUT|self-contained document|explain your reasoning|design essay/i);
  });
  const situation = prompts.resolveTemplate("situation", { progressive: true });
  assert.match(situation, /\{\{ORIGINAL_BRIEF\}\}/);
  assert.doesNotMatch(situation, /\{\{AUTHORITATIVE_STAGE_HANDOFF\}\}/);
  assert.match(situation, /product_fit/);
  const activity = prompts.resolveTemplate("activity", { progressive: true });
  assert.match(activity, /\{\{AUTHORITATIVE_STAGE_HANDOFF\}\}/);
  assert.doesNotMatch(activity, /\{\{ORIGINAL_BRIEF\}\}/);
  const design = prompts.resolveTemplate("design_page", { progressive: true });
  assert.match(design, /editorial_opening_image/);
  assert.match(design, /editorial realisation/);
  assert.match(design, /Do not emit situated_learning/);
  assert.match(design, /visual_affordance_schema_version "38\.4"/);
  assert.match(design, /Omit all three otherwise/);
  assert.match(design, /must_show\[\]/);
  assert.match(design, /preferred_representation \(/);
  assert.equal(design.split("Canonical section generate row example").length - 1, 1);
  assert.equal(
    prompts.resolveTemplate("design_page", { progressive: true }),
    design
  );
  const legacyDesign = prompts.resolveTemplate("design_page");
  assert.match(legacyDesign, /MANDATORY top-level fields/);
  assert.doesNotMatch(legacyDesign, /When SOURCE \/ CONTEXT MATERIAL is present, copy the observations/);
  assert.doesNotMatch(prompts.resolveTemplate("situation"), /Stage 1 \(Situation\)/);
  assert.match(prompts.resolveTemplate("situation"), /CORE QUESTION/);
});

test("handoff carries accepted decisions once and does not dump JSON", () => {
  const captures = {
    situation: situationCapture(),
    activity: activityCapture(),
    support: supportCapture(),
    learning_return: learningReturnCapture()
  };
  const activityHandoff = assemble.buildAuthoritativeStageHandoffSection("activity", captures);
  assert.match(activityHandoff, /Undergraduate students with agreed workplace access/);
  assert.doesNotMatch(activityHandoff, /"artifact_type"/);
  assert.doesNotMatch(activityHandoff, /explain/i);
  const designHandoff = assemble.buildAuthoritativeStageHandoffSection("design_page", captures);
  assert.match(designHandoff, /elicitation_id E4/);
  assert.match(designHandoff, /Observe two live handovers/);
  assert.doesNotMatch(designHandoff, /Learner context:/);
  assert.equal(assemble.buildAuthoritativeStageHandoffSection("situation", captures), "");
});

test("progressive Design Page transports source verbatim and keeps it out of the handoff", async () => {
  const loaded = loadHarness();
  const api = loaded.api;
  const corpus = [
    "DATASET-E-SENTINEL",
    "Town A: broadband adoption 18, revenue growth 1.1",
    "Town B: broadband adoption 47, revenue growth 3.4"
  ].join("\n");
  const wf = progressiveWorkflow();
  wf.workflowBriefResolution.resolvedFactors.source_context = corpus;
  wf.workflowBriefResolution.initialBrief.sourceContext = "DIFFERENT-CORPUS-MUST-NOT-WIN";
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);

  const handoff = assemble.buildAuthoritativeStageHandoffSection("design_page", {
    situation: situationCapture(),
    activity: activityCapture(),
    support: supportCapture(),
    learning_return: learningReturnCapture()
  });
  assert.doesNotMatch(handoff, /DATASET-E-SENTINEL/);
  assert.doesNotMatch(handoff, /Town A/);

  const first = api.resolveStepPromptText(wf.steps[4], wf).text;
  const second = api.resolveStepPromptText(wf.steps[4], wf).text;
  assert.equal(first, second);
  assert.equal(first.split(corpus).length - 1, 1);
  assert.match(first, /SOURCE \/ CONTEXT MATERIAL\nDATASET-E-SENTINEL/);
  assert.match(first, /Preserve its facts, figures, and values exactly/);
  assert.match(first, /Use only the evidence this commission requires\. Preserve authoritative values exactly\./);
  assert.doesNotMatch(first, /DIFFERENT-CORPUS-MUST-NOT-WIN/);
  const handoffAt = first.indexOf("AUTHORITATIVE STAGE HANDOFF");
  assert.ok(handoffAt > first.indexOf("DATASET-E-SENTINEL"));
  assert.equal(first.slice(handoffAt).includes("DATASET-E-SENTINEL"), false);

  const deliveredAgain = api.applyCommissionedOriginalBriefDelivery(first, wf.steps[4], wf, {});
  assert.equal(deliveredAgain.split(corpus).length - 1, 1);
  assert.doesNotMatch(api.resolveStepPromptText(wf.steps[1], wf).text, /DATASET-E-SENTINEL/);
  assert.doesNotMatch(api.resolveStepPromptText(wf.steps[2], wf).text, /DATASET-E-SENTINEL/);

  const bare = progressiveWorkflow();
  api.setWorkflowsForTest([bare]);
  api.setSelectedWorkflowIdForTest(bare.id);
  const sourceFree = api.resolveStepPromptText(bare.steps[4], bare).text;
  assert.doesNotMatch(sourceFree, /AUTHORITATIVE SHARED SOURCE MATERIAL/);
  assert.doesNotMatch(sourceFree, /DATASET-E-SENTINEL/);
  assert.match(sourceFree, /editorial realisation/);
  assert.match(sourceFree, /must_show\[\]/);

  const legacy = {
    id: "wf-s107-legacy-source",
    product: "situated_task",
    ldCreateOutputType: "situated_task",
    steps: wf.steps.map((step) => Object.assign({}, step, { id: "legacy-src-" + step.id })),
    workflowBriefResolution: {
      resolvedFactors: { topic: "Workplace handover observation", source_context: corpus },
      initialBrief: { topic: "Workplace handover observation" }
    }
  };
  api.setWorkflowsForTest([legacy]);
  api.setSelectedWorkflowIdForTest(legacy.id);
  const legacyDesign = api.resolveStepPromptText(legacy.steps[4], legacy).text;
  assert.match(legacyDesign, /MANDATORY top-level fields/);
  assert.doesNotMatch(legacyDesign, /DATASET-E-SENTINEL/);
  assert.doesNotMatch(legacyDesign, /SOURCE \/ CONTEXT MATERIAL/);
});

test("new commissioned Situated Tasks receive s107_v1 and sibling families do not", () => {
  const commissioned = intake.intakeCommission({
    productId: "situated_task",
    specificationText: "Investigate one live handover.",
    journeyContextText: "This follows the earlier reading.",
    dependencies: "Requires the earlier written judgement.",
    sourceJourneyWorkflowId: "wf-lj",
    sourceCommissionId: "comm_4",
    focus: "Workplace handover observation",
    requiredLearnerArtefacts: [{ artefactId: "comm_4.E4", elicitationId: "E4" }]
  });
  assert.equal(commissioned.ok, true, commissioned.code || "");
  assert.equal(commissioned.family.deliverySeed.progressive_capture_version, "s107_v1");
  assert.equal(commissioned.family.outputSpec.progressiveCaptureVersion, "s107_v1");
  const practice = family.buildFirstClassWorkflowFamily({
    product: "practice",
    focus: "A practice",
    startingPoint: "topic"
  });
  assert.notEqual(practice.deliverySeed && practice.deliverySeed.progressive_capture_version, "s107_v1");
  const journey = family.buildFirstClassWorkflowFamily({
    product: "learning_journey",
    focus: "A journey",
    startingPoint: "topic"
  });
  assert.equal(journey.deliverySeed.progressive_capture_version, "s105_v1");
});

test("production prompts, journal producer, bring-forward, assembly, recovery, and legacy publication", async () => {
  const loaded = loadHarness();
  const api = loaded.api;
  const resources = loaded.sandbox.PRISM_WORKFLOW_RESOURCES;
  resources.resetStorageBackendForTests();
  api.forgetGenerationRecoverySessionForTest();

  const wf = progressiveWorkflow();
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);

  const situation = api.resolveStepPromptText(wf.steps[0], wf);
  assert.match(situation.text, /Stage 1 \(Situation\)/);
  assert.doesNotMatch(situation.text, /CORE QUESTION/);
  const learningReturn = api.resolveStepPromptText(wf.steps[3], wf);
  assert.match(learningReturn.text, /SHARED LEARNER ARTEFACT PRODUCER REQUIREMENT/);
  assert.match(learningReturn.text, /elicitation_id "E4"/);
  assert.match(learningReturn.text, /situated_learning\.record\.entries\[\]/);
  const design = api.resolveStepPromptText(wf.steps[4], wf);
  assert.match(design.text, /LEARNER-FACING BRING-FORWARD/);
  assert.match(design.text, /editorial_opening_image/);
  assert.doesNotMatch(design.text, /AUTHORITATIVE SHARED SOURCE MATERIAL/);
  assert.doesNotMatch(design.text, /SHARED LEARNER ARTEFACT PRODUCER REQUIREMENT/);
  assert.doesNotMatch(design.text, /MANDATORY top-level fields/);
  assert.match(design.text, /visual_affordance_schema_version "38\.4"/);
  assert.match(design.text, /must_show\[\]/);

  const legacy = {
    id: "wf-s107-legacy",
    product: "situated_task",
    ldCreateOutputType: "situated_task",
    steps: wf.steps.map((step) => Object.assign({}, step, { id: "legacy-" + step.id }))
  };
  api.setWorkflowsForTest([wf, legacy]);
  const legacyDesign = api.resolveStepPromptText(legacy.steps[4], legacy);
  assert.match(legacyDesign.text, /MANDATORY top-level fields/i);
  assert.match(legacyDesign.text, /situated_learning/);

  const captures = {
    s1: JSON.stringify(situationCapture()),
    s2: JSON.stringify(activityCapture()),
    s3: JSON.stringify(supportCapture()),
    s4: JSON.stringify(learningReturnCapture()),
    s5: JSON.stringify(designCapture())
  };
  api.setSelectedWorkflowIdForTest(wf.id);
  const accepted = api.readAcceptedSituatedTaskPageFromWorkflow(wf, { captures: captures });
  assert.equal(accepted.ok, true, JSON.stringify(accepted.errors || accepted.code));
  assert.equal(accepted.page.situated_learning.record.entries[0].artefact.elicitation_id, "E4");
  assert.deepEqual(accepted.page.activities, []);
  assert.equal(accepted.page.editorial_opening_image.decision, "generate");
  assert.ok(accepted.page.assembly_state.enriched_by.indexOf("situation") !== -1);

  const missing = api.readAcceptedSituatedTaskPageFromWorkflow(
    Object.assign({}, wf, {
      workflowBriefResolution: {
        resolvedFactors: {
          progressive_capture_version: "s107_v1",
          required_learner_artefacts: [{ artefactId: "comm_4.E9", elicitationId: "E9" }]
        }
      }
    }),
    { captures: captures }
  );
  assert.equal(missing.ok, false);
  assert.match(
    (missing.errors || []).join("\n"),
    /missing_required_learner_artefact:E9/
  );

  const published = api.resolvePageForRenderOrAssembly(null, wf, { captures: captures });
  assert.equal(published.situated_learning.activity.undertaking, activityCapture().activity.undertaking);

  api.setWorkflowRunCapturedOutputsForTest({ s1: captures.s1, s2: captures.s2 });
  const invalidated = api.invalidateDownstreamSituatedTaskStages(wf, 0);
  assert.ok(invalidated.invalidatedStepIds.indexOf("s2") !== -1);
  const after = api.getWorkflowRunCapturedOutputsForTest();
  assert.equal(after.s2, undefined);
  assert.ok(after.s1);

  api.setWorkflowRunCapturedOutputsForTest({ s1: "not json", s2: captures.s2 });
  api.setWorkflowRunCapturedOutputsRawForTest({ s1: "not json", s2: captures.s2 });
  const reloaded = api.revalidateProgressiveSituatedTaskCapturesAfterHydration(wf.id);
  assert.equal(reloaded.results.situation.ok, false);
  assert.equal(reloaded.results.activity.blockedByUpstream, true);

  function makeStepLi(step, value) {
    const ta = createPrismVmElementStub();
    ta.value = value || "";
    const statusEl = createPrismVmElementStub();
    const outName = createPrismVmElementStub();
    outName.value = step.outputName || "";
    const li = createPrismVmElementStub();
    const attrs = { "data-step-id": step.id };
    li.getAttribute = (key) => (Object.prototype.hasOwnProperty.call(attrs, key) ? attrs[key] : null);
    li.querySelector = (sel) => {
      if (sel === '[data-field="runStepOutput"]') return ta;
      if (sel === '[data-role="run-step-output-status"]') return statusEl;
      if (sel === '[data-field="outputName"]') return outName;
      return null;
    };
    return li;
  }

  api.forgetGenerationRecoverySessionForTest();
  api.setWorkflowRunCapturedOutputsForTest({});
  api.setWorkflowRunCapturedOutputsRawForTest({});
  const badLi = makeStepLi(wf.steps[0], "not a stage capture");
  api.syncWorkflowRunCapturedOutputToState(badLi, { source: "user_input" });
  const failed = await api.awaitGenerationRecoveryForTest("s1");
  assert.equal(failed.active, true);
  assert.equal(failed.classification, "validation_failure");
  assert.equal(failed.findings.validator_id, "progressive_situated_stage");
  assert.equal(failed.hardRetryLimit, false);
  const rows = await resources.listActiveResources(wf.id);
  assert.equal(
    rows.some((row) => String(row.slot_key || "").indexOf("run_capture:s1") === 0),
    false
  );

  const goodLi = makeStepLi(wf.steps[0], JSON.stringify(situationCapture()));
  api.syncWorkflowRunCapturedOutputToState(goodLi, { source: "user_input" });
  const recovered = await api.awaitGenerationRecoveryForTest("s1");
  assert.equal(recovered.active, false);
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s1"), false);

  const inabilityLi = makeStepLi(
    wf.steps[1],
    JSON.stringify({
      artifact_type: "prism_generation_inability_report",
      schema_version: "1.0.0",
      cannot_satisfy: true,
      summary: "The observation cannot be specified from this brief.",
      unsatisfied_requirements: [
        { requirement: "Name the workplace", reason: "The brief does not identify one." }
      ]
    })
  );
  api.syncWorkflowRunCapturedOutputToState(inabilityLi, { source: "user_input" });
  const inability = await api.awaitGenerationRecoveryForTest("s2");
  assert.equal(inability.classification, "inability_report");
  assert.equal(inability.active, true);
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s2"), true);
});
