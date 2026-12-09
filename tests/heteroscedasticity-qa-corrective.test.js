/**
 * Heteroscedasticity QA corrective pass.
 * Feedback must stay prose. Comparison scatterplots keep their own evidence.
 * Household regression intervals are reproduced from the locked corpus formulas.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { renderMaterial } = require("../lib/learner-renderer-vnext/render-material.js");
const normalizeSelection = require("../lib/learner-renderer-vnext/normalize-selection.js");
const selectionContract = require("../lib/selection-material-contract.js");
const expository = require("../lib/learner-renderer-vnext/expository-structured-materials.js");
const expositoryContracts = require("../lib/expository-contracts.js");
const assessmentPublish = require("../lib/assessment-pack-publish.js");

function selectionMaterial(feedback, options) {
  return {
    id: "q1",
    type: "selection",
    title: "Expenditure dispersion",
    selection: {
      form: "single_select",
      prompt: "What does the wider spread at higher incomes show?",
      options: options || [
        { key: "fitted", text: "Fitted expenditure is higher." },
        { key: "dispersion", text: "Expenditure varies more among households with similar incomes." }
      ],
      correct_answer: "dispersion",
      feedback: feedback
    }
  };
}

test("option-specific feedback is preserved and a string feedback payload still renders", () => {
  const shared = renderMaterial(
    selectionMaterial("The spread is among households at the same income, not the fitted line.")
  );
  assert.match(shared, /data-assessment-rationale="The spread is among households/);
  assert.equal(shared.includes("[object Object]"), false);
  assert.equal(shared.includes("data-assessment-feedback-map"), false);

  const mapped = renderMaterial(
    selectionMaterial({
      fitted: "This describes the average relationship, not the spread around it.",
      dispersion: "Households with the same income spend across a wider range as income rises."
    })
  );
  assert.equal(mapped.includes("[object Object]"), false);
  assert.match(mapped, /data-assessment-feedback-map="/);
  assert.match(mapped, /average relationship/);
  assert.match(mapped, /wider range as income rises/);

  const proseObject = normalizeSelection.normalizeSelectionSemantics(
    selectionMaterial({ text: "The residual is observed expenditure minus fitted expenditure." }).selection
  );
  assert.equal(proseObject.ok, true);
  assert.equal(
    proseObject.model.rationale,
    "The residual is observed expenditure minus fitted expenditure."
  );
});

test("unreadable feedback is rejected and is not coerced to [object Object]", () => {
  const normalized = normalizeSelection.normalizeSelectionSemantics(
    selectionMaterial({ unexpected: { nested: true } }).selection
  );
  assert.equal(normalized.ok, true);
  assert.equal(normalized.model.rationale, "");
  assert.equal(
    normalized.diagnostics.some(function (d) {
      return d.code === "SELECTION_FEEDBACK_UNREADABLE";
    }),
    true
  );
  const html = renderMaterial(selectionMaterial({ unexpected: { nested: true } }));
  assert.equal(html.includes("[object Object]"), false);
  assert.match(html, /data-assessment-correct="dispersion"/);

  const literal = normalizeSelection.normalizeSelectionSemantics(
    selectionMaterial("[object Object]").selection
  );
  assert.equal(literal.model.rationale, "");
  assert.equal(
    literal.diagnostics.some(function (d) {
      return d.code === "SELECTION_FEEDBACK_UNREADABLE";
    }),
    true
  );

  const page = {
    activities: [
      {
        activity_id: "A1",
        materials: [
          {
            material_id: "M1",
            material_type: "selection",
            selection: selectionMaterial({ unexpected: { nested: true } }).selection
          }
        ]
      }
    ]
  };
  const validated = selectionContract.validatePageSelectionMaterials(page);
  assert.equal(validated.ok, false);
  assert.match(validated.errors.join("\n"), /SELECTION_FEEDBACK_UNREADABLE/);
});

test("expository check feedback objects are recovered and unreadable feedback is rejected", () => {
  const check = {
    artifact_type: "expository_materials",
    materials: [
      {
        material_id: "C2-check",
        commission_id: "comm_2",
        section_id: "exp_2",
        kind: "check",
        body: {
          heading: "Errors and residuals",
          question: "Which statement distinguishes a residual from a population error?",
          response_type: "single_selection",
          options: [
            { option_id: "error", text: "The error is observed in the sample." },
            { option_id: "residual", text: "The residual is observed once the line is fitted." }
          ],
          correct_option_id: "residual",
          feedback: {
            error: { text: "The population error is not observed." },
            residual: { text: "The residual is observed expenditure minus fitted expenditure." }
          }
        }
      }
    ]
  };
  const valid = expositoryContracts.validateExpositoryArtefactShape(check, "expository_materials");
  assert.equal(valid.ok, true, JSON.stringify(valid.errors));
  const model = expository.buildExpositionStructuredMaterial(check.materials[0], "exp_2", 0);
  const html = expository.renderExpositionStructuredMaterial(model);
  assert.match(html, /The population error is not observed/);
  assert.equal(html.includes("[object Object]"), false);

  const broken = JSON.parse(JSON.stringify(check));
  broken.materials[0].body.feedback = { error: { nested: true } };
  const rejected = expositoryContracts.validateExpositoryArtefactShape(broken, "expository_materials");
  assert.equal(rejected.ok, false);
  assert.match(rejected.errors.join("\n"), /Objects are not converted to text/);
});

test("assessment feedback notes are not coerced from objects", () => {
  assert.equal(
    assessmentPublish.feedbackNoteProse({ text: "Both intervals exclude zero." }),
    "Both intervals exclude zero."
  );
  assert.equal(assessmentPublish.feedbackNoteProse({ nested: { no: true } }), "");
  assert.equal(assessmentPublish.feedbackNoteProse("[object Object]"), "");
});

function plot(title, description, y) {
  return {
    title: title,
    x_axis: { label: "Income", minimum: 0, maximum: 10, tick_interval: 2 },
    y_axis: { label: "Residual", minimum: -1, maximum: 1, tick_interval: 0.5 },
    observations: [
      { label: "a", x: 2, y: -y },
      { label: "b", x: 9, y: y }
    ],
    accessible_description: description,
    reference_lines: [
      {
        label: title + " zero",
        accessible_description: description + " Includes a zero line.",
        line_style: "dashed",
        from: { x: 2, y: 0 },
        to: { x: 9, y: 0 }
      }
    ],
    table: {
      caption: title + " ranges",
      columns: ["Income", "Residual"],
      rows: [
        ["2", String(-y)],
        ["9", String(y)]
      ]
    }
  };
}

test("an expository comparison keeps each scatterplot, description, table and reference line", () => {
  const source = {
    material_id: "C2-plots",
    commission_id: "comm_2",
    section_id: "exp_2",
    kind: "scatterplot",
    body: {
      heading: "Conditional dispersion",
      scatterplot: plot("Household", "Household residuals widen as income rises.", 0.8),
      scatterplots: [plot("Pattern C1", "Pattern C1 residuals stay within a similar range.", 0.2)]
    }
  };
  const capture = {
    artifact_type: "expository_materials",
    materials: [source]
  };
  const validated = expositoryContracts.validateExpositoryArtefactShape(capture, "expository_materials");
  assert.equal(validated.ok, true, JSON.stringify(validated.errors));
  const model = expository.buildExpositionStructuredMaterial(source, "exp_2", 0);
  const html = expository.renderExpositionStructuredMaterial(model);
  assert.equal((html.match(/data-scatterplot-figure="true"/g) || []).length, 2);
  const householdAt = html.indexOf("Household residuals widen as income rises.");
  const comparisonAt = html.indexOf("Pattern C1 residuals stay within a similar range.");
  assert.ok(householdAt > -1 && comparisonAt > householdAt);
  assert.match(html, /data-reference-line="Household zero"/);
  assert.match(html, /data-reference-line="Pattern C1 zero"/);
  assert.match(html, /Household ranges/);
  assert.match(html, /Pattern C1 ranges/);
  assert.equal(html.includes("[object Object]"), false);
});

test("the locked household standard errors and intervals reproduce the corpus approximations", () => {
  const slope = 0.55;
  const critical = 2.024;
  const conventional = Math.sqrt(6.575 / 38 / 210);
  const hc1 = Math.sqrt((40 / 38) * 38.5875 / (210 * 210));
  assert.ok(Math.abs(conventional - 0.0287) < 0.00015, String(conventional));
  assert.ok(Math.abs(hc1 - 0.0303) < 0.00015, String(hc1));
  assert.ok(Math.abs(slope - critical * conventional - 0.492) < 0.001);
  assert.ok(Math.abs(slope + critical * conventional - 0.608) < 0.001);
  assert.ok(Math.abs(slope - critical * hc1 - 0.489) < 0.001);
  assert.ok(Math.abs(slope + critical * hc1 - 0.611) < 0.001);
  assert.ok(slope - critical * conventional > 0);
  assert.ok(slope - critical * hc1 > 0);
});
