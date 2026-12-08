"use strict";

const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const evidence = require("../lib/situated-task-evidence.js");
const assemble = require("../lib/situated-task-assemble.js");
const designPage = require("../lib/situated-task-design-page.js");
const prompts = require("../lib/situated-task-sibling-prompts.js");
const planner = require("../lib/prism-visual-jobs-planner.js");
const visualJobs = require("../lib/utilities-visual-jobs-workspace.js");
const materials = require("../lib/learner-renderer-vnext/expository-structured-materials.js");
const renderLearnerPage = require("../lib/learner-renderer-vnext/render-learner-page.js");
const assessment = require("../lib/assessment-pack-canonical.js");

function situationCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "situation",
    purpose: {
      learning_intent: "Judge a claim from exact observations.",
      activity_rationale: "The learner interprets the evidence."
    },
    learner_context: "Students who can read a scatterplot.",
    authentic_opportunity: "A briefing that supplies locked observations.",
    constraints: "The observations stay authoritative.",
    product_fit: "situated_task",
    handoff: {
      kind: "prior_learner_work",
      earlier_work: "An earlier judgement.",
      how_used: "Compare the new evidence with that judgement."
    }
  };
}

function activityCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "activity",
    activity: {
      undertaking: "Use the supplied observations to judge the claim. The judgement stays yours.",
      context: "The observations are given. Calculation of the coefficient is not the task.",
      learner_agency: "What the pattern means remains the learner's conclusion."
    },
    scope: "The supplied observations. Stop once the judgement is recorded."
  };
}

function supportCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "support",
    boundaries: "Use the supplied observations. Do not replace them.",
    intentionally_absent: ["attention", "adaptation", "social_configuration", "stopping"]
  };
}

function learningReturnCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "learning_return",
    record: {
      retain: "The judgement and the reason for it.",
      entries: [
        {
          entry_id: "judgement",
          order: 1,
          label: "Your judgement",
          prompt: "State what you make of the claim."
        }
      ]
    },
    reconnection: {
      destination: "The later discussion of the same claim.",
      use: "That later work uses this judgement."
    }
  };
}

function exactEvidence(overrides) {
  const base = {
    title: "Fixture observations",
    accessible_description:
      "Scatterplot of five labelled observations. The horizontal axis is coverage in percent. The vertical axis is growth in percent.",
    show_point_labels: true,
    observation_label: "Place",
    source_note: "Fictional observations for this fixture.",
    x_axis: { label: "Coverage", unit: "%" },
    y_axis: { label: "Growth", unit: "%" },
    observations: [
      { label: "North", x: 1, y: 2 },
      { label: "East", x: 2, y: 3 },
      { label: "South", x: 3, y: 5 },
      { label: "West", x: 4, y: 4 },
      { label: "Central", x: 5, y: 6 }
    ]
  };
  return Object.assign(base, overrides || {});
}

function designPageCapture(sectionEvidence) {
  const task = {
    section_id: "briefing",
    title: "The briefing",
    order: 1,
    exposition: "The claim is in front of you. The judgement of what the observations show stays yours."
  };
  if (sectionEvidence) task.evidence = sectionEvidence;
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Fixture exact-data task",
    sections: [
      task,
      {
        section_id: "return",
        title: "What to keep",
        order: 2,
        exposition: "Keep the judgement. Later work uses that record."
      }
    ],
    editorial_opening_image: {
      decision: "generate",
      subject: "A small-business briefing table in a quiet office.",
      context: "Atmosphere only. No chart, no numbers, and no conclusion.",
      caption_intent: "Opening image of the setting.",
      alt_text: "",
      detailed_description: "An illustration of an office briefing. It does not show data or a conclusion."
    },
    record_placement: [{ entry_id: "judgement", after_section_id: "return" }],
    assembly_state: {
      current_stage: "design_page",
      enriched_by: ["design_page"],
      calls_model: true
    }
  };
}

function partials(sectionEvidence) {
  return {
    situation: situationCapture(),
    activity: activityCapture(),
    support: supportCapture(),
    learning_return: learningReturnCapture(),
    design_page: designPageCapture(sectionEvidence)
  };
}

function renderAssembled(page) {
  const rendered = renderLearnerPage.renderLearnerPageHtml(page);
  assert.equal(rendered.error, null, rendered.error || "");
  assert.equal(rendered.html, renderLearnerPage.renderLearnerPageHtml(page).html);
  return rendered.html;
}

test("the evidence figure plots observations and does not calculate a statistic", () => {
  assert.equal(evidence.pearsonCorrelation, undefined);
  const derived = evidence.deriveScatterplotMaterialBody(exactEvidence());
  assert.equal(derived.numerical_summary, undefined);
  assert.deepEqual(derived.table.rows[0], ["North", 1, 2]);
  assert.deepEqual(
    derived.scatterplot.observations.map((item) => [item.x, item.y]),
    derived.table.rows.map((row) => [row[1], row[2]])
  );

  const flat = exactEvidence();
  flat.observations = [
    { label: "North", x: 1, y: 5 },
    { label: "East", x: 2, y: 5 },
    { label: "South", x: 3, y: 5 }
  ];
  const assembled = assemble.assembleSituatedTaskPageFromPartials(partials(flat));
  assert.equal(assembled.ok, true, JSON.stringify(assembled.errors));
  const html = renderAssembled(assembled.page);
  assert.match(html, /data-scatterplot-figure="true"/);
  assert.match(html, /<th scope="row">North<\/th>/);
  assert.match(html, /<td>5<\/td>/);
  assert.doesNotMatch(html, /util-numerical-summary/);
  assert.doesNotMatch(html, /Pearson/);
  assert.doesNotMatch(html, /NaN/);
});

test("ordinary Situated Tasks without evidence assemble and render unchanged", () => {
  const assembled = assemble.assembleSituatedTaskPageFromPartials(partials());
  assert.equal(assembled.ok, true, JSON.stringify(assembled.errors));
  assert.deepEqual(Object.keys(assembled.page.sections[0]).sort(), [
    "exposition",
    "order",
    "section_id",
    "title"
  ]);
  assert.equal(assembled.page.sections[0].evidence, undefined);
  assert.deepEqual(assembled.page.situated_learning.record.entries[0].placement, {
    after_section_id: "return"
  });
  const html = renderAssembled(assembled.page);
  assert.doesNotMatch(html, /data-scatterplot-figure/);
  assert.doesNotMatch(html, /Pearson's r/);
});

test("evidence observations survive assembly and publication, and the table is derived from them", () => {
  const source = exactEvidence();
  const assembled = assemble.assembleSituatedTaskPageFromPartials(partials(source));
  assert.equal(assembled.ok, true, JSON.stringify(assembled.errors));
  const stored = assembled.page.sections[0].evidence;
  assert.deepEqual(stored.observations, source.observations);
  assert.equal(stored.table, undefined);
  assert.equal(stored.numerical_summary, undefined);
  assert.equal(stored.x_axis.unit, "%");
  assert.equal(assembled.page.sections[1].evidence, undefined);
  assert.deepEqual(assembled.page.situated_learning.record.entries[0].placement, {
    after_section_id: "return"
  });

  const published = designPage.validateSituatedTaskDesignPage(assembled.page);
  assert.equal(published.ok, true, JSON.stringify(published.errors));

  const html = renderAssembled(assembled.page);
  const figureAt = html.indexOf('data-scatterplot-figure="true"');
  const returnAt = html.indexOf("What to keep");
  const recordAt = html.indexOf('data-region="situated-record-embedded"');
  assert.ok(figureAt > html.indexOf("The judgement of what the observations show stays yours."));
  assert.ok(figureAt < returnAt);
  assert.ok(returnAt < recordAt);
  assert.equal((html.match(/class="util-scatterplot-point"/g) || []).length, 5);
  assert.match(html, /Coverage \(%\)/);
  assert.match(html, /Growth \(%\)/);
  assert.match(html, /Scatterplot of five labelled observations/);
  assert.match(html, /<th scope="row">North<\/th>/);
  assert.match(html, /<td>1<\/td>/);
  assert.match(html, /<td>2<\/td>/);
  assert.doesNotMatch(html, /util-numerical-summary/);
  assert.doesNotMatch(html, /Pearson/);
  assert.match(html, /Fictional observations for this fixture/);
  assert.match(html, /class="util-scatterplot-point-label"/);
  const svg = html.match(/<svg[^>]*class="util-scatterplot-svg"[\s\S]*?<\/svg>/);
  assert.ok(svg);
  assert.doesNotMatch(svg[0], /regression/i);
  assert.doesNotMatch(svg[0], /<path/);
  assert.equal(html, renderAssembled(assembled.page));
});

test("an authored table or coefficient is rejected, and validation does not check the source corpus", () => {
  const withTable = exactEvidence();
  withTable.table = {
    columns: ["Place", "Coverage", "Growth"],
    rows: [["North", 9, 9]]
  };
  const tableGate = evidence.validateSituatedTaskEvidence(withTable, "evidence");
  assert.equal(tableGate.ok, false);
  assert.ok(tableGate.errors.some((err) => err.indexOf("disallowed_field:table") !== -1));

  const withSummary = exactEvidence();
  withSummary.numerical_summary = { display: "Pearson's r = 0.10" };
  const summaryGate = assemble.validateDesignPagePartial(designPageCapture(withSummary));
  assert.equal(summaryGate.ok, false);
  assert.ok(
    summaryGate.errors.some((err) => err.indexOf("disallowed_field:numerical_summary") !== -1),
    JSON.stringify(summaryGate.errors)
  );

  const divergent = exactEvidence();
  divergent.observations = divergent.observations.map((item) => Object.assign({}, item, { x: item.x + 100 }));
  const divergentPage = assemble.assembleSituatedTaskPageFromPartials(partials(divergent));
  assert.equal(divergentPage.ok, true, JSON.stringify(divergentPage.errors));
  assert.equal(divergentPage.page.sections[0].evidence.observations[0].x, 101);
});

test("a generate affordance on the evidence section is rejected and does not become an image job", () => {
  const design = designPageCapture(exactEvidence());
  design.visual_affordance_schema_version = "38.4";
  design.activities_visual_review = [];
  design.visual_affordances = [
    {
      affordance_id: "va-briefing-chart",
      scope: "section",
      section_id: "briefing",
      visual_decision: "generate"
    }
  ];
  const rejected = assemble.validateDesignPagePartial(design);
  assert.equal(rejected.ok, false);
  assert.ok(
    rejected.errors.some((err) => /briefing has deterministic evidence/.test(err)),
    JSON.stringify(rejected.errors)
  );

  const fixture = designPage.buildSituatedTaskDesignPageFixture({ withActionSupportVisual: true });
  assert.equal(fixture.ok, true, JSON.stringify(fixture.errors));
  const page = fixture.page;
  page.sections[2].evidence = exactEvidence();
  const evidenceRow = JSON.parse(JSON.stringify(page.visual_affordances[0]));
  evidenceRow.affordance_id = "va-return-evidence-redraw";
  evidenceRow.section_id = "return";
  evidenceRow.evidence_anchors = ["return.exposition"];
  page.visual_affordances.push(evidenceRow);

  const published = designPage.validateSituatedTaskDesignPage(page);
  assert.equal(published.ok, false);
  assert.ok(
    published.errors.some((err) => /return has deterministic evidence/.test(err)),
    JSON.stringify(published.errors)
  );

  const planned = planner.planPrismVisualJobs(page);
  assert.equal(planned.valid, true, JSON.stringify(planned.errors));
  assert.ok(planned.jobs.some((job) => job.section_id === "task" && job.affordance_id === "va-task-observation-aid-01"));
  assert.equal(planned.jobs.some((job) => job.section_id === "return"), false);
  assert.ok(
    planned.diagnostics.skipped.some((row) => row.skip_reason === "native_deterministic_evidence")
  );

  const assessed = visualJobs.assessRequiredGraphicsJobsFromPage(page, {});
  const briefs = assessed.briefs || [];
  assert.ok(briefs.some((brief) => brief && brief.editorial_opening === true), JSON.stringify(briefs));
  assert.ok(
    briefs.some((brief) => brief && brief.affordance_id === "va-task-observation-aid-01"),
    JSON.stringify(briefs)
  );
  assert.equal(
    briefs.some((brief) => brief && brief.affordance_id === "va-return-evidence-redraw"),
    false
  );
});

test("the progressive Design Page prompt requires exact source values and does not treat validation as source fidelity", () => {
  const design = prompts.resolveTemplate("design_page", { progressive: true });
  assert.match(design, /optional evidence object/);
  assert.match(design, /Copy the locked source values exactly/);
  assert.match(design, /does not prove fidelity to the source/);
  assert.match(design, /does not calculate or display a statistic/);
  assert.doesNotMatch(design, /Pearson/);
  assert.match(design, /Do not add a generate visual affordance on a section that has evidence/);
  ["situation", "activity", "support", "learning_return"].forEach((stage) => {
    assert.doesNotMatch(prompts.resolveTemplate(stage, { progressive: true }), /optional evidence object/);
  });
  assert.doesNotMatch(prompts.resolveTemplate("design_page"), /optional evidence object/);
});

test("Expository and Assessment Pack scatterplot contracts still use their authored figures", () => {
  const structured = materials.buildExpositionStructuredMaterial(
    {
      material_id: "xm-authored",
      kind: "scatterplot",
      body: {
        scatterplot: {
          title: "Authored plot",
          x_axis: { label: "Hours", unit: "h" },
          y_axis: { label: "Score", unit: "points" },
          observations: [
            { label: "A", x: 1, y: 2 },
            { label: "B", x: 2, y: 4 }
          ]
        },
        table: {
          columns: ["Name", "Hours (h)", "Score (points)"],
          rows: [
            ["A", 1, 99],
            ["B", 2, 4]
          ]
        },
        numerical_summary: { display: "Authored r = 0.50" }
      }
    },
    "s1",
    0
  );
  const html = materials.renderExpositionStructuredMaterial(structured);
  assert.match(html, /Authored r = 0\.50/);
  assert.match(html, />99</);
  assert.doesNotMatch(html, /Pearson's r = 1\.00/);

  const lines = assessment.buildScatterplotRepresentationAuthoringContractLines().join("\n");
  assert.match(lines, /authoritative_data/);
  assert.match(lines, /accessible_equivalent/);
  assert.doesNotMatch(lines, /situated-task-evidence/);
});

test("the browser bundle used by standalone, Open, and ZIP contains the situated evidence derivation", () => {
  const bundle = fs.readFileSync(
    path.join(__dirname, "..", "lib", "learner-renderer-vnext-browser.js"),
    "utf8"
  );
  assert.match(bundle, /sectionId \+ "-evidence"/);
  const packageSource = fs.readFileSync(
    path.join(__dirname, "..", "lib", "learning-journey-learner-package.js"),
    "utf8"
  );
  assert.doesNotMatch(packageSource, /function renderScatterplotEvidence/);
});
