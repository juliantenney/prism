/**
 * Sprint 91 WP3 — Learning Journey Design Page (shared page contract).
 *
 * GPT synthesises an ordinary artifact_type "page" in the continuous Run chat
 * (Step 5), using Expository-compatible sections[].exposition plus a non-rendering
 * commissions sidecar. PRISM validates LJ semantics, then renders via the shared
 * learner renderer. Steps 1–4 reasoning lives in the same chat only.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PRISM_LEARNING_JOURNEY_DESIGN_PAGE = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var ARTIFACT_TYPE = "page";
  var SCHEMA_VERSION = "2.0.0";
  var PRODUCT_ID = "learning_journey";
  var PUBLISH_ROUTE = "learning_journey_page";
  var COMMISSION_DURATIONS_BEGIN = "<<<COMMISSION_DURATIONS_BEGIN>>>";
  var COMMISSION_DURATIONS_END = "<<<COMMISSION_DURATIONS_END>>>";
  var SUPPORTED_PRODUCT_IDS = {
    interactive: true,
    practice: true,
    expository: true,
    assessment_pack: true,
    situated_task: true
  };

  function asText(value) {
    return String(value == null ? "" : value).trim();
  }

  function asNumber(value, fallback) {
    var n = Number(value);
    return isFinite(n) ? n : fallback;
  }

  /**
   * Strict positive-integer validation for structured Learning Journey durations.
   * Never parses prose strings or coerces units such as "15 minutes".
   */
  function validateStructuredPositiveIntegerMinutes(raw, label) {
    var fieldLabel = asText(label) || "allocated_minutes";
    if (raw === undefined || raw === null) {
      return { present: false, valid: true, value: null, error: "" };
    }
    if (typeof raw !== "number" || !isFinite(raw) || raw <= 0 || Math.floor(raw) !== raw) {
      return {
        present: true,
        valid: false,
        value: null,
        error: fieldLabel + " must be a positive integer"
      };
    }
    return { present: true, valid: true, value: raw, error: "" };
  }

  function readCommissionStructuredAllocatedMinutes(commission) {
    var row = commission && typeof commission === "object" ? commission : {};
    var checks = [
      { key: "allocated_minutes", check: validateStructuredPositiveIntegerMinutes(row.allocated_minutes, "allocated_minutes") },
      { key: "allocatedMinutes", check: validateStructuredPositiveIntegerMinutes(row.allocatedMinutes, "allocatedMinutes") },
      {
        key: "commissioned_duration_minutes",
        check: validateStructuredPositiveIntegerMinutes(row.commissioned_duration_minutes, "commissioned_duration_minutes")
      },
      {
        key: "commissionedDurationMinutes",
        check: validateStructuredPositiveIntegerMinutes(row.commissionedDurationMinutes, "commissionedDurationMinutes")
      }
    ];
    var presentFields = [];
    var i;
    for (i = 0; i < checks.length; i += 1) {
      if (!checks[i].check.present) continue;
      if (!checks[i].check.valid) {
        return {
          present: true,
          valid: false,
          conflict: false,
          value: null,
          sourceField: checks[i].key,
          error: checks[i].check.error
        };
      }
      presentFields.push({ key: checks[i].key, value: checks[i].check.value });
    }
    if (Object.prototype.hasOwnProperty.call(row, "duration_minutes") && row.duration_minutes != null) {
      var durCheck = validateStructuredPositiveIntegerMinutes(row.duration_minutes, "duration_minutes");
      if (!durCheck.valid) {
        return {
          present: true,
          valid: false,
          conflict: false,
          value: null,
          sourceField: "duration_minutes",
          error: durCheck.error
        };
      }
      presentFields.push({ key: "duration_minutes", value: durCheck.value });
    }
    if (!presentFields.length) {
      return {
        present: false,
        valid: true,
        conflict: false,
        value: null,
        sourceField: "",
        error: ""
      };
    }
    var canonical = presentFields[0];
    for (i = 1; i < presentFields.length; i += 1) {
      if (presentFields[i].value !== canonical.value) {
        return {
          present: true,
          valid: false,
          conflict: true,
          value: null,
          sourceField: canonical.key,
          error:
            "conflicting structured duration fields (" +
            canonical.key +
            "=" +
            canonical.value +
            " vs " +
            presentFields[i].key +
            "=" +
            presentFields[i].value +
            ")"
        };
      }
    }
    return {
      present: true,
      valid: true,
      conflict: false,
      value: canonical.value,
      sourceField: canonical.key,
      error: ""
    };
  }

  /**
   * Extract canonical Step 4 structured durations from <<<COMMISSION_DURATIONS_BEGIN>>> ... <<<COMMISSION_DURATIONS_END>>>.
   * Zero prose parsing fallback: returns kind="missing" if markers are absent.
   */
  function extractCommissionDurationsFromCommissioningText(text, options) {
    var src = String(text == null ? "" : text);
    var opts = options && typeof options === "object" ? options : {};
    var parentCheck = validateStructuredPositiveIntegerMinutes(
      opts.parentAuthoritativeMinutes,
      "parent_authoritative_minutes"
    );
    var firstBegin = src.indexOf(COMMISSION_DURATIONS_BEGIN);
    var firstEnd = src.indexOf(COMMISSION_DURATIONS_END);
    if (firstBegin === -1 && firstEnd === -1) {
      return {
        ok: false,
        kind: "missing",
        journeyAllocatedMinutes: null,
        componentAllocatedSum: 0,
        commissions: [],
        byCommissionId: {},
        errors: ["commission_durations_block_missing"]
      };
    }
    var lastBegin = src.lastIndexOf(COMMISSION_DURATIONS_BEGIN);
    var lastEnd = src.lastIndexOf(COMMISSION_DURATIONS_END);
    if (
      firstBegin === -1 ||
      firstEnd === -1 ||
      firstBegin !== lastBegin ||
      firstEnd !== lastEnd ||
      firstEnd <= firstBegin
    ) {
      return {
        ok: false,
        kind: "malformed",
        journeyAllocatedMinutes: null,
        componentAllocatedSum: 0,
        commissions: [],
        byCommissionId: {},
        errors: ["commission_durations_markers_malformed"]
      };
    }
    var rawJson = src
      .slice(firstBegin + COMMISSION_DURATIONS_BEGIN.length, firstEnd)
      .trim();
    var parsed = null;
    try {
      parsed = JSON.parse(rawJson);
    } catch (_err) {
      return {
        ok: false,
        kind: "malformed",
        journeyAllocatedMinutes: null,
        componentAllocatedSum: 0,
        commissions: [],
        byCommissionId: {},
        errors: ["commission_durations_invalid_json"]
      };
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        kind: "malformed",
        journeyAllocatedMinutes: null,
        componentAllocatedSum: 0,
        commissions: [],
        byCommissionId: {},
        errors: ["commission_durations_payload_must_be_object"]
      };
    }
    var errors = [];
    if (!parentCheck.valid) errors.push(parentCheck.error);
    var parentMin = parentCheck.present && parentCheck.valid ? parentCheck.value : null;
    var rawJourneyMin =
      parsed.journey_allocated_minutes !== undefined
        ? parsed.journey_allocated_minutes
        : parsed.journeyAllocatedMinutes;
    var journeyCheck = validateStructuredPositiveIntegerMinutes(
      rawJourneyMin,
      "journey_allocated_minutes"
    );
    if (!journeyCheck.valid) {
      errors.push(journeyCheck.error);
    } else if (!journeyCheck.present && opts.allowMissingJourneyAllocatedMinutes !== true) {
      errors.push(
        parentMin != null
          ? "journey_allocated_minutes required to confirm authoritative parent Learning Journey allocation (" +
              parentMin +
              " min)"
          : "journey_allocated_minutes required in Step 4 COMMISSION_DURATIONS"
      );
    } else if (parentMin != null && journeyCheck.present && journeyCheck.value !== parentMin) {
      errors.push(
        "journey_duration_conflict: Step 4 journey_allocated_minutes (" +
          journeyCheck.value +
          ") disagrees with authoritative Learning Journey duration (" +
          parentMin +
          "); Step 4 must not redefine the parent allocation"
      );
    }
    if (!Array.isArray(parsed.commissions) || !parsed.commissions.length) {
      errors.push("commissions must be a non-empty array");
    }
    var byCommissionId = {};
    var normalizedCommissions = [];
    var rows = Array.isArray(parsed.commissions) ? parsed.commissions : [];
    var componentAllocatedSum = 0;
    var i;
    for (i = 0; i < rows.length; i += 1) {
      var item = rows[i];
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        errors.push("commissions[" + i + "] must be an object");
        continue;
      }
      var cid = asText(item.commission_id || item.commissionId);
      if (!cid) {
        errors.push("commissions[" + i + "].commission_id required");
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(byCommissionId, cid)) {
        errors.push("duplicate_commission_id:" + cid);
        continue;
      }
      var minCheck = validateStructuredPositiveIntegerMinutes(
        item.allocated_minutes !== undefined ? item.allocated_minutes : item.allocatedMinutes,
        "commissions[" + i + "].allocated_minutes"
      );
      if (!minCheck.present || !minCheck.valid) {
        errors.push(
          minCheck.error || "commissions[" + i + "].allocated_minutes must be a positive integer"
        );
        continue;
      }
      byCommissionId[cid] = minCheck.value;
      componentAllocatedSum += minCheck.value;
      normalizedCommissions.push({
        commission_id: cid,
        allocated_minutes: minCheck.value
      });
    }
    var reconcileTarget =
      parentMin != null
        ? parentMin
        : journeyCheck.present && journeyCheck.valid
          ? journeyCheck.value
          : null;
    if (
      normalizedCommissions.length > 0 &&
      !errors.some(function (e) {
        return /commissions\[/.test(e) || /duplicate_commission_id/.test(e);
      }) &&
      reconcileTarget != null &&
      componentAllocatedSum !== reconcileTarget
    ) {
      errors.push(
        "commission_durations_total_mismatch: sum of commissions[].allocated_minutes (" +
          componentAllocatedSum +
          ") does not reconcile with journey allocation (" +
          reconcileTarget +
          ")"
      );
    }
    if (errors.length) {
      return {
        ok: false,
        kind: "malformed",
        journeyAllocatedMinutes: journeyCheck.valid ? journeyCheck.value : null,
        componentAllocatedSum: componentAllocatedSum,
        commissions: [],
        byCommissionId: {},
        errors: errors
      };
    }
    return {
      ok: true,
      kind: "present",
      journeyAllocatedMinutes: journeyCheck.value,
      componentAllocatedSum: componentAllocatedSum,
      commissions: normalizedCommissions,
      byCommissionId: byCommissionId,
      errors: []
    };
  }

  /**
   * Reconcile Step 5 Design Page durations with Step 4 canonical COMMISSION_DURATIONS
   * and authoritative parent Learning Journey allocation.
   * - Conflicts between parent LJ allocation, Step 4, and Step 5 fail closed.
   * - Step 4 component sum must reconcile with journey_allocated_minutes / parent allocation.
   * - Missing Step 5 allocated_minutes inherits Step 4 structured allocated_minutes verbatim.
   * - Newly authored commissions omitting required structured duration fail closed.
   * - Genuinely legacy pages/commissions without structured duration metadata remain valid (null).
   */
  function reconcileDesignPageCommissionDurations(page, step4Source, options) {
    if (!page || typeof page !== "object" || Array.isArray(page)) {
      return { ok: false, errors: ["not_a_learning_journey_design_page"], page: null };
    }
    var opts = options && typeof options === "object" ? options : {};
    var parentCheck = validateStructuredPositiveIntegerMinutes(
      opts.parentAuthoritativeMinutes,
      "parent_authoritative_minutes"
    );
    var errors = [];
    if (!parentCheck.valid) errors.push(parentCheck.error);
    var parentMin = parentCheck.present && parentCheck.valid ? parentCheck.value : null;

    var step4 = null;
    if (typeof step4Source === "string" && asText(step4Source)) {
      var extracted = extractCommissionDurationsFromCommissioningText(step4Source, {
        parentAuthoritativeMinutes: parentMin
      });
      if (extracted.kind === "malformed") {
        return { ok: false, errors: extracted.errors.slice(), page: null };
      }
      if (extracted.ok) {
        step4 = extracted;
      }
    } else if (step4Source && typeof step4Source === "object") {
      if (step4Source.byCommissionId && typeof step4Source.byCommissionId === "object") {
        step4 = {
          byCommissionId: Object.assign({}, step4Source.byCommissionId),
          journeyAllocatedMinutes:
            step4Source.journeyAllocatedMinutes != null
              ? step4Source.journeyAllocatedMinutes
              : null
        };
      }
    }

    var cloned = JSON.parse(JSON.stringify(page));
    var step4Map = (step4 && step4.byCommissionId) || {};
    var step4Journey =
      step4 && step4.journeyAllocatedMinutes != null ? step4.journeyAllocatedMinutes : null;

    var lj =
      cloned.learning_journey && typeof cloned.learning_journey === "object"
        ? cloned.learning_journey
        : null;
    var dpJourneyRaw = lj
      ? lj.allocated_minutes !== undefined
        ? lj.allocated_minutes
        : lj.allocatedMinutes
      : undefined;
    var dpJourneyCheck = validateStructuredPositiveIntegerMinutes(
      dpJourneyRaw,
      "learning_journey.allocated_minutes"
    );
    if (!dpJourneyCheck.valid) {
      errors.push(dpJourneyCheck.error);
    } else {
      if (parentMin != null && step4Journey != null && step4Journey !== parentMin) {
        errors.push(
          "journey_duration_conflict: Step 4 journey_allocated_minutes (" +
            step4Journey +
            ") disagrees with authoritative Learning Journey duration (" +
            parentMin +
            ")"
        );
      }
      if (parentMin != null && dpJourneyCheck.present && dpJourneyCheck.value !== parentMin) {
        errors.push(
          "journey_duration_conflict: Design Page learning_journey.allocated_minutes (" +
            dpJourneyCheck.value +
            ") disagrees with authoritative Learning Journey duration (" +
            parentMin +
            ")"
        );
      }
      if (step4Journey != null && dpJourneyCheck.present && dpJourneyCheck.value !== step4Journey) {
        errors.push(
          "journey_duration_conflict: Design Page learning_journey.allocated_minutes (" +
            dpJourneyCheck.value +
            ") conflicts with Step 4 journey_allocated_minutes (" +
            step4Journey +
            ")"
        );
      }
    }
    var effectiveJourneyTotal =
      parentMin != null
        ? parentMin
        : step4Journey != null
          ? step4Journey
          : dpJourneyCheck.present && dpJourneyCheck.valid
            ? dpJourneyCheck.value
            : null;
    if (effectiveJourneyTotal != null && !dpJourneyCheck.present && lj) {
      lj.allocated_minutes = effectiveJourneyTotal;
    }

    var commissions = Array.isArray(cloned.commissions) ? cloned.commissions : [];
    var anyCommissionHasStructuredDuration = false;
    var cIdx;
    for (cIdx = 0; cIdx < commissions.length; cIdx += 1) {
      var probeCheck = readCommissionStructuredAllocatedMinutes(commissions[cIdx]);
      if (probeCheck.present) {
        anyCommissionHasStructuredDuration = true;
        break;
      }
    }
    var contractRequired = !!(
      opts.requireStructuredDurations ||
      step4 != null ||
      dpJourneyCheck.present ||
      anyCommissionHasStructuredDuration
    );

    var reconciledById = {};
    var reconciledSum = 0;
    var missingAnyDuration = false;
    var i;
    for (i = 0; i < commissions.length; i += 1) {
      var row = commissions[i];
      if (!row || typeof row !== "object") continue;
      var cid = asText(row.commission_id || row.commissionId);
      var productId = asText(row.product_id || row.productId).toLowerCase();
      var status = normalizeStatus(row.status, productId);
      var dpCheck = readCommissionStructuredAllocatedMinutes(row);
      if (!dpCheck.valid) {
        errors.push("commissions[" + i + "]." + dpCheck.error);
        continue;
      }
      var hasStep4 = !!(cid && Object.prototype.hasOwnProperty.call(step4Map, cid));
      var step4Min = hasStep4 ? step4Map[cid] : null;
      if (hasStep4) {
        var step4Check = validateStructuredPositiveIntegerMinutes(
          step4Min,
          "step4.commissions[" + cid + "].allocated_minutes"
        );
        if (!step4Check.valid || !step4Check.present) {
          errors.push(step4Check.error || "invalid_step4_allocated_minutes:" + cid);
          continue;
        }
        if (dpCheck.present && dpCheck.value !== step4Check.value) {
          errors.push(
            "commission_duration_conflict: commission " +
              cid +
              " Design Page allocated_minutes (" +
              dpCheck.value +
              ") conflicts with Step 4 canonical allocation (" +
              step4Check.value +
              ")"
          );
          continue;
        }
        row.allocated_minutes = step4Check.value;
        reconciledById[cid] = step4Check.value;
        reconciledSum += step4Check.value;
      } else if (dpCheck.present) {
        row.allocated_minutes = dpCheck.value;
        if (cid) reconciledById[cid] = dpCheck.value;
        reconciledSum += dpCheck.value;
      } else {
        missingAnyDuration = true;
        if (contractRequired && status === "supported" && productId !== "interactive") {
          errors.push(
            "commission_duration_missing_required: commission " +
              (cid || "#" + i) +
              " omits required structured allocated_minutes"
          );
        }
      }
    }

    if (
      contractRequired &&
      effectiveJourneyTotal != null &&
      !missingAnyDuration &&
      commissions.length > 0 &&
      reconciledSum !== effectiveJourneyTotal
    ) {
      errors.push(
        "commission_durations_total_mismatch: sum of commissions[].allocated_minutes (" +
          reconciledSum +
          ") does not reconcile with journey allocation (" +
          effectiveJourneyTotal +
          ")"
      );
    }

    if (errors.length) {
      return { ok: false, errors: errors, page: null };
    }
    return {
      ok: true,
      errors: [],
      page: cloned,
      byCommissionId: reconciledById,
      journeyAllocatedMinutes:
        lj && lj.allocated_minutes != null ? lj.allocated_minutes : effectiveJourneyTotal
    };
  }

  function normalizeStatus(raw, productId) {
    var status = asText(raw).toLowerCase();
    if (status === "unsupported" || status === "supported") return status;
    if (!productId) return "unsupported";
    return "supported";
  }

  /**
   * Sprint 94 WP2 — capture-time continuity checks (S94-T-004).
   * Small documented denylists only. Do not grow these into semantic quality scoring.
   *
   * Generic continuation fails only when, after removing these phrases, nothing remains.
   * Introductory use plus a real preceding-activity description therefore passes.
   */
  var GENERIC_CONTINUATION_PHRASES = [
    "continue the previous scenario",
    "continue previous scenario",
    "continue the previous",
    "continue the scenario",
    "same scenario",
    "as before",
    "see previous"
  ];

  var NO_RECURRING_SCENARIO_PHRASES = [
    "this journey has no recurring scenario",
    "this journey has no shared scenario",
    "the journey has no recurring scenario",
    "the journey has no shared scenario",
    "deliberately has no recurring scenario",
    "no recurring scenario",
    "no shared scenario"
  ];

  /**
   * Positive capability / access claims only. Bare mentions of "stored answers"
   * or "previous published outputs" inside explicit prohibitions must not fail —
   * those tokens appear when models restate the no-access limitation.
   */
  var AUTOMATIC_RESPONSE_ACCESS_PHRASES = [
    "automatically transfer",
    "automatically transfers",
    "automatically retrieve",
    "automatically retrieves",
    "automatically retrieved",
    "automatically available",
    "transfers stored answers",
    "transfer stored answers",
    "access to stored answers",
    "uses stored answers",
    "using stored answers",
    "stored answers are available",
    "inspected previous published",
    "inspected earlier published",
    "already inspected previous",
    "already inspected the previous",
    "inspected the previous published",
    "access to previous published outputs",
    "knows previous published outputs",
    "previous responses are available",
    "adapts based on previous answers",
    "adapts based on prior responses",
    "branches based on previous answers",
    "branches based on prior responses",
    "ai grades previous responses",
    "ai marks previous responses"
  ];

  /**
   * Explicit prohibitions may contain denylist substrings
   * ("does not automatically transfer"). Strip those clauses first so only
   * un-negated capability claims fail. Do not treat learner-owned retrieval
   * ("retrieve their own earlier responses") as automatic access.
   */
  var AUTOMATIC_ACCESS_NEGATION_PHRASES = [
    "does not automatically transfer",
    "do not automatically transfer",
    "must not automatically transfer",
    "cannot automatically transfer",
    "will not automatically transfer",
    "never automatically transfer",
    "does not automatically transfers",
    "do not automatically transfers",
    "must not automatically transfers",
    "does not automatically retrieve",
    "do not automatically retrieve",
    "must not automatically retrieve",
    "cannot automatically retrieve",
    "will not automatically retrieve",
    "never automatically retrieve",
    "does not automatically retrieves",
    "do not automatically retrieves",
    "does not automatically retrieved",
    "not automatically transfer",
    "not automatically transfers",
    "not automatically retrieve",
    "not automatically retrieves",
    "not automatically retrieved",
    "not automatically available",
    "are not automatically available",
    "is not automatically available",
    "not already inspected",
    "does not access stored answers",
    "do not access stored answers",
    "must not access stored answers",
    "cannot access stored answers",
    "does not have access to stored answers",
    "do not have access to stored answers",
    "must not assume access to stored answers",
    "do not assume access to stored answers",
    "does not assume access to stored answers",
    "must not assume access to previous published outputs",
    "do not assume access to previous published outputs",
    "does not assume access to previous published outputs",
    "do not inspect previous published outputs",
    "does not inspect previous published outputs",
    "must not inspect previous published outputs",
    "has not inspected previous published outputs",
    "have not inspected previous published outputs",
    "not inspected previous published outputs",
    "previous published outputs are not inspected"
  ];

  function normalizeContinuityText(value) {
    return asText(value)
      .toLowerCase()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function phraseListContains(normalized, phrases) {
    var text = " " + normalized + " ";
    var i;
    for (i = 0; i < phrases.length; i += 1) {
      if (text.indexOf(" " + phrases[i] + " ") !== -1) return true;
    }
    return false;
  }

  function stripPhrases(normalized, phrases) {
    var ordered = phrases.slice().sort(function (a, b) {
      return b.length - a.length;
    });
    var text = " " + asText(normalized) + " ";
    var changed = true;
    while (changed) {
      changed = false;
      var i;
      for (i = 0; i < ordered.length; i += 1) {
        var needle = " " + ordered[i] + " ";
        if (text.indexOf(needle) !== -1) {
          text = text.split(needle).join(" ");
          changed = true;
        }
      }
    }
    return text.replace(/\s+/g, " ").trim();
  }

  function stripNegatedAutomaticAccessClaims(normalized) {
    var text = " " + asText(normalized) + " ";
    text = text.replace(
      /(?:does not|do not|must not|cannot|will not|never) assume(?: that)?(?: [a-z0-9]+){0,10} automatically available /g,
      " "
    );
    text = text.replace(
      /(?:does not|do not|must not|cannot|will not|never) imply that(?: [a-z0-9]+){0,10} automatically transfers? /g,
      " "
    );
    // "Do not claim that the product automatically retrieves..." — prohibition with
    // intervening words between the negation and the denylist capability verb.
    text = text.replace(
      /(?:does not|do not|must not|cannot|will not|never) claim(?: that)?(?: [a-z0-9]+){0,12} automatically (?:transfer|transfers|retrieve|retrieves|retrieved|available) /g,
      " "
    );
    // Prohibition restatements that name the forbidden capability without claiming it.
    text = text.replace(
      /(?:does not|do not|must not|cannot|will not|never)(?: [a-z0-9]+){0,6} (?:assume(?: that)? )?access to stored answers(?: from(?: [a-z0-9]+){0,8})? /g,
      " "
    );
    text = text.replace(
      /(?:does not|do not|must not|cannot|will not|never|has not|have not)(?: [a-z0-9]+){0,4} inspect(?:ed)?(?: [a-z0-9]+){0,6} previous published outputs /g,
      " "
    );
    text = text.replace(
      /(?:does not|do not|must not|cannot|will not|never) automatically transfer stored answers(?: from(?: [a-z0-9]+){0,8})? /g,
      " "
    );
    // Sprint 105 M2 — Reconcile post-Sprint 95/96/103 unified runtime truth:
    // legitimate references to declared read-only learner artefacts ({commission_id}.{elicitation_id})
    // or Learning Journal display are permitted and must not trip the automatic-transfer denylist.
    text = text.replace(
      /declared(?: [a-z0-9]+){0,6} read only(?: [a-z0-9]+){0,6} available /g,
      " "
    );
    text = text.replace(
      /read only(?: [a-z0-9]+){0,6} (?:artefact|artifact|journal)(?: [a-z0-9]+){0,6} available /g,
      " "
    );
    return stripPhrases(text.replace(/\s+/g, " ").trim(), AUTOMATIC_ACCESS_NEGATION_PHRASES);
  }

  function commissionContinuityPrefix(commission, fallbackIndex) {
    var cid = asText(commission && commission.commission_id);
    return "commissions[" + (cid || String(fallbackIndex)) + "]";
  }

  function collectLearningJourneyContinuityErrors(page) {
    var errors = [];
    if (!page || typeof page !== "object" || Array.isArray(page)) return errors;
    if (!Array.isArray(page.commissions) || !page.commissions.length) return errors;

    var ranked = [];
    var i;
    for (i = 0; i < page.commissions.length; i += 1) {
      var row = page.commissions[i];
      if (!row || typeof row !== "object") continue;
      ranked.push({
        commission: row,
        index: i,
        order: asNumber(row.order, Number.POSITIVE_INFINITY)
      });
    }
    ranked.sort(function (a, b) {
      if (a.order !== b.order) return a.order - b.order;
      return a.index - b.index;
    });

    for (i = 0; i < ranked.length; i += 1) {
      var isFirst = i === 0;
      var commission = ranked[i].commission;
      var prefix = commissionContinuityPrefix(commission, ranked[i].index);
      var context = asText(commission.journey_context_text || commission.journeyContextText);
      var combined = [
        asText(commission.specification_text || commission.specificationText),
        context,
        asText(commission.dependencies)
      ].join(" ");
      var normalizedCombined = normalizeContinuityText(combined);
      if (
        phraseListContains(
          stripNegatedAutomaticAccessClaims(normalizedCombined),
          AUTOMATIC_RESPONSE_ACCESS_PHRASES
        )
      ) {
        errors.push(prefix + ".automatic_response_access");
      }

      var normalizedContext = normalizeContinuityText(context);
      if (!normalizedContext) {
        if (!isFirst) errors.push(prefix + ".journey_context_text missing");
        continue;
      }

      var afterGeneric = stripPhrases(normalizedContext, GENERIC_CONTINUATION_PHRASES);
      var remainder = stripPhrases(afterGeneric, NO_RECURRING_SCENARIO_PHRASES);
      if (remainder) continue;

      if (phraseListContains(normalizedContext, GENERIC_CONTINUATION_PHRASES)) {
        errors.push(prefix + ".journey_context_text generic_continuation");
      } else if (
        !isFirst &&
        phraseListContains(normalizedContext, NO_RECURRING_SCENARIO_PHRASES)
      ) {
        errors.push(prefix + ".journey_context_text no_scenario_without_preceding_activity");
      }
    }
    return errors;
  }

  function validateLearningJourneyDesignPageForCapture(parsed, options) {
    var gate = validateLearningJourneyDesignPage(parsed, options);
    var continuity = collectLearningJourneyContinuityErrors(parsed);
    var errors = [];
    if (gate && Array.isArray(gate.errors)) {
      var g;
      for (g = 0; g < gate.errors.length; g += 1) errors.push(gate.errors[g]);
    } else if (gate && gate.ok === false) {
      errors.push("invalid_learning_journey_page");
    }
    var c;
    for (c = 0; c < continuity.length; c += 1) errors.push(continuity[c]);
    return { ok: !errors.length, errors: errors };
  }

  function buildLearningJourneyDesignPagePrompt() {
    return [
      "You are producing the Learning Journey Design Page for PRISM.",
      "",
      "CONTEXT",
      "This is Step 5 of a Learning Journey workflow worked in ONE continuous chat.",
      "Earlier in this same conversation you already produced authoritative Learning Journey reasoning:",
      "- Learning Requirements",
      "- Learning Progression",
      "- Learning Elements",
      "- Learning Experience Commissions (including any unsupported commissions)",
      "",
      "{{AUTHORITATIVE_SHARED_SOURCE}}",
      "",
      "Treat that established conversational reasoning as authoritative.",
      "Do not ask the author to paste those earlier outputs again.",
      "Do not invent PRISM-persisted capture identifiers.",
      "",
      "YOUR JOB",
      "Perform constrained synthesis only: organise the already-established Learning Journey into one ordinary shared PRISM page artefact plus machine-readable commission metadata.",
      "This page must be sufficient for later deterministic publishing once constituent products exist — do not leave ordering, learner framing, or commission targets to a later model call.",
      "",
      "Preserve:",
      "- the established educational intent;",
      "- the established progression;",
      "- the learning-element architecture;",
      "- the commissioning decisions, including unsupported commissions;",
      "- the four continuity distinctions already established in Step 4 for each commission: this component's educational job; established scenario facts or an explicit no-recurring-scenario statement; meaningful descriptions of relevant preceding learner activities; what learners should bring forward from their own earlier work.",
      "",
      "Do NOT:",
      "- redesign the journey;",
      "- invent new product commissions;",
      "- silently convert unsupported commissions into supported products;",
      "- put author-facing Requirements/Progression/Elements dumps into learner exposition;",
      "- emit Interactive Design Page fields;",
      "- compress Step 4 continuity into generic phrases such as \"Continue the previous scenario\";",
      "- drop established scenario facts from later commissions;",
      "- invent a recurring scenario where the journey has none;",
      "- imply that later component authoring models inspect earlier published outputs or know individual learner responses;",
      "- claim automatic transfer of arbitrary undeclared stored answers, response-aware runtime adaptation, AI grading of prior responses, or preservation of earlier pre-feedback snapshots (unified Learning Journey runtime displays declared {commission_id}.{elicitation_id} learner artefacts read-only in designated later components and in the Learning Journal; do not conflate that read-only display with authoring-time inspection or adaptive branching);",
      "- introduce new JSON keys for continuity (no preceding_activities array and no structured continuity object). Root shared_authoritative_material is the sole allowed addition for shared corpus capture;",
      "",
      "FORBIDDEN FIELDS",
      "- page_synthesis",
      "- visual_affordance_schema_version",
      "- activities_visual_review",
      "- visual_affordances",
      "- activities[] populated with Interactive activity rows",
      "- rationale.markdown / journey.markdown / elements.markdown blobs",
      "- artifact_type learning_journey_page",
      "- wrapping the page inside a parent object",
      "",
      "OUTPUT CONTRACT",
      "PRISM persists Learning Journey state from this Design Page capture only (Steps 1–4 remain chat context).",
      "Return ONLY one pretty-printed JSON object (triple-backtick json fence) that IS a shared PRISM page.",
      "Do not include Markdown commentary, marker blocks, explanations, or any text outside that single fenced JSON object (except the required runner footer line after the fence).",
      "Do not emit SHARED_AUTHORITATIVE_MATERIAL marker blocks — shared material belongs inside the JSON property shared_authoritative_material.",
      "",
      "JSON PURITY (mandatory — invalid JSON is rejected)",
      "- The fenced block must be exactly one JSON object parseable by JSON.parse.",
      "- Do not include citations, source references, content references, annotations, footnotes, provenance markers, or platform-specific reference syntax anywhere in the output (including inside string values).",
      "- Do not emit ChatGPT-style reference tokens such as :chatgpt-content-reference{...} or similar citation markup.",
      "- Do not cite or reference material from the preceding conversation. Earlier messages are reasoning context only — synthesize from them without citation.",
      "- Every string value must be valid JSON: escape internal double quotes as \\\", use \\n for newlines, and never embed raw unescaped \" characters inside strings.",
      "- Do not paste conversation excerpts, URLs used only for citation, or bracketed reference markers into exposition, specification_text, design_intent, continuity, or any other field.",
      "",
      "The JSON object shape:",
      "",
      "{",
      '  \"artifact_type\": \"page\",',
      '  \"schema_version\": \"2.0.0\",',
      '  \"product_id\": \"learning_journey\",',
      '  \"title\": \"...\",',
      '  \"shared_authoritative_material\": {',
      '    \"status\": \"generated\",',
      '    \"content\": \"Canonical shared dataset/scenario text, including progressive-disclosure rules. Empty string when status is none.\"',
      "  },",
      '  \"editorial_opening_image\": {',
      '    \"decision\": \"generate\",',
      '    \"subject\": \"...\",',
      '    \"context\": \"...\",',
      '    \"caption_intent\": \"...\",',
      '    \"alt_text\": \"\",',
      '    \"detailed_description\": \"...\"',
      '  },',
      '  \"activities\": [],',
      '  \"sections\": [',
      "    {",
      '      \"section_id\": \"journey_intro\",',
      '      \"title\": \"...\",',
      '      \"order\": 1,',
      '      \"exposition\": \"Learner-facing journey introduction (Markdown).\"',
      "    },",
      "    {",
      '      \"section_id\": \"exp_1\",',
      '      \"title\": \"...\",',
      '      \"order\": 2,',
      '      \"exposition\": \"Learner-facing preamble/framing for this experience (Markdown).\"',
      "    }",
      "  ],",
      '  \"commissions\": [',
      "    {",
      '      \"commission_id\": \"c1\",',
      '      \"section_id\": \"exp_1\",',
      '      \"order\": 1,',
      '      \"title\": \"...\",',
      '      \"product_id\": \"interactive\",',
      '      \"status\": \"supported\",',
      '      \"allocated_minutes\": 15,',
      '      \"specification_text\": \"This component educational job and constraints: what learners will do, why, and how it contributes to the journey.\",',
      '      \"journey_context_text\": \"Established scenario facts later generation must not contradict, or an explicit statement that this journey has no recurring scenario. Relevant preceding learner activities and what they asked learners to do. What learners should bring forward from their own earlier work. The first commission may omit preceding-activity and bring-forward context.\",',
      '      \"dependencies\": \"Concise references to relevant earlier commission_id or experience ids; empty when none.\"',
      "    }",
      "  ],",
      '  \"learning_journey\": {',
      '    \"allocated_minutes\": 90,',
      '    \"design_intent\": \"Short author-facing design intent (not learner prose).\",',
      '    \"continuity\": \"Journey-level continuity / context for commissioning and later assembly.\",',
      '    \"journal\": {',
      '      \"enabled\": false,',
      '      \"title\": \"Your Learning Journal\",',
      '      \"entries\": []',
      "    }",
      "  },",
      '  \"assembly_state\": {',
      '    \"current_stage\": \"design_page\",',
      '    \"enriched_by\": [',
      '      \"learning_requirements\",',
      '      \"learning_progression\",',
      '      \"learning_elements\",',
      '      \"learning_commissions\",',
      '      \"design_page\"',
      "    ],",
      '    \"calls_model\": true',
      "  }",
      "}",
      "",
      "Field guidance:",
      "- shared_authoritative_material.status: \"generated\" | \"provided\" | \"none\". Use \"provided\" when AUTHORITATIVE SHARED SOURCE ALREADY ESTABLISHED was supplied; \"generated\" when carrying a new Step 4 corpus; \"none\" when no shared material is required.",
      "- shared_authoritative_material.content: MUST be a single JSON string (not a nested JSON object or array; use \\n for line breaks) containing the canonical shared corpus (dataset, scenario, conventions, progressive-disclosure rules). Empty string \"\" when status is none. Prefer raw observations; derived sample means/SDs must match listed observations exactly.",
      "- Do not paste the full shared corpus into commissions[].specification_text, journey_context_text, continuity, or exposition. Commissions may disclose selected facts only as educationally required.",
      "- title: concise journey title.",
      "- editorial_opening_image: favour decision \"generate\" by default to commission a journey-wide decorative, text-free opening image that establishes subject context, identity, and interest through scene and composition only — it must not convey instructional content, anticipate teaching mechanisms, or reveal answers, findings, or decisions from later experiences. Do not conflate editorial opening imagery with instructional graphical representations or diagrams (an absence of instructional diagrams is not a reason to skip). Retain decision \"skip\" (with skip_reason) only for exceptional circumstances where no appropriate decorative scene is possible. When generating, set alt_text to \"\"; detailed_description describes the scene for production only with no text overlays, labels, titles, slogans, banners, or spoilers. Do not place it in visual_affordances.",
      "- A journey-wide introductory video is optional. Do not invent a video field in this JSON; video is attached later through PRISM Video authoring. The home page presents cleanly when no video is attached.",
      "- sections[0] SHOULD be journey_intro: the learner-facing journey introduction. Tell the learner what the journey explores, why it matters, what they gain, and how the linked experiences fit together. Do not repeat the journey title as the intro heading. Write in clear learner language; avoid formulaic instructions and authoring jargon.",
      "- Thereafter emit one ordered section per commissioned learner-facing experience.",
      "- sections[].exposition is Markdown. It is the learner-facing preamble/framing that will appear before the eventual product link/launch. Tell the learner what they are about to do and how it contributes to the journey. Do not open an experience exposition with a heading that only names a week, day, session, lesson, or duration. The overview already shows the component title and suggested study time. Keep a heading when it states a substantive educational point, and keep the prose that follows.",
      "- Do not invent a compulsory closing section. Add a closing section only if the established reasoning genuinely supports one.",
      "- commissions[] is NON-RENDERING metadata. Every learner-facing experience commission must appear here.",
      "- commission.section_id must reference the matching experience section (not journey_intro).",
      "- product_id for supported commissions must be a canonical PRISM id: practice | interactive | expository | assessment_pack | situated_task.",
      "- Prefer product_id \"practice\" for purposeful intellectual activity inside the journey (capability via action, feedback and improvement). Prefer \"expository\" when explanation is the primary job. Prefer \"assessment_pack\" when interpretable evidence is the principal job. Prefer \"situated_task\" when purposeful activity in context is the principal learning vehicle. For new Learning Journey commissions, do not select product_id \"interactive\" — use the four-product family (practice | expository | assessment_pack | situated_task). Interactive remains supported for standalone Create and for existing/legacy LJ commissions; do not auto-migrate those commissions.",
      "- unsupported commissions: status \"unsupported\", product_id \"\" (empty), still include specification_text.",
      "- commissions[].allocated_minutes: positive integer carried verbatim from Step 4 COMMISSION_DURATIONS (for both supported and unsupported commissions when Step 4 established durations). Step 4 is the canonical point of origin; do not independently invent, alter, round, or reinterpret allocated durations at Design Page. Preserve the distinction between authoritative allocated_minutes, designed activity duration, and estimated workload.",
      "- learning_journey.allocated_minutes (optional): positive integer carried verbatim from Step 4 journey_allocated_minutes when established.",
      "- specification_text: this component's educational job and constraints (what learners will do, educational purpose, contribution to the journey, including whether evidence is first-pass unfamiliar or familiar revisiting and what prior learning is already assumed). Must be sufficient to initialise shared commission intake without parsing rendered prose. For every supported commission, also embed exactly one COMPONENT learning-outcomes block using the established DLO shape (statement, related_concepts, cognitive_level, notes where needed). Use markers <<<COMPONENT_LEARNING_OUTCOMES_BEGIN>>> … <<<COMPONENT_LEARNING_OUTCOMES_END>>>. Component outcomes must reflect journey-level outcomes, the instructional progression, this component's teaching/practice/assessment responsibility, what preceding components establish, and what subsequent components require — not a mere copy of the full journey set. Do not invent a new outcome schema.",
      "- journey_context_text: for this commission, carry (a) established scenario facts that later generation must preserve, or an explicit no-recurring-scenario statement; (b) meaningful descriptions of relevant earlier components and what they asked learners to do — not generic continuation such as \"Continue the previous scenario\"; (c) what learners should bring forward from their own earlier work, which activity produced it, and how it informs this component so earlier learner work has genuine consequence. Also embed relevant journey-level outcomes (may be a subset) using markers <<<JOURNEY_LEARNING_OUTCOMES_BEGIN>>> … <<<JOURNEY_LEARNING_OUTCOMES_END>>> with the same DLO shape — contextual only; child intake binds COMPONENT outcomes from specification_text, never substitutes journey outcomes for a missing component block. Preserve authoritative Step 4 continuity; do not compress it into generic prose. The first commission in journey order may omit preceding-activity and bring-forward context. Do not invent a recurring scenario. Later components may introduce new evidence; they must not silently replace established facts. If earlier components established a decision among named options, restate those options. Commissions describe intended learner activities; they do not prove published resource content, and later authoring models must not assume access to earlier outputs or individual responses. Prefer learner-owned bring-forward wording (\"learners bring forward / revisit their own earlier work\"). Unified Learning Journey runtime delivery displays declared {commission_id}.{elicitation_id} learner artefacts read-only in designated later components and in the Learning Journal — do not claim authoring-time inspection of previous published outputs or automatic transfer of arbitrary undeclared stored answers, and do not invent response-aware adaptation or snapshot versions.",
      "- dependencies: concise references to relevant earlier commission_id or experience ids. Empty when none. Not a substitute for journey_context_text.",
      "- learning_journey.design_intent: brief author/design rationale only — not a dump of Steps 1–4. Where Step 4 surfaced feasibility tension or an infeasible commission relative to authoritative `allocated_minutes` or outcomes, state that surfaced feasibility warning concisely here rather than silently altering authoritative durations or outcomes.",
      "- learning_journey.continuity: journey-level continuity for Create intake / later assembly. Per-commission journey_context_text remains the authoritative handoff for that commission.",
      "- learning_journey.journal: optional journey-level Learning Journal contract. Always emit the journal object. Honour the Step 4 Learning Journal decision. Justify inclusion by functional continuity and/or developmental visibility — developmental visibility alone is sufficient even when later activities already revisit earlier reasoning without a Journal. Where Step 4 includes a multi-artefact developmental arc, prefer enabled true with a lightweight entry set unless Step 4 stated a specific educational reason to exclude. Set enabled false when journalling is not justified (entries may be []). When enabled true, emit title and ordered entries[]. Do not make journalling mandatory. Do not invent commissions or extra writing obligations solely to feed the journal; Journal entries must follow purposeful learner performances. Do not treat the Journal as extra writing, assessment, or time. Do not fabricate learner thoughts or claim unverifiable improvement. Developmental, cumulative, exploratory and integrative uses are all legitimate — do not impose a fixed journal taxonomy.",
      "- learning_journey.journal.entries[]: each entry needs entry_id, order, title, framing, and artefact_id. Framing is pedagogical orientation for optionally inspecting the learner's authentic authored work as part of their intellectual journey; do not claim unverifiable cognitive improvements. Each entry shows the learner's current authored text, which they may have revised after feedback. Do not describe an entry as the learner's initial, first, original, pre-feedback, unrevised, independent or unaided response, and do not promise that an earlier version is preserved. Say where the work sits in the journey instead.",
      "- learning_journey.journal preservation: when Step 4 explicitly declares Journal producer artefacts, emit an entry for EVERY declared producer in the intended developmental order. Do not silently omit an earlier contribution (for example an initial Interactive Resource judgement) merely because later Assessment Pack artefacts are also listed, because the producer is Interactive rather than Assessment Pack, or because later activities already revisit earlier reasoning. Omit a declared producer only when Step 4 documented an explicit educational exclusion for that artefact.",
      "- learning_journey.journal.entries[].artefact_id: must use the established runtime convention {commission_id}.{elicitation_id} for each Step 4 declared producer. The commission_id must exist on this page. Producers may be Practice, Expository, Assessment Pack, Situated Task, or legacy Interactive constructed-text identifiers when those were the commissioned producers — do not restrict journalable artefacts to Assessment Packs alone. Do not fabricate resolved ids or assume constituent resources already exist. If a declared producer cannot yet supply the artefact under current product contracts, still keep the journal entry for developmental visibility and note the limitation briefly in learning_journey.design_intent; do not delete the entry.",
      "- drafting hygiene: emit only final intended wording in learner-facing and editorial fields (titles, exposition, framing, design_intent, continuity, specification_text, journey_context_text). Do not leave editing residue such as self-corrections, crossed-out alternatives, or fragments like \"four? No.\".",
      "- assembly_state.calls_model must be true.",
      "",
      "No prose before the JSON fence. After the closing fence emit exactly one runner footer line as required by PRISM for this step."
    ].join("\n");
  }

  function buildLearningJourneyDesignPageCopyInstructions() {
    return [
      "Learning Journey Design Page (same-chat constrained synthesis).",
      "Use the Requirements, Progression, Elements and Commissioning reasoning already established earlier in this conversation.",
      "Return an ordinary shared PRISM page (artifact_type page, schema_version 2.0.0, product_id learning_journey) with shared_authoritative_material, sections[].exposition plus commissions[].",
      "Preserve Step 4 continuity in specification_text, journey_context_text, and dependencies. Do not compress continuity into generic continuation, and do not add new continuity keys.",
      "Carry Step 4 allocated_minutes verbatim into commissions[].allocated_minutes (and learning_journey.allocated_minutes when present); do not independently author or alter allocated durations. If Step 4 surfaced feasibility tension against authoritative time or outcomes, preserve that warning concisely in learning_journey.design_intent.",
      "Emit learning_journey.journal from the Step 4 decision (enabled false when not justified; otherwise ordered entries with framing and grounded artefact_id values). Prefer enabled true for multi-artefact developmental arcs unless Step 4 gave a specific exclusion reason. Preserve every Step 4 declared producer artefact in developmental order, including Interactive Resource producers; do not silently drop an initial contribution. Do not invent work solely to populate a journal.",
      "Output must be valid JSON only: no citations, content-reference tokens, or platform reference syntax inside any string value. Include shared_authoritative_material in the single JSON fence; do not emit external SHARED markers.",
      "You may include a root-level editorial_opening_image decision (generate or skip).",
      "Do not invent page_synthesis, visual_affordances, activities_visual_review, or visual_affordance_schema_version.",
      "Do not redesign the journey or convert unsupported commissions into supported products.",
      "Do not leave drafting or editing residue in final fields."
    ].join("\n");
  }

  /**
   * Sprint 105 M2 — Progressive Stage 5 Design Page prompt (S105-D02).
   * Genuinely thin learner-facing editorial synthesis only:
   * commissions[], shared_authoritative_material, allocated_minutes,
   * learning_outcomes, continuity, and Journal structure are owned upstream
   * and assembled deterministically by PRISM.
   */
  function buildProgressiveLearningJourneyDesignPagePrompt() {
    return [
      "You are producing Step 5 (Design Page) of a progressive Learning Journey workflow in PRISM.",
      "",
      "{{AUTHORITATIVE_STAGE_HANDOFF}}",
      "",
      "AUTHORITY AND SCOPE",
      "Steps 1–4 are already captured as structured authoritative artefacts in PRISM. PRISM will deterministically assemble the final Learning Journey Design Page by combining Stages 1–4 with your thin Stage 5 partial.",
      "Accepted structured stage captures take precedence over earlier conversational context — especially after author edits.",
      "",
      "YOUR JOB (learner-facing editorial synthesis only)",
      "Author ONLY the genuinely new learner-facing editorial framing and opening visual decision for the Learning Journey overview page:",
      "1. title — concise, publication-quality learner-facing journey title.",
      "2. editorial_opening_image — decorative, text-free opening image decision (\"generate\" or \"skip\").",
      "3. sections[] — learner-facing overview (journey_intro) plus exact 1:1 ordered experience framing sections matching every Stage 4 commission's section_id in order, plus at most one optional closing section only when educationally warranted.",
      "4. learning_journey.design_intent — concise synthesis of overall journey pedagogical rationale (reflecting any Stage 4 feasibility_note concisely if feasibility tension exists).",
      "5. learning_journey.journal (ONLY when Stage 4 journal.enabled is true) — optional learner-facing Journal title and concise per-entry learner-facing framing keyed strictly by Stage 4 entry_id. When Stage 4 journal.enabled is false, OMIT learning_journey.journal completely.",
      "",
      "STRICTLY FORBIDDEN FIELDS (owned upstream or Interactive-only — emitting any fails validation)",
      "- commissions (owned by Stage 4 — NEVER emit or regenerate commissions[])",
      "- shared_authoritative_material (owned by Stage 4 / brief — NEVER emit)",
      "- activities (assembled deterministically as [] — NEVER emit)",
      "- learning_outcomes (owned by Stage 1 — NEVER emit)",
      "- learning_journey.allocated_minutes / allocatedMinutes (owned by Stage 1 / Stage 4 — NEVER emit)",
      "- learning_journey.continuity (owned by Stage 4 — NEVER emit)",
      "- learning_journey.journal.enabled, entries[].order, entries[].title, entries[].artefact_id (owned by Stage 4 — NEVER emit or alter)",
      "- page_synthesis, visual_affordance_schema_version, activities_visual_review, visual_affordances",
      "- rationale, journey, elements, journey_structure, developmental_phases, learning_journey_page wrapper",
      "",
      "OUTPUT CONTRACT (exact M1 Stage 5 schema)",
      "Reason thoroughly before writing, then return ONLY one pretty-printed fenced JSON object (```json ... ```) containing ONLY these allowed keys — no prose before the fence, no extra keys, no citations or platform reference tokens inside string values:",
      "",
      "{",
      '  "artifact_type": "page",',
      '  "schema_version": "2.0.0",',
      '  "product_id": "learning_journey",',
      '  "title": "Concise learner-facing journey title",',
      '  "editorial_opening_image": {',
      '    "decision": "generate",',
      '    "subject": "...",',
      '    "context": "...",',
      '    "caption_intent": "...",',
      '    "alt_text": "",',
      '    "detailed_description": "..."',
      "  },",
      '  "sections": [',
      "    {",
      '      "section_id": "journey_intro",',
      '      "title": "...",',
      '      "order": 1,',
      '      "exposition": "Learner-facing journey introduction (Markdown)."',
      "    },",
      "    {",
      '      "section_id": "exp_1",',
      '      "title": "...",',
      '      "order": 2,',
      '      "exposition": "Learner-facing framing for this commissioned experience (Markdown)."',
      "    }",
      "  ],",
      '  "learning_journey": {',
      '    "design_intent": "Concise synthesis of the journey pedagogical intent and any surfaced feasibility note.",',
      '    "journal": {',
      '      "title": "Optional learner-facing Journal title (omit whole journal object when Stage 4 journal.enabled is false)",',
      '      "entries": [',
      '        { "entry_id": "j1", "framing": "Learner-facing orientation for inspecting this declared work in journey context." }',
      "      ]",
      "    }",
      "  },",
      '  "assembly_state": {',
      '    "current_stage": "design_page",',
      '    "enriched_by": ["design_page"],',
      '    "calls_model": true',
      "  }",
      "}",
      "",
      "FIELD RULES",
      "- editorial_opening_image: favour \"generate\" by default to establish subject context, identity, and interest through a decorative, text-free opening scene without anticipating instructional content or revealing later answers, findings, or decisions. Do not conflate editorial imagery with instructional diagrams (needing no instructional graphic is not a reason to skip). \"generate\" requires subject, context, caption_intent, alt_text \"\", and detailed_description (no labels, banners, or spoilers); retain \"skip\" (with skip_reason) only for exceptional circumstances.",
      "- sections[]: first ordered section MUST be \"journey_intro\" (do not repeat the journey title as the intro heading). Thereafter emit one section per Stage 4 commission matching its exact section_id in exact Stage 4 commission order. Add at most one optional closing section (non-exp_ id) only if warranted. Each section object has ONLY section_id, title, order (positive integer), and exposition (clear learner Markdown; no authoring jargon or Stage 1–4 dumps). Do not open an experience exposition with a heading that only names a week, day, session, lesson, or duration; the overview already shows the title and suggested study time. Keep a heading when it states a substantive educational point, and keep the prose that follows.",
      "- learning_journey.journal: omit completely when Stage 4 journal.enabled is false. When enabled, provide concise pedagogical framing for every Stage 4 entry_id (do not add, drop, or reorder entries; do not describe any entry as initial, pre-feedback, unrevised, or unaided — published pages show the learner's current editable work; do not invent extra writing obligations or claim unverifiable improvement).",
      "- Continuity accuracy: unified Learning Journey runtime displays declared {commission_id}.{elicitation_id} learner artefacts read-only in designated later components and in the Learning Journal, but does not perform response-aware runtime adaptation, AI grading of prior responses, or pre-feedback snapshot preservation.",
      "- Drafting hygiene: final intended wording only; no editing residue.",
      "",
      "After the closing ``` fence, emit ONLY the exact runner footer line required for this step."
    ].join("\n");
  }

  function buildProgressiveLearningJourneyDesignPageCopyInstructions() {
    return [
      "Learning Journey Design Page — progressive thin-partial mode (S105).",
      "Accepted structured captures from Steps 1–4 are authoritative and already stored; PRISM assembles the final Learning Journey Design Page deterministically.",
      "Emit ONLY Stage 5 owned fields: artifact_type \"page\", schema_version \"2.0.0\", product_id \"learning_journey\", title, editorial_opening_image, sections[] (journey_intro + 1:1 ordered Stage 4 commission section_ids + optional single closing section), learning_journey { design_intent, optional journal { title?, entries: [{ entry_id, framing }] } }, and assembly_state.",
      "NEVER emit commissions[], shared_authoritative_material, activities[], learning_outcomes, learning_journey.allocated_minutes, learning_journey.continuity, journal.enabled, journal entries[].artefact_id/order/title, or Interactive fields (page_synthesis, visual_affordances, activities_visual_review, visual_affordance_schema_version).",
      "Omit learning_journey.journal when Stage 4 journal.enabled is false. Preserve any Stage 4 feasibility_note concisely in learning_journey.design_intent.",
      "Output must be one valid pretty-printed ```json fenced object with no prose before the fence and no citations or platform reference syntax inside string values."
    ].join("\n");
  }

  function isLearningJourneyDesignPage(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    if (asText(value.artifact_type).toLowerCase() !== ARTIFACT_TYPE) return false;
    if (asText(value.product_id).toLowerCase() !== PRODUCT_ID) return false;
    return true;
  }

  function collectSectionIds(sections) {
    var ids = [];
    var i;
    for (i = 0; i < sections.length; i += 1) {
      var sid = asText(sections[i] && sections[i].section_id);
      if (sid) ids.push(sid);
    }
    return ids;
  }

  var JOURNAL_DEFAULT_TITLE = "Your Learning Journal";
  var JOURNAL_ARTEFACT_ID_RE = /^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/;

  /**
   * Normalise page.learning_journey.journal to the locked S97 contract.
   * Returns null when journal is absent (backward compatible).
   * enabled:false is a valid explicit disable; entries are cleared when disabled.
   */
  function normalizeLearningJourneyJournal(input) {
    if (input == null) return null;
    if (typeof input !== "object" || Array.isArray(input)) return null;
    var enabled = input.enabled === true;
    var title = asText(input.title) || JOURNAL_DEFAULT_TITLE;
    var entries = [];
    var seenIds = Object.create(null);
    var rows = Array.isArray(input.entries) ? input.entries : [];
    var i;
    for (i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      if (!row || typeof row !== "object") continue;
      var entryId = asText(row.entry_id || row.entryId);
      if (!entryId) entryId = "journal-entry-" + String(i + 1);
      if (seenIds[entryId]) continue;
      seenIds[entryId] = true;
      var order = Number(row.order);
      if (!isFinite(order)) order = i + 1;
      entries.push({
        entry_id: entryId,
        order: order,
        title: asText(row.title) || "Journal entry",
        framing: asText(row.framing),
        artefact_id: asText(row.artefact_id || row.artefactId)
      });
    }
    entries.sort(function (a, b) {
      if (a.order !== b.order) return a.order - b.order;
      return String(a.entry_id).localeCompare(String(b.entry_id));
    });
    return {
      enabled: enabled,
      title: title,
      entries: enabled ? entries : []
    };
  }

  function collectLearningJourneyJournalErrors(parsed, commissionIds) {
    var errors = [];
    var lj = parsed && parsed.learning_journey;
    if (!lj || typeof lj !== "object" || Array.isArray(lj)) return errors;
    if (!Object.prototype.hasOwnProperty.call(lj, "journal")) return errors;
    if (lj.journal == null) return errors;
    if (typeof lj.journal !== "object" || Array.isArray(lj.journal)) {
      errors.push("learning_journey.journal must be an object");
      return errors;
    }
    if (lj.journal.enabled !== true && lj.journal.enabled !== false) {
      errors.push("learning_journey.journal.enabled must be boolean");
    }
    var journal = normalizeLearningJourneyJournal(lj.journal);
    if (!journal) {
      errors.push("learning_journey.journal invalid");
      return errors;
    }
    if (!journal.enabled) return errors;
    if (!asText(journal.title)) {
      errors.push("learning_journey.journal.title required when enabled");
    }
    if (!journal.entries.length) {
      errors.push("learning_journey.journal.entries required when enabled");
      return errors;
    }
    var seenEntry = Object.create(null);
    var seenOrder = Object.create(null);
    var idSet = commissionIds && typeof commissionIds === "object" ? commissionIds : {};
    var e;
    for (e = 0; e < journal.entries.length; e += 1) {
      var entry = journal.entries[e];
      var prefix = "learning_journey.journal.entries[" + e + "]";
      if (!asText(entry.entry_id)) errors.push(prefix + ".entry_id required");
      else if (seenEntry[entry.entry_id]) errors.push("duplicate_journal_entry_id:" + entry.entry_id);
      else seenEntry[entry.entry_id] = true;
      if (!isFinite(Number(entry.order))) errors.push(prefix + ".order required");
      else if (seenOrder[entry.order]) errors.push("duplicate_journal_entry_order:" + entry.order);
      else seenOrder[entry.order] = true;
      if (!asText(entry.title)) errors.push(prefix + ".title required");
      if (!asText(entry.framing)) errors.push(prefix + ".framing required");
      var artefactId = asText(entry.artefact_id);
      if (!artefactId) {
        errors.push(prefix + ".artefact_id required");
        continue;
      }
      var match = JOURNAL_ARTEFACT_ID_RE.exec(artefactId);
      if (!match) {
        errors.push(prefix + ".artefact_id must be {commission_id}.{elicitation_id}");
        continue;
      }
      var producerCid = match[1];
      if (!idSet[producerCid]) {
        errors.push(prefix + ".artefact_id commission_id not declared:" + producerCid);
      }
    }
    return errors;
  }

  function validateLearningJourneyDesignPage(parsed, options) {
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, errors: ["not_a_learning_journey_design_page"] };
    }
    var opts = options && typeof options === "object" ? options : {};
    // Reject obsolete special artefact / wrapper.
    if (asText(parsed.artifact_type).toLowerCase() === "learning_journey_page") {
      return { ok: false, errors: ["obsolete_learning_journey_page_artifact_type"] };
    }
    if (
      parsed.learning_journey_page &&
      typeof parsed.learning_journey_page === "object" &&
      !isLearningJourneyDesignPage(parsed)
    ) {
      return { ok: false, errors: ["wrapper_object_not_accepted"] };
    }
    if (!isLearningJourneyDesignPage(parsed)) {
      return { ok: false, errors: ["not_a_learning_journey_design_page"] };
    }

    var errors = [];
    if (asText(parsed.schema_version) !== SCHEMA_VERSION) {
      errors.push("schema_version must be 2.0.0");
    }
    if (!asText(parsed.title)) errors.push("title required");
    if (!Array.isArray(parsed.activities)) {
      errors.push("activities must be an array");
    } else if (parsed.activities.length) {
      errors.push("activities must be empty for Learning Journey overview page");
    }
    if (Object.prototype.hasOwnProperty.call(parsed, "page_synthesis")) {
      errors.push("interactive_page_synthesis_forbidden");
    }
    if (Object.prototype.hasOwnProperty.call(parsed, "visual_affordance_schema_version")) {
      errors.push("interactive_visual_affordance_schema_forbidden");
    }
    if (Object.prototype.hasOwnProperty.call(parsed, "activities_visual_review")) {
      errors.push("interactive_activities_visual_review_forbidden");
    }
    if (Object.prototype.hasOwnProperty.call(parsed, "visual_affordances")) {
      errors.push("interactive_visual_affordances_forbidden");
    }
    if (parsed.rationale || parsed.journey || parsed.elements) {
      errors.push("obsolete_markdown_blob_fields_forbidden");
    }

    if (!Array.isArray(parsed.sections) || !parsed.sections.length) {
      errors.push("sections required");
    } else {
      var seenSection = {};
      var i;
      for (i = 0; i < parsed.sections.length; i += 1) {
        var section = parsed.sections[i];
        if (!section || typeof section !== "object") {
          errors.push("sections[" + i + "] invalid");
          continue;
        }
        var sid = asText(section.section_id);
        if (!sid) errors.push("sections[" + i + "].section_id required");
        else if (seenSection[sid]) errors.push("duplicate_section_id:" + sid);
        else seenSection[sid] = true;
        if (!asText(section.title)) errors.push("sections[" + i + "].title required");
        if (!asText(section.exposition)) errors.push("sections[" + i + "].exposition required");
      }
    }

    var seenCommission = {};
    if (!Array.isArray(parsed.commissions) || !parsed.commissions.length) {
      errors.push("commissions required");
    } else {
      var sectionIds = collectSectionIds(Array.isArray(parsed.sections) ? parsed.sections : []);
      var sectionIdSet = {};
      sectionIds.forEach(function (id) {
        sectionIdSet[id] = true;
      });
      var orders = [];
      var c;
      for (c = 0; c < parsed.commissions.length; c += 1) {
        var commission = parsed.commissions[c];
        if (!commission || typeof commission !== "object") {
          errors.push("commissions[" + c + "] invalid");
          continue;
        }
        var cid = asText(commission.commission_id);
        if (!cid) errors.push("commissions[" + c + "].commission_id required");
        else if (seenCommission[cid]) errors.push("duplicate_commission_id:" + cid);
        else seenCommission[cid] = true;

        var linked = asText(commission.section_id);
        if (!linked) errors.push("commissions[" + c + "].section_id required");
        else if (!sectionIdSet[linked]) {
          errors.push("commissions[" + c + "].section_id missing_from_sections");
        } else if (linked === "journey_intro") {
          errors.push("commissions[" + c + "].section_id must not be journey_intro");
        }

        var order = asNumber(commission.order, NaN);
        if (!isFinite(order)) errors.push("commissions[" + c + "].order required");
        else orders.push(order);

        var productId = asText(commission.product_id || commission.productId).toLowerCase();
        var status = normalizeStatus(commission.status, productId);
        if (status === "supported") {
          if (!SUPPORTED_PRODUCT_IDS[productId]) {
            errors.push("commissions[" + c + "].product_id invalid_for_supported");
          }
        } else if (status === "unsupported") {
          if (productId && !SUPPORTED_PRODUCT_IDS[productId]) {
            // empty product_id expected; non-empty invalid ids are errors
            errors.push("commissions[" + c + "].product_id invalid");
          }
          if (productId && SUPPORTED_PRODUCT_IDS[productId]) {
            errors.push("commissions[" + c + "].unsupported_must_not_force_product");
          }
        }

        if (!asText(commission.specification_text || commission.specificationText)) {
          errors.push("commissions[" + c + "].specification_text required");
        }
        var allocCheck = readCommissionStructuredAllocatedMinutes(commission);
        if (!allocCheck.valid) {
          errors.push("commissions[" + c + "]." + allocCheck.error);
        }
      }
      if (orders.length > 1) {
        var sorted = orders.slice().sort(function (a, b) {
          return a - b;
        });
        var o;
        for (o = 0; o < sorted.length; o += 1) {
          if (sorted[o] !== orders[o] && sorted.join(",") !== orders.slice().sort().join(",")) {
            // Allow non-sorted array if unique positive orders exist; only flag duplicates.
            break;
          }
        }
        var seenOrder = {};
        for (o = 0; o < orders.length; o += 1) {
          if (seenOrder[orders[o]]) errors.push("duplicate_commission_order:" + orders[o]);
          seenOrder[orders[o]] = true;
        }
      }

      var commOrderById = Object.create(null);
      for (c = 0; c < parsed.commissions.length; c += 1) {
        var rowOrd = parsed.commissions[c];
        if (rowOrd && typeof rowOrd === "object" && asText(rowOrd.commission_id) && isFinite(Number(rowOrd.order))) {
          commOrderById[asText(rowOrd.commission_id)] = Number(rowOrd.order);
        }
      }
      for (c = 0; c < parsed.commissions.length; c += 1) {
        var commRow = parsed.commissions[c];
        if (!commRow || typeof commRow !== "object") continue;
        var hasArtRefs =
          Object.prototype.hasOwnProperty.call(commRow, "artefact_references") ||
          Object.prototype.hasOwnProperty.call(commRow, "artefactReferences");
        if (!hasArtRefs) {
          if (opts.requireArtefactReferences === true) {
            errors.push("commissions[" + c + "].artefact_references required");
          }
          continue;
        }
        var rawArtRefs = Object.prototype.hasOwnProperty.call(commRow, "artefact_references")
          ? commRow.artefact_references
          : commRow.artefactReferences;
        if (!Array.isArray(rawArtRefs)) {
          errors.push("commissions[" + c + "].artefact_references must be an array");
          continue;
        }
        var consumerCid = asText(commRow.commission_id);
        var consumerOrd = commOrderById[consumerCid];
        var seenRef = Object.create(null);
        for (var r = 0; r < rawArtRefs.length; r += 1) {
          var refVal = asText(rawArtRefs[r]);
          if (!refVal) {
            errors.push("commissions[" + c + "].artefact_references[" + r + "] must be non-empty");
            continue;
          }
          var refMatch = JOURNAL_ARTEFACT_ID_RE.exec(refVal);
          if (!refMatch) {
            errors.push(
              "commissions[" + c + "].artefact_references[" + r + "] must be {commission_id}.{elicitation_id}"
            );
            continue;
          }
          if (seenRef[refVal]) {
            errors.push("commissions[" + c + "].artefact_references duplicate:" + refVal);
            continue;
          }
          seenRef[refVal] = true;
          var producerCid = refMatch[1];
          if (!seenCommission[producerCid]) {
            errors.push(
              "commissions[" + c + "].artefact_references[" + r + "] commission_id not declared:" + producerCid
            );
          } else if (producerCid === consumerCid) {
            errors.push(
              "commissions[" + c + "].artefact_references[" + r + "] self_reference_forbidden:" + refVal
            );
          } else if (
            isFinite(commOrderById[producerCid]) &&
            isFinite(consumerOrd) &&
            commOrderById[producerCid] >= consumerOrd
          ) {
            errors.push(
              "commissions[" +
                c +
                "].artefact_references[" +
                r +
                "] producer_must_precede_consumer:" +
                producerCid +
                "->" +
                consumerCid
            );
          }
        }
      }
    }

    if (!parsed.assembly_state || parsed.assembly_state.calls_model !== true) {
      errors.push("assembly_state.calls_model must be true");
    }

    // phase_realisation is optional and assembler-owned (Sprint 108).
    // A stored page without it remains valid. Stage 5 partials cannot emit it;
    // that gate is the Stage 5 learning_journey allowlist in learning-journey-assemble.js.
    var ljAllocRaw =
      parsed.learning_journey && typeof parsed.learning_journey === "object"
        ? parsed.learning_journey.allocated_minutes !== undefined
          ? parsed.learning_journey.allocated_minutes
          : parsed.learning_journey.allocatedMinutes
        : undefined;
    var journeyAllocCheck = validateStructuredPositiveIntegerMinutes(
      ljAllocRaw,
      "learning_journey.allocated_minutes"
    );
    if (!journeyAllocCheck.valid) errors.push(journeyAllocCheck.error);
    var parentCheck = validateStructuredPositiveIntegerMinutes(
      opts.parentAuthoritativeMinutes,
      "parent_authoritative_minutes"
    );
    if (!parentCheck.valid) errors.push(parentCheck.error);
    var parentMin = parentCheck.present && parentCheck.valid ? parentCheck.value : null;
    if (parentMin != null && journeyAllocCheck.present && journeyAllocCheck.valid && journeyAllocCheck.value !== parentMin) {
      errors.push(
        "journey_duration_conflict: learning_journey.allocated_minutes (" +
          journeyAllocCheck.value +
          ") disagrees with authoritative Learning Journey duration (" +
          parentMin +
          ")"
      );
    }

    if (Array.isArray(parsed.commissions) && parsed.commissions.length && !opts.deferMissingToStep4) {
      var dpAllocRows = parsed.commissions.map(function (row) {
        return {
          cid: asText(row && row.commission_id),
          productId: asText(row && (row.product_id || row.productId)).toLowerCase(),
          status: normalizeStatus(row && row.status, asText(row && (row.product_id || row.productId)).toLowerCase()),
          check: readCommissionStructuredAllocatedMinutes(row)
        };
      });
      var anyCommissionStructured = dpAllocRows.some(function (r) {
        return r.check.present;
      });
      var requireDurationsHere = !!(
        opts.requireStructuredDurations ||
        (journeyAllocCheck.present && journeyAllocCheck.valid) ||
        anyCommissionStructured
      );
      if (requireDurationsHere) {
        var missingSupportedNonInteractive = dpAllocRows.filter(function (r) {
          return r.status === "supported" && r.productId !== "interactive" && !r.check.present;
        });
        missingSupportedNonInteractive.forEach(function (r) {
          errors.push(
            "commission_duration_missing_required: commission " +
              (r.cid || "unknown") +
              " omits required allocated_minutes"
          );
        });
      }
      var allCommissionsHaveValidAlloc = dpAllocRows.every(function (r) {
        return r.check.present && r.check.valid;
      });
      var targetJourneyTotal =
        journeyAllocCheck.present && journeyAllocCheck.valid ? journeyAllocCheck.value : parentMin;
      if (allCommissionsHaveValidAlloc && targetJourneyTotal != null) {
        var sumDp = dpAllocRows.reduce(function (acc, r) {
          return acc + r.check.value;
        }, 0);
        if (sumDp !== targetJourneyTotal) {
          errors.push(
            "commission_durations_total_mismatch: sum of commissions[].allocated_minutes (" +
              sumDp +
              ") does not reconcile with journey allocation (" +
              targetJourneyTotal +
              ")"
          );
        }
      }
    }

    Array.prototype.push.apply(
      errors,
      collectLearningJourneyJournalErrors(parsed, seenCommission)
    );

    return { ok: !errors.length, errors: errors };
  }

  /**
   * Authoritative commission_id → published title directory for a Learning Journey page.
   * Used so constituent generators can name other resources for learners without
   * exposing internal ids in learner-facing prose.
   */
  function buildCommissionPublishedTitleDirectory(page) {
    var entries = [];
    var commissions = page && Array.isArray(page.commissions) ? page.commissions : [];
    var i;
    for (i = 0; i < commissions.length; i += 1) {
      var row = commissions[i];
      if (!row || typeof row !== "object") continue;
      var commissionId = asText(row.commission_id || row.commissionId);
      var title = asText(row.title);
      if (!commissionId || !title) continue;
      entries.push({ commissionId: commissionId, title: title });
    }
    var lines = entries.map(function (entry) {
      return (
        '- Internal id "' +
        entry.commissionId +
        '": published title "' +
        entry.title +
        '"'
      );
    });
    return {
      entries: entries,
      text: lines.length
        ? [
            "PUBLISHED LEARNING JOURNEY RESOURCE TITLES (authoritative for learner-facing cross-resource references)",
            "",
            "Internal commission identifiers may appear in structured metadata such as EDUCATIONAL DEPENDENCIES.",
            "Learner-facing prose must use the published titles below — never bare identifiers such as c1 or c4.",
            ""
          ]
            .concat(lines)
            .join("\n")
        : ""
    };
  }

  function formatCommissionPublishedTitleDirectory(entriesOrDirectory) {
    if (!entriesOrDirectory) return "";
    if (typeof entriesOrDirectory === "string") return asText(entriesOrDirectory);
    if (entriesOrDirectory.text) return asText(entriesOrDirectory.text);
    var entries = Array.isArray(entriesOrDirectory)
      ? entriesOrDirectory
      : Array.isArray(entriesOrDirectory.entries)
        ? entriesOrDirectory.entries
        : [];
    return buildCommissionPublishedTitleDirectory({
      commissions: entries.map(function (entry) {
        return {
          commission_id: entry && (entry.commissionId || entry.commission_id),
          title: entry && entry.title
        };
      })
    }).text;
  }

  /**
   * Required constructed-text learner artefacts ({commission_id}.{elicitation_id})
   * that this commission must produce — discovered from BOTH:
   * 1. Enabled learning_journey.journal.entries[]; AND
   * 2. Explicit downstream commissions[].artefact_references[].
   * Deduplicated by elicitation_id while preserving exact artefact/elicitation identities.
   */
  function listRequiredLearnerArtefactsForCommission(page, commissionId) {
    var cid = asText(commissionId);
    if (!cid) return [];
    var lj =
      page && page.learning_journey && typeof page.learning_journey === "object"
        ? page.learning_journey
        : null;
    var journal = normalizeLearningJourneyJournal(lj && lj.journal);
    var out = [];
    var byElicitation = Object.create(null);

    function ensureRequirement(artefactId, elicitationId) {
      if (!elicitationId) return null;
      if (byElicitation[elicitationId]) return byElicitation[elicitationId];
      var record = {
        artefactId: artefactId,
        elicitationId: elicitationId,
        entryId: "",
        title: "",
        framing: "",
        responseKind: "constructed_text",
        sources: [],
        consumerCommissionIds: []
      };
      byElicitation[elicitationId] = record;
      out.push(record);
      return record;
    }

    var i;
    if (journal && journal.enabled === true) {
      for (i = 0; i < journal.entries.length; i += 1) {
        var entry = journal.entries[i];
        if (!entry) continue;
        var artefactId = asText(entry.artefact_id || entry.artefactId);
        var match = JOURNAL_ARTEFACT_ID_RE.exec(artefactId);
        if (!match || match[1] !== cid) continue;
        var elicitationId = asText(match[2]);
        var rec = ensureRequirement(artefactId, elicitationId);
        if (!rec) continue;
        if (!rec.entryId) rec.entryId = asText(entry.entry_id || entry.entryId);
        if (!rec.title) rec.title = asText(entry.title);
        if (!rec.framing) rec.framing = asText(entry.framing);
        if (rec.sources.indexOf("journal") === -1) rec.sources.push("journal");
      }
    }

    var commissions = Array.isArray(page && page.commissions) ? page.commissions : [];
    for (i = 0; i < commissions.length; i += 1) {
      var comm = commissions[i];
      if (!comm || typeof comm !== "object") continue;
      var consumerCid = asText(comm.commission_id || comm.commissionId);
      var refs = Array.isArray(comm.artefact_references)
        ? comm.artefact_references
        : Array.isArray(comm.artefactReferences)
          ? comm.artefactReferences
          : [];
      for (var r = 0; r < refs.length; r += 1) {
        var refArtefactId = asText(refs[r]);
        var refMatch = JOURNAL_ARTEFACT_ID_RE.exec(refArtefactId);
        if (!refMatch || refMatch[1] !== cid) continue;
        var refElicitationId = asText(refMatch[2]);
        var refRec = ensureRequirement(refArtefactId, refElicitationId);
        if (!refRec) continue;
        if (refRec.sources.indexOf("downstream_reference") === -1) {
          refRec.sources.push("downstream_reference");
        }
        if (consumerCid && refRec.consumerCommissionIds.indexOf(consumerCid) === -1) {
          refRec.consumerCommissionIds.push(consumerCid);
        }
        if (!refRec.title && asText(comm.title)) {
          refRec.title = "Referenced by " + asText(comm.title);
        }
      }
    }
    return out;
  }

  function commissionToIntakeEnvelope(commission, page, options) {
    var row = commission && typeof commission === "object" ? commission : {};
    var opts = options && typeof options === "object" ? options : {};
    var lj =
      page && page.learning_journey && typeof page.learning_journey === "object"
        ? page.learning_journey
        : {};
    var status = normalizeStatus(row.status, asText(row.product_id || row.productId));
    var productId = asText(row.product_id || row.productId).toLowerCase();
    if (status === "unsupported") productId = "";
    var titleDirectory = buildCommissionPublishedTitleDirectory(page);
    var sourceCommissionId = asText(row.commission_id || opts.sourceCommissionId);
    var rowDurationCheck = readCommissionStructuredAllocatedMinutes(row);
    var authDurations =
      opts.authoritativeCommissionDurations &&
      typeof opts.authoritativeCommissionDurations === "object"
        ? opts.authoritativeCommissionDurations
        : null;
    var authById =
      authDurations && authDurations.byCommissionId && typeof authDurations.byCommissionId === "object"
        ? authDurations.byCommissionId
        : authDurations;
    var hasStep4ForCommission = !!(
      authById &&
      sourceCommissionId &&
      Object.prototype.hasOwnProperty.call(authById, sourceCommissionId) &&
      authById[sourceCommissionId] != null
    );
    var step4MinutesCheck = hasStep4ForCommission
      ? validateStructuredPositiveIntegerMinutes(authById[sourceCommissionId], "step4.allocated_minutes")
      : { present: false, valid: true, value: null, error: "" };
    var resolvedAllocatedMinutes = null;
    var allocatedMinutesError = "";
    var allocatedMinutesSourceField = "";
    if (!rowDurationCheck.valid) {
      allocatedMinutesError = rowDurationCheck.conflict
        ? "commission_duration_conflict"
        : "invalid_allocated_minutes";
    } else if (hasStep4ForCommission && (!step4MinutesCheck.valid || !step4MinutesCheck.present)) {
      allocatedMinutesError = "invalid_allocated_minutes";
    } else if (
      hasStep4ForCommission &&
      rowDurationCheck.present &&
      rowDurationCheck.value !== step4MinutesCheck.value
    ) {
      allocatedMinutesError = "commission_duration_conflict";
    } else if (hasStep4ForCommission) {
      resolvedAllocatedMinutes = step4MinutesCheck.value;
      allocatedMinutesSourceField = rowDurationCheck.present
        ? rowDurationCheck.sourceField
        : "step4_commission_durations";
    } else if (rowDurationCheck.present) {
      resolvedAllocatedMinutes = rowDurationCheck.value;
      allocatedMinutesSourceField = rowDurationCheck.sourceField;
    }
    var journeyDurationCheck = validateStructuredPositiveIntegerMinutes(
      lj.allocated_minutes != null ? lj.allocated_minutes : lj.allocatedMinutes,
      "learning_journey.allocated_minutes"
    );
    var parentEnvCheck = validateStructuredPositiveIntegerMinutes(
      opts.parentAuthoritativeMinutes,
      "parent_authoritative_minutes"
    );
    if (
      !allocatedMinutesError &&
      parentEnvCheck.present &&
      parentEnvCheck.valid &&
      journeyDurationCheck.present &&
      journeyDurationCheck.valid &&
      journeyDurationCheck.value !== parentEnvCheck.value
    ) {
      allocatedMinutesError = "journey_duration_conflict";
    }
    var pageCommissions = page && Array.isArray(page.commissions) ? page.commissions : [];
    var pageHasStructuredDuration =
      (journeyDurationCheck.present && journeyDurationCheck.valid) ||
      pageCommissions.some(function (c) {
        return readCommissionStructuredAllocatedMinutes(c).present;
      });
    var requireStructuredDuration = !!(
      (opts.requireStructuredDuration || pageHasStructuredDuration) &&
      productId !== "interactive"
    );
    if (!allocatedMinutesError && requireStructuredDuration && resolvedAllocatedMinutes == null) {
      allocatedMinutesError = "commission_duration_missing_required";
    }
    return {
      productId: productId,
      specificationText: asText(row.specification_text || row.specificationText),
      focus: asText(opts.focus || (page && page.title) || ""),
      sourceContext: asText(opts.sourceContext),
      constraints: asText(row.constraints || opts.constraints),
      dependencies: asText(row.dependencies),
      journeyContextText: asText(
        row.journey_context_text ||
          row.journeyContextText ||
          lj.continuity ||
          opts.journeyContextText
      ),
      sourceJourneyWorkflowId: asText(opts.sourceJourneyWorkflowId),
      sourceCommissionId: sourceCommissionId,
      status: status,
      sectionId: asText(row.section_id),
      title: asText(row.title),
      allocatedMinutes: resolvedAllocatedMinutes,
      allocatedMinutesSourceField: allocatedMinutesSourceField,
      allocatedMinutesError: allocatedMinutesError,
      journeyAllocatedMinutes: journeyDurationCheck.valid ? journeyDurationCheck.value : null,
      commissionPublishedTitles: titleDirectory.entries.slice(),
      publishedTitleDirectory: titleDirectory.text,
      requiredLearnerArtefacts: listRequiredLearnerArtefactsForCommission(page, sourceCommissionId),
      componentLearningOutcomes:
        row.component_learning_outcomes != null
          ? row.component_learning_outcomes
          : row.componentLearningOutcomes != null
            ? row.componentLearningOutcomes
            : row.learning_outcomes != null
              ? row.learning_outcomes
              : null
    };
  }

  function resolveCommissionFromPage(page, commissionId) {
    if (!page || !Array.isArray(page.commissions)) return null;
    var target = asText(commissionId);
    if (!target) return null;
    var i;
    for (i = 0; i < page.commissions.length; i += 1) {
      var row = page.commissions[i];
      if (row && asText(row.commission_id) === target) return row;
    }
    return null;
  }

  function buildLearningJourneyDesignPageFixture(input) {
    var src = input && typeof input === "object" ? input : {};
    var sections = Array.isArray(src.sections)
      ? src.sections
      : [
          {
            section_id: "journey_intro",
            title: "About this journey",
            order: 1,
            exposition:
              asText(src.introExposition) ||
              "This Learning Journey helps you judge the credibility of online information."
          },
          {
            section_id: "exp_1",
            title: asText(src.experienceTitle) || "Credibility cues primer",
            order: 2,
            exposition:
              asText(src.experienceExposition) ||
              "You are about to establish what counts as a credibility cue before comparing contested sources."
          },
          {
            section_id: "exp_2",
            title: "Workplace credibility walkthrough",
            order: 3,
            exposition:
              "You will then observe credibility practices in a workplace setting. This experience is required by the journey even though PRISM cannot yet manufacture it."
          }
        ];
    var commissions = Array.isArray(src.commissions)
      ? src.commissions
      : [
          {
            commission_id: "c1",
            section_id: "exp_1",
            order: 1,
            title: "Credibility cues primer",
            product_id: "expository",
            status: "supported",
            specification_text:
              asText(src.specificationText) ||
              "Commission an Expository Resource that establishes credibility cues for university learners.",
            journey_context_text:
              "This is the opening experience. Later comparison depends on the cue vocabulary established here.",
            dependencies: ""
          },
          {
            commission_id: "c2",
            section_id: "exp_2",
            order: 2,
            title: "Workplace credibility walkthrough",
            product_id: "",
            status: "unsupported",
            specification_text:
              "Direct learners to observe credibility practices in their workplace. Requires situated workplace observation framing beyond current Expository, Interactive, or Assessment Pack purposes.",
            journey_context_text:
              "Builds on cue vocabulary from the primer. Observations should remain available for later evidence-weighing.",
            dependencies: "exp_1 / c1"
          }
        ];
    var page = {
      artifact_type: ARTIFACT_TYPE,
      schema_version: SCHEMA_VERSION,
      product_id: PRODUCT_ID,
      title: asText(src.title) || "Learning Journey: Online credibility judgements",
      activities: [],
      sections: sections,
      commissions: commissions,
      learning_journey: {
        design_intent:
          asText(src.designIntent) ||
          "Develop reliable online credibility judgements within a short self-directed journey.",
        continuity:
          asText(src.continuity) ||
          "Initial cue judgements must remain available for reconsideration; investigative questions inform later investigation; gathered evidence feeds weighing and defence."
      },
      assembly_state: {
        current_stage: "design_page",
        enriched_by: [
          "learning_requirements",
          "learning_progression",
          "learning_elements",
          "learning_commissions",
          "design_page"
        ],
        calls_model: true
      }
    };
    var check = validateLearningJourneyDesignPage(page);
    if (!check.ok) {
      return { ok: false, code: "invalid_fixture", errors: check.errors, callsModel: true };
    }
    return { ok: true, page: page, callsModel: true };
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function resolveMathDelimiterProtectionApi() {
    if (typeof globalThis !== "undefined" && globalThis.PRISM_MATH_DELIMITER_PROTECTION) {
      return globalThis.PRISM_MATH_DELIMITER_PROTECTION;
    }
    if (typeof window !== "undefined" && window.PRISM_MATH_DELIMITER_PROTECTION) {
      return window.PRISM_MATH_DELIMITER_PROTECTION;
    }
    if (typeof require === "function") {
      try {
        return require("./math-delimiter-markdown-protection.js");
      } catch (_err) {
        return null;
      }
    }
    return null;
  }

  function renderExpositionInlineMarkdown(text) {
    var raw = String(text == null ? "" : text);
    if (!raw) return "";
    var mathApi = resolveMathDelimiterProtectionApi();
    var protectedMath =
      mathApi && typeof mathApi.protectSupportedMathDelimiters === "function"
        ? mathApi.protectSupportedMathDelimiters(raw, { includeInline: true, includeBlock: true })
        : null;
    var source = protectedMath ? protectedMath.text : raw;
    var escaped = escapeHtml(source);
    escaped = escaped.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    escaped = escaped.replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
    escaped = escaped.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    escaped = escaped.replace(/(^|[^_])_([^_\n]+)_/g, "$1<em>$2</em>");
    escaped = escaped.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    if (protectedMath && mathApi && typeof mathApi.restoreProtectedMathDelimiters === "function") {
      return mathApi.restoreProtectedMathDelimiters(
        escaped,
        protectedMath.tokens,
        { kind: "both" },
        escapeHtml
      );
    }
    return escaped;
  }

  /**
   * Render safe Learning Journey exposition Markdown (headings, lists, emphasis,
   * inline code, paragraphs) with HTML escaping and semantic heading nesting.
   * Matches the established safe Markdown subset used by the unified shell.
   */
  function renderExpositionMarkdown(text, options) {
    var raw = asText(text);
    if (!raw) return "";
    var opts = options && typeof options === "object" ? options : {};
    var baseLevel =
      typeof opts.baseHeadingLevel === "number" &&
      opts.baseHeadingLevel >= 2 &&
      opts.baseHeadingLevel <= 6
        ? Math.floor(opts.baseHeadingLevel)
        : 3;

    var bulletLineRe = /^[-*•]\s+(.+)$/;
    var orderedLineRe = /^\d+[\)\.]\s+(.+)$/;
    var headingLineRe = /^(#{1,6})\s+(.+?)\s*#*$/;
    var lines = raw.replace(/\r\n?/g, "\n").split("\n");
    var index = 0;
    var parts = [];

    while (index < lines.length) {
      var trimmed = String(lines[index] || "").trim();
      if (!trimmed) {
        index += 1;
        continue;
      }

      var headingMatch = trimmed.match(headingLineRe);
      if (headingMatch) {
        var sourceDepth = headingMatch[1].length;
        // Map # and ## to baseLevel (default h3 under section h2), deeper levels step down cleanly.
        var offset = sourceDepth <= 2 ? 0 : sourceDepth - 2;
        var level = Math.min(baseLevel + offset, 6);
        var tag = "h" + String(level);
        parts.push(
          "<" + tag + ">" + renderExpositionInlineMarkdown(headingMatch[2].trim()) + "</" + tag + ">"
        );
        index += 1;
        continue;
      }

      var bulletMatch = trimmed.match(bulletLineRe);
      if (bulletMatch) {
        var bulletBodies = [];
        while (index < lines.length) {
          var bulletLine = String(lines[index] || "").trim().match(bulletLineRe);
          if (!bulletLine) break;
          bulletBodies.push(String(bulletLine[1] || "").trim());
          index += 1;
        }
        parts.push(
          "<ul>" +
            bulletBodies
              .map(function (bodyText) {
                return "<li>" + renderExpositionInlineMarkdown(bodyText) + "</li>";
              })
              .join("") +
            "</ul>"
        );
        continue;
      }

      var orderedMatch = trimmed.match(orderedLineRe);
      if (orderedMatch) {
        var orderedBodies = [];
        while (index < lines.length) {
          var orderedLine = String(lines[index] || "").trim().match(orderedLineRe);
          if (!orderedLine) break;
          orderedBodies.push(String(orderedLine[1] || "").trim());
          index += 1;
        }
        parts.push(
          "<ol>" +
            orderedBodies
              .map(function (bodyText) {
                return "<li>" + renderExpositionInlineMarkdown(bodyText) + "</li>";
              })
              .join("") +
            "</ol>"
        );
        continue;
      }

      var paragraphLines = [trimmed];
      index += 1;
      while (index < lines.length) {
        var next = String(lines[index] || "").trim();
        if (!next) break;
        if (headingLineRe.test(next) || bulletLineRe.test(next) || orderedLineRe.test(next)) break;
        paragraphLines.push(next);
        index += 1;
      }
      parts.push(
        "<p>" +
          paragraphLines
            .map(function (lineText) {
              return renderExpositionInlineMarkdown(lineText);
            })
            .join("<br>") +
          "</p>"
      );
    }

    return parts.join("");
  }

  function resolveFamilyApi() {
    if (typeof require === "function") {
      try {
        return require("./first-class-workflow-family.js");
      } catch (_err) {
        try {
          return require("../lib/first-class-workflow-family.js");
        } catch (_err2) {}
      }
    }
    var roots = [
      typeof globalThis !== "undefined" ? globalThis : null,
      typeof window !== "undefined" ? window : null
    ];
    var i;
    for (i = 0; i < roots.length; i += 1) {
      if (roots[i] && roots[i].PRISM_FIRST_CLASS_WORKFLOW_FAMILY) {
        return roots[i].PRISM_FIRST_CLASS_WORKFLOW_FAMILY;
      }
    }
    return null;
  }

  function productLabelForId(productId) {
    var id = asText(productId).toLowerCase();
    var family = resolveFamilyApi();
    if (family && typeof family.listFirstClassProducts === "function") {
      var products = family.listFirstClassProducts() || [];
      var i;
      for (i = 0; i < products.length; i += 1) {
        if (products[i] && asText(products[i].id).toLowerCase() === id) {
          return asText(products[i].label) || id;
        }
      }
    }
    if (id === "interactive") return "Interactive";
    if (id === "practice") return "Practice";
    if (id === "expository") return "Expository";
    if (id === "assessment_pack") return "Assessment Pack";
    if (id === "situated_task") return "Situated Task";
    return id;
  }

  function productAcceptsCommission(productId) {
    var family = resolveFamilyApi();
    if (family && typeof family.productAcceptsCommission === "function") {
      return !!family.productAcceptsCommission(productId);
    }
    return asText(productId).toLowerCase() === "interactive";
  }

  function createActionLabelForProduct(productId) {
    var label = productLabelForId(productId);
    if (!label) return "Create";
    return "Create " + label;
  }

  function indexCommissionsBySectionId(commissions) {
    var map = {};
    var rows = Array.isArray(commissions) ? commissions : [];
    var i;
    for (i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      if (!row || typeof row !== "object") continue;
      var sid = asText(row.section_id);
      if (!sid) continue;
      if (!map[sid]) map[sid] = [];
      map[sid].push(row);
    }
    return map;
  }

  function sortedSections(sections) {
    var rows = Array.isArray(sections) ? sections.slice() : [];
    rows.sort(function (a, b) {
      var ao = asNumber(a && a.order, Number.POSITIVE_INFINITY);
      var bo = asNumber(b && b.order, Number.POSITIVE_INFINITY);
      if (ao !== bo) return ao - bo;
      return 0;
    });
    return rows;
  }

  /**
   * Strip a leading authored index such as "1." or "1)" so Authoring can
   * re-apply the authoritative commission/experience number without duplication.
   * Display-only — does not mutate stored Design Page titles.
   */
  function stripLeadingExperienceNumberPrefix(title) {
    return asText(title).replace(/^\d+[.)]\s+/, "");
  }

  /**
   * Prefer linked commission.order; otherwise use sequential non-intro index
   * (same fallback pattern as Journey Home experience markers).
   */
  function resolveCommissioningPreviewExperienceNumber(matchedCommissions, experienceIndex) {
    var rows = Array.isArray(matchedCommissions) ? matchedCommissions : [];
    var i;
    for (i = 0; i < rows.length; i += 1) {
      var order = asNumber(rows[i] && rows[i].order, NaN);
      if (isFinite(order)) return order;
    }
    return experienceIndex;
  }

  function formatCommissioningPreviewExperienceHeading(title, sequenceNumber) {
    var bare = stripLeadingExperienceNumberPrefix(title);
    if (!bare) bare = asText(title) || "Section";
    var n = asNumber(sequenceNumber, NaN);
    if (!isFinite(n)) return bare;
    return String(n) + ". " + bare;
  }

  function renderCommissionContractHtml(commission) {
    var spec = asText(commission && (commission.specification_text || commission.specificationText));
    var context = asText(
      commission && (commission.journey_context_text || commission.journeyContextText)
    );
    var deps = asText(commission && commission.dependencies);
    var durCheck = readCommissionStructuredAllocatedMinutes(commission);
    var allocatedLabel =
      durCheck.present && durCheck.valid ? String(durCheck.value) + " minutes" : "";
    function emptyOrValue(value, emptyLabel) {
      if (value) return escapeHtml(value);
      return (
        '<span class="lj-commissioning-preview__empty">' + escapeHtml(emptyLabel) + "</span>"
      );
    }
    return [
      '<details class="lj-commissioning-preview__contract">',
      "<summary>Commissioning contract</summary>",
      "<dl>",
      "<dt>Educational job</dt>",
      "<dd>" + emptyOrValue(spec, "Not provided") + "</dd>",
      "<dt>Allocated duration</dt>",
      "<dd>" + emptyOrValue(allocatedLabel, "Not specified (legacy commission)") + "</dd>",
      "<dt>Journey context</dt>",
      "<dd>" + emptyOrValue(context, "Not provided") + "</dd>",
      "<dt>Dependencies</dt>",
      "<dd>" + emptyOrValue(deps, "None") + "</dd>",
      "</dl>",
      "</details>"
    ].join("");
  }

  function resolveIndicativeDurationFormatter() {
    var lib = null;
    if (typeof require === "function") {
      try {
        lib = require("./indicative-duration.js");
      } catch (_err) {
        lib = null;
      }
    }
    if (
      !lib &&
      typeof globalThis !== "undefined" &&
      globalThis.PRISM_INDICATIVE_DURATION &&
      typeof globalThis.PRISM_INDICATIVE_DURATION.formatIndicativeDuration === "function"
    ) {
      lib = globalThis.PRISM_INDICATIVE_DURATION;
    }
    if (!lib || typeof lib.formatIndicativeDuration !== "function") {
      return function () {
        return "";
      };
    }
    return function (minutes) {
      return asText(lib.formatIndicativeDuration(minutes));
    };
  }

  function positiveMinutes(value) {
    if (value == null || value === "") return null;
    var n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function readGroupedPhaseRealisation(page) {
    var lj = page && page.learning_journey;
    var record = lj && lj.phase_realisation;
    if (!record || record.presentation !== "grouped") return null;
    if (!Array.isArray(record.runs) || !record.runs.length) return null;
    var phaseById = Object.create(null);
    var phases = Array.isArray(record.phases) ? record.phases : [];
    var phaseIndex;
    for (phaseIndex = 0; phaseIndex < phases.length; phaseIndex += 1) {
      var phase = phases[phaseIndex];
      var phaseId = asText(phase && phase.phase_id);
      if (!phaseId || phaseById[phaseId]) continue;
      phaseById[phaseId] = phase;
    }
    var runByCommission = Object.create(null);
    var runIndex;
    for (runIndex = 0; runIndex < record.runs.length; runIndex += 1) {
      var run = record.runs[runIndex];
      if (!run || typeof run !== "object") continue;
      var commissionIds = Array.isArray(run.commission_ids) ? run.commission_ids : [];
      var commissionIndex;
      for (commissionIndex = 0; commissionIndex < commissionIds.length; commissionIndex += 1) {
        var commissionId = asText(commissionIds[commissionIndex]);
        if (!commissionId || runByCommission[commissionId]) continue;
        runByCommission[commissionId] = run;
      }
    }
    return { phaseById: phaseById, runByCommission: runByCommission };
  }

  function phaseTitlesForRun(run, phaseById) {
    var ids = Array.isArray(run && run.phase_ids) ? run.phase_ids : [];
    var titles = [];
    var index;
    for (index = 0; index < ids.length; index += 1) {
      var phase = phaseById[asText(ids[index])];
      var title = asText(phase && phase.title);
      if (title) titles.push(title);
    }
    return titles;
  }

  function joinPhaseTitles(titles) {
    if (!titles.length) return "Phase";
    if (titles.length === 1) return titles[0];
    if (titles.length === 2) return titles[0] + " and " + titles[1];
    var head = [];
    var index;
    for (index = 0; index < titles.length - 1; index += 1) head.push(titles[index]);
    return head.join(", ") + ", and " + titles[titles.length - 1];
  }

  function phaseIdsAttr(run) {
    var ids = Array.isArray(run && run.phase_ids) ? run.phase_ids : [];
    var parts = [];
    var index;
    for (index = 0; index < ids.length; index += 1) {
      var id = asText(ids[index]);
      if (id) parts.push(id);
    }
    return parts.join(" ");
  }

  function buildAuthoringPhaseOpenHtml(run, phaseById, formatDuration) {
    var heading = joinPhaseTitles(phaseTitlesForRun(run, phaseById));
    var continued =
      run && run.resumed === true
        ? '<span class="lj-commissioning-preview__sr-only"> continued</span>'
        : "";
    var introduced = Array.isArray(run && run.introduced_phase_ids) ? run.introduced_phase_ids : [];
    var introducedPhases = [];
    var index;
    for (index = 0; index < introduced.length; index += 1) {
      var phaseId = asText(introduced[index]);
      var phase = phaseById[phaseId];
      if (phase) introducedPhases.push(phase);
    }
    var meta = [];
    for (index = 0; index < introducedPhases.length; index += 1) {
      var introducedPhase = introducedPhases[index];
      var introducedTitle = asText(introducedPhase.title);
      if (introducedPhases.length > 1 && introducedTitle) {
        meta.push(
          '<p class="lj-commissioning-preview__phase-name">' + escapeHtml(introducedTitle) + "</p>"
        );
      }
      var purpose = asText(introducedPhase.purpose);
      if (purpose) {
        meta.push(
          '<p class="lj-commissioning-preview__phase-purpose">' + escapeHtml(purpose) + "</p>"
        );
      }
      var budget = positiveMinutes(introducedPhase.indicative_minutes);
      var budgetLabel = budget == null ? "" : formatDuration(budget);
      if (budget != null && budgetLabel) {
        meta.push(
          '<p class="lj-commissioning-preview__phase-budget" data-lj-phase-budget="true" data-lj-phase-id="' +
            escapeHtml(asText(introducedPhase.phase_id)) +
            '" data-duration-minutes="' +
            escapeHtml(String(budget)) +
            '">Phase budget: ' +
            escapeHtml(budgetLabel) +
            "</p>"
        );
      }
    }
    var commissioned = positiveMinutes(run && run.commissioned_minutes);
    var commissionedLabel = commissioned == null ? "" : formatDuration(commissioned);
    if (commissioned != null && commissionedLabel) {
      meta.push(
        '<p class="lj-commissioning-preview__phase-commissioned" data-lj-commissioned-study-time="true" data-duration-minutes="' +
          escapeHtml(String(commissioned)) +
          '">Commissioned study time: ' +
          escapeHtml(commissionedLabel) +
          "</p>"
      );
    }
    return (
      '<section class="lj-commissioning-preview__phase" data-lj-phase-run="' +
      escapeHtml(asText(run && run.run_id)) +
      '" data-lj-phase-ids="' +
      escapeHtml(phaseIdsAttr(run)) +
      '" data-lj-phase-resumed="' +
      (run && run.resumed === true ? "true" : "false") +
      '">' +
      '<h2 class="lj-commissioning-preview__phase-title">' +
      escapeHtml(heading) +
      continued +
      "</h2>" +
      meta.join("")
    );
  }

  /**
   * Authoring/Preview commissioning representation for Learning Journey pages.
   * sections[] = concise journey prose; commissions[] = production metadata.
   * Author-only contract block shows specification_text / journey_context_text /
   * dependencies as labelled text. Those values are not placed in HTML attributes
   * and must not appear in learner home or ZIP.
   */
  function buildLearningJourneyCommissioningPreviewHtml(page, options) {
    var opts = options && typeof options === "object" ? options : {};
    if (!isLearningJourneyDesignPage(page)) {
      return { ok: false, error: "not_a_learning_journey_design_page", html: "" };
    }
    var sourceWorkflowId = asText(opts.sourceWorkflowId || opts.workflowId);
    var commissionsBySection = indexCommissionsBySectionId(page.commissions);
    var sections = sortedSections(page.sections);
    var parts = [];
    parts.push('<main class="lj-commissioning-preview" data-product-id="learning_journey">');
    parts.push('<header class="lj-commissioning-preview__header">');
    parts.push("<h1>" + escapeHtml(asText(page.title) || "Learning Journey") + "</h1>");
    if (asText(opts.editorialHtml)) {
      parts.push(String(opts.editorialHtml));
    }
    parts.push(
      '<p class="lj-commissioning-preview__role">Authoring view — commission constituent products. This is not the final learner package.</p>'
    );
    parts.push("</header>");

    var phaseView = readGroupedPhaseRealisation(page);
    var formatDuration = resolveIndicativeDurationFormatter();
    var openPhaseRunId = "";
    function closeOpenPhase() {
      if (!openPhaseRunId) return;
      parts.push("</section>");
      openPhaseRunId = "";
    }
    var experienceIndex = 0;
    var i;
    for (i = 0; i < sections.length; i += 1) {
      var section = sections[i];
      if (!section || typeof section !== "object") continue;
      var sectionId = asText(section.section_id);
      var title = asText(section.title) || sectionId || "Section";
      var expositionHtml = renderExpositionMarkdown(section.exposition);
      var isIntro = sectionId === "journey_intro";
      var matched = commissionsBySection[sectionId] || [];

      if (isIntro) {
        parts.push(
          '<section class="lj-commissioning-preview__intro" data-section-id="' +
            escapeHtml(sectionId) +
            '">'
        );
        parts.push("<h2>" + escapeHtml(title) + "</h2>");
        if (expositionHtml) {
          parts.push('<div class="lj-commissioning-preview__exposition">' + expositionHtml + "</div>");
        }
        parts.push("</section>");
        continue;
      }

      experienceIndex += 1;
      var experienceNumber = resolveCommissioningPreviewExperienceNumber(
        matched,
        experienceIndex
      );
      var experienceHeading = formatCommissioningPreviewExperienceHeading(
        title,
        experienceNumber
      );
      var phaseRun = null;
      if (phaseView && matched.length) {
        phaseRun = phaseView.runByCommission[asText(matched[0].commission_id)] || null;
      }
      var experienceHeadingTag = "h2";
      if (phaseRun) {
        var phaseRunId = asText(phaseRun.run_id);
        if (phaseRunId !== openPhaseRunId) {
          closeOpenPhase();
          parts.push(buildAuthoringPhaseOpenHtml(phaseRun, phaseView.phaseById, formatDuration));
          openPhaseRunId = phaseRunId;
        }
        experienceHeadingTag = "h3";
      } else {
        closeOpenPhase();
      }

      parts.push(
        '<section class="lj-commissioning-preview__experience" data-section-id="' +
          escapeHtml(sectionId) +
          '">'
      );
      parts.push(
        "<" +
          experienceHeadingTag +
          ">" +
          escapeHtml(experienceHeading) +
          "</" +
          experienceHeadingTag +
          ">"
      );
      if (expositionHtml) {
        parts.push('<div class="lj-commissioning-preview__exposition">' + expositionHtml + "</div>");
      }

      if (!matched.length) {
        parts.push(
          '<p class="lj-commissioning-preview__status">No structured commission is linked to this experience yet.</p>'
        );
      } else {
        var c;
        for (c = 0; c < matched.length; c += 1) {
          var commission = matched[c];
          var commissionId = asText(commission.commission_id);
          var productId = asText(commission.product_id || commission.productId).toLowerCase();
          var status = normalizeStatus(commission.status, productId);
          var productLabel = productId ? productLabelForId(productId) : "";
          parts.push(
            '<div class="lj-commissioning-preview__commission" data-commission-id="' +
              escapeHtml(commissionId) +
              '" data-section-id="' +
              escapeHtml(sectionId) +
              '" data-status="' +
              escapeHtml(status) +
              '"' +
              (productId ? ' data-product-id="' + escapeHtml(productId) + '"' : "") +
              ">"
          );

          if (status === "unsupported") {
            parts.push(
              '<p class="lj-commissioning-preview__product lj-commissioning-preview__product--unsupported">' +
                "<strong>Unsupported in PRISM</strong> — no supported first-class product yet for this experience." +
                "</p>"
            );
          } else {
            parts.push(
              '<p class="lj-commissioning-preview__product">' +
                "<strong>" +
                escapeHtml(productLabel || productId || "Product") +
                "</strong>" +
                "</p>"
            );
            if (productId && SUPPORTED_PRODUCT_IDS[productId] && productAcceptsCommission(productId)) {
              var production =
                opts.productionByCommissionId &&
                opts.productionByCommissionId[commissionId] &&
                typeof opts.productionByCommissionId[commissionId] === "object"
                  ? opts.productionByCommissionId[commissionId]
                  : null;
              var productionStatus = production ? asText(production.status).toLowerCase() : "";
              var action = production ? asText(production.action).toLowerCase() : "create";
              var openWorkflowId = production ? asText(production.openWorkflowId || production.constituentWorkflowId) : "";

              if (productionStatus === "ambiguous") {
                parts.push(
                  '<p class="lj-commissioning-preview__production" data-lj-production-status="ambiguous">' +
                    "<strong>Current status: Ambiguous</strong> — multiple constituent workflows claim this commission." +
                    "</p>"
                );
                var ambiguousIds = Array.isArray(production.constituentWorkflowIds)
                  ? production.constituentWorkflowIds
                  : openWorkflowId
                    ? [openWorkflowId]
                    : [];
                ambiguousIds.forEach(function (wfId, wfIndex) {
                  if (!asText(wfId)) return;
                  parts.push(
                    '<p class="lj-commissioning-preview__action">' +
                      '<button type="button" class="lj-commission-open btn btn-primary"' +
                      ' data-lj-action="open-product"' +
                      ' data-lj-commission-id="' +
                      escapeHtml(commissionId) +
                      '"' +
                      ' data-lj-section-id="' +
                      escapeHtml(sectionId) +
                      '"' +
                      ' data-lj-product-id="' +
                      escapeHtml(productId) +
                      '"' +
                      ' data-lj-workflow-id="' +
                      escapeHtml(asText(wfId)) +
                      '"' +
                      (sourceWorkflowId
                        ? ' data-lj-source-workflow-id="' + escapeHtml(sourceWorkflowId) + '"'
                        : "") +
                      ">" +
                      escapeHtml(
                        "Open " +
                          (productLabel || productId) +
                          (ambiguousIds.length > 1 ? " #" + String(wfIndex + 1) : "")
                      ) +
                      "</button>" +
                      "</p>"
                  );
                });
              } else if (action === "open" && openWorkflowId) {
                if (production && production.statusLabel) {
                  parts.push(
                    '<p class="lj-commissioning-preview__production" data-lj-production-status="' +
                      escapeHtml(productionStatus) +
                      '">' +
                      "<strong>Current status: " +
                      escapeHtml(production.statusLabel) +
                      "</strong>" +
                      "</p>"
                  );
                }
                parts.push(
                  '<p class="lj-commissioning-preview__action">' +
                    '<button type="button" class="lj-commission-open btn btn-primary"' +
                    ' data-lj-action="open-product"' +
                    ' data-lj-commission-id="' +
                    escapeHtml(commissionId) +
                    '"' +
                    ' data-lj-section-id="' +
                    escapeHtml(sectionId) +
                    '"' +
                    ' data-lj-product-id="' +
                    escapeHtml(productId) +
                    '"' +
                    ' data-lj-workflow-id="' +
                    escapeHtml(openWorkflowId) +
                    '"' +
                    (sourceWorkflowId
                      ? ' data-lj-source-workflow-id="' + escapeHtml(sourceWorkflowId) + '"'
                      : "") +
                    ">" +
                    escapeHtml("Open " + (productLabel || productId)) +
                    "</button>" +
                    "</p>"
                );
              } else if (action === "create" || !production) {
                parts.push(
                  '<p class="lj-commissioning-preview__action">' +
                    '<button type="button" class="lj-commission-create btn btn-primary"' +
                    ' data-lj-action="create-product"' +
                    ' data-lj-commission-id="' +
                    escapeHtml(commissionId) +
                    '"' +
                    ' data-lj-section-id="' +
                    escapeHtml(sectionId) +
                    '"' +
                    ' data-lj-product-id="' +
                    escapeHtml(productId) +
                    '"' +
                    (sourceWorkflowId
                      ? ' data-lj-source-workflow-id="' + escapeHtml(sourceWorkflowId) + '"'
                      : "") +
                    ">" +
                    escapeHtml(createActionLabelForProduct(productId)) +
                    "</button>" +
                    "</p>"
                );
              } else {
                parts.push(
                  '<p class="lj-commissioning-preview__status">Supported product, but no Create/Open action is available.</p>'
                );
              }
            } else if (productId && SUPPORTED_PRODUCT_IDS[productId]) {
              parts.push(
                '<p class="lj-commissioning-preview__status">Supported product, but commission intake is not declared for ' +
                  escapeHtml(productLabel || productId) +
                  ".</p>"
              );
            }
          }
          parts.push(renderCommissionContractHtml(commission));
          parts.push("</div>");
        }
      }
      parts.push("</section>");
    }
    closeOpenPhase();

    parts.push("</main>");
    return {
      ok: true,
      error: null,
      html: parts.join(""),
      cssText: [
        ".lj-commissioning-preview{max-width:44rem;margin:0 auto;padding:1.5rem 1rem 3rem;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;line-height:1.55;color:#1f2933;background:#fff;}",
        ".lj-commissioning-preview__header h1{margin:0 0 .5rem;font-size:1.75rem;line-height:1.25;}",
        ".lj-commissioning-preview .util-editorial-opening{margin:.75rem 0 1rem;}",
        ".lj-commissioning-preview .util-visual-asset{margin:0;}",
        ".lj-commissioning-preview .util-visual-asset-image{display:block;width:100%;max-width:100%;height:auto;border-radius:8px;}",
        ".lj-commissioning-preview .util-visual-asset-caption{margin-top:.5rem;margin-bottom:0;padding-bottom:1rem;font-size:.875rem;line-height:1.45;color:#4b5563;}",
        ".lj-commissioning-preview .util-learner-content-expand{display:none;}",
        ".lj-commissioning-preview__role{margin:0 0 1.5rem;color:#52606d;font-size:.95rem;}",
        ".lj-commissioning-preview__intro,.lj-commissioning-preview__experience{margin:0 0 1.75rem;padding-bottom:1.25rem;border-bottom:1px solid #d9e2ec;}",
        ".lj-commissioning-preview__experience:last-child{border-bottom:0;}",
        ".lj-commissioning-preview h2{margin:0 0 .65rem;font-size:1.2rem;}",
        ".lj-commissioning-preview__exposition p{margin:0 0 .75rem;}",
        ".lj-commissioning-preview__exposition h3{margin:1.15rem 0 .5rem;font-size:1.05rem;line-height:1.35;color:#102a43;}",
        ".lj-commissioning-preview__exposition h4,.lj-commissioning-preview__exposition h5,.lj-commissioning-preview__exposition h6{margin:1rem 0 .45rem;font-size:.98rem;line-height:1.35;color:#243b53;}",
        ".lj-commissioning-preview__exposition ul,.lj-commissioning-preview__exposition ol{margin:0 0 .75rem;padding-left:1.25rem;}",
        ".lj-commissioning-preview__exposition li{margin:.25rem 0;}",
        ".lj-commissioning-preview__exposition code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:.9em;background:#f0f4f8;padding:.1rem .3rem;border-radius:.2rem;}",
        ".lj-commissioning-preview__product{margin:.85rem 0 .4rem;}",
        ".lj-commissioning-preview__product--unsupported{color:#7b341e;}",
        ".lj-commissioning-preview__production{margin:.55rem 0 .35rem;color:#334e68;}",
        ".lj-commissioning-preview__status{margin:.5rem 0 0;color:#52606d;font-size:.95rem;}",
        ".lj-commissioning-preview__action{margin:.65rem 0 0;}",
        ".lj-commissioning-preview__contract{margin:.75rem 0 .35rem;padding:.65rem .75rem;background:#f5f7fa;border:1px solid #d9e2ec;border-radius:.35rem;font-size:.92rem;}",
        ".lj-commissioning-preview__contract summary{cursor:pointer;font-weight:600;color:#243b53;}",
        ".lj-commissioning-preview__contract dl{margin:.5rem 0 0;}",
        ".lj-commissioning-preview__contract dt{margin:.45rem 0 0;color:#52606d;font-size:.78rem;letter-spacing:.03em;text-transform:uppercase;}",
        ".lj-commissioning-preview__contract dd{margin:.15rem 0 0;white-space:pre-wrap;}",
        ".lj-commissioning-preview__empty{color:#9aa5b1;font-style:italic;}",
        ".lj-commission-create,.lj-commission-open{appearance:none;border:0;border-radius:.35rem;background:#243b53;color:#fff;padding:.55rem .9rem;font:inherit;cursor:pointer;}",
        ".lj-commission-create:hover,.lj-commission-create:focus,.lj-commission-open:hover,.lj-commission-open:focus{background:#102a43;}",
        ".lj-commissioning-preview__sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}",
        ".lj-commissioning-preview__phase{margin:0 0 1.75rem;padding:1.15rem 0 0;border-top:2px solid #9fb3c8}",
        ".lj-commissioning-preview__phase-title{margin:0 0 .55rem;font-size:1.4rem;line-height:1.3;font-weight:700;color:#102a43;overflow-wrap:anywhere}",
        ".lj-commissioning-preview__phase-name{margin:.85rem 0 .2rem;font-size:1rem;font-weight:650;color:#243b53;overflow-wrap:anywhere}",
        ".lj-commissioning-preview__phase-purpose{margin:.25rem 0 .45rem;color:#334e68;overflow-wrap:anywhere}",
        ".lj-commissioning-preview__phase-budget,.lj-commissioning-preview__phase-commissioned{margin:.15rem 0;font-size:.92rem;font-weight:600;color:#334e68}",
        ".lj-commissioning-preview__phase .lj-commissioning-preview__experience{margin:.85rem 0 0;padding:.85rem 0 .15rem .9rem;border-bottom:1px solid #e4e7eb;border-left:3px solid #d9e2ec}",
        ".lj-commissioning-preview__phase .lj-commissioning-preview__experience h3{margin:0 0 .5rem;font-size:1.05rem;line-height:1.35;overflow-wrap:anywhere}"
      ].join("")
    };
  }

  return {
    ARTIFACT_TYPE: ARTIFACT_TYPE,
    SCHEMA_VERSION: SCHEMA_VERSION,
    PRODUCT_ID: PRODUCT_ID,
    PUBLISH_ROUTE: PUBLISH_ROUTE,
    COMMISSION_DURATIONS_BEGIN: COMMISSION_DURATIONS_BEGIN,
    COMMISSION_DURATIONS_END: COMMISSION_DURATIONS_END,
    SUPPORTED_PRODUCT_IDS: Object.keys(SUPPORTED_PRODUCT_IDS),
    validateStructuredPositiveIntegerMinutes: validateStructuredPositiveIntegerMinutes,
    readCommissionStructuredAllocatedMinutes: readCommissionStructuredAllocatedMinutes,
    extractCommissionDurationsFromCommissioningText: extractCommissionDurationsFromCommissioningText,
    reconcileDesignPageCommissionDurations: reconcileDesignPageCommissionDurations,
    buildLearningJourneyDesignPagePrompt: buildLearningJourneyDesignPagePrompt,
    buildLearningJourneyDesignPageCopyInstructions: buildLearningJourneyDesignPageCopyInstructions,
    buildProgressiveLearningJourneyDesignPagePrompt: buildProgressiveLearningJourneyDesignPagePrompt,
    buildProgressiveLearningJourneyDesignPageCopyInstructions:
      buildProgressiveLearningJourneyDesignPageCopyInstructions,
    buildLearningJourneyDesignPageFixture: buildLearningJourneyDesignPageFixture,
    isLearningJourneyDesignPage: isLearningJourneyDesignPage,
    normalizeLearningJourneyJournal: normalizeLearningJourneyJournal,
    collectLearningJourneyJournalErrors: collectLearningJourneyJournalErrors,
    validateLearningJourneyDesignPage: validateLearningJourneyDesignPage,
    collectLearningJourneyContinuityErrors: collectLearningJourneyContinuityErrors,
    validateLearningJourneyDesignPageForCapture: validateLearningJourneyDesignPageForCapture,
    commissionToIntakeEnvelope: commissionToIntakeEnvelope,
    listRequiredLearnerArtefactsForCommission: listRequiredLearnerArtefactsForCommission,
    buildCommissionPublishedTitleDirectory: buildCommissionPublishedTitleDirectory,
    formatCommissionPublishedTitleDirectory: formatCommissionPublishedTitleDirectory,
    resolveCommissionFromPage: resolveCommissionFromPage,
    buildLearningJourneyCommissioningPreviewHtml: buildLearningJourneyCommissioningPreviewHtml,
    renderExpositionMarkdown: renderExpositionMarkdown,
    productAcceptsCommission: productAcceptsCommission,
    productLabelForId: productLabelForId,
    createActionLabelForProduct: createActionLabelForProduct
  };
});
