"use strict";

/**
 * Sprint 109 M3 — dedicated Practice contract-109 learner renderer.
 *
 * Walks the deterministic timeline and each activity's study flow in ascending
 * step order. The authored action is the learner-facing instruction. This
 * module does not read learner_task, expected output, or internal cognition,
 * does not compose Orient/Learn/Do/Check/Transfer moments, and does not stamp
 * or publish a page.
 */

var html = require("./learner-renderer-vnext/render-html-utils");
var parseMaterial = require("./learner-renderer-vnext/parse-material");
var renderMaterial = require("./learner-renderer-vnext/render-material").renderMaterial;
var renderLearnerWorkspace =
  require("./learner-renderer-vnext/render-composed-moment").renderLearnerWorkspace;
var renderTableWorkspace =
  require("./learner-renderer-vnext/render-table-workspace").renderTableWorkspace;
var shouldComposeTableWorkspaceMaterial =
  require("./learner-renderer-vnext/completion-table-workspace")
    .shouldComposeTableWorkspaceMaterial;
var renderVisualAffordanceFigure =
  require("./learner-renderer-vnext/render-visual-affordance").renderVisualAffordanceFigure;
var parseTemplateSections = require("./learner-renderer-vnext/parse-template-sections");
var normalizeContent = require("./learner-renderer-vnext/normalize-content");
var editorialOpening = require("./expository-editorial-opening.js");
var studyFlow = require("./practice-study-flow");
var assessmentRuntime = require("./learner-renderer-vnext/assessment-runtime");
var learnerContentViewer = require("./learner-content-viewer.js");
var tableWorkspacePresentationCss = require("./learner-renderer-vnext/table-workspace-presentation-css.js");

var DOCUMENT_STYLES = [
  "html { box-sizing: border-box; }",
  "*, *::before, *::after { box-sizing: inherit; }",
  "body { margin: 0; background: #f5f5f8; color: #14151f; font-family: system-ui, -apple-system, Segoe UI, sans-serif; line-height: 1.5; }",
  "main { max-width: 42rem; margin: 0 auto; padding: 1.5rem 1.25rem 3rem; }",
  "nav { display: flex; flex-wrap: wrap; gap: 0.75rem 1rem; margin: 0 0 2rem; font-size: 0.9rem; }",
  "a { color: #1d4ed8; }",
  ".practice-109 { margin: 0 0 3rem; padding: 0 0 0.5rem; }",
  ".practice-109 h1, .practice-109 h2[data-lj-resource-title] { font-size: 1.6rem; line-height: 1.25; font-weight: 650; margin: 0 0 0.75rem; }",
  ".practice-109 .util-learner-workspace--math-entry textarea.util-learner-workspace__input { min-height: 3.25rem; }",
  ".practice-109 .util-learner-workspace--math-entry { margin-bottom: 0.35rem; }",
  ".practice-109-duration { margin: 0 0 1rem; color: #5c6275; }",
  ".practice-109-editorial { margin: 0 0 1.25rem; }",
  ".practice-109-editorial img { display: block; max-width: 100%; height: auto; }",
  ".practice-109-editorial figcaption { margin-top: 0.35rem; color: #5c6275; font-size: 0.9rem; }",
  ".practice-109-preamble, .practice-109-closure, .practice-109-action { margin: 0.85rem 0; }",
  ".practice-109-preamble > :first-child, .practice-109-closure > :first-child, .practice-109-action > :first-child { margin-top: 0; }",
  ".practice-109-preamble > :last-child, .practice-109-closure > :last-child, .practice-109-action > :last-child { margin-bottom: 0; }",
  ".practice-109 .util-md-blockquote { margin: 0.85rem 0; padding: 0.45rem 0.85rem; border-left: 3px solid #94a3b8; background: #f8fafc; color: #1e293b; }",
  ".practice-109 .util-md-blockquote > :first-child { margin-top: 0; }",
  ".practice-109 .util-md-blockquote > :last-child { margin-bottom: 0; }",
  ".practice-109 .util-md-blockquote .util-md-blockquote { margin: 0.55rem 0; background: #f1f5f9; }",
  ".practice-109 hr.util-md-rule, .practice-109 .util-md-rule { border: 0; border-top: 1px solid #cbd5e1; margin: 1.25rem 0; }",
  ".practice-109-activity { margin: 1.75rem 0 0; }",
  ".practice-109-activity + .practice-109-activity { margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid #d8dce5; }",
  ".practice-109-activity-title { font-size: 1.15rem; line-height: 1.3; font-weight: 650; margin: 0 0 0.75rem; }",
  ".practice-109 .util-learner-workspace { margin: 0.85rem 0 0.35rem; }",
  ".practice-109 .util-learner-workspace__label { display: block; margin: 0 0 var(--learner-space-2, 0.75rem); font-size: 1rem; font-weight: 400; line-height: var(--learner-leading-body, 1.65); }",
  ".practice-109 .util-learner-workspace__instruction > p { margin: 0 0 var(--learner-space-2, 0.75rem); }",
  ".practice-109 .util-learner-workspace__instruction > p:last-child { margin-bottom: 0; }",
  ".practice-109 textarea { width: 100%; min-height: 7rem; padding: 0.6rem 0.7rem; font: inherit; color: inherit; background: #fff; border: 1px solid #b3b9c9; border-radius: 6px; }",
  ".practice-109-commit, .practice-109 .util-assessment-check { appearance: none; display: inline-flex; align-items: center; justify-content: center; margin-top: 0.6rem; min-height: 44px; padding: 0.55rem 1rem; font: inherit; font-size: var(--learner-text-sm, 0.875rem); font-weight: 600; line-height: 1.3; color: #fff; background: #1d4ed8; border: 0; border-radius: 8px; cursor: pointer; }",
  ".practice-109-commit:hover:not(:disabled), .practice-109 .util-assessment-check:hover:not(:disabled) { background: #1e40af; }",
  ".practice-109-commit:focus-visible, .practice-109 .util-assessment-check:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }",
  ".practice-109-commit:disabled, .practice-109 .util-assessment-check:disabled { color: #fff; background: #93c5fd; cursor: not-allowed; opacity: 0.7; }",
  ".practice-109 .util-material-block, .practice-109 .util-worked-example, .practice-109 .util-assessment-item { margin: 0.85rem 0; }",
  ".practice-109 .util-table-scroll { display: block; max-width: 100%; min-width: 0; overflow-x: auto; -webkit-overflow-scrolling: touch; }",
  ".practice-109 .util-table-scroll table, .practice-109 table { width: 100%; max-width: 100%; table-layout: fixed; border-collapse: collapse; margin: 0.75rem 0; }",
  /* Exposition/material breakouts may grow; table_entry workspaces keep shared fill layout. */
  ".practice-109 .util-table-scroll.util-exposition-table-breakout table, .practice-109 .util-learner-table-breakout:not(.util-learner-table-workspace) .util-table-scroll table { width: max-content; min-width: 100%; max-width: none; table-layout: auto; }",
  ".practice-109 th, .practice-109 td { border: 1px solid #d8dce5; padding: 0.35rem 0.5rem; text-align: left; vertical-align: top; min-width: 0; max-width: 100%; white-space: normal; overflow-wrap: break-word; word-break: normal; }",
  ".practice-109 thead th { white-space: normal; overflow-wrap: break-word; word-break: normal; }",
  ".practice-109 th[scope=\"row\"], .practice-109 th:first-child, .practice-109 tbody th, .practice-109 td:first-child { min-width: 7ch; white-space: normal; }",
  ".practice-109 fieldset { margin: 0.5rem 0; padding: 0.75rem 1rem; border: 1px solid #d8dce5; }",
  ".practice-109-withheld[hidden] { display: none !important; }",
  ".practice-109-live { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }",
  ".practice-109-feedback-dialog { max-width: min(28rem, calc(100vw - 2rem)); padding: 1.1rem 1.2rem 1.15rem; border: 1px solid #c5cad6; border-radius: 10px; background: #fff; color: #14151f; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.18); }",
  ".practice-109-feedback-dialog::backdrop { background: rgba(15, 23, 42, 0.42); }",
  ".practice-109-feedback-dialog[hidden] { display: none !important; }",
  ".practice-109-feedback-dialog__title { margin: 0 0 0.55rem; font-size: 1.05rem; line-height: 1.3; font-weight: 650; }",
  ".practice-109-feedback-dialog__body { margin: 0 0 1rem; font-size: 0.95rem; line-height: 1.5; color: #334155; }",
  ".practice-109-feedback-dialog__actions { display: flex; flex-wrap: wrap; gap: 0.55rem; justify-content: flex-end; }",
  ".practice-109-feedback-dialog__continue { appearance: none; display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0.55rem 1rem; font: inherit; font-size: var(--learner-text-sm, 0.875rem); font-weight: 600; line-height: 1.3; color: #fff; background: #1d4ed8; border: 0; border-radius: 8px; cursor: pointer; }",
  ".practice-109-feedback-dialog__continue:hover { background: #1e40af; }",
  ".practice-109-feedback-dialog__continue:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }",
  ".practice-109-feedback-dialog__view { appearance: none; display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0.55rem 1rem; font: inherit; font-size: var(--learner-text-sm, 0.875rem); font-weight: 600; line-height: 1.3; color: #1e3a8a; background: #eff6ff; border: 1px solid #93c5fd; border-radius: 8px; cursor: pointer; }",
  ".practice-109-feedback-dialog__view:hover { background: #dbeafe; border-color: #60a5fa; }",
  ".practice-109-feedback-dialog__view:focus-visible { outline: 2px solid #2563eb; outline-offset: 2px; }",
  ".practice-109 :focus-visible { outline: 2px solid #1d4ed8; outline-offset: 2px; }"
].join("\n");

function getPractice109PresentationCss() {
  var viewerCss =
    learnerContentViewer && typeof learnerContentViewer.buildCss === "function"
      ? String(learnerContentViewer.buildCss() || "").trim()
      : "";
  var workspaceCss =
    tableWorkspacePresentationCss &&
    typeof tableWorkspacePresentationCss.getTableWorkspacePresentationCss === "function"
      ? String(tableWorkspacePresentationCss.getTableWorkspacePresentationCss() || "").trim()
      : "";
  var parts = [DOCUMENT_STYLES];
  if (workspaceCss) parts.push(workspaceCss);
  if (viewerCss) parts.push(viewerCss);
  return parts.join("\n");
}

function escapeText(value) {
  return html.escapeHtml(value == null ? "" : String(value));
}

function escapeAttr(value) {
  return html.escapeAttribute(value == null ? "" : String(value));
}

function trimmed(value) {
  return String(value == null ? "" : value).trim();
}

function surfaceId(activityId, step) {
  var safe = String(activityId || "activity").replace(/[^A-Za-z0-9_-]+/g, "-");
  return "practice-109-" + safe + "-step-" + String(step);
}

function pageTitle(page) {
  return trimmed(page && (page.title || page.page_title)) || "Practice";
}

function synthesisText(page, key) {
  var synthesis = page && page.page_synthesis;
  if (!synthesis || typeof synthesis !== "object") return "";
  var value = synthesis[key];
  if (value && typeof value === "object") return trimmed(value.body || value.text);
  return trimmed(value);
}

function contextOf(page) {
  if (!page || typeof page !== "object") return "standalone";
  if (page.journey_id || page.learning_journey_id) return "journey";
  if (trimmed(page.practice_context) === "journey") return "journey";
  return "standalone";
}

function orderedTimeline(page) {
  var sequence = page && page.learning_sequence;
  var timeline =
    sequence && Array.isArray(sequence.timeline) ? sequence.timeline.slice() : [];
  var order =
    sequence && Array.isArray(sequence.ordered_activity_ids)
      ? sequence.ordered_activity_ids
      : [];
  if (!order.length) return timeline;
  var rank = Object.create(null);
  order.forEach(function (id, index) {
    rank[String(id)] = index;
  });
  return timeline.slice().sort(function (a, b) {
    var left = rank[String(a && a.activity_id)];
    var right = rank[String(b && b.activity_id)];
    if (left == null) left = 1000;
    if (right == null) right = 1000;
    return left - right;
  });
}

function activitiesById(page) {
  var map = Object.create(null);
  var list = page && Array.isArray(page.activities) ? page.activities : [];
  list.forEach(function (activity) {
    if (!activity || typeof activity !== "object") return;
    var id = trimmed(activity.activity_id || activity.id);
    if (id) map[id] = activity;
  });
  return map;
}

function mergeMaterialResponseContract(primary, secondary) {
  if (!primary) return secondary;
  if (!secondary) return primary;
  var keys = ["response_fulfilment", "response_fields", "selection"];
  var missing = keys.some(function (key) {
    return secondary[key] != null && primary[key] == null;
  });
  if (!missing) return primary;
  var merged = {};
  Object.keys(primary).forEach(function (key) {
    merged[key] = primary[key];
  });
  keys.forEach(function (key) {
    if (secondary[key] != null && merged[key] == null) merged[key] = secondary[key];
  });
  return merged;
}

function materialsById(activity) {
  var map = Object.create(null);
  ["materials", "required_materials"].forEach(function (key) {
    var list = activity && Array.isArray(activity[key]) ? activity[key] : [];
    list.forEach(function (material) {
      if (!material || typeof material !== "object") return;
      var id = trimmed(material.material_id || material.id);
      if (!id) return;
      map[id] = map[id] ? mergeMaterialResponseContract(map[id], material) : material;
    });
  });
  return map;
}

function flowInStepOrder(flow) {
  var list = Array.isArray(flow) ? flow.slice() : [];
  return list.sort(function (a, b) {
    return Number(a && a.step) - Number(b && b.step);
  });
}

function dependencyByStep(flow) {
  var rows = studyFlow.resolveStudyFlowDisclosureDependencies(flow);
  var map = Object.create(null);
  rows.forEach(function (row) {
    if (row && row.step != null) map[row.step] = row;
  });
  return map;
}

function responseHasDependents(dependencies, stepNumber) {
  var steps = Object.keys(dependencies);
  var i;
  for (i = 0; i < steps.length; i += 1) {
    var row = dependencies[steps[i]];
    if (!row) continue;
    if (row.kind !== "post_attempt" && row.kind !== "reconsideration") continue;
    if (row.precedingResponseStep === stepNumber) return true;
  }
  return false;
}

function isSelectionMaterial(material) {
  if (!material || typeof material !== "object") return false;
  var type = trimmed(material.material_type || material.type).toLowerCase();
  if (type === "selection") return true;
  var fulfilment = material.response_fulfilment;
  if (!fulfilment || typeof fulfilment !== "object") return false;
  var responseKind = trimmed(fulfilment.response_kind).toLowerCase();
  return (
    responseKind === "selection" ||
    responseKind.indexOf("selection_") === 0
  );
}

function materialIdsOf(step) {
  if (!step || !Array.isArray(step.material_ids)) return [];
  return step.material_ids.map(function (id) {
    return String(id);
  });
}

function materialModel(material, sourceOrder) {
  return parseMaterial.buildMaterialModel(material, sourceOrder);
}

function isTableCompletionMaterial(material) {
  if (!material) return false;
  return shouldComposeTableWorkspaceMaterial(materialModel(material, 0));
}

function renderOneMaterial(material, activityId, sourceOrder, options) {
  var opts = options || {};
  if (!material) {
    return '<p class="util-support-note" data-practice-109-missing-material="true">This material is not on the page.</p>';
  }
  var model = materialModel(material, sourceOrder);
  if (opts.asTableWorkspace && shouldComposeTableWorkspaceMaterial(model)) {
    return renderTableWorkspace(model, activityId, { omitGuidance: false });
  }
  // When structured response_fields / template sections are realised as workspaces,
  // keep only residual prose — not the empty bold field labels above the controls.
  if (
    opts.templateResidualOnly &&
    String((model && model.type) || "").toLowerCase() === "template"
  ) {
    var residual = parseTemplateSections.templateResidualBody(material.body);
    if (!trimmed(residual)) return "";
    model = Object.assign({}, model, { body: residual });
  }
  return renderMaterial(model, { activityId: activityId, interactiveChecklist: false });
}

function renderMaterialList(ids, materials, activityId, options) {
  var opts = options || {};
  return ids
    .map(function (id) {
      var material = materials[id];
      if (opts.omitResponseControls && isSelectionMaterial(material)) return "";
      if (opts.skipTableCompletion && isTableCompletionMaterial(material)) return "";
      // A non-zero material order becomes "Question N+1" in the selection header.
      return renderOneMaterial(material, activityId, 0, {
        asTableWorkspace: !!opts.asTableWorkspace,
        templateResidualOnly: !!opts.templateResidualOnly
      });
    })
    .join("");
}

function renderMarkdownRegion(text, className, attrs) {
  var raw = trimmed(text);
  if (!raw) return "";
  var body = html.renderMarkdownBlock(raw) || html.renderPlainText(raw);
  if (!body) return "";
  return (
    "<div class=\"" +
    escapeAttr(className) +
    ' util-prose-measure"' +
    String(attrs || "") +
    ">" +
    body +
    "</div>"
  );
}

function actionParagraph(action) {
  return renderMarkdownRegion(action, "practice-109-action");
}

function findGenerateAffordance(page, activityId, slot) {
  var rows = page && Array.isArray(page.visual_affordances) ? page.visual_affordances : [];
  var wantActivity = trimmed(activityId);
  var wantSlot = trimmed(slot).toLowerCase();
  var i;
  for (i = 0; i < rows.length; i += 1) {
    var row = rows[i];
    if (!row || typeof row !== "object") continue;
    if (trimmed(row.visual_decision).toLowerCase() !== "generate") continue;
    if (trimmed(row.scope).toLowerCase() !== "activity") continue;
    if (trimmed(row.activity_id) !== wantActivity) continue;
    if (trimmed(row.visual_slot || row.visualSlot).toLowerCase() !== wantSlot) continue;
    return row;
  }
  return null;
}

function resolveActivitySlotAsset(visualAssets, activityId, slot, affordanceId) {
  var assets = listVisualAssets(visualAssets);
  var wantAffordance = trimmed(affordanceId).toLowerCase();
  var wantActivity = trimmed(activityId).toLowerCase();
  var i;
  if (wantAffordance) {
    for (i = 0; i < assets.length; i += 1) {
      var asset = assets[i];
      if (!asset || typeof asset !== "object") continue;
      if (trimmed(asset.affordance_id || asset.affordanceId).toLowerCase() === wantAffordance) {
        return asset;
      }
    }
  }
  var wantSlot = trimmed(slot).toLowerCase();
  for (i = 0; i < assets.length; i += 1) {
    var candidate = assets[i];
    if (!candidate || typeof candidate !== "object") continue;
    var candidateSlot = trimmed(candidate.visual_slot || candidate.visualSlot).toLowerCase();
    var candidateActivity = trimmed(candidate.activity_id || candidate.activityId).toLowerCase();
    if (candidateSlot === wantSlot && (!wantActivity || candidateActivity === wantActivity)) {
      return candidate;
    }
  }
  return null;
}

function renderActivitySlotFigure(page, activityId, slot, options) {
  var opts = options && typeof options === "object" ? options : {};
  var row = findGenerateAffordance(page, activityId, slot);
  if (!row) return "";
  var hook = {
    slot: trimmed(row.visual_slot || slot),
    activityId: trimmed(activityId),
    affordanceId: trimmed(row.affordance_id),
    subject: trimmed(row.subject)
  };
  var asset = resolveActivitySlotAsset(
    opts.visualAssets,
    activityId,
    hook.slot,
    hook.affordanceId
  );
  if (!asset || typeof renderVisualAffordanceFigure !== "function") return "";
  var figure = renderVisualAffordanceFigure(asset, hook, {
    figureCounter: opts.figureCounter
  });
  if (!figure) return "";
  return (
    '<div class="practice-109-visual" data-visual-slot="' +
    escapeAttr(hook.slot) +
    '" data-activity-id="' +
    escapeAttr(activityId) +
    '" data-affordance-id="' +
    escapeAttr(hook.affordanceId) +
    '">' +
    figure +
    "</div>"
  );
}

function renderCommitButton(withCommit) {
  return withCommit
    ? '<button type="button" class="practice-109-commit" data-practice-109-commit>Submit</button>'
    : "";
}

function renderReviewButton(withReview) {
  return withReview
    ? '<button type="button" class="practice-109-commit practice-109-review" data-practice-109-commit data-practice-109-review>Review feedback</button>'
    : "";
}

function materialNeedsConstructedWorkspace(material) {
  if (!material || isSelectionMaterial(material) || isTableCompletionMaterial(material)) {
    return false;
  }
  var fulfilment = material.response_fulfilment;
  if (fulfilment && typeof fulfilment === "object") {
    var responseKind = trimmed(fulfilment.response_kind).toLowerCase();
    var kind = trimmed(fulfilment.kind).toLowerCase();
    if (
      responseKind === "selection" ||
      responseKind.indexOf("selection_") === 0 ||
      responseKind === "table_complete"
    ) {
      return false;
    }
    if (
      kind === "learner_text_production" ||
      responseKind === "text_compose" ||
      responseKind === "text" ||
      responseKind === "open_response" ||
      responseKind.indexOf("construct") !== -1 ||
      kind === "learner_workspace"
    ) {
      return true;
    }
  }
  if (Array.isArray(material.response_fields) && material.response_fields.length) {
    return true;
  }
  if (parseTemplateSections.parseTemplateSections(material.body || "").length > 1) {
    return true;
  }
  return false;
}

function rowsForConstructedField(label, modality) {
  if (modality === "math") return 3;
  if (/interpret|explain|welfare|justif|reflection|reason/i.test(String(label || ""))) {
    return 6;
  }
  return 5;
}

/**
 * Authored structured fields for a template / constructed-response material.
 * Prefers response_fields; falls back to parsed template section labels.
 */
function constructedFieldsForMaterial(material) {
  if (!material) return [];
  if (Array.isArray(material.response_fields) && material.response_fields.length) {
    return material.response_fields
      .map(function (field) {
        if (!field || typeof field !== "object") return null;
        var label = trimmed(field.label);
        if (!label) return null;
        var modality =
          trimmed(field.input_modality).toLowerCase() === "math" ? "math" : "text";
        return { label: label, input_modality: modality };
      })
      .filter(Boolean);
  }
  return parseTemplateSections.parseTemplateSections(material.body || "").map(function (section) {
    return { label: section.label, input_modality: "text" };
  });
}

function textWorkspaceLabel(action, ids, materials) {
  var i;
  for (i = 0; i < ids.length; i += 1) {
    var material = materials[ids[i]];
    if (!materialNeedsConstructedWorkspace(material)) continue;
    var fields = constructedFieldsForMaterial(material);
    if (fields.length === 1 && fields[0].label) return fields[0].label;
    var title = trimmed(material.title);
    if (title) return title;
  }
  return trimmed(action) || "Response";
}

function renderFeedbackConfirmDialog() {
  return (
    '<dialog class="practice-109-feedback-dialog" data-practice-109-feedback-dialog ' +
    'aria-labelledby="practice-109-feedback-dialog-title" ' +
    'aria-describedby="practice-109-feedback-dialog-body" hidden>' +
    '<h2 id="practice-109-feedback-dialog-title" class="practice-109-feedback-dialog__title">' +
    "View feedback now?</h2>" +
    '<p id="practice-109-feedback-dialog-body" class="practice-109-feedback-dialog__body">' +
    "You haven't completed your response. We recommend attempting the task before viewing the feedback, but you can view it now if you prefer." +
    "</p>" +
    '<div class="practice-109-feedback-dialog__actions">' +
    '<button type="button" class="practice-109-feedback-dialog__continue" data-practice-109-feedback-continue>' +
    "Continue working</button>" +
    '<button type="button" class="practice-109-feedback-dialog__view" data-practice-109-feedback-view>' +
    "View feedback</button>" +
    "</div>" +
    "</dialog>"
  );
}

function renderResponseSurface(id, innerHtml, actionHtml) {
  return (
    '<div class="practice-109-response" data-practice-109-response="' +
    escapeAttr(id) +
    '">' +
    innerHtml +
    String(actionHtml || "") +
    "</div>"
  );
}

function slugifyFieldLabel(label, index) {
  var slug = String(label || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "field-" + String(index + 1);
}

function renderTextWorkspace(label, activityId, stepNumber, options) {
  var opts = options && typeof options === "object" ? options : {};
  var baseId = surfaceId(activityId, stepNumber);
  var fieldSlug = trimmed(opts.fieldSlug);
  var id = fieldSlug ? baseId + "-" + fieldSlug : baseId;
  var modality = trimmed(opts.inputModality).toLowerCase() === "math" ? "math" : "text";
  var rows =
    Number(opts.rows) > 0
      ? Number(opts.rows)
      : rowsForConstructedField(label, modality);
  var workspaceOpts = {};
  if (opts.omitMathHints === true) workspaceOpts.omitMathHints = true;
  if (trimmed(opts.mathHintId)) workspaceOpts.mathHintId = trimmed(opts.mathHintId);
  return renderLearnerWorkspace(
    {
      capability: "text_entry",
      sourceStepNumber: stepNumber,
      responsePartId: id,
      workspaceId: id,
      responseLabel: trimmed(label) || "Response",
      prompt: "",
      guidance: "",
      inputModality: modality,
      rows: rows
    },
    activityId,
    workspaceOpts
  );
}

/**
 * Honour every authored constructed-response field on a response step.
 * Single-field / unstructured tasks keep one workspace (genuine single-response).
 */
function renderConstructedWorkspaces(action, ids, materials, activityId, stepNumber) {
  var fieldGroups = [];
  var i;
  for (i = 0; i < ids.length; i += 1) {
    var material = materials[ids[i]];
    if (!materialNeedsConstructedWorkspace(material)) continue;
    var fields = constructedFieldsForMaterial(material);
    if (fields.length) {
      fieldGroups.push({ materialId: ids[i], fields: fields });
    }
  }
  if (!fieldGroups.length) {
    return renderTextWorkspace(
      textWorkspaceLabel(action, ids, materials),
      activityId,
      stepNumber
    );
  }
  var totalFields = fieldGroups.reduce(function (sum, group) {
    return sum + group.fields.length;
  }, 0);
  if (totalFields === 1) {
    var only = fieldGroups[0].fields[0];
    return renderTextWorkspace(only.label, activityId, stepNumber, {
      inputModality: only.input_modality,
      rows: rowsForConstructedField(only.label, only.input_modality)
    });
  }
  var mathFieldCount = fieldGroups.reduce(function (sum, group) {
    return (
      sum +
      group.fields.filter(function (field) {
        return field.input_modality === "math";
      }).length
    );
  }, 0);
  var sharedMathHintId =
    mathFieldCount > 1 ? surfaceId(activityId, stepNumber) + "-math-shared-hint" : "";
  var parts = [];
  var fieldIndex = 0;
  var mathOrdinal = 0;
  fieldGroups.forEach(function (group) {
    group.fields.forEach(function (field) {
      var fieldOpts = {
        fieldSlug: slugifyFieldLabel(field.label, fieldIndex),
        inputModality: field.input_modality,
        rows: rowsForConstructedField(field.label, field.input_modality)
      };
      if (sharedMathHintId && field.input_modality === "math") {
        mathOrdinal += 1;
        fieldOpts.mathHintId = sharedMathHintId;
        // One shared maths-editor note for the group; later math fields omit repeats.
        fieldOpts.omitMathHints = mathOrdinal > 1;
      }
      parts.push(renderTextWorkspace(field.label, activityId, stepNumber, fieldOpts));
      fieldIndex += 1;
    });
  });
  return parts.join("");
}

/**
 * Compose every authored response mechanism on a response step.
 * Selection no longer suppresses table or constructed-response workspaces.
 */
function renderResponseStep(action, ids, materials, activityId, stepNumber, withDependentReview) {
  var id = surfaceId(activityId, stepNumber);
  var tableIds = ids.filter(function (materialId) {
    return isTableCompletionMaterial(materials[materialId]);
  });
  var selectionIds = ids.filter(function (materialId) {
    return isSelectionMaterial(materials[materialId]);
  });
  var otherIds = ids.filter(function (materialId) {
    return (
      !isTableCompletionMaterial(materials[materialId]) &&
      !isSelectionMaterial(materials[materialId])
    );
  });
  var constructedIds = otherIds.filter(function (materialId) {
    return materialNeedsConstructedWorkspace(materials[materialId]);
  });
  var needsText =
    !tableIds.length &&
    (!selectionIds.length || constructedIds.length > 0);
  var residualOtherIds = otherIds;
  var inner =
    actionParagraph(action) +
    renderMaterialList(residualOtherIds, materials, activityId, {
      templateResidualOnly: constructedIds.length > 0
    }) +
    (selectionIds.length ? renderMaterialList(selectionIds, materials, activityId) : "") +
    (tableIds.length
      ? renderMaterialList(tableIds, materials, activityId, { asTableWorkspace: true })
      : "") +
    (needsText
      ? renderConstructedWorkspaces(action, ids, materials, activityId, stepNumber)
      : "");
  var actionHtml = "";
  if (withDependentReview) {
    if (tableIds.length || needsText) {
      actionHtml = renderCommitButton(true);
    } else if (selectionIds.length) {
      actionHtml = renderReviewButton(true);
    }
  }
  return renderResponseSurface(id, inner, actionHtml);
}

function withheld(releaseId, reconsideration, inner, requireIds) {
  var marker = reconsideration
    ? ' data-practice-109-reconsideration-for="' + escapeAttr(releaseId) + '"'
    : "";
  var requires = Array.isArray(requireIds)
    ? requireIds.filter(Boolean)
    : [];
  if (!requires.length && releaseId) requires = [releaseId];
  var requiresAttr = requires.length
    ? ' data-practice-109-requires="' + escapeAttr(requires.join(" ")) + '"'
    : "";
  return (
    '<div class="practice-109-withheld" data-practice-109-release="' +
    escapeAttr(releaseId) +
    '"' +
    requiresAttr +
    marker +
    " hidden>" +
    inner +
    "</div>"
  );
}

function renderStep(step, row, materials, activityId, dependencies, placement) {
  var kind = row && row.kind ? row.kind : "other";
  var ids = materialIdsOf(step);
  var action = step && step.action;
  var stepNumber = step && step.step;
  var materialsEntryHtml = "";
  if (
    placement &&
    !placement.materialsEntryEmitted &&
    ids.length &&
    placement.materialsEntryHtml
  ) {
    materialsEntryHtml = placement.materialsEntryHtml;
    placement.materialsEntryEmitted = true;
  }
  if (kind === "response") {
    return (
      materialsEntryHtml +
      renderResponseStep(
        action,
        ids,
        materials,
        activityId,
        stepNumber,
        responseHasDependents(dependencies, stepNumber)
      )
    );
  }
  if (kind === "post_attempt" || kind === "reconsideration") {
    var releaseId =
      row && row.precedingResponseStep != null
        ? surfaceId(activityId, row.precedingResponseStep)
        : "";
    var requireSteps =
      row && Array.isArray(row.precedingResponseSteps) && row.precedingResponseSteps.length
        ? row.precedingResponseSteps
        : row && row.precedingResponseStep != null
          ? [row.precedingResponseStep]
          : [];
    var requireIds = requireSteps.map(function (stepNum) {
      return surfaceId(activityId, stepNum);
    });
    return withheld(
      releaseId,
      kind === "reconsideration",
      materialsEntryHtml +
        actionParagraph(action) +
        renderMaterialList(ids, materials, activityId, {
          omitResponseControls: kind === "reconsideration"
        }),
      requireIds
    );
  }
  return (
    actionParagraph(action) +
    materialsEntryHtml +
    renderMaterialList(ids, materials, activityId)
  );
}

function renderActivity(entry, activity, page, options) {
  var opts = options && typeof options === "object" ? options : {};
  var activityId = trimmed(entry && entry.activity_id) || trimmed(activity && activity.activity_id);
  var flow = flowInStepOrder(entry && entry.learner_study_flow);
  var dependencies = dependencyByStep(entry && entry.learner_study_flow);
  var materials = materialsById(activity || {});
  var title = trimmed(activity && activity.title);
  var heading = title
    ? '<h2 class="practice-109-activity-title">' + escapeText(title) + "</h2>"
    : "";
  var afterHeaderHtml = renderActivitySlotFigure(
    page,
    activityId,
    "activity-after-header",
    opts
  );
  var placement = {
    materialsEntryHtml: renderActivitySlotFigure(page, activityId, "materials-entry", opts),
    materialsEntryEmitted: false
  };
  var body = flow
    .map(function (step) {
      if (!step || typeof step !== "object") return "";
      return renderStep(
        step,
        dependencies[step.step],
        materials,
        activityId,
        dependencies,
        placement
      );
    })
    .join("");
  if (placement.materialsEntryHtml && !placement.materialsEntryEmitted) {
    body = placement.materialsEntryHtml + body;
  }
  return (
    '<section class="practice-109-activity" id="activity-' +
    escapeAttr(activityId) +
    '" data-activity-id="' +
    escapeAttr(activityId) +
    '" data-journey-section="true">' +
    heading +
    afterHeaderHtml +
    body +
    "</section>"
  );
}

function listVisualAssets(manifest) {
  if (Array.isArray(manifest)) return manifest;
  if (manifest && Array.isArray(manifest.assets)) return manifest.assets;
  return [];
}

function resolveEditorialOpeningAsset(visualAssets, hook) {
  var assets = listVisualAssets(visualAssets);
  var affordanceId = trimmed(hook && hook.affordanceId).toLowerCase();
  var slot = trimmed(hook && hook.slot).toLowerCase();
  var i;
  for (i = 0; i < assets.length; i += 1) {
    var asset = assets[i];
    if (!asset || typeof asset !== "object") continue;
    var assetAffordance = trimmed(asset.affordance_id || asset.affordanceId).toLowerCase();
    var assetSlot = trimmed(asset.visual_slot || asset.visualSlot).toLowerCase();
    var assetBrief = trimmed(asset.brief_id || asset.briefId).toLowerCase();
    if (affordanceId && assetAffordance === affordanceId) return asset;
    if (
      slot &&
      (assetSlot === slot ||
        assetBrief === "brief-editorial-opening" ||
        assetAffordance === "va-editorial-opening")
    ) {
      return asset;
    }
  }
  return null;
}

/**
 * Editorial opening: resolve the stored visual asset via the shared opening hook
 * (same authority as other families). Inline src on the decision object remains a
 * fixture/dev fallback only.
 */
function editorialFigure(page, options) {
  var opts = options && typeof options === "object" ? options : {};
  var hook =
    editorialOpening && typeof editorialOpening.openingHook === "function"
      ? editorialOpening.openingHook(page)
      : null;
  if (hook) {
    var asset = resolveEditorialOpeningAsset(opts.visualAssets, hook);
    if (asset && typeof renderVisualAffordanceFigure === "function") {
      var figure = renderVisualAffordanceFigure(asset, hook, {});
      if (figure) {
        return (
          '<div class="util-editorial-opening practice-109-editorial" data-region="editorial-opening" data-affordance-id="' +
          escapeAttr(hook.affordanceId || "") +
          '">' +
          figure +
          "</div>"
        );
      }
    }
  }

  var image = page && page.editorial_opening_image;
  if (!image || typeof image !== "object") return "";
  var decision = trimmed(image.decision).toLowerCase();
  if (decision === "skip" || decision === "none" || decision === "omit") return "";
  var src = trimmed(image.src || image.asset_url || image.url);
  if (!src) return "";
  // Decorative convention: empty alt. Fixtures may still supply alt_text for local SVG stubs.
  var alt = Object.prototype.hasOwnProperty.call(image, "alt_text")
    ? String(image.alt_text == null ? "" : image.alt_text)
    : trimmed(image.alt);
  return (
    '<figure class="practice-109-editorial" data-editorial-image="' +
    escapeAttr(decision || "asset") +
    '"><img src="' +
    escapeAttr(src) +
    '" alt="' +
    escapeAttr(alt) +
    '"></figure>'
  );
}

function renderPracticeContract109(page, options) {
  var opts = options && typeof options === "object" ? options : {};
  var source = page && typeof page === "object" ? page : {};
  var exemplar = trimmed(source.exemplar_id);
  var anchorSuffix = exemplar ? "-" + exemplar : "";
  var titleId = "practice-109-title-" + trimmed(opts.titleId || exemplar || "page");
  var title = pageTitle(source);
  var preamble = normalizeContent.stripLeadingMatchingMarkdownHeading(
    synthesisText(source, "preamble"),
    title
  );
  var closure = synthesisText(source, "closure");
  var sequence = source.learning_sequence || {};
  var minutes = sequence.total_duration_minutes;
  var duration =
    typeof minutes === "number" && isFinite(minutes) && minutes > 0
      ? '<p class="practice-109-duration">' + escapeText(String(minutes)) + " minutes</p>"
      : "";
  var timeline = orderedTimeline(source);
  var activities = activitiesById(source);
  var renderOpts = {
    visualAssets: opts.visualAssets || null,
    figureCounter: opts.figureCounter || { value: 0 }
  };
  var activityHtml = timeline
    .map(function (entry) {
      var id = trimmed(entry && entry.activity_id);
      return renderActivity(entry, activities[id], source, renderOpts);
    })
    .join("");
  if (!timeline.length) {
    activityHtml =
      '<p class="util-support-note" data-practice-109-error="missing-sequence">This Practice page has no deterministic study-flow sequence.</p>';
  }
  var preambleHtml = preamble
    ? renderMarkdownRegion(
        preamble,
        "practice-109-preamble",
        ' id="practice-preamble' +
          escapeAttr(anchorSuffix) +
          '" data-journey-section="true"'
      )
    : "";
  var closureHtml = closure
    ? renderMarkdownRegion(
        closure,
        "practice-109-closure",
        ' id="practice-closure' +
          escapeAttr(anchorSuffix) +
          '" data-journey-section="true"'
      )
    : "";
  var exemplarAttr = exemplar ? ' data-exemplar="' + escapeAttr(exemplar) + '"' : "";
  var articleId = exemplar ? ' id="exemplar-' + escapeAttr(exemplar) + '"' : "";
  return (
    "<article" +
    articleId +
    ' class="practice-109" data-renderer="vnext" data-practice-context="' +
    escapeAttr(contextOf(source)) +
    '"' +
    exemplarAttr +
    ' aria-labelledby="' +
    escapeAttr(titleId) +
    '">' +
    '<h1 id="' +
    escapeAttr(titleId) +
    '" data-lj-resource-title="true" tabindex="-1">' +
    escapeText(title) +
    "</h1>" +
    duration +
    editorialFigure(source, renderOpts) +
    '<p class="practice-109-live" data-practice-109-announce aria-live="polite"></p>' +
    preambleHtml +
    activityHtml +
    closureHtml +
    renderFeedbackConfirmDialog() +
    "</article>"
  );
}

function installPracticeDisclosure(root) {
  var scope = root && root.querySelectorAll ? root : document;
  if (!scope || scope.__prismPracticeDisclosure) {
    return scope && scope.__prismPracticeDisclosure
      ? scope.__prismPracticeDisclosure
      : { ok: false, dispose: function () {} };
  }
  var dialogState = {
    surface: null,
    returnFocus: null,
    dialog: null
  };
  function nodes(selector) {
    return Array.prototype.slice.call(scope.querySelectorAll(selector));
  }
  function qa(node, selector) {
    if (!node || !node.querySelectorAll) return [];
    return Array.prototype.slice.call(node.querySelectorAll(selector));
  }
  function qaAny(node, selectors) {
    var out = [];
    var seen = [];
    (selectors || []).forEach(function (selector) {
      qa(node, selector).forEach(function (el) {
        if (seen.indexOf(el) !== -1) return;
        seen.push(el);
        out.push(el);
      });
    });
    return out;
  }
  function responseFor(id) {
    var found = null;
    nodes("[data-practice-109-response]").forEach(function (node) {
      if (!found && node.getAttribute("data-practice-109-response") === id) found = node;
    });
    return found;
  }
  function fieldValue(field) {
    if (!field) return "";
    var type = String(field.getAttribute("type") || "").toLowerCase();
    if (type === "radio" || type === "checkbox" || type === "button" || type === "submit") {
      return "";
    }
    return String(field.value || "").trim();
  }
  function tableInputs(surface) {
    return qaAny(surface, [
      ".util-learner-table-workspace__input",
      '[data-workspace-kind="table_entry"] textarea'
    ]);
  }
  function textInputs(surface) {
    return qa(surface, '[data-workspace-kind="text_entry"] textarea.util-learner-workspace__input');
  }
  function assessmentItems(surface) {
    return qaAny(surface, [
      ".util-assessment-item--interactive",
      '[data-workspace-kind="assessment_selection"]'
    ]);
  }
  function responseWorkspaces(surface) {
    return qaAny(surface, [
      '[data-workspace-kind="table_entry"]',
      '[data-workspace-kind="text_entry"]',
      '[data-workspace-kind="assessment_selection"]'
    ]);
  }
  function hasCommitControl(surface) {
    return !!(surface && surface.querySelector("[data-practice-109-commit]"));
  }
  function isMarkedCommitted(surface) {
    if (!surface) return false;
    if (surface.getAttribute("data-practice-109-committed") === "true") return true;
    return responseWorkspaces(surface).some(function (workspace) {
      return workspace.getAttribute("data-practice-109-committed") === "true";
    });
  }
  function isFeedbackRevealed(surface) {
    if (!surface) return false;
    if (surface.getAttribute("data-practice-109-feedback-revealed") === "true") return true;
    return responseWorkspaces(surface).some(function (workspace) {
      return workspace.getAttribute("data-practice-109-feedback-revealed") === "true";
    });
  }
  /**
   * Fulfilment of the response surface associated with a post-attempt release.
   * Uses rendered workspace kinds (from response_fulfilment routing), not page-wide state.
   * Compound surfaces require every present mechanism (table, text, selection).
   */
  function responseRequirementsMet(surface) {
    if (!surface) return false;
    var tables = tableInputs(surface);
    var texts = textInputs(surface);
    var assessments = assessmentItems(surface);
    var hasAny = false;
    var i;
    if (tables.length) {
      hasAny = true;
      for (i = 0; i < tables.length; i += 1) {
        if (!fieldValue(tables[i])) return false;
      }
    }
    if (texts.length) {
      hasAny = true;
      for (i = 0; i < texts.length; i += 1) {
        if (!fieldValue(texts[i])) return false;
      }
    }
    if (assessments.length) {
      hasAny = true;
      for (i = 0; i < assessments.length; i += 1) {
        if (assessments[i].getAttribute("data-assessment-checked") !== "true") return false;
      }
    }
    return hasAny;
  }
  function committed(surface) {
    if (!surface) return false;
    if (!responseRequirementsMet(surface)) return false;
    if (hasCommitControl(surface)) return isMarkedCommitted(surface);
    // Selection surfaces without a review control (no withheld dependent) open on check.
    return assessmentItems(surface).some(function (item) {
      return item.getAttribute("data-assessment-checked") === "true";
    });
  }
  function requiredSurfaceIds(block) {
    if (!block) return [];
    var raw = String(block.getAttribute("data-practice-109-requires") || "").trim();
    var ids = raw
      ? raw.split(/\s+/).filter(Boolean)
      : [];
    if (ids.length) return ids;
    var releaseId = String(block.getAttribute("data-practice-109-release") || "").trim();
    return releaseId ? [releaseId] : [];
  }
  function allRequiredResponsesMet(block) {
    var ids = requiredSurfaceIds(block);
    if (!ids.length) return false;
    var i;
    for (i = 0; i < ids.length; i += 1) {
      if (!responseRequirementsMet(responseFor(ids[i]))) return false;
    }
    return true;
  }
  function releaseBlocksForSurface(surface) {
    var surfaceKey = surface
      ? String(surface.getAttribute("data-practice-109-response") || "").trim()
      : "";
    if (!surfaceKey) return [];
    return nodes("[data-practice-109-release]").filter(function (block) {
      return String(block.getAttribute("data-practice-109-release") || "").trim() === surfaceKey;
    });
  }
  /**
   * Ordinary release: trigger surface committed and every required response
   * surface complete. Early disclosure: trigger marked feedback-revealed.
   */
  function feedbackOpen(block) {
    var releaseId = String((block && block.getAttribute("data-practice-109-release")) || "").trim();
    var trigger = responseFor(releaseId);
    if (isFeedbackRevealed(trigger)) return true;
    if (!committed(trigger)) return false;
    return allRequiredResponsesMet(block);
  }
  function announce(block) {
    var article = block && block.closest ? block.closest("article.practice-109") : null;
    var live = (article || scope).querySelector("[data-practice-109-announce]");
    if (!live) return;
    live.textContent = "";
    live.textContent = "Further material is now available.";
  }
  function sync() {
    nodes("[data-practice-109-release]").forEach(function (block) {
      var wasHidden = block.hasAttribute("hidden");
      var open = feedbackOpen(block);
      if (open) {
        block.removeAttribute("hidden");
        if (wasHidden) announce(block);
      } else {
        block.setAttribute("hidden", "");
      }
    });
  }
  function notifyWorkspace(workspace) {
    if (!workspace || !workspace.dispatchEvent) return;
    try {
      if (typeof CustomEvent === "function") {
        workspace.dispatchEvent(
          new CustomEvent("prism:learner-workspace-change", { bubbles: true })
        );
        return;
      }
    } catch (_customErr) {}
    try {
      if (typeof document !== "undefined" && document && document.createEvent) {
        var event = document.createEvent("Event");
        event.initEvent("prism:learner-workspace-change", true, true);
        workspace.dispatchEvent(event);
        return;
      }
    } catch (_docErr) {}
    try {
      workspace.dispatchEvent({ type: "prism:learner-workspace-change", bubbles: true });
    } catch (_plainErr) {}
  }
  function markSurfaceFeedbackRevealed(surface) {
    if (!surface) return;
    surface.setAttribute("data-practice-109-feedback-revealed", "true");
    responseWorkspaces(surface).forEach(function (workspace) {
      workspace.setAttribute("data-practice-109-feedback-revealed", "true");
      notifyWorkspace(workspace);
    });
  }
  function markSurfaceCommitted(surface) {
    if (!surface) return;
    surface.setAttribute("data-practice-109-committed", "true");
    surface.setAttribute("data-practice-109-feedback-revealed", "true");
    responseWorkspaces(surface).forEach(function (workspace) {
      workspace.setAttribute("data-practice-109-committed", "true");
      workspace.setAttribute("data-practice-109-feedback-revealed", "true");
      notifyWorkspace(workspace);
    });
  }
  function restoreFocus() {
    var target = dialogState.returnFocus;
    dialogState.returnFocus = null;
    if (!target) return;
    try {
      if (typeof target.focus === "function") target.focus();
    } catch (_focusErr) {}
  }
  function closeFeedbackDialog() {
    var dialog = dialogState.dialog;
    dialogState.surface = null;
    if (!dialog) return;
    try {
      if (typeof dialog.close === "function") dialog.close();
    } catch (_closeErr) {}
    dialog.open = false;
    dialog.setAttribute("hidden", "");
  }
  function ensureFeedbackDialog() {
    if (dialogState.dialog && scope.contains(dialogState.dialog)) return dialogState.dialog;
    var existing = scope.querySelector
      ? scope.querySelector("[data-practice-109-feedback-dialog]")
      : null;
    if (existing) {
      dialogState.dialog = existing;
      return existing;
    }
    return null;
  }
  function openFeedbackDialog(surface, returnFocus) {
    var dialog = ensureFeedbackDialog();
    if (!dialog) return;
    dialogState.surface = surface;
    dialogState.returnFocus = returnFocus || null;
    dialog.removeAttribute("hidden");
    try {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.open = true;
    } catch (_showErr) {
      dialog.open = true;
    }
    var continueBtn = dialog.querySelector("[data-practice-109-feedback-continue]");
    try {
      if (continueBtn && typeof continueBtn.focus === "function") continueBtn.focus();
    } catch (_focusErr) {}
  }
  function onDialogClick(event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var continueBtn = target.closest("[data-practice-109-feedback-continue]");
    var viewBtn = target.closest("[data-practice-109-feedback-view]");
    if (!continueBtn && !viewBtn) return;
    if (continueBtn) {
      closeFeedbackDialog();
      restoreFocus();
      return;
    }
    var surface = dialogState.surface;
    closeFeedbackDialog();
    if (surface) markSurfaceFeedbackRevealed(surface);
    setTimeout(sync, 0);
    restoreFocus();
  }
  function onDialogCancel(event) {
    if (event) event.preventDefault();
    closeFeedbackDialog();
    restoreFocus();
  }
  function onClick(event) {
    var target = event.target;
    var button = target && target.closest ? target.closest("[data-practice-109-commit]") : null;
    if (button && scope.contains(button)) {
      var surface = button.closest("[data-practice-109-response]");
      if (surface) {
        var blocks = releaseBlocksForSurface(surface);
        var depsReady = blocks.length
          ? blocks.every(allRequiredResponsesMet)
          : responseRequirementsMet(surface);
        if (depsReady) {
          markSurfaceCommitted(surface);
        } else {
          openFeedbackDialog(surface, button);
          return;
        }
      }
    }
    setTimeout(sync, 0);
  }
  function onInput() {
    setTimeout(sync, 0);
  }
  scope.addEventListener("click", onClick);
  scope.addEventListener("click", onDialogClick);
  scope.addEventListener("input", onInput, true);
  scope.addEventListener("change", onInput, true);
  scope.addEventListener("prism:learner-draft-restored", sync);
  scope.addEventListener("prism:learner-draft-saved", sync);
  sync();
  var api = {
    ok: true,
    sync: sync,
    dispose: function () {
      if (!scope.__prismPracticeDisclosure) return;
      if (dialogState.dialog) {
        dialogState.dialog.removeEventListener("cancel", onDialogCancel);
        closeFeedbackDialog();
      }
      scope.removeEventListener("click", onClick);
      scope.removeEventListener("click", onDialogClick);
      scope.removeEventListener("input", onInput, true);
      scope.removeEventListener("change", onInput, true);
      scope.removeEventListener("prism:learner-draft-restored", sync);
      scope.removeEventListener("prism:learner-draft-saved", sync);
      delete scope.__prismPracticeDisclosure;
    }
  };
  var readyDialog = ensureFeedbackDialog();
  if (readyDialog) readyDialog.addEventListener("cancel", onDialogCancel);
  scope.__prismPracticeDisclosure = api;
  return api;
}

function disclosureRuntimeScript() {
  return "(" + installPracticeDisclosure.toString() + ")(document);";
}

function renderPracticeContract109Document(pages) {
  var list = Array.isArray(pages) ? pages : [];
  var articles = list
    .map(function (page, index) {
      var exemplar = trimmed(page && page.exemplar_id) || String(index + 1);
      return renderPracticeContract109(page, { titleId: exemplar });
    })
    .join("\n");
  var nav = list
    .map(function (page) {
      var id = trimmed(page && page.exemplar_id);
      if (!id) return "";
      return (
        '<a href="#exemplar-' +
        escapeAttr(id) +
        '">' +
        escapeText(pageTitle(page)) +
        "</a>"
      );
    })
    .filter(Boolean)
    .join("");
  return (
    "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n" +
    "<title>Practice contract 109 exemplars</title>\n<style>\n" +
    getPractice109PresentationCss() +
    "\n</style>\n" +
    "<script>window.MathJax={tex:{inlineMath:[['\\\\(','\\\\)']],displayMath:[['\\\\[','\\\\]']],processEscapes:true},options:{skipHtmlTags:['script','noscript','style','textarea','pre','code']}};</script>\n" +
    "<script src=\"../../../lib/mathjax/es5/tex-chtml.js\"></script>\n" +
    "</head>\n<body>\n<main class=\"util-learner-renderer-vnext\" data-persistence-page-key=\"s109-m3-practice-contract-109\">\n" +
    (nav ? '<nav aria-label="Exemplars">' + nav + "</nav>\n" : "") +
    articles +
    "\n</main>\n<script src=\"../../../lib/learner-renderer-vnext-browser.js?v=20261210-s109-m4\"></script>\n<script>" +
    assessmentRuntime.getAssessmentRuntimeScript() +
    "</script>\n<script>" +
    "(function(){function boot(){var api=window.PRISM_LEARNER_RENDERER_VNEXT;var main=document.querySelector('main.util-learner-renderer-vnext[data-persistence-page-key]');if(api&&main&&typeof api.initializeLearnerDraftPersistence==='function'){api.initializeLearnerDraftPersistence(main);}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();})();" +
    "</script>\n<script>" +
    disclosureRuntimeScript() +
    "</script>\n</body>\n</html>\n"
  );
}

module.exports = {
  renderPracticeContract109: renderPracticeContract109,
  renderPracticeContract109Document: renderPracticeContract109Document,
  installPracticeDisclosure: installPracticeDisclosure,
  disclosureRuntimeScript: disclosureRuntimeScript,
  getPractice109PresentationCss: getPractice109PresentationCss
};
