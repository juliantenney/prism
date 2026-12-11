/**
 * Practice GAM guided-criteria checklist schema must match strict capture
 * validation (statement + features[{expected,repair}]), not a flat
 * criterion_id/label/expected/repair shape.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const sibling = require("../lib/practice-sibling-prompts.js");
const guidedReview = require("../lib/guided-review-generation-contract.js");
const pageGam = require("../lib/page-gam-enrich.js");

function flatCriteriaBody() {
  return {
    review_mode: "guided_criteria",
    criteria: [
      {
        criterion_id: "c1",
        label: "Have you named opportunity cost?",
        expected: "Opportunity cost is identified.",
        repair: "Add the forgone alternative."
      },
      {
        criterion_id: "c2",
        label: "Have you linked scarcity to choice?",
        expected: "Scarcity constrains the choice set.",
        repair: "State how the constraint forces trade-offs."
      },
      {
        criterion_id: "c3",
        label: "Have you checked efficiency claims?",
        expected: "Efficiency is tied to the stated criterion.",
        repair: "Name which efficiency standard you used."
      }
    ]
  };
}

function validCriteriaBody() {
  return {
    review_mode: "guided_criteria",
    criteria: [
      {
        statement: "Have you named opportunity cost?",
        why_it_matters:
          "Without the forgone alternative, the scarce-resource trade-off is incomplete.",
        features: [
          {
            expected: "A concrete forgone alternative is named.",
            repair:
              "Identify the next-best option given up and state why it was available."
          }
        ]
      },
      {
        statement: "Have you linked scarcity to the forced choice?",
        why_it_matters:
          "Scarcity without an explicit constraint leaves the choice unexplained.",
        features: [
          {
            expected: "The scarce resource or capacity limit is identified.",
            repair:
              "Name the binding constraint and state which options it rules out."
          },
          {
            expected: "The choice is explained as a consequence of that constraint.",
            repair:
              "Add one sentence connecting the constraint to the selected option."
          }
        ]
      }
    ]
  };
}

test("Practice GAM prompt requires statement + features and forbids flat criteria", () => {
  const gam = sibling.buildGenerateActivityMaterialsPrompt();
  assert.match(gam, /review_mode": "guided_criteria"/);
  assert.match(gam, /statement: learner-check question/);
  assert.match(gam, /features: 1–3 objects \{ expected, repair \}/);
  assert.match(gam, /FORBIDDEN flat criterion/);
  assert.match(gam, /criterion_id, label, expected, repair/);
  assert.match(gam, /"statement":"Have you identified the correct role/);
  assert.match(gam, /Each criterion requires statement and a non-empty features array/);
  assert.doesNotMatch(
    gam,
    /each with concrete expected and repair pairs that do not replace/
  );
});

test("Shared Practice guided-review guidance forbids flat criterion shape", () => {
  const lines = guidedReview.buildGuidedReviewGenerationGuidanceLines({
    practiceProduct: true
  });
  const text = lines.join("\n");
  assert.match(text, /FORBIDDEN flat criterion/);
  assert.match(text, /statement plus a non-empty features array/);
});

function checklistCapture(body) {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "gam", enriched_by: ["gam"] },
    activities: [
      {
        activity_id: "A3",
        materials: [
          {
            material_id: "A3_M6",
            material_type: "checklist",
            activity_id: "A3",
            title: "Review your analysis",
            body_format: "json",
            body: body
          }
        ]
      }
    ]
  };
}

test("Strict capture rejects flat label/expected/repair criteria", () => {
  const check = pageGam.validateGamPartialPageCapture(checklistCapture(flatCriteriaBody()));
  assert.equal(check.ok, false);
  assert.ok(
    check.errors.some((err) => /\.statement required/.test(err)),
    "expected statement required errors, got: " + check.errors.join("; ")
  );
  assert.ok(
    check.errors.some((err) => /\.features must include at least one item/.test(err)),
    "expected features errors, got: " + check.errors.join("; ")
  );
});

test("Strict capture accepts statement + features guided criteria", () => {
  const check = pageGam.validateGamPartialPageCapture(checklistCapture(validCriteriaBody()));
  assert.equal(check.ok, true, check.errors && check.errors.join("; "));
});
