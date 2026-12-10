/**
 * Sprint 109 M5 — Practice Episode Plan duration ownership.
 * Prompt must not invite activities[].duration_minutes; shell validator remains DLA-owned.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const sibling = require("../lib/practice-sibling-prompts.js");
const shellCreate = require("../lib/page-shell-create.js");
const { loadPrismAppJsTestApi, DEFAULT_LIBS } = require("./prism-vm-lib-bootstrap.js");

function boot() {
  return loadPrismAppJsTestApi({ libs: DEFAULT_LIBS.slice() });
}

function practiceWf() {
  return {
    product: "practice",
    startingPoint: "generate_from_topic",
    goal: "Practice stop",
    desiredOutputs: "Practice learner page",
    selectedDomains: ["learning-design"],
    pageEnrichmentV2: true,
    partialPageOutputs: true,
    workflowOutputSpec: { pageEnrichmentV2: true, partialPageOutputs: true },
    resolvedFactors: { duration_minutes: 10 }
  };
}

test("Practice EP prompt retains commissioned duration as planning constraint and prohibits activities[].duration_minutes", () => {
  const body = sibling.buildEpisodePlanPrompt({
    title: "What does household income tell us about expenditure?",
    purpose: "Distinguish fitted expenditure from individual expenditure.",
    durationMinutes: 10,
    journeyContext: "Heteroscedasticity learning journey"
  });

  assert.match(body, /Authoritative allocated duration:\s*10 minutes/i);
  assert.match(body, /pedagogical planning constraint/i);
  assert.match(body, /Do not emit activities\[\]\.duration_minutes/i);
  assert.match(body, /DLA owns per-activity duration/i);
  assert.match(body, /shell validator rejects it at Episode Plan stage/i);
  assert.match(body, /Do not include duration_minutes[^\n]*on activities\[\]/i);

  assert.doesNotMatch(body, /Per-activity minutes, when you set them/i);
  assert.doesNotMatch(body, /when you set them, sum to the commissioned duration/i);
  assert.doesNotMatch(body, /When you do not set them, leave duration for assembly/i);
  assert.doesNotMatch(body, /Keep exact minutes in structured fields only/i);
});

test("assembled Practice EP runtime prompt carries the same duration ownership rule", () => {
  const { api } = boot();
  const wf = practiceWf();
  wf.id = "wf-practice-ep-duration";
  wf.steps = [
    {
      id: "ep",
      title: "Design Episode Plan",
      canonical_step_id: "step_design_episode_plan",
      canonical_title: "Design Episode Plan",
      outputName: "page"
    }
  ];
  api.setWorkflowsForTest([wf]);
  api.setSelectedWorkflowIdForTest(wf.id);
  const ep = api.buildWorkflowStepInstructions(wf.steps[0], 0, null);

  assert.match(ep, /Practice local instructional design/i);
  assert.match(ep, /Do not emit activities\[\]\.duration_minutes/i);
  assert.match(ep, /DLA-owned field|DLA owns per-activity duration/i);
  assert.match(ep, /shell validator rejects it at Episode Plan stage/i);
  assert.doesNotMatch(ep, /Per-activity minutes, when you set them/i);
  assert.doesNotMatch(ep, /Keep exact minutes in structured fields only/i);
});

test("shell validator still rejects activities[].duration_minutes at Episode Plan stage", () => {
  assert.ok(shellCreate.DLA_COGNITION_FIELDS.includes("duration_minutes"));

  const activity = {
    activity_id: "A1",
    title: "Shell title",
    learner_task: "\u2014",
    expected_output: "\u2014",
    activity_preamble: "\u2014",
    required_materials: [],
    materials: [],
    episode_plan: { archetype: "evaluate", beats: ["evaluative_judgement", "reflection"] },
    duration_minutes: 5
  };
  const check = shellCreate.validatePageShellAgainstVNextSchema({
    artifact_type: "page",
    schema_version: "2.0.0",
    title: "Shell",
    audience: "Learners",
    page_profile: { profile_type: "learner" },
    assembly_state: { enriched_by: ["episode_plan"], current_stage: "episode_plan" },
    page_synthesis: {},
    learning_outcomes: [{ id: "LO1", statement: "Outcome" }],
    episode_plans: [{ activity_id: "A1", archetype: "evaluate", beats: ["evaluative_judgement", "reflection"] }],
    activities: [activity],
    source_artefacts: [{ artefact_type: "commission", role: "source", artefact_id: "C1" }],
    generation_notes: {
      validation: {
        activity_coverage: "shell_only",
        material_coverage: "pending_gam",
        episode_plan_attachment: "attached",
        self_containment: "shell_only",
        schema_compliance: "episode_plan_boundary",
        known_issues: []
      }
    }
  });

  assert.equal(check.ok, false);
  assert.ok(
    (check.errors || []).some((err) => /must not include DLA field duration_minutes at shell stage/.test(err)),
    "expected duration_minutes shell rejection, got: " + JSON.stringify(check.errors)
  );
});
