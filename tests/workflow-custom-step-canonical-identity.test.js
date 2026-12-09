/**
 * Custom library-prompt steps must not pick up a production canonical id
 * because their title shares a word with a catalog step.
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("path");
const vm = require("node:vm");

const repoRoot = path.resolve(__dirname, "..");
const appJsPath = path.join(repoRoot, "app.js");

function createElementStub() {
  return {
    value: "",
    textContent: "",
    className: "",
    classList: { add() {}, remove() {}, contains() { return false; }, toggle() { return false; } },
    style: {},
    dataset: {},
    children: [],
    appendChild() {},
    removeChild() {},
    setAttribute() {},
    removeAttribute() {},
    getAttribute() { return null; },
    addEventListener() {},
    removeEventListener() {},
    focus() {},
    click() {}
  };
}

function loadPrismTestApi() {
  const source = fs.readFileSync(appJsPath, "utf8");
  const sandbox = { console, setTimeout, clearTimeout, Promise, _: { debounce: (fn) => fn } };
  const elementStore = new Map();
  const documentStub = {
    readyState: "complete",
    addEventListener() {},
    createElement: () => createElementStub(),
    getElementById: (id) => {
      if (!elementStore.has(id)) elementStore.set(id, createElementStub());
      return elementStore.get(id);
    },
    querySelector: () => createElementStub(),
    querySelectorAll: () => [],
    body: { appendChild() {}, removeChild() {} }
  };
  const windowStub = {
    document: documentStub,
    addEventListener() {},
    removeEventListener() {},
    location: { hash: "", pathname: "/" },
    _: sandbox._,
    Utils: { debounce: (fn) => fn, uuid: () => "test-uuid" },
    localStorage: { getItem: () => null, setItem() {} },
    URL: { createObjectURL: () => "blob:test", revokeObjectURL() {} },
    Blob: function Blob() {},
    Library: {
      importPromptsFromEntries: () => Promise.resolve({ added: 0, updated: 0, skipped: 0 }),
      getAllPrompts: () => Promise.resolve([])
    }
  };
  sandbox.document = documentStub;
  sandbox.window = windowStub;
  windowStub.window = windowStub;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: "app.js" });
  const api = sandbox.window.__PRISM_TEST_API;
  assert.ok(api, "Expected __PRISM_TEST_API");
  return api;
}

const DESIGN_PAGE_ROLE = "DESIGN_PAGE_ROLE_GUIDANCE";

function designPageCatalog() {
  return [
    {
      title: "Design Learning Activities",
      aliases: [],
      canonicalStepId: "step_design_learning_activities",
      outputs: ["learning_activities"],
      promptFactory: {
        canonical_step_id: "step_design_learning_activities",
        runnerInstructions: {
          what_this_step_does: "Design learning activities.",
          what_to_expect: "Activities.",
          what_to_check: "Activities are complete."
        }
      }
    },
    {
      title: "Design Page",
      aliases: ["Build Page", "Create Readable Page"],
      canonicalStepId: "step_design_page",
      outputs: ["page"],
      promptFactory: {
        canonical_step_id: "step_design_page",
        runnerInstructions: {
          what_this_step_does: DESIGN_PAGE_ROLE,
          what_to_expect: "A partial page.",
          what_to_check: "Page framing is present."
        }
      }
    }
  ];
}

function workflowWith(step) {
  return {
    id: "wf-custom",
    name: "Custom consultation",
    steps: [step]
  };
}

test("a library-prompt Design Consultation step does not acquire step_design_page", () => {
  const api = loadPrismTestApi();
  api.setWorkflowStepPatternCatalogForTest(designPageCatalog());
  const normalized = api.normalizeWorkflowForV1(
    workflowWith({
      id: "step-consult",
      title: "Design Consultation",
      prompt_source_type: "library_prompt",
      prompt_source: "library_prompt",
      promptId: "prompt-consult",
      outputName: "",
      canonical_step_id: ""
    }),
    []
  );
  const step = normalized.steps[0];
  assert.equal(step.title, "Design Consultation");
  assert.equal(step.canonical_step_id, "");
  assert.equal(step.outputName, "");
  assert.equal(
    api.isWorkflowStepDesignPage({
      stepCanonicalStepId: step.canonical_step_id,
      stepTitle: step.title,
      stepCanonicalTitle: step.title
    }),
    false
  );
  assert.equal(
    api.getWorkflowRunUiStepDescription(step, normalized).indexOf("learner-facing page title") === -1,
    true
  );
  const guidance = api.getRunnerInstructionsForStepForTest(step);
  assert.equal(String(guidance && guidance.what_this_step_does || "").indexOf(DESIGN_PAGE_ROLE), -1);
});

test("an already stored step_design_page id is removed from a library prompt that does not name Design Page", () => {
  const api = loadPrismTestApi();
  api.setWorkflowStepPatternCatalogForTest(designPageCatalog());
  const normalized = api.normalizeWorkflowForV1(
    workflowWith({
      id: "step-consult",
      title: "Design Consultation",
      prompt_source_type: "library_prompt",
      promptId: "prompt-consult",
      outputName: "consultation_notes",
      canonical_step_id: "step_design_page"
    }),
    []
  );
  const step = normalized.steps[0];
  assert.equal(step.canonical_step_id, "");
  assert.equal(step.outputName, "consultation_notes");
  assert.equal(step.title, "Design Consultation");
});

test("production Design Page identity still comes from the exact title and from aliases", () => {
  const api = loadPrismTestApi();
  api.setWorkflowStepPatternCatalogForTest(designPageCatalog());
  const exact = api.normalizeWorkflowForV1(
    workflowWith({
      id: "step-dp",
      title: "Design Page",
      prompt_source_type: "local_override",
      override_prompt_body: "Emit the page.",
      outputName: "",
      canonical_step_id: ""
    }),
    []
  );
  assert.equal(exact.steps[0].canonical_step_id, "step_design_page");
  assert.equal(exact.steps[0].outputName, "page");
  assert.equal(exact.steps[0].title, "Design Page");

  const alias = api.normalizeWorkflowForV1(
    workflowWith({
      id: "step-alias",
      title: "Build Page",
      prompt_source_type: "local_override",
      override_prompt_body: "Emit the page.",
      outputName: "",
      canonical_step_id: ""
    }),
    []
  );
  assert.equal(alias.steps[0].canonical_step_id, "step_design_page");
  assert.equal(alias.steps[0].title, "Build Page");

  const covered = api.normalizeWorkflowForV1(
    workflowWith({
      id: "step-covered",
      title: "Final Design Page",
      prompt_source_type: "local_override",
      override_prompt_body: "Emit the page.",
      outputName: "page",
      canonical_step_id: ""
    }),
    []
  );
  assert.equal(covered.steps[0].canonical_step_id, "step_design_page");

  const explicit = api.normalizeWorkflowForV1(
    workflowWith({
      id: "step-explicit",
      title: "Design Consultation",
      prompt_source_type: "local_override",
      override_prompt_body: "Keep the pipeline id.",
      outputName: "page",
      canonical_step_id: "step_design_page"
    }),
    []
  );
  assert.equal(explicit.steps[0].canonical_step_id, "step_design_page");
});
