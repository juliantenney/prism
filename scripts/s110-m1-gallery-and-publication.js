/**
 * Sprint 110 M1 — production-renderer gallery + standalone/unified publication evidence.
 * One-shot operator script; not a full-suite runner.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const fflate = require("fflate");

const repoRoot = path.resolve(__dirname, "..");
const outDir = path.join(
  repoRoot,
  "docs",
  "development",
  "sprints",
  "2026-12-10-sprint-110-disciplinary-graphical-representations",
  "exemplars"
);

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
const vnext = require(path.join(repoRoot, "lib", "learner-renderer-vnext"));
const learnerPackage = require(path.join(repoRoot, "lib", "learner-package.js"));
const learnerPackageZip = require(path.join(repoRoot, "lib", "learner-package-zip.js"));
const ljDesign = require(path.join(repoRoot, "lib", "learning-journey-design-page.js"));
const ljPackage = require(path.join(repoRoot, "lib", "learning-journey-learner-package.js"));
const hydration = require(path.join(
  repoRoot,
  "lib",
  "learner-renderer-vnext",
  "assessment-evidence-hydration.js"
));
const renderAssessment = require(path.join(
  repoRoot,
  "lib",
  "learner-renderer-vnext",
  "render-assessment-evidence.js"
));

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function renderViaEmpirical(spec, id) {
  const model = empirical.normalizeFigureSpec(spec, id);
  if (!model) throw new Error("normalize failed: " + id);
  return empirical.renderEmpiricalFigure(model, function (legacySpec, lid) {
    const normalized = expository.normalizeScatterplotMaterial(
      { title: legacySpec && legacySpec.title },
      { scatterplot: legacySpec },
      lid || id,
      "data_table",
      "",
      0
    );
    return normalized ? expository.renderScatterplotEvidence(normalized) : "";
  });
}

const SPECS = {
  "m1-line-multi-series": {
    kind: "chart.line",
    title: "Price paths",
    accessible_description:
      "Line chart of Market A and Market B price indices across four months. Series are distinguished by colour, marker shape and line style.",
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
  "m1-bar-grouped": {
    kind: "chart.bar",
    grouping: "grouped",
    title: "Mean weekly expenditure by area (£)",
    accessible_description:
      "Grouped bar chart comparing mean weekly expenditure in pounds for Urban and Rural households across Food, Housing and Transport.",
    categories: ["Food", "Housing", "Transport"],
    series: [
      { id: "urban", label: "Urban", values: [56, 115, 45] },
      { id: "rural", label: "Rural", values: [49, 98, 52] }
    ],
    y_axis: { label: "Mean weekly expenditure", unit: "£", minimum: 0, maximum: 130, tick_interval: 20 }
  },
  "m1-bar-stacked": {
    kind: "chart.bar",
    grouping: "stacked",
    title: "Weekly household spending by category (£)",
    accessible_description:
      "Stacked bar chart of weekly household spending in pounds for Food, Housing and Transport, split into essentials and discretionary components that sum to the category total.",
    categories: ["Food", "Housing", "Transport"],
    series: [
      { id: "essentials", label: "Essentials", values: [42, 95, 18] },
      { id: "discretionary", label: "Discretionary", values: [14, 20, 27] }
    ],
    y_axis: { label: "Weekly spending", unit: "£", minimum: 0, maximum: 130, tick_interval: 20 }
  },
  "m1-histogram-frequency": {
    kind: "chart.histogram",
    title: "Wage distribution (frequency)",
    accessible_description:
      "Histogram of wage observations in equal-width bins of two thousand pounds, with bar height showing frequency.",
    y_measure: "frequency",
    bin_edges: [0, 2, 4, 6, 8, 10],
    observations: [1, 1.5, 2, 2.2, 3, 4, 4.5, 5, 6, 7, 8, 9],
    x_axis: { label: "Wage", unit: "£000" }
  },
  "m1-histogram-density": {
    kind: "chart.histogram",
    title: "Wage distribution (density)",
    accessible_description:
      "Histogram of wage observations with unequal bin widths, with bar height showing frequency density.",
    y_measure: "frequency_density",
    bin_edges: [0, 2, 5, 10],
    observations: [1, 1.5, 2, 2.2, 3, 4, 4.5, 5, 6, 7, 8, 9],
    x_axis: { label: "Wage", unit: "£000" }
  },
  "m1-panel-shared": {
    kind: "figure.panel",
    title: "Regional comparison",
    accessible_description:
      "Two-panel line figure comparing North and South index series on shared comparable scales.",
    scale_mode: "shared",
    panels: [
      {
        kind: "chart.line",
        title: "North",
        accessible_description: "North region index over three periods.",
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
        accessible_description: "South region index over three periods.",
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
  }
};

function scatterCompatHtml() {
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
  return expository.renderExpositionStructuredMaterial(material);
}

function assessmentConnectHtml() {
  return expository.renderScatterplotEvidence({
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
  });
}

function wrapDoc(title, body) {
  return (
    "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>" +
    title +
    "</title><style>body{font-family:system-ui,sans-serif;margin:1.5rem;max-width:760px;background:#f8fafc;color:#0f172a}h1{font-size:1.45rem}h2{font-size:1.15rem;margin-top:2rem;border-top:1px solid #cbd5e1;padding-top:1rem}ul.util-empirical-figure-legend{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:0.75rem}table{border-collapse:collapse;width:100%;margin:0.75rem 0;background:#fff}th,td{border:1px solid #cbd5e1;padding:0.35rem 0.5rem;text-align:left}caption{font-weight:600;text-align:left;margin-bottom:0.35rem}.util-empirical-panel-group{display:grid;gap:1rem}.gallery-note{color:#475569;font-size:0.95rem}</style></head><body>" +
    body +
    "</body></html>"
  );
}

function buildGallery() {
  ensureDir(outDir);
  const sections = [];
  Object.keys(SPECS).forEach(function (key) {
    const html = renderViaEmpirical(SPECS[key], key);
    fs.writeFileSync(path.join(outDir, key + ".html"), wrapDoc(key, html), "utf8");
    sections.push("<section id=\"" + key + "\"><h2>" + key + "</h2>" + html + "</section>");
  });
  const scatter = scatterCompatHtml();
  fs.writeFileSync(path.join(outDir, "m1-scatter-connect-compat.html"), wrapDoc("m1-scatter-connect-compat", scatter), "utf8");
  sections.push("<section id=\"m1-scatter-connect-compat\"><h2>m1-scatter-connect-compat</h2>" + scatter + "</section>");
  const assess = assessmentConnectHtml();
  fs.writeFileSync(path.join(outDir, "m1-assessment-connect-points.html"), wrapDoc("m1-assessment-connect-points", assess), "utf8");
  sections.push(
    "<section id=\"m1-assessment-connect-points\"><h2>m1-assessment-connect-points</h2>" + assess + "</section>"
  );

  const gallery =
    "<h1>Sprint 110 M1 empirical exemplars</h1><p class=\"gallery-note\">Rendered through the production empirical / scatter SVG path (<code>structured-empirical-figures</code> and <code>expository-structured-materials</code>).</p>" +
    sections.join("\n");
  const galleryPath = path.join(outDir, "m1-empirical-gallery.html");
  fs.writeFileSync(galleryPath, wrapDoc("S110 M1 empirical gallery", gallery), "utf8");
  return galleryPath;
}

function attachPracticeStudyFlow(page) {
  var activities = Array.isArray(page && page.activities) ? page.activities : [];
  page.learning_sequence = {
    ordered_activity_ids: activities.map(function (activity) {
      return activity.activity_id;
    }),
    timeline: activities.map(function (activity) {
      var materials = Array.isArray(activity.materials) ? activity.materials : [];
      return {
        activity_id: activity.activity_id,
        learner_study_flow: [
          {
            step: 1,
            action: "Inspect the evidence and respond.",
            material_ids: materials
              .map(function (material) {
                return material && material.material_id;
              })
              .filter(Boolean),
            disclosure: "available"
          }
        ]
      };
    })
  };
  return page;
}

function practicePageWithFigures() {
  return attachPracticeStudyFlow({
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "S110 M1 empirical publication specimen",
    metadata: { workflow_id: "wf-s110-m1-pub", page_id: "page-s110-m1-pub" },
    activities: [
      {
        activity_id: "A1",
        title: "Read the multi-series prices",
        activity_type: "practice_task",
        learner_task: "Compare the two market series.",
        expected_output: "A concise comparison.",
        materials: [
          {
            material_id: "A1-M1",
            material_type: "figure",
            activity_id: "A1",
            title: "Price paths",
            body_format: "markdown",
            body: "Compare Market A and Market B.",
            figure: SPECS["m1-line-multi-series"]
          },
          {
            material_id: "A1-M2",
            material_type: "figure",
            activity_id: "A1",
            title: "Expenditure shares",
            body_format: "markdown",
            body: "Grouped categorical comparison.",
            figure: SPECS["m1-bar-grouped"]
          }
        ]
      }
    ]
  });
}

function situatedPageWithFigure() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "situated_task",
    page_kind: "situated_task",
    title: "S110 M1 situated empirical specimen",
    metadata: { workflow_id: "wf-s110-m1-sit", page_id: "page-s110-m1-sit" },
    activities: [],
    sections: [
      {
        section_id: "S1",
        title: "Inspect the histogram",
        order: 1,
        exposition: "Use the wage distribution figure below.",
        evidence: {
          title: "Wage distribution",
          figure: SPECS["m1-histogram-frequency"]
        },
        materials: []
      }
    ]
  };
}

function assessmentPageWithEmpirical() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "assessment_pack",
    page_kind: "assessment",
    title: "S110 M1 assessment empirical specimen",
    metadata: { workflow_id: "wf-s110-m1-ap", page_id: "page-s110-m1-ap" },
    activities: [],
    assessment_evidence: {
      purpose: {
        role: "R1",
        visibility_claim: "Publication specimen.",
        stop_rationale: "Confirm catalogue adapter.",
        forward_intent: "Carry forward."
      },
      learner_context: { depends_on_prior_work: false },
      pack_forward_orientation: "Use the figure.",
      elicitations: [
        {
          elicitation_id: "E1",
          order: 1,
          evidence_ask: "Read the bar chart.",
          epistemic_class: "determinate",
          representation: {
            kind: "data_figure",
            figure_type: "chart.bar",
            dataset_id: "bars-1",
            title: "Policy groups",
            figure: SPECS["m1-bar-grouped"]
          },
          delivery: {
            kind: "auto_checkable_items",
            items: [
              {
                item_id: "q1",
                order: 1,
                form: "single_answer_mcq",
                prompt: {
                  stem: "Which group shows the higher Food share?",
                  options: [
                    { key: "a", text: "Urban" },
                    { key: "b", text: "Rural" }
                  ]
                },
                judgement: { correct_answer: "b", auto_checkable: true },
                feedback_note: "Compare the Food bars for Urban and Rural on the chart."
              }
            ]
          },
          formative_return: {
            materials: [{ material_id: "guide", body: "Use the chart values." }],
            forward_orientation: "Take the reading forward."
          }
        }
      ]
    }
  };
}

function publicationEvidence() {
  const pubDir = path.join(outDir, "publication");
  ensureDir(pubDir);
  const report = [];

  const practice = practicePageWithFigures();
  const practiceRendered = vnext.renderLearnerPageHtml(practice);
  if (practiceRendered.error) throw new Error("practice render: " + JSON.stringify(practiceRendered.error));
  if (!/data-figure-kind="chart\.line"/.test(practiceRendered.html)) {
    throw new Error("practice HTML missing chart.line");
  }
  if (!/data-figure-kind="chart\.bar"/.test(practiceRendered.html)) {
    throw new Error("practice HTML missing chart.bar");
  }
  const practicePkg = learnerPackage.buildLearnerPackage({
    html: practiceRendered.html,
    title: practice.title,
    pageSlug: "s110-m1-practice-empirical"
  });
  if (!practicePkg.ok) throw new Error("practice package failed");
  const practiceZip = learnerPackageZip.serializeLearnerPackageToZip(practicePkg.package);
  if (!practiceZip.ok) throw new Error("practice zip failed");
  fs.writeFileSync(path.join(pubDir, "standalone-practice-empirical.zip"), Buffer.from(practiceZip.bytes));
  fs.writeFileSync(path.join(pubDir, "standalone-practice-empirical.html"), practiceRendered.html, "utf8");
  report.push("standalone Practice: chart.line + chart.bar present; ZIP written");

  const situated = situatedPageWithFigure();
  const situatedRendered = vnext.renderLearnerPageHtml(situated);
  if (situatedRendered.error) throw new Error("situated render: " + JSON.stringify(situatedRendered.error));
  if (!/data-figure-kind="chart\.histogram"/.test(situatedRendered.html)) {
    throw new Error("situated HTML missing histogram");
  }
  const situatedPkg = learnerPackage.buildLearnerPackage({
    html: situatedRendered.html,
    title: situated.title,
    pageSlug: "s110-m1-situated-empirical"
  });
  if (!situatedPkg.ok) throw new Error("situated package failed");
  fs.writeFileSync(path.join(pubDir, "standalone-situated-empirical.html"), situatedRendered.html, "utf8");
  report.push("standalone Situated: chart.histogram present");

  const assessment = assessmentPageWithEmpirical();
  const assessmentRendered = vnext.renderLearnerPageHtml(assessment);
  if (assessmentRendered.error) throw new Error("assessment render: " + JSON.stringify(assessmentRendered.error));
  if (!/data-figure-kind="chart\.bar"/.test(assessmentRendered.html)) {
    throw new Error("assessment HTML missing chart.bar via OD-06 adapter");
  }
  const assessmentPkg = learnerPackage.buildLearnerPackage({
    html: assessmentRendered.html,
    title: assessment.title,
    pageSlug: "s110-m1-assessment-empirical"
  });
  if (!assessmentPkg.ok) throw new Error("assessment package failed");
  fs.writeFileSync(path.join(pubDir, "standalone-assessment-empirical.html"), assessmentRendered.html, "utf8");
  report.push("standalone Assessment: chart.bar via data_figure adapter");

  const journey = ljDesign.buildLearningJourneyDesignPageFixture({
    title: "S110 M1 unified publication specimen",
    introExposition: "Empirical catalogue publication check.",
    experienceTitle: "Practice stop",
    experienceExposition: "Inspect the figures.",
    sections: [
      {
        section_id: "journey_intro",
        title: "About this journey",
        order: 1,
        exposition: "Empirical catalogue publication check."
      },
      {
        section_id: "exp_1",
        title: "Practice stop",
        order: 2,
        exposition: "Inspect the figures."
      }
    ],
    commissions: [
      {
        commission_id: "c1",
        section_id: "exp_1",
        order: 1,
        title: "Practice stop",
        product_id: "practice",
        status: "supported",
        specification_text: "Practice empirical catalogue specimen"
      }
    ]
  });
  const journeyPage = journey && journey.page ? journey.page : journey;

  const unified = ljPackage.assembleLearningJourneyUnifiedShellPackage({
    page: journeyPage,
    constituents: [
      {
        commissionId: "c1",
        title: practice.title,
        sourcePage: practice,
        learnerPackage: practicePkg.package
      }
    ],
    fflate: fflate
  });
  if (!unified.ok) {
    throw new Error(
      "unified shell failed: " +
        ((unified.error && unified.error.message) || unified.code || JSON.stringify(unified))
    );
  }
  fs.writeFileSync(path.join(pubDir, "unified-lj-empirical.zip"), Buffer.from(unified.bytes));
  const files = fflate.unzipSync(unified.bytes);
  const shellHtml = Buffer.from(files["index.html"]).toString("utf8");
  if (!/data-lj-shell="unified"/.test(shellHtml)) throw new Error("unified shell marker missing");
  if (!/data-figure-kind="chart\.line"/.test(shellHtml) && !/chart\.line/.test(shellHtml)) {
    // Fragment may be embedded; also check runtime bundle presence and packaged fragment markers.
    if (!files["runtime/learner-renderer-vnext-browser.js"]) {
      throw new Error("unified package missing browser runtime");
    }
  }
  fs.writeFileSync(path.join(pubDir, "unified-lj-empirical-index.html"), shellHtml, "utf8");
  const hasLine =
    /data-figure-kind="chart\.line"/.test(shellHtml) ||
    Object.keys(files).some(function (name) {
      if (!/\.html$/i.test(name) || name === "index.html") return false;
      return /data-figure-kind="chart\.line"/.test(Buffer.from(files[name]).toString("utf8"));
    });
  // Unified shell typically inlines constituent HTML into index.html
  const inlineHasFigures =
    /data-figure-kind="chart\.line"/.test(shellHtml) || /data-figure-kind="chart\.bar"/.test(shellHtml);
  if (!inlineHasFigures && !hasLine) {
    // Check extracted fragment fields inside shell
    if (!/Price paths|Market A|util-empirical/.test(shellHtml)) {
      throw new Error("unified shell HTML does not contain empirical figure markup");
    }
  }
  report.push("unified LJ shell ZIP: assembled with Practice empirical constituent");

  // Expository path check (section material)
  const expositoryPage = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "expository",
    page_kind: "expository",
    title: "S110 M1 expository empirical specimen",
    metadata: { workflow_id: "wf-s110-m1-xm", page_id: "page-s110-m1-xm" },
    activities: [],
    sections: [
      {
        section_id: "S1",
        title: "Panel composition",
        order: 1,
        exposition: "Compare the regions.",
        materials: [
          {
            material_id: "XM1",
            kind: "figure",
            title: "Regional comparison",
            body: { figure: SPECS["m1-panel-shared"] }
          }
        ]
      }
    ]
  };
  const xmRendered = vnext.renderLearnerPageHtml(expositoryPage);
  if (xmRendered.error) throw new Error("expository render: " + JSON.stringify(xmRendered.error));
  if (!/data-figure-kind="figure\.panel"/.test(xmRendered.html)) {
    throw new Error("expository HTML missing figure.panel");
  }
  fs.writeFileSync(path.join(pubDir, "standalone-expository-empirical.html"), xmRendered.html, "utf8");
  report.push("standalone Expository: figure.panel present");

  const hydrated = hydration.hydrateAssessmentEvidence(assessment);
  if (!hydrated || hydrated.ok === false) {
    throw new Error(
      "assessment hydration failed: " + JSON.stringify(hydrated && hydrated.errors)
    );
  }
  const units = (hydrated.pack && hydrated.pack.units) || hydrated.units || [];
  const firstRep = units[0] && units[0].representation;
  if (!firstRep || firstRep.kind !== "empirical_figure") {
    throw new Error(
      "expected empirical_figure hydration kind, got " + JSON.stringify(firstRep && firstRep.kind)
    );
  }
  void renderAssessment;
  report.push("Assessment hydration: empirical_figure adapter ok");

  fs.writeFileSync(path.join(pubDir, "PUBLICATION-EVIDENCE.txt"), report.join("\n") + "\n", "utf8");
  return { pubDir: pubDir, report: report };
}

function main() {
  const galleryPath = buildGallery();
  const pub = publicationEvidence();
  console.log(JSON.stringify({ gallery: galleryPath, publication: pub.pubDir, report: pub.report }, null, 2));
}

main();
