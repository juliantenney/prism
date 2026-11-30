/**
 * Workflow duplication is a complete, independent copy: definition, Run state (captures,
 * completion), Learning Journey stage data and every workflow-owned resource. Internal
 * references (step ids, resource ids, slot keys, workflow id) are remapped to the copy, and
 * nothing in the duplicate may share state with, or point back at, the original.
 */

"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { runPrismLibScriptsInSandbox, PEDAGOGICAL_ICON_LIBS } = require("./prism-vm-lib-bootstrap.js");
const workflowResources = require("../lib/prism-workflow-resources.js");

const repoRoot = path.resolve(__dirname, "..");
const appJsPath = path.join(repoRoot, "app.js");
const SOURCE_ID = "wf-dup-source";

function createElementStub() {
  return {
    value: "",
    textContent: "",
    className: "",
    classList: { add() {}, remove() {}, contains: () => false, toggle: () => false },
    style: {},
    dataset: {},
    children: [],
    appendChild() {},
    removeChild() {},
    setAttribute() {},
    removeAttribute() {},
    getAttribute: () => null,
    addEventListener() {},
    removeEventListener() {},
    focus() {},
    click() {},
    querySelector: () => null,
    querySelectorAll: () => []
  };
}

function boot() {
  const storage = {};
  const localStorage = {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
    setItem: (k, v) => {
      storage[k] = String(v);
    },
    removeItem: (k) => {
      delete storage[k];
    }
  };
  const source = fs.readFileSync(appJsPath, "utf8");
  const sandbox = { console, setTimeout, clearTimeout, Promise, _: { debounce: (fn) => fn } };
  const elementStore = new Map();
  const documentStub = {
    readyState: "complete",
    addEventListener() {},
    createElement: () => createElementStub(),
    getElementById(id) {
      if (!elementStore.has(id)) elementStore.set(id, createElementStub());
      return elementStore.get(id);
    },
    querySelector: () => createElementStub(),
    querySelectorAll: () => [],
    body: { appendChild() {}, removeChild() {} }
  };
  let uuidCounter = 0;
  const toasts = [];
  const windowStub = {
    document: documentStub,
    addEventListener() {},
    removeEventListener() {},
    location: { hash: "", pathname: "/" },
    _: sandbox._,
    Utils: { debounce: (fn) => fn, uuid: () => "uuid-" + ++uuidCounter },
    localStorage,
    prompt: () => null,
    URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} },
    Blob: function Blob() {},
    Library: {
      importPromptsFromEntries: () => Promise.resolve({ added: 0, updated: 0, skipped: 0 }),
      getAllPrompts: () => Promise.resolve([])
    },
    __PRISM_TEST_HARNESS__: true
  };
  sandbox.document = documentStub;
  sandbox.window = windowStub;
  windowStub.window = windowStub;
  workflowResources.resetStorageBackendForTests();
  sandbox.PRISM_WORKFLOW_RESOURCES = workflowResources;
  windowStub.PRISM_WORKFLOW_RESOURCES = workflowResources;
  vm.createContext(sandbox);
  runPrismLibScriptsInSandbox(sandbox, repoRoot, PEDAGOGICAL_ICON_LIBS);
  vm.runInContext(source, sandbox, { filename: "app.js" });
  const api = sandbox.window.__PRISM_TEST_API;
  assert.ok(api, "test API is exposed");
  return { api, toasts, storage };
}

function step(id, title, outputName, sourceStepId, extra) {
  return Object.assign(
    {
      id,
      title,
      roleLabel: "",
      promptId: "",
      inputKind: "text",
      outputName,
      notes: "note for " + title,
      override_prompt_body: "PROMPT BODY for " + title,
      inputBindings: sourceStepId
        ? [{ kind: "internal", artifactName: "out_" + sourceStepId, sourceStepId }]
        : []
    },
    extra || {}
  );
}

function sourceWorkflow(options) {
  const o = options || {};
  const wf = {
    id: SOURCE_ID,
    name: "Diagnostic journey",
    createdAt: 1000,
    updatedAt: 2000,
    tags: ["diagnostic"],
    notes: "workflow notes",
    selectedDomains: ["general"],
    artefacts: "inputs",
    workflowInputs: ["inputs"],
    workflowOutputs: ["outputs"],
    workflowBriefResolution: {
      initialBrief: { title: "Brief", sourceContext: "Brief source" },
      resolvedFactors: { audience: "Year 12", total_duration_minutes: 90 }
    },
    steps: [
      step("src-s1", "Stage 1", "out_src-s1", null),
      step("src-s2", "Stage 2", "out_src-s2", "src-s1"),
      step("src-s3", "Stage 3", "out_src-s3", "src-s2")
    ]
  };
  if (o.completed) {
    wf.workflowBriefResolution.resolvedFactors.commissioned_component_durations = {
      comm_1: 30,
      comm_2: 60
    };
    wf.workflowBriefResolution.resolvedFactors.source_context = "RUN GENERATED SOURCE";
    wf.workflowBriefResolution.resolvedFactors.source_context_origin = "run_generated";
    wf.stageCaptures = {
      learning_outcomes: { stage: "learning_outcomes", items: ["LO1", "LO2"] },
      commissions: { stage: "commissions", commissions: [{ commission_id: "comm_1" }] },
      design_page: { stage: "design_page", title: "Assembled design" }
    };
    wf.steps[2].capturedOutput = '{"inline":"legacy capture"}';
    wf.sourceCommissionId = "comm_root";
  }
  return wf;
}

/**
 * Persist captures/resources for the source workflow exactly the way the app does:
 * text payload resources + captureRefs in the Run record, workflow resource refs for
 * authoring images, and page resource refs for a video embed and an additional file.
 */
async function seedRunData(api, wf, options) {
  const o = options || {};
  const stepIds = wf.steps.map((s) => s.id);
  const captured = stepIds.slice(0, o.capturedCount == null ? stepIds.length : o.capturedCount);
  const captureRefs = {};
  const stepCompleted = {};
  const capturedOutputs = {};
  const capturedOutputsRaw = {};
  const texts = {};
  for (const sid of captured) {
    const finalText = JSON.stringify({ step: sid, kind: "final" });
    const rawText = JSON.stringify({ step: sid, kind: "raw", extra: true });
    texts[sid] = { finalText, rawText };
    const f = await workflowResources.putTextResource({
      workflow_id: wf.id,
      slot_key: "run_capture:" + sid + ":final",
      mime_type: "application/json",
      text_payload: finalText
    });
    const r = await workflowResources.putTextResource({
      workflow_id: wf.id,
      slot_key: "run_capture:" + sid + ":raw",
      mime_type: "application/json",
      text_payload: rawText
    });
    assert.ok(f.ok && r.ok);
    captureRefs[sid] = {
      final: { resource_id: f.resource_id, slot_key: "run_capture:" + sid + ":final" },
      raw: { resource_id: r.resource_id, slot_key: "run_capture:" + sid + ":raw" }
    };
    stepCompleted[sid] = true;
  }
  if (o.inlineLegacyForStep) {
    capturedOutputs[o.inlineLegacyForStep] = "LEGACY INLINE FINAL";
    capturedOutputsRaw[o.inlineLegacyForStep] = "LEGACY INLINE RAW";
  }
  const image = await workflowResources.putBinaryResource({
    workflow_id: wf.id,
    affordance_id: "aff-1",
    brief_id: "brief-1",
    mime_type: "image/png",
    payload_blob: Buffer.from([137, 80, 78, 71, 1, 2, 3]),
    byte_size: 7
  });
  assert.ok(image.ok);
  const video = await workflowResources.putTextResource({
    workflow_id: wf.id,
    slot_key: "page_video_embed",
    mime_type: "text/html",
    text_payload: "<iframe src='https://example.test/v'></iframe>"
  });
  assert.ok(video.ok);
  const extra = await workflowResources.putBinaryFileResource({
    workflow_id: wf.id,
    mime_type: "application/pdf",
    filename: "handout.pdf",
    payload_blob: Buffer.from([37, 80, 68, 70, 9, 9]),
    byte_size: 6
  });
  assert.ok(extra.ok);
  const store = JSON.parse(JSON.stringify(api.loadWorkflowRunStateStoreForTest() || {}));
  store[wf.id] = {
    capturedOutputs,
    capturedOutputsRaw,
    captureRefs,
    stepCompleted,
    runIndex: captured.length ? captured.length - 1 : 0,
    workflowResourceRefs: image.refs,
    workflowPageResourceRefs: {
      videoResourceId: video.resource_id,
      videoSectionTitle: "Video",
      videoIntroText: "Watch this",
      additionalResourcesIntro: "More",
      additionalResources: [
        { resource_id: extra.resource_id, link_text: "Handout", order: 0 },
        { resource_id: "", link_text: "External", external_url: "https://example.test", order: 1 }
      ]
    }
  };
  api.setWorkflowRunStateStoreForTest(store);
  return { texts, ids: { image: image.resource_id, video: video.resource_id, extra: extra.resource_id } };
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

async function duplicate(api, wf) {
  api.setWorkflowsForTest([plain(wf)]);
  api.setSelectedWorkflowIdForTest(wf.id);
  await api.handleDuplicateWorkflowForTest();
  const all = api.getWorkflowsForTest();
  return {
    original: all.find((w) => w.id === wf.id),
    copy: all.find((w) => w.id !== wf.id),
    all
  };
}

async function payloadText(resourceId) {
  return workflowResources.getTextResourcePayload(resourceId);
}

test("partially completed workflow: duplicate has its own identity and a remapped, complete copy of definition, captures and resources", async () => {
  const { api } = boot();
  const wf = sourceWorkflow();
  const seeded = await seedRunData(api, wf, { capturedCount: 2, inlineLegacyForStep: "src-s2" });
  // runIndex and key order are normalised by the app itself when selection leaves a workflow.
  const withoutRunIndex = (rec) => plain(Object.assign({}, rec, { runIndex: 0 }));
  const originalRecordBefore = JSON.stringify(api.loadWorkflowRunStateStoreForTest()[wf.id]);
  const originalResourcesBefore = await workflowResources.listActiveResources(wf.id);

  const { original, copy, all } = await duplicate(api, wf);

  // identity + naming convention
  assert.equal(all.length, 2);
  assert.ok(copy);
  assert.notEqual(copy.id, original.id);
  assert.equal(copy.name, "Diagnostic journey (copy)");
  assert.equal(api.getSelectedWorkflowIdForTest(), copy.id);

  // definition preserved (brief, prompts, notes, requirements) with remapped step ids
  const strip = (w) => {
    const c = plain(w);
    return {
      tags: c.tags,
      notes: c.notes,
      selectedDomains: c.selectedDomains,
      artefacts: c.artefacts,
      workflowInputs: c.workflowInputs,
      workflowOutputs: c.workflowOutputs,
      workflowBriefResolution: c.workflowBriefResolution,
      steps: c.steps.map((s) => ({
        title: s.title,
        notes: s.notes,
        outputName: s.outputName,
        override_prompt_body: s.override_prompt_body,
        bindings: s.inputBindings.map((b) => ({ kind: b.kind, artifactName: b.artifactName }))
      }))
    };
  };
  assert.equal(JSON.stringify(strip(copy)), JSON.stringify(strip(original)));
  const oldIds = original.steps.map((s) => s.id);
  const newIds = copy.steps.map((s) => s.id);
  assert.equal(new Set(newIds).size, 3);
  assert.ok(newIds.every((id) => !oldIds.includes(id)));
  assert.equal(copy.steps[1].inputBindings[0].sourceStepId, newIds[0]);
  assert.equal(copy.steps[2].inputBindings[0].sourceStepId, newIds[1]);

  // Run record: step-keyed maps follow the new step ids; completion state preserved
  const store = api.loadWorkflowRunStateStoreForTest();
  const rec = store[copy.id];
  assert.ok(rec, "duplicate owns a Run record");
  assert.equal(JSON.stringify(Object.keys(rec.stepCompleted)), JSON.stringify([newIds[0], newIds[1]]));
  assert.equal(rec.stepCompleted[newIds[0]], true);
  assert.equal(rec.stepCompleted[newIds[2]], undefined);
  assert.equal(rec.capturedOutputs[newIds[1]], "LEGACY INLINE FINAL");
  assert.equal(rec.capturedOutputsRaw[newIds[1]], "LEGACY INLINE RAW");
  assert.equal(rec.runIndex, plain(JSON.parse(originalRecordBefore)).runIndex);

  // captured generation outputs: new resources, same payloads, slot keys follow new step ids
  for (let i = 0; i < 2; i += 1) {
    const oldSid = oldIds[i];
    const newSid = newIds[i];
    const row = rec.captureRefs[newSid];
    assert.ok(row, "capture ref keyed by the new step id");
    assert.equal(rec.captureRefs[oldSid], undefined);
    assert.equal(row.final.slot_key, "run_capture:" + newSid + ":final");
    assert.equal(row.raw.slot_key, "run_capture:" + newSid + ":raw");
    assert.notEqual(row.final.resource_id, store[SOURCE_ID].captureRefs[oldSid].final.resource_id);
    assert.equal(await payloadText(row.final.resource_id), seeded.texts[oldSid].finalText);
    assert.equal(await payloadText(row.raw.resource_id), seeded.texts[oldSid].rawText);
    const meta = await workflowResources.getResourceMetadata(row.final.resource_id);
    assert.equal(meta.workflow_id, copy.id);
  }
  assert.equal(rec.captureRefs[newIds[2]], undefined);

  // authoring / production resources: image, page video, additional file
  const imageRef = rec.workflowResourceRefs.find((r) => r.affordance_id === "aff-1");
  assert.ok(imageRef, "authoring image ref carried over");
  assert.notEqual(imageRef.resource_id, seeded.ids.image);
  assert.ok(rec.workflowResourceRefs.every((r) => r.workflow_id === copy.id));
  const imageBlob = await workflowResources.getResourcePayload(imageRef.resource_id);
  assert.equal(Buffer.from(imageBlob).toString("hex"), "89504e47010203");
  const page = rec.workflowPageResourceRefs;
  assert.notEqual(page.videoResourceId, seeded.ids.video);
  assert.equal(await payloadText(page.videoResourceId), "<iframe src='https://example.test/v'></iframe>");
  assert.equal(page.videoIntroText, "Watch this");
  assert.notEqual(page.additionalResources[0].resource_id, seeded.ids.extra);
  assert.equal(
    Buffer.from(await workflowResources.getResourcePayload(page.additionalResources[0].resource_id)).toString("hex"),
    "255044460909"
  );
  assert.equal(page.additionalResources[1].external_url, "https://example.test");

  // every stored resource of the copy is owned by the copy, disjoint from the original's
  const copyResources = await workflowResources.listActiveResources(copy.id);
  assert.equal(copyResources.length, originalResourcesBefore.length);
  assert.ok(copyResources.every((r) => r.workflow_id === copy.id));
  const originalResourceIds = new Set(originalResourcesBefore.map((r) => r.resource_id));
  assert.ok(copyResources.every((r) => !originalResourceIds.has(r.resource_id)));

  // nothing in the duplicate's Run record points back at the original
  const recJson = JSON.stringify(rec);
  assert.ok(!recJson.includes(SOURCE_ID));
  oldIds.forEach((id) => assert.ok(!recJson.includes(id), "no original step id: " + id));
  originalResourcesBefore.forEach((r) =>
    assert.ok(!recJson.includes(r.resource_id), "no original resource id: " + r.resource_id)
  );

  // the original is exactly as it was
  assert.deepEqual(withoutRunIndex(store[SOURCE_ID]), withoutRunIndex(JSON.parse(originalRecordBefore)));
  assert.equal((await workflowResources.listActiveResources(wf.id)).length, originalResourcesBefore.length);
});

test("fully completed workflow: stage captures, Learning Journey commission data and run-derived metadata are all preserved", async () => {
  const { api } = boot();
  const wf = sourceWorkflow({ completed: true });
  await seedRunData(api, wf, { capturedCount: 3 });

  const { original, copy } = await duplicate(api, wf);
  assert.ok(copy);

  // assembled design + commissions (stage captures) and run-derived brief metadata carried over
  assert.equal(JSON.stringify(copy.stageCaptures), JSON.stringify(original.stageCaptures));
  assert.equal(copy.stageCaptures.design_page.title, "Assembled design");
  const rf = copy.workflowBriefResolution.resolvedFactors;
  assert.equal(JSON.stringify(rf.commissioned_component_durations), JSON.stringify({ comm_1: 30, comm_2: 60 }));
  assert.equal(rf.source_context, "RUN GENERATED SOURCE");
  assert.equal(rf.source_context_origin, "run_generated");
  assert.equal(copy.sourceCommissionId, "comm_root");
  assert.equal(copy.steps[2].capturedOutput, '{"inline":"legacy capture"}');

  // all stages complete in the copy, keyed by its own step ids
  const rec = api.loadWorkflowRunStateStoreForTest()[copy.id];
  const newIds = copy.steps.map((s) => s.id);
  assert.equal(JSON.stringify(Object.keys(rec.stepCompleted).sort()), JSON.stringify(newIds.slice().sort()));
  assert.ok(newIds.every((id) => rec.captureRefs[id] && rec.captureRefs[id].final.resource_id));
  for (const sid of newIds) {
    const text = await payloadText(rec.captureRefs[sid].final.resource_id);
    assert.ok(text.includes('"kind":"final"'));
  }

  // restoring the copy's Run state reads the copied captures (validation re-derives from them)
  assert.equal(typeof api.hydrateWorkflowRunCapturePayloadsForWorkflowForTest, "function");
  await api.hydrateWorkflowRunCapturePayloadsForWorkflowForTest(copy.id);
  const oldIds = original.steps.map((s) => s.id);
  assert.equal(
    api.readWorkflowRunCaptureTextForStepId(newIds[0]),
    JSON.stringify({ step: oldIds[0], kind: "final" })
  );
});

test("independence: editing, regenerating or deleting the duplicate never affects the original (and vice versa)", async () => {
  const { api } = boot();
  const wf = sourceWorkflow({ completed: true });
  const seeded = await seedRunData(api, wf, { capturedCount: 3 });
  const { original, copy } = await duplicate(api, wf);
  const store = api.loadWorkflowRunStateStoreForTest();
  const originalRecordJson = JSON.stringify(store[SOURCE_ID]);
  const originalDefinitionJson = JSON.stringify(original);
  const newIds = copy.steps.map((s) => s.id);

  // no shared object references between the two workflow definitions or Run records
  assert.notEqual(copy.steps, original.steps);
  assert.notEqual(copy.workflowBriefResolution, original.workflowBriefResolution);
  assert.notEqual(copy.stageCaptures, original.stageCaptures);
  assert.notEqual(store[copy.id], store[SOURCE_ID]);
  assert.notEqual(store[copy.id].captureRefs, store[SOURCE_ID].captureRefs);

  // edit the duplicate's definition in depth
  copy.steps[0].title = "EDITED";
  copy.steps[0].override_prompt_body = "EDITED PROMPT";
  copy.workflowBriefResolution.resolvedFactors.audience = "EDITED";
  copy.stageCaptures.commissions.commissions.push({ commission_id: "added" });
  assert.equal(JSON.stringify(original), originalDefinitionJson);

  // regenerate (overwrite) a capture in the duplicate
  const regenerated = await workflowResources.putTextResource({
    workflow_id: copy.id,
    slot_key: "run_capture:" + newIds[0] + ":final",
    mime_type: "application/json",
    text_payload: '{"regenerated":true}'
  });
  assert.ok(regenerated.ok);
  assert.equal(
    await payloadText(store[SOURCE_ID].captureRefs[original.steps[0].id].final.resource_id),
    JSON.stringify({ step: original.steps[0].id, kind: "final" })
  );

  // delete the duplicate's resources and Run data
  const purge = await workflowResources.deleteResourcesForWorkflow(copy.id);
  assert.ok(purge.ok);
  await api.clearPersistedWorkflowRunStateForWorkflowForTest(copy.id);
  assert.equal(api.loadWorkflowRunStateStoreForTest()[copy.id], undefined);
  assert.equal(JSON.stringify(api.loadWorkflowRunStateStoreForTest()[SOURCE_ID]), originalRecordJson);
  const survivors = await workflowResources.listActiveResources(SOURCE_ID);
  assert.ok(survivors.length >= 6);
  assert.equal(await payloadText(seeded.ids.video), "<iframe src='https://example.test/v'></iframe>");
  assert.equal(
    Buffer.from(await workflowResources.getResourcePayload(seeded.ids.image)).toString("hex"),
    "89504e47010203"
  );
  for (const row of Object.values(store[SOURCE_ID].captureRefs)) {
    assert.ok((await payloadText(row.final.resource_id)).includes('"kind":"final"'));
  }
});

test("independence (reverse): deleting the original leaves a fully usable duplicate", async () => {
  const { api } = boot();
  const wf = sourceWorkflow({ completed: true });
  await seedRunData(api, wf, { capturedCount: 3 });
  const { copy } = await duplicate(api, wf);
  const copyRecordJson = JSON.stringify(api.loadWorkflowRunStateStoreForTest()[copy.id]);

  await workflowResources.deleteResourcesForWorkflow(SOURCE_ID);
  await api.clearPersistedWorkflowRunStateForWorkflowForTest(SOURCE_ID);
  api.setWorkflowsForTest(api.getWorkflowsForTest().filter((w) => w.id !== SOURCE_ID));

  const store = api.loadWorkflowRunStateStoreForTest();
  assert.equal(store[SOURCE_ID], undefined);
  assert.equal(JSON.stringify(store[copy.id]), copyRecordJson);
  for (const row of Object.values(store[copy.id].captureRefs)) {
    assert.ok((await payloadText(row.final.resource_id)).includes('"kind":"final"'));
    assert.ok((await payloadText(row.raw.resource_id)).includes('"kind":"raw"'));
  }
  const image = store[copy.id].workflowResourceRefs.find((r) => r.affordance_id === "aff-1");
  assert.equal(Buffer.from(await workflowResources.getResourcePayload(image.resource_id)).toString("hex"), "89504e47010203");
  assert.equal(
    await payloadText(store[copy.id].workflowPageResourceRefs.videoResourceId),
    "<iframe src='https://example.test/v'></iframe>"
  );
});

test("a workflow that has never been run still duplicates (definition only, no phantom Run data)", async () => {
  const { api } = boot();
  const { copy, all } = await duplicate(api, sourceWorkflow());
  assert.equal(all.length, 2);
  assert.equal(copy.name, "Diagnostic journey (copy)");
  assert.equal(api.loadWorkflowRunStateStoreForTest()[copy.id], undefined);
  assert.equal((await workflowResources.listActiveResources(copy.id)).length, 0);
});

test("duplication is atomic: if resources cannot be copied no workflow, Run record or resource is left behind", async () => {
  const { api } = boot();
  const wf = sourceWorkflow();
  await seedRunData(api, wf, { capturedCount: 2 });
  const realClone = workflowResources.cloneResourcesForWorkflow;
  workflowResources.cloneResourcesForWorkflow = () =>
    Promise.resolve({ ok: false, code: "resource_clone_failed", message: "boom" });
  try {
    api.setWorkflowsForTest([plain(wf)]);
    api.setSelectedWorkflowIdForTest(wf.id);
    await api.handleDuplicateWorkflowForTest();
  } finally {
    workflowResources.cloneResourcesForWorkflow = realClone;
  }
  const all = api.getWorkflowsForTest();
  assert.equal(all.length, 1);
  assert.equal(all[0].id, wf.id);
  assert.equal(Object.keys(api.loadWorkflowRunStateStoreForTest()).length, 1);
  assert.equal(api.getSelectedWorkflowIdForTest(), wf.id);
});

test("a second Duplicate while one is in progress does not create a second copy", async () => {
  const { api } = boot();
  const wf = sourceWorkflow();
  await seedRunData(api, wf, { capturedCount: 1 });
  api.setWorkflowsForTest([plain(wf)]);
  api.setSelectedWorkflowIdForTest(wf.id);
  await Promise.all([api.handleDuplicateWorkflowForTest(), api.handleDuplicateWorkflowForTest()]);
  assert.equal(api.getWorkflowsForTest().length, 2);
});

test("resource library: cloneResourcesForWorkflow copies text and binary records under new ids and is all-or-nothing", async () => {
  workflowResources.resetStorageBackendForTests();
  const text = await workflowResources.putTextResource({
    workflow_id: "a",
    slot_key: "run_capture:s1:final",
    mime_type: "application/json",
    text_payload: '{"x":1}'
  });
  const bin = await workflowResources.putBinaryResource({
    workflow_id: "a",
    affordance_id: "aff",
    brief_id: "b",
    mime_type: "image/png",
    payload_blob: Buffer.from([1, 2, 3]),
    byte_size: 3
  });
  const cloned = await workflowResources.cloneResourcesForWorkflow("a", "b", {
    remapSlotKey: (k) => k.replace(":s1:", ":t1:")
  });
  assert.equal(cloned.ok, true);
  assert.equal(cloned.copied_count, 2);
  assert.notEqual(cloned.resource_id_map[text.resource_id], text.resource_id);
  const rows = await workflowResources.listActiveResources("b");
  assert.equal(rows.length, 2);
  assert.ok(rows.some((r) => r.slot_key === "run_capture:t1:final"));
  assert.equal(await workflowResources.getTextResourcePayload(cloned.resource_id_map[text.resource_id]), '{"x":1}');
  assert.equal(
    Buffer.from(await workflowResources.getResourcePayload(cloned.resource_id_map[bin.resource_id])).toString("hex"),
    "010203"
  );
  // source untouched
  assert.equal((await workflowResources.listActiveResources("a")).length, 2);

  // all-or-nothing: a missing binary payload aborts and removes anything already copied
  const backend = await workflowResources.getStorageBackend();
  await backend.deletePayload(bin.resource_id);
  const failed = await workflowResources.cloneResourcesForWorkflow("a", "c");
  assert.equal(failed.ok, false);
  assert.equal((await workflowResources.listActiveResources("c")).length, 0);
  assert.equal((await backend.listMetaByWorkflow("c")).length, 0);

  // invalid input
  assert.equal((await workflowResources.cloneResourcesForWorkflow("a", "a")).ok, false);
});
