/**
 * Sprint 58 Phase 0 — Design Page partial output contract (vNext-native).
 * Lifecycle: canonical for partialPageOutputs Design Page prompts.
 * Owns: learner-facing title, page_synthesis partial emit instructions; assembly_state envelope;
 *       Design Page visual planning (Sprint 70).
 * Does not duplicate: LD-MATERIALS-COPY, activity/material regeneration (owned upstream + assemble).
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof root !== "undefined") {
    root.PRISM_LD_DESIGN_PAGE_PARTIAL_CONTRACT = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var MODULE_ID = "LD-DESIGN-PAGE-PARTIAL-CONTRACT";
  var MARKER = "LD-DESIGN-PAGE-PARTIAL-CONTRACT (auto-applied)";
  var CONTRACT_VERSION = "96-DP-KS-BRIEFING";

  function resolveSprint38VisualAffordances() {
    if (typeof require === "function") {
      try {
        return require("./sprint38-visual-affordances.js");
      } catch (_err) {
        try {
          return require("../lib/sprint38-visual-affordances.js");
        } catch (_err2) {}
      }
    }
    var roots = [
      typeof globalThis !== "undefined" ? globalThis : null,
      typeof window !== "undefined" ? window : null
    ];
    var i;
    for (i = 0; i < roots.length; i += 1) {
      if (roots[i] && roots[i].PRISM_SPRINT38_VISUAL_AFFORDANCES) {
        return roots[i].PRISM_SPRINT38_VISUAL_AFFORDANCES;
      }
    }
    return null;
  }

  function spoilerBoundaryContractLines() {
    var s38 = resolveSprint38VisualAffordances();
    if (s38 && typeof s38.buildSpoilerBoundaryAuthoringContractLines === "function") {
      return s38.buildSpoilerBoundaryAuthoringContractLines();
    }
    return [
      "- When anti_spoiler is true, spoiler_boundary is REQUIRED and must include literal JSON booleans: hide_answers, hide_classification_keys, hide_model_solution, allow_structural_hint.",
      '- Do NOT emit a prose-only spoiler_boundary such as {"must_not_reveal": "..."}.',
      "- When anti_spoiler is false, omit spoiler_boundary."
    ];
  }

  function visualCommissioningEconomyContractLines() {
    var s38 = resolveSprint38VisualAffordances();
    if (s38 && typeof s38.buildVisualCommissioningEconomyLines === "function") {
      return s38.buildVisualCommissioningEconomyLines();
    }
    return [
      "Visual commissioning economy (shared — all representations):",
      "- Commission graphics for their actual learner-facing display context. Prioritise legibility, visual economy and conceptual clarity.",
      "- Distinguish essential visual content from explanatory context that belongs in surrounding learner prose.",
      "- Avoid commissioning excessive textual content within graphics; do not treat must_show as a mandate to reproduce long authored sentences as on-image text.",
      "- Prefer portrait or vertically organised compositions when these improve readability at about 650 CSS pixels / content-column width; do not prescribe landscape unnecessarily.",
      "- Where complexity is unavoidable, commission coherent multiple figures rather than one excessively dense graphic."
    ];
  }

  function buildDesignPagePartialContractBlock() {
    return [
      "",
      MARKER + ":",
      "- Module: " + MODULE_ID + " | Sprint 70 Design Page partial-page contract (" + CONTRACT_VERSION + ")",
      "",
      "Output a partial v2 page artefact for Design Page owned fields only.",
      "Do not return a full-page replay. Materials and activities are already hydrated upstream — PRISM assembles the final page deterministically.",
      "",
      "Required top-level envelope:",
      '- artifact_type: "page"',
      '- schema_version: "2.0.0"',
      '- assembly_state.current_stage: "design_page"',
      '- assembly_state.enriched_by must include "design_page"',
      "",
      "Required learner-facing title:",
      "- When an AUTHORITATIVE RESOURCE TITLE block is supplied in this prompt, emit that exact string as page.title. Do not invent an alternative, thematic paraphrase, or activity-derived retitling.",
      "- When no authoritative resource title is supplied, emit a concise publication-quality resource title naming the subject.",
      "- Do not copy the original request/brief as the title",
      '- Forbidden title scaffolding: "Create a…", duration requirements, audience instructions, workflow language',
      "- Title must describe the subject; omit request phrasing",
      "",
      "Required payload (canonical — page_synthesis + Design Page visual planning):",
      "- page_synthesis object with substantive learner-facing wrapper prose",
      '- page_synthesis.knowledge_summary is mandatory (body + format, e.g. format "markdown")',
      "- page_synthesis.overview and page_synthesis.learning_purpose — transport upstream bodies from conversation when present",
      "- page_synthesis.study_tips — TRANSPORT ONLY (S78-D04): when Copilot conversation / GAM materials contain a Markdown section headed \"### Page learner-resource closure\", copy that section's body verbatim into study_tips.body (do not paraphrase, expand, repair, or invent). Omit study_tips when that designated section is absent. Do not synthesise study_tips from activity ### Closure/### Debrief alone, knowledge_summary, or general inference. Do not invent final_synthesis or next_steps fields.",
      "",
      "Interactive opening orientation (overview, learning_purpose, knowledge_summary — not a recap of completed activity answers):",
      "- NEWLY AUTHORED page_synthesis responsibilities (apply when authoring a slot rather than transporting an upstream body into it; one rhetorical job each):",
      "  • overview — orient the learner to the context, overall investigation and how to begin. Provide essential navigation and study guidance without narrating every activity in detail.",
      "  • learning_purpose — explain why the work matters intellectually and what learners will become better able to understand, do or judge. Emphasise the quality of reasoning expected, rather than repeating the Overview's activity itinerary.",
      "  • knowledge_summary — substantive, accessible advance organiser. Introduce prerequisite concepts, disciplinary distinctions and relevant methods at the learner's level, preserving precision and intellectual challenge. Subsequent activity teaching may revisit these concepts when applying, extending or testing them. Avoid reproducing complete activity explanations, worked solutions or case-specific conclusions that learners must develop themselves. Do not reduce the field to a generic topic list or learning-outcome restatement.",
      "- TRANSPORT AUTHORITY: when an upstream overview, learning_purpose, knowledge_summary or study_tips body is present for transport, copy it verbatim per the transport rules above — do not rewrite, shorten or paraphrase transported bodies for economy, style or role separation.",
      "- Instructional economy: treat repetition as unnecessary only when it performs substantially the same instructional function without adding understanding, action or evaluative value. In particular, do not describe the same activity-by-activity progression in both overview and learning_purpose.",
      "- Discovery-dependent learning (orientation): when upstream activities explicitly rely on prediction, investigation, discovery, problem-solving, conceptual construction or revision, state what learners will be able to do and how they will work — do not disclose decisive case-specific explanations, hidden evidence, intended interpretations or resolutions before the relevant activity. Prefer Prediction → Investigation → Learner explanation → Formal explanation/feedback → Revision over automatically stating the full destination at the outset.",
      "- Conditional attempt-before-complete-explanation: prepare learners to undertake that work — do not deliver the complete conceptual destination, formal derivation, or finished explanation they are intended to construct.",
      "- Learning-outcome framing in orientation: keep any restated outcomes as capabilities learners will demonstrate, not as completed answers to the discovery activities. Preserve the distinction between explaining the task and revealing its solution.",
      "- Extend the same bound to overview and learning_purpose bodies: sufficient task orientation without resolving the investigation.",
      "- This is not a universal ban on direct instruction. Retain prerequisite knowledge, essential task guidance, safety/accessibility information, and upfront explanation or worked modelling where that is the intended pedagogy. Apply discovery protection according to the declared learning design — not merely because the resource contains a question or fictional scenario.",
      "- Distinguish preparatory scaffolding (terms, roles, what will be compared) from the completed explanation learners must produce. Avoid duplicating the same full explanation across knowledge_summary, activity Learn materials, and post-attempt Check feedback.",
      "- Do not reveal completed results, model answers, or interpretations of the particular evidence that learners are expected to derive independently in subsequent activities.",
      "- Forbidden disclosures include activity-specific calculated statistics, signed differences, filled comparison tables, classification keys, completed graphical interpretations, and model conclusions for that activity evidence.",
      "- A brief illustrative example that uses different evidence may be appropriate where it genuinely helps explain a method. Do not prohibit numerical examples categorically.",
      "- Leave activity outcomes and post-attempt verified materials for the activities themselves.",
      "- Introduce explanations and clarifications at the pedagogically intended point in the sequence, using existing post-attempt / Reveal-after disclosure mechanisms where appropriate.",
      "",
      "Optional learner-authored artefact declaration (shared PRISM contract):",
      "- When the commission requires a meaningful constructed-text contribution for later Learning Journey reuse (Journal/handoff), emit page-root learner_artefacts.produces[] mirroring those bindings: { elicitation_id, response_kind: \"constructed_text\", label, prompt }.",
      "- Preserve elicitation_id exactly as commissioned. Omit learner_artefacts when no such contribution is required. Do not invent artefact ids.",
      "",
      "Required Interactive editorial opening image (resource-level presentation — not a pedagogical visual affordance):",
      "- Always emit editorial_opening_image at page root with decision \"generate\" and a suitable editorial brief for every newly authored Interactive Design Page.",
      "- decision \"generate\" must include subject, context, caption_intent, alt_text, and detailed_description describing a relevant scene or composition for the resource as a whole.",
      "- The opening image is decorative and text-free: no text overlays, caption panels, titles, labels, slogans, embedded typography, or explanatory banners in the image itself.",
      "- Set alt_text to \"\" (empty). detailed_description describes the scene for production only; it must not introduce facts, evidence or spoilers. caption_intent may supply short adjacent HTML caption wording only.",
      "- Do not use decision \"skip\". Do not omit editorial_opening_image on a newly authored Interactive Design Page.",
      "- Do not place the opening image in visual_affordances[]. Do not give it a pedagogical purpose or preferred_representation from the Sprint 38 activity/page graphic vocabulary.",
      "- Distinguish it from the Knowledge Summary graphic (region knowledge_summary / purpose synthesis) and from activity-scoped illustrations.",
      "- Anti-spoiler / progressive disclosure: the opening image must not reveal evidence, clues, interpretations, corrected values, completed intervals, classifications, culprits, or other answers reserved for later activities.",
      "- The image establishes atmosphere or context only; it must not teach the activity method or substitute for inspectable case evidence.",
      "",
      "Orientation body hygiene (renderer owns structural labels Overview / Learning purpose / Knowledge summary / Study tips):",
      "- page_synthesis.*.body must contain content only — do not begin with duplicate markdown headings",
      "- Do not start bodies with ## Welcome, ## Overview, ## Learning Purpose, ## Knowledge Summary, or ## Study Tips",
      "- Preferred: \"This self-study resource explores …\" — not \"## Welcome\\n\\nThis self-study resource explores …\"",
      "",
      "S78-DP disciplinary warrant (Design Page):",
      "- page_synthesis (especially knowledge_summary) must not upgrade activity procedures into unrestricted disciplinary slogans.",
      "- For visual_affordances generate rows, allowed_claims, disallowed_claims, and canonical_discipline_note must encode taught model-class and claim-strength bounds (not filler).",
      "- Visuals, captions, alt text, detailed descriptions, and on-image labels must not introduce stronger conclusions or broader notation/representation classes than upstream taught examples and claims warrant.",
      "- Omit advanced theory freely; do not upgrade the strength of what remains.",
      "",
      "S78-VA synthesis commissioning (page-scoped / purpose:synthesis generate rows):",
      "- must_show and allowed_claims must name the taught entities, category membership, and relationships the figure is authorised to visualise — not vague phrases such as \"inputs and outputs around the system\" or \"important concepts\".",
      "- Precision-critical Show items: when the figure must display an exact equation, symbolic relationship, numeric value, or technical label, put that exact authored expression in must_show (and/or evidence_anchors to the learner material that already contains it). Do not commission only generic placeholders such as g(x,y)=0 or ∇f=λ∇g when the resource already states concrete forms. Distinguish objective functions from objective gradients in labels. Do not invent missing expressions.",
      "- Preserve qualification, conditionality, and claim strength from upstream taught prose (especially page_synthesis.knowledge_summary).",
      "- When plausible disciplinary extensions would materially alter the taught model, list them explicitly in must_not_show and/or disallowed_claims.",
      "- Synthesis visuals integrate multiple AUTHORISED relationships from must_show / allowed_claims and evidence_anchors; they must not introduce peer categories, fluxes, boundary crossings, or causal links absent from that commission.",
      "- evidence_anchors for synthesis should include page_synthesis.knowledge_summary when that field is the authoritative consolidation prose.",
      "",
      "Required page-root visual planning (Design Page authoritative — Sprint 38 / Sprint 70):",
      '- visual_affordance_schema_version: "38.4"',
      "- activities_visual_review[] — one object per upstream activity_id with activity_visual_value.decision (high|medium|low|none) and mandatory non-empty activity_visual_value.rationale",
      "- visual_affordances[] — authoritative visual planning rows at page root (use [] if empty)",
      "- FAIL-CLOSED: every visual_affordances[] row MUST include a non-empty rationale explaining why that visual is pedagogically/usefully warranted (not title/topic restatement, not a copy of alt_text/detailed_description/caption_intent). Capture rejects rows that omit rationale.",
      "- Every row required children: affordance_id; scope (activity|page); activity_id (activity scope) or region knowledge_summary (page scope); visual_decision (generate|defer|skip); rationale; subject; context; evidence_anchors[] (canonical activity_id.path or page_synthesis.field).",
      "- generate also requires: visual_slot, tier (essential|valuable), purpose, preferred_representation, reasoning_supported, learner_stage (pre_classification|post_reasoning), anti_spoiler (boolean), representation_avoid[], canonical_discipline_note, requires_exact_data_match (boolean), must_show[], must_not_show[], allowed_claims[], disallowed_claims[], source_basis, caption_intent, discipline_risk_level (low|medium|high); author alt_text and detailed_description with caption_intent.",
      "- detailed_description / image parity: detailed_description must describe the same inspectable relationships as must_show (for example every required observation, contrast panel, or bounded interval). Do not author a three-observation sequence in detailed_description while commissioning a two-panel object/container contrast alone, and do not omit a must_show relationship from the accessible description.",
      "- When anti_spoiler is true, also emit a complete spoiler_boundary object (schema 38.4) — see spoiler_boundary contract lines below. Do not emit prose-only substitutes.",
      "- optional material_anchor: when present MUST be an upstream material_id for the material this visual REPRESENTS (not merely relevant context).",
      "- Material-role commissioning (Gate 1): do NOT claim to use or ground in the activity's scenario/capacity setting unless material_anchor identifies that material. Conceptual visuals omit material_anchor; worked visuals anchor the model/worked_example material; grounded visuals anchor the learner source/scenario material.",
      "- defer also requires defer_reason and MUST omit purpose, preferred_representation, visual_slot, and other generate-only fields. skip also requires skip_reason and the same omissions.",
      "- Enums, examples, and evidence_anchor forms: follow the appended Sprint 38 visual affordance authoring contract — do not invent a second schema."
    ]
      .concat(spoilerBoundaryContractLines())
      .concat([""])
      .concat(visualCommissioningEconomyContractLines())
      .concat([
      "",
      "sections[] is optional:",
      "- Do not emit sections[] unless a downstream consumer explicitly requires mirrored section rows",
      "- When page_synthesis fields are populated, sections[] is not required",
      "- If sections[] is emitted, mirror page_synthesis bodies only — do not duplicate or regenerate activity content",
      "",
      "Use Copilot conversation context for upstream instructional content (DLA, GAM, LS, LC, KM, LO).",
      "PRISM does not embed stored prior step outputs in partial mode.",
      "",
      "Explicitly forbidden:",
      "- full-page replay",
      "- shell fields: audience, page_profile, learning_outcomes, episode_plans (title is Design Page owned — emit the learner-facing title)",
      "- activities[] regeneration or activities[].materials[] bodies (already owned by GAM partial)",
      "- renaming activities[] or changing activities[].title (DLA owns the final learner-facing activity title; page-level title is separate)",
      "- learning_sequence / assessment_check regeneration",
      "- resolving activity_materials from chat or re-copying GAM Content: blocks",
      "- preserving or reconstructing non–Design-Page stage fields in this JSON",
      "",
      "Wrapper-gap fallback only: obey appended LD-THIN-ASSEMBLY-COHERENCE-CONTRACT when upstream wrapper bodies are absent — minimal, capped.",
      "",
      "Return one pretty-printed fenced JSON page artefact. Footer: STEP N OUTPUT: page"
    ]).join("\n");
  }

  function buildCanonicalDesignPagePartialShapeSnippet() {
    return [
      "Canonical Design Page partial shape (page_synthesis-first):",
      "",
      '"artifact_type": "page"',
      '"schema_version": "2.0.0"',
      '"title": "Concise learner-facing resource title",',
      '"assembly_state": { "current_stage": "design_page", "enriched_by": ["design_page"] }',
      '"page_synthesis": {',
      '  "overview": { "body": "Content only — no ## Welcome / ## Overview heading.", "format": "markdown" },',
      '  "learning_purpose": { "body": "...", "format": "markdown" },',
      '  "knowledge_summary": { "body": "Substantive advance organiser — prerequisite concepts, distinctions and methods at learner level; when activities rely on prediction, investigation or construction, do not deliver the complete destination explanation upfront; keep outcomes as capabilities not completed answers; do not recap completed activity answers.", "format": "markdown" },',
      '  "study_tips": { "body": "...", "format": "markdown" }',
      "}",
      '"visual_affordance_schema_version": "38.4",',
      '"activities_visual_review": [],',
      '"visual_affordances": [],',
      '"editorial_opening_image": { "decision": "generate", "subject": "...", "context": "...", "caption_intent": "...", "alt_text": "", "detailed_description": "..." }',
      "",
      "Optional learner-authored artefact declaration (shared PRISM contract — only when the commission genuinely elicits a meaningful constructed contribution that later work must reuse, e.g. Learning Journal or cross-resource handoff):",
      '"learner_artefacts": { "produces": [{ "elicitation_id": "E1", "response_kind": "constructed_text", "label": "Learner-facing label", "prompt": "Learner-facing prompt" }] }',
      "- Use stable elicitation_id values the Learning Journey can cite as {commission_id}.{elicitation_id}.",
      "- response_kind is currently constructed_text only; do not invent other response kinds.",
      "- Do not declare artefacts for every interaction — only explicitly meaningful learner-authored contributions.",
      "- Preserve authentic learner wording; do not summarise or rewrite the contribution in the declaration.",
      "- Omit learner_artefacts entirely when no such contribution is commissioned.",
      "",
      "Forbidden in Design Page partial:",
      "- activities[] with material bodies",
      "- non-owned shell fields (audience, page_profile, learning_outcomes, episode_plans)",
      "- full-page replay",
      "- sections[] unless explicitly mirroring page_synthesis",
      "- request/brief phrasing used as title"
    ].join("\n");
  }

  function markerRegex() {
    return /LD-DESIGN-PAGE-PARTIAL-CONTRACT \(auto-applied\)/i;
  }

  function partialContractAlreadyPresent(text) {
    return markerRegex().test(String(text || ""));
  }

  return {
    MODULE_ID: MODULE_ID,
    MARKER: MARKER,
    CONTRACT_VERSION: CONTRACT_VERSION,
    buildDesignPagePartialContractBlock: buildDesignPagePartialContractBlock,
    buildCanonicalDesignPagePartialShapeSnippet: buildCanonicalDesignPagePartialShapeSnippet,
    markerRegex: markerRegex,
    partialContractAlreadyPresent: partialContractAlreadyPresent
  };
});
