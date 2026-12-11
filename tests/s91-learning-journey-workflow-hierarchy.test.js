/**
 * Sprint 91 — Learning Journey My Workflows parent/child presentation + navigation.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const hierarchy = require("../lib/learning-journey-workflow-hierarchy.js");
const {
  runPrismLibScriptsInSandbox,
  PEDAGOGICAL_ICON_LIBS
} = require("./prism-vm-lib-bootstrap.js");

const repoRoot = path.resolve(__dirname, "..");
const appJsPath = path.join(repoRoot, "app.js");

function lj(id, name) {
  return {
    id: id,
    name: name || id,
    product: "learning_journey",
    steps: [{ id: "s1", title: "Design Page", canonical_step_id: "step_design_page" }],
    updatedAt: 100
  };
}

function child(id, name, sourceWorkflowId, sourceCommissionId, product) {
  return {
    id: id,
    name: name,
    product: product || "interactive",
    sourceWorkflowId: sourceWorkflowId,
    sourceCommissionId: sourceCommissionId,
    steps: [{ id: "c1", title: "Design Page" }],
    updatedAt: 200
  };
}

function createElementStub(tagName) {
  const tag = String(tagName || "div").toUpperCase();
  const el = {
    tagName: tag,
    value: "",
    textContent: "",
    className: "",
    checked: false,
    disabled: false,
    children: [],
    parentNode: null,
    style: {},
    dataset: {},
    _attrs: {},
    _listeners: {},
    _hiddenClass: false,
    classList: {
      add(name) {
        if (name === "hidden") el._hiddenClass = true;
        const parts = String(el.className || "")
          .split(/\s+/)
          .filter(Boolean);
        if (parts.indexOf(name) === -1) parts.push(name);
        el.className = parts.join(" ");
      },
      remove(name) {
        if (name === "hidden") el._hiddenClass = false;
        el.className = String(el.className || "")
          .split(/\s+/)
          .filter((part) => part && part !== name)
          .join(" ");
      },
      contains(name) {
        if (name === "hidden") return !!el._hiddenClass;
        return (
          String(el.className || "")
            .split(/\s+/)
            .indexOf(name) !== -1
        );
      },
      toggle(name) {
        if (el.classList.contains(name)) {
          el.classList.remove(name);
          return false;
        }
        el.classList.add(name);
        return true;
      }
    },
    appendChild(node) {
      this.children.push(node);
      node.parentNode = this;
      return node;
    },
    removeChild(node) {
      const idx = this.children.indexOf(node);
      if (idx >= 0) this.children.splice(idx, 1);
      return node;
    },
    querySelector(selector) {
      const all = this.querySelectorAll(selector);
      return all.length ? all[0] : null;
    },
    querySelectorAll(selector) {
      const out = [];
      const walk = (node) => {
        (node.children || []).forEach((childNode) => {
          if (matchesStubSelector(childNode, selector)) out.push(childNode);
          walk(childNode);
        });
      };
      walk(this);
      return out;
    },
    addEventListener(type, fn) {
      this._listeners[type] = this._listeners[type] || [];
      this._listeners[type].push(fn);
    },
    removeEventListener() {},
    setAttribute(name, value) {
      this._attrs[name] = String(value);
    },
    removeAttribute(name) {
      delete this._attrs[name];
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this._attrs, name)
        ? this._attrs[name]
        : null;
    },
    focus() {},
    select() {},
    click() {
      const handlers = this._listeners.click || [];
      handlers.forEach((fn) => fn({ target: this, preventDefault() {}, stopPropagation() {} }));
    },
    set innerHTML(value) {
      void value;
      this.children = [];
      this.textContent = "";
    },
    get innerHTML() {
      return "";
    }
  };
  return el;
}

function matchesStubSelector(node, selector) {
  const sel = String(selector || "").trim();
  if (!sel) return false;
  if (sel.charAt(0) === ".") {
    return node.classList.contains(sel.slice(1));
  }
  if (sel.charAt(0) === "[") {
    const match = sel.match(/^\[([^=\]]+)(?:=["']?([^"'\]]+)["']?)?\]$/);
    if (!match) return false;
    const attr = match[1];
    const expected = match[2];
    const actual = node.getAttribute(attr);
    if (expected == null) return actual != null;
    return actual === expected;
  }
  return false;
}

function collectWorkflowListIds(workflowList) {
  return workflowList
    .querySelectorAll(".workflow-item")
    .map((el) => el.getAttribute("data-workflow-id"));
}

function bootHierarchyHarness() {
  const source = fs.readFileSync(appJsPath, "utf8");
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    Promise,
    _: { debounce: (fn) => fn }
  };
  const elementStore = new Map();
  const workflowList = createElementStub("div");
  const workflowDetail = createElementStub("section");
  workflowDetail.classList.add("run-mode");
  const workflowModeRunBtn = createElementStub("button");
  workflowModeRunBtn.classList.add("active");
  const workflowModeEditBtn = createElementStub("button");
  const workflowModeSettingsBtn = createElementStub("button");

  [
    ["workflowList", workflowList],
    ["workflowDetail", workflowDetail],
    ["workflowModeRunBtn", workflowModeRunBtn],
    ["workflowModeEditBtn", workflowModeEditBtn],
    ["workflowModeSettingsBtn", workflowModeSettingsBtn],
    ["workflowSteps", createElementStub("ul")],
    ["workflowName", createElementStub("input")],
    ["workflowLibraryTags", createElementStub("input")],
    ["workflowLibraryNotes", createElementStub("textarea")],
    ["workflowArtefacts", createElementStub("textarea")],
    ["workflowOutputs", createElementStub("textarea")],
    ["workflowStartingArtefact", createElementStub("input")],
    ["workflowAudience", createElementStub("input")],
    ["workflowGoal", createElementStub("input")],
    ["workflowConstraints", createElementStub("textarea")],
    ["exportWorkflowBtn", createElementStub("button")],
    ["workflowModeSettingsBadge", createElementStub("span")],
    ["workflowValidationPanel", createElementStub("div")],
    ["workflowMetaCreated", createElementStub("span")],
    ["workflowMetaUpdated", createElementStub("span")],
    ["deleteWorkflowBtn", createElementStub("button")],
    ["duplicateWorkflowBtn", createElementStub("button")],
    ["renameWorkflowBtn", createElementStub("button")],
    ["clearWorkflowRunDataBtn", createElementStub("button")],
    ["toastContainer", createElementStub("div")],
    ["apiKeyStatus", createElementStub("span")],
    ["workflowRunStatus", createElementStub("div")],
    ["workflowPrevStepBtn", createElementStub("button")],
    ["workflowNextStepBtn", createElementStub("button")],
    ["workflowRunCopyBtn", createElementStub("button")],
    ["workflowContinueToAuthoringBtn", createElementStub("button")],
    ["workflowsTab", createElementStub("button")],
    ["workflowsPanel", createElementStub("section")]
  ].forEach(([id, el]) => elementStore.set(id, el));

  const documentStub = {
    readyState: "complete",
    addEventListener() {},
    createElement: (tag) => createElementStub(tag),
    getElementById(id) {
      if (!elementStore.has(id)) elementStore.set(id, createElementStub("div"));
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
    Utils: {
      debounce: (fn) => fn,
      formatDate: () => "today"
    },
    localStorage: {
      _data: Object.create(null),
      getItem(key) {
        return Object.prototype.hasOwnProperty.call(this._data, key) ? this._data[key] : null;
      },
      setItem(key, value) {
        this._data[key] = String(value);
      },
      removeItem(key) {
        delete this._data[key];
      }
    },
    URL: {
      createObjectURL() {
        return "blob:test";
      },
      revokeObjectURL() {}
    },
    Blob: function Blob() {},
    Library: {
      importPromptsFromEntries() {
        return Promise.resolve({ added: 0, updated: 0, skipped: 0 });
      },
      getAllPrompts() {
        return Promise.resolve([]);
      }
    },
    crypto: {
      randomUUID() {
        return "00000000-0000-4000-8000-000000000099";
      }
    }
  };

  sandbox.document = documentStub;
  sandbox.window = windowStub;
  windowStub.window = windowStub;
  vm.createContext(sandbox);

  runPrismLibScriptsInSandbox(
    sandbox,
    repoRoot,
    PEDAGOGICAL_ICON_LIBS.concat([
      "lib/first-class-workflow-family.js",
      "lib/learning-journey-workflow-hierarchy.js",
      "lib/workflow-list-presentation.js"
    ]),
    { skipLearnerRendererVNextInject: true }
  );

  vm.runInContext(source, sandbox, { filename: "app.js" });
  const api = sandbox.window.__PRISM_TEST_API;
  if (!api) {
    throw new Error("Expected window.__PRISM_TEST_API after loading app.js");
  }

  return {
    api,
    workflowList,
    document: documentStub,
    window: windowStub,
    sandbox
  };
}

test("commissioned constituents nest beneath Learning Journey and are not top-level", () => {
  const workflows = [
    lj("wf-lj", "LJTest"),
    child("wf-c1", "Challenge Your First Impression", "wf-lj", "c1", "interactive"),
    child("wf-c2", "Build a Better Basis for Judgement", "wf-lj", "c2", "expository"),
    { id: "wf-other", name: "Unrelated Workshop", product: "interactive", steps: [], updatedAt: 50 }
  ];
  const built = hierarchy.buildLearningJourneyWorkflowListRows(workflows, workflows, {});
  assert.equal(built.rows.length, 2);
  assert.equal(built.rows[0].type, "lj_parent");
  assert.equal(built.rows[0].workflow.id, "wf-lj");
  assert.equal(built.rows[0].hasChildren, true);
  assert.equal(built.rows[0].expanded, false);
  assert.equal(built.rows[0].children.length, 2);
  assert.equal(built.rows[0].children[0].id, "wf-c1");
  assert.equal(built.rows[0].children[1].id, "wf-c2");
  assert.equal(built.rows[1].type, "standalone");
  assert.equal(built.rows[1].workflow.id, "wf-other");
  assert.equal(built.childWorkflowIds["wf-c1"], "wf-lj");
  assert.equal(built.childWorkflowIds["wf-c2"], "wf-lj");
  assert.match(built.orderingNote, /sourceCommissionId/);
});

test("children from two Learning Journeys do not cross-group", () => {
  const workflows = [
    lj("wf-lj-a", "Journey A"),
    lj("wf-lj-b", "Journey B"),
    child("wf-a1", "A child", "wf-lj-a", "c1"),
    child("wf-b1", "B child", "wf-lj-b", "c9")
  ];
  const built = hierarchy.buildLearningJourneyWorkflowListRows(workflows, workflows, {});
  const a = built.rows.find((r) => r.workflow.id === "wf-lj-a");
  const b = built.rows.find((r) => r.workflow.id === "wf-lj-b");
  assert.equal(a.children.map((c) => c.id).join(","), "wf-a1");
  assert.equal(b.children.map((c) => c.id).join(","), "wf-b1");
});

test("disclosure collapsed hides children in presentation model", () => {
  const workflows = [lj("wf-lj", "LJTest"), child("wf-c1", "Child", "wf-lj", "c1")];
  const built = hierarchy.buildLearningJourneyWorkflowListRows(workflows, workflows, {
    expandedById: { "wf-lj": false }
  });
  assert.equal(built.rows[0].expanded, false);
  assert.equal(built.rows[0].children.length, 1);
  assert.equal(hierarchy.isLearningJourneyListExpanded({ "wf-lj": false }, "wf-lj"), false);
  const next = hierarchy.setLearningJourneyListExpanded({}, "wf-lj", true);
  assert.equal(next["wf-lj"], true);
});

test("LJ entries default collapsed; expand only when explicitly true", () => {
  const workflows = [lj("wf-lj", "LJTest"), child("wf-c1", "Child", "wf-lj", "c1")];
  const defaultBuilt = hierarchy.buildLearningJourneyWorkflowListRows(workflows, workflows, {});
  assert.equal(defaultBuilt.rows[0].expanded, false);
  assert.equal(hierarchy.isLearningJourneyListExpanded({}, "wf-lj"), false);
  assert.equal(hierarchy.isLearningJourneyListExpanded({ "wf-lj": true }, "wf-lj"), true);

  const expandedBuilt = hierarchy.buildLearningJourneyWorkflowListRows(workflows, workflows, {
    expandedById: { "wf-lj": true }
  });
  assert.equal(expandedBuilt.rows[0].expanded, true);
});

test("missing sourceWorkflowId and invalid/non-LJ parents stay top-level", () => {
  const workflows = [
    { id: "wf-plain", name: "Plain", product: "interactive", steps: [] },
    child("wf-orphan", "Orphan", "missing-parent", "c1"),
    {
      id: "wf-interactive-parent",
      name: "Not a Journey",
      product: "interactive",
      steps: []
    },
    child("wf-bad-parent", "Bad parented", "wf-interactive-parent", "c2"),
    lj("wf-lj", "LJTest")
  ];
  const built = hierarchy.buildLearningJourneyWorkflowListRows(workflows, workflows, {});
  const topIds = built.rows.map((r) => r.workflow.id);
  assert.ok(topIds.includes("wf-plain"));
  assert.ok(topIds.includes("wf-orphan"));
  assert.ok(topIds.includes("wf-bad-parent"));
  assert.ok(topIds.includes("wf-interactive-parent"));
  assert.ok(topIds.includes("wf-lj"));
  assert.equal(Object.keys(built.childWorkflowIds).length, 0);
});

test("no parent.children[] relationship is required", () => {
  const parent = lj("wf-lj", "LJTest");
  assert.equal(parent.children, undefined);
  const built = hierarchy.buildLearningJourneyWorkflowListRows(
    [parent, child("wf-c1", "Child", "wf-lj", "c1")],
    [parent, child("wf-c1", "Child", "wf-lj", "c1")],
    {}
  );
  assert.equal(built.rows[0].children.length, 1);
  assert.equal(parent.children, undefined);
});

test("My Workflows DOM nests children; disclosure toggles; parent remains selectable in the tree", () => {
  const { api, workflowList } = bootHierarchyHarness();

  const workflows = [
    lj("wf-lj", "LJTest"),
    child("wf-c1", "Challenge Your First Impression", "wf-lj", "c1", "interactive"),
    child("wf-c2", "Build a Better Basis for Judgement", "wf-lj", "c2", "expository"),
    { id: "wf-other", name: "Unrelated", product: "interactive", steps: [], updatedAt: 1 }
  ];
  api.setWorkflowsForTest(workflows);
  api.renderWorkflowListForTest({ skipDefaultSelection: true });

  // LJ parents start collapsed; non-LJ entries remain visible top-level.
  assert.deepEqual(collectWorkflowListIds(workflowList), ["wf-lj", "wf-other"]);
  assert.equal(
    workflowList
      .querySelector('[data-workflow-id="wf-other"]')
      .getAttribute("data-workflow-list-role"),
    "standalone"
  );
  assert.equal(workflowList.querySelector('[data-workflow-id="wf-c1"]'), null);

  const disclosure = workflowList.querySelector('[data-lj-disclosure-id="wf-lj"]');
  assert.ok(disclosure);
  assert.equal(disclosure.getAttribute("aria-expanded"), "false");

  // Expand via the same path My Workflows uses.
  api.setLearningJourneyListExpandedForParentForTest("wf-lj", true);
  api.renderWorkflowListForTest({ skipDefaultSelection: true });
  assert.deepEqual(collectWorkflowListIds(workflowList), [
    "wf-lj",
    "wf-c1",
    "wf-c2",
    "wf-other"
  ]);
  assert.equal(
    workflowList.querySelector('[data-workflow-id="wf-c1"]').getAttribute("data-workflow-list-role"),
    "lj_child"
  );
  assert.equal(
    workflowList.querySelector('[data-lj-disclosure-id="wf-lj"]').getAttribute("aria-expanded"),
    "true"
  );

  // Collapse again; user-controlled state is preserved across re-render.
  api.setLearningJourneyListExpandedForParentForTest("wf-lj", false);
  api.renderWorkflowListForTest({ skipDefaultSelection: true });
  assert.deepEqual(collectWorkflowListIds(workflowList), ["wf-lj", "wf-other"]);
  assert.equal(api.getLearningJourneyListExpandedByIdForTest()["wf-lj"], false);

  api.setLearningJourneyListExpandedForParentForTest("wf-lj", true);
  api.renderWorkflowListForTest({ skipDefaultSelection: true });
  assert.ok(workflowList.querySelector('[data-workflow-id="wf-c2"]'));

  api.selectWorkflowForTest("wf-c2");
  assert.equal(api.getSelectedWorkflowIdForTest(), "wf-c2");

  api.selectWorkflowForTest("wf-lj");
  assert.equal(api.getSelectedWorkflowIdForTest(), "wf-lj");
  assert.equal(api.getLearningJourneyListExpandedByIdForTest()["wf-lj"], true);

  function findByClass(root, className) {
    const matches = [];
    function walk(node) {
      if (node && node.classList && node.classList.contains(className)) {
        matches.push(node);
      }
      (node.children || []).forEach(walk);
    }
    walk(root);
    return matches;
  }

  api.setWorkflowRunStateStoreForTest({
    "wf-c1": {},
    "wf-c2": {
      capturedOutputs: { c1: '{"artifact_type":"page"}' }
    }
  });
  api.renderWorkflowListForTest({ skipDefaultSelection: true });
  const parentItem = workflowList.querySelector('[data-workflow-id="wf-lj"]');
  const childIncomplete = workflowList.querySelector('[data-workflow-id="wf-c1"]');
  const childComplete = workflowList.querySelector('[data-workflow-id="wf-c2"]');
  assert.deepEqual(
    findByClass(parentItem, "workflow-item-product").map((n) => n.textContent),
    ["Learning Journey"]
  );
  assert.deepEqual(
    findByClass(childIncomplete, "workflow-item-product").map((n) => n.textContent),
    ["Interactive"]
  );
  assert.deepEqual(
    findByClass(childComplete, "workflow-item-product").map((n) => n.textContent),
    ["Expository"]
  );
  assert.match(
    String(findByClass(childIncomplete, "workflow-item-status")[0].className),
    /workflow-item-status--no_data/
  );
  assert.match(
    String(findByClass(childComplete, "workflow-item-status")[0].className),
    /workflow-item-status--(completed|authoring)/
  );
  assert.match(
    findByClass(childComplete, "workflow-item-status-text")[0].textContent,
    /^(Completed|Authoring)$/
  );
});

test("My Workflows status refreshes immediately when run store changes without reload", () => {
  const { api, workflowList } = bootHierarchyHarness();
  api.setWorkflowsForTest([
    child("wf-ix", "Interactive sample", "", "", "interactive")
  ]);
  api.setWorkflowRunStateStoreForTest({ "wf-ix": {} });
  api.renderWorkflowListForTest({ skipDefaultSelection: true });
  let item = workflowList.querySelector('[data-workflow-id="wf-ix"]');
  assert.match(
    String(item.querySelector(".workflow-item-status").className),
    /workflow-item-status--no_data/
  );

  api.setWorkflowRunStateStoreForTest({
    "wf-ix": {
      capturedOutputs: { c1: '{"partial":true}' }
    }
  });
  api.refreshWorkflowListStatusesForTest({ immediate: true });
  item = workflowList.querySelector('[data-workflow-id="wf-ix"]');
  // Design Page id is c1 for this fixture; partial non-terminal wording still
  // uses the same step, so once that capture exists status leaves No data.
  assert.doesNotMatch(
    String(item.querySelector(".workflow-item-status").className),
    /workflow-item-status--no_data/
  );
  assert.match(
    item.querySelector(".workflow-item-status-text").textContent,
    /^(Incomplete|Authoring|Completed)$/
  );
});

test("My Workflows Completed uses Authoring-parity hydrated page + zero required graphics", () => {
  const { api, workflowList, window: win } = bootHierarchyHarness();
  win.PRISM_LEARNING_JOURNEY_COMMISSION_PRODUCTION_STATUS = {
    assessRequiredGraphicsCompletion: function () {
      return {
        determinable: true,
        complete: true,
        zeroRequired: true,
        requiredCount: 0,
        attachedCount: 0,
        reason: "zero_required_graphics_jobs"
      };
    }
  };
  const steps = [
    { id: "s1", title: "Learning Outcomes", canonical_step_id: "step_learning_outcomes" },
    { id: "dp", title: "Design Page", canonical_step_id: "step_design_page" }
  ];
  api.setWorkflowsForTest([
    {
      id: "wf-done",
      name: "Interpret the research evidence",
      product: "interactive",
      steps,
      updatedAt: 2
    }
  ]);
  // Durable ref-only row (no inline capture bodies) — previously stuck on Authoring.
  api.setWorkflowRunStateStoreForTest({
    "wf-done": {
      captureRefs: {
        dp: { final: { resource_id: "res-dp", slot_key: "run_capture:dp:final" } }
      },
      workflowResourceRefs: []
    }
  });
  api.clearWorkflowListStatusEvidenceCacheForTest("wf-done");
  api.writeWorkflowListStatusEvidenceCacheForTest("wf-done", {
    authoritativeAssembledPage: {
      artifact_type: "page",
      schema_version: "2.0.0",
      title: "Interpret the research evidence",
      activities: [],
      visual_affordances: []
    },
    workflowResourceRefs: [],
    assetsByBriefId: {}
  });
  api.renderWorkflowListForTest({ skipDefaultSelection: true });
  const item = workflowList.querySelector('[data-workflow-id="wf-done"]');
  assert.match(
    String(item.querySelector(".workflow-item-status").className),
    /workflow-item-status--completed/
  );
  assert.equal(item.querySelector(".workflow-item-status-text").textContent, "Completed");

  const status = api.resolveWorkflowListAuthoringStatusForTest({
    id: "wf-done",
    name: "Interpret the research evidence",
    product: "interactive",
    steps
  });
  assert.equal(status.status, "completed");
});

test("Preview Open expands parent and selects ordinary child", () => {
  const { api, workflowList } = bootHierarchyHarness();
  api.setWorkflowsForTest([
    lj("wf-lj", "LJTest"),
    child("wf-c2", "Build a Better Basis for Judgement", "wf-lj", "c2", "expository")
  ]);
  api.setSelectedWorkflowIdForTest("wf-lj");
  api.setLearningJourneyListExpandedForParentForTest("wf-lj", false);
  const opened = api.handleLearningJourneyPreviewOpenProductActionForTest({
    workflowId: "wf-c2",
    commissionId: "c2",
    sourceWorkflowId: "wf-lj",
    productId: "expository"
  });
  assert.equal(opened.ok, true);
  assert.equal(api.getSelectedWorkflowIdForTest(), "wf-c2");
  assert.equal(api.getLearningJourneyListExpandedByIdForTest()["wf-lj"], true);
  api.renderWorkflowListForTest({ skipDefaultSelection: true });
  const childRow = workflowList.querySelector('[data-workflow-id="wf-c2"]');
  assert.ok(childRow);
  assert.equal(childRow.getAttribute("data-lj-parent-id"), "wf-lj");
});

test("ordinary workflow list behaviour remains intact without LJ parents", () => {
  const { api, workflowList } = bootHierarchyHarness();
  api.setWorkflowsForTest([
    { id: "a", name: "Alpha", product: "interactive", steps: [], updatedAt: 2 },
    { id: "b", name: "Beta", product: "interactive", steps: [], updatedAt: 1 }
  ]);
  api.renderWorkflowListForTest({ skipDefaultSelection: true });
  assert.deepEqual(collectWorkflowListIds(workflowList), ["a", "b"]);
  assert.equal(workflowList.querySelectorAll("[data-lj-disclosure-id]").length, 0);
});

test("resolveSourceLearningJourneyForWorkflow rejects non-LJ and missing parents", () => {
  const workflows = [
    lj("wf-lj", "LJTest"),
    { id: "wf-ix", name: "Interactive parent", product: "interactive", steps: [] },
    child("wf-ok", "Ok", "wf-lj", "c1"),
    child("wf-bad", "Bad", "wf-ix", "c2"),
    child("wf-miss", "Miss", "gone", "c3")
  ];
  assert.equal(
    hierarchy.resolveSourceLearningJourneyForWorkflow(
      child("wf-ok", "Ok", "wf-lj", "c1"),
      workflows
    ).ok,
    true
  );
  assert.equal(
    hierarchy.resolveSourceLearningJourneyForWorkflow(
      child("wf-bad", "Bad", "wf-ix", "c2"),
      workflows
    ).ok,
    false
  );
  assert.equal(
    hierarchy.resolveSourceLearningJourneyForWorkflow(
      child("wf-miss", "Miss", "gone", "c3"),
      workflows
    ).ok,
    false
  );
});

test("commission sequence numbers from Design Page order, not commission id or list position", () => {
  const page = {
    artifact_type: "page",
    commissions: [
      { commission_id: "c-late", order: 3, title: "Third" },
      { commission_id: "c-first", order: 1, title: "First" },
      { commission_id: "c-mid", order: 2, title: "Second" }
    ]
  };
  const sequence = hierarchy.buildLearningJourneyCommissionSequence(page);
  assert.deepEqual(
    sequence.map((row) => row.commissionId),
    ["c-first", "c-mid", "c-late"]
  );
  assert.equal(hierarchy.resolveLearningJourneyComponentNumber("c-first", sequence), 1);
  assert.equal(hierarchy.resolveLearningJourneyComponentNumber("c-mid", page), 2);
  assert.equal(hierarchy.resolveLearningJourneyComponentNumber("c-late", page), 3);
  assert.equal(hierarchy.resolveLearningJourneyComponentNumber("missing", page), 0);
  assert.equal(
    hierarchy.formatLearningJourneyChildWorkflowListTitle(
      "Professional review: recognising credible economic work",
      8
    ),
    "8. Professional review: recognising credible economic work"
  );
  assert.equal(
    hierarchy.formatLearningJourneyChildWorkflowListTitle("Untitled alone", 0),
    "Untitled alone"
  );
  assert.equal(
    hierarchy.formatLearningJourneyChildWorkflowListTitle("Keep stored", null),
    "Keep stored"
  );
});

test("My Workflows child tiles show stable LJ component numbers from parent page", () => {
  const { api, workflowList } = bootHierarchyHarness();
  const workflows = [
    lj("wf-lj-a", "Journey A"),
    lj("wf-lj-b", "Journey B"),
    child(
      "wf-a-late",
      "Professional review: recognising credible economic work",
      "wf-lj-a",
      "comm-8",
      "interactive"
    ),
    child("wf-a-early", "Opening task", "wf-lj-a", "comm-1", "expository"),
    child("wf-b1", "B first component", "wf-lj-b", "b-comm-1", "situated_task"),
    { id: "wf-standalone", name: "Standalone workshop", product: "interactive", steps: [], updatedAt: 1 }
  ];
  api.setWorkflowsForTest(workflows);
  api.writeWorkflowListStatusEvidenceCacheForTest("wf-lj-a", {
    authoritativeAssembledPage: {
      artifact_type: "page",
      commissions: [
        { commission_id: "comm-1", order: 1 },
        { commission_id: "comm-8", order: 8 },
        { commission_id: "comm-2", order: 2 },
        { commission_id: "comm-3", order: 3 },
        { commission_id: "comm-4", order: 4 },
        { commission_id: "comm-5", order: 5 },
        { commission_id: "comm-6", order: 6 },
        { commission_id: "comm-7", order: 7 }
      ]
    }
  });
  api.writeWorkflowListStatusEvidenceCacheForTest("wf-lj-b", {
    authoritativeAssembledPage: {
      artifact_type: "page",
      commissions: [{ commission_id: "b-comm-1", order: 1 }]
    }
  });
  api.setLearningJourneyListExpandedForParentForTest("wf-lj-a", true);
  api.setLearningJourneyListExpandedForParentForTest("wf-lj-b", true);
  api.renderWorkflowListForTest({ skipDefaultSelection: true });

  function titleFor(id) {
    const item = workflowList.querySelector('[data-workflow-id="' + id + '"]');
    assert.ok(item, "expected list item " + id);
    const title = item.querySelector(".workflow-item-title");
    assert.ok(title, "expected title for " + id);
    return String(title.textContent || "");
  }

  // Numbers follow parent commission sequence (1-based index), not filtered sibling index.
  assert.equal(titleFor("wf-a-early"), "1. Opening task");
  assert.equal(
    titleFor("wf-a-late"),
    "8. Professional review: recognising credible economic work"
  );
  // Restart per Learning Journey.
  assert.equal(titleFor("wf-b1"), "1. B first component");
  // Standalone and parent remain unnumbered.
  assert.equal(titleFor("wf-standalone"), "Standalone workshop");
  const parentItem = workflowList.querySelector('[data-workflow-id="wf-lj-a"]');
  const titleRow = (function findTitleRow(node) {
    if (node && node.classList && node.classList.contains("workflow-item-title-row")) {
      return node;
    }
    const kids = (node && node.children) || [];
    for (let i = 0; i < kids.length; i += 1) {
      const found = findTitleRow(kids[i]);
      if (found) return found;
    }
    return null;
  })(parentItem);
  assert.ok(titleRow);
  const parentTitleSpan = (titleRow.children || []).find((node) => node.tagName === "SPAN");
  assert.equal(parentTitleSpan.textContent, "Journey A");
  // Stored workflow.name is unchanged.
  assert.equal(
    api.getWorkflowsForTest().find((wf) => wf.id === "wf-a-late").name,
    "Professional review: recognising credible economic work"
  );
});

test("My Workflows child numbers survive refresh after live page overlay drops", () => {
  const { api, workflowList } = bootHierarchyHarness();
  api.clearWorkflowListStatusEvidenceCacheForTest();
  const workflows = [
    Object.assign(lj("wf-lj", "Journey"), { category: "Content" }),
    Object.assign(child("wf-c1", "Opening task", "wf-lj", "comm-1", "expository"), {
      category: "Content"
    }),
    Object.assign(child("wf-c8", "Professional review", "wf-lj", "comm-8", "interactive"), {
      category: "Content"
    }),
    {
      id: "wf-archive",
      name: "Archive item",
      product: "interactive",
      category: "Archive",
      steps: [],
      updatedAt: 1
    }
  ];
  api.setWorkflowsForTest(workflows);
  api.setLearningJourneyListExpandedForParentForTest("wf-lj", true);
  api.setSelectedWorkflowIdForTest("wf-lj");
  // Numbers initially come from the selected parent's live Authoring page snapshot.
  api.setUtilitiesAssembledPageSnapshotForTest({
    artifact_type: "page",
    commissions: [
      { commission_id: "comm-1", order: 1 },
      { commission_id: "comm-8", order: 8 }
    ]
  });
  api.renderWorkflowListForTest({ skipDefaultSelection: true });

  function titleFor(id) {
    const item = workflowList.querySelector('[data-workflow-id="' + id + '"]');
    assert.ok(item, "expected list item " + id);
    const title = item.querySelector(".workflow-item-title");
    assert.ok(title, "expected title for " + id);
    return String(title.textContent || "");
  }

  assert.equal(titleFor("wf-c1"), "1. Opening task");
  assert.equal(titleFor("wf-c8"), "2. Professional review");

  // Category / selection refresh drops the live overlay (parent no longer selected;
  // Authoring snapshot cleared). Numbers must remain via list evidence cache.
  api.setSelectedWorkflowIdForTest("wf-archive");
  api.setUtilitiesAssembledPageSnapshotForTest(null);
  api.renderWorkflowListForTest({ skipDefaultSelection: true });

  assert.equal(titleFor("wf-c1"), "1. Opening task");
  assert.equal(titleFor("wf-c8"), "2. Professional review");
});
