/**
 * Sprint 70 Slice 3 — Design Page → Prism visual-planning contract (frozen at schema 38.4).
 * Non-mutating validation boundary for assembled pages before future Prism planner consumption.
 * Row-shape and vocabulary authority delegates to lib/sprint38-visual-affordances.js.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./sprint38-visual-affordances.js"));
  } else {
    var s38 = root.PRISM_SPRINT38_VISUAL_AFFORDANCES;
    root.PRISM_VISUAL_PLANNING_CONTRACT = factory(s38);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (sprint38Mod) {
  "use strict";

  if (!sprint38Mod || typeof sprint38Mod.validatePageVisualAffordances !== "function") {
    throw new Error("visual-planning-contract requires sprint38-visual-affordances");
  }

  var SUPPORTED_SCHEMA_VERSION = sprint38Mod.SCHEMA_VERSION || "38.4";

  var PAGE_SYNTHESIS_ANCHOR_FIELDS = [
    "overview",
    "knowledge_summary",
    "learning_purpose",
    "study_tips",
    // S85 WP4: Expository DP-owned learner closure (additive; Interactive study_tips unchanged).
    "closing_paragraph",
    // Sprint 109 M4: optional Practice editorial regions. Absence is valid.
    "preamble",
    "closure"
  ];

  var PAGE_SYNTHESIS_FIELD_SET = {};
  PAGE_SYNTHESIS_ANCHOR_FIELDS.forEach(function (field) {
    PAGE_SYNTHESIS_FIELD_SET[field] = true;
  });

  function isNonEmptyString(value) {
    return typeof value === "string" && String(value).trim().length > 0;
  }

  function normalizeKey(value) {
    return String(value == null ? "" : value)
      .trim()
      .toLowerCase();
  }

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function detectFieldPresence(page) {
    if (!page || typeof page !== "object") {
      return { hasVersion: false, hasReview: false, hasAffordances: false };
    }
    return {
      hasVersion: hasOwn(page, "visual_affordance_schema_version"),
      hasReview: hasOwn(page, "activities_visual_review"),
      hasAffordances: hasOwn(page, "visual_affordances")
    };
  }

  function authoritativePlanningPresent(presence) {
    return !!(presence && (presence.hasVersion || presence.hasReview || presence.hasAffordances));
  }

  function collectPageActivityIds(page) {
    var map = {};
    function register(id) {
      var trimmed = String(id == null ? "" : id).trim();
      if (!trimmed) return;
      map[normalizeKey(trimmed)] = trimmed;
    }
    if (page && Array.isArray(page.activities)) {
      page.activities.forEach(function (row) {
        register(row && row.activity_id);
      });
    }
    if (page && Array.isArray(page.sections)) {
      page.sections.forEach(function (section) {
        if (!section || typeof section !== "object") return;
        if (String(section.section_id || "").trim() !== "learning_activities") return;
        if (!Array.isArray(section.content)) return;
        section.content.forEach(function (row) {
          register(row && row.activity_id);
        });
      });
    }
    return map;
  }

  var INTERACTIVE_SHELL_SECTION_IDS = {
    learning_activities: true,
    activity_materials: true,
    learning_sequence: true,
    assessment_check: true,
    knowledge_summary: true
  };

  function collectPageSectionIds(page) {
    var map = {};
    if (!page || !Array.isArray(page.sections)) return map;
    page.sections.forEach(function (section) {
      if (!section || typeof section !== "object") return;
      var trimmed = String(section.section_id || "").trim();
      if (!trimmed) return;
      if (INTERACTIVE_SHELL_SECTION_IDS[normalizeKey(trimmed)]) return;
      map[normalizeKey(trimmed)] = trimmed;
    });
    return map;
  }

  function collectPageMaterialIds(page) {
    var map = {};
    function register(mat) {
      if (!mat || typeof mat !== "object") return;
      ["material_id", "material_key", "material_type", "type", "kind"].forEach(function (key) {
        var trimmed = String(mat[key] || "").trim();
        if (!trimmed) return;
        map[normalizeKey(trimmed)] = trimmed;
      });
    }
    if (page && Array.isArray(page.materials)) page.materials.forEach(register);
    if (page && Array.isArray(page.sections)) {
      page.sections.forEach(function (section) {
        if (!section || typeof section !== "object") return;
        if (Array.isArray(section.materials)) section.materials.forEach(register);
        if (Array.isArray(section.content)) {
          section.content.forEach(function (entry) {
            if (!entry || typeof entry !== "object") return;
            if (entry.material_id || entry.body != null || entry.kind || entry.material_type) {
              register(entry);
            }
            if (Array.isArray(entry.materials)) entry.materials.forEach(register);
          });
        }
      });
    }
    if (page && Array.isArray(page.activities)) {
      page.activities.forEach(function (activity) {
        if (!activity || typeof activity !== "object") return;
        var materials = activity.materials;
        if (Array.isArray(materials)) materials.forEach(register);
        else if (materials && typeof materials === "object") {
          Object.keys(materials).forEach(function (key) {
            map[normalizeKey(key)] = key;
            var val = materials[key];
            if (val && typeof val === "object" && !Array.isArray(val)) {
              register(Object.assign({ material_key: key }, val));
            }
          });
        }
      });
    }
    return map;
  }

  function makeIssue(code, message, details) {
    var issue = { code: code, message: message };
    if (details && typeof details === "object") {
      Object.keys(details).forEach(function (key) {
        issue[key] = details[key];
      });
    }
    return issue;
  }

  function issueSortKey(issue) {
    var path = String(issue.path || "");
    var index =
      typeof issue.index === "number"
        ? String(issue.index).padStart(6, "0")
        : "999999";
    return [path, index, issue.code || "", issue.message || ""].join("\u0001");
  }

  function sortIssues(list) {
    return list.slice().sort(function (a, b) {
      return issueSortKey(a).localeCompare(issueSortKey(b));
    });
  }

  function enrichSprint38IssueDetails(message, defaults) {
    var details = {
      path: defaults.path,
      index: defaults.index,
      affordance_id: defaults.affordance_id,
      activity_id: defaults.activity_id
    };
    var text = String(message || "");
    if (/learner_stage must be pre_classification \| post_reasoning/i.test(text)) {
      details.field = "learner_stage";
      details.allowed_values = copyVocabulary(
        sprint38Mod.LEARNER_STAGES || ["pre_classification", "post_reasoning"]
      );
      details.title = "Invalid learner stage";
    } else if (/tier must be essential \| valuable/i.test(text)) {
      details.field = "tier";
      details.allowed_values = copyVocabulary(sprint38Mod.TIERS || ["essential", "valuable"]);
      details.title = "Invalid tier";
    } else if (/discipline_risk_level must be low \| medium \| high/i.test(text)) {
      details.field = "discipline_risk_level";
      details.allowed_values = copyVocabulary(
        sprint38Mod.DISCIPLINE_RISK_LEVELS || ["low", "medium", "high"]
      );
      details.title = "Invalid discipline risk level";
    }
    return details;
  }

  function pushSprint38Messages(target, messages, defaults) {
    (messages || []).forEach(function (msg) {
      var text = String(msg || "");
      target.push(makeIssue(defaults.code, text, enrichSprint38IssueDetails(text, defaults)));
    });
  }

  function mapSprint38AffordanceErrors(record, index, target) {
    var sprintErrors = sprint38Mod.validateAffordanceEnvelope(record, index);
    pushSprint38Messages(target, sprintErrors, {
      code: "VPC_AFFORDANCE_ROW_INVALID",
      path: "visual_affordances[" + index + "]",
      index: index,
      affordance_id: record && record.affordance_id
    });
  }

  function resolvedScope(record) {
    if (sprint38Mod && typeof sprint38Mod.resolveAffordanceScope === "function") {
      return sprint38Mod.resolveAffordanceScope(record);
    }
    var scope = String((record && record.scope) || "").trim();
    if (scope) return scope;
    if (record && isNonEmptyString(record.section_id)) return "section";
    if (record && isNonEmptyString(record.region)) return "page";
    return "activity";
  }

  function resolvedDecision(record) {
    var decision = String((record && record.visual_decision) || "").trim();
    if (decision === "skip") return "reject";
    return decision;
  }

  function validateGeneratePlanningFields(record, index, activityIdSet, target, sectionIdSet, materialIdSet) {
    var prefix = "visual_affordances[" + index + "]";
    var affordanceId = record && record.affordance_id;
    if (!isNonEmptyString(record.subject)) {
      target.push(
        makeIssue("VPC_GENERATE_SUBJECT_REQUIRED", prefix + ": subject is required for generate", {
          path: prefix,
          index: index,
          affordance_id: affordanceId
        })
      );
    }
    if (!isNonEmptyString(record.context)) {
      target.push(
        makeIssue("VPC_GENERATE_CONTEXT_REQUIRED", prefix + ": context is required for generate", {
          path: prefix,
          index: index,
          affordance_id: affordanceId
        })
      );
    }
    if (!Array.isArray(record.evidence_anchors)) {
      target.push(
        makeIssue(
          "VPC_GENERATE_EVIDENCE_ANCHORS_REQUIRED",
          prefix + ": evidence_anchors array is required for generate",
          { path: prefix, index: index, affordance_id: affordanceId }
        )
      );
      return;
    }
    if (!record.evidence_anchors.length) {
      target.push(
        makeIssue(
          "VPC_GENERATE_EVIDENCE_ANCHORS_EMPTY",
          prefix + ": evidence_anchors must contain at least one entry",
          { path: prefix, index: index, affordance_id: affordanceId }
        )
      );
      return;
    }
    record.evidence_anchors.forEach(function (anchor, anchorIndex) {
      validateEvidenceAnchorSyntax(
        anchor,
        anchorIndex,
        prefix,
        activityIdSet,
        target,
        affordanceId,
        index,
        sectionIdSet,
        record,
        materialIdSet
      );
    });
  }

  function validateOptionalEvidenceAnchors(record, index, activityIdSet, target, sectionIdSet, materialIdSet) {
    if (!record || record.evidence_anchors == null) return;
    var prefix = "visual_affordances[" + index + "]";
    var affordanceId = record.affordance_id;
    if (!Array.isArray(record.evidence_anchors)) {
      target.push(
        makeIssue(
          "VPC_EVIDENCE_ANCHORS_NOT_ARRAY",
          prefix + ": evidence_anchors must be an array when present",
          { path: prefix, index: index, affordance_id: affordanceId }
        )
      );
      return;
    }
    record.evidence_anchors.forEach(function (anchor, anchorIndex) {
      validateEvidenceAnchorSyntax(
        anchor,
        anchorIndex,
        prefix,
        activityIdSet,
        target,
        affordanceId,
        index,
        sectionIdSet,
        record,
        materialIdSet
      );
    });
  }

  function validateEvidenceAnchorSyntax(
    anchor,
    anchorIndex,
    rowPrefix,
    activityIdSet,
    target,
    affordanceId,
    rowIndex,
    sectionIdSet,
    record,
    materialIdSet
  ) {
    var anchorPath = rowPrefix + ".evidence_anchors[" + anchorIndex + "]";
    if (!isNonEmptyString(anchor)) {
      target.push(
        makeIssue("VPC_EVIDENCE_ANCHOR_EMPTY", anchorPath + ": anchor must be a non-empty string", {
          path: anchorPath,
          index: rowIndex,
          affordance_id: affordanceId
        })
      );
      return;
    }
    var trimmed = String(anchor).trim();
    if (trimmed.indexOf("page_synthesis.") === 0) {
      var synthesisField = trimmed.slice("page_synthesis.".length);
      if (!isNonEmptyString(synthesisField)) {
        target.push(
          makeIssue(
            "VPC_EVIDENCE_ANCHOR_MALFORMED",
            anchorPath + ": page_synthesis anchor missing field segment",
            { path: anchorPath, index: rowIndex, affordance_id: affordanceId }
          )
        );
        return;
      }
      if (!PAGE_SYNTHESIS_FIELD_SET[synthesisField]) {
        target.push(
          makeIssue(
            "VPC_EVIDENCE_ANCHOR_UNKNOWN_SYNTHESIS_FIELD",
            anchorPath +
              ": unknown page_synthesis field '" +
              synthesisField +
              "' (supported: " +
              PAGE_SYNTHESIS_ANCHOR_FIELDS.join(", ") +
              ")",
            { path: anchorPath, index: rowIndex, affordance_id: affordanceId }
          )
        );
      }
      return;
    }
    var dot = trimmed.indexOf(".");
    if (dot <= 0) {
      target.push(
        makeIssue(
          "VPC_EVIDENCE_ANCHOR_MALFORMED",
          anchorPath +
            ": anchor must use activity_id.path, section_id.path, material_id.body.path, or page_synthesis.field form",
          { path: anchorPath, index: rowIndex, affordance_id: affordanceId }
        )
      );
      return;
    }
    var rootId = trimmed.slice(0, dot);
    var remainder = trimmed.slice(dot + 1);
    if (!isNonEmptyString(remainder)) {
      target.push(
        makeIssue(
          "VPC_EVIDENCE_ANCHOR_MALFORMED",
          anchorPath + ": evidence anchor missing path segment after root id",
          { path: anchorPath, index: rowIndex, affordance_id: affordanceId }
        )
      );
      return;
    }
    if (normalizeKey(rootId) === "materials") {
      target.push(
        makeIssue(
          "VPC_EVIDENCE_ANCHOR_MALFORMED",
          anchorPath +
            ": materials.* path fragments must be prefixed with activity_id or section_id (e.g. A1.materials.scenarios or S5.materials.feedback_loop)",
          { path: anchorPath, index: rowIndex, affordance_id: affordanceId }
        )
      );
      return;
    }

    var rootKey = normalizeKey(rootId);
    var inActivitySet = !!(activityIdSet && activityIdSet[rootKey]);
    var inSectionSet = !!(sectionIdSet && sectionIdSet[rootKey]);
    var inMaterialSet = !!(materialIdSet && materialIdSet[rootKey]);
    var rowScope = resolvedScope(record);
    var rowSectionId = record && isNonEmptyString(record.section_id)
      ? normalizeKey(record.section_id)
      : "";

    // Capture shape (null sets): accept dotted form; prefer section semantics when row is section-scoped.
    if (activityIdSet == null && sectionIdSet == null && materialIdSet == null) {
      if (rowScope === "section" && rowSectionId && rootKey !== rowSectionId) {
        // Allow multi-section grounding (e.g. S1…S5) when each token is a dotted section path.
        // Existence is checked after assembly when sectionIdSet is available.
      }
      return;
    }

    if (inActivitySet) return;
    if (inSectionSet) return;
    if (inMaterialSet) return;

    // Prefer section-unknown messaging when the row is section-scoped or page has exposition sections.
    if (
      rowScope === "section" ||
      (sectionIdSet && Object.keys(sectionIdSet).length > 0 && !(activityIdSet && Object.keys(activityIdSet).length))
    ) {
      if (materialIdSet && Object.keys(materialIdSet).length > 0) {
        target.push(
          makeIssue(
            "VPC_EVIDENCE_ANCHOR_UNKNOWN_MATERIAL",
            anchorPath +
              ": unknown material_id or section_id '" +
              rootId +
              "' in evidence anchor",
            {
              path: anchorPath,
              index: rowIndex,
              affordance_id: affordanceId,
              root_id: rootId
            }
          )
        );
        return;
      }
      if (sectionIdSet && Object.keys(sectionIdSet).length > 0) {
        target.push(
          makeIssue(
            "VPC_EVIDENCE_ANCHOR_UNKNOWN_SECTION",
            anchorPath + ": unknown section_id '" + rootId + "' in evidence anchor",
            {
              path: anchorPath,
              index: rowIndex,
              affordance_id: affordanceId,
              section_id: rootId
            }
          )
        );
        return;
      }
      return;
    }

    if (activityIdSet) {
      target.push(
        makeIssue(
          "VPC_EVIDENCE_ANCHOR_UNKNOWN_ACTIVITY",
          anchorPath + ": unknown activity_id '" + rootId + "' in evidence anchor",
          {
            path: anchorPath,
            index: rowIndex,
            affordance_id: affordanceId,
            activity_id: rootId
          }
        )
      );
    }
  }

  function validateAffordanceCrossReferences(records, activityIdSet, target, sectionIdSet, materialIdSet) {
    var seenIds = {};
    (records || []).forEach(function (record, index) {
      if (!record || typeof record !== "object") return;
      var prefix = "visual_affordances[" + index + "]";
      var idKey = normalizeKey(record.affordance_id);
      if (idKey) {
        if (seenIds[idKey]) {
          target.push(
            makeIssue(
              "VPC_AFFORDANCE_DUPLICATE_ID",
              prefix + ": duplicate affordance_id " + record.affordance_id,
              { path: prefix, index: index, affordance_id: record.affordance_id }
            )
          );
        } else {
          seenIds[idKey] = true;
        }
      }
      var scope = resolvedScope(record);
      if (scope === "activity") {
        if (!isNonEmptyString(record.activity_id)) {
          target.push(
            makeIssue(
              "VPC_ACTIVITY_SCOPE_MISSING_ACTIVITY_ID",
              prefix + ": activity_id is required when scope is activity",
              { path: prefix, index: index, affordance_id: record.affordance_id }
            )
          );
        } else if (!activityIdSet[normalizeKey(record.activity_id)]) {
          target.push(
            makeIssue(
              "VPC_ACTIVITY_SCOPE_UNKNOWN_ACTIVITY_ID",
              prefix + ": unknown activity_id " + record.activity_id,
              {
                path: prefix,
                index: index,
                affordance_id: record.affordance_id,
                activity_id: record.activity_id
              }
            )
          );
        }
      } else if (scope === "page" && isNonEmptyString(record.activity_id)) {
        target.push(
          makeIssue(
            "VPC_PAGE_SCOPE_ACTIVITY_ID_FORBIDDEN",
            prefix + ": activity_id must not be set when scope is page",
            {
              path: prefix,
              index: index,
              affordance_id: record.affordance_id,
              activity_id: record.activity_id
            }
          )
        );
      } else if (scope === "section") {
        if (!isNonEmptyString(record.section_id)) {
          target.push(
            makeIssue(
              "VPC_SECTION_SCOPE_MISSING_SECTION_ID",
              prefix + ": section_id is required when scope is section",
              { path: prefix, index: index, affordance_id: record.affordance_id }
            )
          );
        } else if (
          sectionIdSet &&
          Object.keys(sectionIdSet).length > 0 &&
          !sectionIdSet[normalizeKey(record.section_id)]
        ) {
          target.push(
            makeIssue(
              "VPC_SECTION_SCOPE_UNKNOWN_SECTION_ID",
              prefix + ": unknown section_id " + record.section_id,
              {
                path: prefix,
                index: index,
                affordance_id: record.affordance_id,
                section_id: record.section_id
              }
            )
          );
        }
        if (isNonEmptyString(record.activity_id)) {
          target.push(
            makeIssue(
              "VPC_SECTION_SCOPE_ACTIVITY_ID_FORBIDDEN",
              prefix + ": activity_id must not be set when scope is section",
              {
                path: prefix,
                index: index,
                affordance_id: record.affordance_id,
                activity_id: record.activity_id
              }
            )
          );
        }
      }
      var decision = resolvedDecision(record);
      if (decision === "generate") {
        validateGeneratePlanningFields(
          record,
          index,
          activityIdSet,
          target,
          sectionIdSet,
          materialIdSet
        );
      } else {
        validateOptionalEvidenceAnchors(
          record,
          index,
          activityIdSet,
          target,
          sectionIdSet,
          materialIdSet
        );
      }
    });
  }

  function validateReviewCrossReferences(reviews, activityIdSet, target) {
    if (!Array.isArray(reviews)) return;
    reviews.forEach(function (row, index) {
      if (!row || typeof row !== "object") return;
      if (!isNonEmptyString(row.activity_id)) return;
      var prefix = "activities_visual_review[" + index + "]";
      if (!activityIdSet[normalizeKey(row.activity_id)]) {
        target.push(
          makeIssue(
            "VPC_REVIEW_UNKNOWN_ACTIVITY_ID",
            prefix + ": unknown activity_id " + row.activity_id,
            { path: prefix, index: index, activity_id: row.activity_id }
          )
        );
      }
    });
  }

  function validateSchemaVersion(page, presence, target, warnings) {
    if (!authoritativePlanningPresent(presence)) {
      return { version: null, supported: false, absent: true };
    }
    if (!presence.hasVersion) {
      target.push(
        makeIssue(
          "VPC_SCHEMA_VERSION_MISSING",
          "visual_affordance_schema_version is required when visual planning fields are present",
          { path: "visual_affordance_schema_version" }
        )
      );
      return { version: null, supported: false, absent: true };
    }
    var raw = page.visual_affordance_schema_version;
    if (raw == null || (typeof raw === "string" && !String(raw).trim())) {
      target.push(
        makeIssue(
          "VPC_SCHEMA_VERSION_MALFORMED",
          "visual_affordance_schema_version must be a non-empty string",
          { path: "visual_affordance_schema_version" }
        )
      );
      return { version: null, supported: false, absent: false };
    }
    if (typeof raw !== "string" && typeof raw !== "number") {
      target.push(
        makeIssue(
          "VPC_SCHEMA_VERSION_MALFORMED",
          "visual_affordance_schema_version must be a string value",
          { path: "visual_affordance_schema_version" }
        )
      );
      return { version: String(raw), supported: false, absent: false };
    }
    var version = String(raw).trim();
    if (version !== SUPPORTED_SCHEMA_VERSION) {
      target.push(
        makeIssue(
          "VPC_SCHEMA_VERSION_UNSUPPORTED",
          "visual_affordance_schema_version '" +
            version +
            "' is not supported (supported: " +
            SUPPORTED_SCHEMA_VERSION +
            ")",
          { path: "visual_affordance_schema_version" }
        )
      );
      return { version: version, supported: false, absent: false };
    }
    if (presence.hasVersion && !presence.hasReview && !presence.hasAffordances) {
      warnings.push(
        makeIssue(
          "VPC_PLANNING_PARTIAL_ENVELOPE",
          "visual_affordance_schema_version is present without activities_visual_review or visual_affordances",
          { path: "visual_affordance_schema_version" }
        )
      );
    }
    return { version: version, supported: true, absent: false };
  }

  function validateTopLevelArrays(page, presence, target) {
    if (presence.hasReview && !Array.isArray(page.activities_visual_review)) {
      target.push(
        makeIssue(
          "VPC_ACTIVITIES_VISUAL_REVIEW_NOT_ARRAY",
          "activities_visual_review must be an array when present",
          { path: "activities_visual_review" }
        )
      );
    }
    if (presence.hasAffordances && !Array.isArray(page.visual_affordances)) {
      target.push(
        makeIssue(
          "VPC_VISUAL_AFFORDANCES_NOT_ARRAY",
          "visual_affordances must be an array when present",
          { path: "visual_affordances" }
        )
      );
    }
  }

  function buildSummary(page, presence) {
    var reviews = presence.hasReview && Array.isArray(page.activities_visual_review)
      ? page.activities_visual_review
      : [];
    var affordances =
      presence.hasAffordances && Array.isArray(page.visual_affordances) ? page.visual_affordances : [];
    var summary = {
      activity_reviews: reviews.length,
      affordances: affordances.length,
      generate: 0,
      defer: 0,
      skip: 0,
      page_scoped: 0,
      activity_scoped: 0,
      section_scoped: 0
    };
    affordances.forEach(function (row) {
      if (!row || typeof row !== "object") return;
      var scope = resolvedScope(row);
      if (scope === "page") summary.page_scoped += 1;
      if (scope === "activity") summary.activity_scoped += 1;
      if (scope === "section") summary.section_scoped += 1;
      var decision = resolvedDecision(row);
      if (decision === "generate") summary.generate += 1;
      else if (decision === "defer") summary.defer += 1;
      else if (decision === "reject") summary.skip += 1;
    });
    return summary;
  }

  function deepCloneJson(value) {
    return value == null ? value : JSON.parse(JSON.stringify(value));
  }

  function collectNestedFieldPaths(value, prefix, out, depth) {
    if (!out || depth > 6) return;
    if (value == null || typeof value !== "object") return;
    if (Array.isArray(value)) return;
    Object.keys(value).forEach(function (key) {
      if (!key) return;
      var path = prefix ? prefix + "." + key : key;
      out[normalizeKey(path)] = path;
      var child = value[key];
      if (child && typeof child === "object" && !Array.isArray(child)) {
        collectNestedFieldPaths(child, path, out, depth + 1);
      }
    });
  }

  function registerMaterialTokens(target, mat) {
    if (!target || !mat || typeof mat !== "object") return;
    ["material_key", "material_type", "type", "material_id", "kind", "title"].forEach(function (k) {
      var token = String(mat[k] || "").trim();
      if (!token) return;
      target[normalizeKey(token)] = mat;
      var slug = token.match(/_([a-z0-9]+(?:_[a-z0-9]+)*)$/i);
      if (slug) target[normalizeKey(slug[1])] = mat;
    });
    var typeToken = normalizeKey(mat.material_type || mat.type || mat.kind || "");
    if (typeToken === "scenario") target.scenarios = mat;
    if (typeToken === "scenarios") target.scenario = mat;
  }

  function buildArtefactPathIndex(page) {
    var activityPaths = {};
    var pageSynthesisFields = {};
    var materialPaths = {};
    var sectionPaths = {};
    var hasActivityCorpus = false;
    var hasMaterialCorpus = false;
    var hasSectionCorpus = false;

    function ensureActivity(activityId) {
      var key = normalizeKey(activityId);
      if (!key) return null;
      if (!activityPaths[key]) {
        activityPaths[key] = {
          activity_id: String(activityId).trim(),
          fields: {},
          materials: {}
        };
      }
      return activityPaths[key];
    }

    function ingestMaterial(mat) {
      if (!mat || typeof mat !== "object") return;
      hasMaterialCorpus = true;
      registerMaterialTokens(materialPaths, mat);
    }

    function ingestActivity(row) {
      if (!row || typeof row !== "object") return;
      var activityId = String(row.activity_id || "").trim();
      if (!activityId) return;
      hasActivityCorpus = true;
      var bucket = ensureActivity(activityId);
      Object.keys(row).forEach(function (field) {
        if (field === "materials" || field === "activity_id") return;
        if (row[field] == null) return;
        if (typeof row[field] === "string" && !String(row[field]).trim()) return;
        bucket.fields[normalizeKey(field)] = field;
      });
      collectNestedFieldPaths(row, "", bucket.fields, 0);
      delete bucket.fields.materials;
      delete bucket.fields.activity_id;
      var materials = row.materials;
      if (Array.isArray(materials)) {
        materials.forEach(function (mat) {
          if (!mat || typeof mat !== "object") return;
          registerMaterialTokens(bucket.materials, mat);
          ingestMaterial(mat);
        });
      } else if (materials && typeof materials === "object") {
        Object.keys(materials).forEach(function (key) {
          if (!key) return;
          bucket.materials[normalizeKey(key)] = key;
          var val = materials[key];
          if (val && typeof val === "object" && !Array.isArray(val)) {
            ingestMaterial(Object.assign({ material_key: key }, val));
          }
        });
      }
    }

    if (page && Array.isArray(page.activities)) {
      page.activities.forEach(ingestActivity);
    }
    if (page && Array.isArray(page.materials)) {
      page.materials.forEach(ingestMaterial);
    }
    if (page && Array.isArray(page.sections)) {
      page.sections.forEach(function (section) {
        if (!section || typeof section !== "object") return;
        var sid = String(section.section_id || "").trim();
        if (sid) {
          hasSectionCorpus = true;
          if (!sectionPaths[normalizeKey(sid)]) {
            sectionPaths[normalizeKey(sid)] = { fields: {}, materials: {} };
          }
          collectNestedFieldPaths(section, "", sectionPaths[normalizeKey(sid)].fields, 0);
          if (Array.isArray(section.materials)) {
            section.materials.forEach(function (mat) {
              registerMaterialTokens(sectionPaths[normalizeKey(sid)].materials, mat);
              ingestMaterial(mat);
            });
          }
        }
        if (sid === "learning_activities" && Array.isArray(section.content)) {
          section.content.forEach(ingestActivity);
        }
        if (Array.isArray(section.content)) {
          section.content.forEach(function (entry) {
            if (!entry || typeof entry !== "object") return;
            if (entry.material_id || entry.body != null || entry.kind || entry.material_type) {
              ingestMaterial(entry);
            }
          });
        }
      });
    }

    if (page && page.page_synthesis && typeof page.page_synthesis === "object") {
      Object.keys(page.page_synthesis).forEach(function (field) {
        if (page.page_synthesis[field] != null) {
          pageSynthesisFields[normalizeKey(field)] = field;
        }
      });
    }

    return {
      activityPaths: activityPaths,
      pageSynthesisFields: pageSynthesisFields,
      materialPaths: materialPaths,
      sectionPaths: sectionPaths,
      hasActivityCorpus: hasActivityCorpus,
      hasMaterialCorpus: hasMaterialCorpus,
      hasSectionCorpus: hasSectionCorpus,
      hasPageSynthesisCorpus: Object.keys(pageSynthesisFields).length > 0
    };
  }

  function isCanonicalEvidenceAnchorSyntax(anchor) {
    if (!isNonEmptyString(anchor)) return false;
    var trimmed = String(anchor).trim();
    if (trimmed.indexOf("page_synthesis.") === 0) {
      var field = trimmed.slice("page_synthesis.".length);
      return !!PAGE_SYNTHESIS_FIELD_SET[field];
    }
    var dot = trimmed.indexOf(".");
    if (dot <= 0) return false;
    var rootId = trimmed.slice(0, dot);
    var remainder = trimmed.slice(dot + 1);
    if (!isNonEmptyString(rootId) || !isNonEmptyString(remainder)) return false;
    if (/\s/.test(trimmed)) return false;
    // Path fragments like materials.scenarios are not canonical without an activity/section root.
    if (normalizeKey(rootId) === "materials") return false;
    return true;
  }

  function looksLikeActivityIdToken(token, rowActivityId) {
    var t = String(token || "").trim();
    if (!t) return false;
    if (rowActivityId && normalizeKey(t) === normalizeKey(rowActivityId)) return true;
    return /^A\d+[A-Za-z0-9_-]*$/i.test(t);
  }

  function looksLikeArtefactPathFragment(path) {
    var p = String(path || "").trim();
    if (!p || /\s/.test(p)) return false;
    if (/^materials\.[A-Za-z0-9_-]+$/i.test(p)) return true;
    if (/^(learner_task|instructions|title|rationale)$/i.test(p)) return true;
    return /^[a-z][a-z0-9_]*$/i.test(p);
  }

  function extractEvidenceAnchorRawString(raw, rowActivityId) {
    if (typeof raw === "string") return raw.trim();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return "";
    if (isNonEmptyString(raw.anchor)) return String(raw.anchor).trim();
    if (isNonEmptyString(raw.ref)) return String(raw.ref).trim();
    if (isNonEmptyString(raw.path)) {
      var pathOnly = String(raw.path).trim();
      if (pathOnly.indexOf("page_synthesis.") === 0) return pathOnly;
      var activityId = isNonEmptyString(raw.activity_id)
        ? String(raw.activity_id).trim()
        : String(rowActivityId || "").trim();
      if (looksLikeActivityIdToken(pathOnly.slice(0, Math.max(0, pathOnly.indexOf("."))), null) && pathOnly.indexOf(".") > 0) {
        return pathOnly;
      }
      if (activityId && pathOnly) {
        if (pathOnly.indexOf(".") === -1 || /^materials\./i.test(pathOnly)) {
          return activityId + "." + pathOnly.replace(/^\.+/, "");
        }
      }
      return pathOnly;
    }
    if (isNonEmptyString(raw.field)) {
      var field = String(raw.field).trim();
      var aid = isNonEmptyString(raw.activity_id)
        ? String(raw.activity_id).trim()
        : String(rowActivityId || "").trim();
      if (aid) return aid + "." + field;
      return field;
    }
    return "";
  }

  function coerceNearMissEvidenceAnchor(raw, rowActivityId) {
    var text = extractEvidenceAnchorRawString(raw, rowActivityId);
    if (!text) return "";

    if (isCanonicalEvidenceAnchorSyntax(text)) return text;

    var pageSynthLoose = text.match(/^page_synthesis[\s:./_-]+([A-Za-z0-9_]+)$/i);
    if (pageSynthLoose) {
      var synthField = String(pageSynthLoose[1] || "").trim().toLowerCase();
      if (PAGE_SYNTHESIS_FIELD_SET[synthField]) return "page_synthesis." + synthField;
    }

    var activityLoose = text.match(/^([A-Za-z][A-Za-z0-9_-]*)[\s:]+(.+)$/);
    if (activityLoose) {
      var aid = String(activityLoose[1] || "").trim();
      var rest = String(activityLoose[2] || "")
        .trim()
        .replace(/^materials[\s:]+/i, "materials.")
        .replace(/\s+/g, ".");
      if (looksLikeActivityIdToken(aid, rowActivityId) && looksLikeArtefactPathFragment(rest)) {
        var candidate = aid + "." + rest.replace(/^\.+/, "");
        if (isCanonicalEvidenceAnchorSyntax(candidate)) return candidate;
      }
    }

    var activityId = String(rowActivityId || "").trim();
    if (
      activityId &&
      text.indexOf(".") === -1 &&
      !/\s/.test(text) &&
      text !== "page_synthesis" &&
      !looksLikeActivityIdToken(text, activityId) &&
      looksLikeArtefactPathFragment(text)
    ) {
      var prefixedField = activityId + "." + text;
      if (isCanonicalEvidenceAnchorSyntax(prefixedField)) return prefixedField;
    }
    if (activityId && /^materials[\s./:]/i.test(text)) {
      var matPath = text.replace(/^materials[\s:./]+/i, "materials.").replace(/\s+/g, ".");
      if (looksLikeArtefactPathFragment(matPath)) {
        var prefixedMat = activityId + "." + matPath;
        if (isCanonicalEvidenceAnchorSyntax(prefixedMat)) return prefixedMat;
      }
    }

    return text;
  }

  function materialHasNestedPath(mat, nestedPath) {
    if (!mat || typeof mat !== "object") return false;
    var remainder = String(nestedPath || "").trim();
    if (!remainder) return true;
    var parts = remainder.split(".").filter(Boolean);
    var cur = mat;
    for (var i = 0; i < parts.length; i += 1) {
      if (cur == null || typeof cur !== "object") return false;
      if (!Object.prototype.hasOwnProperty.call(cur, parts[i])) {
        // Common XM shape: properties live under body.*
        if (i === 0 && cur.body && typeof cur.body === "object" && !Array.isArray(cur.body)) {
          cur = cur.body;
          if (!Object.prototype.hasOwnProperty.call(cur, parts[i])) return false;
        } else {
          return false;
        }
      }
      cur = cur[parts[i]];
    }
    return true;
  }

  function evidenceAnchorResolvesOnPage(anchor, artefactIndex) {
    if (!isCanonicalEvidenceAnchorSyntax(anchor)) return false;
    var trimmed = String(anchor).trim();
    if (trimmed.indexOf("page_synthesis.") === 0) {
      var field = trimmed.slice("page_synthesis.".length);
      if (!artefactIndex.hasPageSynthesisCorpus) return true;
      return !!artefactIndex.pageSynthesisFields[normalizeKey(field)];
    }
    var dot = trimmed.indexOf(".");
    var rootId = trimmed.slice(0, dot);
    var remainder = trimmed.slice(dot + 1);
    var activityBucket = artefactIndex.activityPaths[normalizeKey(rootId)];
    if (activityBucket) {
      if (remainder.indexOf("materials.") === 0) {
        var materialPath = remainder.slice("materials.".length);
        var materialKey = materialPath;
        var nestedAfterMaterial = "";
        var matDot = materialPath.indexOf(".");
        if (matDot > 0) {
          materialKey = materialPath.slice(0, matDot);
          nestedAfterMaterial = materialPath.slice(matDot + 1);
        }
        var matRef = activityBucket.materials[normalizeKey(materialKey)];
        if (!matRef) return false;
        if (!nestedAfterMaterial) return true;
        return typeof matRef === "object"
          ? materialHasNestedPath(matRef, nestedAfterMaterial)
          : true;
      }
      return !!activityBucket.fields[normalizeKey(remainder)];
    }

    var sectionBucket = artefactIndex.sectionPaths && artefactIndex.sectionPaths[normalizeKey(rootId)];
    if (sectionBucket) {
      if (remainder.indexOf("materials.") === 0) {
        var secMatPath = remainder.slice("materials.".length);
        var secMatKey = secMatPath;
        var secNested = "";
        var secDot = secMatPath.indexOf(".");
        if (secDot > 0) {
          secMatKey = secMatPath.slice(0, secDot);
          secNested = secMatPath.slice(secDot + 1);
        }
        var secMat = sectionBucket.materials[normalizeKey(secMatKey)];
        if (!secMat) return false;
        if (!secNested) return true;
        return typeof secMat === "object" ? materialHasNestedPath(secMat, secNested) : true;
      }
      return !!sectionBucket.fields[normalizeKey(remainder)];
    }

    var pageMat =
      artefactIndex.materialPaths && artefactIndex.materialPaths[normalizeKey(rootId)];
    if (pageMat) {
      return materialHasNestedPath(pageMat, remainder);
    }

    // Soft pages without a corpus still allow canonical syntax through (planner is authoritative).
    if (
      !artefactIndex.hasActivityCorpus &&
      !artefactIndex.hasMaterialCorpus &&
      !artefactIndex.hasSectionCorpus
    ) {
      return true;
    }
    return false;
  }

  function parseSourceBasisAnchorCandidates(sourceBasis, rowActivityId) {
    var text = String(sourceBasis || "").trim();
    if (!text) return [];
    var out = [];
    String(text)
      .split(/[;|,]+/)
      .forEach(function (part) {
        var coerced = coerceNearMissEvidenceAnchor(part, rowActivityId);
        if (coerced && out.indexOf(coerced) === -1) out.push(coerced);
      });
    return out;
  }

  /**
   * Deterministically canonicalize visual_affordances[].evidence_anchors against
   * assembled-page artefact paths. Does not invent free-text labels into paths.
   * Returns a cloned page; input is never mutated.
   */
  function normalizeVisualPlanningEvidenceAnchors(page) {
    if (page == null || typeof page !== "object" || Array.isArray(page)) {
      throw new TypeError("normalizeVisualPlanningEvidenceAnchors(page) requires a plain object");
    }
    var next = deepCloneJson(page);
    var changes = [];
    var errors = [];
    var warnings = [];
    if (!Array.isArray(next.visual_affordances)) {
      return { page: next, changes: changes, errors: errors, warnings: warnings };
    }

    var artefactIndex = buildArtefactPathIndex(next);

    next.visual_affordances.forEach(function (row, index) {
      if (!row || typeof row !== "object") return;
      var prefix = "visual_affordances[" + index + "]";
      var affordanceId = row.affordance_id;
      var rowActivityId = String(row.activity_id || "").trim();
      var originalAnchors = Array.isArray(row.evidence_anchors) ? row.evidence_anchors.slice() : null;
      if (originalAnchors == null) return;

      var recovered = [];
      var unrecovered = [];
      originalAnchors.forEach(function (raw, anchorIndex) {
        var originalText = extractEvidenceAnchorRawString(raw, rowActivityId);
        var coerced = coerceNearMissEvidenceAnchor(raw, rowActivityId);
        var wasAlreadyCanonical = isCanonicalEvidenceAnchorSyntax(originalText);
        if (wasAlreadyCanonical) {
          // Canonical syntax is preserved for the planner to resolve (including nested
          // material property paths). Near-miss recovery still requires on-page resolve.
          if (recovered.indexOf(originalText) === -1) recovered.push(originalText);
          return;
        }
        if (
          coerced &&
          isCanonicalEvidenceAnchorSyntax(coerced) &&
          evidenceAnchorResolvesOnPage(coerced, artefactIndex)
        ) {
          if (recovered.indexOf(coerced) === -1) recovered.push(coerced);
          changes.push({
            path: prefix + ".evidence_anchors[" + anchorIndex + "]",
            affordance_id: affordanceId,
            from: raw,
            to: coerced,
            reason: "canonicalized_near_miss"
          });
          return;
        }
        unrecovered.push({ index: anchorIndex, raw: raw, coerced: coerced || null });
      });

      if (!recovered.length) {
        var fromSourceBasis = parseSourceBasisAnchorCandidates(row.source_basis, rowActivityId).filter(
          function (candidate) {
            return (
              isCanonicalEvidenceAnchorSyntax(candidate) &&
              evidenceAnchorResolvesOnPage(candidate, artefactIndex)
            );
          }
        );
        if (fromSourceBasis.length) {
          recovered = fromSourceBasis;
          changes.push({
            path: prefix + ".evidence_anchors",
            affordance_id: affordanceId,
            from: originalAnchors,
            to: recovered,
            reason: "recovered_from_source_basis"
          });
          unrecovered = [];
        }
      }

      if (recovered.length) {
        row.evidence_anchors = recovered;
        unrecovered.forEach(function (miss) {
          warnings.push(
            makeIssue(
              "VPC_EVIDENCE_ANCHOR_DROPPED_UNRESOLVED",
              prefix +
                ".evidence_anchors[" +
                miss.index +
                "]: dropped unresolved/malformed anchor (not a resolvable activity_id.path or page_synthesis.field)",
              {
                path: prefix + ".evidence_anchors[" + miss.index + "]",
                index: index,
                affordance_id: affordanceId,
                raw: miss.raw
              }
            )
          );
        });
        return;
      }

      unrecovered.forEach(function (miss) {
        var coerced = miss.coerced;
        if (!coerced || !isNonEmptyString(coerced)) {
          errors.push(
            makeIssue(
              "VPC_EVIDENCE_ANCHOR_EMPTY",
              prefix + ".evidence_anchors[" + miss.index + "]: anchor must be a non-empty string",
              {
                path: prefix + ".evidence_anchors[" + miss.index + "]",
                index: index,
                affordance_id: affordanceId
              }
            )
          );
          return;
        }
        errors.push(
          makeIssue(
            "VPC_EVIDENCE_ANCHOR_MALFORMED",
            prefix +
              ".evidence_anchors[" +
              miss.index +
              "]: anchor must use activity_id.path or page_synthesis.field form",
            {
              path: prefix + ".evidence_anchors[" + miss.index + "]",
              index: index,
              affordance_id: affordanceId,
              raw: miss.raw
            }
          )
        );
      });
    });

    return { page: next, changes: changes, errors: errors, warnings: warnings };
  }

  function buildAffordanceRationaleIndex(page) {
    var byActivity = {};
    if (!page || !Array.isArray(page.visual_affordances)) return byActivity;
    page.visual_affordances.forEach(function (row) {
      if (!row || typeof row !== "object") return;
      var aid = normalizeKey(row.activity_id);
      if (!aid) return;
      if (!byActivity[aid]) byActivity[aid] = [];
      byActivity[aid].push(row);
    });
    return byActivity;
  }

  function extractRecoverableReviewRationale(row, affordanceIndex) {
    if (!row || typeof row !== "object") return "";
    var gate = row.activity_visual_value;
    if (gate && typeof gate === "object" && !Array.isArray(gate)) {
      if (isNonEmptyString(gate.rationale)) return String(gate.rationale).trim();
      var gateAliases = [
        "reason",
        "recommendation",
        "notes",
        "justification",
        "explanation",
        "value_rationale",
        "pedagogical_rationale"
      ];
      for (var i = 0; i < gateAliases.length; i += 1) {
        if (isNonEmptyString(gate[gateAliases[i]])) return String(gate[gateAliases[i]]).trim();
      }
    }
    var rowAliases = ["rationale", "reason", "recommendation", "notes", "justification"];
    for (var j = 0; j < rowAliases.length; j += 1) {
      if (isNonEmptyString(row[rowAliases[j]])) return String(row[rowAliases[j]]).trim();
    }
    var aid = normalizeKey(row.activity_id);
    var matches = aid && affordanceIndex ? affordanceIndex[aid] : null;
    if (Array.isArray(matches)) {
      for (var k = 0; k < matches.length; k += 1) {
        var aff = matches[k];
        if (aff && isNonEmptyString(aff.rationale)) return String(aff.rationale).trim();
        if (
          aff &&
          aff.activity_visual_value &&
          typeof aff.activity_visual_value === "object" &&
          isNonEmptyString(aff.activity_visual_value.rationale)
        ) {
          return String(aff.activity_visual_value.rationale).trim();
        }
      }
    }
    return "";
  }

  /**
   * Recover activities_visual_review[].activity_visual_value.rationale from
   * alternate keys or matching visual_affordances[].rationale. Does not invent text.
   */
  function normalizeActivitiesVisualReview(page) {
    if (page == null || typeof page !== "object" || Array.isArray(page)) {
      throw new TypeError("normalizeActivitiesVisualReview(page) requires a plain object");
    }
    var next = deepCloneJson(page);
    var changes = [];
    var errors = [];
    var warnings = [];
    if (!Array.isArray(next.activities_visual_review)) {
      return { page: next, changes: changes, errors: errors, warnings: warnings };
    }
    var affordanceIndex = buildAffordanceRationaleIndex(next);
    next.activities_visual_review.forEach(function (row, index) {
      if (!row || typeof row !== "object") return;
      var prefix = "activities_visual_review[" + index + "]";
      if (!row.activity_visual_value || typeof row.activity_visual_value !== "object") {
        row.activity_visual_value = {};
        changes.push({
          path: prefix + ".activity_visual_value",
          from: null,
          to: {},
          reason: "created_missing_activity_visual_value_object"
        });
      }
      var gate = row.activity_visual_value;
      if (isNonEmptyString(gate.rationale)) return;
      var recovered = extractRecoverableReviewRationale(row, affordanceIndex);
      if (recovered) {
        var from = gate.rationale;
        gate.rationale = recovered;
        changes.push({
          path: prefix + ".activity_visual_value.rationale",
          activity_id: row.activity_id,
          from: from == null ? null : from,
          to: recovered,
          reason: "recovered_review_rationale"
        });
        return;
      }
      errors.push(
        makeIssue(
          "VPC_ACTIVITY_REVIEW_INVALID",
          prefix + ": activity_visual_value.rationale is required",
          {
            path: prefix + ".activity_visual_value.rationale",
            index: index,
            activity_id: row.activity_id
          }
        )
      );
    });
    return { page: next, changes: changes, errors: errors, warnings: warnings };
  }

  /**
   * Combined Design Page authored-field normalization before VPC validation.
   * Non-mutating of input. Runs evidence-anchor + activities_visual_review recovery.
   */
  function normalizeVisualPlanningAuthoredFields(page) {
    var evidence = normalizeVisualPlanningEvidenceAnchors(page);
    var reviews = normalizeActivitiesVisualReview(evidence.page);
    return {
      page: reviews.page,
      changes: (evidence.changes || []).concat(reviews.changes || []),
      errors: (evidence.errors || []).concat(reviews.errors || []),
      warnings: (evidence.warnings || []).concat(reviews.warnings || [])
    };
  }

  function validateVisualPlanningContract(page) {
    if (page == null || typeof page !== "object" || Array.isArray(page)) {
      throw new TypeError("validateVisualPlanningContract(page) requires a plain object");
    }

    var errors = [];
    var warnings = [];
    var presence = detectFieldPresence(page);
    var planningPresent = authoritativePlanningPresent(presence);

    if (!planningPresent) {
      return {
        valid: true,
        schema_version: null,
        authoritative_planning_present: false,
        errors: [],
        warnings: [],
        summary: {
          activity_reviews: 0,
          affordances: 0,
          generate: 0,
          defer: 0,
          skip: 0,
          page_scoped: 0,
          activity_scoped: 0
        }
      };
    }

    validateTopLevelArrays(page, presence, errors);
    var versionInfo = validateSchemaVersion(page, presence, errors, warnings);

    var activityIdSet = collectPageActivityIds(page);
    var sectionIdSet = collectPageSectionIds(page);
    var materialIdSet = collectPageMaterialIds(page);
    var reviews =
      presence.hasReview && Array.isArray(page.activities_visual_review)
        ? page.activities_visual_review
        : null;
    var affordances =
      presence.hasAffordances && Array.isArray(page.visual_affordances) ? page.visual_affordances : null;

    if (reviews) {
      var reviewResult = sprint38Mod.validateActivitiesVisualReview(reviews);
      if (!reviewResult.valid) {
        pushSprint38Messages(errors, reviewResult.errors, {
          code: "VPC_ACTIVITY_REVIEW_INVALID"
        });
      }
      validateReviewCrossReferences(reviews, activityIdSet, errors);
    }

    if (affordances) {
      affordances.forEach(function (record, index) {
        if (!record || typeof record !== "object") {
          errors.push(
            makeIssue("VPC_AFFORDANCE_ROW_NOT_OBJECT", "visual_affordances[" + index + "]: must be an object", {
              path: "visual_affordances[" + index + "]",
              index: index
            })
          );
          return;
        }
        mapSprint38AffordanceErrors(record, index, errors);
      });
      validateAffordanceCrossReferences(
        affordances,
        activityIdSet,
        errors,
        sectionIdSet,
        materialIdSet
      );
    }

    errors = sortIssues(errors);
    warnings = sortIssues(warnings);

    return {
      valid: errors.length === 0,
      schema_version: versionInfo.supported ? versionInfo.version : versionInfo.version || null,
      authoritative_planning_present: true,
      errors: errors,
      warnings: warnings,
      summary: buildSummary(page, presence)
    };
  }

  /**
   * Design Page capture shape gate (Sprint 76 T-029).
   * Reuses Sprint 38 envelope + Sprint 70 generate planning SHAPE.
   * Does not check assembled-page activity existence (Design Page partials omit activities[]).
   */
  function validateVisualPlanningCaptureShape(page) {
    if (page == null || typeof page !== "object" || Array.isArray(page)) {
      throw new TypeError("validateVisualPlanningCaptureShape(page) requires a plain object");
    }
    var errors = [];
    var warnings = [];
    var presence = detectFieldPresence(page);
    if (!authoritativePlanningPresent(presence)) {
      return { valid: true, errors: [], warnings: [] };
    }
    validateTopLevelArrays(page, presence, errors);
    validateSchemaVersion(page, presence, errors, warnings);
    var affordances =
      presence.hasAffordances && Array.isArray(page.visual_affordances) ? page.visual_affordances : null;
    if (affordances) {
      var seenIds = {};
      affordances.forEach(function (record, index) {
        if (!record || typeof record !== "object") {
          errors.push(
            makeIssue("VPC_AFFORDANCE_ROW_NOT_OBJECT", "visual_affordances[" + index + "]: must be an object", {
              path: "visual_affordances[" + index + "]",
              index: index
            })
          );
          return;
        }
        mapSprint38AffordanceErrors(record, index, errors);
        var idKey = normalizeKey(record.affordance_id);
        if (idKey) {
          if (seenIds[idKey]) {
            errors.push(
              makeIssue(
                "VPC_AFFORDANCE_DUPLICATE_ID",
                "visual_affordances[" + index + "]: duplicate affordance_id " + record.affordance_id,
                { path: "visual_affordances[" + index + "]", index: index, affordance_id: record.affordance_id }
              )
            );
          } else {
            seenIds[idKey] = true;
          }
        }
        var decision = resolvedDecision(record);
        if (decision === "generate") {
          validateGeneratePlanningFields(record, index, null, errors, null);
        } else {
          validateOptionalEvidenceAnchors(record, index, null, errors, null);
        }
      });
    }
    return {
      valid: errors.length === 0,
      errors: sortIssues(errors),
      warnings: sortIssues(warnings)
    };
  }

  function copyVocabulary(list) {
    return Array.isArray(list) ? list.slice() : [];
  }

  return {
    SUPPORTED_SCHEMA_VERSION: SUPPORTED_SCHEMA_VERSION,
    PAGE_SYNTHESIS_ANCHOR_FIELDS: PAGE_SYNTHESIS_ANCHOR_FIELDS.slice(),
    PURPOSES: copyVocabulary(sprint38Mod.PURPOSES),
    REPRESENTATIONS: copyVocabulary(sprint38Mod.REPRESENTATIONS),
    VISUAL_SLOTS: copyVocabulary(sprint38Mod.VISUAL_SLOTS),
    SCOPES: copyVocabulary(sprint38Mod.SCOPES),
    LEARNER_STAGES: copyVocabulary(sprint38Mod.LEARNER_STAGES || ["pre_classification", "post_reasoning"]),
    DISCIPLINE_RISK_LEVELS: copyVocabulary(
      sprint38Mod.DISCIPLINE_RISK_LEVELS || ["low", "medium", "high"]
    ),
    ACTIVITY_VISUAL_VALUE_DECISIONS: copyVocabulary(sprint38Mod.ACTIVITY_VISUAL_VALUE_DECISIONS),
    detectFieldPresence: detectFieldPresence,
    authoritativePlanningPresent: authoritativePlanningPresent,
    collectPageActivityIds: collectPageActivityIds,
    collectPageSectionIds: collectPageSectionIds,
    isCanonicalEvidenceAnchorSyntax: isCanonicalEvidenceAnchorSyntax,
    normalizeVisualPlanningEvidenceAnchors: normalizeVisualPlanningEvidenceAnchors,
    normalizeActivitiesVisualReview: normalizeActivitiesVisualReview,
    normalizeVisualPlanningAuthoredFields: normalizeVisualPlanningAuthoredFields,
    validateVisualPlanningContract: validateVisualPlanningContract,
    validateVisualPlanningCaptureShape: validateVisualPlanningCaptureShape,
    /** Read-only access to underlying Sprint 38 row validator (compose/mutating path — not the Prism boundary). */
    sprint38: sprint38Mod
  };
});
