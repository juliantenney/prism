"use strict";



var html = require("./render-html-utils");

var renderMaterial = require("./render-material").renderMaterial;
var renderTableWorkspace = require("./render-table-workspace").renderTableWorkspace;
var parseTemplateSections = require("./parse-template-sections");
var renderOrderingWorkspace =
  require("./render-ordering-workspace").renderOrderingWorkspace;
var renderSelectionWorkspace =
  require("./render-selection-workspace").renderSelectionWorkspace;
var renderVisualAffordance =
  require("./render-visual-affordance").renderVisualAffordanceHook;

var learnerIcons = require("./learner-icon-renderer");
var promptLabels = require("./prompt-labels");
var taskCheckNav = require("./task-check-navigation");
var revisionAccompaniment = require("./revision-criterion-accompaniment");



function renderMarkdownRegion(text) {

  return html.renderMarkdownBlock(text) || html.renderPlainText(text);

}



function escapeFieldAttr(value) {

  return html.escapeAttribute(String(value || ""));

}



function renderCompositionTextItem(item) {

  var text = String((item && item.text) || "").trim();

  if (!text) return "";

  var role = String((item && item.role) || "").trim();

  var sourceField =

    (item && item.sourceRef && item.sourceRef.sourceField) ||

    role ||

    "compositionText";

  var className = "util-composition-framing util-composition-framing--" + role.replace(/_/g, "-");

  var body = renderMarkdownRegion(text);



  if (role === "studyPhase") {

    return (

      '<p class="' +

      className +

      ' util-composition-study-phase" data-source-field="' +

      escapeFieldAttr(sourceField) +

      '">' +

      html.escapeHtml(text) +

      "</p>"

    );

  }



  if (role === "activityPurpose") {

    return (

      '<p class="' +

      className +

      ' util-composition-activity-purpose" data-source-field="' +

      escapeFieldAttr(sourceField) +

      '">' +

      html.renderMarkdownInline(text) +

      "</p>"

    );

  }



  if (role === "activity_preamble") {

    return (

      '<div class="' +

      className +

      ' util-composition-preamble" data-source-field="' +

      escapeFieldAttr(sourceField) +

      '">' +

      body +

      "</div>"

    );

  }



  if (role === "reasoning_orientation") {

    return (

      '<p class="' +

      className +

      ' util-composition-reasoning-orientation" data-source-field="' +

      escapeFieldAttr(sourceField) +

      '">' +

      html.renderMarkdownInline(text) +

      "</p>"

    );

  }



  return (

    '<div class="' +

    className +

    '" data-source-field="' +

    escapeFieldAttr(sourceField) +

    '">' +

    body +

    "</div>"

  );

}



function isArgumentStructureHint(sourceField) {
  return String(sourceField || "").trim() === "argument_structure_hint";
}

function isLabeledOrientationPrompt(sourceField) {
  var field = String(sourceField || "").trim();
  return field === "argument_structure_hint" || field === "intellectual_coherence_bridge";
}

function renderPromptItem(item) {

  var prompt = item && item.prompt;

  var text = String((prompt && prompt.text) || "").trim();

  if (!text) return "";

  var sourceField = String((prompt && prompt.sourceField) || "self_explanation_prompt");

  if (isLabeledOrientationPrompt(sourceField)) {
    var suffix = promptLabels.cssClassSuffixForPromptField(sourceField);
    var promptLabel = promptLabels.labelForPromptField(sourceField);
    var extraClass =
      sourceField === "argument_structure_hint"
        ? " util-composition-argument-structure"
        : " util-composition-coherence-bridge";
    return (
      '<div class="util-pedagogical-guidance util-pedagogical-guidance--' +
      html.escapeAttribute(suffix) +
      extraClass +
      ' util-prose-measure" data-guidance-type="' +
      escapeFieldAttr(sourceField) +
      '" data-source-field="' +
      escapeFieldAttr(sourceField) +
      '">' +
      learnerIcons.renderGuidanceLabel(promptLabel, sourceField) +
      '<div class="util-guidance-body">' +
      html.escapeHtml(text) +
      "</div></div>"
    );
  }

  return (

    '<p class="util-composition-framing util-composition-self-explanation" data-source-field="' +

    escapeFieldAttr(sourceField) +

    '">' +

    html.renderMarkdownInline(text) +

    "</p>"

  );

}



function renderDoInstructionItem(item) {

  var instruction = item && item.instruction;

  if (!instruction) return "";

  return learnerIcons.renderInstructionBlock(instruction);

}



function renderDoExpectedOutputItem(item) {
  var expectedOutput = item && item.expectedOutput;
  if (!expectedOutput) return "";
  var body =
    html.renderMarkdownBlock(expectedOutput.text) ||
    html.renderPlainText(expectedOutput.text);
  return (
    '<div class="util-composition-expected-output util-prose-measure" data-source-field="expected_output">' +
    '<p class="util-composition-subheading">What to produce</p>' +
    body +
    "</div>"
  );
}

function renderLearnInstructionItem(item) {
  var instruction = item && item.instruction;
  if (!instruction) return "";
  var role = String((item && item.role) || "explanation").trim();
  return (
    '<div class="util-composition-learn-item util-composition-learn-item--' +
    html.escapeAttribute(role.replace(/_/g, "-")) +
    '" data-composition-role="' +
    html.escapeAttribute(role) +
    '">' +
    learnerIcons.renderInstructionBlock(instruction) +
    "</div>"
  );
}

function renderOptionalDetailsReveal(innerHtml, reveal) {
  if (!reveal || reveal.mode !== "details") return innerHtml;
  var openAttr = reveal.defaultOpen ? " open" : "";
  var disclosure = String(reveal.studyFlowDisclosure || "").trim();
  var disclosureAttr = disclosure
    ? ' data-study-flow-disclosure="' + html.escapeAttribute(disclosure) + '"'
    : "";
  return (
    '<details class="util-composition-reveal util-prose-measure"' +
    openAttr +
    ' data-reveal-mode="details"' +
    disclosureAttr +
    ">" +
    "<summary>" +
    html.escapeHtml(String(reveal.summary || "Show reference material")) +
    "</summary>" +
    '<div class="util-composition-reveal__body">' +
    innerHtml +
    "</div></details>"
  );
}

function isDeferredVerifiedItem(item) {
  return (
    !!item &&
    item.kind === "material" &&
    !!item.material &&
    String((item.reveal && item.reveal.summary) || "").indexOf("Reveal verified") === 0
  );
}

function renderVerifiedReviewRegion(blocks, activityId) {
  var parts = (Array.isArray(blocks) ? blocks : []).filter(Boolean);
  if (!parts.length) return "";
  var hasResults = false;
  var hasFeedback = false;
  parts.forEach(function (block) {
    if (block.indexOf(">Reveal verified results<") >= 0) hasResults = true;
    if (block.indexOf(">Reveal verified feedback<") >= 0) hasFeedback = true;
  });
  var label = "View verified results / feedback";
  if (hasResults && !hasFeedback) label = "View verified results";
  if (hasFeedback && !hasResults) label = "View verified feedback";
  var panelId = "verified-review-" + taskCheckNav.slugifyActivityId(activityId);
  return (
    '<div class="util-verified-review" data-verified-review>' +
    '<button type="button" class="util-verified-review__toggle" data-verified-review-toggle data-verified-review-label="' +
    html.escapeAttribute(label) +
    '" data-verified-review-back="Back to review" aria-expanded="false" aria-controls="' +
    html.escapeAttribute(panelId) +
    '">' +
    html.escapeHtml(label) +
    "</button>" +
    '<div class="util-verified-review__panel" id="' +
    html.escapeAttribute(panelId) +
    '" data-verified-review-panel>' +
    parts.join("") +
    "</div></div>"
  );
}

function buildVerifiedReviewHtml(composition, activity, renderOptions) {
  if (!composition) return "";
  var blocks = [];
  ["learnMoment", "doMoment", "checkMoment", "transferMoment"].forEach(function (key) {
    var moment = composition[key];
    var items = moment && Array.isArray(moment.items) ? moment.items : [];
    items.forEach(function (item) {
      if (!isDeferredVerifiedItem(item)) return;
      var inner = renderOptionalDetailsReveal(renderMaterial(item.material), item.reveal);
      blocks.push(renderMomentMaterialWithVisualHooks(inner, activity, item, renderOptions));
    });
  });
  return renderVerifiedReviewRegion(blocks, activity && activity.id);
}

var CHECK_SIDEBAR_CLOSE_ICON =
  '<svg class="util-check-sidebar__icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>' +
  "</svg>";

function renderCheckSidebarChrome(activityId) {
  var titleId = taskCheckNav.checkLandmarkId(activityId) + "-sidebar-title";
  return (
    '<div class="util-check-sidebar__chrome">' +
    '<div class="util-check-sidebar__brand">' +
    '<p class="util-check-sidebar__title" id="' +
    html.escapeAttribute(titleId) +
    '">Check your work</p>' +
    '<p class="util-check-sidebar__progress" data-check-sidebar-progress></p>' +
    "</div>" +
    '<button type="button" class="util-check-sidebar__close" data-check-sidebar-close aria-label="Close check your work">' +
    CHECK_SIDEBAR_CLOSE_ICON +
    '<span class="util-check-sidebar__sr">Close check your work</span>' +
    "</button></div>"
  );
}

function renderCheckSidebarLaunch(activityId, activityTitle) {
  var checkId = taskCheckNav.checkLandmarkId(activityId);
  var title = String(activityTitle || "").trim();
  var ariaLabel = title ? "Check your work: " + title : "Check your work";
  return (
    '<p class="util-check-sidebar-launch">' +
    '<a class="util-check-sidebar-launch__control" href="#' +
    html.escapeAttribute(checkId) +
    '" data-check-sidebar-open aria-controls="' +
    html.escapeAttribute(checkId) +
    '" aria-expanded="false" aria-label="' +
    html.escapeAttribute(ariaLabel) +
    '">Check your work</a></p>'
  );
}

function renderLearnMaterialItem(item) {
  if (!item || !item.material) return "";
  var role = String((item && item.role) || "explanation").trim();
  return (
    '<div class="util-composition-learn-item util-composition-learn-item--' +
    html.escapeAttribute(role.replace(/_/g, "-")) +
    '" data-composition-role="' +
    html.escapeAttribute(role) +
    '">' +
    renderOptionalDetailsReveal(renderMaterial(item.material), item.reveal) +
    "</div>"
  );
}

function renderCheckInstructionItem(item) {
  var instruction = item && item.instruction;
  if (!instruction) return "";
  return learnerIcons.renderInstructionBlock(instruction);
}

function renderCheckMaterialItem(item, activityId, renderOptions) {
  if (!item || !item.material) return "";
  var opts = renderOptions && typeof renderOptions === "object" ? renderOptions : {};
  var materialHtml = renderMaterial(item.material, {
    activityId: activityId,
    revisionAccompaniment: !!opts.taskCheckNav
  });
  return renderOptionalDetailsReveal(materialHtml, item.reveal);
}



function renderCoveredMaterialShell(material, residualBody) {
  if (!material) return "";
  var title = String(material.title || "").trim();
  var heading = title
    ? '<p class="util-material-heading util-composition-subheading">' +
      html.escapeHtml(title) +
      "</p>"
    : "";
  var residual = String(residualBody || "").trim();
  return (
    '<article class="util-material-block util-material-block--response-composed util-prose-measure" data-material-id="' +
    html.escapeAttribute(String(material.id || "")) +
    '" data-material-type="' +
    html.escapeAttribute(String(material.type || "")) +
    '" data-response-composed="true">' +
    heading +
    (residual ? html.renderMarkdownBlock(residual) : "") +
    "</article>"
  );
}

function isCoveredTemplateMaterial(material) {
  return (
    !!material &&
    String(material.type || "")
      .trim()
      .toLowerCase() === "template"
  );
}

function renderCoveredMaterialIfNeeded(material) {
  if (!material) return "";
  var coveredType = String(material.type || "")
    .trim()
    .toLowerCase();
  // Selection/decision titles render inside the interactive workspace unit.
  if (coveredType === "selection" || coveredType === "decision") return "";
  if (coveredType === "template") {
    // A template's response sections are realised as workspaces. When nothing but the
    // title would remain, the shell is an orphaned heading — suppress it. Content the
    // sections did not consume (e.g. an introduction before the first response label)
    // is kept beneath the title.
    var residual = parseTemplateSections.templateResidualBody(material.body);
    if (!residual) return "";
    return renderCoveredMaterialShell(material, residual);
  }
  return renderCoveredMaterialShell(material);
}

/**
 * Covered-material output for a moment item. Visual-affordance hooks attached to the
 * material are preserved even when the covered template shell itself is suppressed.
 */
function renderCoveredMaterialItem(item, activity, renderOptions) {
  var materialHtml = renderCoveredMaterialIfNeeded(item.material);
  if (!materialHtml && !isCoveredTemplateMaterial(item.material)) return "";
  return renderMomentMaterialWithVisualHooks(materialHtml, activity, item, renderOptions);
}

function resolveWorkspaceList(moment) {
  if (!moment) return [];
  if (Array.isArray(moment.workspaces) && moment.workspaces.length) {
    return moment.workspaces;
  }
  if (moment.workspace) return [moment.workspace];
  return [];
}

function resolveMomentItemVisualHooks(activity, item) {
  if (!activity || !item || item.kind !== "material" || !item.material) {
    return { before: null, after: null };
  }
  var materialId = String(item.material.id || "").trim();
  if (!materialId) return { before: null, after: null };
  var beatFunction =
    item.sourceRef && item.sourceRef.beatFunction
      ? String(item.sourceRef.beatFunction || "").trim()
      : "";
  var beats = Array.isArray(activity.beats) ? activity.beats : [];
  var bi;
  for (bi = 0; bi < beats.length; bi += 1) {
    var beat = beats[bi];
    if (!beat) continue;
    if (beatFunction && String(beat.sourceFunction || "").trim() !== beatFunction) continue;
    var sequence = Array.isArray(beat.contentSequence) ? beat.contentSequence : [];
    var si;
    for (si = 0; si < sequence.length; si += 1) {
      var entry = sequence[si];
      if (!entry || entry.kind !== "material" || !entry.material) continue;
      if (String(entry.material.id || "").trim() !== materialId) continue;
      return {
        before: entry.visualAffordanceBefore || null,
        after: entry.visualAffordanceAfter || null
      };
    }
  }
  return { before: null, after: null };
}

function renderMomentMaterialWithVisualHooks(materialHtml, activity, item, renderOptions) {
  var hooks = resolveMomentItemVisualHooks(activity, item);
  var beforeHtml = hooks.before ? renderVisualAffordance(hooks.before, renderOptions) : "";
  var afterHtml = hooks.after ? renderVisualAffordance(hooks.after, renderOptions) : "";
  return beforeHtml + materialHtml + afterHtml;
}

function workspaceCoversPromptField(workspaceList, sourceField) {
  var field = String(sourceField || "").trim();
  if (!field) return false;
  return (Array.isArray(workspaceList) ? workspaceList : []).some(function (workspace) {
    if (!workspace) return false;
    if (field === "transfer_or_application_task") {
      return (
        workspace.sourceKind === "transfer_prompt" ||
        workspace.sourceId === "transfer_or_application_task" ||
        (workspace.sourceKind === "task_step" && /transfer/i.test(String(workspace.responseLabel || "")))
      );
    }
    if (/reflect/i.test(field)) {
      return (
        workspace.sourceKind === "reflection_prompt" ||
        (workspace.sourceKind === "task_step" && /reflect/i.test(String(workspace.responseLabel || "")))
      );
    }
    return workspace.sourceId === field;
  });
}

function workspaceCoversMaterial(workspaceList, material) {
  if (!material) return false;
  var materialId = String(material.id || "");
  var materialType = String(material.type || "");
  return (Array.isArray(workspaceList) ? workspaceList : []).some(function (workspace) {
    if (!workspace || !materialId) return false;
    var sourceId = String(workspace.sourceId || "");
    if (materialType === "transfer_prompt" && workspace.sourceKind === "transfer_prompt") {
      return sourceId === materialId || sourceId === "transfer_or_application_task";
    }
    if (materialType === "template" && workspace.sourceKind === "template_section") {
      return sourceId.indexOf(materialId) === 0;
    }
    if (materialType === "prompt_set" && workspace.sourceKind === "prompt_item") {
      return sourceId.indexOf(materialId) === 0;
    }
    if (
      (materialType === "selection" || materialType === "decision") &&
      workspace.sourceKind === "selection"
    ) {
      // Exact match, or expanded multi-question rows (materialId-q1, materialId-q2, …).
      return sourceId === materialId || sourceId.indexOf(materialId + "-q") === 0;
    }
    return false;
  });
}

function workspaceSourceFieldAttr(workspace) {
  if (!workspace) return "";
  if (workspace.sourceKind === "transfer_prompt" || workspace.sourceId === "transfer_or_application_task") {
    return ' data-source-field="transfer_or_application_task"';
  }
  if (workspace.sourceKind === "reflection_prompt") {
    return ' data-source-field="reflection_prompt"';
  }
  return "";
}

function renderLearnerWorkspace(workspace, activityId, options) {
  if (!workspace) return "";

  var opts = options && typeof options === "object" ? options : {};
  var capability = String(workspace.capability || "text_entry");

  if (capability === "ordering") {
    return renderOrderingWorkspace(workspace);
  }

  if (
    capability === "single_select" ||
    capability === "multi_select" ||
    capability === "matching"
  ) {
    var selectionIndex =
      opts.selectionOrdinal != null
        ? Math.max(0, Number(opts.selectionOrdinal) - 1)
        : Number(workspace.order) || 0;
    return renderSelectionWorkspace(workspace, selectionIndex);
  }

  if (capability !== "text_entry") {
    return (
      '<div class="util-learner-workspace util-learner-workspace--unsupported" data-workspace-capability="' +
      html.escapeAttribute(capability) +
      '"><p class="util-support-note">Unsupported learner workspace capability: ' +
      html.escapeHtml(capability) +
      "</p></div>"
    );
  }

  var stepNumber = Number(workspace.sourceStepNumber);
  var partSlug = String(workspace.responsePartId || "step-" + stepNumber)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  // Explicit artefact workspace ids (shared constructed-text contract) win over
  // activity-scoped defaults so Journal / handoff can resolve stably.
  var explicitWorkspaceId = String(workspace.workspaceId || "").trim();
  var fieldId =
    explicitWorkspaceId ||
    "learner-workspace-" +
      String(activityId || "activity")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase() +
      "-" +
      partSlug;

  var guidance = String(workspace.guidance || "").trim();
  var responseLabel = String(workspace.responseLabel || "Record your response").trim();
  var promptText = String(workspace.prompt || workspace.instruction || "").trim();
  var showPrompt =
    promptText &&
    promptText !== responseLabel &&
    !new RegExp("^" + responseLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i").test(promptText);

  var guidanceHtml =
    guidance && !opts.omitGuidance
      ? '<p class="util-learner-workspace__note">' + html.escapeHtml(guidance) + "</p>"
      : "";
  // S78-T-055: transfer (and other multi-line) workspace prompts need block Markdown —
  // inline-in-<p> leaves ### headings and lists as literal collapsed prose.
  var sourceKind = String(workspace.sourceKind || "").trim();
  var useBlockPrompt =
    sourceKind === "transfer_prompt" ||
    sourceKind === "reflection_prompt" ||
    /\n/.test(promptText) ||
    /^#{1,6}\s/m.test(promptText) ||
    /^\s*[-*+]\s+/m.test(promptText) ||
    /^\s*\d+[\.)]\s+/m.test(promptText);
  var promptHtml = "";
  if (showPrompt) {
    if (useBlockPrompt) {
      promptHtml =
        '<div class="util-learner-workspace__prompt util-learner-workspace__prompt--block" id="' +
        html.escapeAttribute(fieldId + "-desc") +
        '">' +
        (html.renderMarkdownBlock(promptText) || html.renderPlainText(promptText)) +
        "</div>";
    } else {
      promptHtml =
        '<p class="util-learner-workspace__prompt" id="' +
        html.escapeAttribute(fieldId + "-desc") +
        '">' +
        html.renderMarkdownInline(promptText) +
        "</p>";
    }
  }

  var rows = Number(workspace.rows) > 0 ? Number(workspace.rows) : 6;
  var inputModality =
    String(workspace.inputModality || "text").trim() === "math" ? "math" : "text";
  var labelId = fieldId + "-label";
  var omitMathHints = opts.omitMathHints === true;
  var hintId = String(opts.mathHintId || "").trim() || fieldId + "-math-hint";
  var instructionHasParagraphBreaks = /\n\s*\n/.test(responseLabel);
  var instructionHtml = "";
  if (instructionHasParagraphBreaks) {
    // Block Markdown cannot live inside <label> (phrasing-only). Keep accessible naming via aria-labelledby.
    instructionHtml =
      '<div class="util-composition-subheading util-learner-workspace__label util-learner-workspace__instruction" id="' +
      html.escapeAttribute(labelId) +
      '">' +
      (html.renderMarkdownBlock(responseLabel) || html.renderPlainText(responseLabel)) +
      "</div>";
  } else {
    instructionHtml =
      '<label class="util-composition-subheading util-learner-workspace__label" id="' +
      html.escapeAttribute(labelId) +
      '" for="' +
      html.escapeAttribute(fieldId) +
      '">' +
      html.renderMarkdownInline(responseLabel) +
      "</label>";
  }
  var describedByIds = [];
  if (showPrompt) describedByIds.push(fieldId + "-desc");
  if (inputModality === "math" && !omitMathHints) describedByIds.push(hintId);
  else if (inputModality === "math" && String(opts.mathHintId || "").trim()) {
    describedByIds.push(String(opts.mathHintId).trim());
  }
  var describedByAttr =
    describedByIds.length > 0
      ? ' aria-describedby="' + html.escapeAttribute(describedByIds.join(" ")) + '"'
      : "";
  var labelledByAttr = instructionHasParagraphBreaks
    ? ' aria-labelledby="' + html.escapeAttribute(labelId) + '"'
    : inputModality === "math"
      ? ' aria-labelledby="' + html.escapeAttribute(labelId) + '"'
      : "";

  var mathEntryAttrs =
    inputModality === "math"
      ? ' data-input-modality="math" data-math-entry="true" data-math-field-id="' +
        html.escapeAttribute(fieldId) +
        '" data-math-label-id="' +
        html.escapeAttribute(labelId) +
        '"'
      : "";
  var mathEntryClass = inputModality === "math" ? " util-learner-workspace--math-entry" : "";

  var mathHintsHtml = "";
  if (inputModality === "math" && !omitMathHints) {
    mathHintsHtml =
      '<p class="util-math-entry__hint" id="' +
      html.escapeAttribute(hintId) +
      '">Enter your mathematical expression. Use the maths keyboard for symbols and structures.</p>' +
      '<p class="util-math-entry__hint util-math-entry__hint--fallback-only">If the maths editor is unavailable, enter mathematical notation in this field.</p>';
  }

  var inputHtml =
    inputModality === "math"
      ? '<div class="util-math-entry" data-math-entry-root>' +
        '<div class="util-math-entry__mount" data-math-entry-mount hidden></div>' +
        '<textarea class="util-learner-workspace__input util-learner-workspace__input--canonical" id="' +
        html.escapeAttribute(fieldId) +
        '" name="' +
        html.escapeAttribute(fieldId) +
        '" rows="' +
        html.escapeAttribute(rows) +
        '"' +
        labelledByAttr +
        describedByAttr +
        "></textarea>" +
        mathHintsHtml +
        "</div>"
      : '<textarea class="util-learner-workspace__input" id="' +
        html.escapeAttribute(fieldId) +
        '" name="' +
        html.escapeAttribute(fieldId) +
        '" rows="' +
        html.escapeAttribute(rows) +
        '"' +
        labelledByAttr +
        describedByAttr +
        "></textarea>";

  return (
    '<div class="util-learner-workspace util-prose-measure' +
    mathEntryClass +
    '" data-workspace-step="' +
    html.escapeAttribute(stepNumber) +
    '" data-workspace-capability="' +
    html.escapeAttribute(capability) +
    '" data-workspace-kind="text_entry" data-workspace-id="' +
    html.escapeAttribute(fieldId) +
    '" data-response-part-id="' +
    html.escapeAttribute(String(workspace.responsePartId || "")) +
    '"' +
    workspaceSourceFieldAttr(workspace) +
    mathEntryAttrs +
    ">" +
    instructionHtml +
    promptHtml +
    inputHtml +
    guidanceHtml +
    "</div>"
  );
}

function isSelectionCapability(capability) {
  return (
    capability === "single_select" ||
    capability === "multi_select" ||
    capability === "matching"
  );
}

function renderWorkspaceGroup(workspaces, activityId, options) {
  var list = Array.isArray(workspaces) ? workspaces : [];
  if (!list.length) return "";

  var selectionCount = list.filter(function (workspace) {
    return isSelectionCapability(String((workspace && workspace.capability) || ""));
  }).length;
  var decisionGridClass =
    selectionCount >= 2 ? " util-practice-decision-grid" : "";

  if (list.length === 1) {
    var singleOpts = Object.assign({}, options || {});
    if (isSelectionCapability(String((list[0] && list[0].capability) || ""))) {
      singleOpts.selectionOrdinal = 1;
      singleOpts.selectionCount = 1;
    }
    return renderLearnerWorkspace(list[0], activityId, singleOpts);
  }

  var mathWorkspaceCount = list.filter(function (workspace) {
    return (
      String((workspace && workspace.inputModality) || "")
        .trim()
        .toLowerCase() === "math"
    );
  }).length;
  var sharedMathHintId = "";
  if (mathWorkspaceCount > 1) {
    sharedMathHintId =
      "learner-math-hint-" +
      String(activityId || "activity")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase();
  }

  var selectionOrdinal = 0;
  var mathOrdinal = 0;
  var inner = list
    .map(function (workspace) {
      var nextOpts = Object.assign({}, options || {}, { omitGuidance: true });
      if (isSelectionCapability(String((workspace && workspace.capability) || ""))) {
        selectionOrdinal += 1;
        nextOpts.selectionOrdinal = selectionOrdinal;
        nextOpts.selectionCount = selectionCount;
      }
      if (
        sharedMathHintId &&
        String((workspace && workspace.inputModality) || "")
          .trim()
          .toLowerCase() === "math"
      ) {
        mathOrdinal += 1;
        nextOpts.mathHintId = sharedMathHintId;
        // Present shared maths-editor guidance once for the field group.
        nextOpts.omitMathHints = mathOrdinal > 1;
      }
      return renderLearnerWorkspace(workspace, activityId, nextOpts);
    })
    .join("");

  var guidance = String((list[0] && list[0].guidance) || "").trim();
  var guidanceHtml = guidance
    ? '<p class="util-learner-response-group__note">' + html.escapeHtml(guidance) + "</p>"
    : "";

  return (
    '<div class="util-learner-response-group util-prose-measure' +
    decisionGridClass +
    '" data-practice-selection-group="' +
    (selectionCount >= 2 ? "true" : "false") +
    '">' +
    guidanceHtml +
    inner +
    "</div>"
  );
}



/**

 * Render one composed Orient moment as a single learner-facing section.

 *

 * @param {import("./types").CompositionMoment} moment

 * @param {string} activityId

 * @returns {string}

 */

function renderOrientMoment(moment, activityId, activity, renderOptions) {

  if (!moment || moment.kind !== "orient") return "";

  var items = Array.isArray(moment.items) ? moment.items : [];

  if (!items.length) return "";



  var body = items

    .map(function (item) {

      if (!item || !item.kind) return "";

      if (item.kind === "compositionText") return renderCompositionTextItem(item);

      if (item.kind === "prompt") return renderPromptItem(item);

      if (item.kind === "instruction") return renderLearnInstructionItem(item);

      if (item.kind === "material") {
        var materialHtml;
        if (item.tableWorkspace) {
          materialHtml = renderTableWorkspace(item.material, activityId, { omitGuidance: true });
        } else {
          materialHtml = renderLearnMaterialItem(item);
        }
        return renderMomentMaterialWithVisualHooks(materialHtml, activity, item, renderOptions);
      }

      return "";

    })

    .filter(Boolean)

    .join("");



  if (!String(body || "").trim()) return "";



  return (

    '<section class="util-composition-moment util-composition-moment--orient util-prose-measure" data-composition-moment="orient" data-activity-id="' +

    html.escapeAttribute(activityId) +

    '">' +

    '<div class="util-composition-moment__body">' +

    body +

    "</div></section>"

  );

}



/**

 * Render one composed Do moment as a single learner-facing section.

 *

 * @param {import("./types").CompositionMoment} moment

 * @param {string} activityId

 * @returns {string}

 */

function renderDoMoment(moment, activityId, activity, renderOptions) {
  if (!moment || moment.kind !== "do") return "";

  var items = Array.isArray(moment.items) ? moment.items : [];
  if (!items.length) return "";

  var workspaceList = resolveWorkspaceList(moment);
  var hasTextWorkspace = workspaceList.length > 0;

  var body = items
    .map(function (item) {
      if (!item || !item.kind) return "";

      if (item.kind === "prompt") {
        if (isArgumentStructureHint(item.prompt && item.prompt.sourceField)) {
          return "";
        }
        if (workspaceCoversPromptField(workspaceList, item.prompt && item.prompt.sourceField)) {
          return "";
        }
        return renderPromptItem(item);
      }

      if (item.kind === "instruction") return renderDoInstructionItem(item);

      if (item.kind === "material" && item.material) {
        if (isDeferredVerifiedItem(item)) return "";
        var materialHtml;
        if (item.tableWorkspace) {
          materialHtml = renderTableWorkspace(item.material, activityId, {
            omitGuidance: hasTextWorkspace
          });
          return renderMomentMaterialWithVisualHooks(materialHtml, activity, item, renderOptions);
        }
        if (workspaceCoversMaterial(workspaceList, item.material)) {
          return renderCoveredMaterialItem(item, activity, renderOptions);
        }
        materialHtml = renderOptionalDetailsReveal(
          renderMaterial(item.material),
          item.reveal
        );
        return renderMomentMaterialWithVisualHooks(materialHtml, activity, item, renderOptions);
      }

      if (item.kind === "expectedOutput") return "";

      return "";
    })
    .filter(Boolean)
    .join("");

  var argumentHintsHtml = items
    .filter(function (item) {
      return (
        item &&
        item.kind === "prompt" &&
        isArgumentStructureHint(item.prompt && item.prompt.sourceField) &&
        !workspaceCoversPromptField(workspaceList, item.prompt && item.prompt.sourceField)
      );
    })
    .map(renderPromptItem)
    .filter(Boolean)
    .join("");

  var expectedOutputHtml = items
    .filter(function (item) {
      return item && item.kind === "expectedOutput";
    })
    .map(renderDoExpectedOutputItem)
    .filter(Boolean)
    .join("");

  var workspacesHtml = renderWorkspaceGroup(workspaceList, activityId, {
    omitGuidance: false
  });

  if (
    !String(body || "").trim() &&
    !argumentHintsHtml &&
    !expectedOutputHtml &&
    !workspacesHtml
  ) {
    return "";
  }

  // Guidance before response: authored task flow → EO → structure hint → text workspaces.
  // Manual UX (S81-T-008): do NOT emit Task → Check shortcut — linear flow already reaches Check.
  var opts = renderOptions && typeof renderOptions === "object" ? renderOptions : {};
  var enableTaskCheckNav = !!opts.taskCheckNav;
  var checkLaunchHtml = opts.checkSidebar
    ? renderCheckSidebarLaunch(activityId, activity && activity.title)
    : "";
  var taskId = taskCheckNav.taskLandmarkId(activityId);
  var taskHeadingId = taskId + "-heading";
  var revisionHostHtml = enableTaskCheckNav
    ? revisionAccompaniment.renderRevisionGuidanceHost(activityId, html)
    : "";

  return (
    '<section class="util-composition-moment util-composition-moment--do util-prose-measure" id="' +
    html.escapeAttribute(taskId) +
    '" data-composition-moment="do" data-activity-id="' +
    html.escapeAttribute(activityId) +
    '" aria-labelledby="' +
    html.escapeAttribute(taskHeadingId) +
    '">' +
    '<h3 class="util-composition-moment-heading" id="' +
    html.escapeAttribute(taskHeadingId) +
    '" tabindex="-1">Your task</h3>' +
    revisionHostHtml +
    '<div class="util-composition-moment__body">' +
    body +
    expectedOutputHtml +
    argumentHintsHtml +
    workspacesHtml +
    checkLaunchHtml +
    "</div></section>"
  );
}

/**
 * Render one composed Check moment as a single learner-facing section.
 *
 * @param {import("./types").CompositionMoment} moment
 * @param {string} activityId
 * @returns {string}
 */
function renderCheckMoment(moment, activityId, activity, renderOptions) {
  if (!moment || moment.kind !== "check") return "";
  var items = Array.isArray(moment.items) ? moment.items : [];
  if (!items.length) return "";

  var workspaceList = resolveWorkspaceList(moment);

  var body = items
    .map(function (item) {
      if (!item || !item.kind) return "";
      if (item.kind === "instruction") return renderCheckInstructionItem(item);
      if (item.kind === "material") {
        if (isDeferredVerifiedItem(item)) return "";
        var materialHtml;
        if (workspaceCoversMaterial(workspaceList, item.material)) {
          return renderCoveredMaterialItem(item, activity, renderOptions);
        }
        materialHtml = renderCheckMaterialItem(item, activityId, renderOptions);
        return renderMomentMaterialWithVisualHooks(materialHtml, activity, item, renderOptions);
      }
      if (item.kind === "prompt") {
        if (workspaceCoversPromptField(workspaceList, item.prompt && item.prompt.sourceField)) {
          return "";
        }
        return renderPromptItem(item);
      }
      return "";
    })
    .filter(Boolean)
    .join("");

  var optsEarly = renderOptions && typeof renderOptions === "object" ? renderOptions : {};
  var verifiedHtml = String(optsEarly.verifiedReviewHtml || "");
  if (!String(body || "").trim() && !workspaceList.length && !verifiedHtml) return "";

  var guidance = String(moment.learnerGuidance || "").trim();
  var guidanceHtml = guidance
    ? '<p class="util-composition-check-guidance">' + html.escapeHtml(guidance) + "</p>"
    : "";

  var workspacesHtml = renderWorkspaceGroup(workspaceList, activityId, { omitGuidance: false });

  var opts = renderOptions && typeof renderOptions === "object" ? renderOptions : {};
  var enableTaskCheckNav = !!opts.taskCheckNav;
  var activityTitle = activity && activity.title != null ? String(activity.title) : "";
  var checkId = taskCheckNav.checkLandmarkId(activityId);
  var checkHeadingId = checkId + "-heading";
  var checkNavHtml = enableTaskCheckNav
    ? taskCheckNav.renderCheckToTaskNavLink(activityId, activityTitle, html)
    : "";
  var sidebarAttr = opts.checkSidebar ? ' data-check-sidebar="available"' : "";
  var closeHtml = opts.checkSidebar ? renderCheckSidebarChrome(activityId) : "";
  if (verifiedHtml) opts.verifiedReviewConsumed = true;

  return (
    '<section class="util-composition-moment util-composition-moment--check util-prose-measure" id="' +
    html.escapeAttribute(checkId) +
    '" data-composition-moment="check" data-activity-id="' +
    html.escapeAttribute(activityId) +
    '"' +
    sidebarAttr +
    ' aria-labelledby="' +
    html.escapeAttribute(checkHeadingId) +
    '">' +
    closeHtml +
    '<h3 class="util-composition-moment-heading" id="' +
    html.escapeAttribute(checkHeadingId) +
    '">Check your response</h3>' +
    checkNavHtml +
    '<div class="util-composition-moment__body">' +
    guidanceHtml +
    body +
    workspacesHtml +
    verifiedHtml +
    "</div></section>"
  );
}

function renderTransferMoment(moment, activityId, activity, renderOptions) {
  if (!moment || moment.kind !== "transfer") return "";
  var items = Array.isArray(moment.items) ? moment.items : [];
  var workspaceList = resolveWorkspaceList(moment);

  var body = items
    .map(function (item) {
      if (!item || !item.kind) return "";
      if (item.kind === "instruction") return renderCheckInstructionItem(item);
      if (item.kind === "material") {
        if (isDeferredVerifiedItem(item)) return "";
        var materialHtml;
        if (workspaceCoversMaterial(workspaceList, item.material)) {
          return renderCoveredMaterialItem(item, activity, renderOptions);
        }
        materialHtml = renderCheckMaterialItem(item, activityId, renderOptions);
        return renderMomentMaterialWithVisualHooks(materialHtml, activity, item, renderOptions);
      }
      if (item.kind === "prompt") {
        if (workspaceCoversPromptField(workspaceList, item.prompt && item.prompt.sourceField)) {
          return "";
        }
        return renderPromptItem(item);
      }
      return "";
    })
    .filter(Boolean)
    .join("");

  if (!String(body || "").trim() && !workspaceList.length) return "";

  var workspacesHtml = renderWorkspaceGroup(workspaceList, activityId, { omitGuidance: false });

  return (
    '<section class="util-composition-moment util-composition-moment--transfer util-prose-measure" data-composition-moment="transfer" data-activity-id="' +
    html.escapeAttribute(activityId) +
    '">' +
    '<h3 class="util-composition-moment-heading">Transfer your learning</h3>' +
    '<div class="util-composition-moment__body">' +
    body +
    workspacesHtml +
    "</div></section>"
  );
}

/**
 * Render one composed Learn moment as a single learner-facing section.
 *
 * @param {import("./types").CompositionMoment} moment
 * @param {string} activityId
 * @returns {string}
 */
function renderLearnMoment(moment, activityId, activity, renderOptions) {
  if (!moment || moment.kind !== "learn") return "";
  var items = Array.isArray(moment.items) ? moment.items : [];
  if (!items.length) return "";

  var body = items
    .map(function (item) {
      if (!item || !item.kind) return "";
      if (item.kind === "instruction") return renderLearnInstructionItem(item);
      if (item.kind === "material") {
        if (isDeferredVerifiedItem(item)) return "";
        return renderMomentMaterialWithVisualHooks(
          renderLearnMaterialItem(item),
          activity,
          item,
          renderOptions
        );
      }
      return "";
    })
    .filter(Boolean)
    .join("");

  if (!String(body || "").trim()) return "";

  return (
    '<section class="util-composition-moment util-composition-moment--learn util-prose-measure" data-composition-moment="learn" data-activity-id="' +
    html.escapeAttribute(activityId) +
    '">' +
    '<h3 class="util-composition-moment-heading">Explore the idea</h3>' +
    '<div class="util-composition-moment__body">' +
    body +
    "</div></section>"
  );
}

module.exports = {
  renderOrientMoment: renderOrientMoment,
  renderLearnMoment: renderLearnMoment,
  renderDoMoment: renderDoMoment,
  renderCheckMoment: renderCheckMoment,
  renderTransferMoment: renderTransferMoment,
  renderLearnerWorkspace: renderLearnerWorkspace,
  renderWorkspaceGroup: renderWorkspaceGroup,
  resolveWorkspaceList: resolveWorkspaceList,
  buildVerifiedReviewHtml: buildVerifiedReviewHtml
};


