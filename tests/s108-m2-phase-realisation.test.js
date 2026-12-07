/**
 * Sprint 108 M2 — deterministic phase preservation and projection.
 * Prompt checks here compare instruction text. They do not evaluate whether
 * a later generation makes a sound educational judgement.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const test = require("node:test");
const assert = require("node:assert/strict");

const ljAssemble = require("../lib/learning-journey-assemble.js");
const ljDesignPage = require("../lib/learning-journey-design-page.js");
const ljPrompts = require("../lib/learning-journey-sibling-prompts.js");

function makeSamplePartials() {
  const source = fs.readFileSync(path.join(__dirname, "s105-m1-lj-assembly.test.js"), "utf8");
  const start = source.indexOf("function makeComponentLoBlock");
  const end = source.indexOf("\ntest(\"S105 M1:");
  const chunk = source.slice(start, end) + "\nthis.makeSamplePartials = makeSamplePartials;";
  const sandbox = { makeSamplePartials: null };
  vm.runInNewContext(chunk, sandbox);
  return sandbox.makeSamplePartials();
}

function assemble(partials) {
  const minutes = partials.learning_requirements.journey_allocated_minutes;
  return ljAssemble.assembleLearningJourneyPageFromPartials(partials, {
    parentAuthoritativeMinutes: minutes
  });
}

function commissionSnapshot(partials) {
  return partials.learning_commissions.commissions.map((row) => ({
    commission_id: row.commission_id,
    order: row.order,
    section_id: row.section_id,
    allocated_minutes: row.allocated_minutes,
    dependencies: row.dependencies,
    artefact_references: row.artefact_references ? row.artefact_references.slice() : undefined,
    element_ids: row.element_ids.slice()
  }));
}

function assertCommissionsUnchanged(before, page) {
  page.commissions.forEach((row, index) => {
    const source = before[index];
    assert.equal(row.commission_id, source.commission_id);
    assert.equal(row.order, source.order);
    assert.equal(row.section_id, source.section_id);
    assert.equal(row.allocated_minutes, source.allocated_minutes);
    assert.equal(row.dependencies, source.dependencies);
    assert.equal("element_ids" in row, false);
    if (source.artefact_references) {
      assert.deepEqual(row.artefact_references, source.artefact_references);
    }
  });
}

function assertRunPartition(page) {
  const realisation = page.learning_journey.phase_realisation;
  const flat = [];
  let sum = 0;
  realisation.runs.forEach((run) => {
    sum += run.commissioned_minutes;
    run.commission_ids.forEach((id) => flat.push(id));
  });
  assert.deepEqual(
    flat,
    realisation.components.map((row) => row.commission_id)
  );
  assert.equal(
    sum,
    realisation.components.reduce((acc, row) => acc + row.allocated_minutes, 0)
  );
  assert.equal(sum, page.learning_journey.allocated_minutes);
}

test("S108 M2: assembly preserves phases and groups adjacent commissions without changing commission identity", () => {
  const partials = makeSamplePartials();
  partials.learning_commissions.commissions[1].artefact_references = ["c1.E1"];
  const before = commissionSnapshot(partials);
  const res = assemble(partials);
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  const realisation = res.page.learning_journey.phase_realisation;

  assert.equal(realisation.schema_version, "1.0.0");
  assert.equal(realisation.presentation, "grouped");
  assert.deepEqual(
    realisation.phases.map((phase) => phase.phase_id),
    ["P1", "P2"]
  );
  assert.equal(realisation.phases[0].title, "Establish the correlation-causation distinction");
  assert.equal(
    realisation.phases[0].purpose,
    "Clarify why co-movement alone cannot establish a causal link."
  );
  assert.equal(realisation.phases[0].indicative_minutes, 20);
  assert.equal(
    realisation.phases[0].scaffolding_and_evidence,
    "Structured explanation with worked contrast; brief comprehension check."
  );
  assert.deepEqual(realisation.phases[0].dependencies, ["Builds on basic chart literacy."]);
  assert.deepEqual(realisation.phases[1].dependencies, ["P1"]);
  assert.equal(realisation.phases[0].constituent_id, "");
  assert.equal(realisation.phases[1].indicative_minutes, 40);

  assert.deepEqual(realisation.runs, [
    {
      run_id: "run-1",
      phase_ids: ["P1"],
      commission_ids: ["c1"],
      commissioned_minutes: 20,
      introduced_phase_ids: ["P1"],
      resumed: false
    },
    {
      run_id: "run-2",
      phase_ids: ["P2"],
      commission_ids: ["c2", "c3"],
      commissioned_minutes: 40,
      introduced_phase_ids: ["P2"],
      resumed: false
    }
  ]);
  assert.deepEqual(realisation.components[0], {
    commission_id: "c1",
    order: 1,
    element_ids: ["E1"],
    phase_ids: ["P1"],
    allocated_minutes: 20,
    cross_phase: false
  });
  assertCommissionsUnchanged(before, res.page);
  assertRunPartition(res.page);
  assert.equal(res.page.assembly_state.calls_model, true);
});

test("S108 M2: consecutive cross-phase commissions share one run, and a later exclusive phase is resumed", () => {
  const partials = makeSamplePartials();
  partials.learning_progression.developmental_phases[0].indicative_minutes = 30;
  partials.learning_progression.developmental_phases[1].indicative_minutes = 30;
  partials.learning_elements.elements[0].indicative_minutes = 15;
  partials.learning_elements.elements[1].indicative_minutes = 15;
  partials.learning_elements.elements[1].phase_id = "P2";
  partials.learning_elements.elements.push({
    element_id: "E4",
    phase_id: "P1",
    title: "Further grounding",
    educational_job: "Revisit the distinction on a second case.",
    knowledge_focus: ["correlation"],
    indicative_minutes: 15,
    scaffolding_and_feedback: "Light reminder of the earlier contrast.",
    dependencies: ["E1"],
    journal_producer_candidate: false
  });
  partials.learning_elements.elements[2].indicative_minutes = 15;
  partials.learning_elements.elements[2].phase_id = "P2";

  const c1 = partials.learning_commissions.commissions[0];
  const c2 = partials.learning_commissions.commissions[1];
  const c3 = partials.learning_commissions.commissions[2];
  c1.element_ids = ["E2", "E1"];
  c2.element_ids = ["E4", "E3"];
  c3.element_ids = ["E3"];
  const before = commissionSnapshot(partials);

  const res = assemble(partials);
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  const realisation = res.page.learning_journey.phase_realisation;

  assert.deepEqual(realisation.components[0].element_ids, ["E2", "E1"]);
  assert.deepEqual(realisation.components[0].phase_ids, ["P1", "P2"]);
  assert.equal(realisation.components[0].cross_phase, true);
  assert.deepEqual(realisation.runs.map((run) => run.commission_ids), [["c1", "c2"], ["c3"]]);
  assert.equal(realisation.runs[0].commissioned_minutes, 40);
  assert.deepEqual(realisation.runs[0].introduced_phase_ids, ["P1", "P2"]);
  assert.equal(realisation.runs[0].resumed, false);
  assert.deepEqual(realisation.runs[1].introduced_phase_ids, []);
  assert.equal(realisation.runs[1].resumed, true);
  assert.deepEqual(realisation.runs[1].phase_ids, ["P2"]);
  assert.equal(realisation.phases[0].indicative_minutes, 30);
  assert.equal(realisation.phases[1].indicative_minutes, 30);
  assert.equal(realisation.runs[0].commissioned_minutes, 40);
  assertCommissionsUnchanged(before, res.page);
  assertRunPartition(res.page);
});

test("S108 M2: non-contiguous phase membership keeps commission order and marks the later run resumed", () => {
  const partials = makeSamplePartials();
  partials.learning_progression.developmental_phases[0].indicative_minutes = 40;
  partials.learning_progression.developmental_phases[1].indicative_minutes = 20;
  partials.learning_elements.elements[0].indicative_minutes = 20;
  partials.learning_elements.elements[0].phase_id = "P1";
  partials.learning_elements.elements[1].indicative_minutes = 20;
  partials.learning_elements.elements[1].phase_id = "P2";
  partials.learning_elements.elements[2].indicative_minutes = 20;
  partials.learning_elements.elements[2].phase_id = "P1";
  partials.learning_commissions.commissions[0].element_ids = ["E1"];
  partials.learning_commissions.commissions[1].element_ids = ["E2"];
  partials.learning_commissions.commissions[2].element_ids = ["E3"];

  const res = assemble(partials);
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  const runs = res.page.learning_journey.phase_realisation.runs;
  assert.deepEqual(
    runs.map((run) => ({
      phase_ids: run.phase_ids,
      commission_ids: run.commission_ids,
      resumed: run.resumed,
      introduced_phase_ids: run.introduced_phase_ids
    })),
    [
      {
        phase_ids: ["P1"],
        commission_ids: ["c1"],
        resumed: false,
        introduced_phase_ids: ["P1"]
      },
      {
        phase_ids: ["P2"],
        commission_ids: ["c2"],
        resumed: false,
        introduced_phase_ids: ["P2"]
      },
      {
        phase_ids: ["P1"],
        commission_ids: ["c3"],
        resumed: true,
        introduced_phase_ids: []
      }
    ]
  );
  assert.deepEqual(
    Array.from(res.page.commissions, (row) => row.commission_id),
    ["c1", "c2", "c3"]
  );
});

test("S108 M2: a single phase is preserved and marked flat, and an empty phase list stays invalid", () => {
  const partials = makeSamplePartials();
  partials.learning_progression.developmental_phases = [
    partials.learning_progression.developmental_phases[0]
  ];
  partials.learning_progression.developmental_phases[0].indicative_minutes = 60;
  partials.learning_elements.elements.forEach((element) => {
    element.phase_id = "P1";
  });

  const res = assemble(partials);
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  const realisation = res.page.learning_journey.phase_realisation;
  assert.equal(realisation.presentation, "flat");
  assert.equal(realisation.phases.length, 1);
  assert.equal(realisation.phases[0].indicative_minutes, 60);
  assert.equal(realisation.runs.length, 1);
  assert.deepEqual(realisation.runs[0].commission_ids, ["c1", "c2", "c3"]);
  assert.equal(realisation.runs[0].resumed, false);
  assert.deepEqual(realisation.runs[0].introduced_phase_ids, ["P1"]);

  const empty = makeSamplePartials();
  empty.learning_progression.developmental_phases = [];
  const rejected = ljAssemble.validateLearningJourneyProgressionPartial(empty.learning_progression, {
    requirements: empty.learning_requirements
  });
  assert.equal(rejected.ok, false);
  assert.ok(
    rejected.errors.some((error) =>
      error.includes("developmental_phases must be a non-empty array")
    )
  );
});

test("S108 M2: constituent_id is copied onto the phase and is not a navigation field", () => {
  const partials = makeSamplePartials();
  partials.learning_progression.journey_structure = {
    mode: "constituent",
    rationale: "Two distinct developmental arcs warrant constituent structure.",
    constituent_journeys: [
      {
        constituent_id: "CJ1",
        title: "Foundations",
        purpose: "Establish the core distinction.",
        indicative_minutes: 20
      },
      {
        constituent_id: "CJ2",
        title: "Application and Evaluation",
        purpose: "Apply and independently evaluate.",
        indicative_minutes: 40
      }
    ]
  };
  partials.learning_progression.developmental_phases[0].constituent_id = "CJ1";
  partials.learning_progression.developmental_phases[1].constituent_id = "CJ2";

  const res = assemble(partials);
  assert.equal(res.ok, true, JSON.stringify(res.errors));
  const phases = res.page.learning_journey.phase_realisation.phases;
  assert.equal(phases[0].constituent_id, "CJ1");
  assert.equal(phases[1].constituent_id, "CJ2");
  assert.equal(phases[0].title, "Establish the correlation-causation distinction");
  assert.equal("journey_structure" in res.page, false);
  assert.equal("constituent_id" in res.page.commissions[0], false);
});

test("S108 M2: Stage 5 cannot emit phase_realisation, and a page without it still validates", () => {
  const owned = makeSamplePartials();
  owned.design_page.learning_journey.phase_realisation = {
    schema_version: "1.0.0",
    presentation: "grouped"
  };
  const rejected = assemble(owned);
  assert.equal(rejected.ok, false);
  assert.ok(
    rejected.errors.some((error) => error.includes("phase_realisation")),
    JSON.stringify(rejected.errors)
  );

  const partial = ljAssemble.validateLearningJourneyDesignPagePartial(owned.design_page, {
    commissionsStage: owned.learning_commissions
  });
  assert.equal(partial.ok, false);
  assert.ok(partial.errors.some((error) => error.includes("disallowed_field:phase_realisation")));

  const accepted = assemble(makeSamplePartials());
  assert.equal(accepted.ok, true, JSON.stringify(accepted.errors));
  const withProjection = ljDesignPage.validateLearningJourneyDesignPage(accepted.page, {
    parentAuthoritativeMinutes: 60,
    requireStructuredDurations: true
  });
  assert.equal(withProjection.ok, true, JSON.stringify(withProjection.errors));

  const legacy = JSON.parse(JSON.stringify(accepted.page));
  delete legacy.learning_journey.phase_realisation;
  const withoutProjection = ljDesignPage.validateLearningJourneyDesignPage(legacy, {
    parentAuthoritativeMinutes: 60,
    requireStructuredDurations: true
  });
  assert.equal(withoutProjection.ok, true, JSON.stringify(withoutProjection.errors));
});

test("S108 M2: Stage 2 prompt asks for a subdivision judgement and does not prescribe a phase pattern", () => {
  const prompt = ljPrompts.resolveTemplate("learning_progression", { progressive: true });
  assert.match(prompt, /whether subdivision into meaningful phases is educationally appropriate/);
  assert.match(prompt, /exactly one phase/);
  assert.match(prompt, /non-empty array/);
  assert.match(prompt, /no required count, no required names, no teaching-week pattern/);
  assert.match(prompt, /journey_allocated_minutes/);
  assert.doesNotMatch(prompt, /orientation\/grounding/);
  assert.doesNotMatch(prompt, /transfer\/evidence/);
  assert.doesNotMatch(prompt, /consolidation as warranted/);
});
