/**
 * My Workflows categories (inter-sprint after Sprint 109): metadata helpers,
 * backfill, and discovery filter.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const repoRoot = path.resolve(__dirname, "..");
const categoryLib = require(path.join(repoRoot, "lib", "workflow-category.js"));
const { runPrismLibScriptsInSandbox } = require("./prism-vm-lib-bootstrap.js");

function flushAsync(ms = 0) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createElementStub(tagName = "div") {
  const classSet = new Set();
  return {
    tagName: String(tagName).toUpperCase(),
    value: "",
    checked: false,
    disabled: false,
    innerHTML: "",
    textContent: "",
    className: "",
    classList: {
      add: (...names) => names.forEach((n) => classSet.add(String(n))),
      remove: (...names) => names.forEach((n) => classSet.delete(String(n))),
      contains: (name) => classSet.has(String(name)),
      toggle: () => false
    },
    style: {},
    dataset: {},
    children: [],
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    removeChild(child) {
      this.children = this.children.filter((c) => c !== child);
      return child;
    },
    setAttribute(name, value) {
      this[name] = value;
    },
    removeAttribute(name) {
      delete this[name];
    },
    getAttribute(name) {
      return this[name];
    },
    addEventListener: () => {},
    removeEventListener: () => {},
    querySelector: () => createElementStub("div"),
    querySelectorAll: () => [],
    focus: () => {},
    click: () => {}
  };
}

function loadPrismTestApi() {
  const source = fs.readFileSync(path.join(repoRoot, "app.js"), "utf8");
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    Promise,
    _: { debounce: (fn) => fn }
  };
  const elementStore = new Map();
  const documentStub = {
    readyState: "complete",
    addEventListener: () => {},
    createElement: (tagName) => createElementStub(tagName),
    getElementById: (id) => {
      if (!elementStore.has(id)) elementStore.set(id, createElementStub("div"));
      return elementStore.get(id);
    },
    querySelector: () => createElementStub("div"),
    querySelectorAll: () => [],
    body: { appendChild: () => {}, removeChild: () => {} }
  };
  const windowStub = {
    document: documentStub,
    addEventListener: () => {},
    removeEventListener: () => {},
    location: { hash: "", pathname: "/" },
    _: sandbox._,
    Utils: { debounce: (fn) => fn },
    localStorage: { getItem: () => null, setItem: () => {} },
    URL: { createObjectURL: () => "blob:test", revokeObjectURL: () => {} },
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
  runPrismLibScriptsInSandbox(sandbox, repoRoot);
  vm.runInContext(source, sandbox, { filename: "app.js" });
  const api = sandbox.window.__PRISM_TEST_API;
  assert.ok(api, "Expected __PRISM_TEST_API");
  return { api, windowStub };
}

test("Content eligibility uses product identity and LJ child provenance, not names", () => {
  const lj = { id: "lj-1", product: "learning_journey" };
  const practice = { id: "p1", product: "practice" };
  const child = { id: "c1", sourceWorkflowId: "lj-1" };
  const customNamedContent = { id: "x", name: "Content creation helper" };
  const catalogue = [lj, practice, child, customNamedContent];

  assert.equal(categoryLib.isPrismGeneratedContentWorkflow(practice, catalogue), true);
  assert.equal(categoryLib.isPrismGeneratedContentWorkflow(lj, catalogue), true);
  assert.equal(categoryLib.isPrismGeneratedContentWorkflow(child, catalogue), true);
  assert.equal(categoryLib.isPrismGeneratedContentWorkflow(customNamedContent, catalogue), false);
});

test("backfill stamps Content only on unset eligible workflows; cleared stays empty", () => {
  const workflows = [
    { id: "a", product: "expository" },
    { id: "b", product: "practice", category: "" },
    { id: "c", name: "Custom research", category: undefined },
    { id: "d", product: "interactive", category: "Research" },
    { id: "lj", product: "learning_journey" },
    { id: "child", sourceWorkflowId: "lj" }
  ];
  delete workflows[2].category;

  categoryLib.applyWorkflowCategoryBackfill(workflows);

  assert.equal(workflows[0].category, "Content");
  assert.equal(workflows[1].category, "");
  assert.equal(workflows[2].category, "");
  assert.equal(workflows[3].category, "Research");
  assert.equal(workflows[4].category, "Content");
  assert.equal(workflows[5].category, "Content");
});

test("category assignment trims and collapses case-insensitive duplicates", () => {
  assert.equal(categoryLib.resolveCategoryAssignment("  content  ", ["Content"]), "Content");
  assert.equal(categoryLib.resolveCategoryAssignment("research", ["Research"]), "Research");
  assert.equal(categoryLib.resolveCategoryAssignment("  Labs ", ["Research"]), "Labs");
  assert.equal(categoryLib.resolveCategoryAssignment("   ", ["Content"]), "");
});

test("filter options always include All, Content, Uncategorised plus user categories", () => {
  const options = categoryLib.buildCategoryFilterOptions([
    { category: "Content" },
    { category: "Research" },
    { category: "research" },
    { category: "" }
  ]);
  assert.deepEqual(
    options.map((o) => o.value),
    ["all", "Content", "uncategorised", "Research"]
  );
});

test("matchesCategoryFilter scopes All / Content / Uncategorised / named", () => {
  const content = { category: "Content" };
  const research = { category: "Research" };
  const none = { category: "" };
  assert.equal(categoryLib.matchesCategoryFilter(content, "all"), true);
  assert.equal(categoryLib.matchesCategoryFilter(research, "all"), true);
  assert.equal(categoryLib.matchesCategoryFilter(content, "Content"), true);
  assert.equal(categoryLib.matchesCategoryFilter(research, "Content"), false);
  assert.equal(categoryLib.matchesCategoryFilter(none, "uncategorised"), true);
  assert.equal(categoryLib.matchesCategoryFilter(content, "uncategorised"), false);
  assert.equal(categoryLib.matchesCategoryFilter(research, "Research"), true);
});

test("applyWorkflowListFilters applies category before search/tag/sort", async () => {
  const { api } = loadPrismTestApi();
  await flushAsync();
  await flushAsync();

  const wfs = [
    {
      id: "content-a",
      name: "Alpha",
      category: "Content",
      updatedAt: 100,
      createdAt: 50,
      steps: [],
      tags: ["x"],
      notes: "",
      workflowOutputSpec: { goal: "", audience: "", constraints: "" },
      artefacts: "",
      workflowInputs: [],
      workflowOutputs: []
    },
    {
      id: "research-b",
      name: "Beta lemon",
      category: "Research",
      updatedAt: 200,
      createdAt: 60,
      steps: [],
      tags: ["x"],
      notes: "",
      workflowOutputSpec: { goal: "", audience: "", constraints: "" },
      artefacts: "",
      workflowInputs: [],
      workflowOutputs: []
    },
    {
      id: "none-c",
      name: "Gamma lemon",
      category: "",
      updatedAt: 300,
      createdAt: 70,
      steps: [],
      tags: ["x"],
      notes: "",
      workflowOutputSpec: { goal: "", audience: "", constraints: "" },
      artefacts: "",
      workflowInputs: [],
      workflowOutputs: []
    }
  ];

  const contentOnly = api.applyWorkflowListFilters(wfs, {
    query: "",
    tag: [],
    category: "Content",
    sort: "nameAsc"
  });
  assert.deepEqual(
    contentOnly.map((w) => w.id),
    ["content-a"]
  );

  const lemonInContent = api.applyWorkflowListFilters(wfs, {
    query: "lemon",
    tag: [],
    category: "Content",
    sort: "nameAsc"
  });
  assert.equal(lemonInContent.length, 0);

  const lemonAll = api.applyWorkflowListFilters(wfs, {
    query: "lemon",
    tag: [],
    category: "all",
    sort: "nameAsc"
  });
  assert.deepEqual(
    lemonAll.map((w) => w.id),
    ["research-b", "none-c"]
  );

  const uncategorised = api.applyWorkflowListFilters(wfs, {
    query: "",
    tag: ["x"],
    category: "uncategorised",
    sort: "updatedDesc"
  });
  assert.deepEqual(
    uncategorised.map((w) => w.id),
    ["none-c"]
  );
});

test("stampContentCategoryIfEligible assigns Content on first-class create shape", () => {
  const wf = { id: "n1", product: "situated_task" };
  categoryLib.stampContentCategoryIfEligible(wf, [wf]);
  assert.equal(wf.category, "Content");

  const custom = { id: "n2", category: "" };
  categoryLib.stampContentCategoryIfEligible(custom, [custom]);
  assert.equal(custom.category, "");
});

test("editor exposes Category control with datalist; script is loaded", () => {
  const indexHtml = fs.readFileSync(path.join(repoRoot, "index.html"), "utf8");
  assert.match(indexHtml, /id="workflowLibraryCategory"/);
  assert.match(indexHtml, /list="workflowLibraryCategoryOptions"/);
  assert.match(indexHtml, /id="workflowLibraryCategoryOptions"/);
  assert.match(indexHtml, /workflow-category\.js\?v=20261210-wf-category/);
  assert.match(indexHtml, /id="workflowCategoryFilter"/);
});
