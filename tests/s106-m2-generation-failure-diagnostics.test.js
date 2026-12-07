"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const resources = require("../lib/prism-workflow-resources.js");
const diagnostics = require("../lib/generation-failure-diagnostics.js");
const recovery = require("../lib/generation-failure-recovery.js");

function setup() {
  resources.resetStorageBackendForTests();
  diagnostics.resetGenerationDiagnosticsForTests();
}

function attemptInput(overrides) {
  return Object.assign(
    {
      workflowId: "wf-1",
      stepId: "stage-1",
      ingress: "submission",
      classification: "validation_failure",
      submittedResponse: "not valid json",
      workflowFamily: "learning_journey",
      stageId: "learning_requirements",
      validatorId: "progressive_lj_stage",
      validatorVersion: "s105",
      findings: {
        message: "journey_allocated_minutes must be a positive integer",
        errors: ["invalid_journey_allocated_minutes"],
        validator_id: "progressive_lj_stage",
        validator_version: null
      },
      validationContext: { stage: "learning_requirements" },
      promptText: "ORIGINAL PROMPT A"
    },
    overrides || {}
  );
}

test("record keeps three distinct failures, exact paste, and drops the oldest", async () => {
  setup();
  const first = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ submittedResponse: "one\r\n  ", promptText: "ORIGINAL PROMPT A" })
  );
  assert.equal(first.persistence, "retained");
  assert.equal(first.mayClaimRetention, true);
  assert.equal(first.affectsValidation, false);
  assert.equal(first.affectsRecoveryAssembly, false);
  assert.equal(first.ringLength, 1);

  await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ submittedResponse: "two\r\n  ", promptText: "ORIGINAL PROMPT A" })
  );
  await diagnostics.recordGenerationDiagnosticAttempt(attemptInput({ submittedResponse: "three", promptText: "ORIGINAL PROMPT B" }));
  const fourth = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ submittedResponse: "four", promptText: "ORIGINAL PROMPT B" })
  );
  assert.equal(fourth.ringLength, 3);
  assert.ok(fourth.droppedAttemptId);

  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1", stepId: "stage-1" });
  assert.equal(exported.ok, true);
  const attempts = exported.export.steps[0].attempts;
  assert.deepEqual(
    attempts.map((row) => row.submitted_response),
    ["four", "three", "two\r\n  "]
  );
  assert.equal(attempts[2].submitted_response, "two\r\n  ");
  assert.equal(exported.export.automatic_transmission, false);
  assert.match(exported.export.support_notice, /educational content/i);
  assert.equal(attempts[0].original_assembled_prompt, "ORIGINAL PROMPT B");
  assert.equal(attempts[0].validation_context.stage, "learning_requirements");
  assert.equal(attempts[0].validator_version, "s105");

  const rows = await resources.listActiveResources("wf-1");
  const prompts = rows.find((row) => row.slot_key === diagnostics.promptsSlot("stage-1"));
  const map = JSON.parse(prompts.text_payload);
  assert.equal(Object.keys(map).length, 2);
  assert.equal(map[attempts[0].prompt_fingerprint].prompt_text, "ORIGINAL PROMPT B");
  assert.equal(map[attempts[2].prompt_fingerprint].prompt_text, "ORIGINAL PROMPT A");
});

test("export keeps the prompt bound to each failure when a later snapshot is saved", async () => {
  setup();
  await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ submittedResponse: "first failure", promptText: "PROMPT_ALPHA" })
  );
  const saved = await diagnostics.saveGenerationPromptSnapshot({
    workflowId: "wf-1",
    stepId: "stage-1",
    promptText: "PROMPT_BETA"
  });
  assert.equal(saved.persistence, "retained");
  await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ submittedResponse: "second failure", promptText: undefined, useStoredSnapshot: true })
  );
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1", stepId: "stage-1" });
  const attempts = exported.export.steps[0].attempts;
  assert.equal(attempts[0].submitted_response, "second failure");
  assert.equal(attempts[0].original_assembled_prompt, "PROMPT_BETA");
  assert.equal(attempts[1].submitted_response, "first failure");
  assert.equal(attempts[1].original_assembled_prompt, "PROMPT_ALPHA");
});

test("repeated sync does not duplicate, and a line-ending change is a different attempt", async () => {
  setup();
  const sameFindings = { errors: ["b", "a"], human_findings: ["Two", "One"], validator_version: null };
  const first = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ submittedResponse: "same\ntext", findings: sameFindings })
  );
  const again = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ submittedResponse: "same\ntext", findings: { errors: ["a", "b"], human_findings: ["One", "Two"], validator_version: null } })
  );
  assert.equal(again.persistence, "already_retained");
  assert.equal(again.deduplicated, true);
  assert.equal(again.attemptId, first.attemptId);
  assert.equal(again.ringLength, 1);

  const crlf = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ submittedResponse: "same\r\ntext", findings: sameFindings })
  );
  assert.equal(crlf.persistence, "retained");
  assert.equal(crlf.ringLength, 2);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1", stepId: "stage-1" });
  assert.equal(exported.export.steps[0].attempts[1].submitted_response, "same\ntext");
});

test("hydration and revalidation do not create diagnostic attempts", async () => {
  setup();
  const hydrated = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ ingress: "hydration", submittedResponse: "from disk" })
  );
  const revalidated = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ ingress: "revalidation", submittedResponse: "from disk" })
  );
  assert.equal(hydrated.ignoredSilentIngress, true);
  assert.equal(hydrated.mayClaimRetention, false);
  assert.equal(revalidated.persistence, "unchanged");
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1" });
  assert.equal(exported.export.steps.length, 0);

  await diagnostics.recordGenerationDiagnosticAttempt(attemptInput({ submittedResponse: "real" }));
  const quiet = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ ingress: "hydration", submittedResponse: "brand new paste" })
  );
  assert.equal(quiet.recorded, undefined);
  assert.equal(quiet.mayClaimRetention, false);
  const after = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1", stepId: "stage-1" });
  assert.equal(after.export.steps[0].attempts.length, 1);
  assert.equal(after.export.steps[0].attempts[0].submitted_response, "real");
});

test("concurrent writes keep the three newest and do not drop an in-order update", async () => {
  setup();
  const pending = [1, 2, 3, 4].map((n) =>
    diagnostics.recordGenerationDiagnosticAttempt(
      attemptInput({ submittedResponse: "paste-" + n, promptText: "P" + n })
    )
  );
  const results = await Promise.all(pending);
  assert.equal(results.filter((row) => row.persistence === "retained").length, 4);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1", stepId: "stage-1" });
  assert.deepEqual(
    exported.export.steps[0].attempts.map((row) => row.submitted_response),
    ["paste-4", "paste-3", "paste-2"]
  );
});

test("a cleanup epoch stops an in-flight write from recreating diagnostic records", async () => {
  setup();
  const backend = resources.resetStorageBackendForTests();
  diagnostics.resetGenerationDiagnosticsForTests();
  const orig = backend.putMeta.bind(backend);
  let releaseGate;
  const gate = new Promise((resolve) => {
    releaseGate = resolve;
  });
  let signalled = false;
  let entered;
  const enteredPromise = new Promise((resolve) => {
    entered = resolve;
  });
  backend.putMeta = function (record) {
    if (!signalled && String(record.slot_key || "").endsWith(":prompts")) {
      signalled = true;
      entered();
      return gate.then(function () {
        return orig(record);
      });
    }
    return orig(record);
  };

  const pending = diagnostics.recordGenerationDiagnosticAttempt(attemptInput());
  await enteredPromise;
  const clearing = diagnostics.clearGenerationDiagnosticsForWorkflow("wf-1");
  releaseGate();
  const recorded = await pending;
  await clearing;
  assert.equal(recorded.mayClaimRetention, false);
  assert.equal(recorded.persistence, "not_retained");
  assert.equal(recorded.affectsValidation, false);
  const keys = await diagnostics.listDiagnosticSlotKeys("wf-1");
  assert.deepEqual(keys, []);
});

test("a write queued before cleanup does not land after the cleanup", async () => {
  setup();
  const pending = diagnostics.recordGenerationDiagnosticAttempt(attemptInput({ submittedResponse: "late" }));
  const clearing = diagnostics.clearGenerationDiagnosticsForWorkflow("wf-1");
  const recorded = await pending;
  await clearing;
  assert.equal(recorded.persistence, "not_retained");
  assert.equal(recorded.mayClaimRetention, false);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1" });
  assert.equal(exported.export.steps.length, 0);
});

test("clear removes rings, bound prompts, and snapshots without deleting accepted captures", async () => {
  setup();
  await resources.putTextResource({
    workflow_id: "wf-1",
    slot_key: "run_capture:stage-1:final",
    mime_type: "application/json",
    text_payload: "{\"artifact_type\":\"kept\"}"
  });
  await diagnostics.saveGenerationPromptSnapshot({
    workflowId: "wf-1",
    stepId: "stage-1",
    promptText: "SNAPSHOT"
  });
  await diagnostics.recordGenerationDiagnosticAttempt(attemptInput());
  const cleared = await diagnostics.clearGenerationDiagnosticsForWorkflow("wf-1");
  assert.equal(cleared.ok, true);
  assert.ok(cleared.deleted_count >= 1);
  const rows = await resources.listActiveResources("wf-1");
  assert.equal(rows.some((row) => diagnostics.isDiagnosticSlotKey(row.slot_key)), false);
  const kept = rows.find((row) => row.slot_key === "run_capture:stage-1:final");
  assert.equal(kept.text_payload, "{\"artifact_type\":\"kept\"}");
});

test("workflow resource deletion removes diagnostic resources", async () => {
  setup();
  await diagnostics.recordGenerationDiagnosticAttempt(attemptInput({ submittedResponse: "gone" }));
  const deleted = await resources.deleteResourcesForWorkflow("wf-1");
  assert.equal(deleted.ok, true);
  const rows = await resources.listActiveResources("wf-1");
  assert.equal(rows.length, 0);
});

test("storage failure does not claim retention or block recovery prompt assembly", async () => {
  setup();
  const original = resources.putTextResource;
  resources.putTextResource = function () {
    return Promise.resolve({ ok: false, code: "quota_exceeded", message: "disk full" });
  };
  try {
    const stored = await diagnostics.recordGenerationDiagnosticAttempt(attemptInput());
    const assembled = recovery.assembleGenerationRecoveryPrompt({
      originalAssembledPrompt: "ORIGINAL PROMPT A",
      findings: { message: "journey_allocated_minutes must be a positive integer" }
    });
    assert.equal(stored.ok, false);
    assert.equal(stored.persistence, "failed");
    assert.equal(stored.mayClaimRetention, false);
    assert.equal(stored.code, "quota_exceeded");
    assert.equal(stored.affectsRecoveryAssembly, false);
    assert.equal(stored.affectsValidation, false);
    assert.equal(assembled.ok, true);
    assert.match(assembled.recoveryPromptText, /ORIGINAL PROMPT A/);
  } finally {
    resources.putTextResource = original;
  }
});

test("inability reports are stored as diagnostics and never as accepted captures", async () => {
  setup();
  const stored = await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({
      classification: "inability_report",
      submittedResponse: "{\"artifact_type\":\"prism_generation_inability_report\"}"
    })
  );
  assert.equal(stored.persistence, "retained");
  assert.equal(stored.classification, "inability_report");
  const keys = await diagnostics.listDiagnosticSlotKeys("wf-1");
  assert.ok(keys.every((key) => diagnostics.isDiagnosticSlotKey(key)));
  assert.equal(keys.some((key) => /^run_capture:[^_].*:(final|raw)$/i.test(key)), false);
  const rows = await resources.listActiveResources("wf-1");
  assert.equal(rows.some((row) => row.slot_key === "run_capture:stage-1:final"), false);
  assert.equal(rows.some((row) => row.slot_key === "run_capture:stage-1:raw"), false);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1", stepId: "stage-1" });
  assert.equal(exported.export.steps[0].attempts[0].classification, "inability_report");
  assert.equal(
    exported.export.steps[0].attempts[0].submitted_response,
    "{\"artifact_type\":\"prism_generation_inability_report\"}"
  );
});

test("fingerprint collisions do not merge different submissions or prompt bodies", async () => {
  setup();
  diagnostics.setGenerationDiagnosticFingerprintForTests(function () {
    return "fnv:forced-collision";
  });
  try {
    await diagnostics.recordGenerationDiagnosticAttempt(
      attemptInput({ submittedResponse: "alpha paste", promptText: "PROMPT_ONE" })
    );
    await diagnostics.recordGenerationDiagnosticAttempt(
      attemptInput({ submittedResponse: "beta paste", promptText: "PROMPT_TWO" })
    );
    const again = await diagnostics.recordGenerationDiagnosticAttempt(
      attemptInput({ submittedResponse: "alpha paste", promptText: "PROMPT_ONE" })
    );
    assert.equal(again.persistence, "already_retained");
    assert.equal(again.deduplicated, true);
    const exported = await diagnostics.exportGenerationDiagnostics({
      workflowId: "wf-1",
      stepId: "stage-1"
    });
    const attempts = exported.export.steps[0].attempts;
    assert.deepEqual(
      attempts.map((row) => row.submitted_response),
      ["beta paste", "alpha paste"]
    );
    assert.equal(attempts[0].original_assembled_prompt, "PROMPT_TWO");
    assert.equal(attempts[1].original_assembled_prompt, "PROMPT_ONE");
    assert.notEqual(attempts[0].prompt_store_key, attempts[1].prompt_store_key);
  } finally {
    diagnostics.resetGenerationDiagnosticsForTests();
  }
});

test("workflow duplication can exclude diagnostic history without touching the source", async () => {
  setup();
  await resources.putTextResource({
    workflow_id: "wf-source",
    slot_key: "run_capture:stage-1:final",
    mime_type: "application/json",
    text_payload: "{\"artifact_type\":\"kept\"}"
  });
  await diagnostics.saveGenerationPromptSnapshot({
    workflowId: "wf-source",
    stepId: "stage-1",
    promptText: "SNAPSHOT BODY"
  });
  await diagnostics.recordGenerationDiagnosticAttempt(
    attemptInput({ workflowId: "wf-source", submittedResponse: "failed paste", promptText: "PROMPT BODY" })
  );
  const cloned = await resources.cloneResourcesForWorkflow("wf-source", "wf-copy", {
    excludeSlotKey: function (slotKey) {
      return diagnostics.isDiagnosticSlotKey(slotKey);
    }
  });
  assert.equal(cloned.ok, true);
  const sourceRows = await resources.listActiveResources("wf-source");
  const copyRows = await resources.listActiveResources("wf-copy");
  assert.equal(sourceRows.some((row) => diagnostics.isDiagnosticSlotKey(row.slot_key)), true);
  assert.equal(copyRows.some((row) => diagnostics.isDiagnosticSlotKey(row.slot_key)), false);
  assert.equal(
    copyRows.find((row) => row.slot_key === "run_capture:stage-1:final").text_payload,
    "{\"artifact_type\":\"kept\"}"
  );
  const sourceExport = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-source", stepId: "stage-1" });
  assert.equal(sourceExport.export.steps[0].attempts[0].submitted_response, "failed paste");
  assert.equal(sourceExport.export.steps[0].attempts[0].original_assembled_prompt, "PROMPT BODY");
});

test("diagnostic cleanup policy keeps ordinary resets and records partial deletion", () => {
  const policy = diagnostics.generationDiagnosticCleanupPolicy();
  assert.equal(policy.explicit_clear_run_data, "purge");
  assert.equal(policy.workflow_deletion, "purge");
  assert.equal(policy.capture_state_reset, "retain");
  assert.equal(policy.stage_invalidation, "retain");
  assert.match(policy.partial_workflow_deletion_failure, /transactional/i);
});

test("separate steps keep separate rings", async () => {
  setup();
  await Promise.all([
    diagnostics.recordGenerationDiagnosticAttempt(attemptInput({ stepId: "stage-1", submittedResponse: "A" })),
    diagnostics.recordGenerationDiagnosticAttempt(attemptInput({ stepId: "stage-2", submittedResponse: "B" }))
  ]);
  const exported = await diagnostics.exportGenerationDiagnostics({ workflowId: "wf-1" });
  const byStep = {};
  exported.export.steps.forEach((step) => {
    byStep[step.step_id] = step.attempts.map((row) => row.submitted_response);
  });
  assert.deepEqual(byStep["stage-1"], ["A"]);
  assert.deepEqual(byStep["stage-2"], ["B"]);
});
