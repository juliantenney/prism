/**
 * Practice 109 post-attempt disclosure: fulfilment commitment plus
 * Submit confirmation for incomplete/empty responses (learner agency).
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const practiceRender = require("../lib/practice-contract-109-render.js");
const draftAdapters = require("../lib/learner-renderer-vnext/learner-draft-adapters.js");

let lastFocused = null;

function createStubNode(tagName) {
  const node = {
    tagName: String(tagName || "").toUpperCase(),
    className: "",
    attributes: Object.create(null),
    children: [],
    parentNode: null,
    value: "",
    hidden: false,
    open: false,
    _text: "",
    classList: {
      _classes: Object.create(null),
      contains(name) {
        return Boolean(this._classes[name]);
      },
      add(name) {
        this._classes[name] = true;
      }
    },
    get textContent() {
      return node._text + node.children.map((child) => child.textContent || "").join("");
    },
    set textContent(value) {
      node._text = String(value == null ? "" : value);
      node.children = [];
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name]
        : null;
    },
    setAttribute(name, value) {
      this.attributes[name] = String(value);
      if (name === "value") this.value = String(value);
      if (name === "class") {
        this.className = String(value);
        this.classList._classes = Object.create(null);
        String(value)
          .split(/\s+/)
          .filter(Boolean)
          .forEach((cls) => {
            this.classList._classes[cls] = true;
          });
      }
      if (name === "hidden") this.hidden = true;
    },
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name);
    },
    removeAttribute(name) {
      delete this.attributes[name];
      if (name === "hidden") this.hidden = false;
    },
    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    removeChild(child) {
      this.children = this.children.filter((entry) => entry !== child);
      if (child.parentNode === this) child.parentNode = null;
      return child;
    },
    contains(other) {
      if (other === this) return true;
      return this.children.some(
        (child) => child === other || (child.contains && child.contains(other))
      );
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    },
    querySelectorAll(selector) {
      const parts = String(selector || "")
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
      const found = [];
      const walk = (current) => {
        current.children.forEach((child) => {
          if (parts.some((part) => stubMatches(child, part))) found.push(child);
          walk(child);
        });
      };
      walk(this);
      return found;
    },
    matches(selector) {
      return stubMatches(this, selector);
    },
    closest(selector) {
      let current = this;
      while (current) {
        if (stubMatches(current, selector)) return current;
        current = current.parentNode;
      }
      return null;
    },
    focus() {
      lastFocused = this;
    },
    showModal() {
      this.open = true;
      this.removeAttribute("hidden");
    },
    close() {
      this.open = false;
      this.setAttribute("hidden", "");
    },
    addEventListener(type, handler) {
      if (!this._listeners) this._listeners = [];
      this._listeners.push({ type, handler });
    },
    removeEventListener(type, handler) {
      if (!this._listeners) return;
      this._listeners = this._listeners.filter(
        (entry) => !(entry.type === type && entry.handler === handler)
      );
    },
    dispatchEvent(event) {
      if (!event.target) event.target = this;
      let current = this;
      while (current) {
        (current._listeners || [])
          .filter((entry) => entry.type === event.type)
          .forEach((entry) => entry.handler(event));
        if (!event.bubbles) break;
        current = current.parentNode;
      }
      return true;
    },
    click() {
      this.dispatchEvent({ type: "click", bubbles: true, target: this });
    }
  };
  return node;
}

function stubMatches(node, selector) {
  const sel = String(selector || "").trim();
  if (!sel) return false;
  if (sel === "article.practice-109") {
    return node.tagName === "ARTICLE" && /\bpractice-109\b/.test(node.className || "");
  }
  if (sel === ".util-learner-table-workspace__input") {
    return !!(node.classList && node.classList.contains("util-learner-table-workspace__input"));
  }
  if (sel === ".util-assessment-item--interactive") {
    return !!(node.classList && node.classList.contains("util-assessment-item--interactive"));
  }
  if (sel === '[data-workspace-kind="assessment_selection"]') {
    return node.getAttribute("data-workspace-kind") === "assessment_selection";
  }
  if (sel === '[data-workspace-kind="table_entry"]') {
    return node.getAttribute("data-workspace-kind") === "table_entry";
  }
  if (sel === '[data-workspace-kind="text_entry"]') {
    return node.getAttribute("data-workspace-kind") === "text_entry";
  }
  if (sel === "textarea") return node.tagName === "TEXTAREA";
  if (sel === "textarea.util-learner-workspace__input") {
    return (
      node.tagName === "TEXTAREA" &&
      !!(node.classList && node.classList.contains("util-learner-workspace__input"))
    );
  }
  if (sel.startsWith("[data-workspace-kind=") && sel.includes("] textarea")) {
    const kind = sel.match(/data-workspace-kind="([^"]+)"/);
    if (!kind || node.tagName !== "TEXTAREA") return false;
    let parent = node.parentNode;
    while (parent) {
      if (parent.getAttribute && parent.getAttribute("data-workspace-kind") === kind[1]) {
        return true;
      }
      parent = parent.parentNode;
    }
    return false;
  }
  if (sel.startsWith("[")) {
    const body = sel.slice(1, -1);
    const eq = body.indexOf("=");
    if (eq < 0) return node.getAttribute(body) != null;
    const attr = body.slice(0, eq);
    const raw = body.slice(eq + 1).replace(/^["']|["']$/g, "");
    return node.getAttribute(attr) === raw;
  }
  return false;
}

function buildFeedbackDialog() {
  const dialog = createStubNode("dialog");
  dialog.setAttribute("data-practice-109-feedback-dialog", "");
  dialog.setAttribute("class", "practice-109-feedback-dialog");
  dialog.setAttribute("hidden", "");
  dialog.hidden = true;

  const continueBtn = createStubNode("button");
  continueBtn.setAttribute("data-practice-109-feedback-continue", "");
  continueBtn.setAttribute("type", "button");
  continueBtn.textContent = "Continue working";

  const viewBtn = createStubNode("button");
  viewBtn.setAttribute("data-practice-109-feedback-view", "");
  viewBtn.setAttribute("type", "button");
  viewBtn.textContent = "View feedback";

  dialog.appendChild(continueBtn);
  dialog.appendChild(viewBtn);
  return { dialog, continueBtn, viewBtn };
}

function buildTableSurface(responseId) {
  const response = createStubNode("div");
  response.setAttribute("data-practice-109-response", responseId);

  const workspace = createStubNode("div");
  workspace.setAttribute("data-workspace-kind", "table_entry");
  workspace.setAttribute("data-workspace-id", responseId);

  const cellA = createStubNode("textarea");
  cellA.setAttribute("class", "util-learner-table-workspace__input");
  cellA.setAttribute("data-learner-cell", "r1c1");
  cellA.value = "";
  const cellB = createStubNode("textarea");
  cellB.setAttribute("class", "util-learner-table-workspace__input");
  cellB.setAttribute("data-learner-cell", "r1c2");
  cellB.value = "";
  workspace.appendChild(cellA);
  workspace.appendChild(cellB);

  const submit = createStubNode("button");
  submit.setAttribute("data-practice-109-commit", "");
  submit.setAttribute("type", "button");

  response.appendChild(workspace);
  response.appendChild(submit);
  return { response, workspace, cellA, cellB, submit };
}

function flush(disclosure) {
  disclosure.sync();
}

test("complete response commits and reveals associated feedback immediately", () => {
  const root = createStubNode("main");
  const article = createStubNode("article");
  article.setAttribute("class", "practice-109");
  const announce = createStubNode("p");
  announce.setAttribute("data-practice-109-announce", "");
  const surface = buildTableSurface("practice-109-A1-step-1");
  const withheld = createStubNode("div");
  withheld.setAttribute("data-practice-109-release", "practice-109-A1-step-1");
  withheld.setAttribute("hidden", "");
  withheld.hidden = true;
  const { dialog } = buildFeedbackDialog();

  article.appendChild(announce);
  article.appendChild(surface.response);
  article.appendChild(withheld);
  article.appendChild(dialog);
  root.appendChild(article);

  const disclosure = practiceRender.installPracticeDisclosure(root);
  surface.cellA.value = "10";
  surface.cellB.value = "8";
  surface.submit.click();
  flush(disclosure);

  assert.equal(surface.response.getAttribute("data-practice-109-committed"), "true");
  assert.equal(surface.response.getAttribute("data-practice-109-feedback-revealed"), "true");
  assert.equal(withheld.hidden, false);
  assert.equal(dialog.hidden, true);
  assert.match(announce.textContent, /Further material is now available/);

  surface.cellB.value = "";
  flush(disclosure);
  assert.equal(withheld.hidden, false, "revealed feedback stays available while editing");

  disclosure.dispose();
});

test("partial Submit opens confirmation; Continue working keeps feedback withheld", () => {
  lastFocused = null;
  const root = createStubNode("main");
  const article = createStubNode("article");
  article.setAttribute("class", "practice-109");
  const surface = buildTableSurface("practice-109-A1-step-1");
  const withheld = createStubNode("div");
  withheld.setAttribute("data-practice-109-release", "practice-109-A1-step-1");
  withheld.setAttribute("hidden", "");
  withheld.hidden = true;
  const { dialog, continueBtn } = buildFeedbackDialog();

  article.appendChild(surface.response);
  article.appendChild(withheld);
  article.appendChild(dialog);
  root.appendChild(article);

  const disclosure = practiceRender.installPracticeDisclosure(root);
  surface.cellA.value = "10";
  surface.submit.click();

  assert.equal(dialog.hidden, false);
  assert.equal(dialog.open, true);
  assert.equal(surface.response.getAttribute("data-practice-109-committed"), null);
  assert.equal(withheld.hidden, true);

  continueBtn.click();
  flush(disclosure);

  assert.equal(dialog.hidden, true);
  assert.equal(withheld.hidden, true);
  assert.equal(surface.cellA.value, "10", "partial response preserved");
  assert.equal(surface.response.getAttribute("data-practice-109-committed"), null);
  assert.equal(surface.response.getAttribute("data-practice-109-feedback-revealed"), null);
  assert.equal(lastFocused, surface.submit);

  disclosure.dispose();
});

test("empty Submit then View feedback reveals without committing", () => {
  const root = createStubNode("main");
  const article = createStubNode("article");
  article.setAttribute("class", "practice-109");
  const announce = createStubNode("p");
  announce.setAttribute("data-practice-109-announce", "");
  const surface = buildTableSurface("practice-109-A1-step-1");
  const withheld = createStubNode("div");
  withheld.setAttribute("data-practice-109-release", "practice-109-A1-step-1");
  withheld.setAttribute("hidden", "");
  withheld.hidden = true;
  const { dialog, viewBtn } = buildFeedbackDialog();

  article.appendChild(announce);
  article.appendChild(surface.response);
  article.appendChild(withheld);
  article.appendChild(dialog);
  root.appendChild(article);

  const disclosure = practiceRender.installPracticeDisclosure(root);
  surface.submit.click();
  assert.equal(dialog.hidden, false);

  viewBtn.click();
  flush(disclosure);

  assert.equal(dialog.hidden, true);
  assert.equal(withheld.hidden, false);
  assert.equal(surface.response.getAttribute("data-practice-109-committed"), null);
  assert.equal(surface.response.getAttribute("data-practice-109-feedback-revealed"), "true");
  assert.equal(surface.workspace.getAttribute("data-practice-109-feedback-revealed"), "true");
  assert.match(announce.textContent, /Further material is now available/);

  surface.cellA.value = "later work";
  flush(disclosure);
  assert.equal(withheld.hidden, false, "intentional disclosure remains while continuing");
  assert.equal(surface.response.getAttribute("data-practice-109-committed"), null);

  disclosure.dispose();
});

test("unrelated selection check does not release a sibling table review", () => {
  const root = createStubNode("main");
  const article = createStubNode("article");
  article.setAttribute("class", "practice-109");

  const table = buildTableSurface("practice-109-A1-step-1");
  const selectionResponse = createStubNode("div");
  selectionResponse.setAttribute("data-practice-109-response", "practice-109-A2-step-1");
  const assessment = createStubNode("article");
  assessment.setAttribute("class", "util-assessment-item util-assessment-item--interactive");
  assessment.setAttribute("data-workspace-kind", "assessment_selection");
  assessment.setAttribute("data-workspace-id", "assessment-A2");
  assessment.setAttribute("data-assessment-checked", "true");
  selectionResponse.appendChild(assessment);

  const tableReview = createStubNode("div");
  tableReview.setAttribute("data-practice-109-release", "practice-109-A1-step-1");
  tableReview.setAttribute("hidden", "");
  tableReview.hidden = true;
  const selectionReview = createStubNode("div");
  selectionReview.setAttribute("data-practice-109-release", "practice-109-A2-step-1");
  selectionReview.setAttribute("hidden", "");
  selectionReview.hidden = true;
  const { dialog } = buildFeedbackDialog();

  article.appendChild(table.response);
  article.appendChild(selectionResponse);
  article.appendChild(tableReview);
  article.appendChild(selectionReview);
  article.appendChild(dialog);
  root.appendChild(article);

  const disclosure = practiceRender.installPracticeDisclosure(root);
  flush(disclosure);
  assert.equal(tableReview.hidden, true);
  assert.equal(selectionReview.hidden, false);
  disclosure.dispose();
});

test("selection Review feedback commits when checked; Check alone keeps review withheld", () => {
  const root = createStubNode("main");
  const article = createStubNode("article");
  article.setAttribute("class", "practice-109");
  const announce = createStubNode("p");
  announce.setAttribute("data-practice-109-announce", "");
  const response = createStubNode("div");
  response.setAttribute("data-practice-109-response", "practice-109-A3-step-1");
  const assessment = createStubNode("article");
  assessment.setAttribute("class", "util-assessment-item util-assessment-item--interactive");
  assessment.setAttribute("data-workspace-kind", "assessment_selection");
  assessment.setAttribute("data-workspace-id", "assessment-A3");
  assessment.setAttribute("data-assessment-checked", "true");
  const review = createStubNode("button");
  review.setAttribute("data-practice-109-commit", "");
  review.setAttribute("data-practice-109-review", "");
  response.appendChild(assessment);
  response.appendChild(review);
  const withheld = createStubNode("div");
  withheld.setAttribute("data-practice-109-release", "practice-109-A3-step-1");
  withheld.setAttribute("hidden", "");
  withheld.hidden = true;
  const { dialog } = buildFeedbackDialog();
  article.appendChild(announce);
  article.appendChild(response);
  article.appendChild(withheld);
  article.appendChild(dialog);
  root.appendChild(article);

  const disclosure = practiceRender.installPracticeDisclosure(root);
  flush(disclosure);
  assert.equal(withheld.hidden, true, "checked selection alone must not open review");

  review.click();
  flush(disclosure);
  assert.equal(response.getAttribute("data-practice-109-committed"), "true");
  assert.equal(withheld.hidden, false);
  disclosure.dispose();
});

test("selection Review feedback on empty response opens confirmation then intentional reveal", () => {
  const root = createStubNode("main");
  const article = createStubNode("article");
  article.setAttribute("class", "practice-109");
  const response = createStubNode("div");
  response.setAttribute("data-practice-109-response", "practice-109-A3-step-1");
  const assessment = createStubNode("article");
  assessment.setAttribute("class", "util-assessment-item util-assessment-item--interactive");
  assessment.setAttribute("data-workspace-kind", "assessment_selection");
  assessment.setAttribute("data-workspace-id", "assessment-A3");
  const review = createStubNode("button");
  review.setAttribute("data-practice-109-commit", "");
  review.setAttribute("data-practice-109-review", "");
  response.appendChild(assessment);
  response.appendChild(review);
  const withheld = createStubNode("div");
  withheld.setAttribute("data-practice-109-release", "practice-109-A3-step-1");
  withheld.setAttribute("hidden", "");
  withheld.hidden = true;
  const { dialog, viewBtn } = buildFeedbackDialog();
  article.appendChild(response);
  article.appendChild(withheld);
  article.appendChild(dialog);
  root.appendChild(article);

  const disclosure = practiceRender.installPracticeDisclosure(root);
  review.click();
  assert.equal(dialog.hidden, false);
  viewBtn.click();
  flush(disclosure);
  assert.equal(response.getAttribute("data-practice-109-committed"), null);
  assert.equal(response.getAttribute("data-practice-109-feedback-revealed"), "true");
  assert.equal(withheld.hidden, false);
  disclosure.dispose();
});

test("feedbackRevealed persists independently of commitment and clears on reset", () => {
  const inputA = {
    value: "10",
    getAttribute(name) {
      if (name === "data-learner-cell") return "r1c1";
      if (name === "id") return "r1c1";
      return null;
    }
  };
  const attrs = {
    "data-workspace-kind": "table_entry",
    "data-workspace-id": "practice-109-A1-step-1",
    "data-practice-109-feedback-revealed": "true"
  };
  const workspace = {
    attrs,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    },
    setAttribute(name, value) {
      this.attrs[name] = String(value);
    },
    removeAttribute(name) {
      delete this.attrs[name];
    },
    querySelectorAll(selector) {
      if (selector === ".util-learner-table-workspace__input") return [inputA];
      return [];
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
  };

  const saved = draftAdapters.serializeWorkspaceState(workspace);
  assert.equal(saved.ok, true);
  assert.equal(saved.state.value.feedbackRevealed, true);
  assert.equal(saved.state.value.committed, undefined);

  workspace.removeAttribute("data-practice-109-feedback-revealed");
  inputA.value = "";
  const restored = draftAdapters.restoreWorkspaceState(workspace, saved.state);
  assert.equal(restored.ok, true);
  assert.equal(inputA.value, "10");
  assert.equal(workspace.getAttribute("data-practice-109-feedback-revealed"), "true");
  assert.equal(workspace.getAttribute("data-practice-109-committed"), null);

  draftAdapters.clearWorkspaceState(workspace);
  assert.equal(inputA.value, "");
  assert.equal(workspace.getAttribute("data-practice-109-feedback-revealed"), null);
});

test("table_entry commitment persists with cell values and clears with the draft", () => {
  const inputA = {
    value: "10",
    getAttribute(name) {
      if (name === "data-learner-cell") return "r1c1";
      if (name === "id") return "r1c1";
      return null;
    }
  };
  const inputB = {
    value: "8",
    getAttribute(name) {
      if (name === "data-learner-cell") return "r1c2";
      if (name === "id") return "r1c2";
      return null;
    }
  };
  const attrs = {
    "data-workspace-kind": "table_entry",
    "data-workspace-id": "practice-109-A1-step-1",
    "data-practice-109-committed": "true",
    "data-practice-109-feedback-revealed": "true"
  };
  const workspace = {
    attrs,
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    },
    setAttribute(name, value) {
      this.attrs[name] = String(value);
    },
    removeAttribute(name) {
      delete this.attrs[name];
    },
    querySelectorAll(selector) {
      if (selector === ".util-learner-table-workspace__input") return [inputA, inputB];
      return [];
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
  };

  const saved = draftAdapters.serializeWorkspaceState(workspace);
  assert.equal(saved.ok, true);
  assert.equal(saved.state.value.committed, true);
  assert.equal(saved.state.value.feedbackRevealed, true);
  assert.equal(saved.state.value.cells.r1c1, "10");
  assert.equal(saved.state.value.cells.r1c2, "8");

  inputA.value = "";
  inputB.value = "";
  workspace.removeAttribute("data-practice-109-committed");
  workspace.removeAttribute("data-practice-109-feedback-revealed");
  const restored = draftAdapters.restoreWorkspaceState(workspace, saved.state);
  assert.equal(restored.ok, true);
  assert.equal(inputA.value, "10");
  assert.equal(inputB.value, "8");
  assert.equal(workspace.getAttribute("data-practice-109-committed"), "true");
  assert.equal(workspace.getAttribute("data-practice-109-feedback-revealed"), "true");

  draftAdapters.clearWorkspaceState(workspace);
  assert.equal(inputA.value, "");
  assert.equal(inputB.value, "");
  assert.equal(workspace.getAttribute("data-practice-109-committed"), null);
  assert.equal(workspace.getAttribute("data-practice-109-feedback-revealed"), null);
});

test("Practice article renders the feedback confirmation dialogue shell", () => {
  const html = practiceRender.renderPracticeContract109({
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Agency dialog shell",
    product: "practice",
    practice_presentation: "109",
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              action: "Write a comparison.",
              material_ids: [],
              disclosure: "initial_attempt"
            },
            {
              step: 2,
              action: "Read the note.",
              material_ids: [],
              disclosure: "post_attempt"
            }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A1",
        title: "Compare",
        learner_study_flow: [
          {
            step: 1,
            action: "Write a comparison.",
            material_ids: [],
            disclosure: "initial_attempt"
          },
          {
            step: 2,
            action: "Read the note.",
            material_ids: [],
            disclosure: "post_attempt"
          }
        ]
      }
    ]
  });
  assert.match(html, /data-practice-109-feedback-dialog/);
  assert.match(html, /View feedback now\?/);
  assert.match(html, /Continue working/);
  assert.match(html, /View feedback/);
  assert.match(html, /We recommend attempting the task before viewing the feedback/);
  assert.doesNotMatch(html, /View feedback without completing/);
});

function buildC9SharedFeedbackFixture() {
  const root = createStubNode("main");
  const article = createStubNode("article");
  article.setAttribute("class", "practice-109");
  const announce = createStubNode("p");
  announce.setAttribute("data-practice-109-announce", "");

  const table = buildTableSurface("practice-109-A2-step-4");
  // Step 4 has no Submit — shared feedback is released from step 6.
  table.response.removeChild(table.submit);

  const graph = createStubNode("div");
  graph.setAttribute("data-practice-109-response", "practice-109-A2-step-6");
  const graphWorkspace = createStubNode("div");
  graphWorkspace.setAttribute("data-workspace-kind", "text_entry");
  graphWorkspace.setAttribute("data-workspace-id", "practice-109-A2-step-6");
  const graphInput = createStubNode("textarea");
  graphInput.setAttribute("class", "util-learner-workspace__input");
  graphInput.value = "";
  graphWorkspace.appendChild(graphInput);
  const graphSubmit = createStubNode("button");
  graphSubmit.setAttribute("data-practice-109-commit", "");
  graphSubmit.setAttribute("type", "button");
  graph.appendChild(graphWorkspace);
  graph.appendChild(graphSubmit);

  const withheld = createStubNode("div");
  withheld.setAttribute("data-practice-109-release", "practice-109-A2-step-6");
  withheld.setAttribute(
    "data-practice-109-requires",
    "practice-109-A2-step-4 practice-109-A2-step-6"
  );
  withheld.setAttribute("hidden", "");
  withheld.hidden = true;

  const { dialog, continueBtn, viewBtn } = buildFeedbackDialog();
  article.appendChild(announce);
  article.appendChild(table.response);
  article.appendChild(graph);
  article.appendChild(withheld);
  article.appendChild(dialog);
  root.appendChild(article);

  return {
    root,
    table,
    graph,
    graphWorkspace,
    graphInput,
    graphSubmit,
    withheld,
    dialog,
    continueBtn,
    viewBtn
  };
}

test("C9 A2: Submit on step 6 alone does not release shared feedback while step 4 is incomplete", () => {
  const fx = buildC9SharedFeedbackFixture();
  const disclosure = practiceRender.installPracticeDisclosure(fx.root);

  fx.table.cellA.value = "3";
  fx.table.cellB.value = "";
  fx.graphInput.value = "Demand shifts right; equilibrium price rises.";
  fx.graphSubmit.click();

  assert.equal(fx.dialog.hidden, false, "incomplete shared dependency opens confirmation");
  assert.equal(fx.graph.getAttribute("data-practice-109-committed"), null);
  assert.equal(fx.withheld.hidden, true);

  fx.continueBtn.click();
  flush(disclosure);
  assert.equal(fx.withheld.hidden, true);
  assert.equal(fx.graphInput.value.includes("Demand"), true);

  disclosure.dispose();
});

test("C9 A2: both response surfaces complete then Submit releases shared feedback", () => {
  const fx = buildC9SharedFeedbackFixture();
  const disclosure = practiceRender.installPracticeDisclosure(fx.root);

  fx.table.cellA.value = "3";
  fx.table.cellB.value = "2";
  fx.graphInput.value = "Supply schedule rises with price.";
  fx.graphSubmit.click();
  flush(disclosure);

  assert.equal(fx.dialog.hidden, true);
  assert.equal(fx.graph.getAttribute("data-practice-109-committed"), "true");
  assert.equal(fx.withheld.hidden, false);
  assert.equal(fx.table.response.getAttribute("data-practice-109-committed"), null);

  disclosure.dispose();
});

test("C9 A2: empty shared dependency still allows intentional early disclosure", () => {
  const fx = buildC9SharedFeedbackFixture();
  const disclosure = practiceRender.installPracticeDisclosure(fx.root);

  fx.graphSubmit.click();
  assert.equal(fx.dialog.hidden, false);
  fx.viewBtn.click();
  flush(disclosure);

  assert.equal(fx.withheld.hidden, false);
  assert.equal(fx.graph.getAttribute("data-practice-109-committed"), null);
  assert.equal(fx.graph.getAttribute("data-practice-109-feedback-revealed"), "true");
  assert.equal(fx.table.response.getAttribute("data-practice-109-feedback-revealed"), null);

  disclosure.dispose();
});

test("C9 A2: completing the earlier table after a withheld Submit then opens on next Submit", () => {
  const fx = buildC9SharedFeedbackFixture();
  const disclosure = practiceRender.installPracticeDisclosure(fx.root);

  fx.graphInput.value = "Graphical analysis complete.";
  fx.graphSubmit.click();
  assert.equal(fx.dialog.hidden, false);
  fx.continueBtn.click();
  flush(disclosure);
  assert.equal(fx.withheld.hidden, true);

  fx.table.cellA.value = "1";
  fx.table.cellB.value = "0";
  fx.graphSubmit.click();
  flush(disclosure);

  assert.equal(fx.withheld.hidden, false);
  assert.equal(fx.graph.getAttribute("data-practice-109-committed"), "true");

  disclosure.dispose();
});

test("C9 A2: restored drafts keep surfaces independent and honour shared requires", () => {
  const fx = buildC9SharedFeedbackFixture();
  fx.table.cellA.value = "3";
  fx.table.cellB.value = "2";
  fx.graphInput.value = "Restored graphical analysis.";
  fx.graph.setAttribute("data-practice-109-committed", "true");
  fx.graph.setAttribute("data-practice-109-feedback-revealed", "true");
  fx.graphWorkspace.setAttribute("data-practice-109-committed", "true");
  fx.graphWorkspace.setAttribute("data-practice-109-feedback-revealed", "true");

  const disclosure = practiceRender.installPracticeDisclosure(fx.root);
  flush(disclosure);
  assert.equal(fx.withheld.hidden, false);
  assert.equal(fx.table.response.getAttribute("data-practice-109-committed"), null);

  fx.table.cellB.value = "";
  fx.graph.removeAttribute("data-practice-109-feedback-revealed");
  fx.graphWorkspace.removeAttribute("data-practice-109-feedback-revealed");
  // Trigger remains committed, but shared requires are incomplete → withhold again.
  flush(disclosure);
  assert.equal(fx.withheld.hidden, true);

  disclosure.dispose();
});

test("C9 A2 page markup encodes shared requires without merging response surfaces", () => {
  const html = practiceRender.renderPracticeContract109({
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Understanding markets",
    product: "practice",
    practice_presentation: "109",
    learning_sequence: {
      ordered_activity_ids: ["A2"],
      timeline: [
        {
          activity_id: "A2",
          learner_study_flow: [
            {
              step: 4,
              action: "Complete the schedules.",
              material_ids: ["M-table"],
              disclosure: "independent_completion"
            },
            {
              step: 6,
              action: "Construct the graphical analysis.",
              material_ids: ["M-graph"],
              disclosure: "independent_completion"
            },
            {
              step: 7,
              action: "Compare both investigations.",
              material_ids: ["M-fb"],
              disclosure: "post_attempt_feedback"
            }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A2",
        title: "How buyers and sellers shape markets",
        learner_study_flow: [
          {
            step: 4,
            action: "Complete the schedules.",
            material_ids: ["M-table"],
            disclosure: "independent_completion"
          },
          {
            step: 6,
            action: "Construct the graphical analysis.",
            material_ids: ["M-graph"],
            disclosure: "independent_completion"
          },
          {
            step: 7,
            action: "Compare both investigations.",
            material_ids: ["M-fb"],
            disclosure: "post_attempt_feedback"
          }
        ],
        materials: [
          {
            material_id: "M-table",
            material_type: "data_table",
            title: "Schedules",
            body_format: "markdown",
            body: [
              "| A | B |",
              "| --- | --- |",
              "|  |  |"
            ].join("\n"),
            response_fulfilment: { response_kind: "table_complete" }
          },
          {
            material_id: "M-graph",
            material_type: "prompt",
            title: "Graphical analysis",
            body: "Describe the graph.",
            response_fulfilment: {
              kind: "learner_text_production",
              response_kind: "text_compose"
            }
          },
          {
            material_id: "M-fb",
            material_type: "worked_example",
            title: "Shared feedback",
            body: "Both investigations support the same equilibrium reading."
          }
        ]
      }
    ]
  });
  assert.match(html, /data-practice-109-response="practice-109-A2-step-4"/);
  assert.match(html, /data-practice-109-response="practice-109-A2-step-6"/);
  assert.match(
    html,
    /data-practice-109-release="practice-109-A2-step-6"[^>]*data-practice-109-requires="practice-109-A2-step-4 practice-109-A2-step-6"/
  );
  const step4Start = html.indexOf('data-practice-109-response="practice-109-A2-step-4"');
  const step6Start = html.indexOf('data-practice-109-response="practice-109-A2-step-6"');
  assert.ok(step4Start >= 0 && step6Start > step4Start);
  const step4Html = html.slice(step4Start, step6Start);
  assert.doesNotMatch(step4Html, /data-practice-109-commit/);
  assert.match(
    html.slice(step6Start),
    /data-practice-109-commit/
  );
});
