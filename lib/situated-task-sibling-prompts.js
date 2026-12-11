/**
 * Sprint 92 Gate 8 Slice 1 — Situated Task sibling prompt bodies.
 * Product-specific predetermined pipeline: Situation → Activity → Support → Learning Return → Design Page.
 * Grounded in S92-D02–D08. Continuous conversation across all five stages.
 */

(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.PrismSituatedTaskSiblingPrompts = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var RUNNER_FOOTER = function (stepN, outputName) {
    return [
      "",
      "Finish the artefact in your main answer; do not include the machine artefact name inside that body.",
      "Authoritative completion override: even if any copied core prompt text says 'return only' the artefact body, you must still append the runner completion footer line after the artefact.",
      "At the end of your answer, restate the final output on a separate line, prefixed with 'STEP N OUTPUT:'.",
      "After the artefact content is complete, exit any markdown or fenced code output and place the completion line as plain conversational text outside the artefact block. The STEP line is a runner status/footer only, not part of the markdown artefact body.",
      "Do not emit any placeholder footer form. Use the exact literal line below, verbatim:",
      "STEP " + stepN + " OUTPUT: " + outputName,
      "Pipeline completion rule: after you emit the required artefact and the exact runner footer line, stop immediately. Do not ask follow-up questions and do not offer optional next steps."
    ].join("\n");
  };

  var TEMPLATES = {
    situation:
      "{{ORIGINAL_BRIEF}}\n\nYou are establishing the Situation for a Situated Task.\n\nA Situated Task enables learning through purposeful activity undertaken by the learner in an authentic or situated context, where carrying out the activity itself is the principal learning vehicle.\n\nYour job at this stage is to determine WHY situated activity is educationally warranted here and what authentic circumstances the design must work within.\n\nDo not write the learner-facing task yet.\nDo not invent Interactive activities, Expository exposition sections, or Assessment Pack components.\nDo not design the Design Page JSON yet.\n\nCORE QUESTION\n\nWhat learning needs to happen through action, and in what real circumstances will that action occur?\n\nREASON ABOUT\n\n1. INTENDED LEARNING\nWhat capability, understanding or change is this Situated Task intended to develop?\n\n2. LEARNER AND CONTEXT\nWhat is educationally significant about these learners and the setting in which they will act?\n\n3. AUTHENTIC / SITUATED OPPORTUNITY\nWhat real opportunity for purposeful action exists (investigation, observation, evidence gathering, bounded testing, workplace enquiry, field/studio activity, appropriate practice, or similar)?\n\n4. PEOPLE, PRACTICES, RESOURCES, EVIDENCE\nWhat people, practices, resources or evidence are potentially involved?\n\n5. CONSTRAINTS\nWhat practical, ethical, access, authority, privacy or other constraints already shape what is possible? When an authoritative Duration is supplied in workflow parameters, treat that learner-time allocation as an essential practical constraint on what action, evidence gathering, and recording can realistically be undertaken.\n\n6. PRECEDING / SUBSEQUENT LEARNING AND EDUCATIONAL HANDOFFS\nWhere COMMISSION SPECIFICATION, LEARNING JOURNEY CONTEXT, or EDUCATIONAL DEPENDENCIES are present in the brief, treat explicit dependencies on earlier Learning Journey experiences as authoritative educational handoffs.\n- Identify what prior learner artefact/input the later experience requires (e.g. investigation question and plan designed previously).\n- Determine what THIS Situated Task must establish itself versus what must be brought forward from the earlier experience.\n- Do not absorb or redo learning work the journey assigns to the earlier experience merely to make this product locally self-contained.\n- Do not assume PRISM can access the learner's prior responses at runtime — there is no automatic learner-state transfer.\nWhere no such commission/journey dependency is present (standalone creation), this product must establish everything the learner needs to undertake it.\nWhere subsequent learning is indicated, note what this experience must prepare for reconnection.\n\n7. PRINCIPAL LEARNING VEHICLE\nWhy is carrying out the activity itself the appropriate principal learning vehicle here?\n\nPRODUCT-BOUNDARY CHALLENGE\n\nDo not dutifully manufacture a Situated Task when the educational centre of gravity properly belongs to a sibling product:\n- substantive learning principally through explanation / representation → Expository;\n- learning principally mediated by a deliberately designed / facilitated experience → Interactive;\n- principal job is eliciting interpretable evidence of capability → Assessment Pack.\n\nIf the brief is a mismatch, state that clearly and stop short of inventing a situated product.\n\nOUTPUT\n\nProduce a self-contained document headed:\n\nSITUATION\n\nIt must be sufficiently explicit that the next stage can design the Activity without repeating this analysis.\n\nDo not produce the Activity, Support, Learning Return or Design Page." +
      RUNNER_FOOTER(1, "situated_situation"),

    activity:
      "You are designing the Activity for a Situated Task.\n\nYou have been given an authoritative SITUATION produced earlier in this same continuous conversation.\n\nTreat that Situation as authoritative. Do not silently replace or redo its decisions.\n\nYour job at this stage is to design the substantive purposeful activity the learner will actually undertake.\n\nCORE QUESTION\n\nWhat should the learner actually undertake so that doing it develops the intended learning?\n\nRESOLVE\n\n1. SUBSTANTIVE LEARNER ACTION\nWhat must the learner actually do in THIS experience?\n\n2. CONTEXT\nIn what authentic or situated circumstances does this happen?\n\n3. SCOPE\nWhat bounds keep the activity purposeful and feasible?\n\n4. LEARNER AGENCY\nWhat meaningful decisions, encounters, observations or judgements remain with the learner?\n\n5. PARTICIPATION / ENCOUNTERS\nWhere relevant, who or what does the learner encounter?\n\n6. EFFORT / STOPPING\nWhere relevant, what effort is expected and what useful stopping conditions apply? When an authoritative Duration is supplied in workflow parameters, calibrate the task scope, encounters, evidence inspection, and stopping conditions so the complete experience (including bringing forward and recording) is realistically achievable within that allocation without fixed quotas or arbitrary word-count caps.\n\n7. LEARNER-OWNED WORK\nExplicitly identify what substantive work must remain learner-owned so PRISM does not take over the learning.\n\n8. EXPLICIT PRIOR-EXPERIENCE HANDOFF (when Situation / commission context declares one)\nIf an earlier Learning Journey experience owns designing a required artefact (question, plan, etc.), design THIS activity as carrying out / using that prior work — not as redesigning it. State what the learner must bring forward. Do not invent runtime transfer of prior responses.\n\nDo not introduce fixed activity subtypes.\nDo not script away the authentic decisions, encounters, observations or variation through which learning is intended to occur.\nDo not design Support controls first and squeeze an activity into them.\nDo not produce Design Page JSON.\n\nOUTPUT\n\nProduce a self-contained document headed:\n\nACTIVITY\n\nIt must be sufficiently explicit that Support and Learning Return can be designed from it." +
      RUNNER_FOOTER(2, "situated_activity"),

    support:
      "You are designing the Support for a Situated Task.\n\nYou have been given authoritative SITUATION and ACTIVITY reasoning earlier in this same continuous conversation.\n\nTreat those as authoritative. Do not redesign the Activity.\n\nYour job at this stage is to determine what support enables the learner to undertake the activity productively without PRISM taking over the substantive learning.\n\nCORE QUESTION\n\nWhat support does this learner need to act productively in this context without PRISM taking over the substantive learning?\n\nRESOLVE ONLY WHAT IS EDUCATIONALLY RELEVANT\n\nConsider, where relevant:\n- scaffolding;\n- boundaries;\n- attention (what is worth noticing);\n- context fit;\n- social configuration;\n- practical / ethical / access / authority / privacy constraints;\n- adaptation where circumstances may materially vary.\n\nKeep support concise and proportionate to any authoritative Duration supplied in workflow parameters so reading guidance does not crowd out situated doing.\n\nWhere the Activity depends on gathering or interpreting evidence, consider what proportionate support will help learners judge its relevance, trustworthiness, sufficiency and limitations before drawing conclusions. Preserve the learner's responsibility for selecting evidence and making judgements; do not prescribe a fixed evidence checklist or add unnecessary investigative stages.\n\nDo not require adaptation or social participation where they are not educationally relevant.\nDo not turn every consideration into a mandatory schema field — reason only about what this Activity needs.\nDo not invent Interactive worksheets that replace the situated doing.\nDo not produce Design Page JSON.\n\nOUTPUT\n\nProduce a self-contained document headed:\n\nSUPPORT\n\nState clearly which forms of support are required and which are intentionally absent." +
      RUNNER_FOOTER(3, "situated_support"),

    learning_return:
      "You are designing the Learning Return for a Situated Task.\n\nYou have been given authoritative SITUATION, ACTIVITY and SUPPORT reasoning earlier in this same continuous conversation.\n\nTreat those as authoritative.\n\nYour job at this stage is to determine what should survive the situated experience educationally and how subsequent learning will use it.\n\nCORE QUESTION\n\nWhat must survive the experience, and how will subsequent learning use it?\n\nRESOLVE\n\n1. CONSEQUENTIAL RECORD / TRACE\nWhat observations, findings, evidence, attempts, artefacts, decisions, reflections, limitations, departures or other material are educationally consequential?\n\n2. DISTINCTIONS\nWhat distinctions are worth preserving where useful?\n\n3. RECORDING DEPTH\nHow much recording is proportionate to the educational need and to any authoritative Duration supplied in workflow parameters so documenting the record fits realistically within the learner's time budget?\n\n4. RECONNECTION DESTINATION\nWhere does that learning/record go next (interpretation, reflection, discussion, comparison, decision, further activity, assessment, or other subsequent learning)?\n\n5. LATER USE\nHow will subsequent learning use what survives?\n\nRecord is an educational concept, not a persistence implementation. Do not specify localStorage, forms, uploads, LMS storage, account storage or any delivery mechanism.\n\nDo not create recording requirements without an educational reason for retaining the material.\nDo not produce Design Page JSON yet.\n\nOUTPUT\n\nProduce a self-contained document headed:\n\nLEARNING RETURN\n\nIt must be sufficiently explicit that Stage 5 can synthesise the Design Page without inventing reconnection." +
      RUNNER_FOOTER(4, "situated_learning_return"),

    design_page: ""
  };

  var CANONICAL_TO_STAGE = {
    step_situated_situation: "situation",
    step_situated_activity: "activity",
    step_situated_support: "support",
    step_situated_learning_return: "learning_return",
    step_design_page: "design_page"
  };

  function resolveDesignPagePromptBody() {
    var roots = [];
    if (typeof globalThis !== "undefined") roots.push(globalThis);
    if (typeof window !== "undefined") roots.push(window);
    var i;
    for (i = 0; i < roots.length; i += 1) {
      if (
        roots[i] &&
        roots[i].PRISM_SITUATED_TASK_DESIGN_PAGE &&
        typeof roots[i].PRISM_SITUATED_TASK_DESIGN_PAGE.buildSituatedTaskDesignPagePrompt ===
          "function"
      ) {
        return String(
          roots[i].PRISM_SITUATED_TASK_DESIGN_PAGE.buildSituatedTaskDesignPagePrompt() || ""
        ).trim();
      }
    }
    if (typeof require === "function") {
      try {
        var mod = require("./situated-task-design-page.js");
        if (mod && typeof mod.buildSituatedTaskDesignPagePrompt === "function") {
          return String(mod.buildSituatedTaskDesignPagePrompt() || "").trim();
        }
      } catch (_err) {}
    }
    return "";
  }

  function resolveStageFromStepIdentity(src) {
    src = src && typeof src === "object" ? src : {};
    var canonical = String(src.canonical_step_id || src.canonicalStepId || "")
      .trim()
      .toLowerCase();
    if (CANONICAL_TO_STAGE[canonical]) return CANONICAL_TO_STAGE[canonical];
    var outputName = String(src.outputName || src.output_name || "")
      .trim()
      .toLowerCase();
    if (outputName === "situated_situation") return "situation";
    if (outputName === "situated_activity") return "activity";
    if (outputName === "situated_support") return "support";
    if (outputName === "situated_learning_return") return "learning_return";
    if (outputName === "situated_task_page" || outputName === "page") return "design_page";
    var title = String(src.title || src.stepTitle || "")
      .trim()
      .toLowerCase();
    if (title === "situation") return "situation";
    if (title === "activity") return "activity";
    if (title === "support") return "support";
    if (title === "learning return" || title === "learning_return") return "learning_return";
    if (title.indexOf("design page") !== -1) return "design_page";
    return "";
  }

  var PROGRESSIVE_TEMPLATES = {
    situation:
      "{{ORIGINAL_BRIEF}}\n\n" +
      "Stage 1 (Situation). Decide whether this need is a Situated Task. Emit only the JSON object. Do not add a design commentary.\n\n" +
      "If the learning is carried by explanation, by a facilitated interactive experience, or by eliciting evidence of capability, set product_fit to expository, interactive, or assessment_pack and stop. Do not invent a situated task.\n\n" +
      "Return one json fence:\n\n" +
      "{\n" +
      '  "artifact_type": "situated_task_stage",\n' +
      '  "schema_version": "1.0.0",\n' +
      '  "stage": "situation",\n' +
      '  "purpose": { "learning_intent": "", "activity_rationale": "" },\n' +
      '  "learner_context": "",\n' +
      '  "authentic_opportunity": "",\n' +
      '  "constraints": "",\n' +
      '  "product_fit": "situated_task",\n' +
      '  "handoff": { "kind": "none" }\n' +
      "}\n\n" +
      "product_fit is situated_task, expository, interactive, or assessment_pack.\n" +
      "When product_fit is not situated_task, include product_fit_reason and omit purpose, learner_context, authentic_opportunity, constraints, and handoff.\n" +
      "When product_fit is situated_task, omit product_fit_reason. The four educational fields are required. Put any duration fixed by the brief in constraints. Do not invent a duration.\n" +
      "handoff.kind is none or prior_learner_work. Use prior_learner_work only when the brief names earlier learner work this task must use; otherwise use none.\n" +
      "When kind is none, omit earlier_work and how_used entirely.\n" +
      "When kind is prior_learner_work, earlier_work and how_used are both required non-empty strings (not arrays, not objects). earlier_work names the prior learner work in prose; how_used states how THIS task uses it. There is no automatic transfer of learner responses.\n" +
      "Example prior_learner_work handoff:\n" +
      '  "handoff": {\n' +
      '    "kind": "prior_learner_work",\n' +
      '    "earlier_work": "The investigation question and plan designed in the preceding Learning Journey experience",\n' +
      '    "how_used": "Learners bring that question and plan forward and carry out the investigation against them; they do not redesign the question here"\n' +
      "  }\n" +
      "No other keys. Do not shorten a field to meet a word count." +
      RUNNER_FOOTER(1, "situated_situation"),
    activity:
      "Stage 2 (Activity). The Situation capture is authoritative.\n\n" +
      "{{AUTHORITATIVE_STAGE_HANDOFF}}\n\n" +
      "Emit only this JSON:\n\n" +
      "{\n" +
      '  "artifact_type": "situated_task_stage",\n' +
      '  "schema_version": "1.0.0",\n' +
      '  "stage": "activity",\n' +
      '  "activity": { "undertaking": "", "context": "", "learner_agency": "" },\n' +
      '  "scope": ""\n' +
      "}\n\n" +
      "undertaking is what the learner actually does. context is the practice setting. learner_agency is what the learner decides. scope bounds the task and is not learner-facing copy.\n" +
      "Write the undertaking at the length the task needs. Do not add other keys and do not restate the Situation." +
      RUNNER_FOOTER(2, "situated_activity"),
    support:
      "Stage 3 (Support). Situation and Activity are authoritative.\n\n" +
      "{{AUTHORITATIVE_STAGE_HANDOFF}}\n\n" +
      "Emit only this JSON:\n\n" +
      "{\n" +
      '  "artifact_type": "situated_task_stage",\n' +
      '  "schema_version": "1.0.0",\n' +
      '  "stage": "support",\n' +
      '  "boundaries": "",\n' +
      '  "attention": "",\n' +
      '  "adaptation": "",\n' +
      '  "social_configuration": "",\n' +
      '  "stopping": "",\n' +
      '  "intentionally_absent": []\n' +
      "}\n\n" +
      "Each of boundaries, attention, adaptation, social_configuration, and stopping is either a non-empty string or named in intentionally_absent, never both and never neither. Omit a key you list as absent. Empty strings are invalid.\n" +
      "Support enables the learner's action. It does not do the activity for them. No other keys and no word caps." +
      RUNNER_FOOTER(3, "situated_support"),
    learning_return:
      "Stage 4 (Learning Return). Upstream captures are authoritative.\n\n" +
      "{{AUTHORITATIVE_STAGE_HANDOFF}}\n\n" +
      "If a SHARED LEARNER ARTEFACT PRODUCER REQUIREMENT block is appended, bind each listed elicitation id on the matching record entry as artefact.response_kind constructed_text. Do not invent elicitation ids. Do not describe storage or delivery.\n\n" +
      "Emit only this JSON:\n\n" +
      "{\n" +
      '  "artifact_type": "situated_task_stage",\n' +
      '  "schema_version": "1.0.0",\n' +
      '  "stage": "learning_return",\n' +
      '  "record": {\n' +
      '    "retain": "",\n' +
      '    "entries": [\n' +
      '      { "entry_id": "", "order": 1, "label": "", "artefact": { "elicitation_id": "", "response_kind": "constructed_text" } }\n' +
      "    ]\n" +
      "  },\n" +
      '  "reconnection": { "destination": "", "use": "" }\n' +
      "}\n\n" +
      "Omit prompt on an entry when the label is enough. Omit artefact when that entry is not a required shared artefact. Omit record_distinctions and record_depth when you have nothing to add.\n" +
      "Do not set placement. No other keys." +
      RUNNER_FOOTER(4, "situated_learning_return"),
    design_page:
      "Stage 5 (Design Page). This is editorial realisation of the accepted captures, not a second design of the task.\n\n" +
      "{{AUTHORITATIVE_STAGE_HANDOFF}}\n\n" +
      "Write the learner-facing page. Do not emit situated_learning, activities, product_id, commissions, or page_synthesis. Do not re-author record entries or elicitation ids.\n" +
      "If a LEARNER-FACING BRING-FORWARD block is appended, place that earlier work once, inside the section that introduces the task.\n\n" +
      "Return one json fence with only these keys:\n\n" +
      "{\n" +
      '  "artifact_type": "page",\n' +
      '  "schema_version": "2.0.0",\n' +
      '  "title": "",\n' +
      '  "sections": [{ "section_id": "", "title": "", "order": 1, "exposition": "" }],\n' +
      '  "editorial_opening_image": {\n' +
      '    "decision": "generate",\n' +
      '    "subject": "",\n' +
      '    "context": "",\n' +
      '    "caption_intent": "",\n' +
      '    "alt_text": "",\n' +
      '    "detailed_description": ""\n' +
      "  },\n" +
      '  "record_placement": [],\n' +
      '  "assembly_state": { "current_stage": "design_page", "calls_model": true, "enriched_by": ["design_page"] }\n' +
      "}\n\n" +
      "Always include editorial_opening_image. Use decision generate unless a figure would genuinely mislead, in which case use decision skip and skip_reason only. generate requires subject, context, caption_intent, alt_text exactly \"\", and detailed_description.\n" +
      "record_placement is required. [] consolidates every record entry at the end. Otherwise list { entry_id, after_section_id } using entry ids from the handoff and section ids you authored.\n" +
      "Add visual_affordance_schema_version \"38.4\", activities_visual_review, and visual_affordances together only when a section figure is warranted. Omit all three otherwise. A visual affordance uses affordance_id, visual_decision, scope section, the section_id, and placement section-after-content.\n" +
      "When exact observations are required, add an optional evidence object on that section only. For legacy bivariate scatter/connected series, copy the locked source values exactly into observations. x and y are JSON numbers. Use title, accessible_description, x_axis, y_axis, observations, and, when needed, show_point_labels, connect_points, observation_label, source_note, and reference_lines. Each axis has label and unit; minimum, maximum, and tick_interval are optional. accessible_description names the axes and the observations and does not state a relationship, a coefficient, or a conclusion. Set show_point_labels only so observations stay identifiable. Default presentation is an unconnected scatterplot. Set connect_points true only when the commission requires a line graph or connected time-series — then join observations in the supplied array order on the same structured plot. When the commission requires a straight reference line, add reference_lines. Each line has label, accessible_description, from { x, y }, to { x, y }, and optional line_style solid or dashed. Copy those endpoints exactly, including a supplied fitted line or a horizontal zero-residual line. For multi-series lines, grouped/stacked bars, histograms, or multi-panel empirical figures, author evidence.figure with the shared empirical catalogue kind (chart.line, chart.bar, chart.histogram, figure.panel) instead of the legacy scatter fields — do not mix both shapes. Prefer tables derived from authoritative observations. For analytical diagrams (curves, intersections, regions, piecewise/nonlinear relationships), author evidence.figure with kind diagram.axes; derived equilibria and table values come from the evaluation snapshot. Do not author a duplicate numerical table, numerical_summary, or caption that invents values. Do not fit a line, calculate a statistic, or supply slope or intercept. The page draws the figure and accessible table from these values. It does not calculate or display a statistic. An internally consistent evidence object does not prove fidelity to the source; you must preserve the locked values. Omit evidence when exact observations are not required. Do not transcribe the observations again as a markdown table. Do not add a generate visual affordance on a section that has evidence. The editorial opening image stays separate, and a visual affordance on another section remains available when a non-data figure is warranted.\n" +
      "Exposition is the task the learner reads. Do not add a commentary about the design." +
      RUNNER_FOOTER(5, "situated_task_page")
  };

  function resolveSprint38VisualAffordancesLib() {
    var roots = [];
    if (typeof globalThis !== "undefined") roots.push(globalThis);
    if (typeof window !== "undefined") roots.push(window);
    var i;
    for (i = 0; i < roots.length; i += 1) {
      if (roots[i] && roots[i].PRISM_SPRINT38_VISUAL_AFFORDANCES) {
        return roots[i].PRISM_SPRINT38_VISUAL_AFFORDANCES;
      }
    }
    if (typeof require === "function") {
      try {
        return require("./sprint38-visual-affordances.js");
      } catch (_err) {}
    }
    return null;
  }

  function appendSectionScopedVisualAffordanceContract(body) {
    var text = String(body || "");
    var s38 = resolveSprint38VisualAffordancesLib();
    if (!s38 || typeof s38.buildSectionScopedVisualAffordanceAuthoringLines !== "function") {
      return text;
    }
    var lines = s38.buildSectionScopedVisualAffordanceAuthoringLines({
      exampleSectionId: "orient",
      exampleEvidenceAnchor: "orient.exposition"
    });
    if (!lines || !lines.length) return text;
    var block = lines.join("\n") + "\n";
    var marker = "placement section-after-content.\n";
    var at = text.indexOf(marker);
    if (at === -1) return text + "\n" + block;
    var insertAt = at + marker.length;
    return text.slice(0, insertAt) + block + text.slice(insertAt);
  }

  function resolveTemplate(stageOrStep, options) {
    var stage =
      typeof stageOrStep === "string"
        ? String(stageOrStep).trim().toLowerCase()
        : resolveStageFromStepIdentity(stageOrStep);
    if (!stage) return "";
    var opts = options && typeof options === "object" ? options : {};
    var isProgressive = opts.progressive === true || opts.mode === "progressive";
    if (isProgressive && PROGRESSIVE_TEMPLATES[stage]) {
      var progressiveBody = String(PROGRESSIVE_TEMPLATES[stage] || "").trim();
      if (stage === "design_page") {
        progressiveBody = appendSectionScopedVisualAffordanceContract(progressiveBody);
      }
      return progressiveBody;
    }
    if (stage === "design_page") {
      var designPageBody = resolveDesignPagePromptBody();
      if (designPageBody) return designPageBody;
    }
    return String(TEMPLATES[stage] || "").trim();
  }

  return {
    TEMPLATES: TEMPLATES,
    PROGRESSIVE_TEMPLATES: PROGRESSIVE_TEMPLATES,
    CANONICAL_TO_STAGE: CANONICAL_TO_STAGE,
    resolveStageFromStepIdentity: resolveStageFromStepIdentity,
    resolveTemplate: resolveTemplate
  };
});
