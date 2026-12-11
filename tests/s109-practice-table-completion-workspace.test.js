/**
 * Practice 109 response steps with blank completion tables use the shared
 * editable table_entry workspace instead of a static table + generic textarea.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const practiceRender = require("../lib/practice-contract-109-render.js");

function pageWithCompletionTable() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Scarcity calculations",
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
              action: "Complete the blank cells in the table.",
              material_ids: ["A1_M1"],
              disclosure: "independent_completion"
            },
            {
              step: 2,
              action: "Compare with the sample.",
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
        title: "Opportunity cost table",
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
          }
        ],
        learner_study_flow: [
          {
            step: 1,
            action: "Complete the blank cells in the table.",
            material_ids: ["A1_M1"],
            disclosure: "independent_completion"
          },
          {
            step: 2,
            action: "Compare with the sample.",
            material_ids: [],
            disclosure: "post_attempt"
          }
        ]
      }
    ]
  };
}

test("Practice completion table renders editable table_entry workspace", () => {
  const html = practiceRender.renderPracticeContract109(pageWithCompletionTable());
  assert.match(html, /data-workspace-kind="table_entry"/);
  assert.match(html, /data-render-mode="table_workspace"/);
  assert.match(html, /util-learner-table-workspace__input/);
  assert.match(html, /Complete the blank cells/);
  assert.doesNotMatch(
    html,
    /data-workspace-capability="text_entry"/,
    "must not fall back to a generic text_entry surface for table completion"
  );
});

test("Practice informational table without blank completion stays static", () => {
  const page = pageWithCompletionTable();
  page.activities[0].materials[0].body = [
    "| Option | Benefit | Opportunity cost |",
    "| --- | --- | --- |",
    "| Study | 10 | 8 |",
    "| Work | 12 | 10 |"
  ].join("\n");
  page.activities[0].materials[0].material_type = "reference_table";
  delete page.activities[0].materials[0].response_fulfilment;
  var inspectFlow = [
    {
      step: 1,
      action: "Inspect the completed table.",
      material_ids: ["A1_M1"],
      disclosure: "available"
    }
  ];
  page.activities[0].learner_study_flow = inspectFlow;
  page.learning_sequence.timeline[0].learner_study_flow = inspectFlow;
  const html = practiceRender.renderPracticeContract109(page);
  assert.doesNotMatch(html, /data-workspace-kind="table_entry"/);
  assert.match(html, /util-table-scroll|util-material-table|<table/);
});
