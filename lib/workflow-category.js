/**
 * My Workflows category metadata — optional organisational label, independent of
 * product family and tags. Content is reserved for PRISM-generated content workflows.
 *
 * Inter-sprint enhancement after Sprint 109 (2026-12-10). Not a formal sprint pack.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(typeof globalThis !== "undefined" ? globalThis : root);
  } else {
    root.PRISM_WORKFLOW_CATEGORY = factory(root);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  var CONTENT_CATEGORY = "Content";
  var FILTER_ALL = "all";
  var FILTER_UNCATEGORISED = "uncategorised";

  var FIRST_CLASS_CONTENT_PRODUCTS = {
    interactive: true,
    practice: true,
    expository: true,
    assessment_pack: true,
    learning_journey: true,
    situated_task: true
  };

  function text(value) {
    return String(value == null ? "" : value).trim();
  }

  function categoryKey(value) {
    return text(value).toLowerCase();
  }

  function normalizeCategoryValue(raw) {
    return text(raw);
  }

  function isCategoryUnset(workflow) {
    if (!workflow || typeof workflow !== "object") return true;
    if (!Object.prototype.hasOwnProperty.call(workflow, "category")) return true;
    return workflow.category == null;
  }

  function getWorkflowCategory(workflow) {
    return normalizeCategoryValue(workflow && workflow.category);
  }

  function resolveFirstClassFamilyApi() {
    if (root && root.PRISM_FIRST_CLASS_WORKFLOW_FAMILY) {
      return root.PRISM_FIRST_CLASS_WORKFLOW_FAMILY;
    }
    try {
      if (typeof require === "function") {
        return require("./first-class-workflow-family.js");
      }
    } catch (_e) {}
    return null;
  }

  function readProductId(workflow) {
    var family = resolveFirstClassFamilyApi();
    if (family && typeof family.readFirstClassIdentity === "function") {
      var identity = family.readFirstClassIdentity(workflow) || {};
      return text(identity.product);
    }
    return text(workflow && workflow.product);
  }

  function isFirstClassContentProduct(product) {
    return !!FIRST_CLASS_CONTENT_PRODUCTS[text(product)];
  }

  function resolveSourceWorkflowId(workflow) {
    var wf = workflow && typeof workflow === "object" ? workflow : {};
    return text(wf.sourceWorkflowId || wf.source_workflow_id);
  }

  function findWorkflowInCatalogue(catalogue, id) {
    var want = text(id);
    if (!want || !Array.isArray(catalogue)) return null;
    for (var i = 0; i < catalogue.length; i += 1) {
      var row = catalogue[i];
      if (row && text(row.id) === want) return row;
    }
    return null;
  }

  function isLearningJourneyWorkflow(workflow) {
    return readProductId(workflow) === "learning_journey";
  }

  /**
   * Reliable Content eligibility: first-class product identity, or commissioned
   * child provenance pointing at a Learning Journey parent. Never uses names.
   */
  function isPrismGeneratedContentWorkflow(workflow, catalogue) {
    if (!workflow || typeof workflow !== "object") return false;
    if (isFirstClassContentProduct(readProductId(workflow))) return true;
    var sourceId = resolveSourceWorkflowId(workflow);
    if (!sourceId) return false;
    var parent = findWorkflowInCatalogue(catalogue, sourceId);
    return !!(parent && isLearningJourneyWorkflow(parent));
  }

  function shouldBackfillContentCategory(workflow, catalogue) {
    return isCategoryUnset(workflow) && isPrismGeneratedContentWorkflow(workflow, catalogue);
  }

  /**
   * Prefer an existing category's casing when the trimmed name matches
   * case-insensitively; otherwise return the trimmed new name.
   */
  function resolveCategoryAssignment(raw, existingCategories) {
    var trimmed = normalizeCategoryValue(raw);
    if (!trimmed) return "";
    var key = categoryKey(trimmed);
    if (key === categoryKey(CONTENT_CATEGORY)) return CONTENT_CATEGORY;
    var list = Array.isArray(existingCategories) ? existingCategories : [];
    for (var i = 0; i < list.length; i += 1) {
      var existing = normalizeCategoryValue(list[i]);
      if (existing && categoryKey(existing) === key) return existing;
    }
    return trimmed;
  }

  function collectAssignedCategories(workflows) {
    var seen = Object.create(null);
    var out = [];
    var list = Array.isArray(workflows) ? workflows : [];
    list.forEach(function (wf) {
      var cat = getWorkflowCategory(wf);
      if (!cat) return;
      var key = categoryKey(cat);
      if (seen[key]) return;
      seen[key] = true;
      out.push(cat === CONTENT_CATEGORY || key === categoryKey(CONTENT_CATEGORY) ? CONTENT_CATEGORY : cat);
    });
    out.sort(function (a, b) {
      var aContent = categoryKey(a) === categoryKey(CONTENT_CATEGORY);
      var bContent = categoryKey(b) === categoryKey(CONTENT_CATEGORY);
      if (aContent && !bContent) return -1;
      if (!aContent && bContent) return 1;
      return a.localeCompare(b, undefined, { sensitivity: "base" });
    });
    return out;
  }

  function buildCategoryFilterOptions(workflows) {
    var options = [
      { value: FILTER_ALL, label: "All" },
      { value: CONTENT_CATEGORY, label: CONTENT_CATEGORY },
      { value: FILTER_UNCATEGORISED, label: "Uncategorised" }
    ];
    collectAssignedCategories(workflows).forEach(function (cat) {
      if (categoryKey(cat) === categoryKey(CONTENT_CATEGORY)) return;
      options.push({ value: cat, label: cat });
    });
    return options;
  }

  function matchesCategoryFilter(workflow, filterValue) {
    var filter = text(filterValue) || FILTER_ALL;
    var key = categoryKey(filter);
    if (!key || key === FILTER_ALL) return true;
    var assigned = getWorkflowCategory(workflow);
    if (key === FILTER_UNCATEGORISED) return !assigned;
    return categoryKey(assigned) === key;
  }

  /**
   * One-time Content backfill for unset categories on eligible workflows.
   * Cleared categories (explicit empty string) are left uncategorised.
   */
  function applyWorkflowCategoryBackfill(workflows) {
    var catalogue = Array.isArray(workflows) ? workflows : [];
    catalogue.forEach(function (wf) {
      if (!wf || typeof wf !== "object") return;
      if (shouldBackfillContentCategory(wf, catalogue)) {
        wf.category = CONTENT_CATEGORY;
      } else if (isCategoryUnset(wf)) {
        wf.category = "";
      }
    });
    var assigned = collectAssignedCategories(catalogue);
    catalogue.forEach(function (wf) {
      if (!wf || typeof wf !== "object") return;
      if (!getWorkflowCategory(wf)) return;
      wf.category = resolveCategoryAssignment(wf.category, assigned);
    });
    return catalogue;
  }

  function stampContentCategoryIfEligible(workflow, catalogue) {
    if (!workflow || typeof workflow !== "object") return workflow;
    if (isPrismGeneratedContentWorkflow(workflow, catalogue)) {
      if (isCategoryUnset(workflow) || !getWorkflowCategory(workflow)) {
        workflow.category = CONTENT_CATEGORY;
      }
    } else if (isCategoryUnset(workflow)) {
      workflow.category = "";
    } else {
      workflow.category = normalizeCategoryValue(workflow.category);
    }
    return workflow;
  }

  function normalizeWorkflowCategoryField(workflow, catalogue) {
    if (!workflow || typeof workflow !== "object") return workflow;
    if (isCategoryUnset(workflow)) {
      // Leave unset for catalogue-level backfill; single-record callers may stamp.
      return workflow;
    }
    workflow.category = resolveCategoryAssignment(
      workflow.category,
      collectAssignedCategories(Array.isArray(catalogue) ? catalogue : [workflow])
    );
    return workflow;
  }

  return {
    CONTENT_CATEGORY: CONTENT_CATEGORY,
    FILTER_ALL: FILTER_ALL,
    FILTER_UNCATEGORISED: FILTER_UNCATEGORISED,
    normalizeCategoryValue: normalizeCategoryValue,
    categoryKey: categoryKey,
    isCategoryUnset: isCategoryUnset,
    getWorkflowCategory: getWorkflowCategory,
    isFirstClassContentProduct: isFirstClassContentProduct,
    isPrismGeneratedContentWorkflow: isPrismGeneratedContentWorkflow,
    shouldBackfillContentCategory: shouldBackfillContentCategory,
    resolveCategoryAssignment: resolveCategoryAssignment,
    collectAssignedCategories: collectAssignedCategories,
    buildCategoryFilterOptions: buildCategoryFilterOptions,
    matchesCategoryFilter: matchesCategoryFilter,
    applyWorkflowCategoryBackfill: applyWorkflowCategoryBackfill,
    stampContentCategoryIfEligible: stampContentCategoryIfEligible,
    normalizeWorkflowCategoryField: normalizeWorkflowCategoryField
  };
});
