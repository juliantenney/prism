/**
 * Sprint 109 M2 — study-flow validation and deterministic Practice sequence.
 * The publication gate stays closed. Interactive still authors its sequence.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const study = require("../lib/practice-study-flow.js");
const assemble = require("../lib/page-vnext-assemble.js");
const family = require("../lib/first-class-workflow-family.js");
const dlaEnrich = require("../lib/page-dla-enrich.js");
const { loadPrismAppJsTestApi, DEFAULT_LIBS } = require("./prism-vm-lib-bootstrap.js");

function boot() {
  return loadPrismAppJsTestApi({ libs: DEFAULT_LIBS.slice() });
}

function mat(id, extra) {
  return Object.assign({ material_id: id, material_type: "text", purpose: id }, extra || {});
}

function step(n, action, ids, disclosure) {
  return { step: n, action: action, material_ids: ids, disclosure: disclosure };
}

function activity(id, flow, materials, extra) {
  return Object.assign({
    activity_id: id,
    learner_study_flow: flow,
    materials: materials,
    required_materials: materials
  }, extra || {});
}

function page(activities, extra) {
  return Object.assign({
    artifact_type: "page",
    schema_version: "2.0.0",
    activities: activities
  }, extra || {});
}

function disclosures(result, activityId) {
  const timeline = result.partial.learning_sequence.timeline;
  const entry = timeline.filter(function (row) { return row.activity_id === activityId; })[0];
  return entry.learner_study_flow.map(function (row) { return row.disclosure; });
}

function shell(activities, synthesis) {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Practice",
    audience: "Learners",
    page_profile: { profile_type: "learner" },
    product_id: "practice",
    page_kind: "practice",
    assembly_state: { current_stage: "episode_plan", enriched_by: ["episode_plan"] },
    page_synthesis: synthesis || { overview: "Keep while the gate is closed.", knowledge_summary: "Keep this too." },
    activities: activities
  };
}

test("worked-example-led practice stays example then attempt", () => {
  const source = activity("A-ex", [
    step(2, "Compare this household.", ["M-try"], "initial_attempt"),
    step(1, "Follow the worked comparison.", ["M-ex"], "available")
  ], [
    mat("M-ex", { purpose: "worked example on another household" }),
    mat("M-try", { response_fulfilment: { response_kind: "short_text" } })
  ]);
  const originalOrder = source.learner_study_flow.map(function (row) { return row.step; });
  const built = study.buildPracticeLearningSequencePartial(page([source]));
  assert.equal(built.ok, true);
  assert.deepEqual(disclosures(built, "A-ex"), ["available", "initial_attempt"]);
  assert.deepEqual(originalOrder, [2, 1]);
  assert.equal(built.partial.learning_sequence.sequence_title, undefined);
});

test("independent attempt is followed by explanation", () => {
  const built = study.buildPracticeLearningSequencePartial(page([
    activity("A-try", [
      step(1, "Make the comparison.", ["M-try"], "initial_attempt"),
      step(2, "Read the explanation.", ["M-exp"], "post_attempt")
    ], [
      mat("M-try", { response_fulfilment: { response_kind: "short_text" } }),
      mat("M-exp", { purpose: "explanation of the learner's comparison" })
    ])
  ]));
  assert.equal(built.ok, true);
  assert.deepEqual(disclosures(built, "A-try"), ["initial_attempt", "post_attempt"]);
});

test("native selection keeps encapsulated feedback and retry on the response step", () => {
  const built = study.buildPracticeLearningSequencePartial(page([
    activity("A-sel", [
      step(1, "Choose the reading.", ["M-sel"], "initial_attempt")
    ], [
      mat("M-sel", {
        material_type: "selection",
        response_fulfilment: { response_kind: "selection" },
        correct_answer: "fitted",
        feedback: "The line is the fitted value."
      })
    ])
  ]));
  assert.equal(built.ok, true);
  assert.deepEqual(disclosures(built, "A-sel"), ["initial_attempt"]);
  const flow = built.partial.learning_sequence.timeline[0].learner_study_flow;
  assert.deepEqual(flow[0].material_ids, ["M-sel"]);
});

test("several responses keep their own post-attempt materials", () => {
  const built = study.buildPracticeLearningSequencePartial(page([
    activity("A-multi", [
      step(1, "First comparison.", ["M-r1"], "initial_attempt"),
      step(2, "Read the first note.", ["M-p1"], "post_attempt"),
      step(3, "Second comparison.", ["M-r2"], "independent_completion"),
      step(4, "Read the second note.", ["M-p2"], "post_attempt_feedback")
    ], [
      mat("M-r1", { response_fulfilment: { response_kind: "short_text" } }),
      mat("M-p1"),
      mat("M-r2", { response_fulfilment: { response_kind: "short_text" } }),
      mat("M-p2")
    ])
  ]));
  assert.equal(built.ok, true);
  assert.deepEqual(disclosures(built, "A-multi"), [
    "initial_attempt",
    "post_attempt",
    "independent_completion",
    "post_attempt_feedback"
  ]);
});

test("open production keeps feedback and reconsideration", () => {
  const built = study.buildPracticeLearningSequencePartial(page([
    activity("A-open", [
      step(1, "Write the comparison.", ["M-prod"], "independent_completion"),
      step(2, "Read the feedback.", ["M-fb"], "feedback_disclosure"),
      step(3, "Revise one claim.", ["M-re"], "reconsideration")
    ], [
      mat("M-prod", { response_fulfilment: { response_kind: "production" } }),
      mat("M-fb"),
      mat("M-re")
    ])
  ]));
  assert.equal(built.ok, true);
  assert.deepEqual(disclosures(built, "A-open"), [
    "independent_completion",
    "feedback_disclosure",
    "reconsideration"
  ]);
});

test("evaluative practice is not given a transfer step", () => {
  const beats = [{ function: "evaluative_core" }, { function: "verification" }];
  const row = activity("A-eval", [
    step(1, "Judge the comparison.", ["M-judge"], "independent_completion"),
    step(2, "Read the warrant.", ["M-note"], "after_commitment")
  ], [
    mat("M-judge", { response_fulfilment: { response_kind: "short_text" } }),
    mat("M-note")
  ], { episode_plan: { beats: beats } });
  const built = study.buildPracticeLearningSequencePartial(page([row]));
  assert.equal(built.ok, true);
  assert.deepEqual(disclosures(built, "A-eval"), ["independent_completion", "after_commitment"]);
  assert.deepEqual(row.episode_plan.beats, beats);
  assert.equal(JSON.stringify(built.partial).includes("independent_transfer_attempt"), false);
});

test("an activity without materials has one response instruction", () => {
  const built = study.buildPracticeLearningSequencePartial(page([
    activity("A-bare", [
      step(1, "State what the comparison shows.", [], "independent_reflection")
    ], [])
  ]));
  assert.equal(built.ok, true);
  const flow = built.partial.learning_sequence.timeline[0].learner_study_flow[0];
  assert.equal(flow.action, "State what the comparison shows.");
  assert.deepEqual(flow.material_ids, []);
});

test("episode order and authored timings are preserved", () => {
  const built = study.buildPracticeLearningSequencePartial(page([
    activity("A2", [step(1, "Second episode activity.", ["M2"], "initial_attempt")], [mat("M2", { response_fulfilment: { response_kind: "short_text" } })], { duration_minutes: 6 }),
    activity("A1", [step(1, "First episode activity.", ["M1"], "available")], [mat("M1")], { duration_minutes: 4 })
  ]), { commissionedDurationMinutes: 10 });
  assert.equal(built.ok, true);
  const sequence = built.partial.learning_sequence;
  assert.deepEqual(sequence.ordered_activity_ids, ["A2", "A1"]);
  assert.equal(sequence.total_duration_minutes, 10);
  assert.equal(sequence.timeline[0].duration_minutes, 6);
  assert.equal(sequence.timeline[0].start_minute, 0);
  assert.equal(sequence.timeline[1].duration_minutes, 4);
  assert.equal(sequence.timeline[1].start_minute, 6);
});

test("commissioned duration is kept when activities have no timings", () => {
  const built = study.buildPracticeLearningSequencePartial(page([
    activity("A1", [step(1, "Compare.", ["M1"], "initial_attempt")], [mat("M1", { response_fulfilment: { response_kind: "short_text" } })])
  ]), { commissionedDurationMinutes: 10 });
  assert.equal(built.ok, true);
  assert.equal(built.partial.learning_sequence.total_duration_minutes, 10);
  assert.equal(built.partial.learning_sequence.timeline[0].duration_minutes, undefined);
});

test("invalid study flow is reported and not repaired", () => {
  const cases = [
    {
      label: "missing material",
      row: activity("A1", [step(1, "Compare.", ["M-missing"], "initial_attempt")], [mat("M1")]),
      pattern: /M-missing is not on this activity/
    },
    {
      label: "duplicate material",
      row: activity("A1", [
        step(1, "Compare.", ["M1"], "initial_attempt"),
        step(2, "Read.", ["M1"], "post_attempt")
      ], [mat("M1", { response_fulfilment: { response_kind: "short_text" } })]),
      pattern: /M1 is introduced more than once/
    },
    {
      label: "unknown reference",
      row: activity("A1", [step(1, "Compare.", ["M9"], "initial_attempt")], [mat("M1")]),
      pattern: /M9 is not on this activity/
    },
    {
      label: "duplicate step",
      row: activity("A1", [
        step(1, "Compare.", ["M1"], "initial_attempt"),
        step(1, "Read.", ["M2"], "post_attempt")
      ], [mat("M1"), mat("M2")]),
      pattern: /step 1 is duplicated/
    },
    {
      label: "step number",
      row: activity("A1", [
        { step: 0, action: "Compare.", material_ids: ["M1"], disclosure: "initial_attempt" }
      ], [mat("M1")]),
      pattern: /step must be a positive integer/
    },
    {
      label: "disclosure",
      row: activity("A1", [step(1, "Compare.", ["M1"], "soon")], [mat("M1")]),
      pattern: /not recognised/
    },
    {
      label: "response material on available",
      row: activity("A1", [
        step(1, "Read.", ["M1"], "available")
      ], [mat("M1", { response_fulfilment: { response_kind: "selection" }, feedback: "hidden until submit" })]),
      pattern: /not on a response or reconsideration step/
    },
    {
      label: "missing action",
      row: activity("A1", [step(1, "  ", ["M1"], "initial_attempt")], [mat("M1", { response_fulfilment: { response_kind: "short_text" } })]),
      pattern: /action is empty/
    },
    {
      label: "reconsideration without post-attempt",
      row: activity("A1", [
        step(1, "Compare.", ["M1"], "initial_attempt"),
        step(2, "Revise.", ["M2"], "reconsideration")
      ], [mat("M1", { response_fulfilment: { response_kind: "short_text" } }), mat("M2")]),
      pattern: /no earlier post-attempt step/
    },
    {
      label: "post-attempt before response",
      row: activity("A1", [
        step(1, "Read.", ["M2"], "post_attempt"),
        step(2, "Compare.", ["M1"], "initial_attempt")
      ], [mat("M1", { response_fulfilment: { response_kind: "short_text" } }), mat("M2")]),
      pattern: /no earlier response step/
    },
    {
      label: "duration mismatch",
      row: activity("A1", [step(1, "Compare.", ["M1"], "initial_attempt")], [mat("M1", { response_fulfilment: { response_kind: "short_text" } })], { duration_minutes: 4 }),
      options: { commissionedDurationMinutes: 10 },
      pattern: /do not equal the commissioned duration/
    }
  ];
  cases.forEach(function (item) {
    const built = study.buildPracticeLearningSequencePartial(page([item.row]), item.options);
    assert.equal(built.ok, false, item.label);
    assert.equal(built.partial, null, item.label);
    assert.match(built.errors.join(" "), item.pattern, item.label);
  });
});

test("unreferenced required material and incomplete timings fail", () => {
  const missing = study.validatePracticeStudyFlow(page([
    activity("A1", [step(1, "Compare.", ["M1"], "initial_attempt")], [mat("M1"), mat("M2")])
  ]), { materialSource: "materials" });
  assert.match(missing.errors.join(" "), /M2 is not introduced/);
  const partial = study.validatePracticeStudyFlow(page([
    activity("A1", [step(1, "Compare.", ["M1"], "initial_attempt")], [mat("M1", { response_fulfilment: { response_kind: "short_text" } })], { duration_minutes: 4 }),
    activity("A2", [step(1, "Read.", ["M2"], "available")], [mat("M2")])
  ]), { commissionedDurationMinutes: 10 });
  assert.match(partial.errors.join(" "), /missing duration on A2/);
});

test("study-flow coverage is legacy, deterministic, incomplete, or invalid", () => {
  const covered = activity("A1", [
    step(1, "Compare.", ["M1"], "initial_attempt")
  ], [mat("M1", { response_fulfilment: { response_kind: "short_text" } })]);
  const uncovered = { activity_id: "A2", title: "Recall the earlier comparison" };
  const absent = study.validatePracticeStudyFlow(page([
    { activity_id: "A1", title: "Recall the earlier comparison" },
    uncovered
  ]));
  assert.equal(absent.applicable, false);
  assert.equal(absent.ok, true);

  assert.throws(function () {
    assemble.assembleVNextPageFromPartials({
      episode_plan: shell([
        { activity_id: "A1", title: "Recall the earlier comparison" },
        uncovered
      ]),
      learning_sequence: {
        artifact_type: "page",
        schema_version: "2.0.0",
        assembly_state: { current_stage: "learning_sequence", enriched_by: ["learning_sequence"] },
        learning_sequence: {
          ordered_activity_ids: ["A1", "A2"],
          sequence_title: "Stored model sequence",
          total_duration_minutes: 10,
          timeline: []
        }
      }
    }, { practiceSequence: "deterministic" });
  }, /no study flow/);

  const complete = study.buildPracticeLearningSequencePartial(page([
    covered,
    activity("A2", [step(1, "Read the note.", ["M2"], "available")], [mat("M2")])
  ]));
  assert.equal(complete.ok, true);
  assert.deepEqual(complete.partial.learning_sequence.ordered_activity_ids, ["A1", "A2"]);

  const incomplete = study.buildPracticeLearningSequencePartial(page([covered, uncovered]));
  assert.equal(incomplete.applicable, true);
  assert.equal(incomplete.ok, false);
  assert.equal(incomplete.partial, null);
  assert.match(incomplete.errors.join(" "), /A2 learner_study_flow is required/);
  assert.throws(function () {
    assemble.assembleVNextPageFromPartials({
      episode_plan: shell([covered, uncovered])
    }, { practiceSequence: "deterministic" });
  }, /A2 learner_study_flow is required/);

  const invalid = study.buildPracticeLearningSequencePartial(page([
    covered,
    activity("A2", [step(1, "Compare.", ["M9"], "soon")], [mat("M2")])
  ]));
  assert.equal(invalid.ok, false);
  assert.equal(invalid.partial, null);
  assert.match(invalid.errors.join(" "), /not recognised/);
});

test("the nearest preceding response owns that response's post-attempt materials", () => {
  const flow = [
    step(1, "First comparison.", ["M-r1"], "initial_attempt"),
    step(2, "Read the first note.", ["M-p1"], "post_attempt"),
    step(3, "Second comparison.", ["M-r2"], "independent_completion"),
    step(4, "Read the second note.", ["M-p2"], "post_attempt_feedback"),
    step(5, "Revise the second comparison.", ["M-re"], "reconsideration")
  ];
  const built = study.buildPracticeLearningSequencePartial(page([
    activity("A-multi", flow, [
      mat("M-r1", { response_fulfilment: { response_kind: "short_text" } }),
      mat("M-p1"),
      mat("M-r2", { response_fulfilment: { response_kind: "short_text" } }),
      mat("M-p2"),
      mat("M-re")
    ])
  ]));
  assert.equal(built.ok, true);
  const published = built.partial.learning_sequence.timeline[0].learner_study_flow;
  assert.equal(JSON.stringify(published).includes("precedingResponseStep"), false);
  const dependencies = study.resolveStudyFlowDisclosureDependencies(published);
  const byStep = {};
  dependencies.forEach(function (row) { byStep[row.step] = row; });
  assert.equal(byStep[2].precedingResponseStep, 1);
  assert.deepEqual(byStep[2].precedingResponseSteps, [1]);
  assert.equal(byStep[4].precedingResponseStep, 3);
  assert.deepEqual(byStep[4].precedingResponseSteps, [3]);
  assert.equal(byStep[5].precedingResponseStep, 3);
  assert.deepEqual(byStep[5].precedingResponseSteps, [3]);
  assert.equal(byStep[5].precedingPostAttemptStep, 4);
  assert.equal(study.responseCommitmentReleases(dependencies, 1, "M-p1"), true);
  assert.equal(study.responseCommitmentReleases(dependencies, 1, "M-p2"), false);
  assert.equal(study.responseCommitmentReleases(dependencies, 3, "M-p2"), true);
  assert.equal(study.responseCommitmentReleases(dependencies, 3, "M-p1"), false);
});

test("shared post-attempt after two responses depends on both; release trigger is the nearest", () => {
  const flow = [
    step(4, "Complete the buyer and seller schedules.", ["M-table"], "independent_completion"),
    step(5, "Read the intermediate note.", ["M-note"], "available"),
    step(6, "Construct the graphical analysis.", ["M-graph"], "independent_completion"),
    step(7, "Compare both investigations.", ["M-shared-fb"], "post_attempt_feedback")
  ];
  const dependencies = study.resolveStudyFlowDisclosureDependencies(flow);
  const byStep = {};
  dependencies.forEach(function (row) {
    byStep[row.step] = row;
  });
  assert.equal(byStep[7].kind, "post_attempt");
  assert.equal(byStep[7].precedingResponseStep, 6, "Submit remains on the nearest response");
  assert.deepEqual(
    byStep[7].precedingResponseSteps,
    [4, 6],
    "shared feedback depends on every response since the previous post-attempt"
  );
});

test("an activity without materials keeps the agreed single response step", () => {
  ["independent_reflection", "independent_completion", "initial_attempt", "independent_transfer_attempt"].forEach(function (disclosure) {
    const built = study.buildPracticeLearningSequencePartial(page([
      activity("A-bare", [step(1, "Use the earlier comparison.", [], disclosure)], [])
    ]));
    assert.equal(built.ok, true, disclosure);
    assert.equal(built.partial.learning_sequence.timeline[0].learner_study_flow[0].disclosure, disclosure);
  });
  const twoSteps = study.buildPracticeLearningSequencePartial(page([
    activity("A-bare", [
      step(1, "Recall the earlier comparison.", [], "independent_reflection"),
      step(2, "Revise that comparison.", [], "reconsideration")
    ], [])
  ]));
  assert.equal(twoSteps.ok, false);
  assert.equal(twoSteps.partial, null);
  assert.match(twoSteps.errors.join(" "), /has no materials and needs one response step/);
  const revisionOnly = study.buildPracticeLearningSequencePartial(page([
    activity("A-bare", [step(1, "Revise the earlier comparison.", [], "reconsideration")], [])
  ]));
  assert.equal(revisionOnly.ok, false);
  assert.match(revisionOnly.errors.join(" "), /needs one response step with no material references/);
});

test("a Practice page without study flow fails assembly; other families keep their sequence", () => {
  const ep = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/page-assemble/ep-shell.json"), "utf8"));
  const ls = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/page-assemble/ls-partial.json"), "utf8"));
  assert.throws(function () {
    assemble.assembleVNextPageFromPartials({
      episode_plan: ep,
      learning_sequence: ls
    }, { practiceSequence: "deterministic" });
  }, /no study flow/);
  const untouched = assemble.assembleVNextPageFromPartials({
    episode_plan: ep,
    learning_sequence: ls
  });
  assert.equal(untouched.page.learning_sequence.total_duration_minutes, 60);
  assert.equal(untouched.page.practice_presentation, undefined);
});

test("Practice assembly strips obsolete synthesis and does not stamp", () => {
  const row = activity("A1", [
    step(1, "Compare.", ["M1"], "initial_attempt")
  ], [mat("M1", { response_fulfilment: { response_kind: "short_text" } })]);
  const assembled = assemble.assembleVNextPageFromPartials({
    episode_plan: shell([row], {
      overview: "Obsolete overview.",
      knowledge_summary: "Obsolete summary.",
      preamble: "Start with the comparison.",
      closure: "The comparison is the result."
    })
  }, { practiceSequence: "deterministic", commissionedDurationMinutes: 10 });
  assert.deepEqual(assembled.page.learning_sequence.ordered_activity_ids, ["A1"]);
  assert.equal(assembled.page.learning_sequence.total_duration_minutes, 10);
  assert.equal(assembled.page.page_synthesis.overview, undefined);
  assert.equal(assembled.page.page_synthesis.knowledge_summary, undefined);
  assert.equal(assembled.page.page_synthesis.preamble, "Start with the comparison.");
  assert.equal(assembled.page.page_synthesis.closure, "The comparison is the result.");
  assert.equal(assembled.page.practice_presentation, undefined);
});

test("publication path does not keep a Practice presentation stamp", () => {
  const source = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
  assert.doesNotMatch(source, /publicationGate/);
  assert.doesNotMatch(source, /practice_presentation\s*=\s*"109"/);
  assert.match(source, /practiceSequence = "deterministic"/);
});

test("new Practice workflows omit Construct Learning Sequence; Interactive keeps it", () => {
  const practice = family.buildFirstClassWorkflowFamily({
    product: "practice",
    focus: "Practice focus",
    startingArtefact: "generate_from_topic"
  });
  const interactive = family.buildFirstClassWorkflowFamily({
    product: "interactive",
    variant: "self_study",
    ldCreateOutputType: "self_study_resource",
    focus: "Interactive focus",
    startingArtefact: "generate_from_topic"
  });
  assert.equal(practice.titles.includes("Construct Learning Sequence"), false);
  assert.equal(practice.titles.includes("Design Episode Plan"), true);
  assert.equal(practice.titles.includes("Design Learning Activities"), true);
  assert.equal(practice.titles.includes("Generate Activity Materials"), true);
  assert.equal(practice.titles.includes("Design Page"), true);
  assert.equal(interactive.titles.includes("Construct Learning Sequence"), true);
});

test("Practice copy does not request a sequence model; Interactive still does", () => {
  const { api } = boot();
  const practice = {
    id: "wf-practice-m2",
    product: "practice",
    startingPoint: "generate_from_topic",
    goal: "What does household income tell us about expenditure?",
    desiredOutputs: "Practice learner page",
    selectedDomains: ["learning-design"],
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true },
    steps: [
      { id: "ep", title: "Design Episode Plan", canonical_step_id: "step_design_episode_plan", outputName: "page" },
      { id: "dla", title: "Design Learning Activities", canonical_step_id: "step_design_learning_activities", outputName: "page" },
      { id: "gam", title: "Generate Activity Materials", canonical_step_id: "step_generate_activity_materials", outputName: "page" },
      { id: "dp", title: "Design Page", canonical_step_id: "step_design_page", outputName: "page" }
    ]
  };
  const leftover = {
    id: "ls",
    title: "Construct Learning Sequence",
    canonical_step_id: "step_construct_learning_sequence",
    outputName: "page"
  };
  api.setWorkflowsForTest([practice]);
  api.setSelectedWorkflowIdForTest(practice.id);
  const resolved = api.resolveStepPromptText(leftover, practice);
  assert.equal(resolved.sourceType, "practice_sequence_unsupported");
  assert.equal(resolved.callsModel, false);
  assert.match(resolved.error, /do not include Construct Learning Sequence/);
  const practiceWithLeftover = Object.assign({}, practice, { steps: practice.steps.concat([leftover]) });
  api.setWorkflowsForTest([practiceWithLeftover]);
  const instructions = api.buildWorkflowStepInstructions(leftover, 4, null);
  assert.match(instructions, /do not include Construct Learning Sequence/);
  assert.doesNotMatch(instructions, /Copilot output contract/);
  assert.doesNotMatch(instructions, /Sprint 58 Learning Sequence partial output mode/);
  const interactive = {
    id: "wf-interactive-m2",
    product: "interactive",
    variant: "self_study",
    startingPoint: "generate_from_topic",
    goal: "Interactive learner page",
    desiredOutputs: "Learner-facing page",
    selectedDomains: ["learning-design"],
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true },
    steps: [leftover]
  };
  api.setWorkflowsForTest([interactive]);
  api.setSelectedWorkflowIdForTest(interactive.id);
  const interactiveInstructions = api.buildWorkflowStepInstructions(leftover, 0, null);
  assert.match(interactiveInstructions, /Copilot output contract/);
  assert.match(interactiveInstructions, /independent attempt precedes complete formal explanation/);
  const bindings = api.resolveEffectiveInputBindingsForPromptStep(practice.steps[0], null, practice);
  assert.equal(bindings.length, 0);
  const designPage = api.resolveEffectiveInputBindingsForPromptStep(practice.steps[3], null, practice);
  const designSources = designPage.map(function (row) { return String(row.sourceStepId); });
  assert.equal(designSources.includes("ls"), false);
  assert.equal(designSources.includes("gam"), true);
});

test("API derives the sequence and rejects a model revision", () => {
  const { api } = boot();
  const wf = {
    id: "wf-practice-derive",
    product: "practice",
    startingPoint: "generate_from_topic",
    goal: "Practice",
    desiredOutputs: "Practice learner page",
    selectedDomains: ["learning-design"],
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true },
    steps: [
      { id: "gam", title: "Generate Activity Materials", canonical_step_id: "step_generate_activity_materials", outputName: "page" },
      { id: "ls", title: "Construct Learning Sequence", canonical_step_id: "step_construct_learning_sequence", outputName: "page" }
    ]
  };
  const gamPage = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "gam", enriched_by: ["episode_plan", "dla", "gam"] },
    activities: [
      activity("A1", [
        step(1, "Follow the worked comparison.", ["M-ex"], "available"),
        step(2, "Compare this household.", ["M-try"], "initial_attempt")
      ], [
        mat("M-ex"),
        mat("M-try", { response_fulfilment: { response_kind: "short_text" } })
      ])
    ]
  };
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  api.setWorkflowRunCapturedOutputsForTest({ gam: JSON.stringify(gamPage) });
  const derived = api.derivePracticeLearningSequenceCaptureJson(wf);
  assert.equal(derived.ok, true);
  assert.equal(derived.applicable, true);
  const parsed = JSON.parse(derived.json);
  assert.deepEqual(
    parsed.learning_sequence.timeline[0].learner_study_flow.map(function (row) { return row.disclosure; }),
    ["available", "initial_attempt"]
  );
  assert.equal(parsed.practice_presentation, undefined);
  const revised = JSON.parse(derived.json);
  revised.learning_sequence.sequence_title = "A better order";
  revised.learning_sequence.timeline[0].learner_study_flow.reverse();
  const check = api.validateLearningSequenceOrPageCapture(revised, gamPage, wf, wf.steps[1]);
  assert.equal(check.ok, false);
  assert.match(check.errors.join(" "), /does not accept a model-authored revision/);
});

test("Practice DLA capture rejects an incomplete study flow and a page with none", () => {
  const legacy = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "dla", enriched_by: ["dla"] },
    activities: [{
      activity_id: "A1",
      title: "Compare two households",
      learner_task: "Compare the households.",
      required_materials: [],
      task_material_decision: { separate_inputs_required: false, task_input_material_ids: [] },
      evidence_decision: { required: false, reason: "The comparison is the response.", provider_material_ids: [] }
    }]
  };
  const legacyCheck = dlaEnrich.validateDlaPartialPageCapture(legacy, { practiceProduct: true });
  assert.equal(legacyCheck.ok, false);
  assert.match((legacyCheck.errors || []).join(" "), /require learner_study_flow/);
  const invalid = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "dla", enriched_by: ["dla"] },
    activities: [
      Object.assign(activity("A1", [step(1, "Compare.", ["M-missing"], "initial_attempt")], [mat("M1")]), {
        title: "Compare two households"
      })
    ]
  };
  const invalidCheck = dlaEnrich.validateDlaPartialPageCapture(invalid, { practiceProduct: true });
  assert.equal(invalidCheck.ok, false);
  assert.match(invalidCheck.errors.join(" "), /M-missing is not on this activity/);
});
