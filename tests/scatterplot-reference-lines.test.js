/**
 * Optional authored straight reference lines on the shared scatterplot.
 * Endpoints are drawn as supplied. Slope and intercept are not evaluated.
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const plots = require(path.join(repoRoot, "lib", "learner-renderer-vnext", "expository-structured-materials.js"));
const gamEnrich = require(path.join(repoRoot, "lib", "page-gam-enrich.js"));
const gamContract = require(path.join(repoRoot, "lib", "ld-gam-page-enrich-contract.js"));
const practiceContracts = require(path.join(repoRoot, "lib", "ld-practice-presentation-contracts.js"));
const expositoryContracts = require(path.join(repoRoot, "lib", "expository-contracts.js"));
const expositoryPrompts = require(path.join(repoRoot, "lib", "expository-sibling-prompts.js"));
const situatedEvidence = require(path.join(repoRoot, "lib", "situated-task-evidence.js"));
const situatedPrompts = require(path.join(repoRoot, "lib", "situated-task-sibling-prompts.js"));

function householdObservations() {
  var groups = [
    [2, [1.4, 1.5, 1.6, 1.7, 1.8]],
    [3, [1.85, 2, 2.15, 2.3, 2.45]],
    [4, [2.3, 2.5, 2.7, 2.9, 3.1]],
    [5, [2.75, 3, 3.25, 3.5, 3.75]],
    [6, [3.2, 3.5, 3.8, 4.1, 4.4]],
    [7, [3.65, 4, 4.35, 4.7, 5.05]],
    [8, [4.1, 4.5, 4.9, 5.3, 5.7]],
    [9, [4.55, 5, 5.45, 5.9, 6.35]]
  ];
  var observations = [];
  var n = 1;
  groups.forEach(function (group) {
    group[1].forEach(function (y) {
      observations.push({ label: "Household " + n, x: group[0], y: y });
      n += 1;
    });
  });
  return observations;
}

function scatterplotSpec(extra) {
  return Object.assign(
    {
      title: "H1: Household income and expenditure",
      x_axis: {
        label: "Monthly household disposable income",
        unit: "£000",
        scale: "linear",
        minimum: 0,
        maximum: 10,
        tick_interval: 1
      },
      y_axis: {
        label: "Monthly household consumption expenditure",
        unit: "£000",
        scale: "linear",
        minimum: 0,
        maximum: 7,
        tick_interval: 1
      },
      observations: householdObservations(),
      show_point_labels: false,
      accessible_description:
        "Scatterplot of monthly household disposable income against monthly household consumption expenditure for 40 simulated households."
    },
    extra || {}
  );
}

function renderSpec(spec) {
  var material = plots.normalizeScatterplotMaterial(
    { title: "Household income and expenditure" },
    { scatterplot: spec },
    "A1-M1",
    "data_table",
    "",
    0
  );
  return plots.renderScatterplotEvidence(material);
}

function gamPage(spec) {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "gam", enriched_by: ["gam"] },
    activities: [
      {
        activity_id: "A1",
        materials: [
          {
            material_id: "A1-M1",
            material_type: "data_table",
            activity_id: "A1",
            title: "Household income and expenditure",
            body_format: "markdown",
            body: "Forty simulated households.",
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

const fittedLine = {
  label: "Fitted OLS regression",
  accessible_description:
    "Straight line from income 2, expenditure 1.60 to income 9, expenditure 5.45.",
  line_style: "solid",
  from: { x: 2, y: 1.6 },
  to: { x: 9, y: 5.45 }
};

const zeroLine = {
  label: "Zero residual",
  accessible_description: "Horizontal line where observed expenditure equals fitted expenditure.",
  line_style: "dashed",
  from: { x: 2, y: 0 },
  to: { x: 9, y: 0 }
};

test("a scatterplot without reference lines keeps its observations, description, and axes", () => {
  const html = renderSpec(scatterplotSpec());
  assert.equal((html.match(/class="util-scatterplot-point"/g) || []).length, 40);
  assert.equal(html.includes('data-x="2" data-y="1.4"'), true);
  assert.equal(html.includes('data-x="9" data-y="6.35"'), true);
  assert.equal(html.includes("util-scatterplot-reference-line"), false);
  assert.equal(html.includes("util-scatterplot-reference-legend"), false);
  assert.match(
    html,
    /Scatterplot of monthly household disposable income against monthly household consumption expenditure for 40 simulated households\./
  );
  assert.match(html, /Monthly household disposable income \(£000\)/);
  assert.match(html, /Monthly household consumption expenditure \(£000\)/);
});

test("authored sloping and horizontal reference lines are drawn from their endpoints", () => {
  const plain = renderSpec(scatterplotSpec());
  const html = renderSpec(
    scatterplotSpec({
      reference_lines: [fittedLine, zeroLine]
    })
  );
  assert.equal((html.match(/class="util-scatterplot-point"/g) || []).length, 40);
  assert.equal(html.includes('data-x="2" data-y="1.4"'), true);
  assert.match(html, /Monthly household disposable income \(£000\)/);
  const lines = html.match(/<line\b[^>]*class="util-scatterplot-reference-line"[^>]*>/g) || [];
  assert.equal(lines.length, 2);
  assert.match(
    lines[0],
    /data-reference-line="Fitted OLS regression" data-line-style="solid" data-from-x="2" data-from-y="1\.6" data-to-x="9" data-to-y="5\.45"/
  );
  assert.match(
    lines[1],
    /data-reference-line="Zero residual" data-line-style="dashed" data-from-x="2" data-from-y="0" data-to-x="9" data-to-y="0"/
  );
  assert.equal(lines[1].includes('stroke-dasharray="7 4"'), true);
  const slopingY1 = lines[0].match(/y1="([^"]+)"/);
  const slopingY2 = lines[0].match(/y2="([^"]+)"/);
  const flatY1 = lines[1].match(/y1="([^"]+)"/);
  const flatY2 = lines[1].match(/y2="([^"]+)"/);
  assert.ok(slopingY1 && slopingY2 && slopingY1[1] !== slopingY2[1]);
  assert.ok(flatY1 && flatY2 && flatY1[1] === flatY2[1]);
  assert.match(html, /Fitted OLS regression\. Straight line from income 2, expenditure 1\.60/);
  assert.match(html, /Zero residual\. Horizontal line where observed expenditure equals fitted expenditure\./);
  assert.match(html, /Reference lines: Fitted OLS regression/);
  assert.equal(plain.includes("util-scatterplot-reference-line"), false);
  assert.equal(html.indexOf("util-scatterplot-reference-line") < html.indexOf("util-scatterplot-point"), true);
});

test("a slope and intercept are not turned into a reference line", () => {
  const html = renderSpec(
    scatterplotSpec({
      regression_line: {
        label: "Fitted OLS regression",
        intercept: 0.5,
        slope: 0.55,
        minimum_x: 2,
        maximum_x: 9,
        line_style: "solid"
      }
    })
  );
  assert.equal((html.match(/class="util-scatterplot-point"/g) || []).length, 40);
  assert.equal(html.includes("util-scatterplot-reference-line"), false);
  assert.equal(plots.readScatterplotReferenceLines(scatterplotSpec().reference_lines ? {} : scatterplotSpec()).length, 0);
});

test("GAM and Expository validation accept coordinate lines and reject an equation", () => {
  const withLines = scatterplotSpec({ reference_lines: [fittedLine, zeroLine] });
  const gamOk = gamEnrich.validateGamPartialPageCapture(gamPage(withLines));
  assert.equal(gamOk.ok, true, JSON.stringify(gamOk.errors));
  const xmOk = expositoryContracts.validateExpositoryArtefactShape(xmCapture(withLines), "expository_materials");
  assert.equal(xmOk.ok, true, JSON.stringify(xmOk.errors));

  const bare = gamEnrich.validateGamPartialPageCapture(gamPage(scatterplotSpec()));
  assert.equal(bare.ok, true, JSON.stringify(bare.errors));

  const equation = scatterplotSpec({
    regression_line: { intercept: 0.5, slope: 0.55, minimum_x: 2, maximum_x: 9 }
  });
  const gamBad = gamEnrich.validateGamPartialPageCapture(gamPage(equation));
  assert.equal(gamBad.ok, false);
  assert.ok(gamBad.errors.some((err) => /does not fit a line or evaluate slope and intercept/.test(err)));
  const xmBad = expositoryContracts.validateExpositoryArtefactShape(xmCapture(equation), "expository_materials");
  assert.equal(xmBad.ok, false);
  assert.ok(xmBad.errors.some((err) => /does not fit a line or evaluate slope and intercept/.test(err)));

  const broken = scatterplotSpec({
    reference_lines: [{ label: "Fitted OLS regression", accessible_description: "Missing end.", from: { x: 2, y: 1.6 } }]
  });
  const gamBroken = gamEnrich.validateGamPartialPageCapture(gamPage(broken));
  assert.equal(gamBroken.ok, false);
  assert.ok(gamBroken.errors.some((err) => /reference_lines\[0\]\.to/.test(err)));
});

test("generation prompts tell authors to supply endpoints and not a fitted equation", () => {
  const practice = practiceContracts.buildPracticePresentationContractBlock("gam");
  const gam = gamContract.buildGamPageEnrichContractBlock({ practiceProduct: true });
  const xm = expositoryPrompts.TEMPLATES.expository_materials;
  const situated = situatedPrompts.resolveTemplate("design_page", { progressive: true });
  [practice, gam, xm, situated].forEach(function (prompt) {
    assert.match(prompt, /reference_lines/);
    assert.match(prompt, /from/);
    assert.match(prompt, /Do not fit a line/);
  });
  assert.match(practice, /zero-residual/);
  assert.match(gam, /GAM-SCATTER-01/);
  assert.match(xm, /XM-SCATTER-01/);
});

test("Situated Task evidence can carry the same authored segments", () => {
  const evidence = {
    title: "Household income and expenditure",
    accessible_description: "Forty simulated households.",
    x_axis: { label: "Income", unit: "£000" },
    y_axis: { label: "Expenditure", unit: "£000" },
    observations: householdObservations(),
    reference_lines: [fittedLine, zeroLine]
  };
  const gate = situatedEvidence.validateSituatedTaskEvidence(evidence);
  assert.equal(gate.ok, true, JSON.stringify(gate.errors));
  const body = situatedEvidence.deriveScatterplotMaterialBody(evidence);
  assert.equal(body.scatterplot.reference_lines.length, 2);
  assert.equal(body.scatterplot.observations.length, 40);
  assert.equal(body.scatterplot.reference_lines[1].line_style, "dashed");
  const equation = Object.assign({}, evidence, {
    reference_lines: [{ label: "Fitted", accessible_description: "No.", slope: 0.55, intercept: 0.5 }]
  });
  const rejected = situatedEvidence.validateSituatedTaskEvidence(equation);
  assert.equal(rejected.ok, false);
  assert.ok(rejected.errors.some((err) => err.indexOf("disallowed_field:slope") !== -1));
});
