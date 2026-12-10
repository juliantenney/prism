"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const adapters = require("../lib/learner-renderer-vnext/learner-draft-adapters.js");
const s38 = require("../lib/sprint38-visual-affordances.js");
const nav = require("../lib/learner-renderer-vnext/sequential-section-nav.js");
const { renderLearnerPageHtml } = require("../lib/learner-renderer-vnext/render-learner-page.js");

function workspace(attrs, textarea) {
  return {
    attrs: Object.assign({}, attrs),
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    },
    setAttribute(name, value) {
      this.attrs[name] = String(value);
    },
    removeAttribute(name) {
      delete this.attrs[name];
    },
    querySelector() {
      return textarea || null;
    }
  };
}

test("open-response commitment is stored on the existing text workspace and cleared with the draft", () => {
  const field = { value: "The fitted line is steeper." };
  const node = workspace({ "data-workspace-kind": "text_entry", "data-workspace-id": "practice-109-A1-step-1" }, field);
  node.setAttribute("data-practice-109-committed", "true");
  const saved = adapters.serializeWorkspaceState(node);
  assert.equal(saved.ok, true);
  assert.equal(saved.state.value.committed, true);
  assert.equal(saved.state.value.text, "The fitted line is steeper.");

  const restored = workspace({ "data-workspace-kind": "text_entry" }, { value: "" });
  const result = adapters.restoreWorkspaceState(restored, saved.state);
  assert.equal(result.ok, true);
  assert.equal(restored.getAttribute("data-practice-109-committed"), "true");
  adapters.clearWorkspaceState(restored);
  assert.equal(restored.getAttribute("data-practice-109-committed"), null);
  assert.equal(restored.querySelector().value, "");
});

test("preamble and closure are legal anchors and are not required", () => {
  const preamble = {
    affordance_id: "va-preamble",
    scope: "page",
    region: "preamble",
    visual_decision: "skip",
    skip_reason: "decorative_only",
    rationale: "The preamble already states the connection.",
    subject: "Connection to the previous component",
    context: "No figure is needed.",
    evidence_anchors: ["page_synthesis.preamble"]
  };
  assert.deepEqual(s38.validateAffordanceEnvelope(preamble, 0), []);
  const summary = Object.assign({}, preamble, {
    affordance_id: "va-summary",
    region: "knowledge_summary",
    evidence_anchors: ["page_synthesis.knowledge_summary"]
  });
  assert.deepEqual(s38.validateAffordanceEnvelope(summary, 1), []);
  const bare = renderLearnerPageHtml({
    product_id: "practice",
    page_kind: "practice",
    title: "Practice without editorial prose",
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      timeline: [{
        activity_id: "A1",
        learner_study_flow: [
          { step: 1, action: "Compare the two points.", material_ids: [], disclosure: "initial_attempt" }
        ]
      }]
    },
    activities: [{ activity_id: "A1", title: "The comparison" }]
  }, { includeRuntimeScripts: false });
  assert.equal(bare.error, null);
  assert.doesNotMatch(bare.html, /id="practice-preamble"|id="practice-closure"/);
  assert.match(bare.html, /id="activity-A1"/);
});

test("sequential navigation resolves practice preamble, activity and closure anchors", () => {
  const rendered = renderLearnerPageHtml({
    product_id: "practice",
    page_kind: "practice",
    title: "What does household income tell us about expenditure?",
    page_synthesis: {
      preamble: "Use the earlier fitted line.",
      closure: "Take the comparison into the next component."
    },
    learning_sequence: {
      ordered_activity_ids: ["A1", "A2"],
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            { step: 1, action: "Read the worked comparison.", material_ids: [], disclosure: "available" },
            { step: 2, action: "Compare this household.", material_ids: [], disclosure: "initial_attempt" }
          ]
        },
        {
          activity_id: "A2",
          learner_study_flow: [
            { step: 1, action: "Judge the claim.", material_ids: [], disclosure: "independent_reflection" }
          ]
        }
      ]
    },
    activities: [
      { activity_id: "A1", title: "Follow the line" },
      { activity_id: "A2", title: "Judge the claim" }
    ]
  }, { includeRuntimeScripts: false });
  const enhanced = nav.enhanceFragmentWithSectionNavigation(rendered.html);
  const items = nav.buildSectionNavItems(enhanced, null);
  assert.deepEqual(items.map(function (item) { return item.id; }), [
    "practice-preamble",
    "activity-A1",
    "activity-A2",
    "practice-closure"
  ]);
  items.forEach(function (item) {
    assert.match(enhanced, new RegExp("id=\"" + item.id + "\""));
    assert.match(enhanced, new RegExp("href=\"#" + item.id + "\""));
  });
  assert.doesNotMatch(enhanced, /data-composition-moment|Knowledge summary|Explore the idea/);
});
