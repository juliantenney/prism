/**
 * Live-acceptance corrections for the Heteroscedasticity journey.
 * Shared presentation, Open media, Assessment Pack lines and feedback evidence.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const htmlUtils = require("../lib/learner-renderer-vnext/render-html-utils.js");
const parseMaterial = require("../lib/learner-renderer-vnext/parse-material.js");
const { renderMaterial } = require("../lib/learner-renderer-vnext/render-material.js");
const { buildPageModel } = require("../lib/learner-renderer-vnext/build-page-model.js");
const { hydrateAssessmentEvidence } = require("../lib/learner-renderer-vnext/assessment-evidence-hydration.js");
const { renderLearnerPageHtml } = require("../lib/learner-renderer-vnext");
const canonical = require("../lib/assessment-pack-canonical.js");
const shell = require("../lib/learning-journey-unified-shell.js");

function axis(id, label) {
  return {
    variable_id: id,
    label: label,
    minimum: 0,
    maximum: 10,
    tick_interval: 2
  };
}

function scatterPanel(extra) {
  const observations = [
    ["A", 2, -8],
    ["B", 8, 36]
  ];
  return Object.assign(
    {
      kind: "data_figure",
      figure_type: "scatterplot",
      title: "Firm residuals",
      authoritative_data: {
        columns: ["firm", "employees", "residual"],
        observations: observations,
        sample_size: 2
      },
      plot_specification: {
        x_axis: axis("employees", "Employees"),
        y_axis: axis("residual", "Residual"),
        point_count: 2
      },
      accessible_equivalent: {
        caption: "Residual ranges",
        alt_text: "Residuals at two firm sizes.",
        column_headers: ["Firm", "Employees", "Residual"],
        rows: observations,
        statistical_summary_text: "The residual range reaches 36."
      }
    },
    extra || {}
  );
}

function assessmentPage(representation) {
  return {
    schema_version: "2.0.0",
    artifact_type: "page",
    product_id: "assessment_pack",
    page_kind: "assessment",
    title: "Firm investment check",
    activities: [],
    assessment_evidence: {
      purpose: {
        role: "R1",
        visibility_claim: "Whether the learner can interpret the residual pattern.",
        stop_rationale: "A short formative stop.",
        forward_intent: "The learner can carry the distinction forward."
      },
      learner_context: { depends_on_prior_work: false },
      elicitations: [
        {
          elicitation_id: "E1",
          order: 1,
          evidence_ask: "Interpret the residual figure.",
          epistemic_class: "determinate",
          stimulus: "Use the residual figure.",
          representation: representation,
          delivery: {
            kind: "auto_checkable_items",
            items: [
              {
                item_id: "I1",
                order: 1,
                form: "single_answer_mcq",
                auto_checkable: true,
                prompt: {
                  stem: "Which reading of the figure is defensible?",
                  options: [
                    { key: "A", text: "The pattern proves the mechanism." },
                    { key: "B", text: "The residual range changes with firm size." }
                  ]
                },
                judgement: { correct_answer: "B", auto_checkable: true },
                feedback_note: "The accessible table shows a residual of 36."
              }
            ]
          },
          formative_return: {
            materials: [],
            forward_orientation: "Apply the same distinction to the next figure."
          }
        }
      ],
      pack_forward_orientation: "Carry the distinction into the next study.",
      output_specification: {
        specification_id: "firm_note",
        artefact_title: "Firm residual note",
        audience: "learner",
        purpose: "Retain the learner's interpretation.",
        action_label: "Generate note",
        missing_response_text: "Not yet entered.",
        sections: [
          {
            section_id: "sec_read",
            order: 1,
            heading: "Reading",
            contributions: [
              {
                contribution_id: "contrib_read",
                label: "Selected reading",
                elicitation_id: "E1",
                item_id: "I1",
                response_part: "selected_options"
              }
            ]
          }
        ]
      }
    }
  };
}

test("markdown tables right-align numeric cells and keep prose left-aligned", () => {
  const html = htmlUtils.renderMarkdownBlock(
    "| Income | Note |\n| --- | --- |\n| 2.50 | wider range |\n| £9,000 | 36 |"
  );
  assert.match(html, /<td class="util-table-numeric">2\.50<\/td>/);
  assert.match(html, /<td>wider range<\/td>/);
  assert.match(html, /<td class="util-table-numeric">£9,000<\/td>/);
});

test("literal hat tokens render as notation and code stays literal", () => {
  const html = htmlUtils.renderMarkdownInline("The fitted value is Investment_hat and `Investment_hat` stays literal.");
  assert.match(html, /<span class="util-notation-hat">Investment<\/span>/);
  assert.match(html, /<code>Investment_hat<\/code>/);
});

test("a generic Card N title is omitted and an authored title is kept", () => {
  const generic = renderMaterial(
    parseMaterial.buildMaterialModel(
      {
        material_id: "cards",
        material_type: "task_card",
        title: "Tasks",
        body: ["Check the residual range."]
      },
      0
    )
  );
  assert.match(generic, /Check the residual range/);
  assert.doesNotMatch(generic, /Card 1/);
  const named = renderMaterial(
    parseMaterial.buildMaterialModel(
      {
        material_id: "cards-named",
        material_type: "task_card",
        title: "Tasks",
        content: [{ title: "Residual range", instruction: "Read the table." }]
      },
      0
    )
  );
  assert.match(named, /Residual range/);
});

test("a page duration is shown when the constituent page carries allocated minutes", () => {
  const built = buildPageModel({
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "expository",
    title: "Estimator properties",
    activities: [],
    allocated_minutes: 9,
    sections: [{ section_id: "s1", title: "Unbiasedness", exposition: "Heteroscedasticity alone does not imply bias." }]
  });
  assert.equal(built.ok, true, JSON.stringify(built.errors));
  assert.equal(built.model.header.durationMinutes, 9);
});

test("several Practice scatterplots on one material each render", () => {
  const plot = {
    title: "Pattern",
    x_axis: { label: "X", minimum: 0, maximum: 10, tick_interval: 2 },
    y_axis: { label: "Residual", minimum: -1, maximum: 1, tick_interval: 0.5 },
    observations: [
      { label: "a", x: 2, y: -0.2 },
      { label: "b", x: 9, y: 0.9 }
    ],
    accessible_description: "Two residuals."
  };
  const model = parseMaterial.buildMaterialModel(
    {
      material_id: "plots",
      material_type: "data_table",
      title: "Residual patterns",
      body_format: "markdown",
      body: "Compare the four patterns.",
      scatterplot: Object.assign({}, plot, { title: "H2" }),
      scatterplots: [
        Object.assign({}, plot, { title: "C1" }),
        Object.assign({}, plot, { title: "C2" })
      ]
    },
    0
  );
  const html = renderMaterial(model);
  assert.match(html, /<title[^>]*>C1<\/title>/);
  assert.match(html, /<title[^>]*>C2<\/title>/);
  assert.equal((html.match(/data-scatterplot-figure="true"/g) || []).length, 3);
});

test("Assessment Pack reference lines with endpoints survive and slope-only lines do not", () => {
  const repaired = canonical.normalizeAssessmentPackCanonicalPage(
    assessmentPage({
      kind: "data_figure",
      figure_type: "scatterplot",
      regression_line: {
        label: "Zero residual",
        accessible_description: "A horizontal line at zero.",
        from: { x: 2, y: 0 },
        to: { x: 9, y: 0 }
      }
    })
  );
  const lines = repaired.page.assessment_evidence.elicitations[0].representation.reference_lines;
  assert.equal(lines.length, 1);
  assert.deepEqual(lines[0].from, { x: 2, y: 0 });
  assert.deepEqual(lines[0].to, { x: 9, y: 0 });

  const panel = scatterPanel({
    reference_lines: [
      {
        label: "Zero residual",
        accessible_description: "A horizontal line at zero.",
        from: { x: 2, y: 0 },
        to: { x: 9, y: 0 }
      }
    ]
  });
  const page = assessmentPage(panel);
  const hydrated = hydrateAssessmentEvidence(page);
  assert.equal(hydrated.ok, true, JSON.stringify(hydrated && hydrated.errors));
  const drawn = hydrated.pack.units[0].representation.scatterplot.referenceLines;
  assert.equal(drawn[0].label, "Zero residual");
  assert.deepEqual(drawn[0].from, { x: 2, y: 0 });
  const rendered = renderLearnerPageHtml(page);
  assert.equal(rendered.error, null, JSON.stringify(rendered.diagnostics || rendered.error));
  assert.match(String(rendered.html || ""), /Zero residual/);
  assert.match(String(rendered.html || ""), /<line\b[^>]*y1="[^"]*"[^>]*y2="/);

  const slopeOnly = canonical.validateAssessmentPackCanonicalPage(
    assessmentPage(
      scatterPanel({
        regression_line: { intercept: 0, slope: 0 }
      })
    )
  );
  assert.equal(slopeOnly.ok, false);
  assert.ok(
    slopeOnly.errors.some(function (error) {
      return error.code === "assessment_scatterplot_line_endpoints_required";
    })
  );
});

test("feedback may quote a quantity that appears only in the scatterplot evidence", () => {
  const supported = canonical.reviewDeterminateKeys(
    assessmentPage(
      scatterPanel()
    )
  );
  assert.equal(supported.ok, true, JSON.stringify(supported.errors));

  const page = assessmentPage(scatterPanel());
  page.assessment_evidence.elicitations[0].delivery.items[0].feedback_note =
    "The figure does not show a residual of 99.";
  const unsupported = canonical.reviewDeterminateKeys(page);
  assert.equal(unsupported.ok, false);
  assert.ok(
    unsupported.errors.some(function (error) {
      return error.code === "answer_key_invented_evidence";
    })
  );
});

test("Open inlines constituent media and ZIP HTML keeps the file path", () => {
  const png = Buffer.from("png-bytes");
  const resources = [
    {
      commissionId: "comm_5",
      learnerPackage: {
        assets: [{ path: "assets/section-after-content.png", bytes: png, mime: "image/png" }]
      }
    }
  ];
  const html =
    '<img src="media/comm_5/section-after-content.png" alt="Sampling distributions">';
  const opened = shell.inlineConstituentMediaForBlankDocument(html, resources);
  assert.match(opened, /^<img src="data:image\/png;base64,/);
  assert.doesNotMatch(opened, /media\/comm_5\/section-after-content\.png/);
  assert.equal(html.indexOf("media/comm_5/section-after-content.png") >= 0, true);
});
