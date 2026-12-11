"use strict";

var html = require("./render-html-utils");
var learnerIcons = require("./learner-icon-renderer");
var tableTypes = require("./table-material-types");
var revisionAccompaniment = require("./revision-criterion-accompaniment");
var types = require("./response-part-types");
var normalizeSelection = require("./normalize-selection");
var normalizeSelectionSemantics = normalizeSelection.normalizeSelectionSemantics;
var buildSelectionWorkspaceModel =
  require("./build-selection-workspace-model").buildSelectionWorkspaceModel;
var renderSelectionWorkspace =
  require("./render-selection-workspace").renderSelectionWorkspace;
var expositoryStructured = require("./expository-structured-materials");

var MATERIAL_CLASS_BY_TYPE = Object.freeze({
  text: "util-material-block",
  worked_example: "util-worked-example",
  sample_output: "util-material-block util-sample-output",
  checklist: "util-checklist-block util-material-role-checklist",
  analysis_table: "util-material-block util-material-table-block",
  scenario: "util-scenario-card util-material-role-scenario",
  decision_table: "util-material-block util-material-table-block",
  modelling_note: "util-support-note",
  prompt_set: "util-prompt-set",
  comparison_table: "util-material-block util-material-table-block",
  classification_table: "util-material-block util-material-table-block",
  planning_table: "util-material-block util-material-table-block",
  reference_table: "util-material-block util-material-table-block",
  data_table: "util-material-block util-material-table-block",
  impact_table: "util-material-block util-material-table-block",
  figure: "util-material-block util-material-figure-block",
  template: "util-template-block util-material-template",
  task_card: "util-material-block util-material-task-cards",
  transfer_prompt: "util-prompt-set util-transfer-prompt",
  consolidation_summary: "util-material-block util-consolidation-summary",
  selection: "util-material-block util-material-selection"
});

var TABLE_MATERIAL_TYPES = tableTypes.TABLE_MATERIAL_TYPES;

function wrapMaterial(material, className, bodyHtml, options) {
  var opts = options && typeof options === "object" ? options : {};
  var proseClass = TABLE_MATERIAL_TYPES[material.type] ? "" : " util-prose-measure";
  return (
    '<article class="' +
    html.escapeAttribute(className + proseClass) +
    '" data-material-id="' +
    html.escapeAttribute(material.id) +
    '" data-material-type="' +
    html.escapeAttribute(material.type) +
    '" data-body-format="' +
    html.escapeAttribute(material.bodyFormat) +
    '">' +
    (opts.omitHeading ? "" : learnerIcons.renderMaterialHeading(material.title, material.type)) +
    bodyHtml +
    "</article>"
  );
}

function renderMarkdownBody(material, options) {
  var body = html.renderMarkdownBlock(material.body, options);
  if (body) return body;
  return html.renderPlainText(material.body);
}

function checklistWorkspaceId(material, activityId) {
  var materialId = String((material && material.id) || "checklist");
  var actId = String(activityId || material.activityId || "activity");
  return (
    "checklist-" +
    actId
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") +
    "-" +
    materialId
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
  );
}

function renderGuidedFeatureLists(criterion) {
  var features = html.arrayOrEmpty(criterion && criterion.features);
  if (!features.length) return "";
  var lookFor =
    '<div class="util-guided-review__look-for">' +
    '<p class="util-guided-review__section-label">What to look for</p>' +
    "<ul>" +
    features
      .map(function (feature, index) {
        var letter = String.fromCharCode(65 + index);
        return (
          "<li><span class=\"util-guided-review__feature-key\">" +
          html.escapeHtml(letter) +
          ".</span> " +
          html.renderMarkdownInline(feature.expected) +
          "</li>"
        );
      })
      .join("") +
    "</ul></div>";
  var missing =
    '<div class="util-guided-review__missing">' +
    '<p class="util-guided-review__section-label">If something is missing</p>' +
    "<ul>" +
    features
      .map(function (feature, index) {
        var letter = String.fromCharCode(65 + index);
        return (
          "<li><span class=\"util-guided-review__feature-key\">Missing " +
          html.escapeHtml(letter) +
          ":</span> " +
          html.renderMarkdownInline(feature.repair) +
          "</li>"
        );
      })
      .join("") +
    "</ul></div>";
  return lookFor + missing;
}

function renderGuidedCriterionGuidance(criterion, index) {
  var whyHtml = criterion.whyItMatters
    ? '<div class="util-guided-review__why">' +
      '<p class="util-guided-review__section-label">Why this matters</p>' +
      "<p>" +
      html.renderMarkdownInline(criterion.whyItMatters) +
      "</p></div>"
    : "";
  var guidance = whyHtml + renderGuidedFeatureLists(criterion);
  if (!guidance) return "";
  return (
    '<details class="util-composition-reveal util-guided-review__guidance" data-reveal-mode="details">' +
    "<summary>Show guidance" +
    '<span class="util-visually-hidden"> for criterion ' +
    html.escapeHtml(String(index + 1)) +
    "</span></summary>" +
    '<div class="util-composition-reveal__body">' +
    guidance +
    "</div></details>"
  );
}

function renderGuidedReviewBody(material, options) {
  var opts = options && typeof options === "object" ? options : {};
  var checklist = material.checklist;
  var guided = html.arrayOrEmpty(checklist && checklist.guidedCriteria);
  if (!guided.length) return "";

  var workspaceId = checklistWorkspaceId(material, opts.activityId);
  var total = guided.length;
  var panels = guided
    .map(function (criterion, index) {
      var itemId = workspaceId + "-item-" + String(index);
      var progress =
        "Criterion " + String(index + 1) + " of " + String(total);
      var reviseHtml =
        opts.revisionAccompaniment && opts.activityId
          ? revisionAccompaniment.renderReviseWithCriterionAction(
              opts.activityId,
              criterion.id,
              html
            )
          : "";
      return (
        '<section class="util-guided-review__panel" data-revision-criterion-root data-guided-review-index="' +
        html.escapeAttribute(String(index)) +
        '" data-guided-criterion-id="' +
        html.escapeAttribute(criterion.id) +
        '" data-revision-criterion-id="' +
        html.escapeAttribute(criterion.id) +
        '">' +
        '<p class="util-guided-review__progress" data-guided-review-progress>' +
        html.escapeHtml(progress) +
        "</p>" +
        '<p class="util-guided-review__statement">' +
        html.renderMarkdownInline(criterion.statement) +
        "</p>" +
        renderGuidedCriterionGuidance(criterion, index) +
        '<div class="util-interactive-checklist__item util-guided-review__confirm">' +
        '<input type="checkbox" class="util-interactive-checklist__input" id="' +
        html.escapeAttribute(itemId) +
        '" data-checklist-item-id="' +
        html.escapeAttribute(itemId) +
        '">' +
        '<label class="util-interactive-checklist__label" for="' +
        html.escapeAttribute(itemId) +
        '">' +
        html.escapeHtml(criterion.confirmationLabel) +
        "</label></div>" +
        reviseHtml +
        "</section>"
      );
    })
    .join("");

  return (
    '<div class="util-guided-review util-interactive-checklist" data-guided-review="true" data-guided-review-presentation="listed" data-workspace-kind="checklist_entry" data-workspace-capability="checklist_entry" data-workspace-id="' +
    html.escapeAttribute(workspaceId) +
    '" data-guided-review-count="' +
    html.escapeAttribute(String(total)) +
    '">' +
    '<p class="util-guided-review__title">Review your answer</p>' +
    '<p class="util-guided-review__status util-visually-hidden" aria-live="polite" data-guided-review-status></p>' +
    '<div class="util-guided-review__panels">' +
    panels +
    "</div>" +
    '<div class="util-guided-review__nav" hidden data-guided-review-nav>' +
    '<button type="button" class="util-guided-review__nav-btn util-guided-review__nav-btn--prev" data-guided-review-prev disabled>Previous criterion</button>' +
    '<button type="button" class="util-guided-review__nav-btn util-guided-review__nav-btn--next" data-guided-review-next>Next criterion</button>' +
    "</div></div>"
  );
}

function renderChecklistBody(material, options) {
  var opts = options && typeof options === "object" ? options : {};
  var checklist = material.checklist;
  var criteria = checklist && html.arrayOrEmpty(checklist.criteria);
  var parts = [];

  // Applicability: material.type checklist + parsed criteria → interactive self-check.
  // Pure markdown bodies without criteria stay static via renderMarkdownBody fallback.
  var interactive = opts.interactive !== false && criteria && criteria.length > 0;
  var guidedActive =
    interactive &&
    checklist &&
    checklist.mode === "guided_review" &&
    html.arrayOrEmpty(checklist.guidedCriteria).length > 0;

  if (guidedActive) {
    parts.push(renderGuidedReviewBody(material, opts));
  } else if (interactive) {
    var workspaceId = checklistWorkspaceId(material, opts.activityId);
    var legend = String((material && material.title) || "Self-check").trim() || "Self-check";
    var itemsHtml = criteria
      .map(function (criterion, index) {
        var itemId = workspaceId + "-item-" + String(index);
        var inputId = itemId;
        var reviseHtml =
          opts.revisionAccompaniment && opts.activityId
            ? revisionAccompaniment.renderReviseWithCriterionAction(
                opts.activityId,
                itemId,
                html
              )
            : "";
        return (
          '<div class="util-interactive-checklist__item" data-revision-criterion-root data-revision-criterion-id="' +
          html.escapeAttribute(itemId) +
          '">' +
          '<input type="checkbox" class="util-interactive-checklist__input" id="' +
          html.escapeAttribute(inputId) +
          '" data-checklist-item-id="' +
          html.escapeAttribute(itemId) +
          '">' +
          '<label class="util-interactive-checklist__label" for="' +
          html.escapeAttribute(inputId) +
          '">' +
          html.renderMarkdownInline(criterion) +
          "</label>" +
          reviseHtml +
          "</div>"
        );
      })
      .join("");

    parts.push(
      '<fieldset class="util-interactive-checklist" data-workspace-kind="checklist_entry" data-workspace-capability="checklist_entry" data-workspace-id="' +
        html.escapeAttribute(workspaceId) +
        '">' +
        "<legend>" +
        html.escapeHtml(legend) +
        "</legend>" +
        itemsHtml +
        "</fieldset>"
    );
  } else if (criteria && criteria.length) {
    parts.push(
      '<ul class="util-checklist">' +
        criteria
          .map(function (criterion) {
            return "<li>" + html.renderMarkdownInline(criterion) + "</li>";
          })
          .join("") +
        "</ul>"
    );
  }

  if (
    !guidedActive &&
    checklist &&
    String(checklist.revisionInstruction || "").trim()
  ) {
    parts.push(
      '<p class="util-checklist-instruction">' +
        html.renderMarkdownInline(checklist.revisionInstruction) +
        "</p>"
    );
  }

  if (!parts.length) {
    return renderMarkdownBody(material);
  }

  return parts.join("");
}

function renderModellingNoteBody(material) {
  var title = String(material.title || "").trim();
  var body = renderMarkdownBody(material);
  if (!title) return body;
  return (
    '<p class="util-support-note-label">' +
    html.escapeHtml(title) +
    "</p>" +
    body
  );
}

function renderTaskCardBody(material) {
  var taskCards = Array.isArray(material && material.taskCards) ? material.taskCards : [];
  if (!taskCards.length) return renderMarkdownBody(material);
  var cardsHtml = taskCards
    .map(function (card, index) {
      var title = String((card && card.title) || "").trim();
      var body = String((card && card.body) || "").trim();
      if (!body) return "";
      if (/^card\s+\d+$/i.test(title)) title = "";
      return (
        '<li class="util-task-card-list__item"><article class="util-task-card">' +
        (title
          ? '<p class="util-task-card__title">' + html.escapeHtml(title) + "</p>"
          : "") +
        html.renderMarkdownBlock(body) +
        "</article></li>"
      );
    })
    .filter(Boolean)
    .join("");
  if (!cardsHtml) return renderMarkdownBody(material);
  return (
    '<ol class="util-task-card-list" aria-label="Task cards">' + cardsHtml + "</ol>"
  );
}

function renderSelectionBody(material, options) {
  var opts = options && typeof options === "object" ? options : {};
  var activityId = String(opts.activityId || "activity");
  var materialId = String((material && material.id) || "selection");
  if (
    material &&
    material.selection &&
    typeof material.selection === "object" &&
    normalizeSelection.hasSelectionItems(material.selection)
  ) {
    // Cluster: one independently answerable workspace per authored item.
    // Shared material title once; per-item headings only when distinctly authored.
    var clusterRows = normalizeSelection.expandFlattenedSingleSelectSelection(material.selection);
    var sharedTitle = String((material && material.title) || "").trim();
    var itemsHtml = clusterRows
      .map(function (row, rowIndex) {
        var rowId = materialId + "-q-" + String(row.item_id || "item-" + String(rowIndex + 1));
        var itemLabel = String((row && row.label) || "").trim();
        if (
          itemLabel &&
          sharedTitle &&
          itemLabel.toLowerCase() === sharedTitle.toLowerCase()
        ) {
          itemLabel = "";
        }
        return renderSelectionBody(
          Object.assign({}, material, {
            id: rowId,
            selection: row,
            title: itemLabel
          }),
          opts
        );
      })
      .join("");
    var sharedHeadingHtml = sharedTitle
      ? '<header class="util-practice-selection-cluster__heading" data-selection-cluster-heading="' +
        html.escapeAttribute(materialId) +
        '"><h3 class="util-practice-selection__title util-practice-selection-cluster__title">' +
        html.escapeHtml(sharedTitle) +
        "</h3></header>"
      : "";
    return sharedHeadingHtml + itemsHtml;
  }
  var normalized = normalizeSelectionSemantics(material, {
    activityId: activityId,
    materialId: materialId
  });
  if (!normalized.ok) {
    var message =
      (normalized.diagnostics &&
        normalized.diagnostics[0] &&
        normalized.diagnostics[0].message) ||
      "Invalid selection material.";
    return (
      '<p class="util-support-note" data-selection-invalid="true">' +
      html.escapeHtml(message) +
      "</p>"
    );
  }
  var model = normalized.model;
  var part = {
    responsePartId: activityId + "-selection-" + materialId,
    sourceKind: types.SOURCE_KIND.SELECTION,
    sourceId: materialId,
    label: model.label,
    prompt: model.prompt,
    surfaceKind: model.surfaceKind,
    order: Number((material && material.sourceOrder) || 0),
    provenance: { activityId: activityId, materialId: materialId },
    selection: model
  };
  var mapped = buildSelectionWorkspaceModel(part, { activityId: activityId });
  if (!mapped.ok) {
    return (
      '<p class="util-support-note" data-selection-invalid="true">' +
      html.escapeHtml(
        (mapped.diagnostic && mapped.diagnostic.message) || "Selection workspace failed."
      ) +
      "</p>"
    );
  }
  return renderSelectionWorkspace(mapped.workspace, Number(part.order) || 0);
}

function renderEmpiricalFigures(material) {
  var interactiveApi = null;
  try {
    interactiveApi = require("./structured-interactive-models");
  } catch (_err) {
    interactiveApi = null;
  }
  var list = material && material.empiricalFigures;
  if (!Array.isArray(list) || !list.length) return "";
  var empirical = require("./structured-empirical-figures");
  return list
    .map(function (fig) {
      if (
        interactiveApi &&
        fig &&
        fig.sourceSpec &&
        String(fig.sourceSpec.kind || "") === "model.interactive"
      ) {
        return interactiveApi.renderInteractiveModel(fig);
      }
      return empirical.renderEmpiricalFigure(fig, function (legacySpec, id) {
        var normalized = expositoryStructured.normalizeScatterplotMaterial(
          { title: legacySpec && legacySpec.title },
          { scatterplot: legacySpec },
          id || "scatterplot",
          "data_table",
          "",
          0
        );
        return normalized ? expositoryStructured.renderScatterplotEvidence(normalized) : "";
      });
    })
    .join("");
}

function renderScatterplotMaterialBody(material) {
  var spMaterial = material && material.scatterplotMaterial;
  var evidenceHtml = spMaterial
    ? expositoryStructured.renderScatterplotEvidence(spMaterial)
    : "";
  var empiricalHtml = renderEmpiricalFigures(material);
  if (material && material.scatterplotFromObjectBody) {
    var parts = [];
    if (spMaterial && spMaterial.context) {
      parts.push(
        '<p class="util-exposition-context">' +
          html.renderMarkdownInline(spMaterial.context) +
          "</p>"
      );
    }
    if (evidenceHtml) parts.push(evidenceHtml);
    if (empiricalHtml) parts.push(empiricalHtml);
    if (spMaterial && spMaterial.readingNote) {
      parts.push(
        '<p class="util-exposition-reading-note">' +
          html.renderMarkdownInline(spMaterial.readingNote) +
          "</p>"
      );
    }
    if (spMaterial && spMaterial.sourceNote) {
      var preparedNote =
        typeof expositoryStructured.prepareLearnerFacingSourceNote === "function"
          ? expositoryStructured.prepareLearnerFacingSourceNote(spMaterial.sourceNote)
          : { learnerFacing: String(spMaterial.sourceNote || "").trim(), reviewerNote: "" };
      if (preparedNote.learnerFacing) {
        parts.push(
          '<p class="util-exposition-source-note">' +
            html.renderMarkdownInline(preparedNote.learnerFacing) +
            "</p>"
        );
      }
      if (preparedNote.reviewerNote) {
        spMaterial._authorFormalNotes = Object.assign(
          {},
          spMaterial._authorFormalNotes && typeof spMaterial._authorFormalNotes === "object"
            ? spMaterial._authorFormalNotes
            : {},
          { source_verification: preparedNote.reviewerNote }
        );
      }
    }
    return parts.join("");
  }
  var mdHtml =
    material && String(material.body || "").trim()
      ? renderMarkdownBody(material, { wrapTables: true })
      : "";
  return mdHtml + evidenceHtml + renderAdditionalScatterplots(material) + empiricalHtml;
}

function renderAdditionalScatterplots(material) {
  var list = material && material.scatterplotMaterials;
  if (!Array.isArray(list) || !list.length) return "";
  return list
    .map(function (sp) {
      return expositoryStructured.renderScatterplotEvidence(sp);
    })
    .join("");
}

function renderMaterialBody(material, options) {
  var type = String(material.type || "");

  if (type === "checklist") {
    return renderChecklistBody(material, options);
  }

  if (type === "modelling_note") {
    return renderModellingNoteBody(material);
  }

  if (type === "task_card") {
    return renderTaskCardBody(material);
  }

  if (type === "selection") {
    return renderSelectionBody(material, options);
  }

  if (
    (material && material.scatterplotMaterial) ||
    (material && material.scatterplotMaterials && material.scatterplotMaterials.length) ||
    (material && material.empiricalFigures && material.empiricalFigures.length)
  ) {
    return renderScatterplotMaterialBody(material);
  }

  if (TABLE_MATERIAL_TYPES[type]) {
    return renderMarkdownBody(material, { wrapTables: true });
  }

  return renderMarkdownBody(material);
}

function renderUnsupportedMaterial(material) {
  return (
    '<article class="util-material-block util-material-unsupported" data-material-id="' +
    html.escapeAttribute(material.id) +
    '" data-material-type="' +
    html.escapeAttribute(material.type) +
    '" data-render-status="unsupported">' +
    '<p class="util-support-note">Unsupported material kind: ' +
    html.escapeHtml(material.type || "unknown") +
    "</p></article>"
  );
}

/**
 * Render one canonical LearnerMaterial without resolving ownership or order.
 *
 * Checklist applicability: type === "checklist" with parsed criteria becomes an
 * interactive self-check fieldset. Checklist-like markdown without criteria stays static.
 *
 * @param {import("./types").LearnerMaterial} material
 * @param {{ activityId?: string, interactiveChecklist?: boolean }} [options]
 * @returns {string}
 */
function renderMaterial(material, options) {
  var opts = options && typeof options === "object" ? options : {};
  var type = String((material && material.type) || "");
  var className = MATERIAL_CLASS_BY_TYPE[type];
  if (!className) return renderUnsupportedMaterial(material || {});
  if (type === "modelling_note") {
    return wrapMaterial(material, className, renderModellingNoteBody(material), {
      omitHeading: true
    });
  }
  var bodyOptions = {
    activityId: opts.activityId,
    interactive: opts.interactiveChecklist !== false,
    revisionAccompaniment: !!opts.revisionAccompaniment
  };
  var bodyHtml = renderMaterialBody(material, bodyOptions);
  var omitHeading =
    (type === "checklist" &&
      bodyOptions.interactive !== false &&
      material.checklist &&
      html.arrayOrEmpty(material.checklist.criteria).length > 0) ||
    (type === "checklist" &&
      material.checklist &&
      material.checklist.mode === "guided_review") ||
    type === "selection";
  return wrapMaterial(material, className, bodyHtml, { omitHeading: omitHeading });
}

module.exports = {
  MATERIAL_CLASS_BY_TYPE: MATERIAL_CLASS_BY_TYPE,
  renderMaterial: renderMaterial
};
