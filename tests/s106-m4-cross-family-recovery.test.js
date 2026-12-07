/**
 * Sprint 106 M4 — shared recovery for storeable families other than progressive Learning Journey.
 * Inability reports must not become accepted artefacts. Ordinary invalid captures keep
 * their existing non-LJ persistence.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const strictJson = require("../lib/workflow-artefact-json-strict.js");
const expositoryContracts = require("../lib/expository-contracts.js");
const { loadPrismAppJsTestApi, createPrismVmElementStub } = require("./prism-vm-lib-bootstrap.js");

function loadHarness() {
  const loaded = loadPrismAppJsTestApi({
    extraLibs: [
      "lib/prism-workflow-resources.js",
      "lib/generation-failure-recovery.js",
      "lib/generation-failure-diagnostics.js",
      "lib/workflow-artefact-json-strict.js",
      "lib/first-class-workflow-family.js",
      "lib/expository-contracts.js"
    ]
  });
  loaded.sandbox.PRISM_WORKFLOW_ARTEFACT_JSON_STRICT = strictJson;
  loaded.window.PRISM_WORKFLOW_ARTEFACT_JSON_STRICT = strictJson;
  loaded.sandbox.PrismExpositoryContracts = expositoryContracts;
  loaded.window.PrismExpositoryContracts = expositoryContracts;
  if (loaded.sandbox.globalThis) {
    loaded.sandbox.globalThis.PRISM_WORKFLOW_ARTEFACT_JSON_STRICT = strictJson;
    loaded.sandbox.globalThis.PrismExpositoryContracts = expositoryContracts;
  }
  return loaded;
}

const loaded = loadHarness();
const api = loaded.api;
const diagnostics = loaded.sandbox.PRISM_GENERATION_FAILURE_DIAGNOSTICS;
const resources = loaded.sandbox.PRISM_WORKFLOW_RESOURCES;

function resetStores() {
  resources.resetStorageBackendForTests();
  diagnostics.resetGenerationDiagnosticsForTests();
  api.forgetGenerationRecoverySessionForTest();
}

function makeStepLi(step, initialValue) {
  const ta = createPrismVmElementStub();
  ta.value = initialValue || "";
  const statusEl = createPrismVmElementStub();
  const outName = createPrismVmElementStub();
  outName.value = step.outputName || "";
  const li = createPrismVmElementStub();
  const attrs = { "data-step-id": step.id };
  const queryMap = {
    '[data-field="runStepOutput"]': ta,
    '[data-role="run-step-output-status"]': statusEl,
    '[data-field="outputName"]': outName
  };
  li.getAttribute = (k) => (Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null);
  li.setAttribute = (k, v) => {
    attrs[k] = String(v);
  };
  li.querySelector = (sel) => (Object.prototype.hasOwnProperty.call(queryMap, sel) ? queryMap[sel] : null);
  return { li, ta, statusEl };
}

function useWorkflow(wf) {
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  return wf;
}

async function paste(wf, stepId, value, source) {
  const step = wf.steps.find((row) => row.id === stepId);
  const stub = makeStepLi(step, value);
  const syncResult = api.syncWorkflowRunCapturedOutputToState(stub.li, {
    source: source || "user_input"
  });
  if (syncResult && typeof syncResult.then === "function") {
    try {
      await syncResult;
    } catch (err) {
      if (!/setTimeout/.test(String(err && err.message))) throw err;
    }
  }
  const model = await api.awaitGenerationRecoveryForTest(stepId);
  return { stub, model };
}

function practicePageWorkflow(id) {
  return {
    id: id,
    name: "Practice page",
    product: "practice",
    startingPoint: "generate_from_topic",
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true },
    steps: [
      {
        id: "page",
        title: "Design Page",
        outputName: "page",
        canonical_step_id: "step_design_page"
      }
    ]
  };
}

function expositoryJourneyWorkflow(id) {
  return {
    id: id,
    name: "Expository explanation",
    product: "expository",
    startingPoint: "generate_from_topic",
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true },
    steps: [
      {
        id: "ejp",
        title: "Expository Journey Plan",
        outputName: "expository_journey_plan",
        canonical_step_id: "step_expository_journey_plan"
      },
      {
        id: "after",
        title: "Expository Development",
        outputName: "expository_development",
        canonical_step_id: "step_expository_development"
      }
    ]
  };
}

function contractExpositoryJourneyPlan() {
  return {
    artifact_type: "expository_journey_plan",
    title: "How inflation is measured",
    audience: "General adult learners",
    journey_intent: "Explain what a price index measures.",
    commissioned_purpose: "Explain how a consumer price index summarises changing prices.",
    epistemic_form: "A measured explanation of an index, not a debate.",
    sections: [
      {
        section_id: "S1",
        title: "A basket of prices",
        purpose: "Show why one number can stand for many prices.",
        knowledge_focus: "A price index compares a fixed basket over time.",
        conceptual_move: "From separate prices to one comparison.",
        dependencies: [],
        lo_refs: [],
        elaboration_intentions: [],
        representation_needs: [],
        connections: [],
        synthesis: "CPI is a summary of price change, not a price itself.",
        order: 1
      }
    ]
  };
}

function fencedJson(obj) {
  return "```json\n" + JSON.stringify(obj, null, 2) + "\n```";
}

function practicePartialDesignPage() {
  return JSON.stringify(
    {
      artifact_type: "page",
      schema_version: "2.0.0",
      product_id: "practice",
      page_kind: "practice",
      title: "Formulate and solve multiplier equations",
      page_synthesis: {
        overview: { body: "A short practice opening." },
        knowledge_summary: { body: "Multipliers attach a constraint to an objective." }
      },
      editorial_opening_image: {
        decision: "generate",
        subject: "Practice atmosphere",
        context: "Decorative opening only.",
        caption_intent: "Atmosphere for practice.",
        alt_text: "",
        detailed_description: "A quiet scene suggesting equations without showing a worked solution."
      },
      assembly_state: {
        current_stage: "design_page",
        enriched_by: ["design_page"]
      }
    },
    null,
    2
  );
}

function practiceV2Workflow(id) {
  return {
    id: id,
    name: "Practice page",
    product: "practice",
    startingPoint: "generate_from_topic",
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true },
    steps: [
      {
        id: "page",
        title: "Design Page",
        outputName: "page",
        canonical_step_id: "step_design_page"
      },
      {
        id: "after",
        title: "Review",
        outputName: "",
        canonical_step_id: ""
      }
    ]
  };
}

function inabilityReport() {
  return JSON.stringify({
    artifact_type: "prism_generation_inability_report",
    schema_version: "1.0.0",
    cannot_satisfy: true,
    summary: "I cannot design this page without a learner level.",
    unsatisfied_requirements: [
      {
        requirement: "Name the learner level",
        reason: "The brief does not say who the page is for."
      }
    ]
  });
}

test("a practice design page uses the shared recovery panel and still stores an ordinary invalid capture", async () => {
  resetStores();
  const wf = useWorkflow(practicePageWorkflow("wf-m4-page"));
  const failed = await paste(wf, "page", "not a page");
  assert.equal(failed.model.active, true);
  assert.equal(failed.model.classification, "validation_failure");
  assert.equal(failed.model.headline, "Let's try again");
  assert.equal(
    failed.model.guidance,
    "PRISM couldn't use this response. Copy the revised prompt into your AI chat, then paste the new response."
  );
  assert.equal(failed.stub.statusEl.textContent, "");
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("page"), true);
  assert.equal(failed.model.promptSource.source, "reconstructed");
  assert.ok(failed.model.recoveryPromptText.includes(failed.model.findings.message));
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "page" });
  assert.equal(exported.export.steps[0].attempts[0].workflow_family, "practice");
  assert.equal(exported.export.steps[0].attempts[0].prompt_source, "reconstructed");
  assert.equal(exported.export.steps[0].attempts[0].prompt_snapshot_present, false);
  assert.ok(exported.export.steps[0].attempts[0].original_assembled_prompt);
  const rows = await resources.listActiveResources(wf.id);
  assert.equal(
    rows.some((row) => row.slot_key === "run_capture:page:final" || row.slot_key === "run_capture:page:raw"),
    true
  );
});

test("an inability report on a practice page is not stored as an accepted capture", async () => {
  resetStores();
  const wf = useWorkflow(practicePageWorkflow("wf-m4-page-inability"));
  const result = await paste(wf, "page", inabilityReport());
  assert.equal(result.model.classification, "inability_report");
  assert.equal(result.model.headline, "The AI needs your help");
  assert.match(result.model.guidance, /Name the learner level/);
  assert.match(result.model.guidance, /Review what the AI couldn't do before you try again/);
  assert.equal(result.stub.statusEl.textContent, "");
  assert.doesNotMatch(result.stub.statusEl.textContent, /Step complete/i);
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("page"), true);
  const rows = await resources.listActiveResources(wf.id);
  assert.equal(rows.some((row) => row.slot_key === "run_capture:page:final"), false);
  assert.equal(rows.some((row) => row.slot_key === "run_capture:page:raw"), false);
  const exported = await diagnostics.exportGenerationDiagnostics({
    workflowId: wf.id,
    stepId: "page"
  });
  assert.equal(exported.export.steps[0].attempts[0].classification, "inability_report");
  assert.match(exported.export.support_notice, /does not|has not been transmitted/i);
});

test("an expository journey plan uses the shared panel and records a copied prompt", async () => {
  resetStores();
  const wf = useWorkflow(expositoryJourneyWorkflow("wf-m4-ejp-prompt"));
  const failed = await paste(wf, "ejp", "not a plan");
  assert.equal(failed.model.active, true);
  assert.equal(failed.model.headline, "Let's try again");
  assert.equal(failed.model.promptSource.source, "reconstructed");
  const copiedPrompt = failed.model.promptSource.promptText;
  api.captureGenerationPromptSnapshotFromCopiedInstructionsForTest(wf.steps[0], wf, copiedPrompt);
  const copied = await paste(wf, "ejp", "still not a plan");
  assert.equal(copied.model.promptSource.source, "snapshot");
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "ejp" });
  assert.equal(exported.export.steps[0].attempts[0].workflow_family, "expository");
  assert.equal(exported.export.steps[0].attempts[0].prompt_source, "copied_snapshot");
  assert.equal(exported.export.steps[0].attempts[0].prompt_snapshot_present, true);
  assert.equal(exported.export.steps[0].attempts[0].original_assembled_prompt, copiedPrompt);
  assert.equal(copied.model.active, true);
  assert.equal(await api.awaitGenerationSupportQuietForTest("ejp"), false);
});

test("a contract-valid fenced expository journey plan completes recovery", async () => {
  resetStores();
  const wf = useWorkflow(expositoryJourneyWorkflow("wf-m4-ejp-success"));
  api.setCurrentWorkflowRunIndexForTest(0);
  const validPaste =
    fencedJson(contractExpositoryJourneyPlan()) + "\nSTEP 4 OUTPUT: expository_journey_plan";
  assert.match(
    api.sanitizePrismRunCapturedOutput(validPaste),
    /^```json\r?\n[\s\S]*\r?\n```\s*$/i
  );
  const failed = await paste(wf, "ejp", "not a plan");
  assert.equal(failed.model.active, true);
  assert.match(failed.model.recoveryPromptText, /PRISM_GENERATION_RECOVERY_PROMPT_V1/);
  assert.equal(failed.stub.statusEl.textContent, "");
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("ejp"), true);
  assert.equal(
    api.resolveWorkflowRunNextStepDisabledReason(wf.steps[0], "ejp", wf, failed.stub.li, 0, 2),
    "Fix the validation errors in this step's result before continuing."
  );
  const recovered = await paste(wf, "ejp", validPaste);
  assert.equal(
    recovered.model.active,
    false,
    recovered.model && recovered.model.findings ? recovered.model.findings.message : ""
  );
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("ejp"), false);
  assert.equal(recovered.stub.statusEl.textContent, "Step complete");
  assert.equal(
    api.isWorkflowRunStepCaptureReadyForAdvance(wf.steps[0], "ejp", wf, recovered.stub.li),
    true
  );
  assert.equal(
    api.resolveWorkflowRunNextStepDisabledReason(wf.steps[0], "ejp", wf, recovered.stub.li, 0, 2),
    ""
  );
  assert.equal(await api.awaitGenerationSupportQuietForTest("ejp"), true);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "ejp" });
  assert.equal(exported.export.steps[0].attempts.length, 1);
  assert.equal(exported.export.steps[0].attempts[0].submitted_response, "not a plan");
});

test("interactive define learning outcomes is not a capture step and does not open recovery", async () => {
  resetStores();
  const wf = useWorkflow({
    id: "wf-m4-lo-not-capture",
    name: "Self-study",
    product: "interactive",
    variant: "self_study",
    startingPoint: "generate_from_topic",
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true },
    steps: [
      {
        id: "lo",
        title: "Define Learning Outcomes",
        outputName: "learning_outcomes",
        canonical_step_id: "step_define_learning_outcomes"
      },
      { id: "after", title: "Design Episode Plan", outputName: "page", canonical_step_id: "step_design_episode_plan" }
    ]
  });
  api.setCurrentWorkflowRunIndexForTest(0);
  assert.equal(api.isWorkflowStepRunCaptureProducer(wf.steps[0], wf), false);
  const result = await paste(wf, "lo", "not outcomes");
  assert.equal(result.model == null || result.model.active !== true, true);
  assert.equal(
    api.resolveWorkflowRunNextStepDisabledReason(wf.steps[0], "lo", wf, result.stub.li, 0, 2),
    ""
  );
});

test("a valid practice design page completes recovery and keeps the earlier diagnostic", async () => {
  resetStores();
  const wf = useWorkflow(practiceV2Workflow("wf-m4-page-success"));
  api.setCurrentWorkflowRunIndexForTest(0);
  const failed = await paste(wf, "page", "not a page");
  assert.equal(failed.model.active, true);
  assert.equal(failed.model.classification, "validation_failure");
  assert.match(failed.model.recoveryPromptText, /PRISM_GENERATION_RECOVERY_PROMPT_V1/);
  assert.ok(failed.model.recoveryPromptText.includes(failed.model.findings.message));
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("page"), true);
  assert.equal(
    api.resolveWorkflowRunNextStepDisabledReason(wf.steps[0], "page", wf, failed.stub.li, 0, 2),
    "Fix the validation errors in this step's result before continuing."
  );
  const recovered = await paste(wf, "page", practicePartialDesignPage());
  assert.equal(
    recovered.model.active,
    false,
    recovered.model && recovered.model.findings ? recovered.model.findings.message : recovered.stub.statusEl.textContent
  );
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("page"), false);
  assert.equal(recovered.stub.statusEl.textContent, "Step complete");
  assert.equal(
    api.isWorkflowRunStepCaptureReadyForAdvance(wf.steps[0], "page", wf, recovered.stub.li),
    true
  );
  assert.equal(
    api.resolveWorkflowRunNextStepDisabledReason(wf.steps[0], "page", wf, recovered.stub.li, 0, 2),
    ""
  );
  assert.equal(await api.awaitGenerationSupportQuietForTest("page"), true);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "page" });
  assert.equal(exported.export.steps[0].attempts.length, 1);
  assert.equal(exported.export.steps[0].attempts[0].classification, "validation_failure");
  assert.equal(exported.export.steps[0].attempts[0].submitted_response, "not a page");
});

test("capture-producing steps in each in-scope family open the shared recovery panel", async () => {
  const pagePipeline = {
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true }
  };
  const cases = [
    Object.assign(
      {
        id: "wf-m4-ls",
        name: "Interactive sequence",
        product: "interactive",
        variant: "self_study",
        startingPoint: "generate_from_topic"
      },
      pagePipeline,
      {
        steps: [
          {
            id: "ls",
            title: "Construct Learning Sequence",
            outputName: "page",
            canonical_step_id: "step_construct_learning_sequence"
          }
        ]
      }
    ),
    Object.assign(
      {
        id: "wf-m4-expo",
        name: "Expository plan",
        product: "expository",
        startingPoint: "generate_from_topic"
      },
      pagePipeline,
      {
        steps: [
          {
            id: "ejp",
            title: "Expository Journey Plan",
            outputName: "expository_journey_plan",
            canonical_step_id: "step_expository_journey_plan"
          }
        ]
      }
    ),
    Object.assign(
      {
        id: "wf-m4-ap",
        name: "Assessment pack page",
        product: "assessment_pack"
      },
      pagePipeline,
      {
        steps: [
          {
            id: "ap",
            title: "Design Page",
            outputName: "page",
            canonical_step_id: "step_design_page"
          }
        ]
      }
    ),
    {
      id: "wf-m4-st",
      name: "Situated page",
      product: "situated_task",
      pageEnrichmentV2: false,
      partialPageOutputs: false,
      workflowOutputSpec: { pageEnrichmentV2: false, partialPageOutputs: false },
      steps: [
        {
          id: "st",
          title: "Design Page",
          outputName: "situated_task_page",
          canonical_step_id: "step_design_page"
        }
      ]
    },
    {
      id: "wf-m4-legacy-lj",
      name: "Legacy Learning Journey",
      product: "learning_journey",
      pageEnrichmentV2: false,
      partialPageOutputs: false,
      workflowOutputSpec: { pageEnrichmentV2: false, partialPageOutputs: false },
      steps: [
        {
          id: "lj",
          title: "Design Page",
          outputName: "learning_journey_page",
          canonical_step_id: "step_design_page"
        }
      ]
    }
  ];
  for (const wf of cases) {
    resetStores();
    useWorkflow(wf);
    const step = wf.steps[0];
    const result = await paste(wf, step.id, "not a capture");
    assert.equal(result.model && result.model.active, true, wf.id);
    assert.equal(result.model.classification, "validation_failure", wf.id);
    assert.equal(result.model.headline, "Let's try again", wf.id);
    assert.equal(result.stub.statusEl.textContent, "", wf.id);
    assert.equal(api.workflowRunStepHasBlockingCaptureErrors(step.id), true, wf.id);
    const exported = await diagnostics.exportGenerationDiagnostics({
      workflowId: wf.id,
      stepId: step.id
    });
    assert.equal(exported.export.steps[0].attempts.length, 1, wf.id);
    assert.equal(
      exported.export.steps[0].attempts[0].workflow_family,
      wf.product,
      wf.id
    );
  }
});

test("a retained revised-prompt copy empties the paste field without ending recovery", async () => {
  resetStores();
  const wf = useWorkflow(practiceV2Workflow("wf-m4-copy-clear"));
  api.setCurrentWorkflowRunIndexForTest(0);
  const failed = await paste(wf, "page", "not a page");
  assert.equal(failed.model.retention.mayClaimRetention, true);
  assert.equal(failed.model.consecutiveUnsuccessfulCount, 1);
  assert.equal(
    api.clearVisibleFailedCaptureAfterRevisedPromptCopyForTest(failed.stub.li, "page"),
    true
  );
  assert.equal(failed.stub.ta.value, "");
  assert.equal(api.getGenerationRecoveryModelForTest("page").active, true);
  assert.equal(api.getGenerationRecoveryModelForTest("page").headline, "Let's try again");
  assert.equal(api.getGenerationRecoveryModelForTest("page").consecutiveUnsuccessfulCount, 1);
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("page"), true);
  assert.equal(
    api.resolveWorkflowRunNextStepDisabledReason(wf.steps[0], "page", wf, failed.stub.li, 0, 2),
    "Fix the validation errors in this step's result before continuing."
  );
  const hydrated = api.syncWorkflowRunCapturedOutputToState(failed.stub.li, { source: "sync_all_dom" });
  if (hydrated && typeof hydrated.then === "function") {
    try {
      await hydrated;
    } catch (err) {
      if (!/setTimeout/.test(String(err && err.message))) throw err;
    }
  }
  assert.equal(failed.stub.ta.value, "");
  assert.equal(api.getGenerationRecoveryModelForTest("page").active, true);
  assert.equal(api.getGenerationRecoveryModelForTest("page").consecutiveUnsuccessfulCount, 1);
  const recovered = await paste(wf, "page", practicePartialDesignPage());
  assert.equal(recovered.model.active, false, recovered.model && recovered.model.findings ? recovered.model.findings.message : "");
  assert.equal(recovered.stub.statusEl.textContent, "Step complete");
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "page" });
  assert.equal(exported.export.steps[0].attempts.length, 1);
  assert.equal(exported.export.steps[0].attempts[0].submitted_response, "not a page");
});

test("an inability report stays in recovery when the retained revised prompt is copied", async () => {
  resetStores();
  const wf = useWorkflow(practicePageWorkflow("wf-m4-copy-inability"));
  const failed = await paste(wf, "page", inabilityReport());
  assert.equal(failed.model.classification, "inability_report");
  assert.equal(failed.model.retention.mayClaimRetention, true);
  assert.equal(
    api.clearVisibleFailedCaptureAfterRevisedPromptCopyForTest(failed.stub.li, "page"),
    true
  );
  assert.equal(failed.stub.ta.value, "");
  assert.equal(api.getGenerationRecoveryModelForTest("page").classification, "inability_report");
  assert.equal(api.getGenerationRecoveryModelForTest("page").consecutiveUnsuccessfulCount, 1);
  const rows = await resources.listActiveResources(wf.id);
  assert.equal(rows.some((row) => row.slot_key === "run_capture:page:final"), false);
  assert.equal(rows.some((row) => row.slot_key === "run_capture:page:raw"), false);
  const again = await paste(wf, "page", "still not a page");
  assert.equal(again.model.consecutiveUnsuccessfulCount, 2);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "page" });
  assert.equal(exported.export.steps[0].attempts.length, 2);
  assert.equal(exported.export.steps[0].attempts[0].submitted_response, "still not a page");
  assert.equal(exported.export.steps[0].attempts[1].submitted_response, inabilityReport());
});

test("a revised-prompt copy does not clear the field when the failure was not retained", async () => {
  resetStores();
  const wf = useWorkflow(practicePageWorkflow("wf-m4-copy-unretained"));
  const original = resources.putTextResource;
  resources.putTextResource = function () {
    return Promise.resolve({ ok: false, code: "quota_exceeded", message: "disk full" });
  };
  try {
    const failed = await paste(wf, "page", "not a page");
    assert.equal(failed.model.retention.mayClaimRetention, false);
    assert.equal(
      api.clearVisibleFailedCaptureAfterRevisedPromptCopyForTest(failed.stub.li, "page"),
      false
    );
    assert.equal(failed.stub.ta.value, "not a page");
    assert.equal(api.getGenerationRecoveryModelForTest("page").active, true);
  } finally {
    resources.putTextResource = original;
  }
});

test("a step that does not store an artefact does not open the recovery panel", async () => {
  resetStores();
  const wf = useWorkflow({
    id: "wf-m4-notes",
    name: "Notes only",
    product: "interactive",
    steps: [{ id: "notes", title: "Discuss the brief" }]
  });
  const result = await paste(wf, "notes", "A paragraph of discussion.");
  assert.equal(result.model == null || result.model.active !== true, true);
  assert.equal(result.stub.statusEl.textContent, "Step complete");
});
