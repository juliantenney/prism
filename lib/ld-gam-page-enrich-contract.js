/**
 * Sprint 58 Phase 3A — GAM partial page output contract.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "object" || !module.exports) {
    if (typeof root !== "undefined") {
      root.PRISM_LD_GAM_PAGE_ENRICH_CONTRACT = api;
    }
    return;
  }
  module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var CONTRACT_VERSION = "58-GAM-PARTIAL-1-SEL";
  /** Designated Markdown heading — transport source for Design Page page_synthesis.study_tips (S78-D04). */
  var PAGE_LEARNER_RESOURCE_CLOSURE_HEADING = "### Page learner-resource closure";

  /**
   * S78-T-051 — compact final silent pre-emit consistency gate (role/status + quantitative/derived).
   * Single canonical wording for live GAM V2 Copy / Studio inject; does not redefine OPS-2 validators.
   */
  var GAM_FINAL_SILENT_PRE_EMIT_CONSISTENCY_GATE = [
    "FINAL SILENT PRE-EMIT CONSISTENCY CHECK:",
    "A. Role/status: silently verify generated particulars still instantiate the pedagogical role/status commissioned by purpose, specification, evidence_requirement, learner task, and expected output (intended category, contrast polarity, constrained vs unconstrained, positive vs counterexample, transfer target). Do not invent qualifications that flip that status.",
    "B. Quantitative/derived (only when the material contains quantitative, mathematical, computed, derived, or answer-bearing particulars): silently recompute/verify enough that values, equations, constraints, worked steps, derived quantities, and reference/diagnostic answers are mutually consistent and supported by learner-visible evidence. Skip when the material is purely qualitative.",
    "Correct inconsistencies before emission. Emit only the corrected artefact — do not output checking or reasoning."
  ].join("\n");

  function resolveGuidedReviewGenerationContract() {
    if (typeof require === "function") {
      try {
        return require("./guided-review-generation-contract.js");
      } catch (_err) {}
    }
    if (typeof globalThis !== "undefined" && globalThis.PRISM_GUIDED_REVIEW_GENERATION_CONTRACT) {
      return globalThis.PRISM_GUIDED_REVIEW_GENERATION_CONTRACT;
    }
    if (typeof window !== "undefined" && window.PRISM_GUIDED_REVIEW_GENERATION_CONTRACT) {
      return window.PRISM_GUIDED_REVIEW_GENERATION_CONTRACT;
    }
    return null;
  }

  function buildGamPageEnrichContractBlock(options) {
    var opts = options && typeof options === "object" ? options : {};
    var practiceProduct = opts.practiceProduct === true;
    var guidedLines = [
      "Guided-review checklist materials (material_type checklist for verification):"
    ];
    var contract = resolveGuidedReviewGenerationContract();
    if (contract && typeof contract.buildGuidedReviewGenerationGuidanceLines === "function") {
      guidedLines = guidedLines.concat(
        contract.buildGuidedReviewGenerationGuidanceLines({
          practiceProduct: practiceProduct
        })
      );
    } else if (practiceProduct) {
      guidedLines = guidedLines.concat([
        '- Prefer body_format: "json" with structured guided-review body (not Markdown bullets).',
        '- Body object shape: { "review_mode": "guided_criteria", "criteria": [ ... ] }',
        "- Emit function-proportionate criteria (typically 1–3 focused criteria; maximum 4; no arbitrary minimum count).",
        "- Emit 1–3 {expected, repair} pairs per criterion (maximum 4).",
        "- Repairs must help the learner improve their own response — never a complete replacement answer.",
        "- Simple Markdown checklists remain allowed only for non-guided/legacy cases."
      ]);
    } else {
      guidedLines = guidedLines.concat([
        '- Prefer body_format: "json" with structured guided-review body (not Markdown bullets).',
        '- Body object shape: { "review_mode": "guided_criteria", "criteria": [ ... ] }',
        "- Emit 3–4 criteria (maximum 5).",
        "- Normally emit 2–3 {expected, repair} pairs per criterion (maximum 4).",
        "- Repairs must help the learner improve their own response — never a complete replacement answer.",
        "- Simple Markdown checklists remain allowed only for non-guided/legacy cases."
      ]);
    }

    var closureAndDepthLines = practiceProduct
      ? [
          "",
          "Practice GAM authoring discipline (S104-M3):",
          "- Keep material bodies disciplined, direct, and learner-facing; fulfil only the commissioned required_materials[] rows without inventing workbook filler, uncommissioned reflection prompts, or extra textareas.",
          "- When an activity has required_materials: [] (no dedicated materials commissioned at DLA), emit materials: [] for that activity — do not invent uncommissioned materials.",
          "- Page learner-resource closure / study_tips packaging: optional for Practice — omit ### Page learner-resource closure and study-tip packs unless the upstream commission/DLA explicitly requires culminating study tips."
        ]
      : [
          "",
          "Instructional depth (runtime — LD-GAM-INSTRUCTIONAL-DEPTH-CONTRACT, S59 Iteration 7):",
          "- materials[].body: subject-matter first — teach concepts/evidence/reasoning/decisions; Academic Plain English with distinct orientation/teaching/instructions/hints/feedback purposes and no unproductive restatement; internalise weak/better exemplars without surfacing \"weak/stronger explanation\" meta-commentary; retain exemplar pairs, intervening process, anti-rubric-gaming, authentic scenarios, and domain comparative reasoning.",
          "",
          "S78-D04 page learner-resource closure packaging (required — substance for Design Page study_tips transport):",
          "- Do not write page_synthesis (still forbidden). Closure substance lives in materials Markdown only.",
          "- In the final activity's materials Markdown, include exactly one section headed:",
          "  " + PAGE_LEARNER_RESOURCE_CLOSURE_HEADING,
          "- That section is the sole designated transportable source for Design Page page_synthesis.study_tips (verbatim transport; Design Page must not synthesise).",
          "- Prefer a consolidation_summary or culminating closure/debrief Markdown material as the host vessel when commissioned; otherwise append the section to the last Markdown material of the final activity that is NOT a transfer_prompt.",
          "- S78-T-055: NEVER host ### Page learner-resource closure inside a transfer_prompt body. transfer_prompt is learner PRODUCTION only; page closure is terminal CONSOLIDATION for Study tips.",
          "- Content: 2–4 compact bullets that consolidate the learning sequence across activities; reconnect principal ideas/skills; support independent study; where pedagogically appropriate, one lightly signposted transfer invitation without a worked answer.",
          "- Must not: introduce new teaching, new disciplinary claims, or new model classes; repeat activity explanations at length; provide worked transfer answers; become a generic motivational conclusion.",
          "- Honour S78-DP disciplinary warrant in this section (no stronger conclusions than taught assumptions/evidence warrant).",
          "- Keep activity-level ### Closure / ### Debrief (GAM-PRES-08) separate from this page-level transport block when both appear.",
          "- S78-T-041: page learner-resource closure / study_tips is consolidation only. When a transfer_prompt material is commissioned, its body is the distinct learner-production transfer task — do not replace that production with this closure section; do not append this closure section to that body."
        ];

    var practiceScatterplotLines = practiceProduct
      ? [buildPracticeGamScatterplotAuthoringLine()]
      : [];

    return [
      "",
      "### Sprint 58 vNext GAM partial-page contract (required)",
      "",
      "Output a partial v2 page artefact for GAM-owned fields only.",
      "Do not return a full-page replay. Do not emit pack text or legacy activity_materials/session_materials artefacts.",
      "",
      "Required top-level envelope:",
      '- artifact_type: "page"',
      '- schema_version: "2.0.0"',
      '- assembly_state.current_stage: "gam"',
      '- assembly_state.enriched_by must include "gam"',
      "",
      "Required payload:",
      "- activities[] with activity_id and materials[] only",
      "- each material must keep stable material_id",
      "- each activity.materials[] entry must include: material_id, material_type, title, body_format, body, and activity_id (or parent_activity_id)",
      "- material order must match required_materials order for that activity",
      "- one-to-one coverage: every required_materials.material_id has exactly one matching materials[].material_id",
      "- no orphan materials (materials with no owning required_materials row)",
      "- when required_materials[].evidence_requirement is present, treat it as binding for material content",
      "- when required_materials[].response_fulfilment.kind is learner_workspace on a table-family row, preserve blank learner-response cells in the authored table body — partial fixed/model rows are allowed when allows_partial_exemplar applies",
      "- when required_materials[].practice_independence is present on worked_example or modelling_note, author the model on a distinct operand instance; bound attempt_operand_material_ids rows are learner-owned — do not copy, solve, or substantially complete those operands in the model body (see S78-WS-2 block when injected)",
      "- when generated particulars are load-bearing for a commissioned learner action or promised worked/model result, ensure mutual consistency and sufficiency for that commission (see S78-OPERATIONAL-SUITABILITY block when injected)",
      "- honour S78-DP disciplinary warrant: do not present conditions, intermediate results, representations, or interpretations as establishing stronger conclusions than stated assumptions, taught model class, and supplied evidence warrant; do not strengthen claim strength beyond the commission; when local context supports accurate weaker strength (candidate/feasible/scoped interpretation), prefer that over echoing overstrong establishment labels",
      practiceProduct
        ? "- Practice GAM realisation: honour the authored learner_study_flow and commissioned material placement. Place answer-bearing prose for the learner's own operand only in a post-attempt material (or inside native selection feedback). Do not force attempt-before-explanation or explanation-before-attempt beyond what DLA commissioned."
        : "- Conditional attempt-before-complete-explanation (GAM realisation): when the activity's learner_task, expected_output or specifications rely on prediction, investigation, conceptual construction or revision, keep pre-task teaching/modelling as preparatory scaffolding and distinct-data worked examples. Author the complete formal explanation, finished derivation or verified destination for the learner's own cases as post-attempt sample_output or marked Reveal/Review/Release-after feedback — do not duplicate that complete destination across ordinary pre-task Learn text and Check. Direct instruction and upfront modelling remain valid when that is the commissioned pedagogy.",
      "- S78-T-041 transfer_prompt fulfilment: when required_materials includes transfer_prompt, author a compact learner-production transfer/application task that asks the learner to apply the page's core learning in a meaningfully changed context. The transfer task must be distinguishable from the activity's principal task: apply the same knowledge, method or evaluative judgement to a meaningfully different claim, audience, purpose, decision, representation or context. Do not repeat the same stimulus with essentially the same intellectual demand (for example, critiquing and rewriting the same claim twice). Do not reuse a decision, allocation or comparison whose answer is already stated in earlier examples or post-attempt feedback. Transfer distance may be near or far depending on the LO. Reusing an underlying dataset or investigation is acceptable when the new task requires a genuinely different application. A short new claim or scenario is sufficient; do not introduce unnecessary datasets, complexity or subject knowledge. Require a learner response (not reading-only or generic \"think about what you learned\"). Do not leak the solution before production. Do not embed ### Page learner-resource closure / study_tips consolidation in the transfer_prompt body. Do not author boilerplate headings such as ### Transfer task — the learner renderer already supplies Transfer your learning / Transfer response. Do not introduce new teaching required to complete the transfer. Honour S78-DP.",
      "- S78-T-042 structured workspace fidelity: when required_materials includes template (or specification commissions a structured response/derivation/solution workspace), author material_type template with a Markdown body whose response fields use the exact canonical section form **Label:** (bold label text ending with a colon, then optional guidance on the same or following lines). Emit one **Label:** section per ordered response location. When DLA commissions response_fields[] on that row, labels in the Markdown body MUST match those commissioned labels exactly; GAM must not reinterpret input_modality. Do NOT represent the workspace as a stack of standalone bold lines without the trailing colon (e.g. **Label** alone), and do NOT use bold-only prose in text/worked_example as a surrogate for response fields. Template **Label:** formatting is structural response binding only — do not use discretionary inline bold/italic/underline for emphasis in continuous pedagogical prose (see LD-LEARNER-FACING-PROSE-TYPOGRAPHY). When the commission is a genuine comparison/diagnostic/completion table, keep the table-family type with blank learner cells — do not convert tables into templates solely to satisfy this rule. For mathematical derivation/solution sequences, use the same template **Label:** sequence (or blank table) to preserve pedagogical order; do not invent an equation editor or claim editable symbolic maths input.",
      "- if generation_notes.validation is present, do not emit pending_gam/shell_only coverage flags when materials are hydrated",
      "",
      "Material body representation (capture-binding):",
      '- Ordinary authored materials (every material that is not a guided-review checklist): body_format must be "markdown"; body must be a non-empty Markdown string.',
      "- Structured pedagogical content (workspaces, scenario sets, worked problem sets, tables, diagram packs, templates) belongs inside that Markdown string. Do not emit object-valued JSON bodies or body_format \"json\" for those materials.",
      '- Specialised JSON body is capture-supported only for checklist materials in guided-review form (body_format "json" with review_mode "guided_criteria"). Markdown checklists remain allowed for non-guided/legacy cases.',
      "- Selection materials (material_type selection) EXCEPTION — required sibling field, not a JSON body: emit selection: { form, prompt, options } (or left/right + optional pairs for matching) on the material object. form must be single_select | multi_select | matching. body remains markdown for an optional short stem only. Do NOT encode Form:/option lists/correct answers solely inside the Markdown body, and do NOT put correct keys in the stem. Optional correct_answer / correct_answers / feedback may live on the selection object for determinate check. When the DLA row declares response_fulfilment.contract_version 2 with response_items[], author the selection as a cluster instead: selection { contract_version: 2, form, items: [{ item_id, prompt, options?, correct_answer | correct_answers | pairs, feedback? }] } with items[] item_ids exactly equal to the declared response_items item_ids; each item is an independently answerable decision with its own specific prompt and correct key (items without options inherit selection.options); put no correct keys at the cluster level and no other keys under selection or items[]."
    ]
      .concat(practiceScatterplotLines)
      .concat([""])
      .concat(guidedLines)
      .concat(closureAndDepthLines)
      .concat([
        "",
        "Evidence-centred fulfilment (when required_materials row includes evidence_requirement):",
        "- Generate directly inspectable learner evidence as observations/values/conditions/outputs/extracts (not assertion-only prose).",
        "- Ensure body supports the required learner_action and observable_features from evidence_requirement.",
        "- Keep evidence-provider materials separate from response scaffolds unless evidence_layout explicitly declares a combined evidence workspace.",
        "- For combined evidence workspace tables: fixed observation columns contain evidence; learner interpretation/judgement columns remain blank.",
        "- Keep evidence concise and proportionate to activity duration and prerequisite knowledge.",
        "- Preserve delayed disclosure: do not pre-state the target inference, provisional judgement, preferred mechanism, or model conclusion before learner response.",
        "- When evidence_decision.required is true, any pre-task teaching, worked_example, or modelling_note must not analyse the focal evidence provider, answer the focal learner task, state a preferred mechanism/option/interpretation, or provide the provisional/final judgement learners must derive.",
        "- A pre-task worked example may remain if it uses a distinct analogous case, demonstrates only the reasoning procedure, or models one reasoning step without resolving the focal question.",
        '- If provenance is "system_generated_simulation" (or equivalent simulated mode), label it explicitly for learners.',
        '- For combined_evidence_workspace materials with provenance "system_generated_simulation", ensure the learner-facing material title contains "Simulated" (e.g. "Simulated Entry Evidence Table") so honesty remains visible when table-workspace rendering suppresses body labels.',
        '- If provenance is "conversation_attachment" (canonical source-bound value), return to the authoritative material available in this Copilot conversation; reproduce task-appropriate excerpts accurately; preserve wording, punctuation, values, structure or lineation where materially important; when selecting only part of a line/sentence/unit, mark omission honestly with an ellipsis or clear excerpt treatment; identify the source clearly; place evidence beside/before the learner task that uses it.',
        "- For conversation_attachment: learner-facing evidence must be source-native (exact quotation/excerpt, data values/output, case observations, policy clauses, visible/source features). Do not replace with thematic summaries, conclusions, explanations of significance, technique-to-meaning claims, or preferred interpretations. Neutral source identification and brief task-direction language are allowed. Do not add a simulation label.",
        "- Do not satisfy inspectability with one genuine quotation while other evidence rows are summary-only; every row/unit learners analyse must include the source-native evidence itself.",
        "- Before the learner task, do not explain what the evidence proves or means (avoid phrases such as suggests that, presents X as, undermines, reveals, demonstrates, directly attacks, strips away, shows that). Move interpretation into learner response fields, post-task guided review, or genuinely analogous worked examples that do not resolve the focal evidence.",
        "- For combined_evidence_workspace with conversation_attachment: fixed_observation_fields must include an actual evidence content field (quotation/extract/value/observation/source content)—source name or category alone is insufficient; learner_response_fields remain blank; source evidence cells are fixed and non-editable.",
        "- If the specified conversation_attachment source is unavailable: do not fabricate it and do not reconstruct it from model memory; emit a clear learner-facing diagnostic note that the source-bound requirement could not be fulfilled (SOURCE_BOUND_UNFULFILLED); do not silently substitute simulated evidence where source identity is pedagogically material.",
        "- Never fabricate exact source-bound evidence when source text/data is unavailable.",
        "- Known boundary: Prism cannot access Copilot attachment bytes; exact file-byte verification is out of scope. Absence of attachments must not fail ordinary non-source-bound workflows.",
        "",
        "Explicitly forbidden:",
        "- full-page replay",
        "- shell fields: title, audience, page_profile, learning_outcomes, episode_plans",
        "- renaming activities[] or changing activities[].title (DLA owns the final learner-facing activity title)",
        "- DLA instructional scalar fields (learner_task/expected_output/activity_preamble/cognition fields)",
        "- required_materials mutation/removal",
        "- page_synthesis",
        "- learning_sequence",
        "- preserving, reconstructing, or copy-forwarding non-GAM stage fields",
        "",
        "Return one pretty-printed fenced JSON page artefact. Footer: STEP N OUTPUT: page"
      ])
      .join("\n");
  }

  /**
   * Complete Practice GAM scatterplot authoring line (GAM-SCATTER-01 / GAM-SCATTER-02).
   * Single authority for Practice sibling prompts and the Practice-gated GAM contract block.
   * Matches page-gam-enrich pushScatterplotReferenceLineErrors: each reference_lines[]
   * entry requires label, accessible_description, and distinct from/to endpoints.
   */
  function buildPracticeGamScatterplotAuthoringLine() {
    return (
      '- Structured scatterplot materials (deterministic inline SVG, shared with Expository XM): emit body_format "markdown" (context prose, accessible Markdown data table, summary statistics, and source note) WITH a sibling "scatterplot" object on the material row — or body_format "json" with { title, context, scatterplot, table, source_note }. Canonical scatterplot schema: { title, x_axis: { label, unit?, scale?, minimum, maximum, tick_interval }, y_axis: { label, unit?, scale?, minimum, maximum, tick_interval }, observations: [{ label, x, y }] (>=2 finite numeric pairs; points or series[].points also accepted), show_point_labels?: boolean, connect_points?: boolean, caption?, accessible_description, reference_lines?: [{ label, accessible_description, line_style?: "solid"|"dashed", from: { x, y }, to: { x, y } }] }. Plot-level accessible_description is required. When reference_lines is present, EVERY entry MUST include non-empty label and accessible_description (distinct from the plot-level description) plus finite from/to endpoints; omit the array when no line is commissioned. Set show_point_labels: true when learners must identify specific observations by ID. Default presentation is an unconnected scatterplot. Set connect_points: true only when the commission requires a line graph or connected time-series — then join observations in the supplied array order on the same structured plot (do not invent a separate chart type). Omit connect_points or set false for ordinary scatter observations. Optional reference_lines draw straight segments from those supplied endpoints only, including a commissioned fitted regression line or a horizontal zero-residual line. Copy endpoints the author has already determined. Do not fit a line from the observations, and do not emit slope, intercept, regression_line, or show_regression_line for PRISM to evaluate (GAM-SCATTER-01). When a commission requires several scatterplots, emit one material per figure, or one material with scatterplots[] containing a complete scatterplot object for each figure. Keep each figure\'s exact observations, accessible table, neutral identifier and reference_lines. Do not collapse the figures into one plot, and do not write learner-facing commentary that production or the renderer limited the number of figures. FORBIDDEN: raw <svg>/<canvas> in Markdown (GAM-SVG-01), fenced ```json scatterplot specs inside Markdown body (GAM-SCATTER-02), misnamed sibling keys (use "scatterplot"), or external image generation for deterministic statistical plots.' +
      '\n- Empirical catalogue (Sprint 110 M1; sibling "figure" envelope, kind required): chart.line { series:[{ id?, label, connect_points?, observations:[{label?,x,y}] }] }; chart.bar { grouping: "grouped"|"stacked", categories:[], series:[{ id?, label, values: number[] }] }; chart.histogram { y_measure: "frequency"|"frequency_density", bin_edges:[...] with observations OR authored bins[{from,to,frequency}] }; figure.panel { scale_mode: "shared"|"independent", panels:[...] }. Stacked bars MUST use genuinely additive component quantities (parts of a total), not alternative percentages or mutually exclusive shares. Unequal-width histograms MUST use y_measure frequency_density — frequency height with unequal bins is rejected. Prefer deterministic accessible tables derived from observations/bins/categories; do not invent duplicate numeric tables that conflict with the authoritative values. Author accessible_description as a neutral structural description (axes, series identities, what is shown) without interpretive conclusions learners must discover. Preserve legacy scatterplot sibling via adapter (chart.scatter).' +
      '\n- Analytical catalogue (Sprint 110 M2): kind diagram.axes with x_axis, y_axis, elements[] of type curve|segment|point|intersection|reference_line|arrow|label|region. Curves use expression + variable + domain, or pieces[{domain,expression}] for piecewise forms. Intersections use from: "intersection(A,B)" or type intersection with curve ids — coordinates MUST come from the evaluator, not independently authored answers. Optional parameters{} and derived{} bind into the same evaluation snapshot. equivalents.table.rows may be "derived". Forbidden: script / executable payloads. Trigonometric and exponential functions are in scope (sin, cos, tan, exp, ln/log, sqrt, abs, min, max, piecewise).' +
      '\n- Interactive catalogue (Sprint 110 M3): kind model.interactive with parameters{ id: { label, unit, value, min, max, step, control: range|number|select } }, figure (diagram.axes or empirical kind), optional readouts[{ id, label, from, unit }], optional validity expression, mode exploratory|task, optional persistence{ enabled, key }. Controls are native labelled inputs; all derived values come from one evaluation snapshot. Forbidden: script / executable payloads / parallel simulation code.'
    );
  }

  function buildCanonicalGamMaterialShapeSnippet(options) {
    var isPractice = !!(options && options.practiceProduct === true);
    var practiceScatterplotExample = isPractice
      ? [
          "        {",
          '          "material_id": "A1-M3",',
          '          "material_type": "data_table",',
          '          "activity_id": "A1",',
          '          "title": "Observed dataset (scatterplot and table)",',
          '          "body_format": "markdown",',
          '          "body": "| Unit | X | Y |\\n| --- | ---: | ---: |\\n| U1 | 10 | 20 |\\n| U2 | 20 | 35 |\\n\\nPearson correlation: r = 1.00.",',
          '          "scatterplot": {',
          '            "title": "Observed X versus Y",',
          '            "x_axis": { "label": "X variable", "unit": "units", "scale": "linear", "minimum": 0, "maximum": 30, "tick_interval": 10 },',
          '            "y_axis": { "label": "Y variable", "unit": "units", "scale": "linear", "minimum": 0, "maximum": 40, "tick_interval": 10 },',
          '            "observations": [',
          '              { "label": "U1", "x": 10, "y": 20 },',
          '              { "label": "U2", "x": 20, "y": 35 }',
          "            ],",
          '            "show_point_labels": true,',
          '            "caption": "Paired observations plotted on exact axes.",',
          '            "accessible_description": "Scatterplot of X variable against Y variable for units U1 and U2.",',
          '            "reference_lines": [',
          "              {",
          '                "label": "Fitted line",',
          '                "accessible_description": "Straight fitted line from (0, 5) to (30, 40).",',
          '                "line_style": "solid",',
          '                "from": { "x": 0, "y": 5 },',
          '                "to": { "x": 30, "y": 40 }',
          "              }",
          "            ]",
          "          }",
          "        },"
        ]
      : [];
    var practiceInvalidScatterplotLines = isPractice
      ? [
          "- raw <svg>, <canvas>, or HTML chart markup inside Markdown body (GAM-SVG-01)",
          '- fenced ```json scatterplot specification inside Markdown body or misnamed sibling chart key instead of sibling "scatterplot" (GAM-SCATTER-02)'
        ]
      : [];
    return [
      "Canonical GAM partial shape:",
      "```json",
      "{",
      '  "artifact_type": "page",',
      '  "schema_version": "2.0.0",',
      '  "assembly_state": { "current_stage": "gam", "enriched_by": ["gam"] },',
      '  "activities": [',
      "    {",
      '      "activity_id": "A1",',
      '      "materials": [',
      "        {",
      '          "material_id": "A1-M1",',
      '          "material_type": "text",',
      '          "activity_id": "A1",',
      '          "title": "Inflation drivers",',
      '          "body": "## Inflation drivers\\n\\nDemand-pull and cost-push interaction ...",',
      '          "body_format": "markdown"',
      "        },",
      "        {",
      '          "material_id": "A1-M2",',
      '          "material_type": "selection",',
      '          "activity_id": "A1",',
      '          "title": "Judge Claim A",',
      '          "body_format": "markdown",',
      '          "body": "Does the evidence stated in Claim A justify its conclusion?",',
      '          "selection": {',
      '            "form": "single_select",',
      '            "prompt": "Does the evidence stated in Claim A justify its conclusion?",',
      '            "options": [',
      '              { "key": "justified", "text": "Justified by the stated evidence" },',
      '              { "key": "insufficient", "text": "Conclusion may be correct, but the reasoning is insufficient" },',
      '              { "key": "contradicted", "text": "Conclusion contradicted by the stated evidence" }',
      "            ],",
      '            "correct_answer": "justified",',
      '            "feedback": "Claim A stays within what the equations establish."',
      "          }",
      "        },"
    ]
      .concat(practiceScatterplotExample)
      .concat([
        "        {",
        '          "material_id": "A1-M4",',
        '          "material_type": "checklist",',
        '          "activity_id": "A1",',
        '          "title": "Response quality review",',
        '          "body_format": "json",',
        '          "body": {',
        '            "review_mode": "guided_criteria",',
        '            "criteria": [',
        "              {",
        '                "statement": "Have you identified the correct role of each replication component?",',
        '                "why_it_matters": "If roles are collapsed or swapped, the response cannot show how the replication system actually works.",',
        '                "features": [',
        "                  {",
        '                    "expected": "IRES is connected to translation initiation.",',
        '                    "repair": "State that the IRES recruits ribosomes to viral RNA, enabling translation without conventional cap-dependent initiation."',
        "                  },",
        "                  {",
        '                    "expected": "microRNA-122 is connected to viral RNA stability.",',
        '                    "repair": "Explain that microRNA-122 binding protects the HCV genome and supports its availability for translation and replication."',
        "                  },",
        "                  {",
        '                    "expected": "NS5A and NS5B are assigned distinct but connected functions.",',
        '                    "repair": "Distinguish NS5A’s coordinating role from NS5B’s RNA-polymerase activity, then explain why successful replication requires both."',
        "                  }",
        "                ],",
        '                "confirmation_label": "My response now meets this criterion"',
        "              },",
        "              {",
        '                "statement": "Have you used scenario-specific evidence rather than generic claims?",',
        '                "why_it_matters": "Generic claims could fit any case and do not show applied judgement on this scenario.",',
        '                "features": [',
        "                  {",
        '                    "expected": "At least one concrete detail unique to the given scenario",',
        '                    "repair": "Replace one general statement with a detail that could only come from this scenario."',
        "                  },",
        "                  {",
        '                    "expected": "The chosen detail is linked to the claim it supports",',
        '                    "repair": "Add one sentence naming how the scenario detail supports or constrains your conclusion."',
        "                  }",
        "                ]",
        "              }",
        "            ]",
        "          }",
        "        }",
        "      ]",
        "    }",
        "  ]",
        "}",
        "```",
        "",
        "Invalid GAM outputs:",
        "- full page shell replay",
        "- activities rows with DLA instructional fields",
        "- missing activity_id",
        "- missing material_id",
        "- missing activity_id/parent_activity_id on material rows",
        "- missing body/body_format on material rows",
        '- body_format "json" or object-valued body on non-checklist materials',
        "- workspace / scenario_set / worked_problem_set (or similar ordinary types) emitted as JSON objects instead of Markdown strings",
        '- material_type "selection" without a sibling selection object (Markdown-only Form:/options/details encoding is invalid)',
        "- duplicate or orphan material_id rows",
        "- page_synthesis / learning_sequence content"
      ])
      .concat(practiceInvalidScatterplotLines)
      .join("\n");
  }

  /**
   * Extract body under PAGE_LEARNER_RESOURCE_CLOSURE_HEADING from Markdown (for tests / transport cues).
   * Returns null when the designated section is absent.
   */
  function extractPageLearnerResourceClosureBody(markdown) {
    var text = String(markdown || "");
    var heading = PAGE_LEARNER_RESOURCE_CLOSURE_HEADING;
    var start = text.indexOf(heading);
    if (start === -1) return null;
    var after = text.slice(start + heading.length).replace(/^\s*\r?\n/, "");
    var nextHeading = after.search(/\r?\n###\s+/);
    var body = (nextHeading === -1 ? after : after.slice(0, nextHeading)).trim();
    return body.length ? body : null;
  }

  return {
    CONTRACT_VERSION: CONTRACT_VERSION,
    PAGE_LEARNER_RESOURCE_CLOSURE_HEADING: PAGE_LEARNER_RESOURCE_CLOSURE_HEADING,
    GAM_FINAL_SILENT_PRE_EMIT_CONSISTENCY_GATE: GAM_FINAL_SILENT_PRE_EMIT_CONSISTENCY_GATE,
    extractPageLearnerResourceClosureBody: extractPageLearnerResourceClosureBody,
    buildPracticeGamScatterplotAuthoringLine: buildPracticeGamScatterplotAuthoringLine,
    buildGamPageEnrichContractBlock: buildGamPageEnrichContractBlock,
    buildCanonicalGamMaterialShapeSnippet: buildCanonicalGamMaterialShapeSnippet
  };
});
