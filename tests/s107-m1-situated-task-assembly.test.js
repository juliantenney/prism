"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const assemble = require("../lib/situated-task-assemble.js");
const designPage = require("../lib/situated-task-design-page.js");
const workflowFamily = require("../lib/first-class-workflow-family.js");

const LONG_UNDERTAKING = Array.from({ length: 120 }, function (_unused, index) {
  return (
    "Visit one agreed workplace and observe handover " +
    (index + 1) +
    " closely enough to notice who speaks, what is left unsaid, and where practice diverges from what you expected."
  );
}).join(" ");

const TASK_EXPOSITION =
  "Observe two live customer-enquiry handovers.\n\nThe judgement of what those handovers show stays with you — this page does not complete the observation.";

function situationCapture(overrides) {
  const base = {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "situation",
    purpose: {
      learning_intent: "Notice consequential features of a live handover.",
      activity_rationale: "Carrying out the observation is the principal learning vehicle."
    },
    learner_context: "Undergraduate students with agreed workplace access.",
    authentic_opportunity: "Two live customer-enquiry handovers in one setting.",
    constraints: "Access, privacy, and the authoritative duration bound what can be observed.",
    product_fit: "situated_task",
    handoff: {
      kind: "prior_learner_work",
      earlier_work: "Reading relationships in economic data",
      how_used: "Use that earlier written judgement as the expectation you test against the handovers."
    }
  };
  return Object.assign(base, overrides || {});
}

function activityCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "activity",
    activity: {
      undertaking: LONG_UNDERTAKING,
      context: "One agreed workplace setting with permission to observe two handovers.",
      learner_agency: "What you notice, and what you make of it, stays yours."
    },
    scope: "Two handovers. Stop once both have been observed, even if a third begins."
  };
}

function supportCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "support",
    boundaries: "Stay within the access and privacy agreement. Do not record names.",
    intentionally_absent: ["attention", "adaptation", "social_configuration", "stopping"]
  };
}

function learningReturnCapture() {
  return {
    artifact_type: "situated_task_stage",
    schema_version: "1.0.0",
    stage: "learning_return",
    record: {
      retain: "The expectation you brought, what you observed, and what remains uncertain.",
      entries: [
        {
          entry_id: "expectation",
          order: 1,
          label: "What you expected",
          prompt: "Note the expectation you are taking into the handovers.",
          artefact: {
            elicitation_id: "E4",
            response_kind: "constructed_text",
            label: "Original broadband judgement"
          }
        },
        {
          entry_id: "observation",
          order: 2,
          label: "What you observed",
          prompt: "Record what was said and done."
        }
      ]
    },
    reconnection: {
      destination: "The later interpretation of the same handovers.",
      use: "That later work uses this record instead of repeating the observation."
    },
    record_depth: "Enough to support a later interpretation, not a full transcript."
  };
}

function designPageCapture() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Observing the handover",
    sections: [
      {
        section_id: "task",
        title: "What you will do",
        order: 1,
        exposition: TASK_EXPOSITION
      },
      {
        section_id: "return",
        title: "What to keep",
        order: 2,
        exposition: "Keep the expectation and the observation. Later interpretation uses that record."
      }
    ],
    editorial_opening_image: {
      decision: "generate",
      subject: "A workplace enquiry desk during a live handover.",
      context: "Atmosphere only. No findings and no completed notes.",
      caption_intent: "Opening image of the setting in which the learner will observe.",
      alt_text: "",
      detailed_description: "An illustration of a workplace enquiry setting. It does not reveal findings."
    },
    record_placement: [{ entry_id: "observation", after_section_id: "task" }],
    assembly_state: {
      current_stage: "design_page",
      enriched_by: ["design_page"],
      calls_model: true
    }
  };
}

function partials() {
  return {
    situation: situationCapture(),
    activity: activityCapture(),
    support: supportCapture(),
    learning_return: learningReturnCapture(),
    design_page: designPageCapture()
  };
}

test("M1 assembles a published page from owned fields and leaves upstream wording unchanged", () => {
  const source = partials();
  const result = assemble.assembleSituatedTaskPageFromPartials(source, {
    requiredLearnerArtefacts: [{ artefactId: "comm_4.E4", elicitationId: "E4" }]
  });
  assert.equal(result.ok, true, JSON.stringify(result.errors));
  const page = result.page;
  const gate = designPage.validateSituatedTaskDesignPage(page, {
    requiredLearnerArtefacts: [{ artefactId: "comm_4.E4", elicitationId: "E4" }]
  });
  assert.equal(gate.ok, true, JSON.stringify(gate.errors));

  assert.deepEqual(page.activities, []);
  assert.equal(page.artifact_type, "page");
  assert.equal(page.schema_version, "2.0.0");
  assert.equal(page.product_id, undefined);
  assert.equal(
    page.situated_learning.purpose.learning_intent,
    source.situation.purpose.learning_intent
  );
  assert.equal(
    page.situated_learning.purpose.activity_rationale,
    source.situation.purpose.activity_rationale
  );
  assert.equal(page.situated_learning.activity.undertaking, LONG_UNDERTAKING);
  assert.equal(page.situated_learning.activity.context, source.activity.activity.context);
  assert.equal(
    page.situated_learning.activity.learner_agency,
    source.activity.activity.learner_agency
  );
  assert.equal(page.situated_learning.boundaries, source.support.boundaries);
  assert.equal(page.situated_learning.attention, undefined);
  assert.equal(page.situated_learning.record_depth, source.learning_return.record_depth);
  assert.equal(page.situated_learning.record.retain, source.learning_return.record.retain);
  assert.equal(page.situated_learning.reconnection.destination, source.learning_return.reconnection.destination);
  assert.equal(page.sections[0].exposition, TASK_EXPOSITION);
  assert.equal(page.sections[0].section_id, "task");
  assert.equal(page.situated_learning.record.entries[0].artefact.elicitation_id, "E4");
  assert.equal(page.situated_learning.record.entries[0].artefact.response_kind, "constructed_text");
  assert.equal(page.situated_learning.record.entries[0].placement, undefined);
  assert.deepEqual(page.situated_learning.record.entries[1].placement, {
    after_section_id: "task"
  });
  assert.equal(page.scope, undefined);
  assert.equal(page.handoff, undefined);
  assert.equal(page.learner_context, undefined);
  assert.equal(page.situated_learning.scope, undefined);
  assert.equal(page.situated_learning.handoff, undefined);
  assert.deepEqual(page.assembly_state.enriched_by, [
    "situation",
    "activity",
    "support",
    "learning_return",
    "design_page"
  ]);
  assert.ok(LONG_UNDERTAKING.split(/\s+/).length > 1000);
});

test("M1 rejects a Design Page that restates situated_learning or adds a foreign activity field", () => {
  const source = partials();
  source.design_page.situated_learning = { purpose: { learning_intent: "rewritten" } };
  const restated = assemble.assembleSituatedTaskPageFromPartials(source);
  assert.equal(restated.ok, false);
  assert.ok(
    restated.errors.some(function (err) {
      return /disallowed_field:situated_learning/.test(err) || /monolithic_capture_rejected/.test(err);
    }),
    JSON.stringify(restated.errors)
  );

  const foreign = partials();
  foreign.activity.redesign_note = "Ignore the situation and invent a worksheet.";
  const foreignResult = assemble.validateActivityPartial(foreign.activity);
  assert.equal(foreignResult.ok, false);
  assert.ok(
    foreignResult.errors.some(function (err) {
      return /disallowed_field:redesign_note/.test(err);
    }),
    JSON.stringify(foreignResult.errors)
  );
});

test("M1 fails closed on producer identity, empty support, and a non-situated product fit", () => {
  const missing = assemble.assembleSituatedTaskPageFromPartials(partials(), {
    requiredLearnerArtefacts: [{ artefactId: "comm_4.E9", elicitationId: "E9" }]
  });
  assert.equal(missing.ok, false);
  assert.ok(
    missing.errors.some(function (err) {
      return /missing_required_learner_artefact:E9/.test(err);
    }),
    JSON.stringify(missing.errors)
  );

  const emptySupport = supportCapture();
  emptySupport.boundaries = "   ";
  const supportGate = assemble.validateSupportPartial(emptySupport);
  assert.equal(supportGate.ok, false);
  assert.ok(
    supportGate.errors.some(function (err) {
      return /boundaries must be omitted when empty/.test(err);
    }),
    JSON.stringify(supportGate.errors)
  );

  const mismatch = partials();
  mismatch.situation = situationCapture({
    product_fit: "expository",
    product_fit_reason: "The learning is carried by explanation, not by the learner's own action."
  });
  delete mismatch.situation.purpose;
  delete mismatch.situation.learner_context;
  delete mismatch.situation.authentic_opportunity;
  delete mismatch.situation.constraints;
  delete mismatch.situation.handoff;
  const blocked = assemble.assembleSituatedTaskPageFromPartials(mismatch);
  assert.equal(blocked.ok, false);
  assert.ok(blocked.errors.indexOf("product_fit_blocks_downstream") !== -1, JSON.stringify(blocked.errors));
});

test("new Situated Task families are s107_v1 and unflagged records stay monolithic", () => {
  const built = workflowFamily.buildFirstClassWorkflowFamily({
    product: "situated_task",
    focus: "Workplace handover observation",
    startingPoint: "topic"
  });
  assert.equal(built.ok, true);
  assert.equal(built.deliverySeed.progressive_capture_version, "s107_v1");
  assert.equal(built.outputSpec.partialPageOutputs, true);
  assert.equal(built.outputSpec.progressiveCaptureVersion, "s107_v1");

  const legacyWorkflow = {
    product: "situated_task",
    deliverySeed: { topic: "Workplace handover observation" }
  };
  assert.equal(assemble.classifySituatedTaskWorkflowMode(legacyWorkflow), "legacy_monolithic");
  assert.equal(assemble.isProgressiveSituatedTaskWorkflow(legacyWorkflow), false);

  const fixture = designPage.buildSituatedTaskDesignPageFixture();
  assert.equal(fixture.ok, true, JSON.stringify(fixture.errors));
  const resolved = assemble.resolveSituatedTaskPageByMode(legacyWorkflow, fixture.page);
  assert.equal(resolved.ok, true, JSON.stringify(resolved.errors));
  assert.equal(resolved.mode, "legacy_monolithic");
  assert.deepEqual(resolved.page, fixture.page);

  const progressiveWorkflow = {
    product: "situated_task",
    deliverySeed: { progressive_capture_version: "s107_v1" }
  };
  assert.equal(assemble.classifySituatedTaskWorkflowMode(progressiveWorkflow), "progressive");
  const rejected = assemble.resolveSituatedTaskPageByMode(progressiveWorkflow, fixture.page);
  assert.equal(rejected.ok, false);
  assert.equal(rejected.mode, "progressive");
  assert.ok(
    rejected.errors.indexOf("monolithic_capture_rejected_for_progressive_workflow") !== -1,
    JSON.stringify(rejected.errors)
  );

  const otherVersion = {
    product: "situated_task",
    deliverySeed: { progressive_capture_version: "s105_v1" }
  };
  assert.equal(assemble.classifySituatedTaskWorkflowMode(otherVersion), "legacy_monolithic");
});

test("M1 accepts a fenced stage capture with a runner footer and rejects a bad artefact kind", () => {
  const fenced =
    "```json\n" +
    JSON.stringify(situationCapture()) +
    "\n```\nSTEP 1 OUTPUT: situated_situation";
  const parsed = assemble.validateSituationPartial(fenced);
  assert.equal(parsed.ok, true, JSON.stringify(parsed.errors));
  assert.equal(parsed.value.handoff.earlier_work, "Reading relationships in economic data");

  const bad = learningReturnCapture();
  bad.record.entries[0].artefact.response_kind = "multiple_choice";
  const badGate = assemble.validateLearningReturnPartial(bad);
  assert.equal(badGate.ok, false);
  assert.ok(
    badGate.errors.some(function (err) {
      return /response_kind must be constructed_text/.test(err);
    }),
    JSON.stringify(badGate.errors)
  );
});
