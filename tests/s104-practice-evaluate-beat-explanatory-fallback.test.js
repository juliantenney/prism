"use strict";

/**
 * Sprint 104 — Canonical beat-rule derivation assigns a single deterministic owner
 * for explanatory materials (`text`, `reference_table`) in grammar-legal sequences
 * that omit `explanation` and `criteria_exposition` (e.g. Practice `evaluate`
 * sequences such as activation -> worked_judgement -> guided_reasoning ->
 * evaluative_judgement -> transfer), while preserving single-placement closure
 * and keeping Learning Sequence multi-beat availability distinct from rendered placement.
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const repoRoot = path.join(__dirname, "..");
const assemble = require(path.join(repoRoot, "lib", "page-vnext-assemble.js"));
const grammar = require(path.join(repoRoot, "lib", "episode-plan-v1-archetype-grammar.js"));
const binding = require(path.join(repoRoot, "lib", "learner-renderer-vnext", "archetype-canonical-binding.js"));
const { buildPageModel } = require(path.join(repoRoot, "lib", "learner-renderer-vnext", "build-page-model.js"));
const { renderLearnerPageHtml } = require(path.join(repoRoot, "lib", "learner-renderer-vnext", "render-learner-page.js"));

function buildC10Partials() {
  const episode_plan = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Evaluating and improving your recommendation",
    audience: "Learners",
    duration_minutes: 7,
    page_profile: { profile_type: "learner" },
    assembly_state: { enriched_by: ["episode_plan"], current_stage: "episode_plan" },
    page_synthesis: {},
    learning_outcomes: [
      {
        id: "LO1",
        statement:
          "Evaluate an economic recommendation against criteria for statistical accuracy, causal reasoning, evidential qualification and coherence of proposed action."
      },
      {
        id: "LO2",
        statement:
          "Improve a substantive part of an economic recommendation by addressing a weakness in its interpretation, causal reasoning or treatment of uncertainty."
      }
    ],
    episode_plans: [
      {
        activity_id: "A1",
        mapped_learning_outcome_ids: ["LO1", "LO2"],
        episode_plan: {
          archetype: "evaluate",
          beats: [
            { function: "activation" },
            { function: "worked_judgement" },
            { function: "guided_reasoning" },
            { function: "evaluative_judgement" },
            { function: "transfer" }
          ]
        }
      }
    ],
    activities: [
      {
        activity_id: "A1",
        title: "Strengthening your economic recommendation",
        learning_outcome_ids: ["LO1", "LO2"],
        learner_task: "—",
        expected_output: "—",
        activity_preamble: "—",
        required_materials: [],
        materials: [],
        episode_plan: {
          archetype: "evaluate",
          beats: [
            { function: "activation" },
            { function: "worked_judgement" },
            { function: "guided_reasoning" },
            { function: "evaluative_judgement" },
            { function: "transfer" }
          ]
        }
      }
    ]
  };

  const dla = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "dla", enriched_by: ["dla"] },
    activities: [
      {
        activity_id: "A1",
        title: "Strengthening your economic recommendation",
        activity_preamble:
          "Use your recommendation from Preparing your economic recommendation to examine the quality of your reasoning and make one substantive improvement.",
        learner_task:
          "1. Read your existing economic recommendation alongside the illustrative recommendation and its accompanying commentary.\n" +
          "2. Compare the quality of the reasoning using the criteria from Preparing your economic recommendation. Consult the Northbridge evidence where you need to verify a claim.\n" +
          "3. Identify the most consequential opportunity to strengthen your recommendation. Write one to three sentences that replace or improve the relevant passage.\n" +
          "4. Consider where the improved passage belongs in your original recommendation.",
        expected_output:
          "An improved passage of normally one to three sentences that addresses a consequential weakness.",
        task_material_decision: {
          separate_inputs_required: true,
          task_input_material_ids: ["A1-M2", "A1-M3"]
        },
        required_materials: [
          {
            material_id: "A1-M1",
            material_type: "text",
            purpose: "Reconnect the learner with their existing economic recommendation.",
            specification: "Concise activation guidance associated with comm_9.E9."
          },
          {
            material_id: "A1-M2",
            material_type: "reference_table",
            purpose: "Provide directly inspectable Northbridge evidence.",
            specification: "Combined reference table for Exhibits A, B and C."
          },
          {
            material_id: "A1-M3",
            material_type: "sample_output",
            purpose: "Provide one complete illustrative economic recommendation.",
            specification: "Explicitly labelled illustrative recommendation."
          },
          {
            material_id: "A1-M4",
            material_type: "text",
            purpose: "Provide concise criterion-linked worked judgement.",
            specification: "Brief commentary linked to the established quality criteria."
          },
          {
            material_id: "A1-M5",
            material_type: "template",
            purpose: "Provide the single operational learner-authored text surface for E10.",
            specification: "One editable text field labelled Improved recommendation passage.",
            response_fulfilment: {
              kind: "learner_text_production",
              response_kind: "text_compose",
              binds_production_steps: [3],
              allows_partial_exemplar: false,
              artefact_elicitation_id: "E10"
            },
            response_fields: [
              { label: "Improved recommendation passage", input_modality: "text" }
            ]
          }
        ]
      }
    ]
  };

  const gam = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "gam", enriched_by: ["gam"] },
    activities: [
      {
        activity_id: "A1",
        materials: [
          {
            material_id: "A1-M1",
            material_type: "text",
            activity_id: "A1",
            title: "Revisit your recommendation",
            body_format: "markdown",
            body: "Read your recommendation from Preparing your economic recommendation."
          },
          {
            material_id: "A1-M2",
            material_type: "reference_table",
            activity_id: "A1",
            title: "Northbridge evidence reference",
            body_format: "markdown",
            body:
              "| Authority | 2025 expenditure (£) | 2024 unemployment (%) | 2025 unemployment (%) | 2024 vacancy growth |\n" +
              "| --- | ---: | ---: | ---: | --- |\n" +
              "| A | 20 | 8.5 | 8 | Weaker |\n" +
              "| J | 110 | 4.5 | 3 | Stronger |"
          },
          {
            material_id: "A1-M3",
            material_type: "sample_output",
            activity_id: "A1",
            title: "Illustrative economic recommendation",
            body_format: "markdown",
            body: "I recommend a limited, evaluated expansion of adult skills training."
          },
          {
            material_id: "A1-M4",
            material_type: "text",
            activity_id: "A1",
            title: "What makes the reasoning defensible?",
            body_format: "markdown",
            body: "The illustrative recommendation distinguishes association from causation."
          },
          {
            material_id: "A1-M5",
            material_type: "template",
            activity_id: "A1",
            title: "Strengthen your recommendation",
            body_format: "markdown",
            body: "**Improved recommendation passage:**\n\nWrite one to three sentences."
          }
        ]
      }
    ]
  };

  const learning_sequence = {
    artifact_type: "page",
    schema_version: "2.0.0",
    assembly_state: { current_stage: "learning_sequence", enriched_by: ["learning_sequence"] },
    learning_sequence: {
      total_duration_minutes: 7,
      ordered_activity_ids: ["A1"],
      timeline: [
        {
          activity_id: "A1",
          start_minute: 0,
          end_minute: 7,
          duration_minutes: 7,
          learner_study_flow: [
            { beat: "activation", start_minute: 0, end_minute: 0.5, duration_minutes: 0.5, material_ids: ["A1-M1"] },
            { beat: "worked_judgement", start_minute: 0.5, end_minute: 2, duration_minutes: 1.5, material_ids: ["A1-M3", "A1-M4"] },
            { beat: "guided_reasoning", start_minute: 2, end_minute: 3, duration_minutes: 1, material_ids: ["A1-M2", "A1-M3", "A1-M4"] },
            { beat: "evaluative_judgement", start_minute: 3, end_minute: 6.5, duration_minutes: 3.5, material_ids: ["A1-M2", "A1-M3", "A1-M4", "A1-M5"] },
            { beat: "transfer", start_minute: 6.5, end_minute: 7, duration_minutes: 0.5, material_ids: ["A1-M5"] }
          ]
        }
      ]
    }
  };

  const design_page = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Evaluating and improving your recommendation",
    page_synthesis: {},
    visual_affordance_schema_version: "38.4",
    activities_visual_review: [
      { activity_id: "A1", activity_visual_value: { decision: "none", rationale: "No extra visual warranted." } }
    ],
    visual_affordances: [],
    editorial_opening_image: {
      decision: "generate",
      subject: "An economic adviser's recommendation under review",
      context: "Quiet professional workspace.",
      caption_intent: "Decorative opening image.",
      alt_text: "",
      detailed_description: "Two blank document sheets on a neutral desk."
    },
    assembly_state: { current_stage: "design_page", enriched_by: ["design_page"], calls_model: true }
  };

  return { episode_plan, dla, gam, learning_sequence, design_page };
}

test("C10 Practice evaluate captures assemble, build page model, and render with single material placement", () => {
  const assembled = assemble.assembleVNextPageFromPartials(buildC10Partials());
  assert.equal(assembled.ok, true, JSON.stringify(assembled.errors));

  const modelResult = buildPageModel(assembled.page);
  assert.equal(modelResult.ok, true, JSON.stringify(modelResult.errors));
  assert.equal(modelResult.errors.length, 0);

  const a1 = modelResult.model.activities[0];
  const byMaterial = {};
  a1.beats.forEach((beat) => {
    beat.materials.forEach((m) => {
      byMaterial[m.id] = (byMaterial[m.id] || []).concat(beat.sourceFunction);
    });
  });
  assert.deepEqual(byMaterial["A1-M1"], ["worked_judgement"]);
  assert.deepEqual(byMaterial["A1-M2"], ["worked_judgement"]);
  assert.deepEqual(byMaterial["A1-M3"], ["worked_judgement"]);
  assert.deepEqual(byMaterial["A1-M4"], ["worked_judgement"]);
  assert.deepEqual(byMaterial["A1-M5"], ["guided_reasoning"]);

  const rendered = renderLearnerPageHtml(assembled.page);
  assert.equal(rendered.error, null, String(rendered.error || ""));
  assert.equal(rendered.modelResult.ok, true, JSON.stringify(rendered.modelResult.errors));
  assert.match(rendered.html, /Revisit your recommendation/);
  assert.match(rendered.html, /Northbridge evidence reference/);
  assert.match(rendered.html, /Illustrative economic recommendation/);
  assert.match(rendered.html, /What makes the reasoning defensible\?/);
  assert.match(rendered.html, /Improved recommendation passage/);
});

test("compact grammar-legal sequences without explanation/criteria_exposition have exactly one text and reference_table owner", () => {
  const sequences = [
    ["evaluate", ["activation", "worked_judgement", "guided_reasoning", "evaluative_judgement", "transfer"], "worked_judgement", "worked_judgement"],
    ["evaluate", ["activation", "worked_judgement", "evaluative_judgement", "transfer"], "worked_judgement", "worked_judgement"],
    ["evaluate", ["activation", "perspective_construction", "worked_judgement", "evaluative_judgement", "transfer"], "perspective_construction", "perspective_construction"],
    ["evaluate", ["activation", "evaluative_judgement", "transfer"], "evaluative_judgement", "evaluative_judgement"],
    ["apply", ["activation", "worked_thinking", "guided_practice", "verification"], "worked_thinking", "worked_thinking"],
    ["analyse", ["activation", "worked_thinking", "guided_inquiry", "verification"], "worked_thinking", "worked_thinking"]
  ];

  sequences.forEach(([arch, seq, expectedTextOwner, expectedRefOwner]) => {
    assert.equal(grammar.validateSequenceAgainstGrammar(arch, seq).valid, true, arch + " " + seq.join(","));
    const variant = binding.buildCanonicalFunctionEnumVariant(arch, seq);
    const textOwners = variant.beats.filter((b) => b.materialTypes.includes("text")).map((b) => b.sourceFunction);
    const refOwners = variant.beats.filter((b) => b.materialTypes.includes("reference_table")).map((b) => b.sourceFunction);
    assert.deepEqual(textOwners, [expectedTextOwner], arch + " text owner");
    assert.deepEqual(refOwners, [expectedRefOwner], arch + " reference_table owner");
  });
});

test("sequences with explanation or criteria_exposition keep existing primary ownership unchanged", () => {
  const withCriteria = binding.buildCanonicalFunctionEnumVariant("evaluate", [
    "activation",
    "criteria_exposition",
    "worked_judgement",
    "guided_reasoning",
    "evaluative_judgement",
    "transfer"
  ]);
  assert.deepEqual(
    withCriteria.beats.filter((b) => b.materialTypes.includes("text")).map((b) => b.sourceFunction),
    ["criteria_exposition"]
  );
  assert.deepEqual(
    withCriteria.beats.filter((b) => b.materialTypes.includes("reference_table")).map((b) => b.sourceFunction),
    ["criteria_exposition"]
  );
});

test("single-placement validation still fails closed when a material type has no matching beat rule", () => {
  const partials = buildC10Partials();
  partials.gam.activities[0].materials.push({
    material_id: "A1-M6",
    material_type: "checklist",
    activity_id: "A1",
    title: "Uncommissioned checklist",
    body_format: "markdown",
    body: "- Check item"
  });
  const assembled = assemble.assembleVNextPageFromPartials(partials);
  const modelResult = buildPageModel(assembled.page);
  assert.equal(modelResult.ok, false);
  assert.ok(
    modelResult.errors.some((e) => e.code === "UNASSIGNED_MATERIAL" && e.materialId === "A1-M6"),
    "checklist with no verification/reflection beat must still fail closed"
  );
});
