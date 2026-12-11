/**
 * Sprint 109 M1 — dedicated Practice prompt bodies.
 *
 * One body each for Design Episode Plan, Design Learning Activities,
 * Generate Activity Materials, and Design Page. Copy and Run use the same
 * body. This module replaces the Interactive catalogue-plus-Practice-waiver
 * layer. It does not stamp practice_presentation and it does not change
 * validators.
 *
 * Construct Learning Sequence is not a Practice model call. The sequence is
 * assembled from the Episode Plan order and the authored study flow.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (typeof root !== "undefined" && root) {
    root.PRISM_PRACTICE_SIBLING_PROMPTS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var MARKER = "Practice local instructional design";

  var SECTION_TITLES = [
    "Role and purpose",
    "Inputs and authoritative constraints",
    "Pedagogical principles",
    "Authoring responsibilities",
    "Boundaries and exclusions",
    "Output contract",
    "Quality and validation requirements"
  ];

  function asTrimmed(value) {
    return String(value == null ? "" : value).trim();
  }

  function resolveGamEnrichContract() {
    try {
      if (typeof require === "function") {
        return require("./ld-gam-page-enrich-contract.js");
      }
    } catch (_err) {}
    if (typeof globalThis !== "undefined" && globalThis.PRISM_LD_GAM_PAGE_ENRICH_CONTRACT) {
      return globalThis.PRISM_LD_GAM_PAGE_ENRICH_CONTRACT;
    }
    return null;
  }

  function resolveGuidedReviewGenerationContract() {
    try {
      if (typeof require === "function") {
        return require("./guided-review-generation-contract.js");
      }
    } catch (_err) {}
    if (
      typeof globalThis !== "undefined" &&
      globalThis.PRISM_GUIDED_REVIEW_GENERATION_CONTRACT
    ) {
      return globalThis.PRISM_GUIDED_REVIEW_GENERATION_CONTRACT;
    }
    return null;
  }

  function practiceScatterplotAuthoringLine() {
    var mod = resolveGamEnrichContract();
    if (mod && typeof mod.buildPracticeGamScatterplotAuthoringLine === "function") {
      return mod.buildPracticeGamScatterplotAuthoringLine();
    }
    throw new Error("Practice GAM scatterplot contract authority unavailable");
  }

  /**
   * Authoritative guided-criteria checklist schema for Practice GAM.
   * Must match page-gam-enrich pushGuidedChecklistBodyErrors (statement + features[]).
   */
  function practiceGuidedChecklistAuthoringLines() {
    var contract = resolveGuidedReviewGenerationContract();
    if (
      !contract ||
      typeof contract.buildGuidedReviewGenerationGuidanceLines !== "function"
    ) {
      throw new Error("Practice GAM guided-review contract authority unavailable");
    }
    return [
      "Checklist diagnostic_review, when commissioned (capture-binding — matches strict validation):"
    ].concat(
      contract.buildGuidedReviewGenerationGuidanceLines({ practiceProduct: true })
    ).concat([
      "FORBIDDEN flat criterion shape: do not emit criteria as { criterion_id, label, expected, repair } (or label with top-level expected/repair). That shape fails validation. expected and repair belong only inside features[].",
      "Optional criterion id may be id or criterion_id, but statement and features remain required."
    ]);
  }

  function section(title, body) {
    return "## " + title + "\n\n" + String(body || "").trim();
  }

  function joinSections(bodies) {
    var parts = [];
    var i;
    for (i = 0; i < SECTION_TITLES.length; i += 1) {
      parts.push(section(SECTION_TITLES[i], bodies[i]));
    }
    return parts.join("\n\n");
  }

  function workloadLines() {
    var shared = null;
    try {
      if (typeof require === "function") shared = require("./workload-authoring-principles.js");
    } catch (_err) {
      shared = null;
    }
    if (!shared && typeof globalThis !== "undefined" && globalThis.PRISM_WORKLOAD_AUTHORING_PRINCIPLES) {
      shared = globalThis.PRISM_WORKLOAD_AUTHORING_PRINCIPLES;
    }
    if (!shared || typeof shared.promptLines !== "function") return "";
    return shared.promptLines().join("\n");
  }

  var STUDY_FLOW_RULES = [
    "Author learner_study_flow on every activity. It is the local order of evidence, instruction, response, support, feedback, and reconsideration.",
    "Each step is { step, action, material_ids, disclosure }.",
    "step is a positive integer, unique within the activity. Publication order is ascending step. Array order is not a second order.",
    "An activity with no separate materials has one step. Its action is the instruction. material_ids is []. Its disclosure is a response disclosure.",
    "Every material_id exists on that activity's required_materials. Every required material id appears in exactly one step.",
    "Disclosure is one of: available; initial_attempt; independent_completion; independent_reflection; independent_transfer_attempt; optional_scaffold; conceptual_scaffold; post_attempt; after_commitment; post_attempt_feedback; feedback_disclosure; reconsideration.",
    "available shows evidence, explanation, or a worked example on a distinct operand at that step.",
    "initial_attempt, independent_completion, independent_reflection, and independent_transfer_attempt are response steps. action is required. Response surfaces are introduced here.",
    "optional_scaffold and conceptual_scaffold are support shown open at that step. Place them before or after commitment as the episode requires.",
    "post_attempt, after_commitment, post_attempt_feedback, and feedback_disclosure are withheld until the learner commits the nearest preceding response step.",
    "reconsideration is a further response after a post-attempt step. action is required. It uses an existing response surface.",
    "A post-attempt or reconsideration step has a lower-numbered response step before it. A reconsideration step has a post-attempt step before it.",
    "A material with response_fulfilment is introduced on a response step or a reconsideration step.",
    "A separate material that states the answer to the learner's own operand is introduced on a post-attempt step. A worked example on a different operand may use available.",
    "A native selection material may contain options, an answer key, and option-specific feedback in the same material. Introducing that whole material on a response or reconsideration step is valid. The interaction withholds the key and the option-specific feedback until submission. Do not split the material to move that encapsulated feedback onto a post-attempt step.",
    "That same selection may also submit, explain, and offer another try inside the one material. Do not add a separate post-attempt step or a separate reconsideration step when that interaction already does the work. Add those steps only when the episode needs another material or a further learner action.",
    "On a response step and a reconsideration step, action is the learner-facing instruction and must be non-empty. learner_task and expected_output remain for design and validation. Do not write a second learner-facing instruction that competes with action. Where the activity has one response, action and learner_task state the same work; action is what the learner meets at that step."
  ].join("\n");

  var RESPONSE_REPERTOIRE = [
    "Use only supported response surfaces: table_entry on structured tables; template fields with input_modality text or math; ordering, sequencing, or ranking; selection (single_select, multi_select, matching); checklist diagnostic_review; prompt_set or task_card; text_entry when authored explanation is itself the evidence.",
    "Do not invent dropdown-in-cell, checkbox-in-cell, or other unsupported in-table widgets.",
    "Prefer a control-led decision chain plus one concise justification when the commission is a compound judgement and the justification is part of the learning. Extended writing, multi-field proofs, and sustained argument remain valid when the commission or the Episode Plan requires them.",
    "Do not impose one control pattern on every activity."
  ].join("\n");

  var FEEDBACK_RULES = [
    "Treat worked responses, explanatory feedback, review criteria, and repair guidance as one feedback experience inside the commissioned duration. Each mechanism does a distinct job.",
    "Commission a checklist with diagnostic_review only when open production needs criterion-based self-evaluation. Use a small number of focused criteria. Hard maximum 4 on one checklist. No minimum count.",
    "Where a selection has a determinate key, keep the key and the option-specific feedback on that selection. Do not also restate the same explanation as a separate essay, a checklist criterion per option, and a repair note.",
    "Where judgement admits more than one defensible answer, omit the correct key and use checklist review rather than a forced single choice.",
    "Do not expose answer keys in learner-facing prose before the attempt. Keys that live inside a selection object are withheld by the interaction until submission."
  ].join("\n");

  var EARLIER_WORK_DLA = [
    "Earlier learner work declared for this component is displayed read-only by the Learning Journey. Do not commission a material whose job is to copy or re-collect that earlier response, and do not give it response_fulfilment.",
    "When naming earlier work or another Learning Journey component by its published title in continuous prose, reproduce the exact title in Markdown italics (for example *From expenditure variability to conditional error variance*). Never expose commission or elicitation identifiers in learner-facing prose."
  ].join("\n");

  var EARLIER_WORK_GAM = [
    "Do not invent, reconstruct, or placeholder the learner's earlier wording. Author only the new framing, instruction, scaffold, or criteria this activity supplies. When naming earlier work or another Learning Journey component by its published title in continuous prose, reproduce the exact title in Markdown italics."
  ].join("\n");

  var INSTRUCTIONAL_DISTINCTNESS = [
    "Instructional distinctness: where a step action, material introduction, selection/item prompt, and response-field label or instruction are all present, each must make a distinct contribution. Do not restate the same question or instruction in two of those places.",
    "Prefer a short action that orients the learner to the step's job, material prose that supplies evidence or explanation not already in the action, and a stem or field label that names only what that surface asks. Omit a redundant stem when the action already states the question clearly.",
    "Preserve authoritative learner_study_flow order, non-empty response-step actions, and all commissioned response capabilities."
  ].join("\n");

  var INSTRUCTION_PARAGRAPH_SHAPE = [
    "Instruction paragraphs: when a learner-facing task instruction — especially a response-step or reconsideration action — carries more than one short idea, organise it into short, purposeful paragraphs separated by Markdown blank lines.",
    "Keep a concise single paragraph when the instruction is short. Do not impose arbitrary paragraph lengths, compulsory headings, or bullet stacks for ordinary instructions."
  ].join("\n");

  var HEADING_DISTINCTNESS = [
    "Heading economy: do not repeat the same learner-facing heading text for an activity, a material title, and a selection or item prompt within the same Practice resource when one of them already names the work.",
    "Prefer distinct titles that reflect each layer's role (activity job, material content, specific decision). Preserve meaningful semantic structure and accessible labels; do not invent empty or generic headings to satisfy a template."
  ].join("\n");

  var EDITORIAL_ECONOMY = [
    "Editorial economy: favour concise, purposeful explanations and feedback proportionate to the commissioned activity and its place in the Learning Journey. Prefer one clear treatment of a concept or misconception over restating it in the preamble, an available note, and post-attempt feedback.",
    "Preserve conceptual scaffolding, worked examples on distinct operands, diagnostic feedback, and disciplinary reasoning. Do not impose arbitrary word limits and do not strip educationally valuable support merely for brevity."
  ].join("\n");

  function buildEpisodePlanPrompt(context) {
    var ctx = context && typeof context === "object" ? context : {};
    var title = asTrimmed(ctx.title);
    var audience = asTrimmed(ctx.audience);
    var purpose = asTrimmed(ctx.purpose);
    var priorLearning = asTrimmed(ctx.priorLearning);
    var journeyContext = asTrimmed(ctx.journeyContext);
    var dependencies = asTrimmed(ctx.dependencies);
    var durationMinutes =
      typeof ctx.durationMinutes === "number" && isFinite(ctx.durationMinutes) && ctx.durationMinutes > 0
        ? Math.round(ctx.durationMinutes)
        : null;
    var outcomes = Array.isArray(ctx.authoritativeOutcomes) ? ctx.authoritativeOutcomes : [];
    var requiredLearnerArtefacts = Array.isArray(ctx.requiredLearnerArtefacts)
      ? ctx.requiredLearnerArtefacts
      : [];
    var grammarSummary = asTrimmed(ctx.grammarSummary);

    var inputs = [];
    if (title) inputs.push("- Component title / focus: " + title);
    if (audience) inputs.push("- Learners / audience: " + audience);
    if (purpose) inputs.push("- PURPOSE / FOCUS: " + purpose);
    if (durationMinutes != null) {
      inputs.push(
        "- Authoritative allocated duration: " +
          durationMinutes +
          " minutes. Treat that commissioned total as a pedagogical planning constraint when choosing activity grain and beat load. Do not emit activities[].duration_minutes (DLA owns per-activity duration; assembly writes the commissioned total when activities leave it unset). Do not turn the commissioned minutes into pace targets in learner-facing prose."
      );
    } else {
      inputs.push(
        "- Authoritative allocated duration: not specified in structured commission metadata. Calibrate scope to the commissioned purpose and outcomes. Do not invent activities[].duration_minutes at Episode Plan shell stage."
      );
    }
    if (priorLearning) inputs.push("- Prior learning established: " + priorLearning);
    if (journeyContext && journeyContext !== priorLearning) {
      inputs.push("- LEARNING JOURNEY CONTEXT: " + journeyContext);
    }
    if (dependencies) inputs.push("- EDUCATIONAL DEPENDENCIES: " + dependencies);
    if (!inputs.length) inputs.push("- Use the commission supplied with this step.");

    var outcomeBlock = [
      "AUTHORITATIVE COMMISSIONED LEARNING OUTCOMES",
      "Every authoritative learning outcome is preserved verbatim in learning_outcomes[] and mapped on at least one activity. Never discard, omit, invent, or rewrite outcomes.",
      "You may map multiple compatible authoritative outcomes onto one cohesive activity, or separate outcomes into distinct activities where the performances differ."
    ];
    if (outcomes.length) {
      outcomeBlock.push("Authoritative outcomes:");
      outcomes.forEach(function (lo) {
        if (!lo) return;
        outcomeBlock.push("- `" + asTrimmed(lo.id) + "`: " + asTrimmed(lo.statement));
      });
    } else if (!ctx.commissionNativeLoBound) {
      outcomeBlock.push(
        "No upstream learning_outcomes capture is embedded yet. Read the commissioned outcomes from this conversation, preserve those statements verbatim, and map all of them."
      );
    }

    var artefactBlock = "";
    if (requiredLearnerArtefacts.length) {
      var artefactLines = [
        "Shared Learner Artefact Obligation",
        "Downstream stages bind learner-owned work for these elicitations. Provide a genuine performance opportunity. Do not emit response_fulfilment at this stage."
      ];
      requiredLearnerArtefacts.forEach(function (art) {
        if (!art || typeof art !== "object") return;
        var eid = asTrimmed(art.elicitationId || art.elicitation_id);
        var aid = asTrimmed(art.artefactId || art.artefact_id);
        var artTitle = asTrimmed(art.title);
        if (eid || aid || artTitle) {
          artefactLines.push(
            "- " +
              (eid ? "elicitation_id `" + eid + "`" : "artefact") +
              (aid ? " (" + aid + ")" : "") +
              (artTitle ? " — " + artTitle : "")
          );
        }
      });
      artefactBlock = artefactLines.join("\n");
    }

    return joinSections([
      MARKER +
        ".\n\nYou design the Practice Episode Plan for this commissioned episode: activity grain, archetype, and grammar-legal beats. The Learning Journey, when present, already owns purpose, progression across components, outcomes, duration, and continuity. You do not reconstruct that macro design.",
      inputs.concat(["", outcomeBlock.join("\n"), artefactBlock]).filter(Boolean).join("\n"),
      [
        "Local design serves the commissioned capability. Standalone practice, with no journey context, still needs a coherent episode a learner can enter.",
        "Choose grammar-legal beats because the episode needs those functions. Rising intellectual demand is appropriate when the commission requires it. Do not add beats to fill a lesson template.",
        "Scaffolding, prior-knowledge activation, misconception-sensitive feedback, reconsideration, and transfer are available as later study-flow steps or as the component closure. Do not add beats solely to create those sections.",
        "When the learner's performance in an evaluate activity is a defended or refined judgement, the evaluative beat carries that performance. Do not add a second activity only to satisfy the grammar.",
        workloadLines()
      ]
        .filter(Boolean)
        .join("\n\n"),
      [
        "Own activity structure, outcome-to-activity grouping, archetype selection, and episode_plan.archetype with episode_plan.beats.",
        "Do not emit activities[].duration_minutes. Per-activity duration is a DLA-owned field; the shell validator rejects it at Episode Plan stage. Retain the authoritative commissioned duration only as a planning constraint for grain and load. Assembly writes the commissioned total onto the learning sequence when activities leave duration unset; do not invent a per-activity split here.",
        grammarSummary
      ]
        .filter(Boolean)
        .join("\n\n"),
      [
        "Do not write learner_task, expected_output, activity_preamble, cognition fields, learner_study_flow, materials, page briefing, a knowledge summary, or a learning sequence.",
        "Do not re-teach the preceding component. Do not restate the journey purpose as a lesson overview.",
        "Leave DLA-owned fields as the em dash placeholder. required_materials is [] and materials is []. Do not include duration_minutes, grouping, support_note, purpose, or other DLA cognition fields on activities[].",
        "Do not emit sections[], learning_sequence, or assessment_check."
      ].join("\n"),
      [
        'Top-level keys: artifact_type "page", schema_version "2.0.0", product_id "practice", page_kind "practice", title, audience, page_profile { profile_type: "learner" }, assembly_state { enriched_by: ["episode_plan"], current_stage: "episode_plan" }, page_synthesis {}, learning_outcomes[], episode_plans[], activities[], source_artefacts[], generation_notes.validation with activity_coverage "shell_only", material_coverage "pending_gam", episode_plan_attachment "attached", self_containment "shell_only", schema_compliance "episode_plan_boundary", known_issues [].',
        "Every activities[] entry pairs 1:1 by activity_id with episode_plans[], agrees on episode_plan, and carries matching learning_outcome_ids and mapped_learning_outcome_ids."
      ].join("\n"),
      "Pre-output grammar self-check: before emitting JSON, verify every activity's beats against its archetype's requiredBeats, every requiredGroups entry (including evaluative_core for every evaluate activity), monotonic phase and precedes ordering, and allowedTerminalBeats."
    ]);
  }

  function buildDesignLearningActivitiesPrompt() {
    return joinSections([
      MARKER +
        ".\n\nYou design the local instructional choreography of each activity in the authored Episode Plan. You fulfil that plan. You do not enlarge it and you do not redesign the Learning Journey.",
      [
        "The Episode Plan is authoritative for activity_id, archetype, beats, and outcome ids.",
        "The commission is authoritative for outcomes, evidence, duration, and any earlier learner work.",
        "Consume beats as given. Do not replan them."
      ].join("\n"),
      [
        "learner_study_flow is the local choreography. Place explanation, evidence, a worked example, the response, scaffolding, feedback, and reconsideration where this episode needs them. Do not force attempt-before-explanation. Do not force explanation-before-attempt.",
        "Scaffolding is a scaffold step or an available step, open where the learner needs it.",
        "Prior-knowledge activation is an action, and a short available material when needed, at the point of use. Do not write a generic prior-knowledge essay.",
        "Misconceptions may be treated by anticipatory explanation, conceptual contrast, a worked example on a different operand, or the evidence that is selected, as well as by feedback after the response. That earlier treatment must not state the answer to the learner's own task.",
        "Formative feedback on the learner's own response is post-attempt prose, or the feedback already encapsulated in a native selection.",
        "Reconsideration is a further response on an existing surface when the episode needs one. A native selection that already retries inside the same material does not need a separate reconsideration step.",
        "Transfer inside this episode is a response step with disclosure independent_transfer_attempt, and only when the Episode Plan selects it. Otherwise the component closure will carry the handoff. Do not commission a transfer prompt to satisfy a default.",
        "These functions are optional steps. They are not required headings.",
        INSTRUCTIONAL_DISTINCTNESS,
        INSTRUCTION_PARAGRAPH_SHAPE,
        HEADING_DISTINCTNESS,
        EDITORIAL_ECONOMY,
        workloadLines()
      ]
        .filter(Boolean)
        .join("\n\n"),
      [STUDY_FLOW_RULES, "", RESPONSE_REPERTOIRE, "", FEEDBACK_RULES, "", EARLIER_WORK_DLA].join("\n"),
      [
        "Do not write material bodies. Do not write page_synthesis.",
        "Do not generate generic cognition sentences. Omit reasoning_orientation, prior_knowledge_activation, self_explanation_prompt, and transfer_or_application_task unless the Episode Plan's beat requires that specific prose and the study-flow action does not already carry it.",
        "Do not require an intellectual_coherence_bridge on every activity.",
        "Do not commission transfer_prompt, peer-feedback composition, or a revision triad unless the Episode Plan or the commission requires them.",
        "expected_output describes the quality of the evidence for designers. It must not disclose the answer the learner has to establish. It is not a second learner instruction.",
        "Do not reveal answer-key particulars in learner_task, action, or pre-attempt materials when the learner must establish them. A worked example on a different operand may appear on an available step before the response.",
        "Commission material purpose and specification so GAM can author bodies that complement the step action rather than repeating it.",
        "When a material must present exact bivariate observations as a figure, commission a data_table (or equivalent) whose specification requires the structured scatterplot. If the pedagogical form is a line graph or connected time-series, the specification must require connected points (connect_points) on that structured plot; otherwise leave observations unconnected.",
        "For multi-series lines, grouped/stacked bars, histograms, or multi-panel empirical figures, commission the empirical catalogue kind (chart.line, chart.bar, chart.histogram, figure.panel) so GAM can emit a sibling figure object.",
        "For analytical diagrams (supply–demand, frontiers, piecewise/nonlinear relationships, shaded regions), commission diagram.axes so GAM emits a sibling figure with evaluator-derived intersections and equivalents.",
        "For interactive prediction–manipulation–explanation activities, commission model.interactive (parameters, figure, readouts, mode task|exploratory). Do not reveal answers through readouts or annotations when disclosure rules require withholding."
      ].join("\n"),
      [
        "Return the page enriched at this stage. Preserve activity_id, episode_plan, and outcome ids.",
        "Required on every activity: learner_task, expected_output, and learner_study_flow.",
        "required_materials may be [] when the task needs no separate material.",
        "materials is [] at this stage. Do not put bodies on materials.",
        "Bind load-bearing production with response_fulfilment on an operational surface.",
        "For a selection cluster, declare response_fulfilment.contract_version 2 and response_items with stable item_ids. Do not split one selection into a response material and a separate feedback material.",
        "activity_preamble is optional local setup. Use it only when the learner needs a sentence the step actions do not already provide.",
        "Do not emit learning_sequence or page_synthesis."
      ].join("\n"),
      [
        "Every activity has a learner_study_flow that passes the rules in Authoring responsibilities.",
        "Every mapped outcome is addressed by the activity's production.",
        "Disciplinary claims are no stronger than the mapped outcome, the taught assumptions, and the evidence.",
        "A checklist, when commissioned, has at most 4 criteria."
      ].join("\n")
    ]);
  }

  function buildGenerateActivityMaterialsPrompt() {
    return joinSections([
      MARKER +
        ".\n\nYou realise the materials Design Learning Activities commissioned. You do not add steps, materials, or a new task, and you do not reteach the preceding component.",
      [
        "required_materials is the commission: material_id, material_type, purpose, specification, response_fulfilment, and evidence_requirement are binding.",
        "learner_study_flow is already authored. Do not reorder steps or rename ids.",
        "Authoritative shared source material, when supplied, is read-only evidence. Reproduce it. Do not invent observations, values, or quotations."
      ].join("\n"),
      [
        "Place answer-bearing prose for the learner's own operand only in a material whose step is post-attempt, unless that prose is option-specific feedback inside a selection material introduced on a response step.",
        "A worked example on a different operand belongs on the available step that introduces it.",
        "Feedback should help the learner see the likely misreading of that response. Keep feedback concise and misconception-sensitive. Do not add a standing misconceptions section.",
        FEEDBACK_RULES,
        INSTRUCTIONAL_DISTINCTNESS,
        INSTRUCTION_PARAGRAPH_SHAPE,
        HEADING_DISTINCTNESS,
        EDITORIAL_ECONOMY
      ].join("\n\n"),
      [
        "When required_materials is [], emit materials: [].",
        "When DLA commissioned a control-led chain plus one concise justification, realise that justification field and do not add further writing fields.",
        "Honour material_type, response_fulfilment, response_fields, and input_modality.",
        "Selection materials require a sibling selection object. body may hold a short stem only when that stem adds something the step action does not already say. Do not encode the form, the options, or the correct key only in Markdown.",
        "single_select uses options[] and optional correct_answer. multi_select uses optional correct_answers. matching uses left, right, and optional pairs.",
        "When response_fulfilment declares contract_version 2 and response_items, emit selection.contract_version 2 and items[] whose item_ids match exactly. Each item has its own prompt and its own key. An item without options inherits selection.options. Do not put correct_answer at the cluster level. feedback is a string, or an object keyed by option key whose values are strings or { text }. Unreadable feedback is rejected.",
        "Do not split a selection so that its option-specific feedback becomes a separate post-attempt material.",
        "Templates use **Label:** sections that match commissioned response_fields. Preserve math and text modalities. The colon is structural. Do not use discretionary bold, italic, or underline for emphasis in continuous prose.",
        "Table learner cells that the learner must complete stay blank.",
        practiceScatterplotAuthoringLine()
      ]
        .concat(practiceGuidedChecklistAuthoringLines())
        .concat([
          "Evidence materials are directly inspectable. Source-bound evidence is quoted or valued from the authoritative material. If that source is unavailable, say the source-bound requirement could not be fulfilled. Do not reconstruct it from memory and do not silently substitute a simulation. Label simulated evidence as simulated.",
          "A pre-attempt material must not state what the focal evidence proves. Interpretation belongs in the response or in post-attempt feedback.",
          "Material titles must not merely copy the activity title or the step action when a more specific content title is available.",
          EARLIER_WORK_GAM
        ])
        .join("\n"),
      [
        "Do not invent transfer_prompt, peer-feedback workspaces, reflection packs, or extra textareas.",
        "Do not invent dropdown-in-cell or checkbox-in-cell widgets.",
        "Do not write page_synthesis, study tips, or a page learner-resource closure block.",
        "Do not rewrite learner_task, expected_output, activity titles, required_materials, or learner_study_flow.",
        "Do not change activity order.",
        "Do not author a heading that names Transfer your learning. The learner meets the transfer task, when one was commissioned, as the action of its step."
      ].join("\n"),
      [
        'Partial page: artifact_type "page", schema_version "2.0.0", assembly_state.current_stage "gam", assembly_state.enriched_by includes "gam".',
        "activities[] with activity_id and materials[] only. One material per required material_id, same order, no orphans.",
        "Each material has material_id, material_type, title, body_format, body, and activity_id.",
        "Material ownership: every materials[] row MUST carry a non-empty activity_id that exactly matches its enclosing activities[].activity_id. Do not omit activity_id on material rows. Do not leave it null, blank, or inherited by position alone.",
        "Minimal canonical material-ownership shape:",
        "```json",
        "{",
        '  "artifact_type": "page",',
        '  "schema_version": "2.0.0",',
        '  "assembly_state": { "current_stage": "gam", "enriched_by": ["gam"] },',
        '  "activities": [',
        "    {",
        '      "activity_id": "A1",',
        '      "materials": [',
        "        {",
        '          "material_id": "A1-M1",',
        '          "material_type": "text",',
        '          "activity_id": "A1",',
        '          "title": "Inspect the evidence",',
        '          "body_format": "markdown",',
        '          "body": "Evidence prose for this activity."',
        "        },",
        "        {",
        '          "material_id": "A1-M2",',
        '          "material_type": "selection",',
        '          "activity_id": "A1",',
        '          "title": "Choose the reading",',
        '          "body_format": "markdown",',
        '          "body": "",',
        '          "selection": { "form": "single_select", "prompt": "Which reading fits?", "options": [{ "key": "a", "text": "A" }], "correct_answer": "a" }',
        "        }",
        "      ]",
        "    }",
        "  ]",
        "}",
        "```",
        'Ordinary materials use body_format "markdown" and a non-empty Markdown string. Guided-review checklists may use body_format "json" with review_mode "guided_criteria". Each criterion requires statement and a non-empty features array of { expected, repair } — not flat label/expected/repair. Selection uses a sibling selection object, not a JSON body.'
      ].join("\n"),
      [
        "Every commissioned id is present once. No new ids.",
        "Answer-bearing explanatory prose for the learner's own operand is on a post-attempt material. Selection keys and option feedback stay inside the selection introduced on the response step. Do not add a post-attempt or reconsideration material when that selection already submits, explains, and retries.",
        "Claims are no stronger than the commission and the evidence.",
        "A checklist has at most 4 criteria. Guided-criteria bodies must validate: statement required; features[] non-empty; each feature has expected and repair.",
        "Pre-emission consistency check: before emitting JSON, verify every activities[].activity_id is present, every materials[] row has a non-empty activity_id, and each material.activity_id exactly equals its enclosing activity's activity_id. Reject any material row that omits activity_id or points at a different activity."
      ].join("\n")
    ]);
  }

  function buildDesignPagePrompt() {
    return joinSections([
      MARKER +
        ".\n\nYou author the component title, an optional preamble, an optional closure, the editorial opening image, and activity-scoped visuals. Journey context is an input. You do not redesign the activities.",
      [
        "When journey context is present, the preamble connects this episode to the preceding learning and the closure hands forward where the commission names a successor. Neither restates the journey introduction, the outcome list, or the preceding exposition.",
        "When journey context is absent, the preamble may carry the purpose of the practice in ordinary sentences. It is not a second outcomes region.",
        "Omit a preamble that would only repeat the journey. Omit a closure that would only repeat the last feedback."
      ].join("\n"),
      [
        "Preamble and closure are component prose, not ceremony.",
        "Do not summarise the knowledge the activities are about to ask the learner to use.",
        "The closure comes after the work. It does not introduce a new problem or a study-tips list."
      ].join("\n"),
      [
        "Write a concise learner-facing title.",
        "page_synthesis may contain only preamble and closure. Each is a string or { body }. Empty and omitted are valid.",
        "editorial_opening_image is required at page root with decision generate. Include subject, context, caption_intent, alt_text as an empty string, and detailed_description. The image is decorative and text-free: no overlays, labels, titles, slogans, banners, or spoilers. Do not use decision skip. Do not place it inside visual_affordances.",
        "Visual rows, when warranted, are activity-scoped and anchor to an activity field or a material that exists. A page-scoped row may use region preamble or closure only when that prose is present, and its evidence anchor is page_synthesis.preamble or page_synthesis.closure. Preamble and closure stay optional: a figure does not make either one required. Prefer none when a figure would only repeat the prose. visual_affordances [] is valid.",
        "Follow the shared visual-affordance contract for row shape, recognised slots, and decision fields. Never invent slots such as materials-after-feedback.",
        "Visual commissioning economy: commission for normal content-column display (~650 CSS px / --learner-reading-width); prioritise legibility and visual economy; put explanatory prose beside the figure rather than packing long authored sentences into on-image text; prefer portrait or vertical organisation when it aids readability; use coherent multiple figures when one dense graphic would be unreadable."
      ].join("\n"),
      [
        "Do not author overview, learning_purpose, knowledge_summary, study_tips, or closing_paragraph.",
        "Do not author a knowledge summary in order to host a figure. Do not use region knowledge_summary. Do not cite page_synthesis.overview, learning_purpose, knowledge_summary, study_tips, or closing_paragraph.",
        "Do not regenerate activities, materials, learning outcomes, episode plans, or the learning sequence.",
        "Do not restate the outcome list."
      ].join("\n"),
      [
        'artifact_type "page", schema_version "2.0.0", product_id "practice", page_kind "practice", title, page_synthesis, visual_affordance_schema_version "38.4", activities_visual_review [], visual_affordances [], editorial_opening_image, assembly_state.current_stage "design_page", assembly_state.enriched_by includes "design_page".',
        "sections[] is omitted."
      ].join("\n"),
      [
        "Preamble and closure, when present, are specific to this episode.",
        "The editorial image does not teach the method or reveal an answer.",
        "Every visual row uses a recognised slot and an anchor that exists. An activity row anchors to that activity. A preamble or closure row anchors to that region only when the region is authored."
      ].join("\n")
    ]);
  }

  function buildLearningSequencePreservationBrief() {
    return "Practice workflows do not include Construct Learning Sequence. Regenerate this workflow. The learning sequence is assembled from the Episode Plan and each activity's learner_study_flow.";
  }

  function stageFromStep(step) {
    var canonical = asTrimmed(step && (step.canonical_step_id || step.canonicalStepId)).toLowerCase();
    var title = asTrimmed(step && (step.title || step.canonical_title || step.canonicalTitle)).toLowerCase();
    if (canonical === "step_design_learning_activities" || title.indexOf("design learning activit") !== -1) {
      return "dla";
    }
    if (canonical === "step_generate_activity_materials" || title.indexOf("generate activity material") !== -1) {
      return "gam";
    }
    if (canonical === "step_design_page" || title === "design page") return "design_page";
    if (
      canonical === "step_construct_learning_sequence" ||
      title.indexOf("construct learning sequence") !== -1
    ) {
      return "";
    }
    if (
      canonical === "step_design_episode_plan" ||
      title.indexOf("design episode plan") !== -1 ||
      title.indexOf("episode plan") !== -1
    ) {
      return "episode_plan";
    }
    return "";
  }

  function buildForStage(stage, context) {
    if (stage === "episode_plan") return buildEpisodePlanPrompt(context);
    if (stage === "dla") return buildDesignLearningActivitiesPrompt();
    if (stage === "gam") return buildGenerateActivityMaterialsPrompt();
    if (stage === "design_page") return buildDesignPagePrompt();
    if (stage === "learning_sequence") return buildLearningSequencePreservationBrief();
    return "";
  }

  return {
    MARKER: MARKER,
    SECTION_TITLES: SECTION_TITLES,
    stageFromStep: stageFromStep,
    buildForStage: buildForStage,
    buildEpisodePlanPrompt: buildEpisodePlanPrompt,
    buildDesignLearningActivitiesPrompt: buildDesignLearningActivitiesPrompt,
    buildGenerateActivityMaterialsPrompt: buildGenerateActivityMaterialsPrompt,
    buildDesignPagePrompt: buildDesignPagePrompt,
    buildLearningSequencePreservationBrief: buildLearningSequencePreservationBrief
  };
});
