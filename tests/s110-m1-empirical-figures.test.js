/**
 * Sprint 110 M1 — empirical catalogue on the shared deterministic SVG path.
 * Focused gate: line / bar / histogram / panels, hydration, prompts, validation.
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const empirical = require(path.join(
  repoRoot,
  "lib",
  "learner-renderer-vnext",
  "structured-empirical-figures.js"
));
const expository = require(path.join(
  repoRoot,
  "lib",
  "learner-renderer-vnext",
  "expository-structured-materials.js"
));
const gamEnrich = require(path.join(repoRoot, "lib", "page-gam-enrich.js"));
const gamContract = require(path.join(repoRoot, "lib", "ld-gam-page-enrich-contract.js"));
const dlaContract = require(path.join(repoRoot, "lib", "ld-dla-page-enrich-contract.js"));
const expositoryContracts = require(path.join(repoRoot, "lib", "expository-contracts.js"));
const expositoryPrompts = require(path.join(repoRoot, "lib", "expository-sibling-prompts.js"));
const practicePrompts = require(path.join(repoRoot, "lib", "practice-sibling-prompts.js"));
const suitabilityPrompt = require(path.join(repoRoot, "lib", "gam-operational-suitability-prompt.js"));

const EXEMPLAR_DIR = path.join(
  repoRoot,
  "docs",
  "development",
  "sprints",
  "2026-12-10-sprint-110-disciplinary-graphical-representations",
  "exemplars"
);

function writeExemplar(name, htmlBody) {
  fs.mkdirSync(EXEMPLAR_DIR, { recursive: true });
  const file = path.join(EXEMPLAR_DIR, name);
  const doc =
    "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>" +
    name +
    "</title><style>body{font-family:system-ui,sans-serif;margin:1.5rem;max-width:720px;background:#f8fafc;color:#0f172a}ul.util-empirical-figure-legend{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:0.75rem}table{border-collapse:collapse;width:100%;margin:0.75rem 0;background:#fff}th,td{border:1px solid #cbd5e1;padding:0.35rem 0.5rem;text-align:left}caption{font-weight:600;text-align:left;margin-bottom:0.35rem}.util-empirical-panel-group{display:grid;gap:1rem}</style></head><body>" +
    htmlBody +
    "</body></html>";
  fs.writeFileSync(file, doc, "utf8");
  return file;
}

function mentionsCatalogue(blob) {
  const s = typeof blob === "string" ? blob : JSON.stringify(blob);
  return (
    /chart\.line/.test(s) &&
    /chart\.bar/.test(s) &&
    /chart\.histogram/.test(s) &&
    /figure\.panel/.test(s)
  );
}

test("chart.line renders multi-series polylines, legend, and derived table", () => {
  const model = empirical.normalizeFigureSpec(
    {
      kind: "chart.line",
      title: "Price paths",
      x_axis: { label: "Month", minimum: 0, maximum: 3, tick_interval: 1 },
      y_axis: { label: "Index", minimum: 90, maximum: 120, tick_interval: 10 },
      series: [
        {
          id: "a",
          label: "Market A",
          observations: [
            { label: "M0", x: 0, y: 100 },
            { label: "M1", x: 1, y: 104 },
            { label: "M2", x: 2, y: 109 },
            { label: "M3", x: 3, y: 111 }
          ]
        },
        {
          id: "b",
          label: "Market B",
          observations: [
            { label: "M0", x: 0, y: 100 },
            { label: "M1", x: 1, y: 98 },
            { label: "M2", x: 2, y: 97 },
            { label: "M3", x: 3, y: 95 }
          ]
        }
      ]
    },
    "line-demo"
  );
  assert.ok(model);
  assert.equal(model.series.length, 2);
  assert.equal(model.series[0].connectPoints, true);
  const html = empirical.renderEmpiricalFigure(model);
  assert.match(html, /data-figure-kind="chart\.line"/);
  assert.equal((html.match(/util-empirical-series-line/g) || []).length, 2);
  assert.match(html, /Market A/);
  assert.match(html, /Market B/);
  assert.match(html, /<table class="util-empirical-figure-table">/);
  assert.match(html, />104</);
  writeExemplar("m1-line-multi-series.html", html);
});

test("chart.bar grouped and stacked with matching tables and encodings", () => {
  const grouped = empirical.normalizeFigureSpec(
    {
      kind: "chart.bar",
      grouping: "grouped",
      title: "Mean weekly expenditure by area (£)",
      accessible_description: "Grouped urban and rural expenditure.",
      categories: ["Food", "Housing", "Transport"],
      series: [
        { id: "urban", label: "Urban", values: [56, 115, 45] },
        { id: "rural", label: "Rural", values: [49, 98, 52] }
      ],
      y_axis: { label: "Mean weekly expenditure", unit: "£", minimum: 0, maximum: 130, tick_interval: 20 }
    },
    "bar-g"
  );
  const stacked = empirical.normalizeFigureSpec(
    {
      kind: "chart.bar",
      grouping: "stacked",
      title: "Weekly household spending by category (£)",
      categories: ["Food", "Housing", "Transport"],
      series: [
        { id: "essentials", label: "Essentials", values: [42, 95, 18] },
        { id: "discretionary", label: "Discretionary", values: [14, 20, 27] }
      ],
      y_axis: { label: "Weekly spending", unit: "£", minimum: 0, maximum: 130, tick_interval: 20 }
    },
    "bar-s"
  );
  assert.equal(grouped.grouping, "grouped");
  assert.equal(stacked.grouping, "stacked");
  const gHtml = empirical.renderEmpiricalFigure(grouped);
  const sHtml = empirical.renderEmpiricalFigure(stacked);
  assert.match(gHtml, /data-bar-grouping="grouped"/);
  assert.match(sHtml, /data-bar-grouping="stacked"/);
  assert.match(gHtml, /data-encoding="series-a"/);
  assert.match(sHtml, /stroke-dasharray|hatch-forward|series-b/);
  assert.match(gHtml, />56</);
  assert.match(sHtml, />95</);
  assert.match(gHtml, /Grouped urban and rural expenditure/);
  writeExemplar("m1-bar-grouped.html", gHtml);
  writeExemplar("m1-bar-stacked.html", sHtml);
});

test("chart.histogram rejects unequal frequency; density and equal-width frequency work", () => {
  const observations = [1, 1.5, 2, 2.2, 3, 4, 4.5, 5, 6, 7, 8, 9];
  const unequal = [0, 2, 5, 10];
  const equal = [0, 2, 4, 6, 8, 10];
  assert.equal(
    empirical.normalizeFigureSpec(
      {
        kind: "chart.histogram",
        y_measure: "frequency",
        bin_edges: unequal,
        observations: observations
      },
      "hist-bad"
    ),
    null
  );
  const badErrors = [];
  empirical.validateEmpiricalFigureSpec(
    {
      kind: "chart.histogram",
      y_measure: "frequency",
      bin_edges: unequal,
      observations: observations
    },
    "hist",
    badErrors
  );
  assert.ok(badErrors.some((e) => /unequal_bins_require_frequency_density|EMPIRICAL-02/.test(e)));

  const freq = empirical.normalizeFigureSpec(
    {
      kind: "chart.histogram",
      title: "Wage distribution (frequency)",
      accessible_description: "Equal-width wage frequency histogram.",
      y_measure: "frequency",
      bin_edges: equal,
      observations: observations,
      x_axis: { label: "Wage", unit: "£000" }
    },
    "hist-f"
  );
  const dens = empirical.normalizeFigureSpec(
    {
      kind: "chart.histogram",
      title: "Wage distribution (density)",
      accessible_description: "Unequal-width wage density histogram.",
      y_measure: "frequency_density",
      bin_edges: unequal,
      observations: observations,
      x_axis: { label: "Wage", unit: "£000" }
    },
    "hist-d"
  );
  assert.equal(freq.bins.length, 5);
  assert.equal(dens.bins.length, 3);
  assert.equal(dens.bins[0].width, 2);
  assert.equal(dens.bins[1].width, 3);
  assert.equal(dens.bins[2].width, 5);
  assert.equal(dens.bins[0].plotValue, 1);
  assert.ok(Math.abs(dens.bins[1].plotValue - 5 / 3) < 1e-9);
  const fHtml = empirical.renderEmpiricalFigure(freq);
  const dHtml = empirical.renderEmpiricalFigure(dens);
  assert.match(fHtml, /data-y-measure="frequency"/);
  assert.match(dHtml, /data-y-measure="frequency_density"/);
  assert.match(fHtml, /Equal-width wage frequency histogram/);
  assert.match(dHtml, /Unequal-width wage density histogram/);
  writeExemplar("m1-histogram-frequency.html", fHtml);
  writeExemplar("m1-histogram-density.html", dHtml);
});

test("figure.panel shared scales harmonise tick intervals", () => {
  const model = empirical.normalizeFigureSpec(
    {
      kind: "figure.panel",
      title: "Regional comparison",
      accessible_description: "Shared-scale regional panels.",
      scale_mode: "shared",
      panels: [
        {
          kind: "chart.line",
          title: "North",
          series: [
            {
              label: "Index",
              observations: [
                { x: 0, y: 10 },
                { x: 1, y: 12 },
                { x: 2, y: 11 }
              ]
            }
          ]
        },
        {
          kind: "chart.line",
          title: "South",
          series: [
            {
              label: "Index",
              observations: [
                { x: 0, y: 8 },
                { x: 1, y: 9 },
                { x: 2, y: 15 }
              ]
            }
          ]
        }
      ]
    },
    "panel-demo"
  );
  assert.equal(model.scaleMode, "shared");
  assert.equal(model.panels.length, 2);
  const html = empirical.renderEmpiricalFigure(model);
  assert.match(html, /data-scale-mode="shared"/);
  assert.match(html, /util-empirical-panel/);
  assert.equal((html.match(/data-figure-kind="chart\.line"/g) || []).length, 2);
  // Shared nice ticks: y span 8..15 → interval should not densify to ~0.4
  const yLabels = Array.from(html.matchAll(/text-anchor="end"[^>]*>([^<]+)</g)).map((m) => m[1]);
  const numericY = yLabels
    .map((t) => Number(t))
    .filter((n) => isFinite(n));
  assert.ok(numericY.length >= 2);
  const uniq = Array.from(new Set(numericY)).sort((a, b) => a - b);
  if (uniq.length >= 3) {
    const step = uniq[1] - uniq[0];
    assert.ok(step >= 1, "shared panel y tick step should be sensible, got " + step);
  }
  writeExemplar("m1-panel-shared.html", html);
});

test("presentational numbers strip float artefacts; authored descriptions bind to SVG", () => {
  assert.equal(empirical.formatPresentationalNumber(1.0000000002), "1");
  assert.equal(empirical.formatPresentationalNumber(5 / 3, { maxFractionDigits: 4 }), "1.6667");
  const model = empirical.normalizeFigureSpec(
    {
      kind: "chart.line",
      title: "T",
      accessible_description: "Authored structural description for the SVG.",
      series: [
        {
          label: "A",
          observations: [
            { x: 0, y: 1 },
            { x: 1, y: 2 }
          ]
        }
      ]
    },
    "desc-demo"
  );
  const html = empirical.renderEmpiricalFigure(model);
  assert.match(html, /<desc[^>]*>Authored structural description for the SVG\.<\/desc>/);
});

test("legacy scatterplot still renders via shared path with connect_points", () => {
  const material = expository.buildExpositionStructuredMaterial(
    {
      material_id: "A2-M6",
      kind: "data_table",
      title: "Household scatter",
      body: {
        scatterplot: {
          title: "Income vs expenditure",
          x_axis: { label: "Income", minimum: 0, maximum: 50, tick_interval: 10 },
          y_axis: { label: "Expenditure", minimum: 0, maximum: 40, tick_interval: 10 },
          observations: [
            { label: "A", x: 10, y: 12 },
            { label: "B", x: 20, y: 18 },
            { label: "C", x: 30, y: 22 }
          ],
          connect_points: true,
          reference_lines: [
            {
              label: "Equality",
              from: { x: 0, y: 0 },
              to: { x: 40, y: 40 },
              line_style: "dashed"
            }
          ]
        }
      }
    },
    "sec-1",
    0
  );
  assert.equal(material.type, "expository_structured_scatterplot");
  const html = expository.renderExpositionStructuredMaterial(material);
  assert.match(html, /data-connect-points="true"/);
  assert.match(html, /<polyline/);
  writeExemplar("m1-scatter-connect-compat.html", html);
});

test("expository empirical figure material type renders", () => {
  const material = expository.buildExpositionStructuredMaterial(
    {
      material_id: "XM-BAR",
      kind: "figure",
      title: "Bar commission",
      body: {
        figure: {
          kind: "chart.bar",
          grouping: "grouped",
          title: "Policy groups",
          categories: ["A", "B"],
          series: [{ label: "Outcome", values: [3, 5] }],
          y_axis: { label: "Score", minimum: 0, maximum: 6, tick_interval: 1 }
        }
      }
    },
    "sec-1",
    0
  );
  assert.equal(material.type, "expository_structured_empirical_figure");
  const html = expository.renderExpositionStructuredMaterial(material);
  assert.match(html, /data-figure-kind="chart\.bar"/);
});

test("Assessment connect_points hydration field reaches SVG", () => {
  // Hydration maps panel.connect_points → scatterplot.connectPoints (S110-OD-06 adapter).
  const representation = {
    kind: "scatterplot",
    id: "p1",
    title: "Connected series",
    scatterplot: {
      title: "Connected series",
      xAxis: { label: "X", minimum: 0, maximum: 10, tickInterval: 5, scale: "linear" },
      yAxis: { label: "Y", minimum: 0, maximum: 20, tickInterval: 5, scale: "linear" },
      observations: [
        { label: "o1", x: 1, y: 2 },
        { label: "o2", x: 3, y: 4 },
        { label: "o3", x: 5, y: 8 }
      ],
      accessibleDescription: "Connected series",
      showPointLabels: true,
      connectPoints: true,
      referenceLines: []
    },
    table: {
      caption: "Observations",
      columns: ["ID", "X", "Y"],
      rows: [
        ["o1", "1", "2"],
        ["o2", "3", "4"],
        ["o3", "5", "8"]
      ]
    }
  };
  const html = expository.renderScatterplotEvidence({
    id: "p1",
    title: representation.title,
    scatterplot: representation.scatterplot,
    table: representation.table
  });
  assert.match(html, /data-connect-points="true"/);
  assert.match(html, /<polyline/);
  writeExemplar("m1-assessment-connect-points.html", html);
});

test("validation fails closed on unknown kind and invalid histogram measure", () => {
  const errors = [];
  empirical.validateEmpiricalFigureSpec({ kind: "chart.unknown" }, "fig", errors);
  assert.ok(errors.some((e) => /unsupported empirical kind/.test(e)));
  const histErrors = [];
  empirical.validateEmpiricalFigureSpec(
    { kind: "chart.histogram", y_measure: "probability", bins: [{ from: 0, to: 1, frequency: 2 }] },
    "hist",
    histErrors
  );
  assert.ok(histErrors.some((e) => /y_measure/.test(e)));
});

test("GAM partial capture rejects misaligned bar series", () => {
  const page = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "gam", enriched_by: ["gam"] },
    activities: [
      {
        activity_id: "A1",
        materials: [
          {
            material_id: "M1",
            material_type: "figure",
            activity_id: "A1",
            title: "Bad bar",
            body_format: "markdown",
            body: "See figure.",
            figure: {
              kind: "chart.bar",
              categories: ["A"],
              series: [{ label: "S", values: [1, 2] }]
            }
          }
        ]
      }
    ]
  };
  const result = gamEnrich.validateGamPartialPageCapture(page);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((err) => /EMPIRICAL-01|chart\.bar/.test(err)));
});

test("GAM and XM accept a valid chart.line figure", () => {
  const figure = {
    kind: "chart.line",
    title: "Series",
    series: [
      {
        label: "A",
        observations: [
          { x: 0, y: 1 },
          { x: 1, y: 2 }
        ]
      }
    ]
  };
  const gamPage = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "gam", enriched_by: ["gam"] },
    activities: [
      {
        activity_id: "A1",
        materials: [
          {
            material_id: "M1",
            material_type: "figure",
            activity_id: "A1",
            title: "Line",
            body_format: "markdown",
            body: "See figure.",
            figure: figure
          }
        ]
      }
    ]
  };
  const gamOk = gamEnrich.validateGamPartialPageCapture(gamPage);
  assert.equal(gamOk.ok, true, JSON.stringify(gamOk.errors));

  const xm = {
    artifact_type: "expository_materials",
    materials: [
      {
        material_id: "XM1",
        commission_id: "M1",
        section_id: "S1",
        kind: "figure",
        body: { figure: figure }
      }
    ]
  };
  const xmOk = expositoryContracts.validateExpositoryArtefactShape(xm, "expository_materials");
  assert.equal(xmOk.ok, true, JSON.stringify(xmOk.errors));
});

test("DLA/GAM/XM/practice/suitability name empirical catalogue", () => {
  const gamLine = gamContract.buildPracticeGamScatterplotAuthoringLine();
  const dlaVocab = dlaContract.buildDlaMaterialTypePresentationVocabularyBlock();
  const xm = expositoryPrompts.TEMPLATES.expository_materials;
  const practiceMaterials = practicePrompts.buildGenerateActivityMaterialsPrompt();
  const suitability = suitabilityPrompt.buildOperationalSuitabilityAuthoringBlock({
    activities: [
      {
        activity_id: "A2",
        learner_task: "1. Interpret the monthly series.",
        expected_output: "A concise reading of the series.",
        task_material_decision: { task_input_material_ids: ["A2-M6"] },
        required_materials: [
          {
            material_id: "A2-M6",
            material_type: "data_table",
            purpose: "Supply the commissioned multi-series line graph.",
            specification:
              "Empirical chart.line with two series and an accessible table derived from observations."
          }
        ]
      }
    ]
  });
  assert.ok(mentionsCatalogue(gamLine), "GAM contract");
  assert.ok(mentionsCatalogue(dlaVocab), "DLA contract");
  assert.ok(mentionsCatalogue(xm), "expository prompts");
  assert.ok(mentionsCatalogue(practiceMaterials), "practice prompts");
  assert.ok(mentionsCatalogue(suitability), "suitability prompt");
});
