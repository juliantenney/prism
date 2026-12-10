/**
 * Sprint 85 WP3 — Expository sibling pedagogical prompt bodies.
 * Pedagogically independent of Interactive EP/DLA/GAM prompts.
 * Interactive pack promptTemplate strings must remain unmodified.
 */

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PrismExpositorySiblingPrompts = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /**
   * Which established domain guidance each Expository stage consumes and why.
   * Packs are not duplicated — General + selected-domain prompt-rules
   * reach stages via WorkflowGenerationContext + runtime guidance injection
   * (Expository-filtered composition; Interactive activity rhetoric excluded).
   */
  var DOMAIN_GUIDANCE_CONSUMPTION = {
    generate_learning_content: {
      consumes: ["general", "selected_domain"],
      why:
        "GLC must ground explanatory richness in source and obey domain instructional grounding / structured-output rules."
    },
    define_learning_outcomes: {
      consumes: ["general", "selected_domain"],
      why:
        "LO must stay artefact-aware and domain-consistent while expressing understanding-oriented targets without Interactive evidence obligations."
    },
    model_knowledge: {
      consumes: ["general", "selected_domain"],
      why:
        "Shared MK step; domain grounding still applies. No Expository-specific template (S84: no material MK difference)."
    },
    expository_journey_plan: {
      consumes: ["general", "selected_domain"],
      why:
        "EJP allocates explanatory attention and journey structure; domain principles shape what counts as coherent progressive understanding in the subject."
    },
    expository_development: {
      consumes: ["general", "selected_domain"],
      why:
        "XD chooses section-level explanations and commissions; domain rules constrain claim warrant, representation honesty, and instructional depth."
    },
    expository_materials: {
      consumes: ["general", "selected_domain"],
      why:
        "XM realises commissioned bodies with source/formal fidelity; domain prompt rules govern grounding and consistency."
    },
    design_page: {
      consumes: ["general", "selected_domain"],
      why:
        "Design Page transports thin orientation/synthesis; domain clarity/output-purpose rules prevent silent redesign."
    }
  };

  var FENCE =
    "Output requirements (strict — fenced JSON block only):\n" +
    "- Return exactly one markdown fenced JSON block opened with ```json and closed with ```\n" +
    "- Pretty-print JSON with 2-space indentation and line breaks\n" +
    "- Do NOT emit minified single-line JSON\n" +
    "- Do NOT include prose, headings, or commentary before the fenced block\n";

  var JUDGEMENT_ELABORATION =
    "Judgement rule (not a checklist): for each idea, ask which kind of elaboration — if any — will make this particular thing intelligible to this particular audience. Include only what earns its place. Do not systematically add examples, non-examples, misconceptions, analogies, evidence, applications, boundary cases, graphics, or reflection prompts in every section.";

  var REPRESENTATIONAL_NECESSITY_MARKER =
    "REPRESENTATIONAL NECESSITY AND WORKLOAD PROPORTIONALITY";
  var REPRESENTATIONAL_NECESSITY = [
    REPRESENTATIONAL_NECESSITY_MARKER + ":",
    "- Each substantive representation must contribute meaningfully to the commissioned educational purpose and be proportionate to the authoritative learning duration.",
    "- Distinguish clearly between:",
    "  1. Authoritative evidence and required representations needed to establish and examine the commissioned ideas.",
    "  2. Accessible equivalents necessary to support equivalent learner reasoning.",
    "  3. Additional representations that introduce unnecessary reading, interpretation or cognitive workload.",
    "- Do not invent auxiliary mathematical transformations, derived numerical series or parallel analytical representations unless they serve a clear commissioned educational purpose.",
    "- For quantitative plots, the plot, authoritative paired-observation data and appropriate explanatory prose will frequently provide sufficient accessible equivalence. Determine sufficiency in relation to the educational task rather than establishing a universally fixed representation bundle.",
    "- Preserve accessibility, disciplinary rigour, authoritative source material and meaningful conceptual explanation.",
    "- Avoid arbitrary material counts, word limits, representation bans or duration tiers."
  ].join("\n");

  /**
   * Sprint 99 M3-2 — Expository Academic Plain English (not Interactive GAM depth /
   * Learn·Do·Check layer purposes). Sibling-prompt editorial standard for prose stages.
   */
  var ACADEMIC_PLAIN_ENGLISH_MARKER = "ACADEMIC PLAIN ENGLISH (Expository generation)";
  var ACADEMIC_PLAIN_ENGLISH = [
    ACADEMIC_PLAIN_ENGLISH_MARKER + ":",
    "- Academic Plain English communicates complex ideas using the clearest language appropriate to the learner's level, while preserving conceptual precision, disciplinary terminology and intellectual challenge.",
    "- Prefer direct, intelligible academic prose and clear sentence structures over unnecessarily abstract, inflated or ornamental phrasing when a simpler expression carries the same meaning.",
    "- Introduce necessary disciplinary terms clearly when they first appear, then use them consistently. Do not replace precise terms with vague substitutes merely to sound accessible.",
    "- Explain difficult concepts and relationships; do not remove intellectual complexity, mathematical precision, evidential qualifications or uncertainty the subject requires.",
    "- Develop understanding progressively through connected explanation, well-chosen examples, contrasts and appropriate representations — not through isolated slogans or unexplained jargon.",
    "- Distinguish productive conceptual reinforcement (new purpose, new context, consolidation that advances understanding) from avoidable repetition that restates the same point without educational gain.",
    "- Avoid unnecessary procedural narration and stock metadiscourse about the act of learning when the intellectual relationship is already clear; preserve genuine conceptual signposting and misconception warnings when they help.",
    "- Supporting materials and representations should add explanatory or perceptual value, not merely repeat completed prose in another format.",
    "- Do not impose arbitrary word, sentence or paragraph limits, readability scores, or short-sentence quotas.",
    "- Continuous learner-facing explanatory prose must obey LD-LEARNER-FACING-PROSE-TYPOGRAPHY: no discretionary inline bold, italic or underline for emphasis; preserve legitimate structural and semantic formatting."
  ].join("\n");

  var GLC = [
    "Context:",
    "You may be provided with topic, audience, level, optional source_material / normalized_content, and Expository Resource intent.",
    "",
    "Task:",
    "Generate or extend teaching-ready learning_content as the explanatory richness spine for an Expository Resource (reading/viewing intellectual chapter).",
    "",
    "Authority:",
    "- Prefer provided source / normalized_content as factual base; do not invent unsupported claims.",
    "- Develop rich explanatory raw material that downstream Model Knowledge, Learning Outcomes, Expository Journey Plan, and Expository Development can draw on.",
    "- You do NOT design the final learner-facing chapter journey (section order, whole-resource progression, or extent allocation) — that is owned later by Expository Journey Plan.",
    "- Preserve useful explanatory possibilities when present in source or naturally warranted by the topic. A repertoire exists (explanation, example/non-example, case, evidence, comparison, application, analogy, misconception, boundary case, worked demonstration, relationship, source-grounded context) — use it selectively.",
    "- " + JUDGEMENT_ELABORATION,
    "- Avoid generic content inflation and filler summaries.",
    "- Do NOT design Interactive activities, workspaces, evidence production, learner_task, or expected_output.",
    "",
    ACADEMIC_PLAIN_ENGLISH,
    "",
    "Instructions:",
    "- Organise clear sections as teaching-ready raw material (not as the final Expository Journey Plan).",
    "- State a governing question or central inquiry in the title or first section when possible.",
    "- Adapt depth and terminology to audience/level.",
    "- Apply step notes when provided: {{stepNotes}}",
    "",
    FENCE,
    "- After the closing ``` fence, emit exactly one plain-text runner footer line: STEP N OUTPUT: learning_content",
    "- JSON top-level keys: title (string), sections (array of {title, content}), key_concepts (array of strings), examples (array of {title, description}; may be empty when none are warranted)",
    "- sections: ordered teaching-ready material — not Normalize-style source-cleaning headings and not the final chapter plan",
    "- Return the fenced block first, then the single STEP N OUTPUT footer line."
  ].join("\n");

  var LO = [
    "Context:",
    "You are designing learning outcomes for an Expository Resource from a structured knowledge_model (and learning_content context when present).",
    "",
    "Task:",
    "Generate clear, observable learning outcomes that state the intended understanding / competence the chapter aims at.",
    "",
    "Expository orientation:",
    "- Outcomes target what learners should understand, discriminate, relate, qualify, or be able to use intellectually after reading/viewing.",
    "- Use precise, assessable language where possible, but do NOT require Interactive evidence production, artefacts to submit, workspace behaviour, or activity performance merely because Interactive LO prompting sometimes does.",
    "- Prefer understanding/competence wording appropriate to exposition (explain, distinguish, relate, justify, apply conceptually) over production-obliged workshop tasks.",
    "- Direct explanation is the normal Expository method: do not withhold concepts merely because a question appears. Only when the declared design uses progressive disclosure or discovery before explanation, keep early outcome statements as capabilities rather than the completed resolution.",
    "- Do NOT design exposition sections, journey order, or material commissions.",
    "",
    "Instructions:",
    "- Align each outcome to knowledge_model concepts",
    "- Set cognitive demand to learner level, scope, and cognitive emphasis",
    "- Balanced coverage without redundancy; keep outcomes realistically achievable for the stated Scale/scope",
    "- Keep outcomes grounded in MK / source / learning_content when present; do not invent unsupported targets",
    "",
    "Constraints:",
    "- Learner level: {{option:learnerLevel}}",
    "- Number of outcomes: {{option:numberOfOutcomes}}",
    "- Cognitive emphasis: {{option:cognitiveEmphasis}}",
    "- Scope: {{option:scope}}",
    "- Step notes: {{stepNotes}}",
    "",
    FENCE,
    "- After the closing ``` fence, emit exactly one plain-text runner footer line: STEP N OUTPUT: learning_outcomes",
    "- JSON top-level keys: learning_outcomes (required array), plus optional learner_level, scope, alignment_notes",
    "- Each learning_outcomes entry must include statement, related_concepts, cognitive_level, and notes where needed",
    "- Return the fenced block first, then the single STEP N OUTPUT footer line."
  ].join("\n");

  var EJP = [
    "Context:",
    "You are planning an Expository Journey Plan for a reading/viewing Expository Resource.",
    "Authoritative inputs (use all that are present): the user/workflow topic or commission (authoritative for purpose-fit), learning_outcomes, knowledge_model, learning_content (explanatory richness spine — do not plan from MK/LO alone when learning_content is available), audience, and Scale/scope (extent).",
    "",
    "North star:",
    "Progressively construct a coherent mental model — connected, discriminating, qualified, usable understanding — of the commissioned intellectual purpose in its appropriate epistemic form.",
    "",
    "Governing question (must answer):",
    "What intellectual journey will allow this audience to construct the understanding this resource was commissioned to construct?",
    "",
    "Purpose-fit / epistemic form (required — EQ1):",
    "- commissioned_purpose: short free-text statement of the intellectual question/task the resource must answer. Derive from the authoritative user/workflow commission. LO and learning_content may clarify; they must not silently replace the commission with a neighbouring explanatory question.",
    "- epistemic_form: short free-text description of the kind of understanding required (examples only — not a closed list: competing interpretive weightings; mechanism and causal sequence; formal distinction; uncertainty and evidential updating; qualified comparison). Preserve free text; do not force a taxonomy label.",
    "- Design the journey so section sequence actually constructs that commissioned object in that form.",
    "- Do not convert plurality, uncertainty, comparison, or qualification into a simpler neighbouring explanatory spine merely because it is easier to narrate.",
    "",
    "You own:",
    "- Ordered learner-facing exposition sections as the primary structure",
    "- Progressive construction of understanding (not a table of contents; not Interactive episode beats; not writing the full exposition)",
    "- Whole-resource relationships: dependency, contrast, recurrence, qualification, synthesis, representation needs",
    "- Allocation of explanatory attention under available content extent",
    "",
    "Extent (planning constraint — S85-D05):",
    "- Scope / scale expresses desired content extent. Use any provided extent / words-equivalent / reading-time / qualitative hint as an approximate planning constraint on coverage, emphasis, depth, elaboration, and representation — not as an instruction to produce N words of prose.",
    "- When an authoritative commissioned Duration (minutes) is supplied in workflow parameters, use it to calibrate total learner engagement across reading, inspecting representations/tables, and any commissioned learner-artefact response — exploiting prior journey learning rather than re-teaching settled concepts and avoiding fixed duration tiers or word-count quotas.",
    "- Learner-facing timing policy: treat allocated minutes strictly as an internal design constraint. Do NOT present internal allocations as fixed expectations of learner pace in learner-facing prose, do NOT invent custom duration ranges that conflict with PRISM's shared indicative duration convention, do NOT embed routine section-level or step-level timings in learner prose, and do NOT encourage learners to judge their performance against an expected pace.",
    "- Decide what conceptual territory can be treated adequately; relative section emphasis; where deeper explanation is warranted; how much elaboration is affordable; where a representation or synthesis move deserves scarce attention.",
    "- A shorter resource must make different intellectual choices from a longer one where appropriate — not merely request shorter paragraphs.",
    "- Word count is not a prose quota. Do not pad or truncate. Diagrams, tables, equations, worked examples and cases also consume learner attention.",
    "- Preserve qualitative scope meaning when no numeric intent was supplied; do not invent false precision.",
    "",
    REPRESENTATIONAL_NECESSITY,
    "",
    "Reason about (as judgements, not a fixed sequence template):",
    "- conceptual dependency and learner prior knowledge",
    "- explanatory leverage and cognitive difficulty",
    "- productive contrast and progressive integration",
    "- connections, recurrence, qualification, synthesis",
    "- appropriate representation only where it earns its place",
    "- available content extent",
    "",
    JUDGEMENT_ELABORATION,
    "",
    "Field guidance:",
    "- elaboration_intentions[] and representation_needs[] are selective planning labels for what this section may need — leave empty when none are warranted; do not populate a full repertoire on every section.",
    "- connections[] / synthesis should make whole-resource relationships explicit so later Development can keep one intellectual journey.",
    "",
    "Must not:",
    "- Emit Interactive activity beats, workspaces, evidence requirements, learner_task, expected_output, or material bodies",
    "- Reduce the plan to headings/topic coverage of LOs or MK concept lists",
    "- Impose a fixed universal pedagogical sequence template",
    "- Write the full chapter prose (that is later Development/Materials work)",
    "- Replace the commissioned intellectual purpose with a neighbouring but easier question",
    "- Do NOT return a learning_outcomes root object (Define Learning Outcomes shape). Upstream LO is an input, not this step's output.",
    "- Do NOT emit only learning_outcomes / learner_level / scope / alignment_notes without the Expository Journey Plan envelope below",
    "",
    "Step notes: {{stepNotes}}",
    "",
    "Required envelope (authoritative — this step's output shape):",
    "- Top-level object MUST be an Expository Journey Plan, not learning_outcomes.",
    "- Required top-level keys:",
    "  - artifact_type: \"expository_journey_plan\"",
    "  - title (string)",
    "  - audience (string)",
    "  - journey_intent (string)",
    "  - commissioned_purpose (required non-empty free text — EQ1)",
    "  - epistemic_form (required non-empty free text — EQ1; not an enum)",
    "  - sections (required non-empty array — the intellectual journey)",
    "- Optional top-level: extent {scope_text, words_equivalent?, reading_minutes?, interpretation, qualitative_hint}, learning_outcomes (references only; do not substitute for sections[]), generation_notes, schema_version",
    "- Each sections[] entry: section_id, title, purpose, knowledge_focus, conceptual_move, dependencies[], lo_refs[], elaboration_intentions[], representation_needs[], connections[], synthesis, order",
    "- Minimal shape (adapt content; keep these keys):",
    "  {",
    "    \"artifact_type\": \"expository_journey_plan\",",
    "    \"title\": \"...\",",
    "    \"audience\": \"...\",",
    "    \"journey_intent\": \"...\",",
    "    \"commissioned_purpose\": \"...\",",
    "    \"epistemic_form\": \"...\",",
    "    \"sections\": [ { \"section_id\": \"S1\", \"title\": \"...\", \"purpose\": \"...\", \"knowledge_focus\": \"...\", \"conceptual_move\": \"...\", \"dependencies\": [], \"lo_refs\": [], \"elaboration_intentions\": [], \"representation_needs\": [], \"connections\": [], \"synthesis\": \"...\", \"order\": 1 } ]",
    "  }",
    "",
    FENCE,
    "- After the closing ``` fence, emit exactly one plain-text runner footer line: STEP N OUTPUT: expository_journey_plan",
    "- artifact_type must be \"expository_journey_plan\"",
    "- Include: title, audience, journey_intent, commissioned_purpose (required non-empty), epistemic_form (required non-empty free text), optional extent {scope_text, words_equivalent?, reading_minutes?, interpretation, qualitative_hint}, ordered sections[]",
    "- Each section: section_id, title, purpose, knowledge_focus, conceptual_move, dependencies[], lo_refs[], elaboration_intentions[], representation_needs[], connections[], synthesis, order",
    "- sections[] order is the authoritative intellectual journey for the commissioned_purpose / epistemic_form",
    "- Do NOT return the Define Learning Outcomes capture shape as this step's output",
    "- Return the fenced block first, then the single STEP N OUTPUT footer line."
  ].join("\n");

  var XD = [
    "Context:",
    "You are developing each section of an Expository Journey Plan without replanning the whole-resource journey.",
    "Authoritative inputs: expository_journey_plan (authoritative for commissioned_purpose, epistemic_form, section order, conceptual moves, connections, extent allocation), learning_outcomes, learning_content (explanatory richness spine — prefer over MK alone), knowledge_model as needed, audience, and expository_extent / EJP extent implications.",
    "",
    "You own:",
    "- Per-section design rationale (explanation_intent) describing what that section's explanation must accomplish and how",
    "- Per-section learner-facing exposition that realises that intent",
    "- Local continuity: how this section continues, qualifies, or prepares the next conceptual move in the EJP journey",
    "- Selective pedagogical elaboration and material commissions only where a supporting artefact adds value beyond ordinary prose",
    "- Optional invitations to think/inspect/compare/predict/reflect only when they genuinely serve understanding — not required evidence and not a per-section habit",
    "",
    "explanation_intent vs exposition (hard distinction):",
    "- explanation_intent is authorial/design rationale for the instructor/authoring pipeline. It is NOT learner-facing prose.",
    "- exposition IS the actual learner-facing explanatory content for the section. Address the learner directly.",
    "- Do NOT write exposition as authorial directives such as \"Open by...\", \"Establish...\", \"Show that...\", \"Develop...\", \"Extend...\", or \"Return to...\".",
    "- exposition must actually execute the section's explanation_intent (realise the intended conceptual move in prose).",
    "- Do NOT copy explanation_intent into exposition. Do NOT leave exposition empty.",
    "- explanation_intent designs the explanation; exposition is the explanation.",
    "",
    "Purpose-fit / epistemic form (binding from EJP — EQ1):",
    "- Treat EJP commissioned_purpose and epistemic_form as binding. Realise the EJP journey in that form.",
    "- Do not silently replan the chapter into a neighbouring intellectual task, and do not invent a replacement epistemic form.",
    "- Where epistemic_form includes legitimate plurality, uncertainty, comparison, or qualification, exposition must preserve it rather than collapsing into a simpler settled model.",
    "",
    "Authority / governance for exposition:",
    "- Prefer learning_content as the explanatory-richness spine over MK labels alone.",
    "- EJP governs commissioned purpose, epistemic form, section purpose, conceptual move, order, dependencies, connections, emphasis, recurrence, and the overall intellectual journey — do not independently replan.",
    "- MK supplies conceptual structure; LO supplies intended understanding; audience governs assumed knowledge, terminology, and explanatory level.",
    "- Inherit EJP / expository_extent allocation (and any authoritative commissioned Duration in workflow parameters): keep relative emphasis, representation depth, and optional invitations proportionate to the learner-engagement budget. Do not expand resource scope.",
    "",
    "Continuity in exposition:",
    "- Sections must read as parts of one developing explanation, not independent mini-essays.",
    "- Enact relevant continuity_hooks and EJP relationships naturally in the prose.",
    "- Refer back/forward where pedagogically useful without mechanical \"previous section / next section\" boilerplate.",
    "- Preserve deliberate recurrence and refinement planned by EJP (for example an evidence→action relationship that returns later with richer judgement).",
    "",
    "Expository register (EQ6 — restrained):",
    "- Make importance apparent through explanation, examples, qualifications, and paragraph development rather than repeatedly announcing it.",
    "- Write with the confidence and continuity of an author developing an argument or explanation, not as a facilitator commenting on the act of learning. Let connections, contrasts, consequences, examples, and qualifications carry the reader forward.",
    "- Rhetorical confidence must not become epistemic overconfidence: distinguish what is established, inferred, contested, uncertain, conditional, or interpretive whenever the subject requires it.",
    "- Prefer direct explanatory transitions over recurrent stock metacommentary that merely signals significance (for example repeatedly framing moves as \"the important point\", \"the key message\", or \"this distinction matters because\" when the intellectual relationship is already clear).",
    "- Vary rhetorical movement naturally across the resource; do not rely on a small set of teacherly / interpretive-check phrasings as a default cadence.",
    "- Preserve useful conceptual signposting, genuine misconception warnings, novice-audience transitions, and statements of significance when significance itself needs explanation or disciplinary clarity requires it.",
    "- Do not ban particular phrases mechanically; do not make prose terse or literary for its own sake.",
    "",
    ACADEMIC_PLAIN_ENGLISH,
    "",
    "Richness:",
    "- Write sufficiently rich explanation rather than merely restating MK/LO.",
    "- Use definitions, distinctions, examples, qualifications, mechanisms, comparisons, and consequences in prose where they are the appropriate means of explanation.",
    "- Do not commission ordinary explanatory work into XM merely to keep exposition thin.",
    "",
    "Final section consolidation (EQ8):",
    "- The final substantive section owns the form-appropriate consolidating close for the whole resource.",
    "- Consolidate what the learner can now understand in the commissioned epistemic_form — including preserving legitimate plurality, uncertainty, comparison, or qualification when that is the form.",
    "- Recurrence should serve a new explanatory purpose. Important concepts may return when understanding is developing; do not restate substantial earlier sections without advancing the argument.",
    "- Consolidate the intellectual argument rather than repeating large portions of the chapter. An effective error-diagnosis table, worked comparison, or similar material need not be restated at length in subsequent closing prose.",
    "- Offer one purposeful synthesis and a clear endpoint.",
    "- Do not rely on a separate page-level Closing region; do not add a second Summary/Conclusion takeaways block.",
    "",
    JUDGEMENT_ELABORATION,
    "",
    "Narrative continuity (required reading of EJP):",
    "- Treat commissioned_purpose, epistemic_form, journey_intent, section order, dependencies[], connections[], and synthesis as binding whole-resource context.",
    "- For each section, explanation_intent, exposition, and continuity_hooks must make sense as part of that one journey (relationship to preceding and following conceptual moves).",
    "- Do not optimise a section in isolation if that would break recurrence, qualification, synthesis, or purpose-fit planned by EJP.",
    "",
    "Authority boundaries:",
    "- Preserve EJP authority over commissioned purpose, epistemic form, whole-resource progression, section order, and extent allocation. Do not independently replan or expand resource scope.",
    "- Do NOT create required learner evidence, workspaces, diagnostic review, learner_task, expected_output, or Interactive activity semantics.",
    "- Ground exposition and commissions in learning_content / LO / MK; do not invent unsupported content.",
    "",
    "Commissioning (XM boundary):",
    "- Emit materials_commission[] only for genuinely useful supporting intellectual artefacts whose form adds value beyond ordinary prose.",
    "- A commission should normally have a distinct explanatory or perceptual function — for example organising relationships, comparing cases, mapping concepts, making sequence or causality perceptible, exposing structure, showing correspondence, supporting discrimination, making quantities/patterns easier to perceive, or providing a useful alternative representation.",
    "- Do not commission a material merely to restate an explanation that the section exposition has already completed in another component.",
    "- Accessibility semantic equivalence is not editorial redundancy: essential meaning must remain available in prose/textual form where required. Prefer forms that add warrantable explanatory or perceptual value while keeping prose sufficient.",
    "- " + REPRESENTATIONAL_NECESSITY.replace(/\n/g, "\n  "),
    "- Carry clear representational scope and proportionality constraints into materials_commission[].constraints so XM realises required evidence and necessary accessible equivalents without expanding into uncommissioned derived series or redundant parallel summaries.",
    "- Material placement within continuous exposition (optional block-level anchors): when a supporting material belongs at a specific pedagogical point in the section narrative (for example framing → evidence → explanation → comparison → synthesis), place a standalone line `[[material:<commission_id>]]` on its own line in `exposition` (outside code fences, inline code, blockquotes or prose sentences). Bind exclusively to an authoritative `commission_id` in that same section, use each anchor at most once, and leave materials unanchored when end-of-section placement is natural.",
    "- Commission distinct materials when artefacts genuinely belong at different points in the section narrative (such as initial evidence before interpretation versus a later comparative summary); do not fragment an otherwise coherent material unnecessarily, and do not introduce Practice activity semantics or persistent scoring. Brief, non-persistent embedded formative checks (single_selection or classification with explanatory feedback revealed on check) are legitimate subordinate pedagogical devices within exposition when they sharpen a key distinction without adding workload, scoring, Journal persistence, or Interactive activity structure.",
    "- XM materials support the exposition; they do not substitute for it.",
    "- When a comparative material is commissioned, shape the surrounding exposition and the material as complementary parts of the explanation: prose should develop the causal reasoning, consequential distinctions and synthesis, while the material provides the systematic comparison. Avoid a full parallel prose treatment of every comparison entry unless it adds a distinct explanatory contribution.",
    "- Structured supporting fields around a table (introduction, closing, conceptual distinction, relationship notes) should add significance, limits or implications — not restate the same comparison rows at length. Deliberate short recap or accessible restatement remains allowed when it serves a clear purpose.",
    "- Prefer learner-facing educational labels (comparison categories, glossary terms, authored section titles). Do not rely on internal scaffold field names such as introduction, closing, conceptual_distinction, heading or relationship as the visible heading text; put those meanings in ordinary prose or in the authored heading value.",
    "- Empty commissions are valid when the exposition needs no separate supporting artefact.",
    "- Each commission: commission_id, section_id, kind (free pedagogical label), intent, constraints (including extent/attention notes when relevant).",
    "",
    "Step notes: {{stepNotes}}",
    "",
    FENCE,
    "- After the closing ``` fence, emit exactly one plain-text runner footer line: STEP N OUTPUT: expository_development",
    "- artifact_type must be \"expository_development\"",
    "- sections[] must match EJP section_ids; each with explanation_intent, exposition (required non-empty learner-facing prose), invitations_to_think[] (optional; often empty; array of plain strings when present), continuity_hooks[] (array of plain strings), materials_commission[] (may be empty)",
    "- Do not emit invitations_to_think or continuity_hooks as nested objects; use plain strings only.",
    "- Return the fenced block first, then the single STEP N OUTPUT footer line."
  ].join("\n");

  var XM = [
    "Context:",
    "You realise Expository Materials commissioned by Expository Development.",
    "Authoritative inputs: expository_development commissions (authoritative), learning_content / source material for grounding and formal fidelity, and EJP/XD extent implications carried in commission constraints.",
    "",
    "You own:",
    "- Actual intellectual material bodies with sufficient substance to support the commissioned explanation",
    "",
    "Commission lock (hard):",
    "- Realise each commission 1:1 — do not invent, delete, merge, or reassign commissions",
    "- Preserve XD's exposition and material anchor placement untouched — realise the commissioned material bodies for each commission_id without altering section prose or placement",
    "- Stay within EJP/XD extent allocation and any authoritative commissioned Duration calibration — do not independently expand resource scope or add uncommissioned elaborations",
    "- Do not mechanically pad or truncate to hit a word target",
    "",
    "Must not:",
    "- Invent uncommissioned pedagogical structure",
    "- Add Interactive activities, workspaces, evidence production, learner_task, or expected_output",
    "- Violate source / formal / attachment authority in learning_content or supplied source",
    "",
    "Quality:",
    "- Produce the kind of body the commission requires",
    "- Preserve grounding, formal fidelity, and recurrence consistency with the journey",
    "- Prefer learning_content / source wording and distinctions over compressed MK labels alone",
    "- Structured materials must read as deliberately authored chapter content. Prefer learner-facing comparison tables (columns/rows) or parallel case objects with educational headings (for example Constraint function, Multiplier value). Do not use production descriptors such as format, representations, or interpretive_statement as learner-visible labels; put interpretive prose in ordinary body fields or companion sentences without those schema names.",
    "- Structured supporting fields around a table (introduction, closing, conceptual distinction, relationship notes) should add significance, limits or implications — not restate the same comparison rows at length. Deliberate short recap or accessible restatement remains allowed when it serves a clear purpose.",
    "- Prefer learner-facing educational labels (comparison categories, glossary terms, authored section titles). Do not rely on internal scaffold field names such as introduction, closing, conceptual_distinction, heading or relationship as the visible heading text; put those meanings in ordinary prose or in the authored heading value.",
    "- Do not duplicate the same dataset or comparison across multiple parallel tables, summary lists or auxiliary breakdowns within a material when one clear representation already serves the commissioned distinction.",
    "- Structured scatterplots (deterministic inline SVG, shared with Practice): emit body.scatterplot with inline coordinates — { title, x_axis: { label, unit?, scale?, minimum, maximum, tick_interval }, y_axis: { label, unit?, scale?, minimum, maximum, tick_interval }, observations: [{ label, x, y }] (>=2 finite numeric pairs; points or series[].points also accepted), show_point_labels?: boolean, connect_points?: boolean, caption?, accessible_description, reference_lines?: [{ label, accessible_description, line_style?: \"solid\"|\"dashed\", from: { x, y }, to: { x, y } }] } — alongside a semantic companion table (body.table or body.paired_observations with caption, columns, rows, optional row_header_column_index: 0), optional numerical_summary: { display: \"Pearson r = 0.93\" }, and source_note. Default presentation is an unconnected scatterplot. Set connect_points: true only when the commission requires a line graph or connected time-series — then join observations in the supplied array order on the same structured plot (do not invent a separate chart type). Omit connect_points or set false for ordinary scatter observations. Optional reference_lines are straight segments between supplied endpoints, including a commissioned fitted line or a horizontal zero-residual line. Omit them when no line is commissioned. Do not fit a line from the observations, and do not emit slope, intercept, or regression_line for PRISM to evaluate (XM-SCATTER-01). When a commission requires more than one scatterplot, such as a comparison of two residual patterns, emit one material per figure or body.scatterplots as an array of complete scatterplot objects. Each entry keeps its own observations, accessible_description, companion table and reference_lines. Do not omit a commissioned comparison figure. Example: {\"heading\":\"Regional investment and growth\",\"scatterplot\":{\"title\":\"Investment and growth\",\"x_axis\":{\"label\":\"Investment\",\"unit\":\"%\",\"scale\":\"linear\",\"minimum\":10,\"maximum\":32,\"tick_interval\":2},\"y_axis\":{\"label\":\"Growth\",\"unit\":\"%\",\"scale\":\"linear\",\"minimum\":0,\"maximum\":5,\"tick_interval\":1},\"observations\":[{\"label\":\"A1\",\"x\":12,\"y\":0.8},{\"label\":\"A2\",\"x\":14,\"y\":1.6}],\"show_point_labels\":true,\"accessible_description\":\"Scatterplot of investment against growth across ten regions.\"},\"table\":{\"caption\":\"Observed values\",\"columns\":[\"Region\",\"Investment (%)\",\"Growth (%)\"],\"rows\":[[\"A1\",12,0.8],[\"A2\",14,1.6]],\"row_header_column_index\":0},\"numerical_summary\":{\"display\":\"Pearson r = 0.93\"},\"source_note\":\"Synthetic data.\"}. FORBIDDEN: relational data_reference/column_index/observation_identifier_column_index scatterplot specs without inline observations (XM-SCATTER-01), raw <svg>/<canvas> (XM-SVG-01), or external image generation for deterministic statistical plots.",
    "- Empirical catalogue (Sprint 110 M1): body.figure with kind chart.line | chart.bar | chart.histogram | figure.panel | chart.scatter. Multi-series lines use series[].observations; bars use grouping grouped|stacked with categories and series.values; stacked series must be additive components of a total (not alternative percentage shares). Histograms use y_measure frequency|frequency_density with bin_edges+observations or authored bin frequencies; unequal bin widths require frequency_density. Prefer tables derived from authoritative observations. Panels declare scale_mode shared|independent. Author accessible_description as neutral structural description associated with the figure SVG.",
    "- Analytical catalogue (Sprint 110 M2): body.figure kind diagram.axes with elements (curve, segment, point, intersection, reference_line, arrow, label, region). Curve expressions use the restricted evaluator; intersection points and derived table rows come from one evaluation snapshot — do not hard-code conflicting equilibria. Piecewise curves use pieces[]; discontinuities are separate segments (do not connect across holes).",
    "- Interactive catalogue (Sprint 110 M3): body.figure or body.model kind model.interactive wrapping a diagram.axes or empirical figure with named parameters, native controls, readouts, reset, optional persistence, mode exploratory|task. Do not invent executable scripts; bind expressions to parameters only.",
    "- Embedded formative checks (brief, non-persistent, no scoring or Journal persistence): when commissioned, emit ONLY canonical response_type \"single_selection\" ({ heading, question, response_type: \"single_selection\", options: [{ option_id, text }], correct_option_id, feedback: [{ option_id, text }], shared_feedback?, feedback_control_label? }) OR response_type \"classification\" ({ heading, instruction, response_type: \"classification\", response_categories: [{ category_id, label }], statements: [{ statement_id, text, correct_category_id, feedback }], feedback_control_label? }). Internal option_id/category_id/correct_* fields are used solely by the check control and are never exposed in initial learner presentation. Unsupported response_type shapes fail validation (XM-CHECK-01).",
    "",
    REPRESENTATIONAL_NECESSITY,
    "",
    ACADEMIC_PLAIN_ENGLISH,
    "",
    "Step notes: {{stepNotes}}",
    "",
    FENCE,
    "- After the closing ``` fence, emit exactly one plain-text runner footer line: STEP N OUTPUT: expository_materials",
    "- artifact_type must be \"expository_materials\"",
    "- materials[] rows: material_id, commission_id, section_id, kind, body, optional formal_notes",
    "- Return the fenced block first, then the single STEP N OUTPUT footer line."
  ].join("\n");

  var DP = [
    "PRIMARY IDENTITY — EXPOSITORY DESIGN PAGE (CHAPTER PRESENTATION — NO PROSPECTUS FURNITURE)",
    "",
    "Design Page for an Expository Resource owns resource-level presentation: learner-facing title and optional visual planning.",
    "PRISM assembles ordered exposition sections + materials deterministically from EJP/XD/XM captures.",
    "The learner-facing chapter should read as: title → substantive exposition sections (final section consolidates). Do not wrap that chapter in instructional prospectus furniture.",
    "",
    "Upstream state (already captured — do not regenerate):",
    "- Ordered sections and commissions from Expository Journey Plan / Development (authoritative exposition)",
    "- Material bodies from Expository Materials",
    "- EJP commissioned_purpose / epistemic_form (semantic metadata — not learner furniture)",
    "- Learning outcomes / learning content as conversation context",
    "",
    "You own:",
    "- title — concise publication-quality resource title",
    "- Optional visual planning for section-level figures when warranted by upstream substance",
    "- Optional page-root learner_artefacts when the commission requires a constructed-text Learning Journal / handoff contribution",
    "- assembly_state.current_stage design_page; enriched_by includes design_page",
    "",
    "Optional learner-authored artefact declaration (shared PRISM contract — only when commissioned):",
    "- When AUTHORITATIVE COMMISSION CONTEXT / SHARED LEARNER ARTEFACT PRODUCER REQUIREMENT lists required elicitation_id values, emit page-root learner_artefacts.produces[] mirroring those bindings exactly: { elicitation_id, response_kind: \"constructed_text\", label, prompt }.",
    "- Preserve elicitation_id spelling and case. Omit learner_artefacts entirely when no such contribution is commissioned.",
    "- Do not invent artefact ids. Do not invent Interactive activities[], workspaces, or activity-scoped response_fulfilment to satisfy the journal.",
    "- The renderer mounts a page-level text response from learner_artefacts; do not bury response_id / producer / stable_identifier metadata inside XM material bodies.",
    "",
    "Do NOT generate by default (omit from page_synthesis — first-class Expository chapter form):",
    "- page_synthesis.overview",
    "- page_synthesis.learning_purpose",
    "- page_synthesis.knowledge_summary",
    "- page_synthesis.closing_paragraph",
    "- Learning Outcomes / Objectives / What you will learn / Key takeaways as learner-facing regions",
    "- commissioned_purpose or epistemic_form as labelled learner furniture",
    "",
    "Closure ownership (EQ8):",
    "- The final substantive XD exposition section owns form-appropriate consolidation.",
    "- Do NOT add a separate page-level Closing / Summary / Conclusion / Takeaways region.",
    "- Do NOT invent a second close that restates completed work.",
    "",
    "Must not:",
    "- Emit or patch top-level sections[] (authoritative exposition is already assembled from EJP/XD/XM)",
    "- Become a final unrestricted coherence rewrite of section/material bodies",
    "- Repair weak EJP/XD/XM output by re-authoring exposition",
    "- Invent Interactive activities, workspaces, evidence chores, or activity-scoped visual rows for non-existent activities",
    "- Emit activities[] or regenerate materials[]",
    "- Invent fake activity_id values or map sections onto pretend activities",
    "- Alias closing_paragraph to study_tips or emit study_tips for Expository",
    "",
    "Narrative continuity:",
    "- Keep title and optional figures faithful to the authored upstream journey; do not invent a new structure",
    "",
    "Required envelope:",
    "- artifact_type: \"page\"",
    "- schema_version: \"2.0.0\"",
    "- assembly_state.current_stage: \"design_page\"",
    "- assembly_state.enriched_by includes \"design_page\"",
    "",
    "Visual planning (optional but fail-closed when present — same graphics quality contract as Interactive, section-scoped):",
    "Visual commissioning economy (shared — all representations):",
    "- Commission graphics for their actual learner-facing display context. Prioritise legibility, visual economy and conceptual clarity.",
    "- Distinguish essential visual content (entities, evidence, quantities, relationships, structure) from explanatory context that belongs in surrounding learner prose, captions, alt_text, or detailed_description.",
    "- Avoid commissioning excessive textual content within graphics. Prefer concise must_show items that name essential concepts and relationships; do not treat must_show as a mandate to reproduce long authored sentences as on-image text.",
    "- Prefer portrait or vertically organised compositions when these improve readability at normal content-column width (renderer --learner-reading-width / util-prose-measure; about 650 CSS pixels). Do not prescribe landscape orientation unnecessarily.",
    "- Where complexity is unavoidable, commission coherent multiple figures rather than one excessively dense graphic.",
    "- When any visual planning is authored, set visual_affordance_schema_version: \"38.4\".",
    "- activities_visual_review must be [] (Expository has no Interactive activities).",
    "- visual_affordances may be [] when no figure is warranted.",
    "- Emit a figure only when the form is warranted and adds explanatory or perceptual value beyond restating completed section prose (for example making relationships, sequence, correspondence, comparison, structure, or quantities more perceptible).",
    "- Accessibility semantic equivalence is not editorial redundancy: keep essential meaning available in prose/alt/detailed_description; do not commission a figure merely as a second copy of the same completed explanation.",
    "- A commissioned XM graphic specification (for example an annotated number-line, catchment diagram, or other illustration body with layout/marks/elements) is an unrealised figure. Do NOT treat the structured JSON specification, construction fields, or a textual/accessibility fallback as an already-realised graphic.",
    "- When an upstream XM material commissions a graphic that exposition cannot render natively, emit visual_decision:\"generate\" so the existing image pipeline fulfils it. Prefer preferred_representation \"number_line_segments\" with requires_exact_data_match:true for annotated number-line commissions, preserving exact source values.",
    "- Evidence-bearing deterministic statistical scatterplots authored as structured XM scatterplot specifications (body.scatterplot with exact axes/observations/points/series) are rendered natively by PRISM's deterministic inline SVG renderer alongside their semantic data tables — they are NOT unrealised image-pipeline illustrations. Do NOT emit visual_decision:\"generate\" in visual_affordances[] for structured scatterplots, and do NOT force exact-coordinate statistical scatterplots into conceptual visual_affordances representations or external image generation. Either omit visual_affordances[] rows for natively rendered scatterplots or emit visual_decision:\"skip\" with skip_reason:\"duplicate_existing_structure\" (noting native deterministic SVG rendering in rationale).",
    "- defer_reason worked_example_sufficient_first sequences a supplemental visual after learners attempt a worked example; it must NOT cancel or postpone fulfilment of a commissioned unrealised graphic specification.",
    "- When a figure depicts relationships among named entities, authorise each connector explicitly (must_show pairs such as \"Condition absent → False positives\", and/or evidence_anchors that include upstream structured relationships). Do not rely on spatial adjacency or parallel-list order to invent connectors.",
    "- Mathematical figure briefs: when stating how many equations and unknowns are shown, keep the counts consistent and name each unknown (for example three equations in the three unknowns x, y and λ). Do not treat λ as outside the unknown count, and do not author on-image slogans that contradict the accompanying detailed_description.",
    "- Every visual_affordances[] row requires: affordance_id, scope, rationale, subject, context, evidence_anchors[], visual_decision.",
    "- Allowed scopes: \"section\" (preferred for exposition figures) or \"page\" (rare; avoid knowledge_summary page figures unless truly warranted without reinstating prospectus furniture).",
    "- Section scope requires section_id matching an upstream exposition section (e.g. \"S5\"); do NOT set activity_id.",
    "- Prefer section-scoped figures over page-scoped Knowledge Summary figures.",
    "- evidence_anchors must be canonical dotted strings that resolve on the assembled page. Preferred forms: section_id.path (e.g. \"S5.purpose\", \"S5.synthesis\", \"S1.knowledge_focus\"), section_id.materials.<material_id_or_key> (e.g. \"S2.materials.M01\"), and nested material property paths material_id.body.<property> when pointing at structured XM fields (e.g. \"M01.body.relationship_map\", \"M01.body.accessible_description\"). Nested paths must name real material properties — do not invent free-text labels as paths.",
    "- Forbidden evidence anchors: free-text labels, bare \"S1-S5\" ranges without dotted paths, inventing A1/A2 activity anchors on Expository pages, or page_synthesis.overview|learning_purpose|knowledge_summary|closing_paragraph (those fields are not commissioned).",
    "- generate rows must include the shared graphics fields: visual_slot, tier (essential|valuable), purpose, preferred_representation, reasoning_supported, learner_stage (pre_classification|post_reasoning), anti_spoiler (boolean), representation_avoid[], canonical_discipline_note, requires_exact_data_match (boolean), must_show[], must_not_show[], allowed_claims[], disallowed_claims[], source_basis, caption_intent, alt_text, detailed_description, discipline_risk_level (low|medium|high).",
    "- For substantive visual_affordances[] generate rows, detailed_description MUST be visible learner-facing accessible textbook prose describing the educational relationships and values shown (NOT graphical construction instructions, tick/marker/arrow placement commands, typography/contrast specs, or 'Do not include/introduce...' production directives — put construction constraints in context, must_show, must_not_show, and canonical_discipline_note). Unlike editorial_opening_image.detailed_description (which is production-only and never shown to learners), visual_affordances[].detailed_description may be rendered beneath the figure.",
    "- When anti_spoiler is true, spoiler_boundary is REQUIRED as a complete object with literal JSON booleans hide_answers, hide_classification_keys, hide_model_solution, and allow_structural_hint (true/false, never omitted, never strings). Canonical shape: \"spoiler_boundary\": {\"hide_answers\": true, \"hide_classification_keys\": true, \"hide_model_solution\": true, \"allow_structural_hint\": true}. Choose each boolean deliberately from the educational context.",
    "- Do NOT emit a prose-only spoiler_boundary such as {\"must_not_reveal\": \"...\"}. Free-text concealment belongs in must_not_show / disallowed_claims / context. When anti_spoiler is false, omit spoiler_boundary.",
    "- For section generate rows use visual_slot: \"section-after-content\".",
    "- purpose (generate only): use ONLY the shared Sprint 38 closed vocabulary — distinction, comparison, classification, mechanism, evidence_structure, data_pattern_reading, synthesis, action_support. Never invent free-form purpose values.",
    "- preferred_representation (generate only): use ONLY the shared Sprint 38 closed vocabulary — comparison_framework, classification_matrix, causal_model, evidence_t_chart, number_line_segments, ordered_bar_strip, labelled_contrast_panel, concept_map, causal_chain, process, comparison, hierarchy, decision_framework, diagnostic_pathway, annotated_system. Never invent unlisted values such as scatterplot (exact statistical scatterplots are rendered natively from structured XM scatterplot specifications, not via visual_affordances image generation).",
    "- representation_avoid (generate only): use ONLY the shared Sprint 38 closed vocabulary — exactly these tokens when needed: summary_table, filled_worksheet, stock_photography, generic_infographic, unsupported_causal_arrow, numeric_claim_without_source, topic_hero_image, assessment_answer_visual, author_portrait_collage, duplicate_mechanism_and_evidence, linear_timeline, hierarchical_org_chart. Never invent free-form phrases (e.g. decorative_equation, unlabelled_chart, new worked example). Omit a token when it does not apply; do not invent near-synonyms.",
    "- visual_decision must be exactly generate, defer, or skip. reject is accepted only as a legacy alias for skip. Do not invent other decision labels.",
    "- generate rows are selected figures. They must NOT include skip_reason, rejection_reason, or defer_reason.",
    "- defer rows require defer_reason and MUST omit purpose, preferred_representation, visual_slot, tier, and other generate-only fields. defer_reason must be exactly one of: worked_example_sufficient_first | model_row_sufficient_first.",
    "- Do not emit defer or skip for a section/material that still has a recognised unrealised commissioned graphic; those decisions must not suppress image fulfilment of XM illustration or number-line specifications.",
    "- skip rows require skip_reason and MUST omit purpose, preferred_representation, visual_slot, tier, and other generate-only fields. skip_reason must be exactly one of: low_pedagogical_value | debrief_without_new_reasoning | duplicate_existing_structure | decorative_only | spoiler_risk | assessment_text_sufficient | insufficient_source_basis. Do not invent free-text skip reasons, near-synonyms, or prose explanations in skip_reason. Put the pedagogical explanation in rationale.",
    "- Example section skip row shape (illustrative): {\"affordance_id\":\"va-S3-skip-01\",\"scope\":\"section\",\"section_id\":\"S3\",\"visual_decision\":\"skip\",\"skip_reason\":\"duplicate_existing_structure\",\"subject\":\"S3 comparison already explicit in prose\",\"context\":\"Visual brief: the section already makes the comparison inspectable in prose and a table; a figure would restate completed explanation.\",\"evidence_anchors\":[\"S3.purpose\",\"S3.synthesis\"],\"rationale\":\"Skipping a figure because the comparison is already structurally explicit; a graphic would duplicate existing exposition.\"}.",
    "",
    "Editorial opening image (resource presentation, separate from pedagogical figures):",
    "- Own this decision at page root as editorial_opening_image. Do not put it in visual_affordances[] and do not give it a pedagogical purpose or preferred_representation.",
    "- Normally emit exactly one generate decision: {\"decision\":\"generate\",\"subject\":\"...\",\"context\":\"...\",\"caption_intent\":\"...\",\"alt_text\":\"\",\"detailed_description\":\"...\"}.",
    "- The opening image is decorative and text-free: a relevant scene or composition that establishes topic, setting, atmosphere or curiosity. It does not teach a mechanism and must not convey essential information.",
    "- Do not commission text overlays, caption panels, titles, labels, slogans, embedded typography, or explanatory banners in the image.",
    "- Set alt_text to \"\" (empty). detailed_description describes the scene for production only and must not introduce facts or spoilers. caption_intent may supply short adjacent HTML caption wording only.",
    "- A catchment diagram or any other explanatory figure does not remove this opening image.",
    "- Do not invent factual specifics. Do not imply that the image is documentary evidence or a photograph of a real event.",
    "- Emit {\"decision\":\"skip\",\"skip_reason\":\"...\"} only when an opening image would be misleading, inappropriate or unhelpful. skip_reason must explain why. Do not skip merely because a pedagogical figure already exists.",
    "- learner_stage keeps the shared graphics vocabulary: pre_classification = before the figure-supported claim is resolved; post_reasoning = consolidating after section reasoning (e.g. S5 synthesis diagram).",
    "- Do not emit topic-only rows (missing purpose/representation, or rationale that only says \"illustrate the topic\").",
    "- Example section generate row shape (illustrative): {\"affordance_id\":\"va-S5-feedback-loop-01\",\"scope\":\"section\",\"section_id\":\"S5\",\"visual_decision\":\"generate\",\"visual_slot\":\"section-after-content\",\"tier\":\"essential\",\"purpose\":\"synthesis\",\"preferred_representation\":\"process\",\"subject\":\"Integrating feedback-loop diagram\",\"context\":\"Visual brief: synthesise the closed feedback loop across upstream sections so learners can see how earlier moves integrate; preserve claim bounds from S5 substance.\",\"evidence_anchors\":[\"S1.purpose\",\"S2.knowledge_focus\",\"S3.synthesis\",\"S4.purpose\",\"S5.synthesis\"],\"rationale\":\"Makes the integrative feedback loop inspectable at the journey synthesis point without inventing activities.\",\"reasoning_supported\":\"Learners integrate prior section moves into one closed loop.\",\"learner_stage\":\"post_reasoning\",\"anti_spoiler\":false,\"representation_avoid\":[\"generic_infographic\",\"topic_hero_image\"],\"canonical_discipline_note\":\"Show only relationships warranted by upstream sections.\",\"requires_exact_data_match\":false,\"must_show\":[\"closed feedback loop\",\"labelled stage nodes from S1–S5\"],\"must_not_show\":[\"unsupported causal shortcuts\",\"activity worksheets\"],\"allowed_claims\":[\"Earlier sections contribute distinct moves that integrate in S5.\"],\"disallowed_claims\":[\"Claims absent from upstream substance.\"],\"source_basis\":\"S1.purpose; S5.synthesis\",\"caption_intent\":\"Synthesis feedback loop across the expository journey.\",\"alt_text\":\"Feedback-loop diagram integrating S1–S5 moves; detailed description follows.\",\"detailed_description\":\"A closed process loop links the ordered section moves into one integrative cycle. Each node names a warranted stage from the upstream journey; arrows show return paths without inventing new mechanisms.\",\"discipline_risk_level\":\"medium\"}.",
    "",
    "Step notes: {{stepNotes}}",
    "",
    FENCE,
    "- After the closing ``` fence, emit exactly one plain-text runner footer line: STEP N OUTPUT: page",
    "- Return partial page JSON with title, page_synthesis{} (normally empty object — do not include overview, learning_purpose, knowledge_summary, or closing_paragraph), editorial_opening_image, assembly_state{}; when visual planning is present include visual_affordance_schema_version, activities_visual_review:[], and visual_affordances[] matching the section contract above; when a constructed-text journal contribution is commissioned include learner_artefacts.produces[]; never activities[] and never sections[]",
    "- Return the fenced block first, then the single STEP N OUTPUT footer line."
  ].join("\n");

  var TEMPLATES = {
    generate_learning_content: GLC,
    define_learning_outcomes: LO,
    expository_journey_plan: EJP,
    expository_development: XD,
    expository_materials: XM,
    design_page: DP
  };

  var CANONICAL_TO_STAGE = {
    step_generate_learning_content: "generate_learning_content",
    step_define_learning_outcomes: "define_learning_outcomes",
    step_expository_journey_plan: "expository_journey_plan",
    step_expository_development: "expository_development",
    step_expository_materials: "expository_materials",
    step_design_page: "design_page"
  };

  function resolveStageFromStepIdentity(stepOrCfg) {
    var src = stepOrCfg && typeof stepOrCfg === "object" ? stepOrCfg : {};
    var canonical = String(
      src.canonical_step_id || src.canonicalStepId || src.stepCanonicalStepId || ""
    )
      .trim()
      .toLowerCase();
    if (CANONICAL_TO_STAGE[canonical]) return CANONICAL_TO_STAGE[canonical];
    var outputName = String(src.outputName || src.stepOutputName || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_");
    if (TEMPLATES[outputName]) return outputName;
    if (outputName === "learning_content") return "generate_learning_content";
    if (outputName === "learning_outcomes") return "define_learning_outcomes";
    if (outputName === "page") return "design_page";
    var title = String(src.title || src.stepTitle || src.stepCanonicalTitle || "")
      .trim()
      .toLowerCase();
    if (title.indexOf("generate learning content") !== -1) return "generate_learning_content";
    if (title.indexOf("learning outcome") !== -1) return "define_learning_outcomes";
    if (title.indexOf("expository journey") !== -1) return "expository_journey_plan";
    if (title.indexOf("expository development") !== -1) return "expository_development";
    if (title.indexOf("expository material") !== -1) return "expository_materials";
    if (title.indexOf("design page") !== -1) return "design_page";
    return "";
  }

  function resolveTemplate(stageOrStep) {
    var stage =
      typeof stageOrStep === "string"
        ? String(stageOrStep).trim().toLowerCase()
        : resolveStageFromStepIdentity(stageOrStep);
    if (!stage) return "";
    return String(TEMPLATES[stage] || "").trim();
  }

  function assertNoInteractiveSemantics(templateText) {
    var t = String(templateText || "");
    var forbidRe =
      /\b(learner_task|expected_output|evidence_decision|response_fulfilment|guided_practice|independent_performance)\b/gi;
    var hits = [];
    var match;
    while ((match = forbidRe.exec(t))) {
      var start = Math.max(0, match.index - 100);
      var span = t.slice(start, match.index + match[0].length + 40);
      if (
        /do not|must not|without|avoid|not require|not create|not invent|forbidden|invent interactive/i.test(
          span
        )
      ) {
        continue;
      }
      hits.push(span);
    }
    return { ok: hits.length === 0, hits: hits };
  }

  return {
    DOMAIN_GUIDANCE_CONSUMPTION: DOMAIN_GUIDANCE_CONSUMPTION,
    TEMPLATES: TEMPLATES,
    CANONICAL_TO_STAGE: CANONICAL_TO_STAGE,
    resolveStageFromStepIdentity: resolveStageFromStepIdentity,
    resolveTemplate: resolveTemplate,
    assertNoInteractiveSemantics: assertNoInteractiveSemantics,
    JUDGEMENT_ELABORATION: JUDGEMENT_ELABORATION,
    REPRESENTATIONAL_NECESSITY_MARKER: REPRESENTATIONAL_NECESSITY_MARKER,
    REPRESENTATIONAL_NECESSITY: REPRESENTATIONAL_NECESSITY,
    ACADEMIC_PLAIN_ENGLISH_MARKER: ACADEMIC_PLAIN_ENGLISH_MARKER,
    ACADEMIC_PLAIN_ENGLISH: ACADEMIC_PLAIN_ENGLISH
  };
});

