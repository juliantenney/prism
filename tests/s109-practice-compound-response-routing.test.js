/**
 * Practice 109 compound response steps preserve every authored response mechanism.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const practiceRender = require("../lib/practice-contract-109-render.js");

function compoundPage() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Compound response",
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
              action: "Complete the table and choose a reading.",
              material_ids: ["A1_M1", "A1_M2"],
              disclosure: "independent_completion"
            },
            {
              step: 2,
              action: "Compare with the worked review.",
              material_ids: ["A1_M3"],
              disclosure: "post_attempt"
            }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A1",
        title: "Compound",
        materials: [
          {
            material_id: "A1_M1",
            material_type: "data_table",
            activity_id: "A1",
            title: "Complete the calculations",
            body_format: "markdown",
            body: [
              "| Option | Benefit | Opportunity cost |",
              "| --- | --- | --- |",
              "| Study |  |  |",
              "| Work | 12 |  |"
            ].join("\n"),
            response_fulfilment: {
              kind: "learner_workspace",
              response_kind: "table_complete"
            }
          },
          {
            material_id: "A1_M2",
            material_type: "selection",
            title: "Reading",
            response_fulfilment: { response_kind: "selection" },
            selection: {
              form: "single_select",
              prompt: "Which claim fits?",
              options: [
                { key: "a", text: "Trade-off" },
                { key: "b", text: "No cost" }
              ],
              correct_answer: "a",
              feedback: {
                a: "Trade-offs follow from scarcity.",
                b: "Opportunity cost remains."
              }
            }
          },
          {
            material_id: "A1_M3",
            material_type: "text",
            title: "Worked review",
            body: "Both the table and the claim matter."
          }
        ],
        learner_study_flow: [
          {
            step: 1,
            action: "Complete the table and choose a reading.",
            material_ids: ["A1_M1", "A1_M2"],
            disclosure: "independent_completion"
          },
          {
            step: 2,
            action: "Compare with the worked review.",
            material_ids: ["A1_M3"],
            disclosure: "post_attempt"
          }
        ]
      }
    ]
  };
}

test("compound response keeps table workspace, selection controls, and Submit", () => {
  const html = practiceRender.renderPracticeContract109(compoundPage());
  assert.match(html, /data-workspace-kind="table_entry"/);
  assert.match(html, /data-workspace-kind="assessment_selection"/);
  assert.match(html, /data-assessment-check/);
  assert.match(html, /data-practice-109-commit/);
  assert.match(html, />Submit</);
  assert.doesNotMatch(html, /data-practice-109-review/);
  assert.match(html, /data-practice-109-release="practice-109-A1-step-1"/);
});

test("selection-only with post-attempt review uses Review feedback action", () => {
  const page = compoundPage();
  page.activities[0].materials = page.activities[0].materials.filter(
    (row) => row.material_id !== "A1_M1"
  );
  page.activities[0].learner_study_flow[0].material_ids = ["A1_M2"];
  page.learning_sequence.timeline[0].learner_study_flow[0].material_ids = ["A1_M2"];
  page.activities[0].learner_study_flow[0].action = "Choose a reading.";
  const html = practiceRender.renderPracticeContract109(page);
  assert.match(html, /data-workspace-kind="assessment_selection"/);
  assert.doesNotMatch(html, /data-workspace-kind="table_entry"/);
  assert.match(html, /data-practice-109-review/);
  assert.match(html, />Review feedback</);
  assert.match(html, /data-assessment-check/);
});
