/**
 * Sprint 58 Phase 3A — DLA partial page output contract.
 * Sprint 60 Phase A — Priority-1 instructional archetype planning guidance (production).
 * DLA-ACTIVITY-TITLE-1 — final learner-facing activities[].title ownership.
 */
(function (root, factory) {
  "use strict";
  var api = factory(root);
  if (typeof module !== "object" || !module.exports) {
    if (typeof root !== "undefined") {
      root.PRISM_LD_DLA_PAGE_ENRICH_CONTRACT = api;
    }
    return;
  }
  module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function (root) {
  "use strict";

  var facilitatedDeliveryMod = null;
  if (typeof require === "function") {
    try {
      facilitatedDeliveryMod = require("./dla-facilitated-delivery.js");
    } catch (_) {}
  }

  // Keep Interactive contract identity stable; Practice gating is via practiceProduct flag.
  var CONTRACT_VERSION = "78-DLA-WS-3";

  /**
   * S78-T-050 — ultra-short final silent P02 emit gate.
   * Reinforces the existing §10 P02 provider-row closure invariant; does not redefine it.
   */
  var DLA_P02_FINAL_SILENT_PRE_EMIT_GATE = [
    "FINAL SILENT PRE-EMIT CHECK (P02):",
    "Immediately before returning JSON, silently re-verify the P02 provider-row closure invariant and provider-role closure stated above (when evidence_decision.required is true, provider_material_ids must list at least one provider; every evidence_decision.provider_material_id → matching required_materials[] row with complete evidence_requirement; providers ⊆ task_input_material_ids when required is true; no teaching-only, explanatory-only, or explanatory-feedback row carries evidence_requirement unless it also supplies clearly distinguished directly inspectable evidence). Correct any inconsistency before emission. Emit only the corrected artefact — do not output checking or reasoning."
  ].join("\n");

  /**
   * S82 — generic operand sufficiency when downstream production requires transform without invention.
   */
  var DLA_OPERAND_TRANSFORM_SUFFICIENCY_COMMISSION =
    "S82 operand transform sufficiency: when learner_task, expected_output, or a bound response_fulfilment surface requires the learner to rewrite, reframe, transform, or otherwise reconstruct supplied particulars without adding information, every task-input operand commissioned in required_materials (including evidence-provider rows) must contain enough recoverable particulars in purpose and specification for that transformation. Do not commission label-only judgements, interpretations, or conclusions where the required transformed response depends on underlying particulars that are not supplied.";
  // Fallback only when parse-material cannot be required (browser before vNext load).
  // Must match lib/learner-renderer-vnext/parse-material.js MATERIAL_RENDERER_TYPES.
  var FALLBACK_PRESENTATION_MATERIAL_TYPES = Object.freeze([
    "text",
    "worked_example",
    "sample_output",
    "checklist",
    "analysis_table",
    "scenario",
    "decision_table",
    "modelling_note",
    "prompt_set",
    "comparison_table",
    "classification_table",
    "planning_table",
    "reference_table",
    "data_table",
    "impact_table",
    "figure",
    "template",
    "task_card",
    "transfer_prompt",
    "consolidation_summary",
    "selection"
  ]);

  function resolveTitleContract() {
    if (typeof module === "object" && module.exports) {
      try {
        return require("./ld-activity-title-contract.js");
      } catch (_) {}
    }
    var scope =
      root ||
      (typeof globalThis !== "undefined"
        ? globalThis
        : typeof window !== "undefined"
          ? window
          : {});
    return scope.PRISM_LD_ACTIVITY_TITLE_CONTRACT || null;
  }

  function listDlaPresentationMaterialTypes() {
    if (typeof require === "function") {
      try {
        var parseMaterial = require("./learner-renderer-vnext/parse-material.js");
        if (parseMaterial && Array.isArray(parseMaterial.MATERIAL_RENDERER_TYPES)) {
          return parseMaterial.MATERIAL_RENDERER_TYPES.slice();
        }
      } catch (_err) {}
    }
    var scope =
      root ||
      (typeof globalThis !== "undefined"
        ? globalThis
        : typeof window !== "undefined"
          ? window
          : {});
    var vnext = scope.PRISM_LEARNER_RENDERER_VNEXT;
    if (vnext && Array.isArray(vnext.MATERIAL_RENDERER_TYPES)) {
      return vnext.MATERIAL_RENDERER_TYPES.slice();
    }
    return FALLBACK_PRESENTATION_MATERIAL_TYPES.slice();
  }

  function buildDlaMaterialTypePresentationVocabularyBlock() {
    var tokens = listDlaPresentationMaterialTypes();
    return [
      "material_type is a presentation/rendering token, not a pedagogical or semantic label.",
      "Every required_materials[].material_type MUST be one of these supported presentation tokens: " +
        tokens.join(" | ") +
        ".",
      "Do not invent semantic type names such as comparison_examples, explanation, practice_problems, worked_process, problem_set, solution_framework, process_reference, interpretation_cases, or concept_explanation.",
      "Put the pedagogical job in purpose, specification, and instructional_archetype / archetype_plan. Choose the closest supported presentation form.",
      'Examples: mechanism explanation → material_type "text" plus mechanism_explanation archetype; worked process → "worked_example"; practice problems → "prompt_set"; solution framework → "template".',
      "Structured plots: when learners must inspect exact bivariate observations, commission a data_table (or equivalent evidence provider) whose purpose/specification requires a structured scatterplot with inline observations and an accessible data table. When the pedagogical form is a line graph or connected time-series (ordered observations joined in sequence), the specification MUST require connected points (connect_points) on that same structured plot — do not invent a separate chart type. When unconnected scatter observations are required, omit connect_points language.",
      "Empirical catalogue (closed vocabulary for GAM realisation): chart.scatter (legacy scatterplot), chart.line (multi-series), chart.bar (grouped|stacked), chart.histogram (frequency|frequency_density), figure.panel (shared|independent scales; require shared/comparable scales when direct comparison is educationally necessary). Commission the kind and scale mode in purpose/specification.",
      "Analytical catalogue (Sprint 110 M2): diagram.axes for theoretical curves, intersections, regions, reference lines, labels and arrows. Commission expression-defined relationships; require derived numerical equivalents from the evaluated model (not independently authored conflicting answers).",
      "Interactive catalogue (Sprint 110 M3): model.interactive for parameter-driven exploration and task-oriented investigation. Commission parameters, controls, figure binding, readouts, mode (exploratory|task), and whether persistence is opted in. Do not commission arbitrary simulation scripts."
    ].join("\n");
  }

  function activityTitleGuidanceBlock() {
    var titleMod = resolveTitleContract();
    if (titleMod && typeof titleMod.buildDlaActivityTitleGuidance === "function") {
      return titleMod.buildDlaActivityTitleGuidance();
    }
    return [
      "Learner-facing activity title (required on every activities[] row):",
      "- Emit activities[].title as the final concise name for the designed activity.",
      "- Normally use 3–7 words; prefer no more than 45 characters; never exceed 60 characters.",
      "- Name the actual topic, action, or learning experience — not the mapped learning-outcome statement.",
      "- Remain meaningful when heard without surrounding visual context.",
      "- Retain necessary disciplinary terminology.",
      "- Be distinct from every sibling activity title in this resource.",
      "- Create semantic distinctness rather than appending A1, A2, or other internal activity IDs.",
      "- Do not include internal activity IDs in learner-facing titles (as standalone tokens or uniqueness suffixes).",
      "- Do not truncate with terminal ellipses (... or …).",
      '- Do not use generic labels such as "Activity A1".',
      "- This title replaces any provisional Episode Plan shell title and must not be regenerated downstream."
    ].join("\n");
  }

  function buildInstructionalArchetypePlanningGuidance() {
    return [
      "Instructional archetype planning on required_materials (Sprint 60 production — Priority 1, extended Sprint 61-E01):",
      "",
      "Authoritative source of truth (per material row):",
      "- instructional_archetype",
      "- archetype_plan",
      "",
      "When a material’s pedagogical job genuinely matches one of the supported Priority-1 archetypes,",
      "emit instructional_archetype and a complete archetype_plan on that required_materials row:",
      "",
      "1) mechanism_explanation — teach how/why an effect is transmitted (intervening causal process)",
      "   archetype_plan must include:",
      '   - start (non-empty string)',
      '   - outcome (non-empty string)',
      "   - required_links (non-empty string array; each link is an intervening process step)",
      "",
      "2) process_walkthrough — teach an ordered expert process (physical, cognitive, or institutional)",
      "   archetype_plan must include:",
      '   - process_goal (non-empty string)',
      "   - stages (non-empty string array; at least two stages)",
      "",
      "3) mental_model_building — help the learner assemble a durable working model of a system",
      "   archetype_plan must include exactly this shape (planning skeleton only — not learner body):",
      '   - system (non-empty string)',
      "   - key_relationships (non-empty string array)",
      '   - governing_constraint (non-empty string)',
      "   - contrast: { state_a, state_b } (both non-empty strings)",
      "   Do NOT emit parts, predicted_effect, or System:/Relationships: rubric headings as plan fields.",
      "",
      "4) evaluation_judgement — help the learner apply explicit criteria to relevant evidence,",
      "   consider trade-offs or limitations, and reach a justified conclusion",
      "   Select evaluation_judgement only when the learner must apply explicit criteria to evidence,",
      "   consider limitations or trade-offs, and reach or defend a justified conclusion.",
      "   archetype_plan must include:",
      '   - question (non-empty string)',
      "   - criteria (non-empty string array; at least two criteria)",
      "   - evidence (non-empty string array; at least one entry)",
      "   - tradeoffs (non-empty string array; at least one limitation or trade-off)",
      '   - judgement_focus (non-empty string)',
      "   Do NOT select evaluation_judgement merely because:",
      "   - the activity asks a question;",
      "   - the learner must explain a concept;",
      "   - the learner must compare two items descriptively;",
      "   - the learner must list advantages and disadvantages;",
      "   - the activity uses an Evaluate learning-function label but does not require evidence-based judgement.",
      "   Do not confuse evaluation_judgement with mechanism_explanation (causal transmission),",
      "   process_walkthrough (ordered expert stages without criteria weighing),",
      "   or mental_model_building (durable system model + contrast states).",
      "",
      "Selection rules:",
      "- Choose the archetype per material (not once for the whole page).",
      "- A page may contain multiple materials using different Priority-1 archetypes.",
      "- Emit archetype fields only when the material’s pedagogical purpose genuinely matches.",
      "- Ordinary materials must omit instructional_archetype and archetype_plan.",
      "- material_type is presentation format; instructional_archetype is pedagogical function — keep them independent.",
      "- Do not invent unknown instructional_archetype values (supported Priority-1 IDs only in this contract).",
      "- Do not use workflow goal/title tokens or sprint test tokens as the selection signal;",
      "  selection is expressed only on required_materials rows."
    ].join("\n");
  }

  /**
   * Canonical assembler (Sprint 77). Phase D: sole live DLA normative authority
   * (Sprint 76 dual builders and dlaCanonicalAssembler rollback retired).
   */
  var DLA_CANONICAL_SECTION_IDS = [
    "role",
    "inputs",
    "sources",
    "production",
    "task_inputs",
    "commissioning",
    "evidence",
    "providers",
    "overlay",
    "output",
    "examples"
  ];

  var DLA_CANONICAL_SECTION_HEADINGS = {
    role: "## 1. DLA ROLE AND AUTHORITY",
    inputs: "## 2. INPUTS AND INHERITED DESIGN",
    sources: "## 3. SOURCES AND ATTACHMENTS",
    production: "## 4. LEARNER PRODUCTION",
    task_inputs: "## 5. TASK INPUTS",
    commissioning: "## 6. MATERIAL COMMISSIONING",
    evidence: "## 7. EVIDENCE DECISION",
    providers: "## 8. PROVIDER AUTHORING",
    overlay: "## 9. DOMAIN / WORKBOOK OVERLAY",
    output: "## 10. OUTPUT CONTRACT AND SHAPE",
    examples: "## 11. ILLUSTRATIVE EXAMPLES"
  };

  function normalizeDlaAssembleCtx(ctx) {
    var c = ctx && typeof ctx === "object" ? ctx : {};
    var overlayOn = c.workbookOverlay === true;
    var overlayText = String(c.overlayText || "").trim();
    return {
      workbookOverlay: overlayOn,
      overlayText: overlayOn ? overlayText : "",
      facilitatedDelivery: c.facilitatedDelivery === true,
      practiceProduct: c.practiceProduct === true,
      includeExamples: c.includeExamples !== false,
      productionSlot: String(c.productionSlot || "").trim(),
      commissioningSlot: String(c.commissioningSlot || "").trim(),
      outputSlot: String(c.outputSlot || "").trim()
    };
  }

  function buildDlaFacilitatedDeliveryContractBlock() {
    if (
      facilitatedDeliveryMod &&
      typeof facilitatedDeliveryMod.buildDlaFacilitatedDeliveryContractBlock === "function"
    ) {
      return facilitatedDeliveryMod.buildDlaFacilitatedDeliveryContractBlock();
    }
    return "";
  }

  function withHeading(id, body) {
    var heading = DLA_CANONICAL_SECTION_HEADINGS[id];
    var text = String(body || "").replace(/^\n+|\n+$/g, "");
    return text ? heading + "\n\n" + text : heading;
  }

  function buildDlaSectionRole() {
    return withHeading(
      "role",
      [
        "DLA commissions learner activities and required materials on a partial v2 page artefact for DLA-owned fields only.",
        "Episode Plan owns the inherited instructional plan: mapped learning outcomes as given, beat order, and page-level archetypes. Do not replan those.",
        "DLA owns learner production design for those mapped outcomes (expected_output and learner_task).",
        "GAM owns material bodies and executability. Do not write materials[].body or any GAM material body content.",
        "Do not return a full-page replay. Do not emit standalone learning_activities artefacts."
      ].join("\n")
    );
  }

  function buildDlaSectionInputs() {
    return withHeading(
      "inputs",
      [
        "You are provided with learning_outcomes and episode_plans (authoritative ordered instructional-function beats from upstream Episode Plan), and optionally knowledge_model or learning_content.",
        "Consume mapped learning outcomes and episode_plans beat order as given. Populate obligations per beat; do not reconstruct function_sequence or infer primary_archetype from LO alone.",
        "Do not replan beats, page-level archetypes, function sequences, or cross-activity session arc."
      ].join("\n")
    );
  }

  function buildDlaSectionSources() {
    return withHeading(
      "sources",
      [
        "Before designing activities, inspect material attached or introduced in this Copilot conversation. Classify each attachment as supporting knowledge, learner evidence, or both. Inventory the source units actually available (titles, documents, sections, datasets, passages, or other identifiable units). Do not invent related but unattached works. Do not reconstruct unavailable sources from model memory.",
        "If attachments are learner evidence, make that material central to activities whose disciplinary purpose is to analyse, interpret, compare, classify, evaluate, or draw conclusions about it. Use provenance conversation_attachment; name inventoried units in purpose, specification, or processing_notes; require directly inspectable excerpts, quotations, or values—not summary packs, thematic summaries, or extract references alone. Do not substitute generic simulations, teaching-only examples, pre-interpreted observations, or generated viewpoints without underlying source evidence. Later evidence-dependent activities concerning that same material should continue with conversation_attachment unless DLA states an explicit pedagogical reason why generated evidence is necessary.",
        "Orientation/prerequisite teaching may remain source-free. Supporting-knowledge attachments may inform teaching specs without becoming evidence_requirement providers. system_generated_simulation remains valid for genuinely different evidential needs or when no suitable source material is available. Mixed attached excerpts and generated viewpoints must be separate providers with honest provenance; provider_material_ids lists both.",
        "If no learner-evidence material is available: continue with normal system-generated evidence decisions; do not fail ordinary workflows; do not invent primary/copyrighted/proprietary source content; do not force irrelevant attachments into activities. Known boundary: Prism cannot read Copilot attachment bytes and does not persist uploads; exact excerpt-to-file verification is out of scope.",
        "If learner-evidence material is present, optionally record generation_notes.learner_evidence_attachments { present: true, role: \"learner_evidence\"|\"supporting_knowledge\"|\"both\", inventoried_units: [\"...\"] } — DLA-local, optional, backward-compatible; omit when no learner-evidence attachments apply."
      ].join("\n")
    );
  }

  function buildPracticeWorkloadProductionOverrides() {
    return [
      "Practice workload gate (promptRoute practice — overrides Interactive-default mandates in this section):",
      "- Minimise typing, not thinking. Prefer control-led reasoning with one concise independent justification over extended typed explanations of work learners could perform through controls.",
      "- Preferred compound pattern (Sprint 101G): a small connected set of native selection decisions that establish a meaningful reasoning chain, plus ONE concise justification field when defending the judgement is educationally important; feedback addressing misconceptions; purposeful reconsideration — not a mandatory extra writing exercise.",
      "- Avoid commissioning an extended written response when structured decisions + a short justification can elicit the same disciplinary performance. Extended writing remains valid when producing a sustained argument/explanation is itself the LO.",
      "- Do not multiply response fields to satisfy separate contract clauses when one coherent surface already evidences the same mathematical judgement.",
      "- S78-WS-3 diagnostic review (Practice): do NOT mandate a checklist for every production activity. When open production needs criterion-based self-evaluation, commission a small number of function-proportionate criteria (no arbitrary minimum criterion count; hard max 4) aimed at the explanatory relationship and consequential gaps — not one criterion per selected option. Omit checklist when selections alone provide determinate check or no open production needs criterion-based review.",
      "- S78-T-041 transfer / peer-feedback (Practice): do NOT mandate a culminating transfer_prompt, peer-feedback composition, or fixed multi-part production pack. Commission transfer or peer feedback only when the commission specification, authored Episode Plan beats, or mapped learning outcomes explicitly require them.",
      "- Evidence-driven revision (Practice): when revision is an intended outcome, prefer reconsideration of the relevant decision or the single justification field over a full initial→changed→revised triad plus separate peer/transfer fields. Use the triad only when the commission or LO explicitly requires process-visible metacognition.",
      "- intellectual_coherence_bridge (Practice): optional — use when a brief hinge helps; do not require bridge-every-activity ceremony.",
      "- Cognition/scaffold fields (Practice): conditional on authored Episode Plan pedagogical functions — include only when warranted by the beats and task; omit ceremonial stacks.",
      "- Materials obligation (Practice): preserve material obligations arising from selected Episode Plan beats, evidence providers, or learner response surfaces; permit valid activities without dedicated materials (required_materials: []) when the authored task and pedagogical functions do not require separate materials.",
      "- Preserve constructive alignment, mathematical reasoning depth, evidence requirements, discovery-sequence protection, S78-DP warrant, purposeful feedback, and the ability to commission substantial writing, revision, transfer or peer feedback when genuinely required.",
      ""
    ].join("\n");
  }

  function buildDlaSectionProduction(ctx) {
    ctx = normalizeDlaAssembleCtx(ctx);
    var revisionLine = ctx.practiceProduct
      ? "Evidence-driven revision observability (Practice-gated): when revision of an interpretation is an intended learning outcome (mapped LO, commission, or explicit revision beat), prefer one integrated improved explanation / defence field that records the revised judgement. Do not automatically commission separate fields for (1) initial thought (2) what changed (3) new conclusion plus peer feedback and transfer. Use a multi-field revision triad only when the commission or LO explicitly requires process-visible metacognition. Omit revision production where revision is not an intended outcome."
      : "Evidence-driven revision observability: when revision of an interpretation is an intended learning outcome (mapped LO or learner_task requires revising an initial interpretation/prediction/judgement, or the episode_plan includes a revision beat), use existing response workspaces or self_explanation_prompt so the learner records a concise debrief: (1) what they initially thought, (2) what evidence or reasoning challenged or confirmed that view, and (3) what they now conclude and why. Do not add new interaction controls, extra activities or assessment requirements. Omit this structure where revision of an initial judgement is not an intended outcome.";
    var diagnosticLine = ctx.practiceProduct
      ? "S78-WS-3 diagnostic review (Practice-gated): do not mandate a checklist for every production activity. When criterion-based self-evaluation is warranted, commission at most one checklist with diagnostic_review.covers_response_material_ids covering the load-bearing response surfaces in scope; use function-proportionate criteria (no arbitrary minimum criterion count; hard max 4). Study/read/model-only and guided-only activities do not trigger review."
      : "S78-WS-3 diagnostic review: when an activity requires substantive independent learner production (load-bearing productionKinds and not guided-only), commission exactly one checklist row with diagnostic_review.covers_response_material_ids equal to every response_fulfilment material_id on the activity; 3–4 diagnostic criteria in specification (hard max 5). Study/read/model-only and guided-only activities do not trigger this requirement.";
    var transferLine = ctx.practiceProduct
      ? "S78-T-041 culminating transfer production (Practice-gated): optional. Commission compact transfer/application or peer-feedback production only when the commission specification, authored Episode Plan beats, or mapped LOs explicitly require it. Do not invent transfer, peer-feedback, or uncommissioned production packs to satisfy Interactive defaults. When transfer is commissioned, keep it distinguishable from the principal task and honour S78-DP."
      : "S78-T-041 culminating transfer production: where pedagogically appropriate to the learning design, the culminating/final activity MUST commission a compact learner-facing transfer/application production that requires the learner to use the page's core learning in a meaningfully changed or less familiar surface context. The transfer task must be distinguishable from the activity's principal task: apply the same knowledge, method or evaluative judgement to a meaningfully different claim, audience, purpose, decision, representation or context. Do not repeat the same stimulus with essentially the same intellectual demand (for example, critiquing and rewriting the same claim twice). Where the resource claims independent transfer, the task must require a new application, construction or judgement not already answered by preceding examples or post-attempt feedback. Transfer distance may be near or far depending on the LO — a completely different discipline is not required. Reusing an underlying dataset or investigation is acceptable when the new task requires a genuinely different application. A short new claim or scenario is sufficient; do not introduce unnecessary datasets, complexity or subject knowledge. Prefer required_materials type transfer_prompt (optionally paired with transfer_or_application_task), or template with response_fulfilment when a structured multi-field transfer workspace is required. The transfer must require learner production (identify, formulate, apply, interpret, or produce a response) — not mere reading, recap, or generic reflection. It must not introduce new teaching required to complete the task; must honour S78-DP and taught model-class boundaries; and must remain distinct from page_synthesis.study_tips / page learner-resource closure (consolidation only). Do not treat Study tips as the transfer task. When evidence_decision.required is true with separate_provider, commission inspectable particulars on scenario or task_card—not on transfer_prompt. Omit transfer only when the episode design has no transfer/application intent. Do not mandate an additional transfer task for every Interactive.";
    var bridgeLine = ctx.practiceProduct
      ? "intellectual_coherence_bridge (Practice-gated): optional concise hinge when useful. Do not require bridge-every-activity ceremony."
      : "intellectual_coherence_bridge REQUIRED on every activity including A1: concise cumulative-sequence prose distinct from activity_preamble. A1 connects page orientation/learning purpose/prior knowledge to the first activity (no preceding-activity reference). A2+ carries prior learning, reasoning, evidence, production or capability into the current demand. Forbid scheduling-only or Activity-N-follows-Activity-M text.";
    var cognitionLine = ctx.practiceProduct
      ? "Include required DLA-owned fields learner_task and expected_output; activity_preamble and optional cognition/scaffold fields (reasoning_orientation, prior_knowledge_activation, self_explanation_prompt, intellectual_coherence_bridge) only when warranted by the authored pedagogical functions."
      : "Include DLA-owned instructional fields such as learner_task, expected_output, activity_preamble, intellectual_coherence_bridge, and DLA-owned cognition/scaffold fields (reasoning_orientation, self_explanation_prompt, etc.).";
    var parts = [];
    if (ctx.practiceProduct) {
      parts.push(buildPracticeWorkloadProductionOverrides());
    }
    parts = parts.concat([
      "Define the learner production obligation (expected_output and learner_task intent). Completing it must require every load-bearing operation needed to demonstrate the mapped LO. A supporting check must not substitute for the operation the mapped LO requires. If completed perfectly, would the work demonstrate every load-bearing mapped-LO operation? If not, redesign production before commissioning materials.",
      "expected_output is quality-threshold prose describing what good evidence of the production looks like — not completion labels.",
      "Discovery-sequence protection (learner-facing expected_output / What to produce): when the activity requires the learner to derive, calculate, reconstruct, classify, bound, or otherwise establish case-specific conclusions from inspectable evidence, expected_output must specify the reasoning moves, evidence use, and response-quality characteristics without disclosing those derived conclusions, numeric results, corrected values, completed intervals, classifications, culprits, or other answer-key particulars. learner_task and activity_preamble follow the same bound for discoveries the learner must establish independently. Preserve separate worked examples on distinct data, post-attempt feedback, diagnostic checklists, and model reasoning released after independent production. Post-attempt worked solutions and verified feedback for the learner's own pending task must be commissioned as sample_output or clearly marked feedback (open with 'Reveal after…' / 'Review after…' / 'Release after…') — not as ordinary pre-task teaching text that completes the same cases the learner must establish. Distinct-data worked_example modelling remains allowed before the attempt. This is not a blanket ban on stating answers — only on premature disclosure that collapses the intended discovery sequence.",
      "Conditional attempt-before-complete-explanation: when the learning design explicitly relies on prediction, investigation, conceptual construction or revision, give learners a meaningful opportunity to attempt the relevant reasoning before commissioning the complete explanation, formal derivation or finished conceptual destination. Prefer Prediction → Investigation → Learner explanation → Formal explanation/feedback → Revision. Retain prerequisite knowledge, essential task guidance, and direct instruction or worked modelling where that is the intended pedagogy. Preparatory scaffolding and task framing may precede the attempt; they must not substitute for the completed explanation learners are meant to construct. Do not force this pattern on activities that are not prediction-, investigation-, construction- or revision-led.",
      revisionLine,
      "S78-WS-1 response fulfilment binding: every load-bearing learner production obligation must be explicitly bound to ≥1 commissioned learner response surface in required_materials[] via structured response_fulfilment on a row whose material_type can render an operational input surface for that production (table-family / template / prompt_set / task_card surfaces, selection materials for discrete choose/classify judgements, or existing ordering workspace). Study/read/verify/checklist-only steps are not load-bearing production.",
      "S78-WS-2 model/practice independence: when a worked_example or modelling_note supports a subsequent independent procedural attempt on a task operand, the model row MUST carry practice_independence.attempt_operand_material_ids and its specification MUST require a distinct model operand that does not disclose or substantially complete the bound attempt operand(s). Guided-practice-only steps do not trigger this binding.",
      diagnosticLine,
      "S78-DP disciplinary warrant: learner_task, expected_output, activity_preamble, and required_materials specifications must not commission a stronger disciplinary conclusion than the mapped LO, taught model class, and intended assumptions warrant. Commission the learner operation at accurate strength (derive/solve/verify candidate or feasible results; interpret within stated conditions) rather than unscoped establishment language when sufficiency or generality is not taught. For interpretive productions, one short scope bound is enough — do not force legalistic caveats on every activity. Omit advanced theory freely; do not upgrade the strength of what remains.",
      transferLine,
      bridgeLine,
      cognitionLine,
      "",
      activityTitleGuidanceBlock()
    ]);
    if (ctx.facilitatedDelivery) {
      var facilitatedBlock = buildDlaFacilitatedDeliveryContractBlock();
      if (facilitatedBlock) parts.push("", facilitatedBlock);
    }
    if (ctx.productionSlot) parts.push("", ctx.productionSlot);
    return withHeading("production", parts.join("\n"));
  }

  function buildDlaSectionTaskInputs() {
    return withHeading(
      "task_inputs",
      "Decide whether separate task operands/stimuli are required. A task input is the particular content upon which the learner performs the required operation (solve, calculate, classify, diagnose, analyse, compare, interpret, evaluate, transform, or construct from supplied particulars) when not already fully contained in learner_task. Set task_material_decision. If separate_inputs_required is true, commission those operands in required_materials and list only their material_ids in task_input_material_ids. If false, ids must be empty; teaching/model/workspace/scaffold may still be commissioned. Roles (not type-absolute): operand/stimulus = problem, case, data, values, source, passage, object or other particulars acted upon; model = shows how; workspace = place/structure to record or manipulate, including blank tables; scaffold = prompts, supports or checks. An operand may also be an already-formed object or state this activity’s operation acts on when the system must supply it. Recording work in a workspace does not make the workspace the operand. The learner’s own prior-activity product is not a new GAM commission. Used during the activity ≠ automatically a task input. Absence test: if removing it leaves the learner without the particulars needed to operate, it is a task input; if they lose only an example of how, a place to write, guidance, or a checklist, it is not. Listing a task input does not set evidence_decision.required; P01 and P02 remain independent."
    );
  }

  function buildDlaSectionCommissioning(ctx) {
    ctx = normalizeDlaAssembleCtx(ctx);
    var transferCommission = ctx.practiceProduct
      ? "S78-T-041 (commissioning, Practice-gated): commission transfer_prompt, peer-feedback composition, or Evaluate-style packs ONLY when the commission specification or mapped LOs explicitly require them. Do not add them by default on the culminating activity."
      : "S78-T-041 (commissioning): on the culminating/final activity, when transfer/application is pedagogically appropriate, commission compact transfer/application production via transfer_prompt OR template with response_fulfilment (changed context, same core learning). The commissioned transfer must be distinguishable from the activity's principal task — same knowledge/method/judgement on a meaningfully different claim, audience, purpose, decision, representation or context; do not reuse the same stimulus with essentially the same intellectual demand. Do not commission a transfer whose answer is already given by earlier examples or post-attempt feedback. Transfer distance may be near or far depending on the LO. Reusing an underlying dataset or investigation is acceptable when the application is genuinely different; a short new claim or scenario is enough. purpose/specification must require learner production without a worked answer and without new teaching. If evidence_decision.required is true with separate_provider, the inspectable evidence provider must be a distinct scenario or task_card row—not transfer_prompt and not the response template; do not attach evidence_requirement to transfer_prompt. transfer_prompt is not consolidation_summary, not Study tips, and not a second worked example. Earlier non-culminating activities may omit transfer_prompt when transfer is not required by their episode beats. Do not mandate transfer for every Interactive.";
    var selectionPairLine = ctx.practiceProduct
      ? "- selection_choose: use material_type \"selection\" with selection.form single_select | multi_select | matching for discrete closed judgements. Prefer a connected selection cluster that establishes a meaningful decision chain (control-led reasoning). When defending the judgement is educationally important, commission ONE concise independent template/text justification field that asks for a specific explanatory relationship — not a restatement of selected labels, and not a separate textarea per subclaim, review stage, or evidence bullet. When articulation is not required, selections alone may suffice. Do not commission extended free-text when the control+justification pattern can elicit the same performance."
      : "- selection_choose: use material_type \"selection\" with selection.form single_select | multi_select | matching for discrete closed judgements (e.g. whether a claim's stated evidence supports its conclusion). Prefer this over analysis_table essay cells when the intellectual operation is classification/discrimination rather than free prose. Pair with a separate brief text/math template when articulation is still required.";
    var diagnosticCommission = ctx.practiceProduct
      ? [
          "Diagnostic review commissioning (S78-WS-3 — Practice-gated; optional object on checklist rows only):",
          "- Do not require diagnostic_review on every production activity.",
          "- When commissioned, match focused criteria to the selected pedagogical function without arbitrary minimum counts (typically 1–3 criteria, hard max 4) aimed at the explanatory relationship and consequential gaps — not one criterion per selected option label.",
          "- When commissioned, diagnostic_review.covers_response_material_ids must list the load-bearing response_fulfilment material_ids in scope for that review.",
          "- At most one checklist row per activity may carry diagnostic_review.",
          "- Checklist specification should name distinct diagnostic quality dimensions proportionate to the task (hard max 4; no arbitrary minimum count); avoid restating the same distinction across criteria.",
          "- Checklist rows MUST NOT carry response_fulfilment.",
          "- Do NOT write learner-facing criterion questions, why-it-matters prose, feature lists, or repair actions — GAM owns those.",
          "- Omit diagnostic_review when selections already provide determinate check and no open production needs criterion-based self-evaluation, or when only guided-practice scaffolding applies."
        ].join("\n")
      : [
          "Diagnostic review commissioning (S78-WS-3 — optional object on checklist rows only; required when substantive independent production exists):",
          "- diagnostic_review.covers_response_material_ids: non-empty array of material_id strings; set MUST equal every required_materials[] row carrying response_fulfilment on this activity.",
          "- Exactly one checklist row per triggered activity may carry diagnostic_review.",
          "- Checklist specification MUST name 3–4 diagnostic quality dimensions covering the bound production (hard max 5); must support criterion-specific correction — not generic tick-box completion.",
          "- Checklist rows MUST NOT carry response_fulfilment.",
          "- Do NOT write learner-facing criterion questions, why-it-matters prose, feature lists, or repair actions — GAM owns those.",
          "- Omit diagnostic_review when no substantive independent production is commissioned or when only guided-practice scaffolding applies."
        ].join("\n");
    var templateEconomy = ctx.practiceProduct
      ? "S78-T-042 (commissioning, Practice economy / control-led justification): when a structured template is warranted beside a selection cluster, commission ONE concise **Label:** justification field that asks for a specific explanatory relationship, inference or defence. Prefer that single justification over separate labels for every subclaim, evidence bullet, revision stage, peer message and transfer. Do not invent labels that restate selection judgements already captured. Substantial multi-field proofs remain valid when the LO requires them."
      : "S78-T-042 (commissioning) structured learner workspace fidelity: when a required material is intended as a structured learner-response workspace (stepped solution/derivation scaffold, multi-field response form, labelled working sequence, or similar), commission material_type template (or an appropriate table-family type when the learner genuinely completes rows/columns). purpose must name the operational response surface; specification MUST require a parseable structured body shape — not a sequence of standalone bold prose labels that merely describe where responses ought to go. For template: specification MUST require successive sections authored as **Label:** (bold label with trailing colon) so each label binds to a learner response location in order. For comparison/diagnostic/completion tables: keep table-family material_type and blank learner cells — do not convert genuine tables into templates. Do not commission text/worked_example/sample_output as the sole carrier of a multi-field response workspace. Editable mathematical input remains a separate parked capability; for derivation/solution sequences, still commission template (or blank table) so the pedagogical order is preserved as labelled response prompts, without claiming a symbolic maths editor.";
    var parts = [
      "Commission every required material. required_materials must be an array. For every row: non-empty purpose (the job of this material) and non-empty specification (binding GAM bounds: content, load-bearing count/variation/constraints/exclusions; not body prose). Include any pedagogically chosen method, condition, assumption, boundary, or exclusion the commissioned operation depends on. If omitting it would permit an operand that requires a different operation or untaught reasoning, the specification is insufficient. State bounds for this commissioned operation only. specification must not be only the material_type token.",
      DLA_OPERAND_TRANSFORM_SUFFICIENCY_COMMISSION,
      "S78-DP (commissioning): keep purpose/specification claim strength matched to the taught model class and LO — do not commission necessary or intermediate results as unrestricted established conclusions; for interpretation rows, bind scope to stated scenario/conditions when the reading is conditional.",
      transferCommission,
      templateEconomy,
      buildDlaMaterialTypePresentationVocabularyBlock(),
      "Do not generate final evidence bodies here; GAM fulfils required materials. Do not write materials[].body.",
      "",
      "Response fulfilment commissioning (S78-WS-1 — optional object on learner-response required_materials[] rows only, parallel to evidence_requirement):",
      '- response_fulfilment.kind: required literal "learner_workspace" or "learner_text_production".',
      "- response_fulfilment.response_kind: required semantic production surface — table_compare | table_complete | table_decide | table_classify | table_plan | text_compose | selection_choose.",
      "- response_fulfilment.binds_production_steps: optional 1-based learner_task step numbers this row fulfils.",
      "- response_fulfilment.allows_partial_exemplar: optional boolean (default true for table kinds) — documents partial fixed/model rows permitted for GAM.",
      "- Optional shared artefact binding (text_compose / learner_text_production only): when the commission or Learning Journey names a stable elicitation_id for a meaningful constructed contribution (Journal, handoff, later reuse), set response_fulfilment.artefact_elicitation_id to that id (e.g. \"E1\"). Do not invent artefact ids. Do not mark every text box as an artefact.",
      "- response_kind is authoritative; material_type must be from the allowed presentation set for that kind (comparison_table for table_compare; analysis_table/decision_table/classification_table/planning_table/data_table/impact_table/comparison_table/template for table_complete; prompt_set/template/task_card for text_compose; selection for selection_choose).",
      selectionPairLine,
      "- Selection cluster declaration (contract version 2): every selection_choose row MUST carry response_fulfilment.contract_version: 2 and response_fulfilment.response_items[], one { item_id, form } per independently answerable response the learner owes in that material (form: single_select | multi_select | matching). One selection material is ONE commissioned cluster of those items. item_id is a stable identifier (letters, digits, _ or -) unique within the row, chosen by you and reused verbatim by GAM. Declare every response the task requires as its own item — do not collapse several required responses into one item and do not declare items the learner is not asked to answer. response_items is the authoritative statement of what the learner must answer; the specification may describe the items but does not replace the declaration.",
      "- Teaching/display rows (text, explanatory_note, checklist, worked_example, sample_output, reference_table) must NOT carry response_fulfilment for table-class or selection production. A display/reference table is not editable merely because it is a table.",
      "- For rows with response_fulfilment: specification must state learner-completion bounds (columns/rows learners fill, option labels / correct-key policy for selection, partial exemplar rules, exclusions); purpose must describe the operational response surface — not exposition/checking alone.",
      "",
      "Model/practice independence commissioning (S78-WS-2 — optional object on worked_example|modelling_note rows only, required when model + independent attempt operand coexist):",
      "- practice_independence.attempt_operand_material_ids: non-empty array of material_id strings for task operand rows (scenario, task_card, etc.) supplying the independent attempt; must not include the model row id.",
      "- Model specification MUST state the demonstrated instance is distinct from every bound attempt operand and MUST NOT include those operands' target solution or complete load-bearing reasoning path.",
      "- Each bound operand specification MUST define a distinct near-transfer instance from the model.",
      "- Omit practice_independence when no independent attempt is commissioned, when only guided-practice scaffolding applies, or on non-model rows.",
      "",
      diagnosticCommission,
      "",
      buildInstructionalArchetypePlanningGuidance()
    ];
    if (ctx.commissioningSlot) parts.push("", ctx.commissioningSlot);
    return withHeading("commissioning", parts.join("\n"));
  }

  function buildDlaSectionEvidence() {
    return withHeading(
      "evidence",
      [
        "Independently decide whether any task input functions as particulars-as-grounds. DLA owns evidence_decision.required. true means the learner cannot complete this activity’s production without inspecting particulars (observations, values, extracts, features, conditions, cases-as-data) as grounds for inference, interpretation-from-particulars, comparison-as-evaluation, diagnosis, or substantiation. false means that epistemic use is not required: it does not mean no materials, no operands, and no generated practice. Procedural operands may be task inputs (task_material_decision true) with required: false. Provenance is not this boolean. Correct evidence classification does not by itself make the production sufficient for the mapped LO. Decide from the production’s epistemic role — not from nouns, activity_preamble, intellectual_coherence_bridge, or later-activity mentions.",
        "If evidence_decision.required is true: list those task-input rows in provider_material_ids and attach evidence_requirement on those rows. If false: omit providers and evidence_requirement.",
        "Learner-owned prior work or retained earlier-commission responses do not exempt P02: when required is true, this activity must still commission a local provider row with evidence_requirement and list it in provider_material_ids (and as a task input). Do not leave providers empty by calling the evidence an external dependency.",
        "Listing a task input does not set evidence_decision.required; P01 and P02 remain independent."
      ].join("\n")
    );
  }

  function buildDlaSectionProviders() {
    return withHeading(
      "providers",
      [
        "Evidence-provider authoring (only when evidence_decision.required is true):",
        '- evidence_requirement.kind: required literal "learner_evidence".',
        "- evidence_requirement.purpose: required non-empty string — this evidence row’s job as inspectable grounds for the learner (not the same field as required_materials[].purpose).",
        "- evidence_requirement.learner_action: what the learner must do with the particulars.",
        "- evidence_requirement.observable_features: non-empty string array of particulars learners must inspect.",
        "- When evidence_decision.required is true, any pre-task teaching, worked_example, or modelling_note must not analyse the focal evidence provider, answer the focal learner task, state a preferred mechanism/option/interpretation, or provide the provisional/final judgement learners must derive. A pre-task worked example may remain if it uses a distinct analogous case, demonstrates only the reasoning procedure, or models one reasoning step without resolving the focal question.",
        '- Provenance: "system_generated_simulation" (generated instructional evidence requiring simulation honesty) or "conversation_attachment" (authoritative primary/source material available in the current Copilot conversation).',
        "- Teaching or explanatory material is not a provider unless it also supplies clearly distinguished, directly inspectable evidence. Distinguish three material roles strictly: (1) teaching/explanatory/feedback materials (conceptual notes, guides, overviews, worked commentary, and post-attempt explanatory feedback — even when they discuss, critique, or interpret evidence) MUST NOT carry evidence_requirement and MUST NOT appear in evidence_decision.provider_material_ids; (2) inspectable evidence providers carry evidence_requirement and commission directly inspectable particulars (exact/verbatim wording, source extract/excerpt, observations, data/pipe-table, cases, scenarios, or visibly labelled candidate statements/wordings) rather than conceptual/explanatory prose; (3) legitimate dual-role materials (use sparingly; prefer separate rows) may carry evidence_requirement ONLY when purpose and specification clearly distinguish the supplied inspectable evidence component (explicitly naming the verbatim wording, excerpt, source extract, observations, data, or cases) from any accompanying explanatory framing. Recording evidence in a response scaffold (analysis_table, decision_table, comparison_table, template, etc.) does not make that scaffold the evidence provider. Prefer a separate evidence provider plus an ordinary response scaffold.",
        "- Candidate explanations, claims, statements, or wordings that learners must inspect, compare, or evaluate are legitimate evidence providers even when authored as educational materials. Keep them as distinct provider rows (prefer scenario, task_card, data_table, or reference_table), attach evidence_requirement, list them in provider_material_ids, and separate them from teaching text and response workspaces. purpose/specification must commission the inspectable candidates/claims themselves (visibly labelled as candidates for evaluation, not authoritative findings)—not a teaching overview that merely discusses them, and not by attaching evidence_requirement to ordinary instructional text alone.",
        "- material_type is presentation only: task_card may render either an inspectable evidence provider or a learner response surface. Role is decided by purpose/specification plus evidence_requirement or response_fulfilment — never by attaching evidence_requirement to teaching text merely to satisfy closure.",
        "- separate_provider closure: when evidence_layout is separate_provider, provider_material_ids must resolve to inspectable-particulars rows (prefer scenario, task_card, data_table, or reference_table carrying values/extracts/cases/candidate explanations or claims)—not transfer_prompt, consolidation_summary, checklist, or teaching text alone. transfer_prompt commissions learner transfer/application production only; do not attach evidence_requirement to transfer_prompt. When a culminating activity requires both inspectable evidence and transfer production, commission scenario (or task_card) as the evidence provider and bind transfer production via learner_task plus template (response_fulfilment) or a distinct transfer_prompt row without evidence_requirement. Transfer pedagogy belongs in learner_task and expected_output, not in the evidence provider material_type or teaching-framed purpose/specification.",
        "- Evidence-provider purpose/specification must supply inspectable particulars (objective, constraint, values, cases, extracts, candidate explanations/claims)—not teaching overview or transfer-instruction prose. Avoid specification language that introduces or explains theory rather than stating particulars to inspect.",
        "- When downstream production requires rewrite, reframe, transform, or reconstruction without adding information, apply operand transform sufficiency (§commissioning): provider purpose, specification, and learner_action must commission recoverable particulars for every supplied item subject to that transformation—not label-only judgements or conclusions.",
        "- evidence_layout separate_provider: keep teaching text, evidence provider, and response scaffold as distinct rows. Use combined_evidence_workspace only when that SAME listed material genuinely contains both fixed evidence columns and learner-editable response columns, and both fixed_observation_fields and learner_response_fields are non-empty string arrays naming those columns (cell values remain blank for learners). For conversation_attachment combined_evidence_workspace rows: fixed_observation_fields must name the source-native evidence field(s) learners will inspect (quotation, extract, value, observation, clause, or equivalent)—not only poem/title/category/source-name labels."
      ].join("\n")
    );
  }

  function buildDlaSectionOverlay(ctx) {
    ctx = normalizeDlaAssembleCtx(ctx);
    return withHeading("overlay", ctx.overlayText || "");
  }

  function buildDlaSectionOutput(ctx) {
    ctx = normalizeDlaAssembleCtx(ctx);
    var requiredFields = ctx.practiceProduct
      ? [
          "- learner_task, expected_output (required)",
          "- activity_preamble, intellectual_coherence_bridge, and cognition/scaffold fields optional when useful",
        ]
      : [
          "- learner_task, expected_output, activity_preamble, intellectual_coherence_bridge",
          "- DLA-owned cognition/scaffold fields (reasoning_orientation, self_explanation_prompt, etc.)"
        ];
    var drClosure = ctx.practiceProduct
      ? "DR-1 / S78-WS-3 closure (Practice-gated): when a checklist with diagnostic_review is commissioned, covers_response_material_ids must list the in-scope response_fulfilment material_ids. Do not fail Practice DLA solely because some production activities omit diagnostic_review."
      : "DR-1 / S78-WS-3 closure: when substantive independent learner production exists, exactly one checklist row MUST carry diagnostic_review whose covers_response_material_ids lists every response_fulfilment material_id on the activity.";
    var drCheck = ctx.practiceProduct
      ? "6. DR-1 closure (Practice): if diagnostic_review is present, it covers the intended response_fulfilment material_ids; absence on some activities is allowed."
      : "6. DR-1 closure: triggered activities have exactly one diagnostic_review checklist covering all response_fulfilment material_ids.";
    var parts = [
      "Output a partial v2 page artefact for DLA-owned fields only.",
      "",
      "Required top-level envelope:",
      '- artifact_type: "page"',
      '- schema_version: "2.0.0"',
      '- assembly_state.current_stage: "dla"',
      '- assembly_state.enriched_by must include "dla"',
      "",
      "Required payload field names:",
      "- activities[] (DLA-owned subset only)",
      "- each activities[] row must include activity_id",
      "- each activities[] row must include title"
    ]
      .concat(requiredFields)
      .concat([
      "- each activities[] row must include task_material_decision { separate_inputs_required, task_input_material_ids[] }",
      ctx.practiceProduct
        ? "- required_materials must be an array on every activity (empty [] allowed when the authored Episode Plan beats and task do not require dedicated materials)"
        : "- required_materials must be an array on every activity (empty allowed when separate_inputs_required is false)",
      "- every required_materials[] row must include material_id, material_type, non-empty purpose and specification",
      "- each activities[] row must include evidence_decision { required, reason, provider_material_ids[] }",
      "- P02 provider-row closure (evidence_requirement): when evidence_decision.required is true, provider_material_ids must list at least one provider; every material_id in evidence_decision.provider_material_ids MUST identify a required_materials[] row carrying a complete evidence_requirement; each such provider row MUST also appear in task_material_decision.task_input_material_ids",
      "- evidence_requirement MUST NOT appear on required_materials[] rows not listed in provider_material_ids; when evidence_decision.required is false, omit evidence_requirement on all rows",
      "- each evidence_requirement MUST include: kind (literal \"learner_evidence\"), purpose (non-empty string), learner_action (non-empty string), observable_features (non-empty string array)",
      "- optional on evidence_requirement when used: provenance, evidence_layout, disclosure_constraint, minimum_suitable_form, processing_notes (non-empty strings if present); combined_evidence_workspace also requires fixed_observation_fields and learner_response_fields as non-empty string arrays",
      "- optional only on learner-response required_materials[] rows: response_fulfilment { kind, response_kind, binds_production_steps?, allows_partial_exemplar?, contract_version?, response_items? } (contract_version: 2 and response_items[] { item_id, form } are REQUIRED when response_kind is selection_choose)",
      "- optional only on template required_materials[] rows: response_fields[] { label (required non-empty string), input_modality? (\"text\" | \"math\"; omit = text) } — one entry per commissioned structured response field; labels must match the **Label:** sections GAM will author in order; DLA is the sole authority for input modality; GAM must not reinterpret modality",
      "- optional only on worked_example|modelling_note rows when paired with independent attempt: practice_independence { attempt_operand_material_ids[] }",
      "- optional only on checklist rows when diagnostic_review is commissioned: diagnostic_review { covers_response_material_ids[] }",
      "- optional generation_notes.learner_evidence_attachments when learner-evidence attachments were inventoried",
      "",
      "MP-1 / S78-WS-2 closure: when worked_example or modelling_note supports a subsequent independent procedural attempt, that model row MUST carry practice_independence listing every attempt operand material_id; model specification MUST require a distinct operand instance and forbid completing the bound attempt.",
      "",
      drClosure,
      "",
      "Pre-output deterministic capture checks (verify internally before returning JSON):",
      "1. P02 closure: when evidence_decision.required is true, provider_material_ids lists at least one provider; for every provider_material_id, the matching required_materials[] row contains complete evidence_requirement.",
      "2. Provider ids ⊆ task_input_material_ids when evidence_decision.required is true.",
      "3. Load-bearing production bound via response_fulfilment on an operational learner-response row (see §4).",
      "4. Provider-role closure: no evidence_requirement on non-provider rows, and no teaching-only, explanatory-only, or explanatory-feedback row (even one discussing or interpreting evidence) carries evidence_requirement unless it also supplies clearly distinguished inspectable evidence; provider_material_ids empty when evidence_decision.required is false.",
      "5. MP-1 closure: model→independent-attempt pairs have practice_independence binding to attempt operand row(s); model spec requires distinct unsolved operand.",
      drCheck,
      ""
    ]);
    if (ctx.facilitatedDelivery) {
      parts.push(
        "Facilitated session required activity-row fields (in addition to fields above):",
        "- each activities[] row MUST include grouping (existing schema vocabulary: individual, pair, pairs, small_group, whole_group, individual_then_small_group, individual_then_pair, mixed)",
        "- learner_task MUST express participant-facing orchestration consistent with grouping; facilitator_moves alone is insufficient for collaborative modes",
        ""
      );
    }
    parts.push(
      "Explicitly forbidden:",
      "- full-page replay",
      "- shell fields: page-level title, audience, page_profile, learning_outcomes, episode_plans",
      "  (page-level title is not activities[].title — activity titles are required DLA-owned fields)",
      "- materials[].body or any GAM material body content",
      "- page_synthesis",
      "- learning_sequence / assessment_check",
      "- preserving, reconstructing, or copy-forwarding non-DLA stage fields"
    );
    if (ctx.outputSlot) parts.push("", ctx.outputSlot);
    // S78-T-050: final gate after optional outputSlot so it sits at the end of §10, nearest emission.
    parts.push("", DLA_P02_FINAL_SILENT_PRE_EMIT_GATE);
    return withHeading("output", parts.join("\n"));
  }

  function buildDlaSectionExamples(ctx) {
    ctx = normalizeDlaAssembleCtx(ctx);
    if (!ctx.includeExamples) return withHeading("examples", "");
    var lines = [
      "Illustrative miniature only — follows rules already stated above. Use material_type (not type) on required_materials rows."
    ];
    if (ctx.facilitatedDelivery) {
      lines.push(
        "",
        "Facilitated session activity miniature (grouping + participant-facing learner_task):",
        "{",
        '  "activity_id": "A1",',
        '  "title": "Compare inflation indicators",',
        '  "grouping": "small_group",',
        '  "learner_task": "In your small group, compare the CPI and GDP deflator using the task cards, then agree one defensible difference to share.",',
        '  "expected_output": "A group comparison note citing one indicator-specific difference supported by the cards.",',
        '  "intellectual_coherence_bridge": "The overview established inflation as a measurement problem. This activity applies that orientation to compare measures.",',
        '  "activity_preamble": "Different inflation measures capture different baskets and purposes. Before you judge which difference matters, compare what each measure includes.",',
        "  ...remaining required DLA fields per §10..."
      );
    }
    lines.push(
        "",
        "General obligation-population miniature:",
        "{",
        '  "activity_id": "A1",',
        '  "title": "Map inflation cause chains",',
        '  "intellectual_coherence_bridge": "The page enquiry established inflation as a measurement problem. This first activity uses that orientation to map cause chains from supplied cases.",',
        '  "learner_task": "Substantive learner-facing task prose tied to the LO and episode beats.",',
        '  "expected_output": "Quality-threshold prose describing what good evidence looks like.",',
        '  "task_material_decision": { "separate_inputs_required": true, "task_input_material_ids": ["A1-M1"] },',
        '  "required_materials": [',
        "    {",
        '      "material_id": "A1-M1",',
        '      "material_type": "scenario",',
        '      "purpose": "Provide contrastive evidence cases for diagnosis.",',
        '      "specification": "Two short contrastive cases with observable measurements; do not state the conclusion.",',
        '      "evidence_requirement": {',
        '        "kind": "learner_evidence",',
        '        "purpose": "Provide inspectable observations needed for diagnosis.",',
        '        "learner_action": "Inspect the observations and justify the likely diagnosis.",',
        '        "observable_features": ["pattern in observed values", "contrast between two cases"],',
        '        "provenance": "system_generated_simulation",',
        '        "evidence_layout": "separate_provider"',
        "      }",
        "    }",
        "  ],",
        '  "evidence_decision": { "required": true, "reason": "Learner must inspect observable evidence before judging.", "provider_material_ids": ["A1-M1"] }',
        "}",
        "",
        "Contrast: practice operands remain in task_input_material_ids with evidence_decision.required false and no evidence_requirement."
    );
    return withHeading("examples", lines.join("\n"));
  }

  /**
   * Default session duration the workbook contract assumed as a hardcoded
   * literal before S80-S6. Retained as the default so callers that supply no
   * duration receive byte-identical contract text.
   */
  var DLA_WORKBOOK_DEFAULT_DURATION_MINUTES = 60;

  /**
   * Tolerance either side of the session duration target for DLA-WB-03.
   *
   * ±10 is not a new rule: the pre-S80-S6 contract paired a ~60 target with a
   * 50–70 sum band, so ±10 is the band the contract has always expressed. It
   * reproduces "50–70" exactly at 60, which is what keeps the default text
   * byte-identical. A proportional band would not.
   */
  var DLA_WORKBOOK_DURATION_BAND_TOLERANCE_MINUTES = 10;

  /**
   * Lower bound floor for the band. Without it a 10-minute run would emit a
   * lower bound of 0, which states no constraint at all.
   */
  var DLA_WORKBOOK_DURATION_BAND_FLOOR_MINUTES = 5;

  function resolveDlaWorkbookDurationTarget(options) {
    var raw = options && typeof options === "object" ? options.durationMinutes : null;
    var minutes = Number(raw);
    if (raw == null || raw === "" || !isFinite(minutes) || minutes <= 0) {
      minutes = DLA_WORKBOOK_DEFAULT_DURATION_MINUTES;
    }
    minutes = Math.round(minutes);
    var tolerance = DLA_WORKBOOK_DURATION_BAND_TOLERANCE_MINUTES;
    return {
      target: minutes,
      bandLow: Math.max(DLA_WORKBOOK_DURATION_BAND_FLOOR_MINUTES, minutes - tolerance),
      bandHigh: minutes + tolerance
    };
  }

  /**
   * §9 workbook overlay.
   *
   * `options.durationMinutes` is the effective authoritative session duration
   * for the run (S80-S6 §4/§5). It is consumed as a *target and band* only:
   * this contract tells DLA what total it is designing against, while Learning
   * Sequence remains the stage that allocates minutes across activities.
   * Omitting it preserves the historical 60-minute contract text exactly.
   */
  function buildDlaWorkbookOverlayBlock(options) {
    var duration = resolveDlaWorkbookDurationTarget(options);
    return [
      "Domain / workbook overlay (subordinate). Apply when delivery_context is self_directed AND the brief implies a ~" +
        duration.target +
        "-minute learner workbook or learner page. Do not replace learner production, task-input, commissioning, or evidence decisions in §§4–8. Types/purposes only — GAM authors bodies.",
      "",
      "OBLIGATION POPULATION (38S) — populate, do not replan beats or page-level archetypes:",
      "- IFP-04 POPULATION INFERENCE: INF-01 infer from LO/brief + existing KM only; INF-02 no invented domain facts except brief/minimal scenario constants; INF-03 criteria operational; INF-04 strategy menu 3–6 neutral not pre-ranked; INF-05 exemplar models reasoning not single answer; INF-06 scenario numerics illustrative; Evaluate archetype specs: 3–5 criteria, ≥2 perspectives, ≥2 trade-off prompts, worked judgement weak vs strong (strong ≠ expected_output), Transfer with same criteria; forbid pre-written learner memo in consolidation_summary, pre-ranked strategy, session summary as Evaluate teaching; INF-EVAL-01: KM-T05 household budget inflation workbook → fourth Evaluate LO = household strategy judgement; KM-T08 policy communication = macro context only — not primary Evaluate driver.",
      "- IFP-05 ANTI-SHELL: shell = preamble + single learner_task + thin materials without beat obligations — FAIL; AS-01 every Required beat has required_materials entry; AS-02 learner_task ≥2 teach/model or preparatory-framing segments before independent perform (for prediction-/investigation-led designs, preparatory scaffolding and task framing satisfy AS-02 — the complete destination explanation may follow the independent attempt via post-attempt feedback rather than as pre-perform teaching); AS-03 ≥1 teaching-depth spec (worked_example, modelling_note, text exposition, scenario narrative) — for discovery-led designs this may be distinct-data modelling or post-attempt formal explanation rather than pre-empting the learner's construction; AS-04 Verification ≥4 check items specified; AS-06 Evaluate EV-SHELL-01..07; AS-FAIL-01 <80% beat functions populated; AS-FAIL-02 learner_task dominates without Worked thinking/Explanation when those beats are required by the archetype (prediction-first activation remains valid when the episode plan includes it); AS-FAIL-03 materials only for DLA-WB checklist without beat map; AS-FAIL-04 capstone Evaluate with consolidation_summary+prompt_set only; AS-FAIL-05 Apply without Worked thinking when KM-T03 fired; AS-FAIL-06 Evaluate with guided judgement but missing independent judgement template/task_cards OR verification checklist OR transfer_prompt — add missing obligation rows before emit.",
      "- IFP-06 ANTI-SPOILER: allow worked/modelling/criteria teaching specs; forbid completed learner memo in consolidation_summary when learner must write; sample_output not copy target; SP-01..04 scaffold-only specs when learner-production required.",
      "",
      "G-gates when function Required (cognition fields alone FAIL):",
      "- G1 Diagnostic review (S78-WS-3): when an activity requires substantive independent learner production, exactly one checklist row MUST carry diagnostic_review.covers_response_material_ids listing every response_fulfilment material_id; 3–4 diagnostic criteria in specification (hard max 5); table completion alone does NOT satisfy diagnostic review.",
      "- G2 Transfer → transfer_prompt row when Transfer Required. S78-T-041: self-study culminating/final activity also commissions compact transfer_prompt production when pedagogically appropriate, even when Study tips / page closure is present (closure ≠ transfer).",
      "- G3 Independent judgement (Evaluate / DLA-WB-28) → template|task_cards separate from consolidation_summary; expected_output names memo artefact; scaffold only per IFP-06.",
      "- G4 Worked analytic pass (Analyse / DLA-WB-27) → worked_example|modelling_note with purpose worked analytic pass BEFORE analysis_table; fact→analytical lens→mechanism→draft cell walkthrough; analysis_table spec requires ≥1 exemplar row or hint column.",
      "- G5 Guided judgement → analysis_table|decision_table|comparison_table with ≥1 partial exemplar row or hint column + scoring guide.",
      "- Evaluate completion pack (DLA-WB-31): criteria exposition (≥3 dimensions) + scenario (≥2 perspectives) + worked judgement weak vs strong + guided table + independent judgement + checklist + transfer_prompt — consolidation_summary alone does NOT satisfy Evaluate. Guided judgement alone CANNOT terminate Evaluate.",
      "- Apply (DLA-WB-23): when archetype=Apply and KM-T03 (process ≥3 steps) list worked_example with stepped think-aloud before independent practice.",
      "- Depth discipline (DLA-WB-30): every R-function Material specification includes depth_floor: L3 content obligations — thin type-only specs are depth FAIL.",
      "- Anti-emission (DLA-WB-29): transfer_or_application_task without transfer_prompt; verification implied only by complete the table; consolidation_summary as sole Evaluate capstone evidence; prompt_set substituting for checklist — add Materials before JSON emit (do not replan beats).",
      "- PRE-EMIT GATE: before JSON emit, add missing obligation rows when G-gates/DLA-WB apply (do not replan beats or page-level archetypes).",
      "",
      "Self-study workbook contract (DLA-WB) — mandatory rows as explicit required_materials when applied:",
      "- DLA-WB-01: resource_intent self_study_workbook, session_duration_target_minutes (~" +
        duration.target +
        "), consolidation_requirement, workbook_contract_applied: true (optional generation_notes only if already valid on the page schema; do not invent new top-level output keys).",
      "- DLA-WB-02: Every activity maps ≥1 learning outcome ID; final capstone maps ≥3 distinct outcome IDs when ≥3 outcomes available.",
      "- DLA-WB-03: Sum of activity duration_minutes " +
        duration.bandLow +
        "–" +
        duration.bandHigh +
        " unless an explicit brief exception is recorded.",
      "- DLA-WB-04/17: solo-completable — individual grouping; omit facilitator_moves/failure_mode.",
      "- DLA-WB-06: session MUST NOT be table-only — ≥2 type families; *_table activities need ≥1 non-table type.",
      "- DLA-WB-06a: ≥1 explicit required_materials row whose type is a table/reference family token on a practice-oriented activity (not capstone alone); specification describes learner-work columns; coexist with DLA-WB-08 and DLA-WB-12.",
      "- DLA-WB-07/10/11: ≥1 text exposition; ≥2 activities with practice-oriented material purpose; ≥2 activities with task_cards, prompt_set, and/or checklist.",
      "- DLA-WB-08: ≥1 early-session activity MUST list worked_example AND sample_output (or modelling_note); stepped expert completion; learner_task instructs study before practice; capstone template does NOT satisfy.",
      "- DLA-WB-12: final capstone MUST list consolidation_summary (≥80 words, ≥3 key ideas); prompt_set does NOT replace it.",
      "- DLA-WB-13/05/16: last integrative capstone expected_output = synthesis artefact; capstone maps ≥3 outcomes when ≥3 exist; must NOT enumerate all prior *_table types as primary deliverables.",
      "- DLA-WB-15: ranking/compare tasks require learner-generated ranking and justification; forbid pre-supplied scores.",
      "- DLA-WB-18: when case/scenario/household language is used, same activity_id MUST include type scenario (≥2 named cases); task_cards MUST NOT be the sole carrier.",
      "- DLA-WB-22: when archetype=Evaluate include criteria, scenario, worked judgement, guided table, independent judgement, checklist, transfer.",
      "",
      "Activity pattern mix, grouping, difficulty, and coverage breadth follow the workflow step options when present."
    ].join("\n");
  }

  function assembleDlaCanonicalContract(ctx) {
    var n = normalizeDlaAssembleCtx(ctx);
    var sections = {
      role: buildDlaSectionRole(),
      inputs: buildDlaSectionInputs(),
      sources: buildDlaSectionSources(),
      production: buildDlaSectionProduction(n),
      task_inputs: buildDlaSectionTaskInputs(),
      commissioning: buildDlaSectionCommissioning(n),
      evidence: buildDlaSectionEvidence(),
      providers: buildDlaSectionProviders(),
      overlay: buildDlaSectionOverlay(n),
      output: buildDlaSectionOutput(n),
      examples: buildDlaSectionExamples(n)
    };
    var text = DLA_CANONICAL_SECTION_IDS.map(function (id) {
      return sections[id];
    }).join("\n\n");
    return {
      text: text,
      sections: sections,
      sectionOrder: DLA_CANONICAL_SECTION_IDS.slice(),
      headings: DLA_CANONICAL_SECTION_HEADINGS,
      version: CONTRACT_VERSION,
      multiplicity: 1,
      liveProduction: false
    };
  }

  /**
   * Sprint 109 — Practice DLA machine-readable schema only.
   * Reuses the shared contract fragments that the Practice DLA validator enforces
   * (task_material_decision, required_materials purpose/specification strings,
   * response_fulfilment including selection_choose, evidence_decision, assembly_state,
   * activity title). Omits Interactive role/production/workbook pedagogy that the
   * dedicated Practice sibling prompt already replaces.
   */
  function buildPracticeDlaMachineReadableContract(ctx) {
    var n = normalizeDlaAssembleCtx(
      Object.assign({}, ctx && typeof ctx === "object" ? ctx : {}, {
        practiceProduct: true,
        workbookOverlay: false,
        overlayText: "",
        includeExamples: false
      })
    );
    return [
      "## Practice DLA machine-readable contract (shared authority; Practice-gated)",
      "",
      "Field shapes, types, and required keys below are enforced by the Practice DLA validator. They are not optional narrative.",
      "On every required_materials[] row, purpose and specification MUST be non-empty strings (not objects, arrays, or type-token-only echoes).",
      "",
      activityTitleGuidanceBlock(),
      "",
      buildDlaSectionTaskInputs(),
      "",
      buildDlaSectionCommissioning(n),
      "",
      buildDlaSectionEvidence(),
      "",
      buildDlaSectionProviders(),
      "",
      buildDlaSectionOutput(n)
    ].join("\n");
  }

  return {
    CONTRACT_VERSION: CONTRACT_VERSION,
    DLA_P02_FINAL_SILENT_PRE_EMIT_GATE: DLA_P02_FINAL_SILENT_PRE_EMIT_GATE,
    DLA_OPERAND_TRANSFORM_SUFFICIENCY_COMMISSION: DLA_OPERAND_TRANSFORM_SUFFICIENCY_COMMISSION,
    buildInstructionalArchetypePlanningGuidance: buildInstructionalArchetypePlanningGuidance,
    DLA_CANONICAL_SECTION_IDS: DLA_CANONICAL_SECTION_IDS,
    DLA_CANONICAL_SECTION_HEADINGS: DLA_CANONICAL_SECTION_HEADINGS,
    assembleDlaCanonicalContract: assembleDlaCanonicalContract,
    buildPracticeDlaMachineReadableContract: buildPracticeDlaMachineReadableContract,
    listDlaPresentationMaterialTypes: listDlaPresentationMaterialTypes,
    buildDlaMaterialTypePresentationVocabularyBlock: buildDlaMaterialTypePresentationVocabularyBlock,
    buildDlaWorkbookOverlayBlock: buildDlaWorkbookOverlayBlock,
    resolveDlaWorkbookDurationTarget: resolveDlaWorkbookDurationTarget,
    buildDlaSectionRole: buildDlaSectionRole,
    buildDlaSectionInputs: buildDlaSectionInputs,
    buildDlaSectionSources: buildDlaSectionSources,
    buildDlaSectionProduction: buildDlaSectionProduction,
    buildDlaSectionTaskInputs: buildDlaSectionTaskInputs,
    buildDlaSectionCommissioning: buildDlaSectionCommissioning,
    buildDlaSectionEvidence: buildDlaSectionEvidence,
    buildDlaSectionProviders: buildDlaSectionProviders,
    buildDlaSectionOverlay: buildDlaSectionOverlay,
    buildDlaSectionOutput: buildDlaSectionOutput,
    buildDlaSectionExamples: buildDlaSectionExamples
  };
});
