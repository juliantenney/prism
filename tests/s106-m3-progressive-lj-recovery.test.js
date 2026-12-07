/**
 * Sprint 106 M3 — progressive Learning Journey recovery integration.
 * Diagnostic lifecycle guards from the M2 acceptance refinements are included.
 */
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const ljAssemble = require("../lib/learning-journey-assemble.js");
const ljDesign = require("../lib/learning-journey-design-page.js");
const ljPrompts = require("../lib/learning-journey-sibling-prompts.js");
const ljShared = require("../lib/learning-journey-shared-source.js");
const { loadPrismAppJsTestApi, createPrismVmElementStub } = require("./prism-vm-lib-bootstrap.js");

function loadHarness() {
  const loaded = loadPrismAppJsTestApi({
    extraLibs: [
      "lib/prism-workflow-resources.js",
      "lib/generation-failure-recovery.js",
      "lib/generation-failure-diagnostics.js",
      "lib/learning-journey-assemble.js",
      "lib/learning-journey-shared-source.js",
      "lib/learning-journey-design-page.js",
      "lib/learning-journey-sibling-prompts.js"
    ]
  });
  const host = loaded.window || loaded.sandbox;
  if (host) {
    host.PRISM_LEARNING_JOURNEY_ASSEMBLE = ljAssemble;
    host.PRISM_LEARNING_JOURNEY_SHARED_SOURCE = ljShared;
    host.PRISM_LEARNING_JOURNEY_DESIGN_PAGE = ljDesign;
    host.PrismLearningJourneySiblingPrompts = ljPrompts;
  }
  if (loaded.sandbox && loaded.sandbox.globalThis) {
    loaded.sandbox.globalThis.PRISM_LEARNING_JOURNEY_ASSEMBLE = ljAssemble;
    loaded.sandbox.globalThis.PRISM_LEARNING_JOURNEY_SHARED_SOURCE = ljShared;
    loaded.sandbox.globalThis.PRISM_LEARNING_JOURNEY_DESIGN_PAGE = ljDesign;
    loaded.sandbox.globalThis.PrismLearningJourneySiblingPrompts = ljPrompts;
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

function makeProgressiveWorkflow(id) {
  return {
    id: id,
    name: "Economics – Marginal Transit Decisions",
    product: "learning_journey",
    progressive_capture_version: ljAssemble.PROGRESSIVE_CAPTURE_VERSION,
    outputSpec: {
      partialPageOutputs: true,
      progressiveCaptureVersion: ljAssemble.PROGRESSIVE_CAPTURE_VERSION
    },
    steps: [
      {
        id: "s1",
        title: "Requirements",
        outputName: "learning_requirements",
        canonical_step_id: "step_journey_requirements"
      },
      {
        id: "s2",
        title: "Progression",
        outputName: "learning_progression",
        canonical_step_id: "step_journey_progression",
        inputBindings: [{ kind: "internal", sourceStepId: "s1", artifactName: "learning_requirements" }]
      }
    ],
    workflowBriefResolution: {
      initialBrief: {
        topic: "Marginal analysis in municipal transit",
        allocated_minutes: 90,
        learner_level: "First-year undergraduate"
      }
    }
  };
}

function validStage1() {
  return {
    artifact_type: "learning_journey_stage",
    schema_version: "1.0.0",
    stage: "learning_requirements",
    journey_allocated_minutes: 90,
    learning_outcomes: {
      learning_outcomes: [
        {
          statement: "Interpret marginal cost and marginal benefit in a transit pricing decision.",
          related_concepts: ["marginal cost", "opportunity cost"],
          cognitive_level: "apply"
        },
        {
          statement: "Evaluate trade-offs across competing municipal transit policy options.",
          related_concepts: ["trade-offs", "externalities"],
          cognitive_level: "evaluate"
        }
      ],
      learner_level: "First-year undergraduate"
    },
    learner_profile: "Introductory economics students with basic algebra.",
    purpose: "Build practical marginal-decision fluency in real municipal policy contexts.",
    body_of_knowledge: ["Marginal cost", "Opportunity cost", "Externalities"],
    constraints_and_tradeoffs: "Strictly 90 minutes total; favour depth over formulaic drill.",
    journal_orientation: "Developmental visibility across initial and revised policy judgements."
  };
}

function validStage2() {
  return {
    artifact_type: "learning_journey_stage",
    schema_version: "1.0.0",
    stage: "learning_progression",
    journey_structure: {
      mode: "single",
      rationale: "Single 90-minute arc moving from concept grounding to defended policy judgement."
    },
    developmental_phases: [
      {
        phase_id: "P1",
        title: "Concept Grounding",
        purpose: "Establish marginal vs average reasoning.",
        indicative_minutes: 30,
        scaffolding_and_evidence: "Worked examples with immediate check prompts.",
        dependencies: []
      },
      {
        phase_id: "P2",
        title: "Policy Application",
        purpose: "Apply marginal reasoning and externalities to an authentic transit choice.",
        indicative_minutes: 60,
        scaffolding_and_evidence: "Guided practice followed by situated policy recommendation.",
        dependencies: ["P1"]
      }
    ],
    developmental_arc: "Progresses from conceptual distinction to defended policy judgement.",
    journal_note: "Track learner policy rationale from initial estimate to final recommendation."
  };
}

function inabilityReport() {
  return {
    artifact_type: "prism_generation_inability_report",
    schema_version: "1.0.0",
    cannot_satisfy: true,
    summary: "The requested outcomes cannot be covered inside the allocated minutes.",
    unsatisfied_requirements: [
      {
        requirement: "Cover three evaluated outcomes in 90 minutes",
        reason: "Each outcome needs its own worked policy decision."
      }
    ]
  };
}

function useWorkflow(id) {
  const wf = makeProgressiveWorkflow(id);
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  return wf;
}

async function paste(wf, stepId, value, source) {
  const step = wf.steps.find((row) => row.id === stepId);
  const stub = makeStepLi(step, value);
  api.syncWorkflowRunCapturedOutputToState(stub.li, { source: source || "user_input" });
  const model = await api.awaitGenerationRecoveryForTest(stepId);
  return { stub, model };
}

function extractFunction(source, signature) {
  const start = source.indexOf(signature);
  assert.ok(start >= 0, "missing " + signature);
  const brace = source.indexOf("{", start);
  let depth = 0;
  let mode = "code";
  for (let i = brace; i < source.length; i += 1) {
    const c = source[i];
    const n = source[i + 1];
    if (mode === "line") {
      if (c === "\n") mode = "code";
      continue;
    }
    if (mode === "block") {
      if (c === "*" && n === "/") {
        mode = "code";
        i += 1;
      }
      continue;
    }
    if (mode !== "code") {
      if (c === "\\") {
        i += 1;
        continue;
      }
      if (c === mode) mode = "code";
      continue;
    }
    if (c === "/" && n === "/") {
      mode = "line";
      continue;
    }
    if (c === "/" && n === "*") {
      mode = "block";
      i += 1;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      mode = c;
      continue;
    }
    if (c === "{") depth += 1;
    if (c === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error("unclosed " + signature);
}

test("ordinary capture reset and stage invalidation do not purge diagnostics", () => {
  const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  const captureReset = extractFunction(app, "function clearWorkflowRunCaptureState(");
  const invalidation = extractFunction(app, "function invalidateDownstreamLearningJourneyStages(");
  const clearRun = extractFunction(app, "function executeClearWorkflowRunData(");
  const deletion = extractFunction(app, "async function handleDeleteWorkflow(");
  const duplicate = extractFunction(app, "async function handleDuplicateWorkflow(");
  assert.equal(captureReset.includes("clearGenerationDiagnosticsForWorkflow"), false);
  assert.equal(invalidation.includes("clearGenerationDiagnosticsForWorkflow"), false);
  assert.equal(clearRun.includes("clearGenerationDiagnosticsForWorkflow"), true);
  assert.equal(deletion.includes("clearGenerationDiagnosticsForWorkflow"), true);
  assert.equal(duplicate.includes("excludeSlotKey"), true);
  assert.match(deletion, /does not add a transactional delete/);
  assert.match(app, /Copy revised prompt/);
  assert.match(app, /Download support information/);
  assert.equal(app.includes("showModal"), true);
  const recoveryFn = extractFunction(app, "function renderGenerationRecoveryPanel(");
  assert.equal(recoveryFn.includes("showModal"), false);
});

test("progressive Stage 1 failure offers recovery, keeps one diagnostic, and ignores repeat sync", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-fail");
  const first = await paste(wf, "s1", "not a stage capture");
  assert.equal(first.model.active, true);
  assert.equal(first.model.classification, "validation_failure");
  assert.equal(first.model.consecutiveUnsuccessfulCount, 1);
  assert.equal(first.model.hardRetryLimit, false);
  assert.equal(first.model.claimsPreviousSavedUnchanged, false);
  assert.equal(first.model.headline, "Let's try again");
  assert.equal(
    first.model.guidance,
    "PRISM couldn't use this response. Copy the revised prompt into your AI chat, then paste the new response."
  );
  assert.doesNotMatch(first.model.guidance, /hard retry|upstream decisions|diagnostic/);
  assert.equal(
    first.model.disclosure,
    "Support information may contain your content and AI responses."
  );
  assert.equal(first.model.retention.mayClaimRetention, true);
  assert.match(first.model.recoveryPromptText, /PRISM_GENERATION_RECOVERY_PROMPT_V1/);
  assert.equal(first.model.promptSource.source, "reconstructed");
  assert.match(first.model.recoveryPromptText, /No copied generation prompt was available/);
  assert.ok(first.model.recoveryPromptText.includes(first.model.findings.message));
  assert.equal(first.stub.statusEl.textContent, "");
  assert.doesNotMatch(first.stub.statusEl.textContent, /validation errors/i);
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s1"), true);

  const again = await paste(wf, "s1", "not a stage capture", "user_input");
  assert.equal(again.model.consecutiveUnsuccessfulCount, 1);
  const hydrated = await paste(wf, "s1", "not a stage capture", "sync_all_dom");
  assert.equal(hydrated.model.consecutiveUnsuccessfulCount, 1);
  assert.equal(hydrated.model.retention, null);
  const revalidated = await paste(wf, "s1", "not a stage capture", "next_click_normalize");
  assert.equal(revalidated.model.consecutiveUnsuccessfulCount, 1);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "s1" });
  assert.equal(exported.export.steps[0].attempts.length, 1);
  assert.equal(exported.export.steps[0].attempts[0].submitted_response, "not a stage capture");
  assert.equal(
    exported.export.steps[0].attempts[0].original_assembled_prompt,
    first.model.promptSource.promptText
  );
  assert.equal(exported.export.steps[0].attempts[0].prompt_source, "reconstructed");
  assert.equal(exported.export.steps[0].attempts[0].prompt_snapshot_present, false);
  assert.equal(exported.export.automatic_transmission, false);
});

test("copying a revised prompt does not replace the original snapshot, and a changed prompt is stale", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-snapshot");
  const step = wf.steps[0];
  const failed = await paste(wf, "s1", "still not valid");
  const originalPrompt = failed.model.promptSource.promptText;
  assert.equal(failed.model.promptSource.source, "reconstructed");
  const savedSnapshot = await diagnostics.saveGenerationPromptSnapshot({
    workflowId: wf.id,
    stepId: "s1",
    promptText: originalPrompt
  });
  assert.equal(savedSnapshot.mayClaimRetention, true);
  api.captureGenerationPromptSnapshotFromCopiedInstructionsForTest(step, wf, originalPrompt);
  const saved = await paste(wf, "s1", "still not valid, second attempt");
  assert.equal(saved.model.promptSource.source, "snapshot");
  assert.equal(saved.model.promptSource.staleSnapshotDiscarded, false);
  assert.ok(saved.model.recoveryPromptText.includes(originalPrompt));
  const copiedExport = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "s1" });
  const copiedAttempt = copiedExport.export.steps[0].attempts[0];
  assert.equal(copiedAttempt.prompt_source, "copied_snapshot");
  assert.equal(copiedAttempt.prompt_snapshot_present, true);
  assert.equal(copiedAttempt.original_assembled_prompt, originalPrompt);
  api.captureGenerationPromptSnapshotFromCopiedInstructionsForTest(step, wf, saved.model.recoveryPromptText);
  const snapshot = await diagnostics.readGenerationPromptSnapshot({ workflowId: wf.id, stepId: "s1" });
  assert.equal(snapshot.promptText, originalPrompt);

  step.title = "Requirements after the brief changed";
  const stale = await paste(wf, "s1", "another invalid capture");
  assert.equal(stale.model.promptSource.staleSnapshotDiscarded, true);
  assert.equal(stale.model.promptSource.source, "reconstructed");
  assert.match(stale.model.recoveryPromptText, /out of date/);
  assert.match(stale.model.recoveryPromptText, /Requirements after the brief changed/);
  const staleExport = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "s1" });
  const staleAttempt = staleExport.export.steps[0].attempts[0];
  assert.equal(staleAttempt.prompt_source, "reconstructed");
  assert.equal(staleAttempt.prompt_snapshot_present, false);
  assert.match(staleAttempt.original_assembled_prompt, /Requirements after the brief changed/);
  const stillOriginal = await diagnostics.readGenerationPromptSnapshot({ workflowId: wf.id, stepId: "s1" });
  assert.equal(stillOriginal.promptText, originalPrompt);
});

test("three distinct failures raise guidance without a hard stop, and a valid replacement restores the step", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-repeat");
  await paste(wf, "s1", "bad one");
  await paste(wf, "s1", "bad two");
  const third = await paste(wf, "s1", "bad three");
  assert.equal(third.model.consecutiveUnsuccessfulCount, 3);
  assert.equal(third.model.recommendSupport, true);
  assert.equal(third.model.hardRetryLimit, false);
  assert.match(third.model.guidance, /Still having trouble\? Check your brief and earlier steps/);
  assert.doesNotMatch(third.model.guidance, /hard retry|upstream decisions/);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "s1" });
  assert.equal(exported.export.steps[0].attempts.length, 3);

  const recovered = await paste(wf, "s1", JSON.stringify(validStage1()));
  assert.equal(recovered.model.active, false);
  assert.equal(recovered.model.consecutiveUnsuccessfulCount, 0);
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s1"), false);
  assert.equal(recovered.stub.statusEl.textContent, "Step complete");
  assert.equal(await api.awaitGenerationSupportQuietForTest("s1"), true);
  api.forgetGenerationRecoverySessionForTest();
  const reloaded = await paste(wf, "s1", JSON.stringify(validStage1()), "sync_all_dom");
  assert.equal(reloaded.model.active, false);
  assert.equal(reloaded.stub.statusEl.textContent, "Step complete");
  assert.equal(await api.awaitGenerationSupportQuietForTest("s1"), true);
  const after = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "s1" });
  assert.equal(after.export.steps[0].attempts.length, 3);
});

test("a valid inability report is not accepted and still offers recovery", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-inability");
  const result = await paste(wf, "s1", JSON.stringify(inabilityReport()));
  assert.equal(result.model.classification, "inability_report");
  assert.equal(result.model.active, true);
  assert.equal(result.model.headline, "The AI needs your help");
  assert.match(result.model.guidance, /The AI said it couldn't meet this step/);
  assert.match(result.model.guidance, /Review what the AI couldn't do before you try again/);
  assert.match(result.model.guidance, /Cover three evaluated outcomes in 90 minutes/);
  assert.match(result.model.guidance, /Each outcome needs its own worked policy decision/);
  assert.doesNotMatch(result.model.guidance, /\{/);
  assert.equal(result.stub.statusEl.textContent, "");
  assert.doesNotMatch(result.stub.statusEl.textContent, /Step complete/i);
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s1"), true);
  assert.equal(api.isWorkflowRunStepCaptureReadyForAdvance(wf.steps[0], "s1", wf, result.stub.li), false);
  assert.equal(result.model.promptSource.source, "reconstructed");
  assert.match(result.model.recoveryPromptText, /STEP 1 OUTPUT: learning_requirements/);
  const rows = await resources.listActiveResources(wf.id);
  assert.equal(rows.some((row) => row.slot_key === "run_capture:s1:final"), false);
  assert.equal(rows.some((row) => row.slot_key === "run_capture:s1:raw"), false);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "s1" });
  assert.equal(exported.export.steps[0].attempts[0].classification, "inability_report");
});

test("invalidating Stage 1 reports blocked downstream work and does not claim a prior accept remains", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-downstream");
  const first = await paste(wf, "s1", JSON.stringify(validStage1()));
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s1"), false, first.stub.statusEl.textContent);
  const second = await paste(wf, "s2", JSON.stringify(validStage2()));
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s2"), false, second.stub.statusEl.textContent);
  const failed = await paste(wf, "s1", "requirements replaced with prose");
  assert.equal(failed.model.active, true);
  assert.match(failed.model.workStatus, /Later steps that use this one need to be done again/);
  assert.equal(failed.model.claimsPreviousSavedUnchanged, false);
  assert.doesNotMatch(failed.model.workStatus, /unchanged/i);
  assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s2"), true);
});

test("session hydration after reload does not create another diagnostic attempt", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-reload");
  await paste(wf, "s1", "reload me");
  api.forgetGenerationRecoverySessionForTest();
  const hydrated = await paste(wf, "s1", "reload me", "sync_all_dom");
  assert.equal(hydrated.model.active, true);
  assert.equal(hydrated.model.consecutiveUnsuccessfulCount, 0);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "s1" });
  assert.equal(exported.export.steps[0].attempts.length, 1);
  assert.equal(exported.export.steps[0].attempts[0].submitted_response, "reload me");
});

test("explicit Clear run data removes diagnostic history", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-clear");
  await paste(wf, "s1", "clear me");
  const before = await diagnostics.listDiagnosticSlotKeys(wf.id);
  assert.ok(before.length >= 1);
  await api.clearWorkflowRunDataForTest(wf.id);
  const after = await diagnostics.listDiagnosticSlotKeys(wf.id);
  assert.equal(after.length, 0);
  const model = api.getGenerationRecoveryModelForTest("s1");
  assert.equal(!model || model.active !== true, true);
});

test("diagnostic storage failure still leaves recovery available", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-storage");
  const original = resources.putTextResource;
  resources.putTextResource = function () {
    return Promise.resolve({ ok: false, code: "quota_exceeded", message: "disk full" });
  };
  try {
    const failed = await paste(wf, "s1", "storage failed paste");
    assert.equal(failed.model.active, true);
    assert.equal(failed.model.retention.mayClaimRetention, false);
    assert.equal(failed.model.retention.persistence, "failed");
    assert.match(failed.model.recoveryPromptText, /STEP 1 OUTPUT: learning_requirements/);
    assert.equal(api.workflowRunStepHasBlockingCaptureErrors("s1"), true);
    assert.equal(api.clearVisibleFailedCaptureAfterRevisedPromptCopyForTest(failed.stub.li, "s1"), false);
    assert.equal(failed.stub.ta.value, "storage failed paste");
  } finally {
    resources.putTextResource = original;
  }
});

test("a retained revised-prompt copy clears a progressive stage field without ending recovery", async () => {
  resetStores();
  const wf = useWorkflow("wf-m3-copy-clear");
  const failed = await paste(wf, "s1", "not a stage capture");
  assert.equal(failed.model.retention.mayClaimRetention, true);
  assert.equal(api.clearVisibleFailedCaptureAfterRevisedPromptCopyForTest(failed.stub.li, "s1"), true);
  assert.equal(failed.stub.ta.value, "");
  const hydrated = api.syncWorkflowRunCapturedOutputToState(failed.stub.li, { source: "sync_all_dom" });
  if (hydrated && typeof hydrated.then === "function") {
    try {
      await hydrated;
    } catch (err) {
      if (!/setTimeout/.test(String(err && err.message))) throw err;
    }
  }
  assert.equal(failed.stub.ta.value, "");
  const model = api.getGenerationRecoveryModelForTest("s1");
  assert.equal(model.active, true);
  assert.equal(model.classification, "validation_failure");
  assert.equal(model.consecutiveUnsuccessfulCount, 1);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: wf.id, stepId: "s1" });
  assert.equal(exported.export.steps[0].attempts.length, 1);
  assert.equal(exported.export.steps[0].attempts[0].submitted_response, "not a stage capture");
});
