# Sprint 109 M1 — Assembled Practice prompts

Assembled 2026-12-10 for review. The stored Heteroscedasticity C1 captures and outcome statements are not in the repository. These prompts use the exemplar title, the ten-minute allocation, the purpose of distinguishing fitted expenditure from individual expenditure, and the named successor. They do not invent observations or outcome statements.

Run mode is the resolved Episode Plan prompt and the runtime augmentation used for the other stages. That augmentation includes the shared prose, maths, and JSON contracts, and the shared visual contract on Design Page. Copy mode for Design Page is the workflow-step instruction text. The sequence model call remains. Its Practice brief copies the authored study flow.

Contradiction scan:
- Episode Plan: clear
- Design Learning Activities: clear
- Generate Activity Materials: clear
- Design Page run: clear
- Design Page copy: clear
- Learning Sequence brief: clear

## Design Episode Plan

PURPOSE / FOCUS
What does household income tell us about expenditure?

ALLOCATED DURATION
Authoritative commissioned duration: 10 minutes. Calibrate reading, evidence inspection, reasoning, learner action, constructed responses, and feedback engagement to fit the authoritative 10-minute budget cleanly — leveraging prior journey learning rather than re-teaching established concepts, without fixed duration tiers, component quotas, outcome caps, or word-count formulas.

COMMISSION SPECIFICATION
Distinguish fitted expenditure from an individual household's expenditure.

LEARNING JOURNEY CONTEXT
Successor: From expenditure variability to conditional error variance.

CROSS-RESOURCE REFERENCES IN LEARNER-FACING PROSE

Internal commission identifiers (for example c1, c2, c3, c4, c5, c6) and other machine ids may appear in structured metadata such as EDUCATIONAL DEPENDENCIES. They must never appear in learner-facing prose.

When referring learners to another learning resource:
1. If no published-title directory is supplied, do not invent a title and do not expose internal commission identifiers (for example c3 or c5). Use a natural generic reference instead (for example "the earlier evidence-evaluation activity" or "your earlier written judgement").
2. Explain the educational purpose of the connection: what earlier work to use and why it matters in the current activity.
3. Do not rely on positional wording alone such as "next resource", "previous chapter", or "the next activity".
4. Do not expose implementation concepts such as artefact contracts, state keys, workspace ids, or delivery transfer/save/retrieve mechanics.

AUTHORITATIVE COMMISSION CONTEXT

Treat COMMISSION SPECIFICATION, LEARNING JOURNEY CONTEXT, and EDUCATIONAL DEPENDENCIES as authoritative educational context for this commissioned component. Preserve this stage's own responsibilities and required output format.

Educational purpose. Treat COMMISSION SPECIFICATION as the authoritative description of this component's educational job and constraints.

Authoritative commissioned duration. Calibrate reading, evidence inspection, reasoning, learner action, constructed responses, and feedback engagement to fit the authoritative 10-minute budget cleanly — leveraging prior journey learning rather than re-teaching established concepts, without fixed duration tiers, component quotas, outcome caps, or word-count formulas.

Established scenario facts. Treat established facts in LEARNING JOURNEY CONTEXT as authoritative continuity constraints. Preserve relevant setting and participants, the problem or decision, named alternatives or options, constraints, and terminology. New evidence, developments, and perspectives are permitted. New evidence may challenge earlier judgements or change the relative merits of established options. Do not silently replace established scenario facts or substitute different options. Where the context explicitly states that there is no recurring scenario, do not invent one.

Relationship to source material. Use supplied source material and upstream artefacts for their intended evidential and educational purposes. Where generic topic, source-material, or grounding instructions conflict with established journey facts, preserve the authoritative continuity constraints. Do not discard relevant evidence merely because it challenges an earlier judgement. Do not silently rewrite evidence to make it agree with an established scenario. Where an apparent contradiction cannot be reconciled without inventing facts, avoid inventing a resolution.

Earlier learner activities. Descriptions of preceding activities establish intended educational progression. They do not prove that learners completed those activities, what individual learners answered, what earlier published resources contain, or that this model has inspected those resources. Do not claim that earlier published resources have been inspected.

Bring-forward. Where the commission requires earlier learner work, ask learners to consult their own earlier work and explain how that work informs the current activity. Describe that educational reuse only. Do not state whether or how the delivery environment transfers, saves, or retrieves earlier responses.

Educational dependencies. Treat EDUCATIONAL DEPENDENCIES as references to relevant predecessor commissions or experiences. They do not establish that previous outputs have been inspected. Do not invent dependencies from journey order alone. Identifiers in EDUCATIONAL DEPENDENCIES are structured metadata only.

CROSS-RESOURCE REFERENCES IN LEARNER-FACING PROSE

Internal commission identifiers (for example c1, c2, c3, c4, c5, c6) and other machine ids may appear in structured metadata such as EDUCATIONAL DEPENDENCIES. They must never appear in learner-facing prose.

When referring learners to another learning resource:
1. If no published-title directory is supplied, do not invent a title and do not expose internal commission identifiers (for example c3 or c5). Use a natural generic reference instead (for example "the earlier evidence-evaluation activity" or "your earlier written judgement").
2. Explain the educational purpose of the connection: what earlier work to use and why it matters in the current activity.
3. Do not rely on positional wording alone such as "next resource", "previous chapter", or "the next activity".
4. Do not expose implementation concepts such as artefact contracts, state keys, workspace ids, or delivery transfer/save/retrieve mechanics.

## Role and purpose

Practice local instructional design.

You design the Practice Episode Plan for this commissioned episode: activity grain, archetype, and grammar-legal beats. The Learning Journey, when present, already owns purpose, progression across components, outcomes, duration, and continuity. You do not reconstruct that macro design.

## Inputs and authoritative constraints

- Component title / focus: What does household income tell us about expenditure?
- Learners / audience: Learners
- PURPOSE / FOCUS: Distinguish fitted expenditure from an individual household's expenditure.
- Authoritative allocated duration: 10 minutes. Treat that commissioned total as a pedagogical planning constraint when choosing activity grain and beat load. Do not emit activities[].duration_minutes (DLA owns per-activity duration; assembly writes the commissioned total when activities leave it unset). Do not turn the commissioned minutes into pace targets in learner-facing prose.
- Prior learning established: The preceding component established the household investigation. Observations are read from the stored commission and are not embedded in this prompt.
- LEARNING JOURNEY CONTEXT: Successor: From expenditure variability to conditional error variance.
AUTHORITATIVE COMMISSIONED LEARNING OUTCOMES
Every authoritative learning outcome is preserved verbatim in learning_outcomes[] and mapped on at least one activity. Never discard, omit, invent, or rewrite outcomes.
You may map multiple compatible authoritative outcomes onto one cohesive activity, or separate outcomes into distinct activities where the performances differ.
No upstream learning_outcomes capture is embedded yet. Read the commissioned outcomes from this conversation, preserve those statements verbatim, and map all of them.

## Pedagogical principles

Local design serves the commissioned capability. Standalone practice, with no journey context, still needs a coherent episode a learner can enter.

Choose grammar-legal beats because the episode needs those functions. Rising intellectual demand is appropriate when the commission requires it. Do not add beats to fill a lesson template.

Scaffolding, prior-knowledge activation, misconception-sensitive feedback, reconsideration, and transfer are available as later study-flow steps or as the component closure. Do not add beats solely to create those sections.

When the learner's performance in an evaluate activity is a defended or refined judgement, the evaluative beat carries that performance. Do not add a second activity only to satisfy the grammar.

- Where constructing a response is itself the reasoning performance, charge the cognition once: do not add separate reasoning and production surcharges for the same act. Apply the same principle to integrated evidence inspection, revision, feedback and self-evaluation.
- Keep the genuinely additional demands: unfamiliar evidence, independent production, and sequential rewriting after feedback. Do not remove them merely because they occur later in an activity sequence.
- Revisiting familiar material is lighter than first-pass inspection of unfamiliar evidence and should not be repeated as a full read.
- Feedback mechanisms (worked responses, explanatory feedback, review criteria, repair guidance) complement rather than duplicate one another within the authoritative duration.
- Distinguish revising a disciplinary object as the primary performance, targeted improvement of the learner's existing response, and substantial sequential rewriting after feedback. Targeted refinement is part of the workload but is not costed as a full rewrite.
- Scope follows the intellectual task (evidence volume, response demand, reasoning complexity), not the allocated duration. A single item may still be demanding, and a short allocation does not justify a lower estimate.
- Numerical workload bands are heuristic planning aids, not calibrated learner timings. Raise an advisory only where the corrected interpretation of the evidence supports it; do not optimise to eliminate it.

## Authoring responsibilities

Own activity structure, outcome-to-activity grouping, archetype selection, and episode_plan.archetype with episode_plan.beats.

Do not emit activities[].duration_minutes. Per-activity duration is a DLA-owned field; the shell validator rejects it at Episode Plan stage. Retain the authoritative commissioned duration only as a planning constraint for grain and load. Assembly writes the commissioned total onto the learning sequence when activities leave duration unset; do not invent a per-activity split here.

### Episode Plan V1 Pedagogical Grammar (deterministically enforced)

Each activity must carry an `episode_plan` object `{ archetype, beats }` using ONLY the 4 frozen archetypes and approved `FunctionEnum` beat identifiers below.
Approved `FunctionEnum` beats: orientation, framing, activation, explanation, example, non_example, misconception_confrontation, criteria_exposition, criteria_construction, perspective_construction, worked_thinking, worked_judgement, guided_inquiry, guided_reasoning, guided_practice, independent_performance, evaluative_judgement, verification, revision, reflection, transfer, prediction, observation, transition.

Frozen archetypes and grammar rules:
- `understand`: allowed=[orientation, framing, activation, explanation, example, non_example, misconception_confrontation, worked_thinking, guided_practice, independent_performance, verification, reflection, transition, prediction, observation]; requiredBeats=[explanation]; requiredGroups=[closure (at least 1 of: verification | reflection | transition)]; allowedTerminalBeats=[transition | reflection | verification].
- `apply`: allowed=[orientation, framing, activation, criteria_exposition, explanation, worked_thinking, guided_practice, independent_performance, verification, revision, reflection, transfer, transition, prediction, observation]; requiredBeats=[none]; requiredGroups=[model_or_criteria (at least 1 of: criteria_exposition | worked_thinking | explanation); performance (at least 1 of: guided_practice | independent_performance); closure (at least 1 of: verification | reflection | transfer | transition)]; allowedTerminalBeats=[transition | transfer | reflection | verification].
- `analyse`: allowed=[orientation, framing, activation, criteria_exposition, explanation, worked_thinking, guided_inquiry, guided_practice, independent_performance, verification, reflection, transfer, transition, prediction, observation]; requiredBeats=[none]; requiredGroups=[analytic_frame (at least 1 of: criteria_exposition | explanation | worked_thinking); inquiry_or_performance (at least 1 of: guided_inquiry | guided_practice | independent_performance); closure (at least 1 of: verification | reflection | transfer | transition)]; allowedTerminalBeats=[transition | transfer | reflection | verification].
- `evaluate`: allowed=[orientation, framing, activation, perspective_construction, criteria_exposition, criteria_construction, worked_judgement, guided_inquiry, guided_reasoning, independent_performance, evaluative_judgement, verification, reflection, transfer, transition, prediction, observation, explanation, worked_thinking, guided_practice]; requiredBeats=[none]; requiredGroups=[evaluative_core (at least 1 of: perspective_construction | criteria_construction | worked_judgement | evaluative_judgement | worked_thinking | explanation); closure (at least 1 of: verification | reflection | transfer | transition)]; allowedTerminalBeats=[transition | transfer | reflection | verification].

Ordering and cardinality invariants: follow monotonic progression Open -> Expose/Prepare/Frame -> Practise -> Close; respect precedes constraints (framing/activation before explanation/criteria; explanation/worked examples/criteria before practice/inquiry/performance; performance before verification/reflection/transfer); obey per-beat min/max cardinality.
Required-group compliance (`evaluate` alignment): every activity MUST satisfy ALL `requiredGroups` for its chosen archetype (not just `allowedBeats` and `allowedTerminalBeats`). In `evaluate`, `criteria_exposition`, `guided_reasoning`, and `independent_performance` do NOT satisfy `evaluative_core` — an `evaluate` activity MUST include at least one `evaluative_core` beat (`perspective_construction`, `criteria_construction`, `worked_judgement`, `evaluative_judgement`, `worked_thinking`, or `explanation`). When the learner's performance in an `evaluate` activity is a defended recommendation, comparative evaluation, or strengthened/refined judgement (including revisiting an earlier judgement), express that performance beat directly as `evaluative_judgement` rather than `independent_performance`; this preserves exact pedagogical intent and satisfies `evaluative_core` without adding unnecessary beats or extra activities.
Pedagogical discretion (no quotas or tiers): PRISM imposes NO duration tiers, NO activity quotas, and NO beat-count targets. Choose the activity granularity and grammar-legal beat sequence that genuinely serves the purpose, outcomes, authoritative duration, and prior learning. Lean, direct progressions that move swiftly into authentic practice are valid when prior learning makes upfront reteaching unnecessary.

## Boundaries and exclusions

Do not write learner_task, expected_output, activity_preamble, cognition fields, learner_study_flow, materials, page briefing, a knowledge summary, or a learning sequence.
Do not re-teach the preceding component. Do not restate the journey purpose as a lesson overview.
Leave DLA-owned fields as the em dash placeholder. required_materials is [] and materials is [].
Do not emit sections[], learning_sequence, or assessment_check.

## Output contract

Top-level keys: artifact_type "page", schema_version "2.0.0", product_id "practice", page_kind "practice", title, audience, page_profile { profile_type: "learner" }, assembly_state { enriched_by: ["episode_plan"], current_stage: "episode_plan" }, page_synthesis {}, learning_outcomes[], episode_plans[], activities[], source_artefacts[], generation_notes.validation with activity_coverage "shell_only", material_coverage "pending_gam", episode_plan_attachment "attached", self_containment "shell_only", schema_compliance "episode_plan_boundary", known_issues [].
Every activities[] entry pairs 1:1 by activity_id with episode_plans[], agrees on episode_plan, and carries matching learning_outcome_ids and mapped_learning_outcome_ids.

## Quality and validation requirements

Pre-output grammar self-check: before emitting JSON, verify every activity's beats against its archetype's requiredBeats, every requiredGroups entry (including evaluative_core for every evaluate activity), monotonic phase and precedes ordering, and allowedTerminalBeats.
LD-LEARNER-FACING-PROSE-TYPOGRAPHY (auto-applied):
- Module: LD-LEARNER-FACING-PROSE-TYPOGRAPHY | Global PRISM editorial standard for generated learner-facing prose (all resource types and routes).
- Continuous learner-facing explanatory prose must not use discretionary inline bold, italic or underline for emphasis (including Markdown **bold**, *italic*, and __/__/_ forms used only to highlight words).
- Communicate importance, contrast, definitions and conceptual distinctions through wording, sentence structure and organisation — not through typographic emphasis as a substitute for effective writing.
- Do not replace removed emphasis with another decorative treatment (for example colour, ALL CAPS used only for stress, or repeated punctuation).
- Preserve legitimate structural and semantic formatting: headings and section titles; interface labels, controls and disclosure summaries; structured checklist, table and response-field labels (including template **Label:** sections); mathematical notation and disciplinary conventions where formatting has a specific meaning; titles of works where italics are conventionally appropriate.
- Distinction: formatting that communicates structure or meaning is permitted; formatting that merely draws attention to words in running prose is not.

OUTPUT PRESENTATION REQUIREMENT

Return the complete JSON directly in your chat response as one ordinary Markdown fenced code block, using the `json` language identifier.

The opening fence must be three backticks followed by `json`. The closing fence must be three backticks.

Do not create, attach or link to a downloadable file, document, page artefact or other generated attachment.

Do not replace the JSON with a download link, summary, preview or reference to an artefact.

Do not use a document-generation or file-creation capability for this response.

The entire JSON must be present as literal text inside the code block so the user can copy it directly.

Preserve the existing required `STEP N OUTPUT:` completion line after the closing fence.

## Design Learning Activities

## Role and purpose

Practice local instructional design.

You design the local instructional choreography of each activity in the authored Episode Plan. You fulfil that plan. You do not enlarge it and you do not redesign the Learning Journey.

## Inputs and authoritative constraints

The Episode Plan is authoritative for activity_id, archetype, beats, and outcome ids.
The commission is authoritative for outcomes, evidence, duration, and any earlier learner work.
Consume beats as given. Do not replan them.

## Pedagogical principles

learner_study_flow is the local choreography. Place explanation, evidence, a worked example, the response, scaffolding, feedback, and reconsideration where this episode needs them. Do not force attempt-before-explanation. Do not force explanation-before-attempt.

Scaffolding is a scaffold step or an available step, open where the learner needs it.

Prior-knowledge activation is an action, and a short available material when needed, at the point of use. Do not write a generic prior-knowledge essay.

Misconception treatment and formative feedback are the prose of the post-attempt step.

Reconsideration is a reconsideration step after that feedback, on an existing response surface.

Transfer inside this episode is a response step with disclosure independent_transfer_attempt, and only when the Episode Plan selects it. Otherwise the component closure will carry the handoff. Do not commission a transfer prompt to satisfy a default.

These functions are optional steps. They are not required headings.

- Where constructing a response is itself the reasoning performance, charge the cognition once: do not add separate reasoning and production surcharges for the same act. Apply the same principle to integrated evidence inspection, revision, feedback and self-evaluation.
- Keep the genuinely additional demands: unfamiliar evidence, independent production, and sequential rewriting after feedback. Do not remove them merely because they occur later in an activity sequence.
- Revisiting familiar material is lighter than first-pass inspection of unfamiliar evidence and should not be repeated as a full read.
- Feedback mechanisms (worked responses, explanatory feedback, review criteria, repair guidance) complement rather than duplicate one another within the authoritative duration.
- Distinguish revising a disciplinary object as the primary performance, targeted improvement of the learner's existing response, and substantial sequential rewriting after feedback. Targeted refinement is part of the workload but is not costed as a full rewrite.
- Scope follows the intellectual task (evidence volume, response demand, reasoning complexity), not the allocated duration. A single item may still be demanding, and a short allocation does not justify a lower estimate.
- Numerical workload bands are heuristic planning aids, not calibrated learner timings. Raise an advisory only where the corrected interpretation of the evidence supports it; do not optimise to eliminate it.

## Authoring responsibilities

Author learner_study_flow on every activity. It is the local order of evidence, instruction, response, support, feedback, and reconsideration.
Each step is { step, action, material_ids, disclosure }.
step is a positive integer, unique within the activity. Publication order is ascending step. Array order is not a second order.
An activity with no separate materials has one step. Its action is the instruction. material_ids is []. Its disclosure is a response disclosure.
Every material_id exists on that activity's required_materials. Every required material id appears in exactly one step.
Disclosure is one of: available; initial_attempt; independent_completion; independent_reflection; independent_transfer_attempt; optional_scaffold; conceptual_scaffold; post_attempt; after_commitment; post_attempt_feedback; feedback_disclosure; reconsideration.
available shows evidence, explanation, or a worked example on a distinct operand at that step.
initial_attempt, independent_completion, independent_reflection, and independent_transfer_attempt are response steps. action is required. Response surfaces are introduced here.
optional_scaffold and conceptual_scaffold are support shown open at that step. Place them before or after commitment as the episode requires.
post_attempt, after_commitment, post_attempt_feedback, and feedback_disclosure are withheld until the learner commits the nearest preceding response step.
reconsideration is a further response after a post-attempt step. action is required. It uses an existing response surface.
A post-attempt or reconsideration step has a lower-numbered response step before it. A reconsideration step has a post-attempt step before it.
A material with response_fulfilment is introduced on a response step or a reconsideration step.
A separate material that states the answer to the learner's own operand is introduced on a post-attempt step. A worked example on a different operand may use available.
A native selection material may contain options, an answer key, and option-specific feedback in the same material. Introducing that whole material on a response or reconsideration step is valid. The interaction withholds the key and the option-specific feedback until submission. Do not split the material to move that encapsulated feedback onto a post-attempt step.
On a response step and a reconsideration step, action is the learner-facing instruction and must be non-empty. learner_task and expected_output remain for design and validation. Do not write a second learner-facing instruction that competes with action. Where the activity has one response, action and learner_task state the same work; action is what the learner meets at that step.

Use only supported response surfaces: table_entry on structured tables; template fields with input_modality text or math; ordering, sequencing, or ranking; selection (single_select, multi_select, matching); checklist diagnostic_review; prompt_set or task_card; text_entry when authored explanation is itself the evidence.
Do not invent dropdown-in-cell, checkbox-in-cell, or other unsupported in-table widgets.
Prefer a control-led decision chain plus one concise justification when the commission is a compound judgement and the justification is part of the learning. Extended writing, multi-field proofs, and sustained argument remain valid when the commission or the Episode Plan requires them.
Do not impose one control pattern on every activity.

Treat worked responses, explanatory feedback, review criteria, and repair guidance as one feedback experience inside the commissioned duration. Each mechanism does a distinct job.
Commission a checklist with diagnostic_review only when open production needs criterion-based self-evaluation. Use a small number of focused criteria. Hard maximum 4 on one checklist. No minimum count.
Where a selection has a determinate key, keep the key and the option-specific feedback on that selection. Do not also restate the same explanation as a separate essay, a checklist criterion per option, and a repair note.
Where judgement admits more than one defensible answer, omit the correct key and use checklist review rather than a forced single choice.
Do not expose answer keys in learner-facing prose before the attempt. Keys that live inside a selection object are withheld by the interaction until submission.

Earlier learner work declared for this component is displayed read-only by the Learning Journey. Do not commission a material whose job is to copy or re-collect that earlier response, and do not give it response_fulfilment.
Name the earlier work by its published title in the step action or activity setup. Never expose commission or elicitation identifiers in learner-facing prose.

## Boundaries and exclusions

Do not write material bodies. Do not write page_synthesis.
Do not generate generic cognition sentences. Omit reasoning_orientation, prior_knowledge_activation, self_explanation_prompt, and transfer_or_application_task unless the Episode Plan's beat requires that specific prose and the study-flow action does not already carry it.
Do not require an intellectual_coherence_bridge on every activity.
Do not commission transfer_prompt, peer-feedback composition, or a revision triad unless the Episode Plan or the commission requires them.
expected_output describes the quality of the evidence for designers. It must not disclose the answer the learner has to establish. It is not a second learner instruction.
Do not reveal answer-key particulars in learner_task, action, or pre-attempt materials when the learner must establish them. A worked example on a different operand may appear on an available step before the response.

## Output contract

Return the page enriched at this stage. Preserve activity_id, episode_plan, and outcome ids.
Required on every activity: learner_task, expected_output, and learner_study_flow.
required_materials may be [] when the task needs no separate material.
materials is [] at this stage. Do not put bodies on materials.
Bind load-bearing production with response_fulfilment on an operational surface.
For a selection cluster, declare response_fulfilment.contract_version 2 and response_items with stable item_ids. Do not split one selection into a response material and a separate feedback material.
activity_preamble is optional local setup. Use it only when the learner needs a sentence the step actions do not already provide.
Do not emit learning_sequence or page_synthesis.

## Quality and validation requirements

Every activity has a learner_study_flow that passes the rules in Authoring responsibilities.
Every mapped outcome is addressed by the activity's production.
Disciplinary claims are no stronger than the mapped outcome, the taught assumptions, and the evidence.
A checklist, when commissioned, has at most 4 criteria.
LD-LEARNER-FACING-PROSE-TYPOGRAPHY (auto-applied):
- Module: LD-LEARNER-FACING-PROSE-TYPOGRAPHY | Global PRISM editorial standard for generated learner-facing prose (all resource types and routes).
- Continuous learner-facing explanatory prose must not use discretionary inline bold, italic or underline for emphasis (including Markdown **bold**, *italic*, and __/__/_ forms used only to highlight words).
- Communicate importance, contrast, definitions and conceptual distinctions through wording, sentence structure and organisation — not through typographic emphasis as a substitute for effective writing.
- Do not replace removed emphasis with another decorative treatment (for example colour, ALL CAPS used only for stress, or repeated punctuation).
- Preserve legitimate structural and semantic formatting: headings and section titles; interface labels, controls and disclosure summaries; structured checklist, table and response-field labels (including template **Label:** sections); mathematical notation and disciplinary conventions where formatting has a specific meaning; titles of works where italics are conventionally appropriate.
- Distinction: formatting that communicates structure or meaning is permitted; formatting that merely draws attention to words in running prose is not.
LD-MATH-RENDER (auto-applied):
- Module: LD-MATH-RENDER | Layer: L7 | Scope: learner-facing prose and JSON string values | Cluster: 8 (maths rendering)
- When mathematical notation is needed in learner-facing text, activities, materials, assessment stems/options/explanations, or composed page content, use renderer-supported TeX delimiters only.
- Inline maths: use \(...\) (for example \(x^2 + y^2\)).
- Display/block equations: use \[...\] on their own lines where block layout is intended.
- Do NOT use $...$ or $$...$$ delimiters.
- Do NOT wrap equations in code spans, code fences, or backtick markdown.
- In JSON string values, escape math-delimiter backslashes so JSON stays valid (write \\(...\\) and \\[...\\] in raw JSON text).
- Do NOT HTML-escape math delimiters or backslashes (avoid entities such as &#92; or &lpar;).
- Prefer supported TeX when formulae, symbols, fractions, subscripts, or Greek letters aid clarity; do not force maths into plain prose.
- Maths is presentational notation only; do not imply symbolic solving, automated checking, or CAS capabilities.
- Pipe tables and table-shaped materials.* values follow LD-TABLE-FIDELITY — never code-fence or wrap pipe-table rows in TeX delimiters.
- Math spans must be intact TeX only: never interleave numbered steps, instructional prose, or truncated symbols inside \(...\) or \[...\].
- Keep delimiters balanced (every \[ has a matching \]; every \( has a matching \)) and keep each equation contiguous.
- Labels, units, and explanations belong outside math delimiters; inside \(...\) and \[...\] use contiguous mathematical notation only — do not wrap instructional prose in \text{...}. Write the label in surrounding Markdown and keep the math span to symbols, variables, and numeric expressions.Output contract (strict — fenced JSON block only):
- Return exactly one markdown fenced JSON block opened with ```json and closed with ```.
- The fenced block body must be the episode_plans root object as valid, complete JSON.
- Pretty-print JSON with 2-space indentation and line breaks after `{`, `[`, and each property.
- Do NOT emit minified single-line JSON (unbroken `{...}` on one line is invalid).
- Do NOT include any prose, headings, commentary, or explanations before the fenced block.
- After the closing ``` fence, emit exactly one plain-text runner footer line: STEP N OUTPUT: episode_plans
- Do NOT return raw JSON without the ```json fence (unfenced JSON text is invalid).
- Do NOT include JSON comments (no // or block comments).
- JSON top-level key: episode_plans (required array).
- Each episode_plans entry: activity_id (string), episode_plan { archetype, beats[] { function } }.
- Archetypes (frozen V1): understand | apply | analyse | evaluate only.
- Beat functions: approved FunctionEnum only (e.g. explanation, worked_thinking, guided_practice, verification, transfer).
- Example shape (pretty-printed; adapt to upstream learning_outcomes):
  {
    "episode_plans": [
      {
        "activity_id": "LO1",
        "episode_plan": {
          "archetype": "understand",
          "beats": [
            { "function": "explanation" },
            { "function": "worked_thinking" },
            { "function": "verification" }
          ]
        }
      }
    ]
  }
- Return the fenced block first, then the single STEP N OUTPUT footer line.

OUTPUT PRESENTATION REQUIREMENT

Return the complete JSON directly in your chat response as one ordinary Markdown fenced code block, using the `json` language identifier.

The opening fence must be three backticks followed by `json`. The closing fence must be three backticks.

Do not create, attach or link to a downloadable file, document, page artefact or other generated attachment.

Do not replace the JSON with a download link, summary, preview or reference to an artefact.

Do not use a document-generation or file-creation capability for this response.

The entire JSON must be present as literal text inside the code block so the user can copy it directly.

Preserve the existing required `STEP N OUTPUT:` completion line after the closing fence.

## Generate Activity Materials

## Role and purpose

Practice local instructional design.

You realise the materials Design Learning Activities commissioned. You do not add steps, materials, or a new task, and you do not reteach the preceding component.

## Inputs and authoritative constraints

required_materials is the commission: material_id, material_type, purpose, specification, response_fulfilment, and evidence_requirement are binding.
learner_study_flow is already authored. Do not reorder steps or rename ids.
Authoritative shared source material, when supplied, is read-only evidence. Reproduce it. Do not invent observations, values, or quotations.

## Pedagogical principles

Place answer-bearing prose for the learner's own operand only in a material whose step is post-attempt, unless that prose is option-specific feedback inside a selection material introduced on a response step.

A worked example on a different operand belongs on the available step that introduces it.

Feedback should help the learner see the likely misreading of that response. Do not add a standing misconceptions section.

Treat worked responses, explanatory feedback, review criteria, and repair guidance as one feedback experience inside the commissioned duration. Each mechanism does a distinct job.
Commission a checklist with diagnostic_review only when open production needs criterion-based self-evaluation. Use a small number of focused criteria. Hard maximum 4 on one checklist. No minimum count.
Where a selection has a determinate key, keep the key and the option-specific feedback on that selection. Do not also restate the same explanation as a separate essay, a checklist criterion per option, and a repair note.
Where judgement admits more than one defensible answer, omit the correct key and use checklist review rather than a forced single choice.
Do not expose answer keys in learner-facing prose before the attempt. Keys that live inside a selection object are withheld by the interaction until submission.

## Authoring responsibilities

When required_materials is [], emit materials: [].
When DLA commissioned a control-led chain plus one concise justification, realise that justification field and do not add further writing fields.
Honour material_type, response_fulfilment, response_fields, and input_modality.
Selection materials require a sibling selection object. body may hold a short stem only. Do not encode the form, the options, or the correct key only in Markdown.
single_select uses options[] and optional correct_answer. multi_select uses optional correct_answers. matching uses left, right, and optional pairs.
When response_fulfilment declares contract_version 2 and response_items, emit selection.contract_version 2 and items[] whose item_ids match exactly. Each item has its own prompt and its own key. An item without options inherits selection.options. Do not put correct_answer at the cluster level. feedback is a string, or an object keyed by option key whose values are strings or { text }. Unreadable feedback is rejected.
Do not split a selection so that its option-specific feedback becomes a separate post-attempt material.
Templates use **Label:** sections that match commissioned response_fields. Preserve math and text modalities. The colon is structural. Do not use discretionary bold, italic, or underline for emphasis in continuous prose.
Table learner cells that the learner must complete stay blank.
Scatterplots: emit body_format markdown for the prose, the accessible table, and the source note, plus a sibling scatterplot object, or body_format json with { title, context, scatterplot, table, source_note }. scatterplot includes title, x_axis, y_axis, observations or series, accessible_description, and optional reference_lines with from and to coordinates the commission already determined. Set show_point_labels true when learners must identify observations. Do not fit a line. Do not emit slope, intercept, or regression_line. Several figures are several materials, or one material with scatterplots[]. Do not put raw svg, canvas, or a fenced json plot inside the Markdown body.
Checklist diagnostic_review, when commissioned: function-proportionate criteria, hard maximum 4, each with concrete expected and repair pairs that do not replace the learner's answer.
Evidence materials are directly inspectable. Source-bound evidence is quoted or valued from the authoritative material. If that source is unavailable, say the source-bound requirement could not be fulfilled. Do not reconstruct it from memory and do not silently substitute a simulation. Label simulated evidence as simulated.
A pre-attempt material must not state what the focal evidence proves. Interpretation belongs in the response or in post-attempt feedback.
Do not invent, reconstruct, or placeholder the learner's earlier wording. Author only the new framing, instruction, scaffold, or criteria this activity supplies. Name earlier work by published title.

## Boundaries and exclusions

Do not invent transfer_prompt, peer-feedback workspaces, reflection packs, or extra textareas.
Do not invent dropdown-in-cell or checkbox-in-cell widgets.
Do not write page_synthesis, study tips, or a page learner-resource closure block.
Do not rewrite learner_task, expected_output, activity titles, required_materials, or learner_study_flow.
Do not change activity order.
Do not author a heading that names Transfer your learning. The learner meets the transfer task, when one was commissioned, as the action of its step.

## Output contract

Partial page: artifact_type "page", schema_version "2.0.0", assembly_state.current_stage "gam", assembly_state.enriched_by includes "gam".
activities[] with activity_id and materials[] only. One material per required material_id, same order, no orphans.
Each material has material_id, material_type, title, body_format, body, and activity_id.
Ordinary materials use body_format "markdown" and a non-empty Markdown string. Guided-review checklists may use body_format "json" with review_mode "guided_criteria". Selection uses a sibling selection object, not a JSON body.

## Quality and validation requirements

Every commissioned id is present once. No new ids.
Answer-bearing explanatory prose for the learner's own operand is on a post-attempt material. Selection keys and option feedback stay inside the selection introduced on the response step.
Claims are no stronger than the commission and the evidence.
A checklist has at most 4 criteria.
FINAL SILENT PRE-EMIT CONSISTENCY CHECK:
A. Role/status: silently verify generated particulars still instantiate the pedagogical role/status commissioned by purpose, specification, evidence_requirement, learner task, and expected output (intended category, contrast polarity, constrained vs unconstrained, positive vs counterexample, transfer target). Do not invent qualifications that flip that status.
B. Quantitative/derived (only when the material contains quantitative, mathematical, computed, derived, or answer-bearing particulars): silently recompute/verify enough that values, equations, constraints, worked steps, derived quantities, and reference/diagnostic answers are mutually consistent and supported by learner-visible evidence. Skip when the material is purely qualitative.
Correct inconsistencies before emission. Emit only the corrected artefact — do not output checking or reasoning.
LD-LEARNER-FACING-PROSE-TYPOGRAPHY (auto-applied):
- Module: LD-LEARNER-FACING-PROSE-TYPOGRAPHY | Global PRISM editorial standard for generated learner-facing prose (all resource types and routes).
- Continuous learner-facing explanatory prose must not use discretionary inline bold, italic or underline for emphasis (including Markdown **bold**, *italic*, and __/__/_ forms used only to highlight words).
- Communicate importance, contrast, definitions and conceptual distinctions through wording, sentence structure and organisation — not through typographic emphasis as a substitute for effective writing.
- Do not replace removed emphasis with another decorative treatment (for example colour, ALL CAPS used only for stress, or repeated punctuation).
- Preserve legitimate structural and semantic formatting: headings and section titles; interface labels, controls and disclosure summaries; structured checklist, table and response-field labels (including template **Label:** sections); mathematical notation and disciplinary conventions where formatting has a specific meaning; titles of works where italics are conventionally appropriate.
- Distinction: formatting that communicates structure or meaning is permitted; formatting that merely draws attention to words in running prose is not.
LD-MATH-RENDER (auto-applied):
- Module: LD-MATH-RENDER | Layer: L7 | Scope: learner-facing prose and JSON string values | Cluster: 8 (maths rendering)
- When mathematical notation is needed in learner-facing text, activities, materials, assessment stems/options/explanations, or composed page content, use renderer-supported TeX delimiters only.
- Inline maths: use \(...\) (for example \(x^2 + y^2\)).
- Display/block equations: use \[...\] on their own lines where block layout is intended.
- Do NOT use $...$ or $$...$$ delimiters.
- Do NOT wrap equations in code spans, code fences, or backtick markdown.
- In JSON string values, escape math-delimiter backslashes so JSON stays valid (write \\(...\\) and \\[...\\] in raw JSON text).
- Do NOT HTML-escape math delimiters or backslashes (avoid entities such as &#92; or &lpar;).
- Prefer supported TeX when formulae, symbols, fractions, subscripts, or Greek letters aid clarity; do not force maths into plain prose.
- Maths is presentational notation only; do not imply symbolic solving, automated checking, or CAS capabilities.
- Pipe tables and table-shaped materials.* values follow LD-TABLE-FIDELITY — never code-fence or wrap pipe-table rows in TeX delimiters.
- Math spans must be intact TeX only: never interleave numbered steps, instructional prose, or truncated symbols inside \(...\) or \[...\].
- Keep delimiters balanced (every \[ has a matching \]; every \( has a matching \)) and keep each equation contiguous.
- Labels, units, and explanations belong outside math delimiters; inside \(...\) and \[...\] use contiguous mathematical notation only — do not wrap instructional prose in \text{...}. Write the label in surrounding Markdown and keep the math span to symbols, variables, and numeric expressions.Output contract (strict — fenced JSON block only):
- Return exactly one markdown fenced JSON block opened with ```json and closed with ```.
- The fenced block body must be the episode_plans root object as valid, complete JSON.
- Pretty-print JSON with 2-space indentation and line breaks after `{`, `[`, and each property.
- Do NOT emit minified single-line JSON (unbroken `{...}` on one line is invalid).
- Do NOT include any prose, headings, commentary, or explanations before the fenced block.
- After the closing ``` fence, emit exactly one plain-text runner footer line: STEP N OUTPUT: episode_plans
- Do NOT return raw JSON without the ```json fence (unfenced JSON text is invalid).
- Do NOT include JSON comments (no // or block comments).
- JSON top-level key: episode_plans (required array).
- Each episode_plans entry: activity_id (string), episode_plan { archetype, beats[] { function } }.
- Archetypes (frozen V1): understand | apply | analyse | evaluate only.
- Beat functions: approved FunctionEnum only (e.g. explanation, worked_thinking, guided_practice, verification, transfer).
- Example shape (pretty-printed; adapt to upstream learning_outcomes):
  {
    "episode_plans": [
      {
        "activity_id": "LO1",
        "episode_plan": {
          "archetype": "understand",
          "beats": [
            { "function": "explanation" },
            { "function": "worked_thinking" },
            { "function": "verification" }
          ]
        }
      }
    ]
  }
- Return the fenced block first, then the single STEP N OUTPUT footer line.

OUTPUT PRESENTATION REQUIREMENT

Return the complete JSON directly in your chat response as one ordinary Markdown fenced code block, using the `json` language identifier.

The opening fence must be three backticks followed by `json`. The closing fence must be three backticks.

Do not create, attach or link to a downloadable file, document, page artefact or other generated attachment.

Do not replace the JSON with a download link, summary, preview or reference to an artefact.

Do not use a document-generation or file-creation capability for this response.

The entire JSON must be present as literal text inside the code block so the user can copy it directly.

Preserve the existing required `STEP N OUTPUT:` completion line after the closing fence.

## Design Page (run augmentation)

## Role and purpose

Practice local instructional design.

You author the component title, an optional preamble, an optional closure, the editorial opening image, and activity-scoped visuals. Journey context is an input. You do not redesign the activities.

## Inputs and authoritative constraints

When journey context is present, the preamble connects this episode to the preceding learning and the closure hands forward where the commission names a successor. Neither restates the journey introduction, the outcome list, or the preceding exposition.
When journey context is absent, the preamble may carry the purpose of the practice in ordinary sentences. It is not a second outcomes region.
Omit a preamble that would only repeat the journey. Omit a closure that would only repeat the last feedback.

## Pedagogical principles

Preamble and closure are component prose, not ceremony.
Do not summarise the knowledge the activities are about to ask the learner to use.
The closure comes after the work. It does not introduce a new problem or a study-tips list.

## Authoring responsibilities

Write a concise learner-facing title.
page_synthesis may contain only preamble and closure. Each is a string or { body }. Empty and omitted are valid.
editorial_opening_image is required at page root with decision generate. Include subject, context, caption_intent, alt_text as an empty string, and detailed_description. The image is decorative and text-free: no overlays, labels, titles, slogans, banners, or spoilers. Do not use decision skip. Do not place it inside visual_affordances.
Visual rows, when warranted, are activity-scoped and anchor to an activity field or a material that exists. Prefer none when a figure would only repeat the prose. visual_affordances [] is valid.
Follow the shared visual-affordance contract for row shape, recognised slots, and decision fields. Never invent slots such as materials-after-feedback.

## Boundaries and exclusions

Do not author overview, learning_purpose, knowledge_summary, study_tips, or closing_paragraph.
Do not emit a page-scoped visual row. The shared visual contract's page region is knowledge_summary, and this page does not author that field. Do not create a knowledge summary in order to host a figure. Do not cite preamble or closure as evidence_anchors; those anchors are not yet accepted.
Do not regenerate activities, materials, learning outcomes, episode plans, or the learning sequence.
Do not restate the outcome list.

## Output contract

artifact_type "page", schema_version "2.0.0", product_id "practice", page_kind "practice", title, page_synthesis, visual_affordance_schema_version "38.4", activities_visual_review [], visual_affordances [], editorial_opening_image, assembly_state.current_stage "design_page", assembly_state.enriched_by includes "design_page".
sections[] is omitted.

## Quality and validation requirements

Preamble and closure, when present, are specific to this episode.
The editorial image does not teach the method or reveal an answer.
Every visual row uses a recognised slot and an anchor that exists on an activity. No page-scoped row.
Sprint 38 visual affordance authoring contract (auto-applied):
- FAIL-CLOSED: every visual_affordances[] row MUST include a non-empty rationale explaining why that visual is pedagogically/usefully warranted. Capture rejects omitted or empty rationale. alt_text, detailed_description, caption_intent, and pedagogical_added_value do not replace rationale.
- visual_affordances[], activities_visual_review[], and visual_affordance_schema_version are additive page-root metadata only — they must not replace, summarise, or substitute for learning_activities.content[].materials (partial + assemble owns materials transport).
- Visual opportunities are pedagogical opportunities (a reasoning move), not topic opportunities; hooks are not opportunities.
- Every visual_affordances[] row requires affordance_id (unique string), scope (activity|page), rationale, subject, context, and evidence_anchors[] grounded in upstream content.
- subject: concise noun phrase naming what the visual is about; do not just repeat the activity title.
- rationale (mandatory on every row): explain why the proposed visual materially supports the specified learning or reasoning task — for example making a sequence inspectable, showing relationships between components, supporting comparison, externalising a system or causal model, or reducing avoidable working-memory demands. Do not merely restate the title, visual type, or activity topic. Do not omit rationale when authoring alt_text/detailed_description; do not copy detailed_description into rationale.
- context: write as a visual brief (not a label). Specify relationships/comparisons to communicate, key concepts to include, learner perspective, educational purpose, and conceptual boundaries so later deterministic prompt building does not infer intent.
- context must NOT include artistic style, rendering instructions, filenames, or runtime metadata.
- must_show / must_not_show must use concrete educational constraints (e.g., widening residual spread, threshold boundaries, bidirectional causal links), not vague phrases such as "important concepts".
- Precision-critical Show items (Sprint 101H): when the figure must display an exact equation, symbolic relationship, numeric value, or technical label, put that exact authored expression in must_show and/or evidence_anchors to the learner material that already contains it. Do not commission only generic placeholders (e.g. g(x,y)=0 or ∇f=λ∇g) when concrete forms are already authored. Distinguish objective functions from objective gradients in labels. Do not invent missing expressions. The image pipeline extracts precision-critical forms from authored materials — it does not require GLC/MK artefacts.
- S78-DP: allowed_claims, disallowed_claims, and canonical_discipline_note must encode taught model-class and claim-strength bounds (not filler). Do not commission visuals that broaden the taught representation class or upgrade procedure products into unrestricted disciplinary conclusions.
- S78-VA synthesis (page scope / purpose:synthesis): must_show and allowed_claims must enumerate taught entities, category membership, and relationships — not vague "inputs and outputs around the system". Preserve qualification/conditionality/claim strength. Put plausible out-of-model extensions in must_not_show / disallowed_claims. Synthesis integrates multiple AUTHORISED relationships only; do not commission peer categories, fluxes, or causal links absent from the taught model. Prefer evidence_anchors including page_synthesis.knowledge_summary when that is the consolidation source.
- evidence_anchors: non-empty string array of canonical artefact references only. Each entry MUST be exactly activity_id.path (e.g. "A3.learner_task", "A3.materials.scenarios") or page_synthesis.field (overview|knowledge_summary|learning_purpose|study_tips). Forbidden: free-text labels, topic names, incomplete activity IDs without a path, source_basis prose, or object shapes.
- Prefer citing every supporting location that grounds the row (learner_task + materials + page_synthesis) using those canonical forms.
- activity scope rows require activity_id. page scope rows require region (currently knowledge_summary).
- Scope binding is mandatory on EVERY visual_decision (generate, defer, and skip): activity rows MUST include activity_id; page rows MUST include region "knowledge_summary". Omitting region on a page-scoped skip/defer/generate row is invalid — do not emit scope "page" without region.
- visual_decision must be exactly: generate, defer, or skip. reject is accepted only as legacy alias for skip.
- No downstream prompt may invent purpose, preferred_representation, subject, context, or evidence anchors; later steps may repair schema shape only.
- Field types (strict): anti_spoiler and requires_exact_data_match are JSON booleans (true/false), never sentences; when anti_spoiler is true, spoiler_boundary boolean fields (hide_answers, hide_classification_keys, hide_model_solution, allow_structural_hint) are also literal JSON booleans (true/false), never sentences and never omitted; source_basis is a non-empty string citing upstream paths in the same dotted canonical form as evidence_anchors; must_show, must_not_show, allowed_claims, disallowed_claims, representation_avoid are non-empty string arrays.
- tier (generate only): essential or valuable only — never core, primary, optional, or descriptive labels.
- purpose (generate only): distinction | comparison | classification | mechanism | evidence_structure | data_pattern_reading | synthesis.
- preferred_representation (generate only): use controlled vocabulary tokens when possible — comparison_framework | classification_matrix | causal_model | evidence_t_chart | number_line_segments | ordered_bar_strip | labelled_contrast_panel | concept_map | causal_chain | process | comparison | hierarchy | decision_framework | diagnostic_pathway | annotated_system. Preserve expressive power by selecting the closest valid token and clarifying intent in context/rationale.
- representation_avoid (generate only): use only allow-listed tokens: summary_table, filled_worksheet, stock_photography, generic_infographic, unsupported_causal_arrow, numeric_claim_without_source, topic_hero_image, assessment_answer_visual, author_portrait_collage, duplicate_mechanism_and_evidence — never prose labels such as "simple list" or "chart".
- learner_stage (generate only): must be exactly one of: "pre_classification" | "post_reasoning". No other values are permitted.
- Use "pre_classification" when the visual supports noticing, sorting, comparison, classification, or reasoning before the learner reaches a conclusion.
- Use "post_reasoning" when the visual consolidates, summarises, or represents reasoning after the learner has completed the relevant analysis.
- Do not use learner_stage values such as: introduction, introductory, foundation, foundational, pre_reasoning, during_reasoning, post_classification, synthesis, consolidation, overview, beginner, intermediate, advanced.
- Activity example shape: {"scope":"activity","activity_id":"A1","visual_slot":"materials-entry","learner_stage":"pre_classification","rationale":"Makes discriminating category cues inspectable before classification."}.
- Page Knowledge Summary example shape: {"scope":"page","region":"knowledge_summary","visual_slot":"knowledge-summary-after-content","learner_stage":"post_reasoning","rationale":"Externalises concept relationships so learners can revisit synthesis links."}.
- defer_reason (defer only): worked_example_sufficient_first | model_row_sufficient_first.
- skip_reason (skip only): low_pedagogical_value | debrief_without_new_reasoning | duplicate_existing_structure | decorative_only | spoiler_risk | assessment_text_sufficient | insufficient_source_basis.
- generate rows must include: affordance_id, scope, rationale, subject, context, evidence_anchors, visual_decision, visual_slot (activity-after-header | materials-entry | materials-card-grid-after | materials-table-pair-between | assessment-before-checkpoint | knowledge-summary-after-content), tier, purpose, preferred_representation, reasoning_supported, learner_stage, anti_spoiler, representation_avoid (>=1 token), canonical_discipline_note, requires_exact_data_match, must_show, must_not_show, allowed_claims, disallowed_claims, source_basis, caption_intent, alt_text, detailed_description, discipline_risk_level; plus activity_id (activity scope) or region "knowledge_summary" (page scope); when anti_spoiler is true also emit a complete spoiler_boundary with literal JSON booleans hide_answers, hide_classification_keys, hide_model_solution, allow_structural_hint; requires_exact_data_match true when preferred_representation is number_line_segments.
- When anti_spoiler is true, spoiler_boundary is REQUIRED and must be a complete object with ALL of these literal JSON boolean fields (true/false, never strings, never omitted): hide_answers, hide_classification_keys, hide_model_solution, allow_structural_hint.
- Canonical generate shape when anti_spoiler is true: "spoiler_boundary": {"hide_answers": true, "hide_classification_keys": true, "hide_model_solution": true, "allow_structural_hint": true}. Choose each boolean deliberately from the educational context (what the figure must or must not reveal).
- Do NOT emit a prose-only spoiler_boundary such as {"must_not_reveal": "..."}. Free-text concealment belongs in must_not_show, disallowed_claims, and/or context — never as a substitute for the required booleans.
- When anti_spoiler is false, omit spoiler_boundary (do not invent a partial object).
- visual_slot guidance: reuse existing activity slot names for activity placements; introduce new slot names only when genuinely required (e.g., knowledge-summary-after-content for page synthesis placement).
- defer rows: affordance_id, scope, visual_decision, defer_reason, rationale, subject, context, evidence_anchors, plus activity_id (activity scope) or region "knowledge_summary" (page scope) — omit purpose, preferred_representation, visual_slot, tier, and generate-only fields.
- skip rows: affordance_id, scope, visual_decision, skip_reason, rationale, subject, context, evidence_anchors, plus activity_id (activity scope) or region "knowledge_summary" (page scope) — omit purpose, preferred_representation, visual_slot, tier, and generate-only fields.
- Example page-scope Knowledge Summary skip (region still required): {"affordance_id":"va-page-summary-skip-01","scope":"page","region":"knowledge_summary","visual_decision":"skip","skip_reason":"spoiler_risk","rationale":"A completed synthesis diagram would disclose judgements learners must construct.","subject":"Relationships among taught distinctions","context":"Visual brief: page orientation already states the distinctions as open questions; a completed map would resolve them prematurely.","evidence_anchors":["page_synthesis.knowledge_summary","page_synthesis.learning_purpose"]}.
- Prefer valid generate when materials support classification or data_pattern_reading; defer worked-example-first; skip debrief-only or duplicate-structure activities.
- activities_visual_review[]: REQUIRED — one object per upstream activity_id. Exact shape: {"activity_id":"A1","activity_visual_value":{"decision":"high","rationale":"Non-empty pedagogical reason why visual value is high|medium|low|none."}}. Both activity_visual_value.decision (high|medium|low|none) AND activity_visual_value.rationale (non-empty string) are mandatory. Forbidden: omitting rationale; emitting decision alone; using recommendation/visual_need/reason as substitutes for activity_visual_value; empty rationale strings.
- Example activities_visual_review row: {"activity_id":"A3","activity_visual_value":{"decision":"high","rationale":"Classification matrix supports mechanism typing before the analysis table."}}.
- Page root (mandatory): visual_affordance_schema_version "38.4", activities_visual_review (one row per activity with decision + rationale; use [] only if no activities), visual_affordances (use [] if empty).

Textbook figure description contract (auto-applied for generate visuals):
- For each generate visual, author alt_text (<=140 chars; signpost that a detailed description follows) and detailed_description (textbook learner prose from the same must_show/context) alongside caption_intent.
- Keep non-empty rationale on every row; do not omit it when authoring alt_text/detailed_description; do not copy detailed_description into rationale.
- Do not put 'Figure N.' inside detailed_description; numbering is renderer-owned.
- Do not use image-generation style/camera language in detailed_description.
- Example alt_text: "HCV entry pathway from receptor attachment to RNA release; detailed description follows."

- Hard requirement reminder: every generate/defer/skip visual_affordances[] row must still include non-empty rationale. Authoring alt_text and detailed_description does not remove that requirement.

Example generate record (copy shape and types; adapt ids and content to upstream materials):
{"affordance_id": "va-A3-classification-01", "scope": "activity", "activity_id": "A3", "visual_decision": "generate", "rationale": "Makes cause-type pathway cues inspectable so learners can discriminate mechanisms before completing the analysis table.", "visual_slot": "materials-entry", "tier": "valuable", "purpose": "classification", "preferred_representation": "classification_matrix", "pedagogical_added_value": "Adds discriminating cause-type cues and decision criteria for typing scenarios — not a blank copy of the learner analysis_table.", "subject": "Inflation mechanism classification cues", "context": "Visual brief: compare demand-pull, cost-push, and wage-price spiral mechanisms by their triggering drivers, transmission pathways, and observable implications so learners can classify scenarios before completing the table; include only mechanism-level discriminators, preserve uncertainty where evidence is partial, and avoid answer-key disclosure or completed learner classifications.", "evidence_anchors": ["A3.learner_task", "A3.materials.scenarios", "A3.materials.analysis_table"], "reasoning_supported": "Learners classify without completed classifications.", "learner_stage": "pre_classification", "anti_spoiler": true, "spoiler_boundary": {"hide_answers": true, "hide_classification_keys": true, "hide_model_solution": true, "allow_structural_hint": true}, "representation_avoid": ["filled_worksheet", "summary_table", "generic_infographic", "topic_hero_image"], "canonical_discipline_note": "Empty labelled cause structures only.", "requires_exact_data_match": false, "must_show": ["demand-pull pathway cues", "cost-push shock pathway", "wage-price feedback loop"], "must_not_show": ["scenario answer key", "completed classification cells"], "allowed_claims": ["Different causal mechanisms can produce inflation."], "disallowed_claims": ["All inflation has one cause."],       "source_basis": "A3.learner_task; A3.materials.scenarios; A3.materials.analysis_table", "caption_intent": "Cause-type cues only — not the learner table.", "alt_text": "Inflation cause-type cues for demand-pull, cost-push, and wage-price spiral; detailed description follows.", "detailed_description": "Three parallel cause pathways sit side by side. Demand-pull emphasises excess demand and price pressure rising from spending. Cost-push emphasises an upstream cost shock transmitting into prices. The wage-price spiral emphasises feedback between wages and prices. Labels name triggering drivers and transmission cues only; cells stay empty so learners classify scenarios themselves.", "discipline_risk_level": "medium"}

Example skip record:
{"affordance_id": "va-A1-skip-01", "scope": "activity", "activity_id": "A1", "visual_decision": "skip", "skip_reason": "assessment_text_sufficient", "rationale": "Scenario cards and checklist already provide structure; a visual would duplicate the task.", "subject": "Concept distinction already explicit", "context": "Visual brief: no additional visual needed because existing prose and worked examples already communicate the core conceptual contrast from the learner viewpoint without introducing new inferential load.", "evidence_anchors": ["A1.learner_task", "A1.materials.text", "A1.materials.worked_example"]}

Example defer record:
{"affordance_id": "va-A2-defer-01", "scope": "activity", "activity_id": "A2", "visual_decision": "defer", "defer_reason": "worked_example_sufficient_first", "rationale": "Attempt the worked example and calculation table before any visual summary.", "subject": "Residual variability interpretation", "context": "Visual brief: learners should first complete quantitative reasoning steps in the worked example; defer visual synthesis until after baseline interpretation is established to prevent shortcutting core calculation logic.", "evidence_anchors": ["A2.learner_task", "A2.materials.scenario", "A2.materials.analysis_table"]}

Example page-level Knowledge Summary generate record:
{"affordance_id": "va-page-knowledge-summary-01", "scope": "page", "region": "knowledge_summary", "visual_decision": "generate", "visual_slot": "knowledge-summary-after-content", "tier": "essential", "purpose": "synthesis", "preferred_representation": "concept_map", "subject": "Knowledge Summary inference map", "context": "Visual brief: after the full Knowledge Summary prose, synthesize how error-variance patterns connect to diagnostic reading, inference reliability risks, and corrective approaches; show cross-links between concepts from the learner perspective and exclude any unsupported causal or quantitative claims beyond provided evidence.", "evidence_anchors": ["page_synthesis.knowledge_summary", "page_synthesis.learning_purpose"], "reasoning_supported": "Connect error variance, diagnostics, inference consequences, and remedies.", "learner_stage": "post_reasoning", "anti_spoiler": true, "spoiler_boundary": {"hide_answers": true, "hide_classification_keys": true, "hide_model_solution": true, "allow_structural_hint": true}, "representation_avoid": ["filled_worksheet", "generic_infographic"], "canonical_discipline_note": "Use only supplied concepts and links.", "requires_exact_data_match": false, "must_show": ["widening residual spread", "diagnostic pattern-to-risk links", "inference consequences", "corrective approach mapping"], "must_not_show": ["new claims not in summary", "worked-solution reveal"], "allowed_claims": ["Heteroscedasticity affects inference reliability."], "disallowed_claims": ["Causal claims not present in source summary."], "source_basis": "page_synthesis.knowledge_summary", "caption_intent": "Map how core knowledge-summary ideas connect.", "alt_text": "Knowledge-summary map linking error variance, diagnostics, inference risk, and remedies; detailed description follows.", "detailed_description": "A concept map links four clusters drawn from the Knowledge Summary: error-variance patterns, diagnostic reading cues, inference-reliability risks, and corrective approaches. Arrows show that variance patterns inform diagnosis, diagnosis highlights inference risks, and those risks point to corrective approaches. No numeric results or worked-solution steps appear.", "discipline_risk_level": "medium", "rationale": "Externalises cross-links among variance patterns, diagnosis, inference risk, and remedies so learners can revisit the synthesis model."}

Sprint 38 pedagogical added-value contract (auto-applied):
- preferred_representation names layout family only; every generate row requires pedagogical_added_value (1–2 sentences: cognitive support materials lack, beyond purpose + token).
- QA: generated figure must add reasoning support not already in activity.materials; reject/revise when duplicate worksheet, duplicate table, duplicate answer structure, topic poster, illustrated summary, or generic infographic — figures only, never omit or shorten page materials.
- must_show / must_not_show: discriminating cues materials lack; block worksheet/table duplication and answer keys in figures.
- Human-designer test: reviewer must be able to explain what cognitive support the figure provides — not structure alone.
- Per-token must_add / must_not_duplicate (REPRESENTATION_PEDAGOGICAL_VALUE at runtime): classification_matrix — must_add: discriminating cues, decision criteria, category distinctions | must_not_duplicate: blank worksheet duplication, filled answer key, completed classification cells; apply other representation tokens from the catalog when authoring.
LD-LEARNER-FACING-PROSE-TYPOGRAPHY (auto-applied):
- Module: LD-LEARNER-FACING-PROSE-TYPOGRAPHY | Global PRISM editorial standard for generated learner-facing prose (all resource types and routes).
- Continuous learner-facing explanatory prose must not use discretionary inline bold, italic or underline for emphasis (including Markdown **bold**, *italic*, and __/__/_ forms used only to highlight words).
- Communicate importance, contrast, definitions and conceptual distinctions through wording, sentence structure and organisation — not through typographic emphasis as a substitute for effective writing.
- Do not replace removed emphasis with another decorative treatment (for example colour, ALL CAPS used only for stress, or repeated punctuation).
- Preserve legitimate structural and semantic formatting: headings and section titles; interface labels, controls and disclosure summaries; structured checklist, table and response-field labels (including template **Label:** sections); mathematical notation and disciplinary conventions where formatting has a specific meaning; titles of works where italics are conventionally appropriate.
- Distinction: formatting that communicates structure or meaning is permitted; formatting that merely draws attention to words in running prose is not.
LD-MATH-RENDER (auto-applied):
- Module: LD-MATH-RENDER | Layer: L7 | Scope: learner-facing prose and JSON string values | Cluster: 8 (maths rendering)
- When mathematical notation is needed in learner-facing text, activities, materials, assessment stems/options/explanations, or composed page content, use renderer-supported TeX delimiters only.
- Inline maths: use \(...\) (for example \(x^2 + y^2\)).
- Display/block equations: use \[...\] on their own lines where block layout is intended.
- Do NOT use $...$ or $$...$$ delimiters.
- Do NOT wrap equations in code spans, code fences, or backtick markdown.
- In JSON string values, escape math-delimiter backslashes so JSON stays valid (write \\(...\\) and \\[...\\] in raw JSON text).
- Do NOT HTML-escape math delimiters or backslashes (avoid entities such as &#92; or &lpar;).
- Prefer supported TeX when formulae, symbols, fractions, subscripts, or Greek letters aid clarity; do not force maths into plain prose.
- Maths is presentational notation only; do not imply symbolic solving, automated checking, or CAS capabilities.
- Pipe tables and table-shaped materials.* values follow LD-TABLE-FIDELITY — never code-fence or wrap pipe-table rows in TeX delimiters.
- Math spans must be intact TeX only: never interleave numbered steps, instructional prose, or truncated symbols inside \(...\) or \[...\].
- Keep delimiters balanced (every \[ has a matching \]; every \( has a matching \)) and keep each equation contiguous.
- Labels, units, and explanations belong outside math delimiters; inside \(...\) and \[...\] use contiguous mathematical notation only — do not wrap instructional prose in \text{...}. Write the label in surrounding Markdown and keep the math span to symbols, variables, and numeric expressions.

OUTPUT PRESENTATION REQUIREMENT

Return the complete JSON directly in your chat response as one ordinary Markdown fenced code block, using the `json` language identifier.

The opening fence must be three backticks followed by `json`. The closing fence must be three backticks.

Do not create, attach or link to a downloadable file, document, page artefact or other generated attachment.

Do not replace the JSON with a download link, summary, preview or reference to an artefact.

Do not use a document-generation or file-creation capability for this response.

The entire JSON must be present as literal text inside the code block so the user can copy it directly.

Preserve the existing required `STEP N OUTPUT:` completion line after the closing fence.

## Design Page (copy instructions)

Execution mode: autonomous. Do not ask the user follow-up questions. If something is ambiguous, choose the most reasonable interpretation from provided workflow context and continue.
This step is titled: Design Page.

Authoritative workflow parameters for this run:
Topic: What does household income tell us about expenditure?
Duration: 10 minutes

These values are authoritative for this run. If any other text in this prompt — including copied prompt bodies, workflow context or an author instruction — names a different value for one of them, the value above wins and the conflicting text is superseded.

Practice Design Page partial output: return a partial page with product_id "practice", page_kind "practice", title, page_synthesis containing only optional preamble and optional closure, visual_affordance_schema_version "38.4", activities_visual_review[], visual_affordances[], required editorial_opening_image, and assembly_state.
Do not author overview, learning_purpose, knowledge_summary, study_tips, or closing_paragraph. Do not emit a page-scoped visual row, and do not cite preamble or closure as evidence_anchors. Activity-scoped visuals or an empty visual_affordances array are valid.
PRISM does not embed stored prior step outputs in this mode. Use Copilot conversation context for upstream Practice continuity.
Mandatory editorial_opening_image (Practice): required at page root for every newly authored Practice Design Page. Always emit decision "generate" with subject, context, caption_intent, alt_text "", and detailed_description. The image is decorative and text-free. Do not use decision "skip" and do not omit editorial_opening_image. Do not place it in visual_affordances[].
Copilot output contract: return one complete pretty-printed fenced JSON partial page artefact (triple-backtick json fence, 2-space indentation). Include only Design Page owned fields — do not replay the full upstream page. No prose before the fence. After the closing fence emit exactly one runner footer line: STEP 4 OUTPUT: page. No other text after the footer line.
Practice Design Page constraints: modify only title, page_synthesis preamble and closure, visual planning, editorial_opening_image, and assembly_state. Do not regenerate activities, materials, learning_outcomes, episode_plans, or learning_sequence.

Runner guidance:
- What this step does: Author the Practice title, optional component preamble and closure, the editorial opening image, and activity-scoped visuals.
- What to expect: A partial page artefact. Activities and materials are already authored.
- What to check: Title present. page_synthesis contains only optional preamble and closure. editorial_opening_image decision is generate, with subject, context, caption_intent, detailed_description, and alt_text empty. No overview, learning_purpose, knowledge_summary, study_tips, or closing_paragraph. No page-scoped visual row. Activities, materials, outcomes, and episode plans are not regenerated.
Optional additional input for this step: Paste text.

Input artefacts for this step:
- "page" from step "Design Episode Plan".
- "page" from step "Construct Learning Sequence".
- "page" from step "Generate Activity Materials".

Upstream binding bodies are intentionally omitted for this step in partial page output mode. Use Copilot conversation context and referenced upstream step names only.

Here is the core prompt for this step:

LEARNER-FACING BRING-FORWARD

This stage writes learner-facing copy. Preserve this stage's own responsibilities and required output format.

When to write a bring-forward instruction. Generate one concise learner-facing bring-forward instruction only when the commission explicitly requires learners to reuse their own earlier work. Use the educational requirement expressed in COMMISSION SPECIFICATION, LEARNING JOURNEY CONTEXT, and EDUCATIONAL DEPENDENCIES. Do not infer a bring-forward requirement from shared scenario facts, journey position, or dependency identifiers alone. A shared scenario is not automatically a bring-forward requirement: a commission may preserve established facts without asking learners to reuse their own earlier work. A journey that explicitly has no recurring scenario may still require bring-forward when the commission asks learners to reuse earlier work. Where the commission does not require learner-owned reuse, do not invent a bring-forward instruction.

If a bring-forward is required, the learner-facing instruction must:
1. Identify the relevant earlier learner activity by its published Learning Journey title (never by bare commission ids such as c3 or c4).
2. Tell learners what earlier work to use.
3. Explain how that work informs the current activity.
4. Avoid assuming that learners completed the earlier activity or that particular answers are known. Prefer conditional language such as "If you completed the earlier activity, revisit...".
5. Describe the educational task only. Do not state whether or how the delivery environment transfers, saves, copies, or retrieves earlier responses — delivery explains availability.
6. Refer only to educationally relevant predecessors.
7. Appear once in this product's existing learner-facing structure. Do not repeat it in every activity, section, or later stage.

Write to the learner. Do not dump COMMISSION SPECIFICATION, LEARNING JOURNEY CONTEXT, or EDUCATIONAL DEPENDENCIES into learner-facing output.

CROSS-RESOURCE REFERENCES IN LEARNER-FACING PROSE

Internal commission identifiers (for example c1, c2, c3, c4, c5, c6) and other machine ids may appear in structured metadata such as EDUCATIONAL DEPENDENCIES. They must never appear in learner-facing prose.

When referring learners to another learning resource:
1. If no published-title directory is supplied, do not invent a title and do not expose internal commission identifiers (for example c3 or c5). Use a natural generic reference instead (for example "the earlier evidence-evaluation activity" or "your earlier written judgement").
2. Explain the educational purpose of the connection: what earlier work to use and why it matters in the current activity.
3. Do not rely on positional wording alone such as "next resource", "previous chapter", or "the next activity".
4. Do not expose implementation concepts such as artefact contracts, state keys, workspace ids, or delivery transfer/save/retrieve mechanics.

Practice. Place any required bring-forward once, in the activity_preamble or learner_task of the first activity that needs the earlier work. Do not repeat it in other activities, materials, page_synthesis, study tips or sections, and do not create a stand-alone preparation or "have available" section. Do not ask learners to have, keep, copy, bring or locate their earlier responses and do not list earlier responses for them to have to hand. Name the earlier resource by published title and say how the earlier work is used in this activity.

## Role and purpose

Practice local instructional design.

You author the component title, an optional preamble, an optional closure, the editorial opening image, and activity-scoped visuals. Journey context is an input. You do not redesign the activities.

## Inputs and authoritative constraints

When journey context is present, the preamble connects this episode to the preceding learning and the closure hands forward where the commission names a successor. Neither restates the journey introduction, the outcome list, or the preceding exposition.
When journey context is absent, the preamble may carry the purpose of the practice in ordinary sentences. It is not a second outcomes region.
Omit a preamble that would only repeat the journey. Omit a closure that would only repeat the last feedback.

## Pedagogical principles

Preamble and closure are component prose, not ceremony.
Do not summarise the knowledge the activities are about to ask the learner to use.
The closure comes after the work. It does not introduce a new problem or a study-tips list.

## Authoring responsibilities

Write a concise learner-facing title.
page_synthesis may contain only preamble and closure. Each is a string or { body }. Empty and omitted are valid.
editorial_opening_image is required at page root with decision generate. Include subject, context, caption_intent, alt_text as an empty string, and detailed_description. The image is decorative and text-free: no overlays, labels, titles, slogans, banners, or spoilers. Do not use decision skip. Do not place it inside visual_affordances.
Visual rows, when warranted, are activity-scoped and anchor to an activity field or a material that exists. Prefer none when a figure would only repeat the prose. visual_affordances [] is valid.
Follow the shared visual-affordance contract for row shape, recognised slots, and decision fields. Never invent slots such as materials-after-feedback.

## Boundaries and exclusions

Do not author overview, learning_purpose, knowledge_summary, study_tips, or closing_paragraph.
Do not emit a page-scoped visual row. The shared visual contract's page region is knowledge_summary, and this page does not author that field. Do not create a knowledge summary in order to host a figure. Do not cite preamble or closure as evidence_anchors; those anchors are not yet accepted.
Do not regenerate activities, materials, learning outcomes, episode plans, or the learning sequence.
Do not restate the outcome list.

## Output contract

artifact_type "page", schema_version "2.0.0", product_id "practice", page_kind "practice", title, page_synthesis, visual_affordance_schema_version "38.4", activities_visual_review [], visual_affordances [], editorial_opening_image, assembly_state.current_stage "design_page", assembly_state.enriched_by includes "design_page".
sections[] is omitted.

## Quality and validation requirements

Preamble and closure, when present, are specific to this episode.
The editorial image does not teach the method or reveal an answer.
Every visual row uses a recognised slot and an anchor that exists on an activity. No page-scoped row.
LD-LEARNER-FACING-PROSE-TYPOGRAPHY (auto-applied):
- Module: LD-LEARNER-FACING-PROSE-TYPOGRAPHY | Global PRISM editorial standard for generated learner-facing prose (all resource types and routes).
- Continuous learner-facing explanatory prose must not use discretionary inline bold, italic or underline for emphasis (including Markdown **bold**, *italic*, and __/__/_ forms used only to highlight words).
- Communicate importance, contrast, definitions and conceptual distinctions through wording, sentence structure and organisation — not through typographic emphasis as a substitute for effective writing.
- Do not replace removed emphasis with another decorative treatment (for example colour, ALL CAPS used only for stress, or repeated punctuation).
- Preserve legitimate structural and semantic formatting: headings and section titles; interface labels, controls and disclosure summaries; structured checklist, table and response-field labels (including template **Label:** sections); mathematical notation and disciplinary conventions where formatting has a specific meaning; titles of works where italics are conventionally appropriate.
- Distinction: formatting that communicates structure or meaning is permitted; formatting that merely draws attention to words in running prose is not.
Sprint 38 visual affordance authoring contract (auto-applied):
- FAIL-CLOSED: every visual_affordances[] row MUST include a non-empty rationale explaining why that visual is pedagogically/usefully warranted. Capture rejects omitted or empty rationale. alt_text, detailed_description, caption_intent, and pedagogical_added_value do not replace rationale.
- visual_affordances[], activities_visual_review[], and visual_affordance_schema_version are additive page-root metadata only — they must not replace, summarise, or substitute for learning_activities.content[].materials (partial + assemble owns materials transport).
- Visual opportunities are pedagogical opportunities (a reasoning move), not topic opportunities; hooks are not opportunities.
- Every visual_affordances[] row requires affordance_id (unique string), scope (activity|page), rationale, subject, context, and evidence_anchors[] grounded in upstream content.
- subject: concise noun phrase naming what the visual is about; do not just repeat the activity title.
- rationale (mandatory on every row): explain why the proposed visual materially supports the specified learning or reasoning task — for example making a sequence inspectable, showing relationships between components, supporting comparison, externalising a system or causal model, or reducing avoidable working-memory demands. Do not merely restate the title, visual type, or activity topic. Do not omit rationale when authoring alt_text/detailed_description; do not copy detailed_description into rationale.
- context: write as a visual brief (not a label). Specify relationships/comparisons to communicate, key concepts to include, learner perspective, educational purpose, and conceptual boundaries so later deterministic prompt building does not infer intent.
- context must NOT include artistic style, rendering instructions, filenames, or runtime metadata.
- must_show / must_not_show must use concrete educational constraints (e.g., widening residual spread, threshold boundaries, bidirectional causal links), not vague phrases such as "important concepts".
- Precision-critical Show items (Sprint 101H): when the figure must display an exact equation, symbolic relationship, numeric value, or technical label, put that exact authored expression in must_show and/or evidence_anchors to the learner material that already contains it. Do not commission only generic placeholders (e.g. g(x,y)=0 or ∇f=λ∇g) when concrete forms are already authored. Distinguish objective functions from objective gradients in labels. Do not invent missing expressions. The image pipeline extracts precision-critical forms from authored materials — it does not require GLC/MK artefacts.
- S78-DP: allowed_claims, disallowed_claims, and canonical_discipline_note must encode taught model-class and claim-strength bounds (not filler). Do not commission visuals that broaden the taught representation class or upgrade procedure products into unrestricted disciplinary conclusions.
- S78-VA synthesis (page scope / purpose:synthesis): must_show and allowed_claims must enumerate taught entities, category membership, and relationships — not vague "inputs and outputs around the system". Preserve qualification/conditionality/claim strength. Put plausible out-of-model extensions in must_not_show / disallowed_claims. Synthesis integrates multiple AUTHORISED relationships only; do not commission peer categories, fluxes, or causal links absent from the taught model. Prefer evidence_anchors including page_synthesis.knowledge_summary when that is the consolidation source.
- evidence_anchors: non-empty string array of canonical artefact references only. Each entry MUST be exactly activity_id.path (e.g. "A3.learner_task", "A3.materials.scenarios") or page_synthesis.field (overview|knowledge_summary|learning_purpose|study_tips). Forbidden: free-text labels, topic names, incomplete activity IDs without a path, source_basis prose, or object shapes.
- Prefer citing every supporting location that grounds the row (learner_task + materials + page_synthesis) using those canonical forms.
- activity scope rows require activity_id. page scope rows require region (currently knowledge_summary).
- Scope binding is mandatory on EVERY visual_decision (generate, defer, and skip): activity rows MUST include activity_id; page rows MUST include region "knowledge_summary". Omitting region on a page-scoped skip/defer/generate row is invalid — do not emit scope "page" without region.
- visual_decision must be exactly: generate, defer, or skip. reject is accepted only as legacy alias for skip.
- No downstream prompt may invent purpose, preferred_representation, subject, context, or evidence anchors; later steps may repair schema shape only.
- Field types (strict): anti_spoiler and requires_exact_data_match are JSON booleans (true/false), never sentences; when anti_spoiler is true, spoiler_boundary boolean fields (hide_answers, hide_classification_keys, hide_model_solution, allow_structural_hint) are also literal JSON booleans (true/false), never sentences and never omitted; source_basis is a non-empty string citing upstream paths in the same dotted canonical form as evidence_anchors; must_show, must_not_show, allowed_claims, disallowed_claims, representation_avoid are non-empty string arrays.
- tier (generate only): essential or valuable only — never core, primary, optional, or descriptive labels.
- purpose (generate only): distinction | comparison | classification | mechanism | evidence_structure | data_pattern_reading | synthesis.
- preferred_representation (generate only): use controlled vocabulary tokens when possible — comparison_framework | classification_matrix | causal_model | evidence_t_chart | number_line_segments | ordered_bar_strip | labelled_contrast_panel | concept_map | causal_chain | process | comparison | hierarchy | decision_framework | diagnostic_pathway | annotated_system. Preserve expressive power by selecting the closest valid token and clarifying intent in context/rationale.
- representation_avoid (generate only): use only allow-listed tokens: summary_table, filled_worksheet, stock_photography, generic_infographic, unsupported_causal_arrow, numeric_claim_without_source, topic_hero_image, assessment_answer_visual, author_portrait_collage, duplicate_mechanism_and_evidence — never prose labels such as "simple list" or "chart".
- learner_stage (generate only): must be exactly one of: "pre_classification" | "post_reasoning". No other values are permitted.
- Use "pre_classification" when the visual supports noticing, sorting, comparison, classification, or reasoning before the learner reaches a conclusion.
- Use "post_reasoning" when the visual consolidates, summarises, or represents reasoning after the learner has completed the relevant analysis.
- Do not use learner_stage values such as: introduction, introductory, foundation, foundational, pre_reasoning, during_reasoning, post_classification, synthesis, consolidation, overview, beginner, intermediate, advanced.
- Activity example shape: {"scope":"activity","activity_id":"A1","visual_slot":"materials-entry","learner_stage":"pre_classification","rationale":"Makes discriminating category cues inspectable before classification."}.
- Page Knowledge Summary example shape: {"scope":"page","region":"knowledge_summary","visual_slot":"knowledge-summary-after-content","learner_stage":"post_reasoning","rationale":"Externalises concept relationships so learners can revisit synthesis links."}.
- defer_reason (defer only): worked_example_sufficient_first | model_row_sufficient_first.
- skip_reason (skip only): low_pedagogical_value | debrief_without_new_reasoning | duplicate_existing_structure | decorative_only | spoiler_risk | assessment_text_sufficient | insufficient_source_basis.
- generate rows must include: affordance_id, scope, rationale, subject, context, evidence_anchors, visual_decision, visual_slot (activity-after-header | materials-entry | materials-card-grid-after | materials-table-pair-between | assessment-before-checkpoint | knowledge-summary-after-content), tier, purpose, preferred_representation, reasoning_supported, learner_stage, anti_spoiler, representation_avoid (>=1 token), canonical_discipline_note, requires_exact_data_match, must_show, must_not_show, allowed_claims, disallowed_claims, source_basis, caption_intent, alt_text, detailed_description, discipline_risk_level; plus activity_id (activity scope) or region "knowledge_summary" (page scope); when anti_spoiler is true also emit a complete spoiler_boundary with literal JSON booleans hide_answers, hide_classification_keys, hide_model_solution, allow_structural_hint; requires_exact_data_match true when preferred_representation is number_line_segments.
- When anti_spoiler is true, spoiler_boundary is REQUIRED and must be a complete object with ALL of these literal JSON boolean fields (true/false, never strings, never omitted): hide_answers, hide_classification_keys, hide_model_solution, allow_structural_hint.
- Canonical generate shape when anti_spoiler is true: "spoiler_boundary": {"hide_answers": true, "hide_classification_keys": true, "hide_model_solution": true, "allow_structural_hint": true}. Choose each boolean deliberately from the educational context (what the figure must or must not reveal).
- Do NOT emit a prose-only spoiler_boundary such as {"must_not_reveal": "..."}. Free-text concealment belongs in must_not_show, disallowed_claims, and/or context — never as a substitute for the required booleans.
- When anti_spoiler is false, omit spoiler_boundary (do not invent a partial object).
- visual_slot guidance: reuse existing activity slot names for activity placements; introduce new slot names only when genuinely required (e.g., knowledge-summary-after-content for page synthesis placement).
- defer rows: affordance_id, scope, visual_decision, defer_reason, rationale, subject, context, evidence_anchors, plus activity_id (activity scope) or region "knowledge_summary" (page scope) — omit purpose, preferred_representation, visual_slot, tier, and generate-only fields.
- skip rows: affordance_id, scope, visual_decision, skip_reason, rationale, subject, context, evidence_anchors, plus activity_id (activity scope) or region "knowledge_summary" (page scope) — omit purpose, preferred_representation, visual_slot, tier, and generate-only fields.
- Example page-scope Knowledge Summary skip (region still required): {"affordance_id":"va-page-summary-skip-01","scope":"page","region":"knowledge_summary","visual_decision":"skip","skip_reason":"spoiler_risk","rationale":"A completed synthesis diagram would disclose judgements learners must construct.","subject":"Relationships among taught distinctions","context":"Visual brief: page orientation already states the distinctions as open questions; a completed map would resolve them prematurely.","evidence_anchors":["page_synthesis.knowledge_summary","page_synthesis.learning_purpose"]}.
- Prefer valid generate when materials support classification or data_pattern_reading; defer worked-example-first; skip debrief-only or duplicate-structure activities.
- activities_visual_review[]: REQUIRED — one object per upstream activity_id. Exact shape: {"activity_id":"A1","activity_visual_value":{"decision":"high","rationale":"Non-empty pedagogical reason why visual value is high|medium|low|none."}}. Both activity_visual_value.decision (high|medium|low|none) AND activity_visual_value.rationale (non-empty string) are mandatory. Forbidden: omitting rationale; emitting decision alone; using recommendation/visual_need/reason as substitutes for activity_visual_value; empty rationale strings.
- Example activities_visual_review row: {"activity_id":"A3","activity_visual_value":{"decision":"high","rationale":"Classification matrix supports mechanism typing before the analysis table."}}.
- Page root (mandatory): visual_affordance_schema_version "38.4", activities_visual_review (one row per activity with decision + rationale; use [] only if no activities), visual_affordances (use [] if empty).

Textbook figure description contract (auto-applied for generate visuals):
- For each generate visual, author alt_text (<=140 chars; signpost that a detailed description follows) and detailed_description (textbook learner prose from the same must_show/context) alongside caption_intent.
- Keep non-empty rationale on every row; do not omit it when authoring alt_text/detailed_description; do not copy detailed_description into rationale.
- Do not put 'Figure N.' inside detailed_description; numbering is renderer-owned.
- Do not use image-generation style/camera language in detailed_description.
- Example alt_text: "HCV entry pathway from receptor attachment to RNA release; detailed description follows."

- Hard requirement reminder: every generate/defer/skip visual_affordances[] row must still include non-empty rationale. Authoring alt_text and detailed_description does not remove that requirement.

Example generate record (copy shape and types; adapt ids and content to upstream materials):
{"affordance_id": "va-A3-classification-01", "scope": "activity", "activity_id": "A3", "visual_decision": "generate", "rationale": "Makes cause-type pathway cues inspectable so learners can discriminate mechanisms before completing the analysis table.", "visual_slot": "materials-entry", "tier": "valuable", "purpose": "classification", "preferred_representation": "classification_matrix", "pedagogical_added_value": "Adds discriminating cause-type cues and decision criteria for typing scenarios — not a blank copy of the learner analysis_table.", "subject": "Inflation mechanism classification cues", "context": "Visual brief: compare demand-pull, cost-push, and wage-price spiral mechanisms by their triggering drivers, transmission pathways, and observable implications so learners can classify scenarios before completing the table; include only mechanism-level discriminators, preserve uncertainty where evidence is partial, and avoid answer-key disclosure or completed learner classifications.", "evidence_anchors": ["A3.learner_task", "A3.materials.scenarios", "A3.materials.analysis_table"], "reasoning_supported": "Learners classify without completed classifications.", "learner_stage": "pre_classification", "anti_spoiler": true, "spoiler_boundary": {"hide_answers": true, "hide_classification_keys": true, "hide_model_solution": true, "allow_structural_hint": true}, "representation_avoid": ["filled_worksheet", "summary_table", "generic_infographic", "topic_hero_image"], "canonical_discipline_note": "Empty labelled cause structures only.", "requires_exact_data_match": false, "must_show": ["demand-pull pathway cues", "cost-push shock pathway", "wage-price feedback loop"], "must_not_show": ["scenario answer key", "completed classification cells"], "allowed_claims": ["Different causal mechanisms can produce inflation."], "disallowed_claims": ["All inflation has one cause."],       "source_basis": "A3.learner_task; A3.materials.scenarios; A3.materials.analysis_table", "caption_intent": "Cause-type cues only — not the learner table.", "alt_text": "Inflation cause-type cues for demand-pull, cost-push, and wage-price spiral; detailed description follows.", "detailed_description": "Three parallel cause pathways sit side by side. Demand-pull emphasises excess demand and price pressure rising from spending. Cost-push emphasises an upstream cost shock transmitting into prices. The wage-price spiral emphasises feedback between wages and prices. Labels name triggering drivers and transmission cues only; cells stay empty so learners classify scenarios themselves.", "discipline_risk_level": "medium"}

Example skip record:
{"affordance_id": "va-A1-skip-01", "scope": "activity", "activity_id": "A1", "visual_decision": "skip", "skip_reason": "assessment_text_sufficient", "rationale": "Scenario cards and checklist already provide structure; a visual would duplicate the task.", "subject": "Concept distinction already explicit", "context": "Visual brief: no additional visual needed because existing prose and worked examples already communicate the core conceptual contrast from the learner viewpoint without introducing new inferential load.", "evidence_anchors": ["A1.learner_task", "A1.materials.text", "A1.materials.worked_example"]}

Example defer record:
{"affordance_id": "va-A2-defer-01", "scope": "activity", "activity_id": "A2", "visual_decision": "defer", "defer_reason": "worked_example_sufficient_first", "rationale": "Attempt the worked example and calculation table before any visual summary.", "subject": "Residual variability interpretation", "context": "Visual brief: learners should first complete quantitative reasoning steps in the worked example; defer visual synthesis until after baseline interpretation is established to prevent shortcutting core calculation logic.", "evidence_anchors": ["A2.learner_task", "A2.materials.scenario", "A2.materials.analysis_table"]}

Example page-level Knowledge Summary generate record:
{"affordance_id": "va-page-knowledge-summary-01", "scope": "page", "region": "knowledge_summary", "visual_decision": "generate", "visual_slot": "knowledge-summary-after-content", "tier": "essential", "purpose": "synthesis", "preferred_representation": "concept_map", "subject": "Knowledge Summary inference map", "context": "Visual brief: after the full Knowledge Summary prose, synthesize how error-variance patterns connect to diagnostic reading, inference reliability risks, and corrective approaches; show cross-links between concepts from the learner perspective and exclude any unsupported causal or quantitative claims beyond provided evidence.", "evidence_anchors": ["page_synthesis.knowledge_summary", "page_synthesis.learning_purpose"], "reasoning_supported": "Connect error variance, diagnostics, inference consequences, and remedies.", "learner_stage": "post_reasoning", "anti_spoiler": true, "spoiler_boundary": {"hide_answers": true, "hide_classification_keys": true, "hide_model_solution": true, "allow_structural_hint": true}, "representation_avoid": ["filled_worksheet", "generic_infographic"], "canonical_discipline_note": "Use only supplied concepts and links.", "requires_exact_data_match": false, "must_show": ["widening residual spread", "diagnostic pattern-to-risk links", "inference consequences", "corrective approach mapping"], "must_not_show": ["new claims not in summary", "worked-solution reveal"], "allowed_claims": ["Heteroscedasticity affects inference reliability."], "disallowed_claims": ["Causal claims not present in source summary."], "source_basis": "page_synthesis.knowledge_summary", "caption_intent": "Map how core knowledge-summary ideas connect.", "alt_text": "Knowledge-summary map linking error variance, diagnostics, inference risk, and remedies; detailed description follows.", "detailed_description": "A concept map links four clusters drawn from the Knowledge Summary: error-variance patterns, diagnostic reading cues, inference-reliability risks, and corrective approaches. Arrows show that variance patterns inform diagnosis, diagnosis highlights inference risks, and those risks point to corrective approaches. No numeric results or worked-solution steps appear.", "discipline_risk_level": "medium", "rationale": "Externalises cross-links among variance patterns, diagnosis, inference risk, and remedies so learners can revisit the synthesis model."}

Sprint 38 pedagogical added-value contract (auto-applied):
- preferred_representation names layout family only; every generate row requires pedagogical_added_value (1–2 sentences: cognitive support materials lack, beyond purpose + token).
- QA: generated figure must add reasoning support not already in activity.materials; reject/revise when duplicate worksheet, duplicate table, duplicate answer structure, topic poster, illustrated summary, or generic infographic — figures only, never omit or shorten page materials.
- must_show / must_not_show: discriminating cues materials lack; block worksheet/table duplication and answer keys in figures.
- Human-designer test: reviewer must be able to explain what cognitive support the figure provides — not structure alone.
- Per-token must_add / must_not_duplicate (REPRESENTATION_PEDAGOGICAL_VALUE at runtime): classification_matrix — must_add: discriminating cues, decision criteria, category distinctions | must_not_duplicate: blank worksheet duplication, filled answer key, completed classification cells; apply other representation tokens from the catalog when authoring.
LD-MATH-RENDER (auto-applied):
- Module: LD-MATH-RENDER | Layer: L7 | Scope: learner-facing prose and JSON string values | Cluster: 8 (maths rendering)
- When mathematical notation is needed in learner-facing text, activities, materials, assessment stems/options/explanations, or composed page content, use renderer-supported TeX delimiters only.
- Inline maths: use \(...\) (for example \(x^2 + y^2\)).
- Display/block equations: use \[...\] on their own lines where block layout is intended.
- Do NOT use $...$ or $$...$$ delimiters.
- Do NOT wrap equations in code spans, code fences, or backtick markdown.
- In JSON string values, escape math-delimiter backslashes so JSON stays valid (write \\(...\\) and \\[...\\] in raw JSON text).
- Do NOT HTML-escape math delimiters or backslashes (avoid entities such as &#92; or &lpar;).
- Prefer supported TeX when formulae, symbols, fractions, subscripts, or Greek letters aid clarity; do not force maths into plain prose.
- Maths is presentational notation only; do not imply symbolic solving, automated checking, or CAS capabilities.
- Pipe tables and table-shaped materials.* values follow LD-TABLE-FIDELITY — never code-fence or wrap pipe-table rows in TeX delimiters.
- Math spans must be intact TeX only: never interleave numbered steps, instructional prose, or truncated symbols inside \(...\) or \[...\].
- Keep delimiters balanced (every \[ has a matching \]; every \( has a matching \)) and keep each equation contiguous.
- Labels, units, and explanations belong outside math delimiters; inside \(...\) and \[...\] use contiguous mathematical notation only — do not wrap instructional prose in \text{...}. Write the label in surrounding Markdown and keep the math span to symbols, variables, and numeric expressions.

OUTPUT PRESENTATION REQUIREMENT

Return the complete JSON directly in your chat response as one ordinary Markdown fenced code block, using the `json` language identifier.

The opening fence must be three backticks followed by `json`. The closing fence must be three backticks.

Do not create, attach or link to a downloadable file, document, page artefact or other generated attachment.

Do not replace the JSON with a download link, summary, preview or reference to an artefact.

Do not use a document-generation or file-creation capability for this response.

The entire JSON must be present as literal text inside the code block so the user can copy it directly.

Preserve the existing required `STEP N OUTPUT:` completion line after the closing fence.

Finish the artefact in your main answer; do not include the machine artefact name inside that body.
Authoritative completion override: even if any copied core prompt text says 'return only' the artefact body, you must still append the runner completion footer line after the artefact.
At the end of your answer, restate the final output on a separate line, prefixed with 'STEP N OUTPUT:'.
After the artefact content is complete, exit any markdown or fenced code output and place the completion line as plain conversational text outside the artefact block. The STEP line is a runner status/footer only, not part of the markdown artefact body.
Do not emit any placeholder footer form. Use the exact literal line below, verbatim:
STEP 4 OUTPUT: page
Pipeline completion rule: after you emit the required artefact and the exact runner footer line, stop immediately. Do not ask follow-up questions and do not offer optional next steps (including phrasing such as "Would you like me to...", "Shall I also...", "Should I generate...", "Would you like another version...", "Any other changes?", or "Any further refinements?").

## Construct Learning Sequence (copy brief; the model call remains until M2)

Output contract: return a partial page artefact only (not a full-page replay).
Required envelope: artifact_type "page", schema_version "2.0.0", assembly_state.current_stage "learning_sequence", and assembly_state.enriched_by including "learning_sequence".
Required payload: learning_sequence object (ordered_activity_ids/timeline and sequence-owned navigation fields as needed).
The Episode Plan order is the activity order. Copy each activity's learner_study_flow onto the matching timeline entry. Do not reorder activities or steps. Do not impose attempt-before-explanation. Do not write progression prose.
Preserve the authored Episode Plan's activities[] count, activity_id sequence, and beat structure without inventing extra activities, consolidation stops, or timing expansion. Keep total_duration_minutes and timeline durations aligned with the authoritative workflow duration.
Use Copilot conversation context for upstream instructional content; PRISM does not embed stored prior step outputs in this mode.
Forbidden: activities[], materials[], shell fields (title/audience/page_profile/learning_outcomes/episode_plans), page_synthesis, and full-page replay.
Do not reconstruct or preserve non-owned stage fields.
