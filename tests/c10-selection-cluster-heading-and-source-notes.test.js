/**
 * C10 Practice QA — bounded editorial publishing:
 * 1) selection clusters show the shared material heading once;
 * 2) learner-facing source notes omit authoring verification instructions.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { buildMaterialModel } = require("../lib/learner-renderer-vnext/parse-material");
const { renderMaterial } = require("../lib/learner-renderer-vnext/render-material");
const practiceRender = require("../lib/practice-contract-109-render.js");
const structured = require("../lib/learner-renderer-vnext/expository-structured-materials.js");

function marketAnalysisSelectionMaterial() {
  const items = [];
  for (let i = 1; i <= 9; i += 1) {
    items.push({
      item_id: "q" + i,
      form: "single_select",
      prompt: "Decision " + i + ": which market outcome follows?",
      options: [
        { key: "a", text: "Price rises" },
        { key: "b", text: "Price falls" },
        { key: "c", text: "Quantity unchanged" }
      ],
      correct_answer: "a",
      feedback: "Feedback for decision " + i + "."
    });
  }
  return {
    material_id: "A1_M5",
    material_type: "selection",
    title: "Market analysis decisions",
    body_format: "json",
    body: {},
    selection: {
      form: "single_select",
      items: items
    }
  };
}

test("C10: shared selection heading appears once; stems and fieldsets remain per item", () => {
  const model = buildMaterialModel(marketAnalysisSelectionMaterial(), 0);
  const html = String(renderMaterial(model, { activityId: "A1" }) || "");

  assert.equal(
    (html.match(/util-practice-selection-cluster__title">Market analysis decisions</g) || []).length,
    1,
    "shared material heading once"
  );
  assert.equal(
    (html.match(/util-assessment-item-header[\s\S]*?Market analysis decisions/g) || []).length,
    0,
    "shared title is not repeated inside each assessment item header"
  );
  assert.equal((html.match(/data-practice-selection="true"/g) || []).length, 9);
  assert.equal((html.match(/util-assessment-fieldset/g) || []).length, 9);
  assert.match(html, /Decision 1: which market outcome follows/);
  assert.match(html, /Decision 9: which market outcome follows/);
  assert.match(html, /data-assessment-item-id/);
  assert.ok((html.match(/type="radio"/g) || []).length >= 27);
});

test("C10: distinctly authored item labels remain as per-item headings", () => {
  const material = {
    material_id: "A1_M2",
    material_type: "selection",
    title: "Claim judgements",
    selection: {
      form: "single_select",
      items: [
        {
          item_id: "c1",
          label: "Judge Claim 1",
          prompt: "Does Claim 1 follow?",
          options: [
            { key: "yes", text: "Yes" },
            { key: "no", text: "No" }
          ],
          correct_answer: "yes"
        },
        {
          item_id: "c2",
          label: "Judge Claim 2",
          prompt: "Does Claim 2 follow?",
          options: [
            { key: "yes", text: "Yes" },
            { key: "no", text: "No" }
          ],
          correct_answer: "no"
        }
      ]
    }
  };
  const html = String(renderMaterial(buildMaterialModel(material, 0), { activityId: "A1" }) || "");
  assert.match(html, /util-practice-selection-cluster__title">Claim judgements</);
  assert.match(html, /util-practice-selection__title">Judge Claim 1</);
  assert.match(html, /util-practice-selection__title">Judge Claim 2</);
  assert.match(html, /Does Claim 1 follow/);
  assert.match(html, /Does Claim 2 follow/);
});

test("C10 Practice page: A1_M5 cluster heading is not repeated nine times", () => {
  const material = marketAnalysisSelectionMaterial();
  const html = practiceRender.renderPracticeContract109({
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "C10 market decisions",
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
              action: "Judge each decision.",
              material_ids: ["A1_M5"],
              disclosure: "independent_completion"
            }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A1",
        title: "Market analysis",
        learner_study_flow: [
          {
            step: 1,
            action: "Judge each decision.",
            material_ids: ["A1_M5"],
            disclosure: "independent_completion"
          }
        ],
        materials: [material],
        required_materials: [material]
      }
    ]
  });
  assert.equal(
    (html.match(/Market analysis decisions/g) || []).length,
    1,
    "shared title once in the published Practice article"
  );
  assert.equal((html.match(/Decision \d+: which market outcome follows/g) || []).length, 9);
});

test("source notes: verification-before-publication stays reviewer-facing", () => {
  const prepared = structured.prepareLearnerFacingSourceNote(
    "Shared Synthetic Economic Evidence Corpus — Dataset C (requires verification before publication)"
  );
  assert.equal(prepared.learnerFacing, "Shared Synthetic Economic Evidence Corpus — Dataset C");
  assert.match(prepared.reviewerNote, /requires verification before publication/i);

  const whole = structured.prepareLearnerFacingSourceNote(
    "Requires verification before publication"
  );
  assert.equal(whole.learnerFacing, "");
  assert.match(whole.reviewerNote, /Requires verification before publication/i);

  const model = structured.normalizeScatterplotMaterial(
    { material_id: "M1", title: "Prices" },
    {
      source_note: "ONS series X — requires verification before publication",
      scatterplot: {
        title: "Prices",
        x_axis: { label: "x", minimum: 0, maximum: 10 },
        y_axis: { label: "y", minimum: 0, maximum: 10 },
        observations: [
          { label: "A", x: 1, y: 2 },
          { label: "B", x: 3, y: 4 }
        ]
      }
    },
    "M1",
    "scatterplot",
    "S1",
    0,
    ""
  );
  assert.equal(model.sourceNote, "ONS series X");
  assert.match(String(model._authorFormalNotes.source_verification || ""), /verification before publication/i);
  const html = structured.renderExpositionStructuredMaterial(model);
  assert.match(html, /ONS series X/);
  assert.doesNotMatch(html, /requires verification before publication/i);
});

test("source notes: honest unavailable-source disclosure remains learner-facing", () => {
  const prepared = structured.prepareLearnerFacingSourceNote(
    "Source unavailable. Constructed for educational purposes; not attributed to a published source."
  );
  assert.match(prepared.learnerFacing, /Source unavailable/);
  assert.equal(prepared.reviewerNote, "");

  const ordinary = structured.prepareLearnerFacingSourceNote(
    "Synthetic observations constructed for educational purposes."
  );
  assert.equal(
    ordinary.learnerFacing,
    "Synthetic observations constructed for educational purposes."
  );
  assert.equal(ordinary.reviewerNote, "");
});
