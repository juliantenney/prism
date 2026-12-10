/**
 * Sprint 38 — page visual affordance validation and compose normalization.
 * Exposed as window.PRISM_SPRINT38_VISUAL_AFFORDANCES (browser) and module.exports (Node tests).
 */
(function (root, factory) {
  "use strict";
  var api = factory(root);
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof root !== "undefined") {
    root.PRISM_SPRINT38_VISUAL_AFFORDANCES = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function (root) {
  "use strict";

  var SCHEMA_VERSION = "38.4";

  /**
   * Required literal JSON boolean keys on spoiler_boundary when anti_spoiler is true.
   * Schema 38.4 — educational answer-revelation controls; not optional prose.
   */
  var SPOILER_BOUNDARY_BOOLEAN_KEYS = [
    "hide_answers",
    "hide_classification_keys",
    "hide_model_solution",
    "allow_structural_hint"
  ];

  /**
   * Shared generation-contract lines for Design Page visual affordances.
   * Keeps Interactive / Expository / Sprint 38 authoring prompts aligned with validateSpoilerBoundary.
   */
  function buildSpoilerBoundaryAuthoringContractLines() {
    return [
      "- When anti_spoiler is true, spoiler_boundary is REQUIRED and must be a complete object with ALL of these literal JSON boolean fields (true/false, never strings, never omitted): " +
        SPOILER_BOUNDARY_BOOLEAN_KEYS.join(", ") +
        ".",
      '- Canonical generate shape when anti_spoiler is true: "spoiler_boundary": {"hide_answers": true, "hide_classification_keys": true, "hide_model_solution": true, "allow_structural_hint": true}. Choose each boolean deliberately from the educational context (what the figure must or must not reveal).',
      '- Do NOT emit a prose-only spoiler_boundary such as {"must_not_reveal": "..."}. Free-text concealment belongs in must_not_show, disallowed_claims, and/or context — never as a substitute for the required booleans.',
      "- When anti_spoiler is false, omit spoiler_boundary (do not invent a partial object)."
    ];
  }

  /**
   * Shared visual commissioning economy / legibility guidance for Design Page prompts.
   * Applies across resource families and visual modes (not concept_map-specific).
   */
  function buildVisualCommissioningEconomyLines() {
    return [
      "Visual commissioning economy (shared — all representations):",
      "- Commission graphics for their actual learner-facing display context. Prioritise legibility, visual economy and conceptual clarity.",
      "- Distinguish essential visual content (entities, evidence, quantities, relationships, structure) from explanatory context that belongs in surrounding learner prose, captions, alt_text, or detailed_description.",
      "- Avoid commissioning excessive textual content within graphics. Prefer concise must_show items that name essential concepts and relationships; do not treat must_show as a mandate to reproduce long authored sentences as on-image text.",
      "- Prefer portrait or vertically organised compositions when these improve readability at normal content-column width (renderer --learner-reading-width / util-prose-measure; about 650 CSS pixels). Do not prescribe landscape orientation unnecessarily.",
      "- Where complexity is unavoidable, commission coherent multiple figures rather than one excessively dense graphic."
    ];
  }

  /**
   * Shared section-scoped visual_affordances[] authoring guidance derived directly
   * from the authoritative Sprint 38 schema constants.
   * Reused by section-based product families (e.g. Situated Task) so canonical field
   * names (affordance_id, visual_decision) and closed vocabularies cannot drift.
   */
  function buildSectionScopedVisualAffordanceAuthoringLines(options) {
    var opts = options && typeof options === "object" ? options : {};
    var sectionId = String(opts.exampleSectionId || "task").trim() || "task";
    var anchorPath = String(opts.exampleEvidenceAnchor || sectionId + ".exposition").trim();
    var exampleGenerate =
      opts.exampleGenerate ||
      JSON.stringify({
        affordance_id: "va-" + sectionId + "-01",
        scope: "section",
        section_id: sectionId,
        visual_decision: "generate",
        visual_slot: "section-after-content",
        tier: "valuable",
        purpose: "action_support",
        preferred_representation: "process",
        subject: "Enactment orientation diagram",
        context:
          "Visual brief: orient the learner to the ordered checkpoints and observation cues in the situated setting so they can carry out the activity independently without revealing findings or decisions they must make.",
        evidence_anchors: [anchorPath],
        rationale:
          "Makes the enactment checkpoints and spatial orientation inspectable before the learner acts, reducing avoidable working-memory load without doing the task for them.",
        reasoning_supported:
          "Learner sequences observations and checks attention cues during independent enactment.",
        learner_stage: "pre_classification",
        anti_spoiler: true,
        spoiler_boundary: {
          hide_answers: true,
          hide_classification_keys: true,
          hide_model_solution: true,
          allow_structural_hint: true
        },
        representation_avoid: ["filled_worksheet", "generic_infographic", "topic_hero_image"],
        canonical_discipline_note: "Show procedural orientation cues only; omit conclusions or model judgements.",
        requires_exact_data_match: false,
        must_show: ["labelled enactment checkpoints", "learner observation cues"],
        must_not_show: ["completed record entries", "model conclusions"],
        allowed_claims: ["Ordered checkpoints help structure field observation."],
        disallowed_claims: ["Specific outcomes the learner must observe for themselves."],
        source_basis: anchorPath,
        caption_intent: "Orientation cues for carrying out the situated activity.",
        alt_text: "Enactment orientation diagram showing observation checkpoints; detailed description follows.",
        detailed_description:
          "A clean step-by-step orientation diagram links the learner's preparation, field observation checkpoints, and recording prompts in sequence without showing completed findings.",
        discipline_risk_level: "low"
      });
    var exampleSkip =
      opts.exampleSkip ||
      JSON.stringify({
        affordance_id: "va-" + sectionId + "-skip-01",
        scope: "section",
        section_id: sectionId,
        visual_decision: "skip",
        skip_reason: "duplicate_existing_structure",
        subject: "Section guidance already explicit in prose",
        context:
          "Visual brief: the section prose already makes the task steps and boundaries clear; an additional figure would duplicate existing text.",
        evidence_anchors: [anchorPath],
        rationale:
          "Skipping a figure because the prose structure already supports learner enactment without additional perceptual benefit."
      });
    return [
      "- Every visual_affordances[] row MUST use the exact canonical property names: affordance_id (unique non-empty string — NEVER visual_id or id), scope (\"section\"), section_id (matching an existing sections[].section_id on this page; NEVER activity_id), visual_decision (\"generate\" | \"defer\" | \"skip\" — NEVER decision), rationale (non-empty string), subject, context, and evidence_anchors (non-empty array of canonical dotted strings such as \"" +
        anchorPath +
        "\").",
      "- CRITICAL field-name distinction: visual_affordances[] rows ALWAYS use affordance_id and visual_decision (\"generate\" | \"defer\" | \"skip\"). Do NOT use visual_id or decision inside visual_affordances[]. The shorter key decision belongs ONLY to the separate page-root editorial_opening_image object.",
      "- generate rows MUST include: affordance_id, scope (\"section\"), section_id, visual_decision (\"generate\"), visual_slot (\"section-after-content\"), tier (" +
        TIERS.join(" | ") +
        "), purpose (" +
        PURPOSES.join(" | ") +
        "), preferred_representation (" +
        REPRESENTATIONS.join(" | ") +
        "), subject, context, evidence_anchors[], rationale, reasoning_supported, learner_stage (" +
        LEARNER_STAGES.join(" | ") +
        "), anti_spoiler (JSON boolean true|false), representation_avoid (non-empty array using ONLY: " +
        REPRESENTATION_AVOID.join(", ") +
        "), canonical_discipline_note, requires_exact_data_match (JSON boolean true|false), must_show[], must_not_show[], allowed_claims[], disallowed_claims[], source_basis, caption_intent, alt_text, detailed_description, discipline_risk_level (" +
        DISCIPLINE_RISK_LEVELS.join(" | ") +
        ").",
      "- generate rows must NOT include skip_reason, rejection_reason, or defer_reason."
    ]
      .concat(buildSpoilerBoundaryAuthoringContractLines())
      .concat(buildVisualCommissioningEconomyLines())
      .concat([
        "- defer rows MUST include: affordance_id, scope (\"section\"), section_id, visual_decision (\"defer\"), defer_reason (" +
          DEFER_REASONS.join(" | ") +
          "), rationale, subject, context, evidence_anchors[] — and MUST omit purpose, preferred_representation, visual_slot, tier, and other generate-only fields.",
        "- skip rows MUST include: affordance_id, scope (\"section\"), section_id, visual_decision (\"skip\"), skip_reason (" +
          SKIP_REASONS.join(" | ") +
          "), rationale, subject, context, evidence_anchors[] — and MUST omit purpose, preferred_representation, visual_slot, tier, and other generate-only fields.",
        "- Canonical section generate row example (adapt IDs and substance to this page; preserve exact property names affordance_id and visual_decision):",
        exampleGenerate,
        "- Canonical section skip row example:",
        exampleSkip
      ]);
  }

  var PURPOSES = [
    "distinction",
    "comparison",
    "classification",
    "mechanism",
    "evidence_structure",
    "data_pattern_reading",
    "synthesis",
    // Sprint 92 — additive shared purpose (Gate 7 compatibility B / Gate 8 Slice 2).
    // Supports learner-owned enactment/orientation/noticing without doing the work for them.
    // Do not redefine mechanism (causal parts→outcome).
    "action_support"
  ];

  var REPRESENTATIONS = [
    "comparison_framework",
    "classification_matrix",
    "causal_model",
    "evidence_t_chart",
    "number_line_segments",
    "ordered_bar_strip",
    "labelled_contrast_panel",
    "concept_map",
    "causal_chain",
    "process",
    "comparison",
    "hierarchy",
    "decision_framework",
    "diagnostic_pathway",
    "annotated_system"
  ];

  var DEFER_REASONS = ["worked_example_sufficient_first", "model_row_sufficient_first"];

  var REJECTION_REASONS = [
    "low_pedagogical_value",
    "debrief_without_new_reasoning",
    "duplicate_existing_structure",
    "decorative_only",
    "spoiler_risk",
    "assessment_text_sufficient",
    "insufficient_source_basis"
  ];

  var SKIP_REASONS = REJECTION_REASONS.slice();

  var SCOPES = ["activity", "page", "section"];

  var PAGE_REGIONS = ["knowledge_summary", "preamble", "closure"];

  var ACTIVITY_VISUAL_VALUE_DECISIONS = ["high", "medium", "low", "none"];

  var TIERS = ["essential", "valuable"];

  var LEARNER_STAGES = ["pre_classification", "post_reasoning"];

  var DISCIPLINE_RISK_LEVELS = ["low", "medium", "high"];

  var VISUAL_SLOTS = [
    "activity-after-header",
    "materials-entry",
    "materials-card-grid-after",
    "materials-table-pair-between",
    "assessment-before-checkpoint",
    "knowledge-summary-after-content",
    "section-after-content"
  ];

  var REPRESENTATION_AVOID = [
    "summary_table",
    "filled_worksheet",
    "stock_photography",
    "generic_infographic",
    "unsupported_causal_arrow",
    "numeric_claim_without_source",
    "topic_hero_image",
    "assessment_answer_visual",
    "author_portrait_collage",
    "duplicate_mechanism_and_evidence",
    "linear_timeline",
    "hierarchical_org_chart"
  ];

  var TOPIC_ONLY_RATIONALE_RE =
    /^(?:illustrate|show|depict|visuali[sz]e)\s+(?:the\s+)?(?:topic|subject|theme)\b/i;

  function isNonEmptyString(v) {
    return typeof v === "string" && String(v).trim().length > 0;
  }

  function isStringArrayMin(arr, min) {
    if (!Array.isArray(arr)) return false;
    var n = 0;
    for (var i = 0; i < arr.length; i += 1) {
      if (isNonEmptyString(arr[i])) n += 1;
    }
    return n >= min;
  }

  function inList(value, list) {
    return list.indexOf(String(value || "").trim()) !== -1;
  }

  function normalizeAffordanceIdKey(id) {
    return String(id || "")
      .trim()
      .toLowerCase();
  }

  function isTopicOnlyAffordance(record) {
    if (!record || typeof record !== "object") return true;
    if (record.topic != null && String(record.topic).trim()) return true;
    if (record.visual_decision !== "generate") return false;
    if (!isNonEmptyString(record.purpose) || !isNonEmptyString(record.preferred_representation)) {
      return true;
    }
    var rationale = String(record.rationale || "").trim();
    if (TOPIC_ONLY_RATIONALE_RE.test(rationale)) return true;
    if (/this topic can be illustrated/i.test(rationale)) return true;
    if (/topic.?only|illustrate inflation$/i.test(rationale)) return true;
    return false;
  }

  function validateSpoilerBoundary(record, errors, prefix) {
    if (!record.anti_spoiler) return;
    var sb = record.spoiler_boundary;
    if (!sb || typeof sb !== "object" || Array.isArray(sb)) {
      errors.push(prefix + "spoiler_boundary object required when anti_spoiler is true");
      return;
    }
    SPOILER_BOUNDARY_BOOLEAN_KEYS.forEach(function (key) {
      if (typeof sb[key] !== "boolean") {
        errors.push(prefix + "spoiler_boundary." + key + " must be boolean");
      }
    });
  }

  function validateGenerateAffordance(record, index) {
    var errors = [];
    var prefix = "visual_affordances[" + index + "]: ";
    var requiredStrings = [
      "purpose",
      "preferred_representation",
      "reasoning_supported",
      "canonical_discipline_note",
      "source_basis",
      "caption_intent"
    ];
    requiredStrings.forEach(function (key) {
      if (!isNonEmptyString(record[key])) errors.push(prefix + key + " is required for generate");
    });
    if (!inList(record.purpose, PURPOSES)) {
      errors.push(prefix + "purpose must be one of: " + PURPOSES.join(", "));
    }
    if (!inList(record.preferred_representation, REPRESENTATIONS)) {
      errors.push(prefix + "preferred_representation must be one of: " + REPRESENTATIONS.join(", "));
    }
    if (!isStringArrayMin(record.representation_avoid, 1)) {
      errors.push(prefix + "representation_avoid must be a non-empty string array");
    } else {
      record.representation_avoid.forEach(function (token, ti) {
        if (!isNonEmptyString(token) || !inList(token, REPRESENTATION_AVOID)) {
          errors.push(
            prefix +
              "representation_avoid[" +
              ti +
              "] must be one of: " +
              REPRESENTATION_AVOID.join(", ")
          );
        }
      });
    }
    if (!isNonEmptyString(record.visual_slot)) {
      errors.push(prefix + "visual_slot is required for generate");
    }
    if (typeof record.anti_spoiler !== "boolean") {
      errors.push(prefix + "anti_spoiler must be boolean");
    }
    validateSpoilerBoundary(record, errors, prefix);
    if (!isStringArrayMin(record.must_show, 1)) {
      errors.push(prefix + "must_show must have at least one entry");
    }
    if (!isStringArrayMin(record.must_not_show, 1)) {
      errors.push(prefix + "must_not_show must have at least one entry");
    }
    if (!isStringArrayMin(record.allowed_claims, 1)) {
      errors.push(prefix + "allowed_claims must have at least one entry");
    }
    if (!isStringArrayMin(record.disallowed_claims, 1)) {
      errors.push(prefix + "disallowed_claims must have at least one entry");
    }
    if (typeof record.requires_exact_data_match !== "boolean") {
      errors.push(prefix + "requires_exact_data_match must be boolean");
    }
    if (
      record.preferred_representation === "number_line_segments" &&
      record.requires_exact_data_match !== true
    ) {
      errors.push(
        prefix + "requires_exact_data_match must be true when preferred_representation is number_line_segments"
      );
    }
    if (!inList(record.discipline_risk_level, DISCIPLINE_RISK_LEVELS)) {
      errors.push(prefix + "discipline_risk_level must be low | medium | high");
    }
    if (!inList(record.tier, TIERS)) {
      errors.push(prefix + "tier must be essential | valuable");
    }
    if (!inList(record.learner_stage, LEARNER_STAGES)) {
      errors.push(prefix + "learner_stage must be pre_classification | post_reasoning");
    }
    if (isNonEmptyString(record.visual_slot) && !inList(record.visual_slot, VISUAL_SLOTS)) {
      errors.push(prefix + "visual_slot is not a known Sprint 36 slot: " + record.visual_slot);
    }
    if (isTopicOnlyAffordance(record)) {
      errors.push(prefix + "topic-only or under-specified generate affordance rejected");
    }
    return errors;
  }

  function collectGenerateFigureDescriptionWarnings(record, index) {
    var warnings = [];
    var prefix = "visual_affordances[" + index + "]: ";
    if (!record || typeof record !== "object") return warnings;
    if (String(record.visual_decision || "").trim() !== "generate") return warnings;
    var contract =
      typeof root !== "undefined" && root.PRISM_LEARNER_FIGURE_DESCRIPTION_CONTRACT
        ? root.PRISM_LEARNER_FIGURE_DESCRIPTION_CONTRACT
        : typeof require === "function"
          ? (function () {
              try {
                return require("./learner-figure-description-contract.js");
              } catch (err) {
                return null;
              }
            })()
          : null;
    if (contract && typeof contract.diagnoseFigureDescriptionQuality === "function") {
      var diagnosed = contract.diagnoseFigureDescriptionQuality(record, { substantive: true });
      (diagnosed.diagnostics || []).forEach(function (d) {
        warnings.push({
          code: d.code,
          severity: d.severity || "warn",
          message: prefix + d.message,
          affordance_id: String(record.affordance_id || "").trim()
        });
      });
      return warnings;
    }
    if (!isNonEmptyString(record.detailed_description)) {
      warnings.push({
        code: "FIGURE_DETAILED_DESCRIPTION_MISSING",
        severity: "warn",
        message:
          prefix +
          "Substantive instructional figure is missing detailed_description (learner-facing textbook description).",
        affordance_id: String(record.affordance_id || "").trim()
      });
    }
    if (!isNonEmptyString(record.alt_text)) {
      warnings.push({
        code: "FIGURE_ALT_TEXT_MISSING",
        severity: "warn",
        message: prefix + "generate row should include concise alt_text (≤140 characters).",
        affordance_id: String(record.affordance_id || "").trim()
      });
    }
    return warnings;
  }

  function validateDeferAffordance(record, index) {
    var errors = [];
    var prefix = "visual_affordances[" + index + "]: ";
    if (!inList(record.defer_reason, DEFER_REASONS)) {
      errors.push(prefix + "defer_reason must be one of: " + DEFER_REASONS.join(", "));
    }
    if (isNonEmptyString(record.purpose)) {
      errors.push(prefix + "defer must not include purpose");
    }
    if (isNonEmptyString(record.preferred_representation)) {
      errors.push(prefix + "defer must not include preferred_representation");
    }
    if (isNonEmptyString(record.visual_slot)) {
      errors.push(prefix + "defer must not include visual_slot");
    }
    return errors;
  }

  function validateRejectAffordance(record, index) {
    var errors = [];
    var prefix = "visual_affordances[" + index + "]: ";
    var rejectReason = isNonEmptyString(record.skip_reason)
      ? String(record.skip_reason).trim()
      : String(record.rejection_reason || "").trim();
    if (!inList(rejectReason, SKIP_REASONS)) {
      errors.push(prefix + "skip_reason (or legacy rejection_reason) must be one of: " + SKIP_REASONS.join(", "));
    }
    if (isNonEmptyString(record.purpose)) {
      errors.push(prefix + "reject must not include purpose");
    }
    if (isNonEmptyString(record.preferred_representation)) {
      errors.push(prefix + "reject must not include preferred_representation");
    }
    if (isNonEmptyString(record.visual_slot)) {
      errors.push(prefix + "reject must not include visual_slot");
    }
    return errors;
  }

  function resolveAffordanceScope(record) {
    var scope = String((record && record.scope) || "").trim();
    if (scope) return scope;
    if (record && isNonEmptyString(record.section_id)) return "section";
    if (record && isNonEmptyString(record.region)) return "page";
    return "activity";
  }

  function validateAffordanceEnvelope(record, index) {
    var errors = [];
    var prefix = "visual_affordances[" + index + "]: ";
    if (!isNonEmptyString(record.affordance_id)) {
      errors.push(prefix + "affordance_id is required");
    }
    var scope = String(record.scope || "").trim();
    if (scope && !inList(scope, SCOPES)) {
      errors.push(prefix + "scope must be activity | page | section");
    }
    if (!scope) {
      scope = resolveAffordanceScope(record);
    }
    if (scope === "activity" && !isNonEmptyString(record.activity_id)) {
      errors.push(prefix + "activity_id is required for activity scope");
    }
    if (scope === "section") {
      if (!isNonEmptyString(record.section_id)) {
        errors.push(prefix + "section_id is required for section scope");
      }
      if (isNonEmptyString(record.activity_id)) {
        errors.push(prefix + "activity_id must not be set when scope is section");
      }
    }
    if (scope === "page") {
      if (!isNonEmptyString(record.region)) {
        errors.push(prefix + "region is required for page scope");
      } else if (!inList(record.region, PAGE_REGIONS)) {
        errors.push(prefix + "region must be one of: " + PAGE_REGIONS.join(", "));
      }
      if (isNonEmptyString(record.activity_id)) {
        errors.push(prefix + "activity_id must not be set when scope is page");
      }
    }
    if (!isNonEmptyString(record.rationale)) {
      errors.push(prefix + "rationale is required");
    }
    var decision = String(record.visual_decision || "").trim();
    if (decision === "skip") decision = "reject";
    if (decision !== "generate" && decision !== "defer" && decision !== "reject") {
      errors.push(prefix + 'visual_decision must be "generate", "defer", "skip", or legacy "reject"');
      return errors;
    }
    if (decision === "generate") {
      errors = errors.concat(validateGenerateAffordance(record, index));
    } else if (decision === "defer") {
      errors = errors.concat(validateDeferAffordance(record, index));
    } else {
      errors = errors.concat(validateRejectAffordance(record, index));
    }
    return errors;
  }

  function validateActivitiesVisualReview(reviews) {
    var errors = [];
    if (!Array.isArray(reviews)) {
      return { valid: false, errors: ["activities_visual_review must be an array"] };
    }
    var seen = {};
    reviews.forEach(function (row, index) {
      var prefix = "activities_visual_review[" + index + "]: ";
      if (!row || typeof row !== "object") {
        errors.push(prefix + "must be an object");
        return;
      }
      if (!isNonEmptyString(row.activity_id)) {
        errors.push(prefix + "activity_id is required");
        return;
      }
      var aid = normalizeAffordanceIdKey(row.activity_id);
      if (seen[aid]) errors.push(prefix + "duplicate activity_id " + row.activity_id);
      seen[aid] = true;
      var gate = row.activity_visual_value;
      if (!gate || typeof gate !== "object") {
        errors.push(prefix + "activity_visual_value is required");
        return;
      }
      if (!inList(gate.decision, ACTIVITY_VISUAL_VALUE_DECISIONS)) {
        errors.push(
          prefix + "activity_visual_value.decision must be high | medium | low | none"
        );
      }
      if (!isNonEmptyString(gate.rationale)) {
        errors.push(prefix + "activity_visual_value.rationale is required");
      }
    });
    return { valid: errors.length === 0, errors: errors };
  }

  function validatePageVisualAffordances(page) {
    var errors = [];
    var warnings = [];
    if (!page || typeof page !== "object") {
      return {
        valid: false,
        errors: ["page must be an object"],
        warnings: [],
        records: [],
        review: null
      };
    }
    var reviews = page.activities_visual_review;
    var affordances = page.visual_affordances;
    if (reviews != null) {
      var reviewResult = validateActivitiesVisualReview(reviews);
      if (!reviewResult.valid) errors = errors.concat(reviewResult.errors);
    }
    var records = Array.isArray(affordances) ? affordances : [];
    var validRecords = [];
    var invalidRecords = [];
    var seenIds = {};
    records.forEach(function (record, index) {
      if (!record || typeof record !== "object") {
        invalidRecords.push({ index: index, record: record, errors: ["must be an object"] });
        return;
      }
      var idKey = normalizeAffordanceIdKey(record.affordance_id);
      if (idKey && seenIds[idKey]) {
        invalidRecords.push({
          index: index,
          record: record,
          errors: ["duplicate affordance_id " + record.affordance_id]
        });
        return;
      }
      if (idKey) seenIds[idKey] = true;
      var rowErrors = validateAffordanceEnvelope(record, index);
      if (rowErrors.length) {
        invalidRecords.push({ index: index, record: record, errors: rowErrors });
      } else {
        validRecords.push(record);
        warnings = warnings.concat(collectGenerateFigureDescriptionWarnings(record, index));
      }
    });
    invalidRecords.forEach(function (inv) {
      errors = errors.concat(inv.errors);
    });
    return {
      valid: errors.length === 0,
      errors: errors,
      warnings: warnings,
      validRecords: validRecords,
      invalidRecords: invalidRecords,
      activitiesVisualReview: Array.isArray(reviews) ? reviews : []
    };
  }

  function applyToComposedPage(page, options) {
    if (!page || typeof page !== "object") return page;
    var opts = options && typeof options === "object" ? options : {};
    var next = JSON.parse(JSON.stringify(page));
    if (!Array.isArray(next.visual_affordances)) next.visual_affordances = [];
    if (!Array.isArray(next.activities_visual_review)) next.activities_visual_review = [];

    var validation = validatePageVisualAffordances(next);
    var kept = validation.validRecords || [];
    var dropped = validation.invalidRecords || [];

    if (opts.strictValidation && dropped.length) {
      if (!next.generation_notes || typeof next.generation_notes !== "object") {
        next.generation_notes = {};
      }
      if (!Array.isArray(next.generation_notes.limitations)) {
        next.generation_notes.limitations = [];
      }
      dropped.forEach(function (d) {
        var line =
          "[PRISM visual affordance] Dropped invalid affordance " +
          (d.record && d.record.affordance_id ? d.record.affordance_id : "#" + d.index) +
          ": " +
          (d.errors || []).join("; ");
        if (next.generation_notes.limitations.indexOf(line) === -1) {
          next.generation_notes.limitations.push(line);
        }
      });
    }

    next.visual_affordances = kept;
    next.visual_affordance_schema_version = SCHEMA_VERSION;

    if (!next.generation_notes || typeof next.generation_notes !== "object") {
      next.generation_notes = {};
    }
    next.generation_notes.visual_affordance_validation = {
      valid: validation.valid,
      kept_count: kept.length,
      dropped_count: dropped.length,
      errors: validation.errors.slice(0, 50)
    };

    if (!next.constraints_applied || typeof next.constraints_applied !== "object") {
      next.constraints_applied = {};
    }
    next.constraints_applied.visual_affordance_schema_version = SCHEMA_VERSION;

    return next;
  }

  function findAffordance(page, matcher) {
    var list = page && Array.isArray(page.visual_affordances) ? page.visual_affordances : [];
    for (var i = 0; i < list.length; i += 1) {
      if (matcher(list[i], i)) return list[i];
    }
    return null;
  }

  function normalizeActivityIdKey(id) {
    return String(id == null ? "" : id).trim().toLowerCase();
  }

  function normalizeVisualSlotKey(slot) {
    return String(slot == null ? "" : slot)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-");
  }

  function resolveRenderPlanScopeKey(row) {
    var scope = resolveAffordanceScope(row);
    if (scope === "page") return "page";
    if (scope === "section") {
      var sectionKey = normalizeActivityIdKey(row && row.section_id);
      return sectionKey ? "section:" + sectionKey : "";
    }
    if (!scope && row && !isNonEmptyString(row.activity_id) && isNonEmptyString(row.region)) {
      return "page";
    }
    return normalizeActivityIdKey(row && row.activity_id);
  }

  /**
   * Renderer plan: legacy preserves Sprint 36 heuristics; authoritative uses generate+visual_slot only.
   */
  function buildVisualAffordanceRenderPlan(page) {
    var list =
      page && Array.isArray(page.visual_affordances) ? page.visual_affordances : [];
    if (!list.length) {
      return { legacy: true, slotGenerate: {} };
    }
    var slotGenerate = {};
    list.forEach(function (row) {
      if (!row || typeof row !== "object") return;
      if (String(row.visual_decision || "").trim() !== "generate") return;
      var slot = normalizeVisualSlotKey(row.visual_slot);
      if (!slot) return;
      var aid = resolveRenderPlanScopeKey(row);
      if (!aid) return;
      var key = aid + "|" + slot;
      slotGenerate[key] = {
        affordance_id: String(row.affordance_id || "").trim(),
        activity_id: String(row.activity_id || "").trim(),
        section_id: String(row.section_id || "").trim(),
        scope: resolveAffordanceScope(row),
        visual_slot: slot,
        purpose: row.purpose,
        preferred_representation: row.preferred_representation
      };
    });
    return {
      legacy: false,
      slotGenerate: slotGenerate,
      affordance_count: list.length
    };
  }

  function resolveSlotGenerate(plan, activityId, slot) {
    if (!plan || plan.legacy) return null;
    var aid = normalizeActivityIdKey(activityId);
    var slotId = normalizeVisualSlotKey(slot);
    if (!slotId) return null;
    // Page-scoped slots are keyed as "page|<slot>" and resolved with empty activityId.
    if (!aid) aid = "page";
    return plan.slotGenerate[aid + "|" + slotId] || null;
  }

  /**
   * VEU handover modes (38-5). Used by tests and operator documentation.
   */
  function detectVisualAffordanceHandoverMode(page) {
    var list =
      page && Array.isArray(page.visual_affordances) ? page.visual_affordances : [];
    if (!list.length) return "legacy";
    var reviews =
      page && Array.isArray(page.activities_visual_review)
        ? page.activities_visual_review
        : [];
    var schema = String(
      (page && page.visual_affordance_schema_version) || ""
    ).trim();
    if (schema === SCHEMA_VERSION && reviews.length > 0) {
      var envelopeOk = true;
      for (var i = 0; i < list.length; i += 1) {
        var row = list[i];
        if (
          !row ||
          !isNonEmptyString(row.affordance_id) ||
          !isNonEmptyString(row.activity_id) ||
          !isNonEmptyString(row.rationale) ||
          !isNonEmptyString(row.visual_decision)
        ) {
          envelopeOk = false;
          break;
        }
      }
      if (envelopeOk) {
        var validation = validatePageVisualAffordances(page);
        if (validation.valid) return "authoritative";
      }
    }
    return "hybrid";
  }

  function loadVeuBundle(version) {
    var fs;
    var path;
    try {
      fs = require("fs");
      path = require("path");
    } catch (_e) {
      return null;
    }
    var file =
      version === "1.2.1"
        ? "visual-enhancement-utility-v1.2.1.json"
        : "visual-enhancement-utility-v1.2.json";
    var p = path.join(
      __dirname,
      "..",
      "utilities",
      "visual-enhancement-utility",
      file
    );
    try {
      return JSON.parse(fs.readFileSync(p, "utf8"));
    } catch (_e2) {
      return null;
    }
  }

  function getVeuStepPrompt(bundle, canonicalStepId) {
    if (!bundle || !Array.isArray(bundle.workflows) || !bundle.workflows[0]) {
      return "";
    }
    var steps = bundle.workflows[0].steps || [];
    for (var i = 0; i < steps.length; i += 1) {
      if (steps[i].canonical_step_id === canonicalStepId) {
        return String(steps[i].override_prompt_body || "");
      }
    }
    return "";
  }

  return {
    SCHEMA_VERSION: SCHEMA_VERSION,
    SPOILER_BOUNDARY_BOOLEAN_KEYS: SPOILER_BOUNDARY_BOOLEAN_KEYS.slice(),
    buildSpoilerBoundaryAuthoringContractLines: buildSpoilerBoundaryAuthoringContractLines,
    buildVisualCommissioningEconomyLines: buildVisualCommissioningEconomyLines,
    buildSectionScopedVisualAffordanceAuthoringLines: buildSectionScopedVisualAffordanceAuthoringLines,
    PURPOSES: PURPOSES,
    REPRESENTATIONS: REPRESENTATIONS,
    REPRESENTATION_AVOID: REPRESENTATION_AVOID,
    DEFER_REASONS: DEFER_REASONS,
    SKIP_REASONS: SKIP_REASONS,
    REJECTION_REASONS: REJECTION_REASONS,
    SCOPES: SCOPES,
    PAGE_REGIONS: PAGE_REGIONS,
    ACTIVITY_VISUAL_VALUE_DECISIONS: ACTIVITY_VISUAL_VALUE_DECISIONS,
    VISUAL_SLOTS: VISUAL_SLOTS,
    LEARNER_STAGES: LEARNER_STAGES,
    TIERS: TIERS,
    DISCIPLINE_RISK_LEVELS: DISCIPLINE_RISK_LEVELS,
    resolveAffordanceScope: resolveAffordanceScope,
    isTopicOnlyAffordance: isTopicOnlyAffordance,
    validateAffordanceEnvelope: validateAffordanceEnvelope,
    validateActivitiesVisualReview: validateActivitiesVisualReview,
    validatePageVisualAffordances: validatePageVisualAffordances,
    collectGenerateFigureDescriptionWarnings: collectGenerateFigureDescriptionWarnings,
    applyToComposedPage: applyToComposedPage,
    findAffordance: findAffordance,
    buildVisualAffordanceRenderPlan: buildVisualAffordanceRenderPlan,
    resolveSlotGenerate: resolveSlotGenerate,
    normalizeActivityIdKey: normalizeActivityIdKey,
    normalizeVisualSlotKey: normalizeVisualSlotKey,
    detectVisualAffordanceHandoverMode: detectVisualAffordanceHandoverMode,
    loadVeuBundle: loadVeuBundle,
    getVeuStepPrompt: getVeuStepPrompt
  };
});
