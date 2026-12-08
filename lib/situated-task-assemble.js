/**
 * Sprint 107 Milestone 1 — Situated Task progressive capture contracts
 * and deterministic final Design Page assembly (S107-D02).
 *
 * M2 enables s107_v1 on newly created workflows. Stored workflows without that
 * exact version stay on the monolithic path.
 *
 * Invariants:
 * - A section may carry optional evidence. Observations are stored as given.
 *   The accessible table is derived at render time. No statistic is calculated.
 *   Every other published field stays on the existing Situated Task contract.
 * - Intermediate design fields stay on their stage captures. They are not copied
 *   onto the published page and they are not rewritten into other stages' words.
 * - Design Page realises learner-facing prose, the editorial opening, optional
 *   section visuals, and record placement. It does not restate situated_learning.
 * - No field is length-capped. Compactness is which fields exist, not how long
 *   a scenario, body of evidence, source note, or support string may be.
 * - A workflow is progressive only when its capture version is exactly s107_v1.
 *   Every other Situated Task remains a legacy monolithic page.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PRISM_SITUATED_TASK_ASSEMBLE = api;
  }
})(
  typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this,
  function (root) {
    "use strict";

    var STAGE_ARTIFACT_TYPE = "situated_task_stage";
    var STAGE_SCHEMA_VERSION = "1.0.0";
    var FINAL_PAGE_ARTIFACT_TYPE = "page";
    var FINAL_PAGE_SCHEMA_VERSION = "2.0.0";
    var PROGRESSIVE_CAPTURE_VERSION = "s107_v1";

    var STAGE_ORDER = [
      "situation",
      "activity",
      "support",
      "learning_return",
      "design_page"
    ];

    var STAGE_CANONICAL_STEP_IDS = {
      situation: ["step_situated_situation"],
      activity: ["step_situated_activity"],
      support: ["step_situated_support"],
      learning_return: ["step_situated_learning_return"],
      design_page: ["step_design_page"]
    };

    var PRODUCT_FIT_VALUES = {
      situated_task: true,
      expository: true,
      interactive: true,
      assessment_pack: true
    };

    var STAGE3_SUPPORT_KEYS = [
      "boundaries",
      "attention",
      "adaptation",
      "social_configuration",
      "stopping"
    ];

    var STAGE4_OPTIONAL_KEYS = ["record_distinctions", "record_depth"];

    var DESIGN_PAGE_OWNED_TOP_LEVEL_FIELDS = [
      "title",
      "sections",
      "editorial_opening_image",
      "record_placement",
      "visual_affordance_schema_version",
      "activities_visual_review",
      "visual_affordances",
      "assembly_state"
    ];

    var STAGE1_ALLOWED_KEYS = toKeySet([
      "artifact_type",
      "schema_version",
      "stage",
      "purpose",
      "learner_context",
      "authentic_opportunity",
      "constraints",
      "product_fit",
      "product_fit_reason",
      "handoff"
    ]);

    var PURPOSE_ALLOWED_KEYS = toKeySet(["learning_intent", "activity_rationale"]);

    var HANDOFF_ALLOWED_KEYS = toKeySet(["kind", "earlier_work", "how_used"]);

    var STAGE2_ALLOWED_KEYS = toKeySet([
      "artifact_type",
      "schema_version",
      "stage",
      "activity",
      "scope"
    ]);

    var ACTIVITY_ALLOWED_KEYS = toKeySet(["undertaking", "context", "learner_agency"]);

    var STAGE3_ALLOWED_KEYS = toKeySet(
      ["artifact_type", "schema_version", "stage", "intentionally_absent"].concat(STAGE3_SUPPORT_KEYS)
    );

    var STAGE4_ALLOWED_KEYS = toKeySet(
      ["artifact_type", "schema_version", "stage", "record", "reconnection"].concat(
        STAGE4_OPTIONAL_KEYS
      )
    );

    var RECORD_ALLOWED_KEYS = toKeySet(["retain", "entries"]);

    var ENTRY_ALLOWED_KEYS = toKeySet([
      "entry_id",
      "order",
      "label",
      "prompt",
      "artefact"
    ]);

    var ARTEFACT_ALLOWED_KEYS = toKeySet([
      "elicitation_id",
      "response_kind",
      "label",
      "prompt"
    ]);

    var RECONNECTION_ALLOWED_KEYS = toKeySet(["destination", "use"]);

    var STAGE5_ALLOWED_KEYS = toKeySet(
      ["artifact_type", "schema_version"].concat(DESIGN_PAGE_OWNED_TOP_LEVEL_FIELDS)
    );

    var STAGE5_SECTION_ALLOWED_KEYS = toKeySet([
      "section_id",
      "title",
      "order",
      "exposition",
      "evidence"
    ]);

    var STAGE5_PLACEMENT_ALLOWED_KEYS = toKeySet(["entry_id", "after_section_id"]);

    var STAGE5_OPENING_IMAGE_ALLOWED_KEYS = toKeySet([
      "decision",
      "subject",
      "context",
      "caption_intent",
      "alt_text",
      "detailed_description",
      "skip_reason"
    ]);

    var STAGE5_ASSEMBLY_ALLOWED_KEYS = toKeySet([
      "current_stage",
      "enriched_by",
      "calls_model"
    ]);

    var VISUAL_KEYS = [
      "visual_affordance_schema_version",
      "activities_visual_review",
      "visual_affordances"
    ];

    function toKeySet(keys) {
      var map = Object.create(null);
      var i;
      for (i = 0; i < keys.length; i += 1) {
        map[keys[i]] = true;
      }
      return map;
    }

    function asText(value) {
      return String(value == null ? "" : value).trim();
    }

    function isPlainObject(value) {
      return !!value && typeof value === "object" && !Array.isArray(value);
    }

    function deepClone(value) {
      return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
    }

    function resolveEvidenceMod() {
      if (typeof module === "object" && module.exports) {
        try {
          return require("./situated-task-evidence.js");
        } catch (_err) {}
      }
      if (root && root.PRISM_SITUATED_TASK_EVIDENCE) return root.PRISM_SITUATED_TASK_EVIDENCE;
      if (typeof globalThis !== "undefined" && globalThis.PRISM_SITUATED_TASK_EVIDENCE) {
        return globalThis.PRISM_SITUATED_TASK_EVIDENCE;
      }
      return null;
    }

    function resolveDesignPageMod() {
      if (typeof module === "object" && module.exports) {
        try {
          return require("./situated-task-design-page.js");
        } catch (_err) {}
      }
      if (root && root.PRISM_SITUATED_TASK_DESIGN_PAGE) {
        return root.PRISM_SITUATED_TASK_DESIGN_PAGE;
      }
      if (typeof globalThis !== "undefined" && globalThis.PRISM_SITUATED_TASK_DESIGN_PAGE) {
        return globalThis.PRISM_SITUATED_TASK_DESIGN_PAGE;
      }
      return null;
    }

    function parseJsonObjectInput(raw, label) {
      if (raw == null || raw === "") {
        return { ok: false, value: null, error: (label || "capture") + "_missing" };
      }
      if (isPlainObject(raw)) {
        return { ok: true, value: raw, error: "" };
      }
      if (typeof raw === "string") {
        var trimmed = raw.trim();
        trimmed = trimmed.replace(/\n+STEP\s+\d+\s+OUTPUT:\s*\S+\s*$/i, "").trim();
        var fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
        if (fence) trimmed = String(fence[1] || "").trim();
        try {
          var parsed = JSON.parse(trimmed);
          if (!isPlainObject(parsed)) {
            return { ok: false, value: null, error: (label || "capture") + "_must_be_json_object" };
          }
          return { ok: true, value: parsed, error: "" };
        } catch (_parseErr) {
          return { ok: false, value: null, error: (label || "capture") + "_invalid_json" };
        }
      }
      return { ok: false, value: null, error: (label || "capture") + "_must_be_json_object" };
    }

    function collectDisallowedKeys(obj, allowedSet, prefix, errors) {
      if (!isPlainObject(obj)) return;
      var keys = Object.keys(obj);
      var i;
      for (i = 0; i < keys.length; i += 1) {
        if (!allowedSet[keys[i]]) {
          errors.push((prefix ? prefix + "." : "") + "disallowed_field:" + keys[i]);
        }
      }
    }

    function requireNonEmptyString(obj, key, prefix, errors) {
      if (!obj || typeof obj[key] !== "string" || !asText(obj[key])) {
        errors.push(prefix + "." + key + " required");
      }
    }

    function rejectEmptyOptionalString(obj, key, prefix, errors) {
      if (!obj || !Object.prototype.hasOwnProperty.call(obj, key)) return;
      if (typeof obj[key] !== "string" || !asText(obj[key])) {
        errors.push(prefix + "." + key + " must be omitted when empty");
      }
    }

    function validateStageEnvelope(obj, expectedStage, errors) {
      if (asText(obj.artifact_type) !== STAGE_ARTIFACT_TYPE) {
        errors.push('artifact_type must be "' + STAGE_ARTIFACT_TYPE + '"');
      }
      if (asText(obj.schema_version) !== STAGE_SCHEMA_VERSION) {
        errors.push('schema_version must be "' + STAGE_SCHEMA_VERSION + '"');
      }
      if (asText(obj.stage) !== expectedStage) {
        errors.push('stage must be "' + expectedStage + '"');
      }
    }

    function readProgressiveCaptureVersion(wf) {
      if (!isPlainObject(wf)) return "";
      var outSpec = isPlainObject(wf.outputSpec) ? wf.outputSpec : null;
      var seed = isPlainObject(wf.deliverySeed) ? wf.deliverySeed : null;
      var brief = isPlainObject(wf.workflowBriefResolution) ? wf.workflowBriefResolution : null;
      var resolved = brief && isPlainObject(brief.resolvedFactors) ? brief.resolvedFactors : null;
      var initial = brief && isPlainObject(brief.initialBrief) ? brief.initialBrief : null;
      var raw =
        (outSpec && (outSpec.progressiveCaptureVersion || outSpec.progressive_capture_version)) ||
        (seed && (seed.progressive_capture_version || seed.progressiveCaptureVersion)) ||
        (resolved &&
          (resolved.progressive_capture_version || resolved.progressiveCaptureVersion)) ||
        (initial && (initial.progressive_capture_version || initial.progressiveCaptureVersion)) ||
        wf.progressive_capture_version ||
        wf.progressiveCaptureVersion ||
        "";
      return asText(raw);
    }

    function isSituatedTaskWorkflowRecord(wf) {
      if (!isPlainObject(wf)) return false;
      var identity = isPlainObject(wf.identity) ? wf.identity : null;
      var seed = isPlainObject(wf.deliverySeed) ? wf.deliverySeed : null;
      var brief = isPlainObject(wf.workflowBriefResolution) ? wf.workflowBriefResolution : null;
      var resolved = brief && isPlainObject(brief.resolvedFactors) ? brief.resolvedFactors : null;
      var product = asText(
        (identity && identity.product) ||
          (seed && (seed.product || seed.product_id)) ||
          (resolved && (resolved.product || resolved.product_id || resolved.commission_product_id)) ||
          wf.product ||
          wf.product_id ||
          ""
      ).toLowerCase();
      if (product === "situated_task") return true;
      var outputType = asText(
        (identity && identity.ldCreateOutputType) ||
          wf.ldCreateOutputType ||
          (seed && (seed.ldCreateOutputType || seed.ld_create_output_type)) ||
          ""
      ).toLowerCase();
      if (outputType === "situated_task") return true;
      var steps = Array.isArray(wf.steps) ? wf.steps : [];
      var i;
      for (i = 0; i < steps.length; i += 1) {
        var cid = asText(
          steps[i] && (steps[i].canonical_step_id || steps[i].canonicalStepId)
        ).toLowerCase();
        if (cid === "step_situated_situation" || cid === "step_situated_activity") return true;
      }
      return false;
    }

    function isProgressiveSituatedTaskWorkflow(wf) {
      return (
        isSituatedTaskWorkflowRecord(wf) &&
        readProgressiveCaptureVersion(wf) === PROGRESSIVE_CAPTURE_VERSION
      );
    }

    function classifySituatedTaskWorkflowMode(wf) {
      return isProgressiveSituatedTaskWorkflow(wf) ? "progressive" : "legacy_monolithic";
    }

    function isMonolithicSituatedTaskDesignPageShape(parsed) {
      if (!isPlainObject(parsed)) return false;
      if (asText(parsed.artifact_type).toLowerCase() !== FINAL_PAGE_ARTIFACT_TYPE) return false;
      return isPlainObject(parsed.situated_learning);
    }

    function productFitBlocksDownstream(situation, label, errors) {
      if (!isPlainObject(situation)) return;
      if (asText(situation.product_fit) === "situated_task") return;
      errors.push(label + ":product_fit_blocks_downstream");
    }

    function validateHandoff(handoff, errors) {
      if (!isPlainObject(handoff)) {
        errors.push("handoff required");
        return;
      }
      collectDisallowedKeys(handoff, HANDOFF_ALLOWED_KEYS, "handoff", errors);
      var kind = asText(handoff.kind);
      if (kind === "none") {
        if (Object.prototype.hasOwnProperty.call(handoff, "earlier_work")) {
          errors.push("handoff.earlier_work must be omitted when kind is none");
        }
        if (Object.prototype.hasOwnProperty.call(handoff, "how_used")) {
          errors.push("handoff.how_used must be omitted when kind is none");
        }
        return;
      }
      if (kind === "prior_learner_work") {
        requireNonEmptyString(handoff, "earlier_work", "handoff", errors);
        requireNonEmptyString(handoff, "how_used", "handoff", errors);
        return;
      }
      errors.push('handoff.kind must be "none" or "prior_learner_work"');
    }

    function validateSituationPartial(input) {
      var parsedRes = parseJsonObjectInput(input, "situation");
      if (!parsedRes.ok) return { ok: false, errors: [parsedRes.error] };
      var obj = parsedRes.value;
      var errors = [];
      validateStageEnvelope(obj, "situation", errors);
      collectDisallowedKeys(obj, STAGE1_ALLOWED_KEYS, "situation", errors);
      var fit = asText(obj.product_fit);
      if (!PRODUCT_FIT_VALUES[fit]) {
        errors.push(
          'situation.product_fit must be "situated_task", "expository", "interactive", or "assessment_pack"'
        );
      } else if (fit !== "situated_task") {
        requireNonEmptyString(obj, "product_fit_reason", "situation", errors);
      } else {
        rejectEmptyOptionalString(obj, "product_fit_reason", "situation", errors);
        if (!isPlainObject(obj.purpose)) {
          errors.push("situation.purpose required");
        } else {
          collectDisallowedKeys(obj.purpose, PURPOSE_ALLOWED_KEYS, "situation.purpose", errors);
          requireNonEmptyString(obj.purpose, "learning_intent", "situation.purpose", errors);
          requireNonEmptyString(obj.purpose, "activity_rationale", "situation.purpose", errors);
        }
        requireNonEmptyString(obj, "learner_context", "situation", errors);
        requireNonEmptyString(obj, "authentic_opportunity", "situation", errors);
        requireNonEmptyString(obj, "constraints", "situation", errors);
        validateHandoff(obj.handoff, errors);
      }
      return { ok: errors.length === 0, errors: errors, value: obj };
    }

    function validateActivityPartial(input, options) {
      var opts = isPlainObject(options) ? options : {};
      var parsedRes = parseJsonObjectInput(input, "activity");
      if (!parsedRes.ok) return { ok: false, errors: [parsedRes.error] };
      var obj = parsedRes.value;
      var errors = [];
      productFitBlocksDownstream(opts.situation, "activity", errors);
      validateStageEnvelope(obj, "activity", errors);
      collectDisallowedKeys(obj, STAGE2_ALLOWED_KEYS, "activity", errors);
      if (!isPlainObject(obj.activity)) {
        errors.push("activity.activity required");
      } else {
        collectDisallowedKeys(obj.activity, ACTIVITY_ALLOWED_KEYS, "activity.activity", errors);
        requireNonEmptyString(obj.activity, "undertaking", "activity.activity", errors);
        requireNonEmptyString(obj.activity, "context", "activity.activity", errors);
        requireNonEmptyString(obj.activity, "learner_agency", "activity.activity", errors);
      }
      requireNonEmptyString(obj, "scope", "activity", errors);
      return { ok: errors.length === 0, errors: errors, value: obj };
    }

    function validateSupportPartial(input, options) {
      var opts = isPlainObject(options) ? options : {};
      var parsedRes = parseJsonObjectInput(input, "support");
      if (!parsedRes.ok) return { ok: false, errors: [parsedRes.error] };
      var obj = parsedRes.value;
      var errors = [];
      productFitBlocksDownstream(opts.situation, "support", errors);
      validateStageEnvelope(obj, "support", errors);
      collectDisallowedKeys(obj, STAGE3_ALLOWED_KEYS, "support", errors);
      var absent = obj.intentionally_absent;
      var absentSet = Object.create(null);
      if (absent === undefined) {
        absent = [];
      } else if (!Array.isArray(absent)) {
        errors.push("support.intentionally_absent must be an array");
        absent = [];
      }
      var i;
      for (i = 0; i < absent.length; i += 1) {
        var key = asText(absent[i]);
        if (STAGE3_SUPPORT_KEYS.indexOf(key) === -1) {
          errors.push("support.intentionally_absent[" + i + "] unknown support key");
        } else if (absentSet[key]) {
          errors.push("support.intentionally_absent duplicate:" + key);
        } else {
          absentSet[key] = true;
        }
      }
      for (i = 0; i < STAGE3_SUPPORT_KEYS.length; i += 1) {
        var supportKey = STAGE3_SUPPORT_KEYS[i];
        var present = Object.prototype.hasOwnProperty.call(obj, supportKey);
        if (present && absentSet[supportKey]) {
          errors.push("support." + supportKey + " must not be both present and intentionally_absent");
        } else if (present) {
          if (typeof obj[supportKey] !== "string" || !asText(obj[supportKey])) {
            errors.push("support." + supportKey + " must be omitted when empty");
          }
        } else if (!absentSet[supportKey]) {
          errors.push(
            "support." + supportKey + " must be present or listed in intentionally_absent"
          );
        }
      }
      return { ok: errors.length === 0, errors: errors, value: obj };
    }

    function validateRecordEntry(entry, index, seenIds, errors) {
      var prefix = "learning_return.record.entries[" + index + "]";
      if (!isPlainObject(entry)) {
        errors.push(prefix + " invalid");
        return;
      }
      collectDisallowedKeys(entry, ENTRY_ALLOWED_KEYS, prefix, errors);
      var entryId = asText(entry.entry_id);
      if (!entryId) errors.push(prefix + ".entry_id required");
      else if (!/^[A-Za-z0-9_-]+$/.test(entryId)) errors.push(prefix + ".entry_id invalid");
      else if (seenIds[entryId]) errors.push("duplicate_record_entry_id:" + entryId);
      else seenIds[entryId] = true;
      if (
        entry.order == null ||
        typeof entry.order !== "number" ||
        !isFinite(entry.order)
      ) {
        errors.push(prefix + ".order required");
      }
      if (typeof entry.label !== "string" || !asText(entry.label)) {
        errors.push(prefix + ".label required");
      }
      rejectEmptyOptionalString(entry, "prompt", prefix, errors);
      if (Object.prototype.hasOwnProperty.call(entry, "artefact")) {
        var artefact = entry.artefact;
        if (!isPlainObject(artefact)) {
          errors.push(prefix + ".artefact must be an object when present");
        } else {
          collectDisallowedKeys(artefact, ARTEFACT_ALLOWED_KEYS, prefix + ".artefact", errors);
          var elId = asText(artefact.elicitation_id);
          if (!elId) errors.push(prefix + ".artefact.elicitation_id required");
          else if (!/^[A-Za-z0-9_-]+$/.test(elId)) {
            errors.push(prefix + ".artefact.elicitation_id invalid:" + elId);
          }
          if (asText(artefact.response_kind).toLowerCase() !== "constructed_text") {
            errors.push(prefix + ".artefact.response_kind must be constructed_text");
          }
          rejectEmptyOptionalString(artefact, "label", prefix + ".artefact", errors);
          rejectEmptyOptionalString(artefact, "prompt", prefix + ".artefact", errors);
        }
      }
    }

    function validateLearningReturnPartial(input, options) {
      var opts = isPlainObject(options) ? options : {};
      var parsedRes = parseJsonObjectInput(input, "learning_return");
      if (!parsedRes.ok) return { ok: false, errors: [parsedRes.error] };
      var obj = parsedRes.value;
      var errors = [];
      productFitBlocksDownstream(opts.situation, "learning_return", errors);
      validateStageEnvelope(obj, "learning_return", errors);
      collectDisallowedKeys(obj, STAGE4_ALLOWED_KEYS, "learning_return", errors);
      STAGE4_OPTIONAL_KEYS.forEach(function (key) {
        rejectEmptyOptionalString(obj, key, "learning_return", errors);
      });
      if (!isPlainObject(obj.record)) {
        errors.push("learning_return.record required");
      } else {
        collectDisallowedKeys(obj.record, RECORD_ALLOWED_KEYS, "learning_return.record", errors);
        requireNonEmptyString(obj.record, "retain", "learning_return.record", errors);
        if (!Array.isArray(obj.record.entries)) {
          errors.push("learning_return.record.entries must be an array");
        } else {
          var seen = Object.create(null);
          var i;
          for (i = 0; i < obj.record.entries.length; i += 1) {
            validateRecordEntry(obj.record.entries[i], i, seen, errors);
          }
        }
      }
      if (!isPlainObject(obj.reconnection)) {
        errors.push("learning_return.reconnection required");
      } else {
        collectDisallowedKeys(
          obj.reconnection,
          RECONNECTION_ALLOWED_KEYS,
          "learning_return.reconnection",
          errors
        );
        requireNonEmptyString(obj.reconnection, "destination", "learning_return.reconnection", errors);
        requireNonEmptyString(obj.reconnection, "use", "learning_return.reconnection", errors);
      }
      return { ok: errors.length === 0, errors: errors, value: obj };
    }

    function validateEditorialOpeningImage(img, errors) {
      if (!isPlainObject(img)) {
        errors.push("design_page.editorial_opening_image required");
        return;
      }
      collectDisallowedKeys(
        img,
        STAGE5_OPENING_IMAGE_ALLOWED_KEYS,
        "design_page.editorial_opening_image",
        errors
      );
      var decision = asText(img.decision).toLowerCase();
      if (decision === "generate") {
        if (!asText(img.subject)) errors.push("design_page.editorial_opening_image.subject required");
        if (!asText(img.context)) errors.push("design_page.editorial_opening_image.context required");
        if (!asText(img.caption_intent)) {
          errors.push("design_page.editorial_opening_image.caption_intent required");
        }
        if (img.alt_text !== "") {
          errors.push('design_page.editorial_opening_image.alt_text must be "" when decision is generate');
        }
        if (!asText(img.detailed_description)) {
          errors.push("design_page.editorial_opening_image.detailed_description required");
        }
      } else if (decision === "skip") {
        if (!asText(img.skip_reason)) {
          errors.push("design_page.editorial_opening_image.skip_reason required when decision is skip");
        }
      } else {
        errors.push('design_page.editorial_opening_image.decision must be "generate" or "skip"');
      }
    }

    function validateDesignPagePartial(input, options) {
      var opts = isPlainObject(options) ? options : {};
      var parsedRes = parseJsonObjectInput(input, "design_page");
      if (!parsedRes.ok) return { ok: false, errors: [parsedRes.error] };
      var obj = parsedRes.value;
      var errors = [];
      productFitBlocksDownstream(opts.situation, "design_page", errors);
      if (isMonolithicSituatedTaskDesignPageShape(obj)) {
        errors.push("monolithic_capture_rejected_for_progressive_workflow");
      }
      if (asText(obj.artifact_type).toLowerCase() !== FINAL_PAGE_ARTIFACT_TYPE) {
        errors.push('design_page.artifact_type must be "page"');
      }
      if (asText(obj.schema_version) !== FINAL_PAGE_SCHEMA_VERSION) {
        errors.push('design_page.schema_version must be "2.0.0"');
      }
      collectDisallowedKeys(obj, STAGE5_ALLOWED_KEYS, "design_page", errors);
      if (typeof obj.title !== "string" || !asText(obj.title)) {
        errors.push("design_page.title required");
      }
      validateEditorialOpeningImage(obj.editorial_opening_image, errors);

      var sectionIds = Object.create(null);
      var sectionOrders = Object.create(null);
      if (!Array.isArray(obj.sections) || !obj.sections.length) {
        errors.push("design_page.sections must be a non-empty array");
      } else {
        var si;
        for (si = 0; si < obj.sections.length; si += 1) {
          var sec = obj.sections[si];
          var prefix = "design_page.sections[" + si + "]";
          if (!isPlainObject(sec)) {
            errors.push(prefix + " invalid");
            continue;
          }
          collectDisallowedKeys(sec, STAGE5_SECTION_ALLOWED_KEYS, prefix, errors);
          var sid = asText(sec.section_id);
          if (!sid) errors.push(prefix + ".section_id required");
          else if (sectionIds[sid]) errors.push("duplicate_section_id:" + sid);
          else sectionIds[sid] = true;
          if (typeof sec.title !== "string" || !asText(sec.title)) {
            errors.push(prefix + ".title required");
          }
          if (typeof sec.order !== "number" || !isFinite(sec.order)) {
            errors.push(prefix + ".order required");
          } else if (sectionOrders[String(sec.order)]) {
            errors.push(prefix + ".order duplicate");
          } else {
            sectionOrders[String(sec.order)] = true;
          }
          if (typeof sec.exposition !== "string" || !asText(sec.exposition)) {
            errors.push(prefix + ".exposition required");
          }
          if (Object.prototype.hasOwnProperty.call(sec, "evidence")) {
            var evidenceMod = resolveEvidenceMod();
            if (!evidenceMod || typeof evidenceMod.validateSituatedTaskEvidence !== "function") {
              errors.push(prefix + ".situated_task_evidence_module_unavailable");
            } else {
              var evidenceGate = evidenceMod.validateSituatedTaskEvidence(
                sec.evidence,
                prefix + ".evidence"
              );
              if (!evidenceGate.ok) {
                evidenceGate.errors.forEach(function (err) {
                  errors.push(err);
                });
              }
            }
          }
        }
      }

      var knownEntries = Object.create(null);
      var learningReturn = isPlainObject(opts.learningReturn) ? opts.learningReturn : null;
      if (
        learningReturn &&
        isPlainObject(learningReturn.record) &&
        Array.isArray(learningReturn.record.entries)
      ) {
        learningReturn.record.entries.forEach(function (entry) {
          var id = asText(entry && entry.entry_id);
          if (id) knownEntries[id] = true;
        });
      }
      if (obj.record_placement === undefined) {
        errors.push("design_page.record_placement required");
      } else if (!Array.isArray(obj.record_placement)) {
        errors.push("design_page.record_placement must be an array");
      } else {
        var seenPlacement = Object.create(null);
        var pi;
        for (pi = 0; pi < obj.record_placement.length; pi += 1) {
          var placement = obj.record_placement[pi];
          var pPrefix = "design_page.record_placement[" + pi + "]";
          if (!isPlainObject(placement)) {
            errors.push(pPrefix + " invalid");
            continue;
          }
          collectDisallowedKeys(placement, STAGE5_PLACEMENT_ALLOWED_KEYS, pPrefix, errors);
          var entryId = asText(placement.entry_id);
          if (!entryId) errors.push(pPrefix + ".entry_id required");
          else if (seenPlacement[entryId]) errors.push("duplicate_record_placement:" + entryId);
          else {
            seenPlacement[entryId] = true;
            if (learningReturn && !knownEntries[entryId]) {
              errors.push(pPrefix + ".entry_id unknown:" + entryId);
            }
          }
          if (Object.prototype.hasOwnProperty.call(placement, "after_section_id")) {
            var afterId = asText(placement.after_section_id);
            if (!afterId) errors.push(pPrefix + ".after_section_id required");
            else if (!sectionIds[afterId]) {
              errors.push(pPrefix + ".after_section_id unknown section_id:" + afterId);
            }
          }
        }
      }

      var visualCount = 0;
      VISUAL_KEYS.forEach(function (key) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) visualCount += 1;
      });
      if (visualCount && visualCount !== VISUAL_KEYS.length) {
        errors.push(
          "design_page visual planning must include visual_affordance_schema_version, activities_visual_review, and visual_affordances together, or omit all three"
        );
      } else if (visualCount === VISUAL_KEYS.length) {
        if (typeof obj.visual_affordance_schema_version !== "string" || !asText(obj.visual_affordance_schema_version)) {
          errors.push("design_page.visual_affordance_schema_version required");
        }
        if (!Array.isArray(obj.activities_visual_review)) {
          errors.push("design_page.activities_visual_review must be an array");
        }
        if (!Array.isArray(obj.visual_affordances)) {
          errors.push("design_page.visual_affordances must be an array");
        }
      }

      if (!isPlainObject(obj.assembly_state)) {
        errors.push("design_page.assembly_state required");
      } else {
        collectDisallowedKeys(
          obj.assembly_state,
          STAGE5_ASSEMBLY_ALLOWED_KEYS,
          "design_page.assembly_state",
          errors
        );
        if (asText(obj.assembly_state.current_stage) !== "design_page") {
          errors.push('design_page.assembly_state.current_stage must be "design_page"');
        }
        if (obj.assembly_state.calls_model !== true) {
          errors.push("design_page.assembly_state.calls_model must be true");
        }
        var enriched = Array.isArray(obj.assembly_state.enriched_by)
          ? obj.assembly_state.enriched_by
          : [];
        if (
          !enriched.some(function (item) {
            return asText(item).toLowerCase() === "design_page";
          })
        ) {
          errors.push("design_page.assembly_state.enriched_by must include design_page");
        }
      }

      var evidenceModForImages = resolveEvidenceMod();
      if (evidenceModForImages && typeof evidenceModForImages.collectGenerateAffordanceConflicts === "function") {
        evidenceModForImages.collectGenerateAffordanceConflicts(obj).forEach(function (err) {
          errors.push(err);
        });
      }

      return { ok: errors.length === 0, errors: errors, value: obj };
    }

    function copySupportAndRecordKeys(target, support, learningReturn) {
      STAGE3_SUPPORT_KEYS.forEach(function (key) {
        if (support && typeof support[key] === "string" && asText(support[key])) {
          target[key] = asText(support[key]);
        }
      });
      STAGE4_OPTIONAL_KEYS.forEach(function (key) {
        if (learningReturn && typeof learningReturn[key] === "string" && asText(learningReturn[key])) {
          target[key] = asText(learningReturn[key]);
        }
      });
    }

    function copyEntry(entry) {
      var out = {
        entry_id: asText(entry.entry_id),
        order: entry.order,
        label: asText(entry.label)
      };
      if (typeof entry.prompt === "string" && asText(entry.prompt)) {
        out.prompt = asText(entry.prompt);
      }
      if (isPlainObject(entry.artefact)) {
        var artefact = {
          elicitation_id: asText(entry.artefact.elicitation_id),
          response_kind: "constructed_text"
        };
        if (typeof entry.artefact.label === "string" && asText(entry.artefact.label)) {
          artefact.label = asText(entry.artefact.label);
        }
        if (typeof entry.artefact.prompt === "string" && asText(entry.artefact.prompt)) {
          artefact.prompt = asText(entry.artefact.prompt);
        }
        out.artefact = artefact;
      }
      return out;
    }

    function assembleSituatedTaskPageFromPartials(partialsInput, options) {
      var opts = isPlainObject(options) ? options : {};
      if (!isPlainObject(partialsInput)) {
        return { ok: false, page: null, errors: ["partials_object_required"], warnings: [] };
      }
      var missing = [];
      var i;
      for (i = 0; i < STAGE_ORDER.length; i += 1) {
        var stageName = STAGE_ORDER[i];
        if (partialsInput[stageName] == null || partialsInput[stageName] === "") {
          missing.push("missing_required_stage:" + stageName);
        }
      }
      if (missing.length) {
        if (partialsInput.design_page) {
          var probe = parseJsonObjectInput(partialsInput.design_page, "design_page");
          if (probe.ok && isMonolithicSituatedTaskDesignPageShape(probe.value)) {
            missing.unshift("monolithic_capture_rejected_for_progressive_workflow");
          }
        }
        return { ok: false, page: null, errors: missing, warnings: [] };
      }

      var situation = validateSituationPartial(partialsInput.situation);
      if (!situation.ok) return { ok: false, page: null, errors: situation.errors, warnings: [] };
      if (asText(situation.value.product_fit) !== "situated_task") {
        return {
          ok: false,
          page: null,
          errors: ["product_fit_blocks_downstream"],
          warnings: []
        };
      }

      var activity = validateActivityPartial(partialsInput.activity, { situation: situation.value });
      if (!activity.ok) return { ok: false, page: null, errors: activity.errors, warnings: [] };

      var support = validateSupportPartial(partialsInput.support, { situation: situation.value });
      if (!support.ok) return { ok: false, page: null, errors: support.errors, warnings: [] };

      var learningReturn = validateLearningReturnPartial(partialsInput.learning_return, {
        situation: situation.value
      });
      if (!learningReturn.ok) {
        return { ok: false, page: null, errors: learningReturn.errors, warnings: [] };
      }

      var designPage = validateDesignPagePartial(partialsInput.design_page, {
        situation: situation.value,
        learningReturn: learningReturn.value
      });
      if (!designPage.ok) return { ok: false, page: null, errors: designPage.errors, warnings: [] };

      var placementById = Object.create(null);
      designPage.value.record_placement.forEach(function (row) {
        placementById[asText(row.entry_id)] = row;
      });

      var entries = learningReturn.value.record.entries
        .slice()
        .sort(function (a, b) {
          return Number(a.order) - Number(b.order);
        })
        .map(function (entry) {
          var copied = copyEntry(entry);
          var placement = placementById[copied.entry_id];
          if (placement && asText(placement.after_section_id)) {
            copied.placement = { after_section_id: asText(placement.after_section_id) };
          }
          return copied;
        });

      var evidenceMod = resolveEvidenceMod();
      var evidenceCopyBlocked = false;
      var sections = designPage.value.sections
        .slice()
        .sort(function (a, b) {
          return Number(a.order) - Number(b.order);
        })
        .map(function (sec) {
          var copied = {
            section_id: asText(sec.section_id),
            title: asText(sec.title),
            order: sec.order,
            exposition: String(sec.exposition)
          };
          if (isPlainObject(sec.evidence)) {
            if (!evidenceMod || typeof evidenceMod.copySituatedTaskEvidence !== "function") {
              evidenceCopyBlocked = true;
            } else {
              copied.evidence = evidenceMod.copySituatedTaskEvidence(sec.evidence);
              if (!copied.evidence) evidenceCopyBlocked = true;
            }
          }
          return copied;
        });
      if (evidenceCopyBlocked) {
        return {
          ok: false,
          page: null,
          errors: ["situated_task_evidence_module_unavailable"],
          warnings: []
        };
      }

      var situatedLearning = {
        purpose: {
          learning_intent: asText(situation.value.purpose.learning_intent),
          activity_rationale: asText(situation.value.purpose.activity_rationale)
        },
        activity: {
          undertaking: asText(activity.value.activity.undertaking),
          context: asText(activity.value.activity.context),
          learner_agency: asText(activity.value.activity.learner_agency)
        },
        record: {
          retain: asText(learningReturn.value.record.retain),
          entries: entries
        },
        reconnection: {
          destination: asText(learningReturn.value.reconnection.destination),
          use: asText(learningReturn.value.reconnection.use)
        }
      };
      copySupportAndRecordKeys(situatedLearning, support.value, learningReturn.value);

      var page = {
        artifact_type: FINAL_PAGE_ARTIFACT_TYPE,
        schema_version: FINAL_PAGE_SCHEMA_VERSION,
        title: asText(designPage.value.title),
        activities: [],
        sections: sections,
        situated_learning: situatedLearning,
        editorial_opening_image: deepClone(designPage.value.editorial_opening_image),
        assembly_state: {
          current_stage: "design_page",
          enriched_by: STAGE_ORDER.slice(),
          calls_model: true
        }
      };
      if (Object.prototype.hasOwnProperty.call(designPage.value, "visual_affordances")) {
        page.visual_affordance_schema_version = asText(designPage.value.visual_affordance_schema_version);
        page.activities_visual_review = deepClone(designPage.value.activities_visual_review);
        page.visual_affordances = deepClone(designPage.value.visual_affordances);
      }

      var designMod = resolveDesignPageMod();
      if (!designMod || typeof designMod.validateSituatedTaskDesignPage !== "function") {
        return {
          ok: false,
          page: null,
          errors: ["situated_task_design_page_module_unavailable"],
          warnings: []
        };
      }
      var finalGate = designMod.validateSituatedTaskDesignPage(page, {
        requiredLearnerArtefacts: Array.isArray(opts.requiredLearnerArtefacts)
          ? opts.requiredLearnerArtefacts
          : []
      });
      if (!finalGate || !finalGate.ok) {
        return {
          ok: false,
          page: null,
          errors: (finalGate && finalGate.errors) || ["final_situated_task_page_invalid"],
          warnings: []
        };
      }
      return { ok: true, page: page, errors: [], warnings: [] };
    }

    function resolveSituatedTaskPageByMode(wf, input, options) {
      var opts = isPlainObject(options) ? options : {};
      var mode = classifySituatedTaskWorkflowMode(wf);
      if (mode === "progressive") {
        if (!isPlainObject(input)) {
          return {
            ok: false,
            mode: "progressive",
            page: null,
            errors: ["progressive_stage_captures_required"],
            warnings: []
          };
        }
        if (isMonolithicSituatedTaskDesignPageShape(input)) {
          return {
            ok: false,
            mode: "progressive",
            page: null,
            errors: ["monolithic_capture_rejected_for_progressive_workflow"],
            warnings: []
          };
        }
        var assembled = assembleSituatedTaskPageFromPartials(input, opts);
        return {
          ok: assembled.ok,
          mode: "progressive",
          page: assembled.page,
          errors: assembled.errors,
          warnings: assembled.warnings
        };
      }

      var legacyRaw =
        isPlainObject(input) && Object.prototype.hasOwnProperty.call(input, "design_page")
          ? input.design_page
          : input;
      var parsedLegacy = parseJsonObjectInput(legacyRaw, "situated_task_page");
      if (!parsedLegacy.ok) {
        return {
          ok: false,
          mode: "legacy_monolithic",
          page: null,
          errors: [parsedLegacy.error],
          warnings: []
        };
      }
      var designMod = resolveDesignPageMod();
      if (!designMod || typeof designMod.validateSituatedTaskDesignPage !== "function") {
        return {
          ok: false,
          mode: "legacy_monolithic",
          page: null,
          errors: ["situated_task_design_page_module_unavailable"],
          warnings: []
        };
      }
      var legacyGate = designMod.validateSituatedTaskDesignPage(parsedLegacy.value, {
        requiredLearnerArtefacts: Array.isArray(opts.requiredLearnerArtefacts)
          ? opts.requiredLearnerArtefacts
          : []
      });
      if (!legacyGate || !legacyGate.ok) {
        return {
          ok: false,
          mode: "legacy_monolithic",
          page: null,
          errors: (legacyGate && legacyGate.errors) || ["invalid_situated_task_page"],
          warnings: []
        };
      }
      return {
        ok: true,
        mode: "legacy_monolithic",
        page: deepClone(parsedLegacy.value),
        errors: [],
        warnings: []
      };
    }

    function pushHandoffLine(lines, label, value) {
      var text = asText(value);
      if (!text) return;
      lines.push(label + ": " + text);
    }

    /**
     * Compact anchors for the next stage. Field values the next stage must
     * honour are included once. The section does not dump raw JSON and does
     * not ask for design commentary.
     */
    function buildAuthoritativeStageHandoffSection(targetStage, captures) {
      var stage = asText(targetStage).toLowerCase();
      var src = isPlainObject(captures) ? captures : {};
      var idx = STAGE_ORDER.indexOf(stage);
      if (idx <= 0) return "";
      var lines = [
        "AUTHORITATIVE STAGE HANDOFF",
        "These decisions are already accepted. Use them. Do not restate them and do not redesign them."
      ];
      var situation = isPlainObject(src.situation) ? src.situation : null;
      if (situation) {
        if (isPlainObject(situation.purpose)) {
          pushHandoffLine(lines, "Learning intent", situation.purpose.learning_intent);
          pushHandoffLine(lines, "Why situated activity", situation.purpose.activity_rationale);
        }
        if (stage !== "design_page") {
          pushHandoffLine(lines, "Learner context", situation.learner_context);
        }
        pushHandoffLine(lines, "Authentic opportunity", situation.authentic_opportunity);
        pushHandoffLine(lines, "Constraints", situation.constraints);
        if (
          isPlainObject(situation.handoff) &&
          asText(situation.handoff.kind) === "prior_learner_work"
        ) {
          pushHandoffLine(lines, "Earlier learner work", situation.handoff.earlier_work);
          pushHandoffLine(lines, "How that work is used", situation.handoff.how_used);
        }
      }
      if (idx >= 2) {
        var activity = isPlainObject(src.activity) ? src.activity : null;
        var activityBody = activity && isPlainObject(activity.activity) ? activity.activity : null;
        if (activityBody) {
          pushHandoffLine(lines, "Undertaking", activityBody.undertaking);
          pushHandoffLine(lines, "Activity context", activityBody.context);
          pushHandoffLine(lines, "Learner agency", activityBody.learner_agency);
        }
        if (activity) pushHandoffLine(lines, "Scope", activity.scope);
      }
      if (idx >= 3) {
        var support = isPlainObject(src.support) ? src.support : null;
        if (support) {
          var s;
          for (s = 0; s < STAGE3_SUPPORT_KEYS.length; s += 1) {
            pushHandoffLine(lines, "Support " + STAGE3_SUPPORT_KEYS[s], support[STAGE3_SUPPORT_KEYS[s]]);
          }
          if (Array.isArray(support.intentionally_absent) && support.intentionally_absent.length) {
            pushHandoffLine(
              lines,
              "Support intentionally absent",
              support.intentionally_absent.join(", ")
            );
          }
        }
      }
      if (stage === "design_page") {
        var learningReturn = isPlainObject(src.learning_return) ? src.learning_return : null;
        var record = learningReturn && isPlainObject(learningReturn.record) ? learningReturn.record : null;
        if (record) {
          pushHandoffLine(lines, "What the learner retains", record.retain);
          if (Array.isArray(record.entries)) {
            var e;
            for (e = 0; e < record.entries.length; e += 1) {
              var entry = record.entries[e];
              if (!isPlainObject(entry)) continue;
              var elicitation = isPlainObject(entry.artefact)
                ? asText(entry.artefact.elicitation_id)
                : "";
              lines.push(
                "Record entry: " +
                  asText(entry.entry_id) +
                  " order " +
                  String(entry.order == null ? "" : entry.order) +
                  (asText(entry.label) ? " — " + asText(entry.label) : "") +
                  (elicitation ? " elicitation_id " + elicitation : "")
              );
            }
          }
        }
        if (learningReturn && isPlainObject(learningReturn.reconnection)) {
          pushHandoffLine(lines, "Reconnection destination", learningReturn.reconnection.destination);
          pushHandoffLine(lines, "Reconnection use", learningReturn.reconnection.use);
        }
      }
      return lines.join("\n");
    }

    return {
      STAGE_ARTIFACT_TYPE: STAGE_ARTIFACT_TYPE,
      STAGE_SCHEMA_VERSION: STAGE_SCHEMA_VERSION,
      FINAL_PAGE_ARTIFACT_TYPE: FINAL_PAGE_ARTIFACT_TYPE,
      FINAL_PAGE_SCHEMA_VERSION: FINAL_PAGE_SCHEMA_VERSION,
      PROGRESSIVE_CAPTURE_VERSION: PROGRESSIVE_CAPTURE_VERSION,
      STAGE_ORDER: STAGE_ORDER.slice(),
      STAGE_CANONICAL_STEP_IDS: Object.keys(STAGE_CANONICAL_STEP_IDS).reduce(function (acc, key) {
        acc[key] = STAGE_CANONICAL_STEP_IDS[key].slice();
        return acc;
      }, {}),
      DESIGN_PAGE_OWNED_TOP_LEVEL_FIELDS: DESIGN_PAGE_OWNED_TOP_LEVEL_FIELDS.slice(),
      readProgressiveCaptureVersion: readProgressiveCaptureVersion,
      isSituatedTaskWorkflowRecord: isSituatedTaskWorkflowRecord,
      isProgressiveSituatedTaskWorkflow: isProgressiveSituatedTaskWorkflow,
      classifySituatedTaskWorkflowMode: classifySituatedTaskWorkflowMode,
      isMonolithicSituatedTaskDesignPageShape: isMonolithicSituatedTaskDesignPageShape,
      validateSituationPartial: validateSituationPartial,
      validateActivityPartial: validateActivityPartial,
      validateSupportPartial: validateSupportPartial,
      validateLearningReturnPartial: validateLearningReturnPartial,
      validateDesignPagePartial: validateDesignPagePartial,
      assembleSituatedTaskPageFromPartials: assembleSituatedTaskPageFromPartials,
      resolveSituatedTaskPageByMode: resolveSituatedTaskPageByMode,
      buildAuthoritativeStageHandoffSection: buildAuthoritativeStageHandoffSection
    };
  }
);
