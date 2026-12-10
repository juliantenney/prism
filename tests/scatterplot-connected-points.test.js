/**
 * Optional connected-points presentation on the shared structured scatterplot.
 * Default remains an unconnected scatter; connect_points joins observations
 * in the authored array order (line graph / time-series presentation).
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const plots = require(path.join(repoRoot, "lib", "learner-renderer-vnext", "expository-structured-materials.js"));
const gamEnrich = require(path.join(repoRoot, "lib", "page-gam-enrich.js"));
const gamContract = require(path.join(repoRoot, "lib", "ld-gam-page-enrich-contract.js"));
const dlaContract = require(path.join(repoRoot, "lib", "ld-dla-page-enrich-contract.js"));
const expositoryContracts = require(path.join(repoRoot, "lib", "expository-contracts.js"));
const expositoryPrompts = require(path.join(repoRoot, "lib", "expository-sibling-prompts.js"));
const practicePrompts = require(path.join(repoRoot, "lib", "practice-sibling-prompts.js"));
const situatedEvidence = require(path.join(repoRoot, "lib", "situated-task-evidence.js"));
const situatedPrompts = require(path.join(repoRoot, "lib", "situated-task-sibling-prompts.js"));
const suitabilityPrompt = require(path.join(repoRoot, "lib", "gam-operational-suitability-prompt.js"));

const SERIES = [
  { label: "Month 1", x: 0, y: 180 },
  { label: "Month 2", x: 5, y: 145 },
  { label: "Month 3", x: 10, y: 120 },
  { label: "Month 4", x: 15, y: 105 }
];

function seriesSpec(extra) {
  return Object.assign(
    {
      title: "Monthly energy expenditure",
      x_axis: {
        label: "Month index",
        unit: "months",
        scale: "linear",
        minimum: 0,
        maximum: 20,
        tick_interval: 5
      },
      y_axis: {
        label: "Expenditure",
        unit: "£",
        scale: "linear",
        minimum: 0,
        maximum: 200,
        tick_interval: 50
      },
      observations: SERIES.slice(),
      show_point_labels: true,
      accessible_description:
        "Line graph of monthly household energy expenditure across four months."
    },
    extra || {}
  );
}

function renderSpec(spec) {
  var material = plots.normalizeScatterplotMaterial(
    { title: "Monthly energy expenditure" },
    { scatterplot: spec },
    "A2-M6",
    "data_table",
    "",
    0
  );
  return { material: material, html: plots.renderScatterplotEvidence(material) };
}

function gamPage(spec) {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "gam", enriched_by: ["gam"] },
    activities: [
      {
        activity_id: "A2",
        materials: [
          {
            material_id: "A2-M6",
            material_type: "data_table",
            activity_id: "A2",
            title: "Monthly energy expenditure",
            body_format: "markdown",
            body: "| Month | Expenditure |\n| --- | ---: |\n| 1 | 180 |",
            scatterplot: spec
          }
        ]
      }
    ]
  };
}

function xmCapture(spec) {
  return {
    artifact_type: "expository_materials",
    materials: [
      {
        material_id: "XM1",
        commission_id: "M1",
        section_id: "S1",
        kind: "scatterplot",
        body: { scatterplot: spec }
      }
    ]
  };
}

test("default scatterplot keeps observations unconnected", () => {
  const { material, html } = renderSpec(seriesSpec());
  assert.equal(material.scatterplot.connectPoints, false);
  assert.equal(html.includes('data-connect-points="false"'), true);
  assert.equal(html.includes("util-scatterplot-connecting-line"), false);
  assert.equal(html.indexOf("<polyline"), -1);
  assert.equal((html.match(/class="util-scatterplot-point"/g) || []).length, 4);
  assert.equal(html.includes('data-x="0" data-y="180"'), true);
  assert.equal(html.includes('data-x="15" data-y="105"'), true);
  assert.match(html, /Line graph of monthly household energy expenditure across four months\./);
  assert.equal(html.includes("Observations are connected in the supplied sequence."), false);
});

test("connect_points joins observations in the supplied sequence", () => {
  const { material, html } = renderSpec(seriesSpec({ connect_points: true }));
  assert.equal(material.scatterplot.connectPoints, true);
  assert.equal(html.includes('data-connect-points="true"'), true);
  assert.equal((html.match(/class="util-scatterplot-point"/g) || []).length, 4);
  const poly = html.match(
    /<polyline class="util-scatterplot-connecting-line"[^>]*points="([^"]+)"/
  );
  assert.ok(poly, "expected connecting polyline");
  const coords = poly[1].split(/\s+/);
  assert.equal(coords.length, 4);
  // Authored order Month 1 → 4: SVG x increases; higher expenditure maps to smaller SVG y.
  const first = coords[0].split(",");
  const last = coords[3].split(",");
  assert.ok(Number(first[0]) < Number(last[0]));
  assert.ok(Number(first[1]) < Number(last[1]));
  assert.match(html, /Observations are connected in the supplied sequence\./);
  // Points remain after the polyline so markers stay visible
  assert.ok(
    html.indexOf("util-scatterplot-connecting-line") < html.indexOf("util-scatterplot-point")
  );
});

test("connect_points preserves authored observation order when x is not monotonic", () => {
  const zigZag = seriesSpec({
    connect_points: true,
    observations: [
      { label: "A", x: 10, y: 50 },
      { label: "B", x: 2, y: 80 },
      { label: "C", x: 8, y: 20 }
    ]
  });
  const { html } = renderSpec(zigZag);
  const poly = html.match(
    /<polyline class="util-scatterplot-connecting-line"[^>]*points="([^"]+)"/
  );
  assert.ok(poly);
  const xs = poly[1].split(/\s+/).map(function (pair) {
    return Number(pair.split(",")[0]);
  });
  // SVG x for authored order 10 → 2 → 8: first > second, second < third
  assert.ok(xs[0] > xs[1]);
  assert.ok(xs[1] < xs[2]);
});

test("point_style.connect_points is accepted by the normaliser", () => {
  const { material, html } = renderSpec(
    seriesSpec({
      connect_points: undefined,
      point_style: { connect_points: true }
    })
  );
  assert.equal(plots.scatterplotConnectsPoints(seriesSpec({ point_style: { connect_points: true } })), true);
  assert.equal(material.scatterplot.connectPoints, true);
  assert.equal(html.includes("util-scatterplot-connecting-line"), true);
});

test("GAM and Expository validation accept connect_points and reject non-booleans", () => {
  const connected = seriesSpec({ connect_points: true });
  const gamOk = gamEnrich.validateGamPartialPageCapture(gamPage(connected));
  assert.equal(gamOk.ok, true, JSON.stringify(gamOk.errors));
  const xmOk = expositoryContracts.validateExpositoryArtefactShape(xmCapture(connected), "expository_materials");
  assert.equal(xmOk.ok, true, JSON.stringify(xmOk.errors));

  const bare = gamEnrich.validateGamPartialPageCapture(gamPage(seriesSpec()));
  assert.equal(bare.ok, true, JSON.stringify(bare.errors));

  const bad = seriesSpec({ connect_points: "yes" });
  const gamBad = gamEnrich.validateGamPartialPageCapture(gamPage(bad));
  assert.equal(gamBad.ok, false);
  assert.ok(gamBad.errors.some((err) => /connect_points/.test(err)));
  const xmBad = expositoryContracts.validateExpositoryArtefactShape(xmCapture(bad), "expository_materials");
  assert.equal(xmBad.ok, false);
  assert.ok(xmBad.errors.some((err) => /connect_points/.test(err)));
});

test("DLA, GAM, XM, Situated Task and suitability guidance document connect_points", () => {
  const practiceGam = gamContract.buildPracticeGamScatterplotAuthoringLine();
  const practiceMaterials = practicePrompts.buildGenerateActivityMaterialsPrompt();
  const practiceDla = practicePrompts.buildDesignLearningActivitiesPrompt();
  const dlaVocabulary = dlaContract.buildDlaMaterialTypePresentationVocabularyBlock();
  const dlaCommissioning = dlaContract.buildDlaSectionCommissioning({ practiceProduct: true });
  const xm = expositoryPrompts.TEMPLATES.expository_materials;
  const situated = situatedPrompts.resolveTemplate("design_page", { progressive: true });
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
            purpose: "Supply the commissioned line graph of monthly observations.",
            specification:
              "Structured scatterplot with connect_points for the ordered monthly series and an accessible table."
          }
        ]
      }
    ]
  });

  [practiceGam, practiceMaterials, xm, situated].forEach(function (prompt) {
    assert.match(prompt, /connect_points/);
    assert.match(prompt, /line graph|connected time-series|supplied (array )?order/i);
  });
  assert.match(practiceDla, /connect_points/);
  assert.match(practiceGam, /GAM-SCATTER-01/);
  assert.match(dlaVocabulary, /connect_points/);
  assert.match(dlaVocabulary, /line graph|connected time-series/i);
  assert.match(dlaCommissioning, /connect_points/);
  assert.match(suitability, /connect_points/);
  assert.match(suitability, /connected time-series|joined ordered observations/i);
});

test("Situated Task evidence copies connect_points onto the scatterplot body", () => {
  const evidence = {
    title: "Monthly energy expenditure",
    accessible_description: "Four monthly observations connected in sequence.",
    x_axis: { label: "Month index", unit: "months" },
    y_axis: { label: "Expenditure", unit: "£" },
    observations: SERIES.slice(),
    connect_points: true,
    show_point_labels: true
  };
  const gate = situatedEvidence.validateSituatedTaskEvidence(evidence);
  assert.equal(gate.ok, true, JSON.stringify(gate.errors));
  const body = situatedEvidence.deriveScatterplotMaterialBody(evidence);
  assert.equal(body.scatterplot.connect_points, true);
  assert.equal(body.scatterplot.observations.length, 4);
  const rendered = plots.renderScatterplotEvidence(
    plots.normalizeScatterplotMaterial({ title: evidence.title }, body, "ST1", "data_table", "", 0)
  );
  assert.equal(rendered.includes("util-scatterplot-connecting-line"), true);

  const rejected = situatedEvidence.validateSituatedTaskEvidence(
    Object.assign({}, evidence, { connect_points: "yes" })
  );
  assert.equal(rejected.ok, false);
  assert.ok(rejected.errors.some((err) => /connect_points must be boolean/.test(err)));
});
