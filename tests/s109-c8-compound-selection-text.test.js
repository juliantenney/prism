/**
 * C8 Practice: compound initial_attempt with selection_choose + text_compose.
 * Body materials may omit fulfilment; required_materials carry the contract.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const practiceRender = require("../lib/practice-contract-109-render.js");

function c8Page() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Professional review: recognising credible economic work",
    practice_presentation: "109",
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 3,
              action:
                "Decide which recommendation demonstrates more credible economic reasoning.",
              material_ids: ["A1_M4", "A1_M5"],
              disclosure: "initial_attempt"
            },
            {
              step: 4,
              action: "Compare your judgement with Dr Morgan's commentary.",
              material_ids: ["A1_M6"],
              disclosure: "post_attempt_feedback"
            },
            {
              step: 5,
              action: "Identify one implication for your own economic reasoning.",
              material_ids: ["A1_M7"],
              disclosure: "independent_reflection"
            }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A1",
        title: "Reviewing the quality of economic advice",
        required_materials: [
          {
            material_id: "A1_M4",
            material_type: "selection",
            purpose: "Capture comparative judgement",
            response_fulfilment: {
              kind: "learner_workspace",
              response_kind: "selection_choose",
              contract_version: 2,
              response_items: [
                { item_id: "comparative_judgement", form: "single_select" }
              ]
            }
          },
          {
            material_id: "A1_M5",
            material_type: "template",
            purpose: "Capture justification",
            response_fields: [
              { label: "Comparative justification", input_modality: "text" }
            ],
            response_fulfilment: {
              kind: "learner_text_production",
              response_kind: "text_compose",
              allows_partial_exemplar: false
            }
          },
          {
            material_id: "A1_M6",
            material_type: "text",
            purpose: "Mentor commentary"
          },
          {
            material_id: "A1_M7",
            material_type: "template",
            purpose: "Capture implication",
            response_fields: [
              {
                label: "Implication for my economic reasoning",
                input_modality: "text"
              }
            ],
            response_fulfilment: {
              kind: "learner_text_production",
              response_kind: "text_compose",
              allows_partial_exemplar: false
            }
          }
        ],
        materials: [
          {
            material_id: "A1_M4",
            material_type: "selection",
            activity_id: "A1",
            title: "Your comparative judgement",
            body_format: "markdown",
            body: "",
            selection: {
              contract_version: 2,
              form: "single_select",
              items: [
                {
                  item_id: "comparative_judgement",
                  form: "single_select",
                  prompt: "Select your professional assessment of the two submissions.",
                  options: [
                    {
                      key: "a",
                      text: "Recommendation A demonstrates more credible economic reasoning."
                    },
                    {
                      key: "b",
                      text: "Recommendation B demonstrates more credible economic reasoning."
                    },
                    {
                      key: "neither",
                      text: "Neither recommendation demonstrates a sufficiently stronger standard of reasoning."
                    }
                  ]
                }
              ]
            }
          },
          {
            material_id: "A1_M5",
            material_type: "template",
            activity_id: "A1",
            title: "Defending your professional assessment",
            body_format: "markdown",
            body:
              "**Comparative justification:**\n\nSupport your judgement with specific claims from both recommendations."
          },
          {
            material_id: "A1_M6",
            material_type: "text",
            activity_id: "A1",
            title: "Dr Morgan's review of the submissions",
            body_format: "markdown",
            body: "I consider Recommendation B the more credible piece of professional economic work."
          },
          {
            material_id: "A1_M7",
            material_type: "template",
            activity_id: "A1",
            title: "Learning from comparative review",
            body_format: "markdown",
            body:
              "**Implication for my economic reasoning:**\n\nIdentify a specific feature of your earlier recommendation."
          }
        ],
        learner_study_flow: [
          {
            step: 3,
            action:
              "Decide which recommendation demonstrates more credible economic reasoning.",
            material_ids: ["A1_M4", "A1_M5"],
            disclosure: "initial_attempt"
          },
          {
            step: 4,
            action: "Compare your judgement with Dr Morgan's commentary.",
            material_ids: ["A1_M6"],
            disclosure: "post_attempt_feedback"
          },
          {
            step: 5,
            action: "Identify one implication for your own economic reasoning.",
            material_ids: ["A1_M7"],
            disclosure: "independent_reflection"
          }
        ]
      }
    ]
  };
}

test("C8 step 3 renders selection and Comparative justification textarea with Submit", () => {
  const html = practiceRender.renderPracticeContract109(c8Page());
  const step3Start = html.indexOf('data-practice-109-response="practice-109-A1-step-3"');
  assert.ok(step3Start > -1);
  const step3End = html.indexOf('data-practice-109-release="practice-109-A1-step-3"');
  assert.ok(step3End > step3Start);
  const step3 = html.slice(step3Start, step3End);

  assert.match(step3, /data-workspace-kind="assessment_selection"/);
  assert.match(step3, /comparative_judgement|Select your professional assessment/);
  assert.match(step3, /data-workspace-kind="text_entry"/);
  assert.match(step3, /Comparative justification/);
  assert.match(step3, /<textarea/);
  assert.match(step3, /data-practice-109-commit/);
  assert.match(step3, />Submit</);
  assert.doesNotMatch(step3, /Check your work/);
  assert.match(step3, /Select an option\./);
  assert.doesNotMatch(step3, /data-assessment-correct=/);
});

test("C8 step 5 still renders independent reflection text workspace", () => {
  const html = practiceRender.renderPracticeContract109(c8Page());
  assert.match(html, /Implication for my economic reasoning/);
  assert.equal((html.match(/data-workspace-kind="text_entry"/g) || []).length, 2);
});
