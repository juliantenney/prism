/**
 * GAM selection materials may use body: "" when a structured selection sibling
 * carries the interactive content (matches the Practice GAM canonical example).
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const gamEnrich = require("../lib/page-gam-enrich.js");
const { renderMaterial } = require("../lib/learner-renderer-vnext/render-material.js");

function selectionPartial(material) {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "gam", enriched_by: ["gam"] },
    activities: [
      {
        activity_id: "A1",
        materials: [
          Object.assign(
            {
              material_id: "A1-M2",
              material_type: "selection",
              activity_id: "A1",
              title: "Choose the reading",
              body_format: "markdown",
              body: ""
            },
            material || {}
          )
        ]
      }
    ]
  };
}

test("GAM capture accepts empty Markdown body for native selection with structured selection", () => {
  const page = selectionPartial({
    selection: {
      form: "single_select",
      prompt: "Which reading fits?",
      options: [
        { key: "a", text: "A" },
        { key: "b", text: "B" }
      ],
      correct_answer: "a"
    }
  });
  const check = gamEnrich.validateGamPartialPageCapture(page);
  assert.equal(check.ok, true, check.errors && check.errors.join("; "));
});

test("GAM capture accepts empty body for keyed multi-item selection cluster", () => {
  const page = selectionPartial({
    selection: {
      contract_version: 2,
      form: "single_select",
      items: [
        {
          item_id: "q1",
          prompt: "First decision?",
          options: [
            { key: "yes", text: "Yes" },
            { key: "no", text: "No" }
          ],
          correct_answer: "yes"
        },
        {
          item_id: "q2",
          prompt: "Second decision?",
          options: [
            { key: "high", text: "High" },
            { key: "low", text: "Low" }
          ],
          correct_answer: "low"
        }
      ]
    }
  });
  const check = gamEnrich.validateGamPartialPageCapture(page);
  assert.equal(check.ok, true, check.errors && check.errors.join("; "));
});

test("GAM capture accepts empty body for non-keyed multi-item selection (no correct keys)", () => {
  const page = selectionPartial({
    selection: {
      form: "multi_select",
      prompt: "Which statements are relevant?",
      options: [
        { key: "a", text: "Statement A" },
        { key: "b", text: "Statement B" },
        { key: "c", text: "Statement C" }
      ]
      // no correct_answers — judgement without a forced key
    }
  });
  const check = gamEnrich.validateGamPartialPageCapture(page);
  assert.equal(check.ok, true, check.errors && check.errors.join("; "));
});

test("GAM capture still requires non-empty body for ordinary materials", () => {
  const page = selectionPartial({
    material_type: "text",
    title: "Inspect the evidence",
    body: "",
    selection: undefined
  });
  delete page.activities[0].materials[0].selection;
  const check = gamEnrich.validateGamPartialPageCapture(page);
  assert.equal(check.ok, false);
  assert.ok(
    check.errors.some((err) => /body required/i.test(err)),
    check.errors.join("; ")
  );
});

test("GAM capture still rejects selection without structured selection even when body is empty", () => {
  const page = selectionPartial({});
  delete page.activities[0].materials[0].selection;
  const check = gamEnrich.validateGamPartialPageCapture(page);
  assert.equal(check.ok, false);
  assert.ok(
    check.errors.some((err) => /body required|selection/i.test(err)),
    check.errors.join("; ")
  );
});

test("empty selection body renders workspace without empty prose containers", () => {
  const html = renderMaterial(
    {
      id: "A1-M2",
      type: "selection",
      title: "Choose the reading",
      bodyFormat: "markdown",
      body: "",
      selection: {
        form: "single_select",
        prompt: "Which reading fits?",
        options: [
          { key: "a", text: "A" },
          { key: "b", text: "B" }
        ],
        correct_answer: "a"
      }
    },
    { activityId: "A1" }
  );
  assert.match(html, /util-practice-selection-workspace|util-assessment-item|data-surface-kind/i);
  assert.doesNotMatch(html, /<p>\s*<\/p>/);
  assert.doesNotMatch(html, /class="util-prose-measure">\s*<p>\s*<\/p>/);
  assert.doesNotMatch(html, /data-selection-invalid/);
});
