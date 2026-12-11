/**
 * Sprint 109 M4 final review checks.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  renderLearnerPageHtml,
  renderLearnerResourceFragment
} = require("../lib/learner-renderer-vnext");
const assessmentRuntime = require("../lib/learner-renderer-vnext/assessment-runtime.js");
const draftAdapters = require("../lib/learner-renderer-vnext/learner-draft-adapters.js");
const nav = require("../lib/learner-renderer-vnext/sequential-section-nav.js");
const sibling = require("../lib/practice-sibling-prompts.js");
const practiceRender = require("../lib/practice-contract-109-render.js");
const { loadPrismAppJsTestApi, DEFAULT_LIBS } = require("./prism-vm-lib-bootstrap.js");

function createStubNode(tagName) {
  const node = {
    tagName: String(tagName || "").toUpperCase(),
    className: "",
    attributes: Object.create(null),
    children: [],
    parentNode: null,
    value: "",
    checked: false,
    hidden: false,
    _text: "",
    _html: "",
    classList: {
      _classes: Object.create(null),
      contains(name) {
        return Boolean(this._classes[name]);
      },
      add(name) {
        this._classes[name] = true;
      },
      remove(name) {
        delete this._classes[name];
      }
    },
    get textContent() {
      return node._text + node.children.map((child) => child.textContent || "").join("");
    },
    set textContent(value) {
      node._text = String(value == null ? "" : value);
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
      const found = [];
      const walk = (current) => {
        current.children.forEach((child) => {
          if (stubMatches(child, selector)) found.push(child);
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
      if (!event.preventDefault) event.preventDefault = function () {};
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
    focus() {},
    click() {
      this.dispatchEvent({ type: "click", bubbles: true, target: this });
    }
  };
  Object.defineProperty(node, "innerHTML", {
    get() {
      return node._html;
    },
    set(value) {
      node._html = String(value || "");
      node._text = node._html.replace(/<[^>]+>/g, "");
      node.children = [];
    }
  });
  return node;
}

function stubMatches(node, selector) {
  const sel = String(selector || "").trim();
  if (sel === "input[type=radio]:checked" || sel === 'input[type="radio"]:checked') {
    return node.tagName === "INPUT" && node.getAttribute("type") === "radio" && !!node.checked;
  }
  if (
    sel === 'input[type="radio"][data-assessment-option]' ||
    sel === "input[type=radio][data-assessment-option]"
  ) {
    return (
      node.tagName === "INPUT" &&
      node.getAttribute("type") === "radio" &&
      node.getAttribute("data-assessment-option") != null
    );
  }
  if (sel === ".util-assessment-item--interactive") {
    return !!(node.classList && node.classList.contains("util-assessment-item--interactive"));
  }
  if (sel === "article.practice-109") {
    return node.tagName === "ARTICLE" && /\bpractice-109\b/.test(node.className || "");
  }
  if (sel === '.util-assessment-item--interactive[data-assessment-checked="true"]') {
    return (
      !!(node.classList && node.classList.contains("util-assessment-item--interactive")) &&
      node.getAttribute("data-assessment-checked") === "true"
    );
  }
  if (sel === "[data-assessment-result]") {
    return node.getAttribute("data-assessment-result") != null;
  }
  if (sel === "[data-assessment-check]") {
    return node.getAttribute("data-assessment-check") != null;
  }
  if (sel === "[data-assessment-order]") {
    return node.getAttribute("data-assessment-order") != null;
  }
  if (sel === "[data-practice-109-release]") {
    return node.getAttribute("data-practice-109-release") != null;
  }
  if (sel === "[data-practice-109-response]") {
    return node.getAttribute("data-practice-109-response") != null;
  }
  if (sel === "[data-practice-109-announce]") {
    return node.getAttribute("data-practice-109-announce") != null;
  }
  if (sel === "[data-practice-109-commit]") {
    return node.getAttribute("data-practice-109-commit") != null;
  }
  if (sel === "[data-practice-109-feedback-dialog]") {
    return node.getAttribute("data-practice-109-feedback-dialog") != null;
  }
  if (sel === "[data-practice-109-feedback-continue]") {
    return node.getAttribute("data-practice-109-feedback-continue") != null;
  }
  if (sel === "[data-practice-109-feedback-view]") {
    return node.getAttribute("data-practice-109-feedback-view") != null;
  }
  if (sel === "[data-workspace-id]") {
    return node.getAttribute("data-workspace-id") != null;
  }
  if (sel === '[data-workspace-kind="assessment_selection"]') {
    return node.getAttribute("data-workspace-kind") === "assessment_selection";
  }
  if (sel === "textarea") {
    return node.tagName === "TEXTAREA";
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

function practiceSelectionPage(opts) {
  const options = opts || {};
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: options.title || "Compare the fitted line",
    journey_id: options.journey_id,
    page_synthesis: Object.prototype.hasOwnProperty.call(options, "page_synthesis")
      ? options.page_synthesis
      : {
          preamble: "Use the earlier fitted line.",
          closure: "Take the comparison forward."
        },
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              action: "Choose which reading fits the line.",
              material_ids: ["m-select"],
              disclosure: "initial_attempt"
            },
            {
              step: 2,
              action: "Read the note after your choice.",
              material_ids: ["m-note"],
              disclosure: "post_attempt"
            }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A1",
        title: "The comparison",
        materials: [
          {
            material_id: "m-select",
            material_type: "selection",
            title: "The line",
            body: "Which reading matches the fitted line?",
            selection: {
              form: "single_select",
              prompt: "Which reading matches the fitted line?",
              options: [
                { key: "fitted", text: "The fitted reading" },
                { key: "other", text: "A single observation" }
              ],
              correct_answer: "fitted",
              feedback: {
                fitted: "That matches the fitted line.",
                other: "One point is not the line."
              }
            }
          },
          {
            material_id: "m-note",
            material_type: "text",
            title: "After the choice",
            body: "The fitted line summarises the association."
          }
        ]
      }
    ]
  };
}

test("shared assessment runtime rehydrates checked selection and still grades a fresh check", () => {
  const article = createStubNode("article");
  article.setAttribute(
    "class",
    "util-task-block util-assessment-item util-assessment-item--interactive"
  );
  article.setAttribute("data-workspace-kind", "assessment_selection");
  article.setAttribute("data-workspace-id", "assessment-q1");
  article.setAttribute("data-assessment-form", "single_answer_mcq");
  article.setAttribute("data-assessment-correct", "a");
  article.setAttribute("data-assessment-rationale", "A prior is the belief held before the new evidence.");

  const radioA = createStubNode("input");
  radioA.setAttribute("type", "radio");
  radioA.setAttribute("data-assessment-option", "a");
  radioA.setAttribute("value", "a");
  radioA.value = "a";

  const radioB = createStubNode("input");
  radioB.setAttribute("type", "radio");
  radioB.setAttribute("data-assessment-option", "b");
  radioB.setAttribute("value", "b");
  radioB.value = "b";

  const checkBtn = createStubNode("button");
  checkBtn.setAttribute("data-assessment-check", "");
  checkBtn.setAttribute("type", "button");

  const result = createStubNode("div");
  result.setAttribute("data-assessment-result", "");
  result.hidden = true;

  article.appendChild(radioA);
  article.appendChild(radioB);
  article.appendChild(checkBtn);
  article.appendChild(result);

  const root = createStubNode("main");
  root.setAttribute("data-renderer", "vnext");
  root.appendChild(article);

  const install = assessmentRuntime.installAssessmentRuntime(root);
  assert.equal(install.ok, true);

  radioA.checked = true;
  checkBtn.click();
  assert.equal(result.hidden, false);
  assert.match(result.textContent, /Correct/i);

  const saved = draftAdapters.serializeWorkspaceState(article);
  assert.equal(saved.state.value.checked, true);

  radioA.checked = false;
  radioB.checked = true;
  result.hidden = true;
  result.innerHTML = "";
  article.removeAttribute("data-assessment-checked");

  const restored = draftAdapters.restoreWorkspaceState(article, saved.state);
  assert.equal(restored.ok, true);
  assert.equal(radioA.checked, true);
  assert.equal(article.getAttribute("data-assessment-checked"), "true");
  root.dispatchEvent({ type: "prism:learner-draft-restored", bubbles: true });
  assert.equal(result.hidden, false);
  assert.match(result.textContent, /Correct/i);

  radioA.checked = false;
  radioB.checked = true;
  checkBtn.click();
  assert.match(result.textContent, /Not quite/i);

  draftAdapters.clearWorkspaceState(article);
  assert.equal(article.getAttribute("data-assessment-checked"), "false");
  assert.equal(radioA.checked, false);
  install.dispose();
});

test("published Practice fragment selects the dedicated renderer with anchors and materials", () => {
  const standalone = renderLearnerResourceFragment(practiceSelectionPage());
  assert.equal(standalone.error, null, String(standalone.error || ""));
  assert.match(standalone.html, /data-page-kind="practice"/);
  assert.match(standalone.html, /data-assessment-check/);
  assert.match(standalone.html, /The fitted reading|fitted/);
  assert.match(standalone.html, /id="practice-preamble"/);
  assert.match(standalone.html, /id="activity-A1"/);
  assert.match(standalone.html, /id="practice-closure"/);
  assert.match(standalone.html, /data-practice-109-release=/);
  assert.doesNotMatch(standalone.html, /data-composition-moment|Knowledge summary|Explore the idea/);

  const items = nav.buildSectionNavItems(
    nav.enhanceFragmentWithSectionNavigation(standalone.html),
    null
  );
  assert.deepEqual(
    items.map((item) => item.id),
    ["practice-preamble", "activity-A1", "practice-closure"]
  );

  const journey = renderLearnerResourceFragment(
    practiceSelectionPage({
      title: "Journey practice",
      journey_id: "LJ-schematic",
      page_synthesis: {
        preamble: "Continue from the exposition.",
        closure: "Hand on to assessment."
      }
    })
  );
  assert.equal(journey.error, null);
  assert.match(journey.html, /Continue from the exposition/);
  assert.match(journey.html, /Hand on to assessment/);
});

test("selection disclosure restores with checked state and announces newly shown material", () => {
  const page = practiceSelectionPage({ page_synthesis: {} });
  const html = renderLearnerPageHtml(page, { includeRuntimeScripts: false }).html;
  assert.match(html, /data-practice-109-release=/);
  assert.match(html, /data-practice-109-announce/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /data-practice-109-review/);
  assert.match(html, />Review feedback</);

  const root = createStubNode("main");
  root.setAttribute("data-renderer", "vnext");
  root.className = "util-learner-renderer-vnext practice-109";

  const announce = createStubNode("p");
  announce.setAttribute("data-practice-109-announce", "");
  announce.setAttribute("aria-live", "polite");

  const response = createStubNode("div");
  response.setAttribute("data-practice-109-response", "practice-109-A1-step-1");
  const workspace = createStubNode("article");
  workspace.setAttribute(
    "class",
    "util-assessment-item util-assessment-item--interactive"
  );
  workspace.setAttribute("data-workspace-kind", "assessment_selection");
  workspace.setAttribute("data-workspace-id", "assessment-selection-m-select");
  workspace.setAttribute("data-assessment-form", "single_answer_mcq");
  workspace.setAttribute("data-assessment-correct", "fitted");
  workspace.setAttribute("data-assessment-rationale", "That matches the fitted line.");
  const radio = createStubNode("input");
  radio.setAttribute("type", "radio");
  radio.setAttribute("data-assessment-option", "fitted");
  radio.setAttribute("value", "fitted");
  radio.value = "fitted";
  const check = createStubNode("button");
  check.setAttribute("data-assessment-check", "");
  const result = createStubNode("div");
  result.setAttribute("data-assessment-result", "");
  result.hidden = true;
  const review = createStubNode("button");
  review.setAttribute("data-practice-109-commit", "");
  review.setAttribute("data-practice-109-review", "");
  review.setAttribute("type", "button");
  workspace.appendChild(radio);
  workspace.appendChild(check);
  workspace.appendChild(result);
  response.appendChild(workspace);
  response.appendChild(review);

  const withheld = createStubNode("div");
  withheld.setAttribute("data-practice-109-release", "practice-109-A1-step-1");
  withheld.setAttribute("hidden", "");
  withheld.hidden = true;
  withheld.textContent = "The fitted line summarises the association.";

  const dialog = createStubNode("dialog");
  dialog.setAttribute("data-practice-109-feedback-dialog", "");
  dialog.setAttribute("hidden", "");
  dialog.hidden = true;
  dialog.open = false;
  dialog.showModal = function () {
    this.open = true;
    this.removeAttribute("hidden");
  };
  dialog.close = function () {
    this.open = false;
    this.setAttribute("hidden", "");
  };
  const continueBtn = createStubNode("button");
  continueBtn.setAttribute("data-practice-109-feedback-continue", "");
  const viewBtn = createStubNode("button");
  viewBtn.setAttribute("data-practice-109-feedback-view", "");
  dialog.appendChild(continueBtn);
  dialog.appendChild(viewBtn);

  const article = createStubNode("article");
  article.setAttribute("class", "practice-109");
  article.appendChild(announce);
  article.appendChild(response);
  article.appendChild(withheld);
  article.appendChild(dialog);
  root.appendChild(article);

  const assessment = assessmentRuntime.installAssessmentRuntime(root);
  const disclosure = practiceRender.installPracticeDisclosure(root);

  radio.checked = true;
  check.click();
  assert.equal(workspace.getAttribute("data-assessment-checked"), "true");
  disclosure.sync();
  assert.equal(withheld.hidden, true, "Check answer alone must not open post-attempt review");
  assert.match(result.textContent, /Correct|fitted/i);

  review.click();
  disclosure.sync();
  assert.equal(response.getAttribute("data-practice-109-committed"), "true");
  assert.equal(withheld.hidden, false);
  assert.match(announce.textContent, /Further material is now available/);

  const saved = draftAdapters.serializeWorkspaceState(workspace);
  assert.equal(saved.state.value.checked, true);
  assert.equal(saved.state.value.committed, true);
  assert.equal(saved.state.value.feedbackRevealed, true);

  workspace.removeAttribute("data-assessment-checked");
  workspace.removeAttribute("data-practice-109-committed");
  workspace.removeAttribute("data-practice-109-feedback-revealed");
  response.removeAttribute("data-practice-109-committed");
  response.removeAttribute("data-practice-109-feedback-revealed");
  radio.checked = false;
  result.hidden = true;
  result.innerHTML = "";
  withheld.setAttribute("hidden", "");
  withheld.hidden = true;
  announce.textContent = "";

  draftAdapters.restoreWorkspaceState(workspace, saved.state);
  root.dispatchEvent({ type: "prism:learner-draft-restored", bubbles: true });
  disclosure.sync();
  assert.equal(workspace.getAttribute("data-assessment-checked"), "true");
  assert.equal(workspace.getAttribute("data-practice-109-feedback-revealed"), "true");
  assert.equal(withheld.hidden, false);
  assert.match(result.textContent, /Correct|fitted/i);

  draftAdapters.clearWorkspaceState(workspace);
  disclosure.sync();
  assert.equal(workspace.getAttribute("data-assessment-checked"), "false");
  assert.equal(withheld.hidden, true);

  assessment.dispose();
  disclosure.dispose();
});

test("live Practice prompts retain enduring capabilities; obsolete contracts module is retired", () => {
  const contractsPath = path.join(__dirname, "..", "lib", "ld-practice-presentation-contracts.js");
  assert.equal(fs.existsSync(contractsPath), false);

  const dla = sibling.buildDesignLearningActivitiesPrompt();
  const gam = sibling.buildGenerateActivityMaterialsPrompt();
  const dp = sibling.buildDesignPagePrompt();
  const ep = sibling.buildEpisodePlanPrompt({});
  const ls = sibling.buildLearningSequencePreservationBrief();
  const all = [dla, gam, dp, ep, ls].join("\n");

  assert.match(all, /single_select/);
  assert.match(all, /multi_select/);
  assert.match(all, /matching/);
  assert.match(all, /control-led/i);
  assert.match(all, /Do not force attempt-before-explanation/);
  assert.match(all, /Do not invent dropdown-in-cell/);
  assert.match(all, /editorial_opening_image is required/);
  assert.match(all, /page_synthesis\.preamble|region preamble/);
  assert.match(all, /Do not author overview, learning_purpose, knowledge_summary/);
  assert.match(all, /do not include Construct Learning Sequence/i);
  assert.match(all, /workload|duration/i);

  const { api } = loadPrismAppJsTestApi({ libs: DEFAULT_LIBS.slice() });
  const practiceDla = api.applyWorkflowStepRuntimePromptAugmentations(
    "Design Practice learning activities.\n",
    {
      canonical_step_id: "step_design_learning_activities",
      canonical_title: "Design Learning Activities",
      title: "Design Learning Activities"
    },
    {
      product: "practice",
      startingPoint: "generate_from_topic",
      pageEnrichmentV2: true,
      partialPageOutputs: true,
      workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true }
    },
    {}
  );
  assert.match(practiceDla, /control-led|Practice local instructional design/i);
  assert.doesNotMatch(practiceDla, /LD-PRACTICE-PRESENTATION-CONTRACTS/);
});

test("Assessment Pack learner HTML without scripts does not leak [object Object]", () => {
  const rendered = renderLearnerPageHtml(
    {
      artifact_type: "page",
      schema_version: "2.0.0",
      product_id: "assessment_pack",
      page_kind: "assessment",
      title: "A formative check",
      activities: []
    },
    { includeRuntimeScripts: false }
  );
  if (rendered.html) {
    assert.doesNotMatch(rendered.html, /\[object Object\]/);
  }
});
