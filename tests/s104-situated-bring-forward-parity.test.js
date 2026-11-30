/**
 * Situated Task consumer-side Learning Journal parity.
 *
 * A Situated Task commissioned to reuse earlier learner artefacts (artefact_references)
 * must be authored the way Expository / Practice are: the learner-facing copy names the
 * earlier work by title and its educational use, and does NOT tell the learner to "have
 * their earlier responses available". The read-only artefact display itself is resolved at
 * Learning Journey assembly / runtime from commission.artefact_references and is never
 * authored into the resource page.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const intake = require("../lib/first-class-commission-intake.js");
const family = require("../lib/first-class-workflow-family.js");
const situatedDesignPage = require("../lib/situated-task-design-page.js");
const {
  proposeArtefactContractFromLearningJourney,
  normalizeArtefactContract,
  resolveArtefactReference,
  renderArtefactReferenceHtml,
  listReferencesForCommission
} = require("../lib/learner-renderer-vnext");
const { createLearnerDraftStorage } = require("../lib/learner-renderer-vnext/learner-draft-storage");
const envelope = require("../lib/learner-renderer-vnext/learner-draft-envelope");
const { loadPrismAppJsTestApi } = require("./prism-vm-lib-bootstrap.js");

const WP5_HEADING = "LEARNER-FACING BRING-FORWARD";
const HONOUR_HEADING = "AUTHORITATIVE COMMISSION CONTEXT";

const SPEC =
  "Educational job: evaluate competing causal explanations using new evidence exhibits.";
const JOURNEY =
  "Earlier learners interpreted the training expenditure evidence and constructed three causal explanations. Bring forward those learner-owned contributions and use them when evaluating the explanations.";
const DEPS = "Requires comm_4 and comm_6. Bring forward the learner's own earlier responses.";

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

function standaloneSituatedWorkflow(api, focus) {
  const built = family.buildFirstClassWorkflowFamily({
    product: "situated_task",
    focus: focus,
    audience: "undergraduate economics learners",
    startingArtefact: "generate_from_topic"
  });
  assert.equal(built.ok, true);
  const wf = {
    id: "wf-situated-standalone",
    product: "situated_task",
    ldCreateOutputType: "situated_task",
    steps: built.steps.map((step, index) => Object.assign({}, step, { id: "solo-" + index })),
    workflowBriefResolution: { resolvedFactors: { topic: focus }, initialBrief: { topic: focus } }
  };
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  return wf;
}

function commissionedWorkflow(api, productId, focus, commissioned) {
  const result = intake.intakeCommission({
    productId: productId,
    specificationText: commissioned ? SPEC : "",
    journeyContextText: commissioned ? JOURNEY : "",
    dependencies: commissioned ? DEPS : "",
    sourceJourneyWorkflowId: commissioned ? "wf-lj" : "",
    sourceCommissionId: commissioned ? "comm_8" : "",
    focus: focus
  });
  assert.equal(result.ok, true, result.code || "");
  const steps = (result.family.steps || []).map((row, i) => Object.assign({}, row, { id: "s" + i }));
  const wf = {
    id: "wf-" + productId + (commissioned ? "-commissioned" : "-standalone"),
    product: productId,
    steps: steps,
    workflowBriefResolution: {
      resolvedFactors: Object.assign({}, result.family.deliverySeed, { topic: focus }),
      initialBrief: {
        topic: focus,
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

function stepByTitle(wf, title) {
  const step = wf.steps.find((row) => String(row.title || "") === title);
  assert.ok(step, "missing step " + title);
  return step;
}

test("commissioned Situated Task Design Page receives the shared bring-forward rule once, with Situated placement", () => {
  const { api } = loadApi();
  const wf = commissionedWorkflow(api, "situated_task", "Evaluating competing explanations", true);
  const dp = stepByTitle(wf, "Design Page");
  const resolved = api.resolveStepPromptText(dp, wf);
  assert.ok(resolved && resolved.text);
  const text = resolved.text;

  assert.equal(countHeading(text, WP5_HEADING), 1, "bring-forward block must appear once");
  assert.match(text, /only when the commission explicitly requires learners to reuse their own earlier work/);
  assert.match(text, /If you completed the earlier activity, revisit/);
  assert.match(
    text,
    /Do not state whether or how the delivery environment transfers, saves, copies, or retrieves earlier responses/
  );
  assert.match(text, /published Learning Journey title \(never by bare commission ids/);
  assert.match(text, /Situated Task\. Place any required bring-forward once/);
  assert.match(text, /Do not create a stand-alone bring-forward, preparation or "have available" section/);

  // Same-chat stage: Stages 1-4 own the brief. The Design Page gets the rule only.
  assert.equal(countHeading(text, "COMMISSION SPECIFICATION"), 0);
  assert.equal(countHeading(text, HONOUR_HEADING), 0);
  assert.match(text, /You are producing the Situated Task Design Page for PRISM/);

  // Idempotent and stored body untouched.
  assert.equal(api.resolveStepPromptText(dp, wf).text, text);
});

test("bring-forward rule does not reach standalone Situated Tasks or Situated Stages 1-4", () => {
  const { api } = loadApi();
  const standalone = standaloneSituatedWorkflow(api, "Workplace investigation");
  const standaloneDp = api.resolveStepPromptText(stepByTitle(standalone, "Design Page"), standalone);
  assert.equal(countHeading(standaloneDp.text, WP5_HEADING), 0);

  const commissioned = commissionedWorkflow(api, "situated_task", "Evaluating competing explanations", true);
  ["Situation", "Activity", "Support", "Learning Return"].forEach((title) => {
    const resolved = api.resolveStepPromptText(stepByTitle(commissioned, title), commissioned);
    assert.equal(countHeading(resolved.text, WP5_HEADING), 0, title + " must not receive the block");
  });
});

test("Situated bring-forward rule shares its learner-facing contract with Expository", () => {
  const { api } = loadApi();
  const situated = commissionedWorkflow(api, "situated_task", "Evaluating competing explanations", true);
  const expository = commissionedWorkflow(api, "expository", "Evaluating competing explanations", true);
  const st = api.composeCommissionedLearnerFacingBringForwardInstruction(situated);
  const ex = api.composeCommissionedLearnerFacingBringForwardInstruction(expository);
  const shared = st.split("\n").filter((line) => /^\d\. /.test(line));
  assert.ok(shared.length >= 7, "shared numbered rules expected");
  shared.forEach((line) => assert.ok(ex.includes(line), "Expository block missing shared rule: " + line));
  assert.match(st, /Situated Task\./);
  assert.doesNotMatch(st, /opening section's existing exposition|activity_preamble|learner_context\.bring_forward/);
});

test("Situated Design Page prompt no longer instructs 'have earlier responses available'", () => {
  const prompt = situatedDesignPage.buildSituatedTaskDesignPagePrompt();
  const copy = situatedDesignPage.buildSituatedTaskDesignPageCopyInstructions();

  assert.doesNotMatch(prompt, /available before beginning/i);
  assert.match(prompt, /do NOT tell the learner to have, keep, copy, bring or retrieve their earlier responses/);
  assert.match(prompt, /availability of earlier work is explained by delivery, never by authored prose/);
  assert.match(prompt, /not a stand-alone "bring forward" \/ "have available" section/);
  assert.match(copy, /never by telling the learner to have, keep, copy or retrieve earlier responses/);
  assert.match(copy, /delivery explains availability/);

  // Existing handoff contract is retained.
  assert.match(prompt, /required prior artefact to bring forward/i);
  assert.match(prompt, /still state concretely what the learner now DOES/i);
  assert.match(prompt, /no automatic learner-state transfer/i);
  assert.match(copy, /honour that educational handoff/i);
});

function situatedProducerPage(title, elicitationId) {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "situated_task",
    title: title,
    activities: [],
    situated_learning: {
      record: {
        entries: [
          {
            entry_id: "entry_" + elicitationId,
            label: "Your statistical interpretation",
            artefact: { elicitation_id: elicitationId, response_kind: "constructed_text" }
          }
        ]
      }
    }
  };
}

function practiceProducerPage(title, elicitationId) {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: title,
    activities: [
      {
        activity_id: "A1",
        title: "Causal explanations",
        required_materials: [
          {
            material_id: "A1-M1",
            material_type: "template",
            response_fulfilment: {
              kind: "learner_workspace",
              response_kind: "text_compose",
              artefact_elicitation_id: elicitationId
            }
          }
        ],
        materials: [{ id: "A1-M1", type: "template", title: "Record", body: "Write." }]
      }
    ]
  };
}

function memoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(String(key), String(value)),
    removeItem: (key) => map.delete(String(key))
  };
}

test("assembly resolves a Situated consumer's artefact_references (comm_4.E4, comm_6.E6) read-only; none are authored into the page", () => {
  const journey = {
    artifact_type: "page",
    product_id: "learning_journey",
    title: "Northbridge Economics",
    commissions: [
      { commission_id: "comm_4", order: 4, product_id: "situated_task", title: "Interpreting the evidence", dependencies: "", artefact_references: [] },
      { commission_id: "comm_6", order: 6, product_id: "practice", title: "Constructing explanations", dependencies: "", artefact_references: [] },
      {
        commission_id: "comm_8",
        order: 8,
        product_id: "situated_task",
        title: "Evaluating the competing explanations",
        dependencies: "Requires comm_4 and comm_6",
        artefact_references: ["comm_4.E4", "comm_6.E6"]
      }
    ]
  };
  const consumerPage = situatedProducerPage("Evaluating the competing explanations", "E8");
  // The authored consumer page carries no reference markup of its own.
  assert.doesNotMatch(JSON.stringify(consumerPage), /comm_4|comm_6|artefact_references/);

  const constituents = [
    { commissionId: "comm_4", productId: "situated_task", title: "Interpreting the evidence", sourcePage: situatedProducerPage("Interpreting the evidence", "E4"), pageKey: "page-c4" },
    { commissionId: "comm_6", productId: "practice", title: "Constructing explanations", sourcePage: practiceProducerPage("Constructing explanations", "E6"), pageKey: "page-c6" },
    { commissionId: "comm_8", productId: "situated_task", title: "Evaluating the competing explanations", sourcePage: consumerPage, pageKey: "page-c8" }
  ];
  const proposal = proposeArtefactContractFromLearningJourney({ page: journey, constituents: constituents });
  assert.equal(proposal.ok, true, JSON.stringify(proposal.gaps));
  const contract = normalizeArtefactContract(proposal.contract);
  const refs = listReferencesForCommission(contract, "comm_8");
  assert.deepEqual(refs.map((r) => r.artefactId).sort(), ["comm_4.E4", "comm_6.E6"]);

  const storage = memoryStorage();
  const drafts = createLearnerDraftStorage(storage);
  const d4 = envelope.createEmptyEnvelope("page-c4");
  d4.workspaces["learner-constructed-E4"] = envelope.createWorkspaceState("text_entry", { text: "STAT-INTERPRETATION-E4" });
  const d6 = envelope.createEmptyEnvelope("page-c6");
  d6.workspaces["learner-constructed-E6"] = envelope.createWorkspaceState("text_entry", { text: "CAUSAL-EXPLANATIONS-E6" });
  assert.equal(drafts.saveLearnerDraft("page-c4", d4).ok, true);
  assert.equal(drafts.saveLearnerDraft("page-c6", d6).ok, true);

  const expectedText = { "comm_4.E4": "STAT-INTERPRETATION-E4", "comm_6.E6": "CAUSAL-EXPLANATIONS-E6" };
  refs.forEach((ref) => {
    const resolved = resolveArtefactReference({
      contract: contract,
      artefactId: ref.artefactId,
      storage: storage,
      resources: [
        { commissionId: "comm_4", pageKey: "page-c4" },
        { commissionId: "comm_6", pageKey: "page-c6" }
      ]
    });
    assert.equal(resolved.ok, true, ref.artefactId);
    assert.equal(resolved.text, expectedText[ref.artefactId]);
    const html = renderArtefactReferenceHtml(resolved, ref, {});
    assert.match(html, new RegExp(expectedText[ref.artefactId]));
    assert.match(html, /read-only/i);
    assert.doesNotMatch(html, /contenteditable|textarea|<input/i);
  });
});
