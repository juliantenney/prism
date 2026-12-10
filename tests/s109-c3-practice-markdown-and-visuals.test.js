/**
 * C3 Practice publication: Markdown prose + materials-entry instructional graphics.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const htmlUtils = require("../lib/learner-renderer-vnext/render-html-utils.js");
const practiceRender = require("../lib/practice-contract-109-render.js");
const { renderLearnerPageHtml } = require("../lib/learner-renderer-vnext/render-learner-page.js");

const TINY_PNG =
  "data:image/png;base64," +
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function c3Page() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "The anatomy of an economic argument",
    page_synthesis: {
      preamble:
        "In *Why economists disagree*, you encountered different theoretical perspectives on a common economic problem.",
      closure:
        "Your explanation of economic disagreement becomes part of your developing professional portfolio."
    },
    visual_affordances: [
      {
        affordance_id: "va-A1-argument-structure-01",
        scope: "activity",
        activity_id: "A1",
        visual_decision: "generate",
        visual_slot: "materials-entry",
        subject: "Relationships within an economic argument",
        caption_intent: "A general map of argumentative functions.",
        alt_text: "Concept map of argumentative functions; detailed description follows.",
        detailed_description:
          "Theoretical assumptions establish conditions for causal interpretations."
      }
    ],
    activities: [
      {
        activity_id: "A1",
        title: "Unpacking competing housing arguments",
        learner_study_flow: [
          {
            step: 1,
            action:
              "Recall your earlier work in *Why economists disagree*. Consider how the economists' different theoretical starting points shaped their explanations.",
            material_ids: ["A1_M1"],
            disclosure: "available"
          },
          {
            step: 2,
            action: "Examine the submissions.",
            material_ids: ["A1_M3"],
            disclosure: "available"
          }
        ],
        materials: [
          {
            material_id: "A1_M1",
            material_type: "text",
            activity_id: "A1",
            title: "The structure of economic reasoning",
            body_format: "markdown",
            body:
              "Consider this constructed statement:\n\n" +
              "> Productivity has increased without a corresponding increase in typical wages.\n" +
              ">\n" +
              "> An economy in which productivity improvements do not benefit its workforce cannot be considered fully successful.\n\n" +
              "---\n\n" +
              "Disciplinary source note: alignment with *Principles of Political Economy* remains to be verified."
          },
          {
            material_id: "A1_M3",
            material_type: "scenario",
            activity_id: "A1",
            title: "Two submissions to the institute",
            body_format: "markdown",
            body:
              "### Economist A\n\n" +
              "> The number of households actively seeking private rental accommodation has increased.\n" +
              ">\n" +
              "> A successful housing policy should expand the availability of accommodation.\n\n" +
              "### Economist B\n\n" +
              "> Housing policy should be judged primarily by whether households can secure suitable accommodation."
          }
        ]
      }
    ],
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      total_duration_minutes: 40,
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              action:
                "Recall your earlier work in *Why economists disagree*. Consider how the economists' different theoretical starting points shaped their explanations.",
              material_ids: ["A1_M1"],
              disclosure: "available"
            },
            {
              step: 2,
              action: "Examine the submissions.",
              material_ids: ["A1_M3"],
              disclosure: "available"
            }
          ]
        }
      ]
    }
  };
}

function visualAssets() {
  return {
    assets: [
      {
        affordance_id: "va-A1-argument-structure-01",
        activity_id: "A1",
        scope: "activity",
        visual_slot: "materials-entry",
        alt_text: "Concept map of argumentative functions; detailed description follows.",
        caption_intent: "A general map of argumentative functions.",
        detailed_description:
          "Theoretical assumptions establish conditions for causal interpretations.",
        render_source: { kind: "data_url", value: TINY_PNG }
      }
    ]
  };
}

test("shared markdown renders italics, blockquotes and horizontal rules", () => {
  const html = htmlUtils.renderMarkdownBlock(
    "See *Why economists disagree*.\n\n" +
      "> Outer claim.\n" +
      ">\n" +
      "> > Nested claim.\n\n" +
      "---\n\n" +
      "After the rule."
  );
  assert.match(html, /<em>Why economists disagree<\/em>/);
  assert.match(html, /<blockquote class="util-md-blockquote">/);
  assert.match(html, /Nested claim/);
  assert.match(html, /<hr class="util-md-rule" \/>/);
  assert.doesNotMatch(html, /\*[^*]+\*/);
  assert.doesNotMatch(html, /^>/m);
  assert.doesNotMatch(html, /---/);
});

test("Practice 109 preamble, actions and materials render Markdown semantically", () => {
  const article = practiceRender.renderPracticeContract109(c3Page(), {
    visualAssets: visualAssets()
  });
  assert.match(article, /practice-109-preamble[^>]*>[\s\S]*<em>Why economists disagree<\/em>/);
  assert.match(article, /practice-109-action[^>]*>[\s\S]*<em>Why economists disagree<\/em>/);
  assert.match(article, /data-material-id="A1_M1"[\s\S]*<blockquote class="util-md-blockquote">/);
  assert.match(article, /data-material-id="A1_M1"[\s\S]*<hr class="util-md-rule" \/>/);
  assert.match(article, /data-material-id="A1_M3"[\s\S]*<blockquote class="util-md-blockquote">/);
  assert.doesNotMatch(article, /\*Why economists disagree\*/);
  assert.doesNotMatch(article, /&gt;\s*Productivity has increased/);
});

test("Practice 109 places materials-entry instructional graphic with a11y and expand control", () => {
  const article = practiceRender.renderPracticeContract109(c3Page(), {
    visualAssets: visualAssets()
  });
  assert.match(
    article,
    /data-visual-slot="materials-entry"[\s\S]*data-affordance-id="va-A1-argument-structure-01"/
  );
  assert.match(article, /src="data:image\/png;base64,/);
  assert.match(article, /util-learner-content-expand/);
  assert.match(article, /util-visual-asset-detailed-description/);
  const entryIdx = article.indexOf('data-visual-slot="materials-entry"');
  const materialIdx = article.indexOf('data-material-id="A1_M1"');
  assert.ok(entryIdx >= 0 && materialIdx > entryIdx);
});

test("standalone Practice learner page includes Markdown and materials-entry figure", () => {
  const out = renderLearnerPageHtml(c3Page(), {
    visualAssets: visualAssets(),
    includeRuntimeScripts: false
  });
  assert.equal(out.error, null);
  assert.match(out.html, /data-page-kind="practice"/);
  assert.match(out.html, /<em>Why economists disagree<\/em>/);
  assert.match(out.html, /util-md-blockquote/);
  assert.match(out.html, /data-visual-slot="materials-entry"/);
  assert.match(out.html, /util-learner-content-expand/);
});
