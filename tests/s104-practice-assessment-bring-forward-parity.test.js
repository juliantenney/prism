/**
 * Practice and Assessment Pack consumer-side bring-forward parity.
 *
 * The shared learner-facing bring-forward rule previously reached only Practice
 * Design Learning Activities and Assessment Pack Interpret Evidence Purpose. Their
 * Design Page stages (which write page-level learner prose) received nothing, and
 * neither product's block forbade telling learners to have / keep / bring earlier
 * responses. Read-only artefact panels are injected by the assembled LJ shell, so
 * authored prose must only name the earlier work and its educational use.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const intake = require("../lib/first-class-commission-intake.js");
const { loadPrismAppJsTestApi } = require("./prism-vm-lib-bootstrap.js");

const WP5_HEADING = "LEARNER-FACING BRING-FORWARD";
const HONOUR_HEADING = "AUTHORITATIVE COMMISSION CONTEXT";

const SPEC = "Educational job: refine an earlier judgement using new evidence.";
const JOURNEY =
  "Earlier learners recorded a judgement. Bring forward that learner-owned judgement and use it when weighing the new evidence.";
const DEPS = "Requires comm_4. Bring forward the learner's own earlier judgement.";

const CANONICAL_IDS = {
  "Design Episode Plan": "step_design_episode_plan",
  "Design Learning Activities": "step_design_learning_activities",
  "Generate Activity Materials": "step_generate_activity_materials",
  "Construct Learning Sequence": "step_construct_learning_sequence",
  "Design Page": "step_design_page"
};

function loadApi() {
  return loadPrismAppJsTestApi({
    extraLibs: [
      "lib/first-class-commission-intake.js",
      "lib/expository-sibling-prompts.js",
      "lib/situated-task-sibling-prompts.js",
      "lib/situated-task-design-page.js",
      "lib/learning-journey-sibling-prompts.js"
    ]
  });
}

function countHeading(text, heading) {
  const re = new RegExp("^" + heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "gm");
  return (String(text || "").match(re) || []).length;
}

function workflow(api, productId, commissioned) {
  const result = intake.intakeCommission({
    productId: productId,
    specificationText: commissioned ? SPEC : "",
    journeyContextText: commissioned ? JOURNEY : "",
    dependencies: commissioned ? DEPS : "",
    sourceJourneyWorkflowId: commissioned ? "wf-lj" : "",
    sourceCommissionId: commissioned ? "comm_9" : "",
    focus: "Reconsidering a judgement"
  });
  assert.equal(result.ok, true, result.code || "");
  const steps = (result.family.steps || []).map((row, i) =>
    Object.assign({}, row, {
      id: "s" + i,
      canonical_step_id: row.canonical_step_id || CANONICAL_IDS[row.title] || ""
    })
  );
  const wf = {
    id: "wf-" + productId + (commissioned ? "-c" : "-s"),
    product: productId,
    steps: steps,
    workflowBriefResolution: {
      resolvedFactors: Object.assign({}, result.family.deliverySeed, { topic: "Reconsidering a judgement" }),
      initialBrief: {
        topic: "Reconsidering a judgement",
        commissionSpecification: commissioned ? SPEC : "",
        journeyContextText: commissioned ? JOURNEY : "",
        dependencies: commissioned ? DEPS : ""
      }
    }
  };
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  return wf;
}

function resolveStep(api, wf, title, core) {
  const step = wf.steps.find((row) => String(row.title || "") === title);
  assert.ok(step, "missing step " + title);
  const body = core || step.promptBody || "CORE BODY for " + title;
  const live = Object.assign({}, step, { prompt_source_type: "local_override", override_prompt_body: body });
  const resolved = api.resolveStepPromptText(live, wf);
  assert.ok(resolved && resolved.text, title + " should resolve");
  return resolved.text;
}

test("commissioned Practice Design Page receives the bring-forward rule once with Practice placement and no brief", () => {
  const { api } = loadApi();
  const wf = workflow(api, "practice", true);
  const text = resolveStep(api, wf, "Design Page");

  assert.equal(countHeading(text, WP5_HEADING), 1);
  assert.match(text, /Practice\. Place any required bring-forward once, in the activity_preamble or learner_task/);
  assert.match(text, /Do not ask learners to have, keep, copy, bring or locate their earlier responses/);
  assert.match(text, /If you completed the earlier activity, revisit/);
  assert.equal(countHeading(text, "COMMISSION SPECIFICATION"), 0);
  assert.equal(countHeading(text, HONOUR_HEADING), 0);
  assert.equal(resolveStep(api, wf, "Design Page"), text, "idempotent");
});

test("Practice Design Learning Activities now carries the Practice placement and no-have-available rule", () => {
  const { api } = loadApi();
  const wf = workflow(api, "practice", true);
  const text = resolveStep(api, wf, "Design Learning Activities", "CORE DLA BODY");
  assert.equal(countHeading(text, WP5_HEADING), 1);
  assert.equal(countHeading(text, HONOUR_HEADING), 1);
  assert.match(text, /Practice\. Place any required bring-forward once/);
  assert.match(text, /do not list earlier responses for them to have to hand/);
});

test("Practice stages outside the learner-copy stages are unchanged", () => {
  const { api } = loadApi();
  const wf = workflow(api, "practice", true);
  const plan = resolveStep(api, wf, "Design Episode Plan", "CORE EP BODY");
  assert.equal(countHeading(plan, WP5_HEADING), 0, "Episode Plan must not receive the learner-facing block");
  ["Generate Activity Materials", "Construct Learning Sequence"].forEach((title) => {
    const text = resolveStep(api, wf, title, "CORE BODY");
    assert.equal(countHeading(text, WP5_HEADING), 0, title);
  });
});

test("Assessment Pack Design Page prompt forbids restating bring-forward or 'have/keep/bring' wording in any learner-facing field", () => {
  const { api } = loadApi();
  const wf = workflow(api, "assessment_pack", true);
  const text = resolveStep(api, wf, "Design Page");

  // S94 contract retained: no injected WP5 block or brief at the AP Design Page.
  assert.equal(countHeading(text, WP5_HEADING), 0);
  assert.equal(countHeading(text, "COMMISSION SPECIFICATION"), 0);
  // The Design Page's own prompt now covers sections exposition and the other learner fields.
  assert.match(text, /Learner-visible prior work belongs in bring_forward as educational reuse only/);
  assert.match(text, /Learner-visible prior work is carried by bring_forward alone: do not restate it in sections exposition/);
  assert.match(
    text,
    /do not use sections exposition, framing, attempt_instructions or any other learner-facing field to tell learners to have, keep, copy, bring or locate their earlier responses/
  );
  assert.match(text, /delivery explains availability/);
});

test("Assessment Pack Interpret Evidence Purpose keeps its block and now forbids have/keep/bring wording in bring_forward", () => {
  const { api } = loadApi();
  const wf = workflow(api, "assessment_pack", true);
  const text = resolveStep(api, wf, "Interpret Evidence Purpose");
  assert.equal(countHeading(text, WP5_HEADING), 1);
  assert.equal(countHeading(text, HONOUR_HEADING), 1);
  assert.match(text, /Assessment Pack\. Where this stage produces learner_context\.bring_forward/);
  assert.match(text, /neither field may ask learners to have, keep, copy, bring or locate their earlier responses/);
  assert.match(text, /Do not duplicate this copy in Design Page exposition/);
  assert.doesNotMatch(text, /Assessment Pack Design Page\./);
});

test("Assessment Pack evidence-elicitation and formative-return stages are unchanged", () => {
  const { api } = loadApi();
  const wf = workflow(api, "assessment_pack", true);
  ["Design Evidence Elicitation", "Author Formative Return"].forEach((title) => {
    assert.equal(countHeading(resolveStep(api, wf, title), WP5_HEADING), 0, title);
  });
});

test("standalone Practice and Assessment Pack Design Pages receive no bring-forward block", () => {
  const { api } = loadApi();
  const practice = resolveStepIfPossible(api, workflowSafe(api, "practice"));
  const assessment = resolveStepIfPossible(api, workflowSafe(api, "assessment_pack"));
  assert.equal(countHeading(practice, WP5_HEADING), 0);
  assert.equal(countHeading(assessment, WP5_HEADING), 0);
});

function workflowSafe(api, productId) {
  // Standalone family: no commission context (Create-style build, no dependencies / spec).
  const family = require("../lib/first-class-workflow-family.js");
  const built = family.buildFirstClassWorkflowFamily(
    productId === "practice"
      ? { product: "practice", ldCreateOutputType: "practice", focus: "Photosynthesis", startingArtefact: "generate_from_topic" }
      : { ldCreateOutputType: "assessment_pack", focus: "Formative check", startingPoint: "topic" }
  );
  const steps = (built.steps || []).map((row, i) =>
    Object.assign({}, row, {
      id: "x" + i,
      canonical_step_id: row.canonical_step_id || CANONICAL_IDS[row.title] || ""
    })
  );
  const wf = {
    id: "wf-solo-" + productId,
    product: productId,
    steps: steps,
    workflowBriefResolution: { resolvedFactors: { topic: "x" }, initialBrief: { topic: "x" } }
  };
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  return wf;
}

function resolveStepIfPossible(api, wf) {
  const step = wf.steps.find((row) => String(row.title || "") === "Design Page");
  assert.ok(step, "missing Design Page");
  const resolved = api.resolveStepPromptText(step, wf);
  return String((resolved && resolved.text) || "");
}
