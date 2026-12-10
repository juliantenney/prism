/**
 * Sprint 109 M5 — Practice editorial opening image survives publication render.
 * Stored visualAssets must resolve through the dedicated Practice renderer for
 * standalone preview and Learning Journey fragment embedding.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const renderLearnerPageHtml =
  require("../lib/learner-renderer-vnext/render-learner-page.js").renderLearnerPageHtml;
const renderLearnerResourceFragment =
  require("../lib/learner-renderer-vnext/resource-lifecycle.js").renderLearnerResourceFragment;

const LINE_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><rect width="320" height="120" fill="#f5f5f8"/><line x1="24" y1="96" x2="296" y2="28" stroke="#1d4ed8" stroke-width="2"/></svg>'
  );

function practicePage() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Residuals practice",
    page_synthesis: { preamble: "Use the household scatterplot." },
    editorial_opening_image: {
      decision: "generate",
      subject: "Household budgets on a quiet street",
      context: "Decorative atmosphere for the practice stop",
      caption_intent: "Quiet street scene",
      alt_text: "",
      detailed_description: "A quiet residential street at dusk; no labels or overlays."
    },
    activities: [
      {
        activity_id: "A1",
        title: "Compare the residual",
        learner_task: "Compare one household.",
        expected_output: "A residual comparison.",
        required_materials: [],
        materials: [],
        learner_study_flow: [
          {
            step: 1,
            kind: "response",
            action: "Compare the residual for one household.",
            material_ids: [],
            disclosure: "initial_attempt"
          }
        ]
      }
    ],
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      total_duration_minutes: 10,
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              kind: "response",
              action: "Compare the residual for one household.",
              material_ids: [],
              disclosure: "initial_attempt"
            }
          ]
        }
      ]
    }
  };
}

function editorialManifest() {
  return {
    manifest_version: "1",
    assets: [
      {
        affordance_id: "va-editorial-opening",
        brief_id: "brief-editorial-opening",
        visual_slot: "editorial-opening",
        purpose: "editorial_opening",
        decorative: true,
        alt_text: "",
        render_source: { kind: "data_url", value: LINE_SVG }
      }
    ]
  };
}

test("Practice standalone render includes stored editorial opening image", () => {
  const page = practicePage();
  const withoutAssets = renderLearnerPageHtml(page, { includeRuntimeScripts: false });
  assert.equal(withoutAssets.error, null, withoutAssets.error);
  assert.doesNotMatch(withoutAssets.html, /util-visual-asset--editorial-opening/);
  assert.doesNotMatch(withoutAssets.html, /data:image\/svg\+xml/);

  const withAssets = renderLearnerPageHtml(page, {
    includeRuntimeScripts: false,
    visualAssets: editorialManifest()
  });
  assert.equal(withAssets.error, null, withAssets.error);
  assert.match(withAssets.html, /data-region="editorial-opening"/);
  assert.match(withAssets.html, /util-visual-asset--editorial-opening/);
  assert.match(withAssets.html, /practice-109-editorial/);
  assert.match(withAssets.html, /data:image\/svg\+xml/);
  assert.match(withAssets.html, /alt=""/);
  assert.doesNotMatch(withAssets.html, /Quiet street scene/);
});

test("Practice Learning Journey fragment embed includes stored editorial opening image", () => {
  const page = practicePage();
  const fragment = renderLearnerResourceFragment(page, {
    includeRuntimeScripts: false,
    visualAssets: editorialManifest()
  });
  assert.equal(fragment.error, null, fragment.error);
  assert.match(fragment.html, /data-region="editorial-opening"/);
  assert.match(fragment.html, /util-visual-asset--editorial-opening/);
  assert.match(fragment.html, /data:image\/svg\+xml/);
  assert.match(fragment.html, /alt=""/);
});
