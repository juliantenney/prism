/**
 * Sprint 109 M5 — response workspace instruction paragraphs.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("path");

const sibling = require("../lib/practice-sibling-prompts.js");
const practiceRender = require("../lib/practice-contract-109-render.js");
const { renderLearnerWorkspace } =
  require("../lib/learner-renderer-vnext/render-composed-moment.js");
const { renderLearnerPageHtml } = require("../lib/learner-renderer-vnext/render-learner-page.js");

const MULTI_ACTION =
  "Compare the fitted line with the two household readings.\n\n" +
  "Say which reading the line summarises, and what it leaves out.";

function pageWithMultiParagraphAction() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Instruction paragraphs",
    page_synthesis: {},
    activities: [
      {
        activity_id: "A1",
        title: "Compare the readings",
        learner_task: MULTI_ACTION,
        expected_output: "A short comparison.",
        learner_study_flow: [
          {
            step: 1,
            action: MULTI_ACTION,
            material_ids: [],
            disclosure: "initial_attempt"
          }
        ],
        materials: [],
        required_materials: []
      }
    ],
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      total_duration_minutes: 8,
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              action: MULTI_ACTION,
              material_ids: [],
              disclosure: "initial_attempt"
            }
          ]
        }
      ]
    }
  };
}

test("Practice DLA and GAM prompts guide Markdown paragraph breaks for longer instructions", () => {
  const dla = sibling.buildDesignLearningActivitiesPrompt();
  const gam = sibling.buildGenerateActivityMaterialsPrompt();
  [dla, gam].forEach((body) => {
    assert.match(body, /Instruction paragraphs:/i);
    assert.match(body, /short, purposeful paragraphs separated by Markdown blank lines/i);
    assert.match(body, /Keep a concise single paragraph when the instruction is short/i);
    assert.match(body, /Do not impose arbitrary paragraph lengths, compulsory headings/i);
  });
});

test("multi-paragraph responseLabel renders Markdown paragraphs with instruction class", () => {
  const html = renderLearnerWorkspace(
    {
      capability: "text_entry",
      sourceStepNumber: 1,
      responsePartId: "r1",
      workspaceId: "ws-multi",
      responseLabel: MULTI_ACTION,
      prompt: "",
      guidance: ""
    },
    "A1",
    {}
  );
  assert.match(html, /util-learner-workspace__instruction/);
  assert.equal((html.match(/<p>/g) || []).length, 2);
  assert.match(html, /Compare the fitted line with the two household readings\./);
  assert.match(html, /Say which reading the line summarises/);
  assert.match(html, /aria-labelledby="ws-multi-label"/);
  assert.doesNotMatch(html, /<label[^>]*util-learner-workspace__instruction/);
});

test("short single-paragraph instruction stays a concise label", () => {
  const html = renderLearnerWorkspace(
    {
      capability: "text_entry",
      sourceStepNumber: 1,
      responsePartId: "r1",
      workspaceId: "ws-short",
      responseLabel: "Write the comparison.",
      prompt: "",
      guidance: ""
    },
    "A1",
    {}
  );
  assert.match(html, /<label class="[^"]*util-learner-workspace__label"[^>]*>Write the comparison\.<\/label>/);
  assert.doesNotMatch(html, /util-learner-workspace__instruction/);
});

test("Practice presentation CSS spaces instruction paragraphs and the text field", () => {
  const css = practiceRender.getPractice109PresentationCss();
  assert.match(css, /util-learner-workspace__label[^}]*margin:\s*0 0 var\(--learner-space-2/);
  assert.match(css, /util-learner-workspace__instruction > p[^}]*margin:\s*0 0 var\(--learner-space-2/);
  assert.match(css, /util-learner-workspace__instruction > p:last-child[^}]*margin-bottom:\s*0/);
});

test("Practice page with multi-paragraph action renders paragraphs in the workspace", () => {
  const rendered = renderLearnerPageHtml(pageWithMultiParagraphAction(), {
    includeRuntimeScripts: false
  });
  const html = String(rendered && rendered.html ? rendered.html : rendered);
  assert.match(html, /util-learner-workspace__instruction/);
  assert.match(html, /<p>Compare the fitted line with the two household readings\.<\/p>/);
  assert.match(html, /<p>Say which reading the line summarises, and what it leaves out\.<\/p>/);

  const out = path.join(__dirname, "fixtures", "s109-m5", "practice-workspace-instruction-paragraphs.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const doc =
    "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
    "<title>Workspace instruction paragraphs</title><style>" +
    practiceRender.getPractice109PresentationCss() +
    "</style></head><body class=\"util-page-export util-page-export--vnext\">" +
    html +
    "</body></html>";
  fs.writeFileSync(out, doc, "utf8");
  assert.ok(fs.existsSync(out));
});
