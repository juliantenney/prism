/**
 * C11 Practice publication defects — shared mechanisms:
 * 1) Markdown tables with inline TeX absolute-value bars
 * 2) Multi-field response_fields → labelled workspaces
 * 3) Duplicate resource title when shell + content share the title
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const htmlUtils = require("../lib/learner-renderer-vnext/render-html-utils.js");
const practiceRender = require("../lib/practice-contract-109-render.js");
const { renderLearnerPageHtml } = require("../lib/learner-renderer-vnext/render-learner-page.js");
const unifiedShell = require("../lib/learning-journey-unified-shell.js");
const rowsForPart = require("../lib/learner-renderer-vnext/compose-response-parts.js").rowsForPart;
const types = require("../lib/learner-renderer-vnext/response-part-types.js");

function elasticityTemplateMaterial() {
  return {
    material_id: "A1_M4",
    material_type: "template",
    title: "Your elasticity calculation",
    body:
      "You may round your results where necessary.\n\n" +
      "**Percentage change in quantity demanded:**\n\n\n\n" +
      "**Percentage change in price:**\n\n\n\n" +
      "**Price elasticity of demand:**\n\n\n\n" +
      "**Economic interpretation:**\n",
    response_fields: [
      { label: "Percentage change in quantity demanded", input_modality: "math" },
      { label: "Percentage change in price", input_modality: "math" },
      { label: "Price elasticity of demand", input_modality: "math" },
      { label: "Economic interpretation", input_modality: "text" }
    ],
    response_fulfilment: {
      kind: "learner_text_production",
      response_kind: "text_compose",
      allows_partial_exemplar: false
    }
  };
}

function practicePage(overrides) {
  const material = elasticityTemplateMaterial();
  const base = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Measuring responsiveness and evaluating market welfare",
    page_synthesis: {
      preamble:
        "# Measuring responsiveness and evaluating market welfare\n\n" +
        "Extend earlier market analysis by measuring response strength."
    },
    activities: [
      {
        activity_id: "A1",
        title: "Measuring price elasticity of demand",
        learner_study_flow: [
          {
            step: 1,
            action: "Calculate and interpret the midpoint elasticity.",
            material_ids: ["A1_M1", "A1_M4"],
            disclosure: "independent_completion"
          },
          {
            step: 2,
            action: "Compare your attempt with the worked response.",
            material_ids: ["A1_M5"],
            disclosure: "post_attempt_release",
            release_after_step: 1
          }
        ],
        materials: [
          {
            material_id: "A1_M1",
            material_type: "text",
            title: "From direction to responsiveness",
            body:
              "Dr Shah explains:\n\n" +
              "| Classification | Absolute elasticity | Economic meaning |\n" +
              "|---|---|---|\n" +
              "| Elastic | \\(|E_d|>1\\) | Quantity demanded changes proportionately more than price. |\n" +
              "| Inelastic | \\(|E_d|<1\\) | Quantity demanded changes proportionately less than price. |\n" +
              "| Unit elastic | \\(|E_d|=1\\) | Quantity demanded and price change by equal proportions in magnitude. |"
          },
          material,
          {
            material_id: "A1_M5",
            material_type: "worked_example",
            title: "Worked response: bicycle hire",
            body: "Dr Shah's worked response uses the midpoint method."
          }
        ]
      }
    ],
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              action: "Calculate and interpret the midpoint elasticity.",
              material_ids: ["A1_M1", "A1_M4"],
              disclosure: "independent_completion"
            },
            {
              step: 2,
              action: "Compare your attempt with the worked response.",
              material_ids: ["A1_M5"],
              disclosure: "post_attempt_release",
              release_after_step: 1
            }
          ]
        }
      ]
    }
  };
  return Object.assign(base, overrides || {});
}

test("C11: classification table with abs-value TeX renders as a semantic table", () => {
  const body =
    "Dr Shah explains:\n\n" +
    "| Classification | Absolute elasticity | Economic meaning |\n" +
    "|---|---|---|\n" +
    "| Elastic | \\(|E_d|>1\\) | Quantity demanded changes proportionately more than price. |\n" +
    "| Inelastic | \\(|E_d|<1\\) | Quantity demanded changes proportionately less than price. |\n" +
    "| Unit elastic | \\(|E_d|=1\\) | Quantity demanded and price change by equal proportions in magnitude. |";

  const out = htmlUtils.renderMarkdownBlock(body, { wrapTables: true });
  assert.match(out, /<table\b/);
  assert.match(out, /<th[^>]*>Classification<\/th>/);
  assert.equal((out.match(/<tr\b/g) || []).length, 4);
  assert.match(out, /\\\(|E_d\\|>1\\\)/);
  assert.doesNotMatch(out, /\| Elastic \|/);
});

test("C11: Practice page classification table survives full render", () => {
  const rendered = renderLearnerPageHtml(practicePage());
  assert.equal(rendered.error, null, rendered.error);
  const html = String(rendered.html || "");
  assert.match(html, /<table\b/);
  assert.match(html, /\\\(|E_d\\|>1\\\)/);
  assert.doesNotMatch(html, /\| Elastic \| \\\(/);
});

test("C11: Practice honours four response_fields with modality-sized controls", () => {
  const rendered = renderLearnerPageHtml(practicePage());
  assert.equal(rendered.error, null, rendered.error);
  const html = String(rendered.html || "");

  const ids = [...html.matchAll(/data-workspace-id="([^"]+)"/g)].map((m) => m[1]);
  const textIds = ids.filter((id) => /practice-109-A1-step-1/.test(id));
  assert.equal(textIds.length, 4, "four authored fields → four workspaces");
  assert.equal(new Set(textIds).size, 4, "independent draft persistence ids");

  assert.match(html, /Percentage change in quantity demanded/);
  assert.match(html, /Percentage change in price/);
  assert.match(html, /Price elasticity of demand/);
  assert.match(html, /Economic interpretation/);

  assert.equal((html.match(/data-math-field-id="/g) || []).length, 3);
  assert.equal(
    (html.match(/util-learner-workspace__input--canonical"[^>]*rows="3"/g) || []).length,
    3
  );
  assert.match(
    html,
    /util-learner-workspace__label[^>]*>Economic interpretation<\/label>\s*<textarea class="util-learner-workspace__input"[^>]*rows="6"/
  );

  assert.match(html, /You may round your results where necessary/);
  // Empty bold template labels must not remain as prose above the controls.
  assert.doesNotMatch(html, /\*\*Percentage change in quantity demanded:\*\*/);
  assert.doesNotMatch(
    html,
    /<strong>Percentage change in quantity demanded:<\/strong>\s*<\/p>\s*<p>\s*<\/p>/
  );

  assert.match(html, /data-practice-109-feedback-dialog/);
  assert.match(html, /data-practice-109-commit/);
});

test("C11: genuine single-response tasks still render one workspace", () => {
  const page = practicePage();
  page.activities[0].materials[1] = {
    material_id: "A1_M4",
    material_type: "template",
    title: "Your explanation",
    body: "**Your explanation:**\n\n",
    response_fields: [{ label: "Your explanation", input_modality: "text" }],
    response_fulfilment: {
      kind: "learner_text_production",
      response_kind: "text_compose"
    }
  };
  page.activities[0].learner_study_flow[0].material_ids = ["A1_M4"];
  page.learning_sequence.timeline[0].learner_study_flow[0].material_ids = ["A1_M4"];

  const rendered = renderLearnerPageHtml(page);
  assert.equal(rendered.error, null, rendered.error);
  const html = String(rendered.html || "");
  const ids = [...html.matchAll(/data-workspace-id="([^"]+)"/g)].map((m) => m[1]);
  const textIds = ids.filter((id) => /practice-109-A1-step-1/.test(id));
  assert.equal(textIds.length, 1, "genuine single-response task");
  assert.match(html, /Your explanation/);
});

test("C11: math modality uses compact rows in shared rowsForPart", () => {
  assert.equal(
    rowsForPart({
      sourceKind: types.SOURCE_KIND.TEMPLATE_SECTION,
      inputModality: types.INPUT_MODALITY.MATH,
      label: "Price elasticity of demand"
    }),
    3
  );
  assert.equal(
    rowsForPart({
      sourceKind: types.SOURCE_KIND.TEMPLATE_SECTION,
      inputModality: types.INPUT_MODALITY.TEXT,
      label: "Economic interpretation"
    }),
    6
  );
});

test("C11: duplicate resource title from shell header + practice content is suppressed", () => {
  const title = "Measuring responsiveness and evaluating market welfare";
  const fragment =
    '<article class="util-learner-page" data-renderer="vnext">' +
    '<header class="util-page-header util-learning-header">' +
    "<h1>" +
    title +
    "</h1></header>" +
    '<article class="practice-109">' +
    '<h1 id="practice-109-title-page" data-lj-resource-title="true">' +
    title +
    "</h1>" +
    '<h2 class="practice-109-activity-title">Measuring price elasticity of demand</h2>' +
    "<p>Introduction retained.</p>" +
    "</article></article>";

  const demoted = unifiedShell.demoteLeadingH1(fragment);
  const ensured = unifiedShell.ensureResourceTitleHeading(demoted, title);
  const titles = ensured.match(/Measuring responsiveness and evaluating market welfare/g) || [];
  assert.equal(titles.length, 1, "resource title once");
  assert.match(ensured, /data-lj-resource-title="true"/);
  assert.match(ensured, /Measuring price elasticity of demand/);
  assert.match(ensured, /Introduction retained/);
});

test("C11: practice preamble drops leading markdown heading that duplicates the resource title", () => {
  const rendered = practiceRender.renderPracticeContract109(practicePage());
  assert.match(rendered, /data-lj-resource-title="true"/);
  assert.equal(
    (rendered.match(/Measuring responsiveness and evaluating market welfare/g) || []).length,
    1
  );
  assert.match(rendered, /Extend earlier market analysis/);
  assert.match(rendered, /Measuring price elasticity of demand/);
});
