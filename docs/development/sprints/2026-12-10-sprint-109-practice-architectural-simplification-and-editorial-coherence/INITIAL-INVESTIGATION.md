# Sprint 109 — Initial investigation

**Status:** **Accepted** ([S109-D01](decisions.md#s109-d01--open-sprint-109--practice-architectural-simplification-and-editorial-coherence-plan-pending-review))  
**Date:** 2026-12-10  
**Baseline:** `8a3ad69`  
**Scope:** Investigation only. No production code was changed to produce this record.

This document is the technical foundation for the sprint. A later conversation should be able to implement from the sprint pack without recovering the prior chat.

**Review (2026-12-10).** The design that follows from this audit is accepted under [S109-D02](decisions.md#s109-d02--approve-the-sprint-109-design-and-authorise-m1). [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md) is the authority for M1–M3. M1–M4 are accepted. [§14](HIGH-LEVEL-DESIGN.md#14-proposed-single-practice-architecture) is accepted as [S109-D03](decisions.md#s109-d03--proposed-one-practice-architecture). M5 is open for manual educational acceptance (PRISM Copilot).

---

## 1. What Practice is today

Practice is the Interactive v2 page pipeline with a route overlay. `promptRoute === "practice"` stamps `product_id` and `page_kind` `"practice"`. The Practice presentation block in `lib/ld-practice-presentation-contracts.js` is appended after shared stage text. It does not replace the Interactive Design Page catalogue.

Deterministic assembly is `assembleVNextPageFromPartials` in `lib/page-vnext-assemble.js`. The Episode Plan page is the base. Later partials patch owned fields. `episode_plan` beats are not replaceable downstream. For Practice, assembly deletes em-dash placeholders on preamble and a short list of cognition fields. It does not strip page-synthesis prose.

Publication uses `renderLearnerPageHtml` in `lib/learner-renderer-vnext/render-learner-page.js`. `pageKind: "practice"` does not select a different composition. The one Practice-specific branch skips Sprint 98 Option C scaffold relocation (`compose-page-model.js`). Everything else is the Interactive page.

---

## 2. Stage ownership

| Stage | What it decides | What it writes | What it must already have |
| ----- | -------------- | -------------- | ------------------------- |
| Design Episode Plan | Activity grain, archetype, grammar-legal beats | Shell page, `episode_plan`, outcome mapping, `page_synthesis: {}`, em-dash task placeholders | Commission purpose, duration, prior learning, journey context, authoritative outcomes |
| Design Learning Activities | How the learner performs each beat | `learner_task`, `expected_output`, optional preamble and cognition, `required_materials` | `activity_id`, `episode_plan`, outcome ids |
| Generate Activity Materials | Stimulus, examples, selection, feedback bodies | `materials[]` | Every DLA field, unchanged |
| Construct Learning Sequence | Timing metadata and a study flow | `learning_sequence`, including `learner_study_flow` | Activity ids and beats. It must not reorder or add activities |
| Design Page | Title, optional wrapper prose, editorial image, visuals | `title`, `page_synthesis`, `editorial_opening_image`, visual plan | Activities, materials, plans, sequence, outcomes |
| Assembly | One v2 page | Merge | The partials |
| Renderer | What the learner sees, and in what order | HTML | The assembled page |

Practice Episode Plan is model-authored. Interactive Episode Plan is derived. Practice does not receive `LD-DESIGN-PAGE-PARTIAL-CONTRACT`. Runner guidance for Design Page is still injected. The suppression list covers Assessment Pack, Situated Task, and Learning Journey only.

---

## 3. What the learner actually sees

`renderPage` order for a non-assessment page is fixed: title and duration, editorial image, orientation, any sections, closing paragraph, activities, assessment, study tips. Orientation is Overview, Learning purpose, Knowledge summary, then the outcome list, then progression guidance. A non-empty knowledge summary or closing paragraph is therefore on the page before any activity.

Activity order follows `learning_sequence.ordered_activity_ids`. Material order does not follow `learner_study_flow`.

Inside an activity the composer always builds Orient, Learn, Do, Check, and Transfer from beat functions (`compose-moment-classification.js`). Orient is always first. Later moments attach to the first beat of that class. Headings are **Explore the idea**, **Your task**, **Check your response**, and **Transfer your learning**.

`learner_task` is parsed into steps and classified by opening words (`LEARN_INSTRUCTION_PATTERN`, `TASK_INSTRUCTION_PATTERN`, `VERIFY_INSTRUCTION_PATTERN`). Study and Read go to Learn. Write and Complete go to Do. Check and Compare go to Check.

`expected_output` renders in the Do moment as **What to produce**, before the workspaces.

`learner_study_flow` entries carry `step`, `disclosure`, and `material_ids`. The renderer uses them as disclosure metadata. For Practice it does not even apply the Interactive scaffold move. Check-typed materials (`sample_output`, `checklist`, `consolidation_summary`, `transfer_prompt`) are still pulled into Check. The Check moment includes the fixed sentence “Complete your response first, then use this material to check or improve it.”

### Shown when present

`learner_task` (split), `expected_output`, `activity_preamble` (unlabelled, in Orient), `reasoning_orientation` (unlabelled in Orient; **How to think** only if Orient is empty), `intellectual_coherence_bridge` (**Connect your learning**), one entry prompt from `self_explanation_prompt` or `conceptual_contrast_prompt`, `argument_structure_hint` (**Structure your response**), `transfer_or_application_task` (**Apply elsewhere**), material bodies under their authored titles, and any non-empty `page_synthesis` field.

### Authored and not shown

`prior_knowledge_activation`, `evidence_use_prompt`, `disciplinary_lens`, `scaffold_hint_sequence`, `uncertainty_tension_prompt`, `study_orientation`, `intellectual_frame`, `support_note`. They are in `DLA_OWNED_COGNITION_FIELDS` (`lib/page-dla-enrich.js`) and absent from `OPTIONAL_PROMPT_FIELDS` (`lib/learner-renderer-vnext/build-beat-model.js`).

`required_materials` is an authoring list. `episode_plan` is not shown as a plan. Its functions only choose the moment.

### Filler that does reach the learner

When `practiceProduct` is set, enrichment still writes a sentence if the matching beat exists and the field is empty (`page-dla-enrich.js`, the practice branch near the cognition copy):

- framing beat → `reasoning_orientation`: “Use {archetype}-level reasoning focused on…”
- activation beat → `prior_knowledge_activation`: “Recall the relevant prior concept…” (then never rendered)
- reflection beat → `self_explanation_prompt`: “In your own words, identify what your response establishes…”
- transfer beat, and no transfer material → `transfer_or_application_task`: “Apply the same reasoning method to a closely changed case.”

Interactive enrichment fills a longer stack unconditionally. Practice already skipped that stack. The four sentences above remain.

---

## 4. Contradictions already in the prompts

**Knowledge summary.** `domains/learning-design/domain-learning-design-step-patterns.md` Design Page `defaultPromptNotes`, `what_to_check`, the learner `promptInstruction`, and `promptTemplate` all require `page_synthesis.knowledge_summary`. Runner guidance repeats that. The Practice contract (`designPageLines` in `lib/ld-practice-presentation-contracts.js`) and the Copy wrapper in `app.js` say every `page_synthesis` element is optional and should be omitted by default. `validateDesignPagePartialPageCapture` enforces the requirement for Interactive and waives it for Practice and Expository. Run mode shows the catalogue mandate and the Practice permission in one prompt. If the model follows the catalogue, the renderer prints the summary before the activities. Expository avoids this by deleting `overview`, `learning_purpose`, `knowledge_summary`, and `closing_paragraph` in `finalizeExpositoryChapterForm`.

**Attempt order.** The Practice preamble says not to impose a universal attempt-before-explanation rule. The Learning Sequence brief says prediction, investigation, construction, and revision activities must put the attempt before complete explanation inside `learner_study_flow`. The Practice renderer follows neither instruction as an order.

**Task requiredness.** The DLA prompt requires `learner_task` and `expected_output`. `validateDlaPartialPageCapture` fails only when those keys are present and empty. Omitting the key passes.

**Visual region.** Practice page-scoped visuals must use `region: "knowledge_summary"` even when that prose was omitted. A visual whose evidence anchor names the missing field fails later in `lib/prism-visual-jobs-planner.js`.

---

## 5. Redistribution audit

Interactive, as a complete resource, had to establish purpose, teach the ideas, sequence the session, state the outcomes, set the duration, activate prior knowledge, connect activities, and close the lesson. Those duties were implemented as page synthesis, cognition fields, a learning-sequence model call, and the five presentation moments.

A Learning Journey now commissions Practice as one component among others. The journey and the commission already hold:

- overarching purpose and the place of this component in the progression;
- authoritative learning outcomes;
- authoritative duration;
- what a preceding component, often an Expository resource, has already established;
- cross-component continuity and the identity of the next component;
- runtime, read-only display of earlier learner work.

Practice still has to design the practice: which activities, which disciplinary moves, which evidence, which response, which feedback, and in what order the learner meets them. Standalone Practice still has to be intelligible when none of the journey context exists.

The audit below asks, for each current requirement, whether the journey already did the job. “Reconstructs” means Practice is still told, validated, or published as if it had to do that job again.

### 5.1 Responsibilities

| Responsibility | Who discharges it now | Practice still reconstructs it | Local residue Practice must keep |
| -------------- | --------------------- | ------------------------------ | -------------------------------- |
| Purpose of the whole learning experience | Journey purpose and commission | Design Page catalogue requires `learning_purpose` and `overview` | One component preamble: why this practice, in this progression. Standalone: the same preamble carries purpose because no journey will |
| Progression across components | Journey phases, order, and dependencies | `navigation_guidance.progression_logic` can render as orientation prose. `intellectual_coherence_bridge` is labelled **Connect your learning** | Order of activities inside this practice, which the Episode Plan already sets |
| Authoritative outcomes | Journey, copied verbatim onto the shell | Renderer lists them in orientation and prints **Supports** on each activity | Internal `learning_outcome_ids` so coverage can be validated. Standalone learners still need to know the point of the work; the preamble can say it |
| Duration | Commission | Learning Sequence re-authors the total and the per-activity minutes. The renderer can show a duration | A deterministic check that the published total matches the commission. Per-activity minutes only when the episode itself allocates them |
| Foundations and prior learning | Preceding component plus journey context | Mandatory knowledge-summary briefing. Generic `prior_knowledge_activation` | Point-of-use reactivation of the idea this activity actually uses |
| Earlier learner work | Journey runtime shows it | Contracts already forbid re-collection. Page synthesis and later activities can still repeat the bring-forward | One mention, in the preamble or the first task, of how that work is used |
| Handover to the next component | Journey order and the named successor | `study_tips` and a page-level closing essay try to finish a whole course, and the close renders before the activities | A component closure after the activities, when this practice has something to consolidate or hand on |
| Audience and level | Commission, stored on the shell | Design Page is already forbidden to rewrite them | Inherited metadata. Not a second learner section |
| Whole-resource lesson grammar | Nobody, once the journey exists | Orient / Learn / Do / Check / Transfer, task splitting, cognition filler, **What to produce** | The activity choreography the Episode Plan and the study flow actually authored |
| Disciplinary performance | Practice | — | Episode Plan, tasks, materials, feedback, reconsideration |
| Material order and disclosure | Practice, but unused | The study flow is authored and then ignored as an order | Execute the existing study-flow steps for Practice |
| Standalone intelligibility | Practice, because there is no journey | The current mechanism is the full Interactive wrapper | A preamble and a close that can stand alone, without requiring knowledge summary, study tips, or five moments |

### 5.2 Generation requirements that rebuild a journey-owned job

These are requirements, not merely prose that happens to be verbose.

- Design Page catalogue and Runner guidance require `page_synthesis.knowledge_summary`, and also call for `overview`, `learning_purpose`, and `study_tips`.
- The same catalogue tells Design Page to author “wrapper prose” for a complete page. That was true when Design Page closed an Interactive resource.
- Learning Sequence copy text requires `learner_study_flow` to put an attempt before explanation for whole classes of pedagogy, including when a preceding Expository resource has already done the explanation and the Episode Plan has chosen a direct task.
- Learning Sequence is asked to produce progression metadata for a sequence it is not allowed to change.
- Practice enrichment manufactures reasoning, activation, self-explanation, and transfer sentences from the beat name and the outcome statement.
- Page-scoped visual rows must declare `region: "knowledge_summary"`, which keeps the retired briefing as a structural anchor.
- The shell still requires the three DLA placeholder strings at Episode Plan, so the pipeline treats preamble as a slot every activity has, even when the component preamble is the only situating prose.

### 5.3 Reasoning artefacts

| Artefact | Kind of reasoning | Verdict |
| -------- | ----------------- | ------- |
| `episode_plan` archetype and beats | Local design of the practice | Keep internal. Do not render as moments |
| Outcome ids on activities | Local coverage of commissioned outcomes | Keep internal. Stop the learner-facing badge and the repeated outcome list inside a journey |
| `required_materials` purpose and specification | Local commission to GAM | Keep internal |
| `response_fulfilment`, `evidence_decision`, `diagnostic_review` | Local response and feedback design | Keep internal. Feedback text stays learner-facing |
| `expected_output` | Local definition of an adequate production | Keep for design and validation. Do not publish it as a block |
| Cognition fields listed in §7 | Mixed. Some name a real function. Several restate the journey or a beat the task already performs | See §7. Stop requiring them. Stop auto-filling them. Publish a sentence only inside the choreography when that activity needs it |
| `learner_study_flow` | Local choreography | Keep. Make it the Practice presentation order |
| `page_synthesis` overview, purpose, knowledge summary, study tips | Reconstruction of the whole Interactive resource | Stop requiring. Strip on Practice assembly if a model still emits them |
| `navigation_guidance.progression_logic` | Reconstruction of journey progression | Stop generating learner-facing progression prose |

### 5.4 Validation that enforces the old concentration of duties

| Check | What it protects | What it forces Practice to redo |
| ----- | ---------------- | ------------------------------ |
| Episode-plan grammar, unpaired activities, rewritten outcomes | Real | Nothing journey-owned. Keep |
| Duration total matches the commission | Real | The model rediscovering the total. Prefer a deterministic write of the commissioned total |
| `ordered_activity_ids` equals the episode-plan ids | Real fidelity | It also proves the Learning Sequence model call cannot be the author of order |
| Interactive knowledge-summary requirement | Real for Interactive | Waived for Practice in the validator, still demanded by the prompt |
| DLA partial: empty-but-present task fails; missing task passes | Incomplete | Does not match the prompt’s “required” |
| Practice materials may be `[]` | Real, when no separate material was commissioned | Keep |
| Selection, scatterplot, and maths gates | Real | Keep |
| Diagnostic-review presence | Waived for Practice | Keep waived. Shape checks stay when a checklist is commissioned |
| Visual evidence anchors against `page_synthesis.knowledge_summary` | Coherent for Interactive | Punishes a Practice page that correctly omitted the summary |
| Full-page DLA treats preamble and bridge as enrich-if-present | Reasonable | The field list is still named as required strings (`DLA_REQUIRED_STRING_FIELDS`), which invites the model to fill them |

### 5.5 What this audit changes in the sprint

Simplification means deleting the requirement, the generated artefact, and the validation that exists only to rebuild a journey-owned duty. It also means keeping a local duty that the journey does not do.

Cutting a heading while leaving the prompt, the filler, and the validator in place would shrink the page and leave the production pipeline doing the same unnecessary work. That is out of scope as a sufficient result.

---

## 6. Stage review against that audit

| Stage | Distinct necessary work after redistribution | Model call |
| ----- | -------------------------------------------- | ---------- |
| Design Episode Plan | Yes. The journey does not choose practice activities, archetypes, or beats | Retain |
| Design Learning Activities | Yes. The journey does not commission tasks, response surfaces, or materials. This stage also knows the material ids the study flow must order | Retain, and give it the study flow |
| Generate Activity Materials | Yes. Realising bodies is a different job from commissioning them | Retain |
| Construct Learning Sequence | No generative job remains. Activity order is frozen to the Episode Plan. The duration total is the commission. Progression prose reconstructs the journey. The study flow can be authored where the materials are commissioned | Retire the Practice model call. Assembly projects `learning_sequence` |
| Design Page | Yes, narrowed. Title, component preamble, component closure, editorial image, and visuals. The historical wrapper — purpose, knowledge summary, study tips — reconstructed the whole resource | Retain a dedicated prompt with an allow-list |

The Learning Sequence retirement is a proposal in [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md). [S109-D01](decisions.md#s109-d01--open-sprint-109--practice-architectural-simplification-and-editorial-coherence-plan-pending-review) records the audit finding and withholds implementation.

`learner_study_flow` already has the shape the renderer knows: an ordered list of `{ step, disclosure, material_ids }`. Disclosure values already distinguish an initial attempt, a scaffold, and post-attempt feedback. That is enough for “example before the question” and “feedback after commitment” without a new schema. What is missing is a Practice renderer that walks those steps, and a single authoring stage that is allowed to write them.

---

## 7. Pedagogical function audit

Functions to preserve, as experiences rather than as sections: prior-knowledge activation, disciplinary reasoning, conceptual contrast, self-explanation, evidence use, scaffolding, misconception-sensitive feedback, evaluative judgement, independent practice, and reconsideration.

| Field or element | Educational function | Journey already does it? | Realised another way? | Keep for design or validation? | Distinct learner element? | Disposition |
| ---------------- | -------------------- | ------------------------ | --------------------- | ------------------------------ | ------------------------- | ----------- |
| `learner_task` | The action the learner performs | No | No | Yes | Yes. One instruction, in authored order | Keep. Stop the opening-word split |
| `expected_output` | What counts as an adequate production | No | Often repeats the task | Yes | No automatic block | Keep internal |
| `activity_preamble` | Setup that belongs to one activity | The component preamble covers situating | Component preamble | Optional | Only when this activity needs setup the component preamble does not give | Optional. Forbid repetition of the journey or the component preamble |
| Component preamble | Situate this practice | The journey introduces the component; it does not do this component’s intellectual entry | No | Yes, as learner prose | Yes, when it adds a connection or a purpose the activity then uses | New use of page synthesis. Optional. Before activities. No **Overview** ceremony |
| Component closure | Consolidate and hand on | The journey orders the successor; it does not consolidate this practice | A transfer beat can become a fake second close | Yes, as learner prose | Yes, when there is something to consolidate. After the activities | Optional. After activities |
| `reasoning_orientation` | Name the disciplinary move | No | The task can carry it | The framing beat is the design signal | Only an authored sentence inside the activity, when the task does not already say it | Stop filler. No **How to think** heading |
| `prior_knowledge_activation` | Ready the idea this activity uses | The preceding component established the foundations | A short reactivation beside the evidence that needs it | The activation beat can record intent | Yes, at the point of use, when the activity depends on it. C1’s residual language is this | Stop the generic field and the filler. Realise inside the choreography |
| `conceptual_contrast_prompt` | Distinguish two ideas | No | When contrast is the task, the task is the contrast | Useful as design intent | No labelled **Compare the ideas** section | Stop the separate section. The activity asks for the distinction |
| `self_explanation_prompt` | Learner states their own reasoning | No | A step in the task, or a reconsideration prompt | Reflection beat signals it | When explaining is itself the performance | Stop filler. No default labelled section |
| `evidence_use_prompt` | Use the given evidence | No | The material is the evidence. The task says what to do with it | Optional note | No | Stop requiring and stop publishing |
| `argument_structure_hint` | Shape of a justification | No | Template labels and the task | Useful for open production | An authored hint only when the structure is not already in the task or the template | Stop automatic **Structure your response** |
| `disciplinary_lens` | Which disciplinary frame | Commission and archetype | Episode archetype | Internal if a designer needs it | No | Stop learner publication and required generation |
| `transfer_or_application_task` | Apply the idea to a new case | The next component is often that application | Closure can hand the question on. An activity can still ask for application when the commission requires it | Transfer beat | When application is this practice’s performance, it is an activity or the closure | Stop filler. No **Transfer your learning** moment |
| `scaffold_hint_sequence` | Staged help | No | Hint materials plus study-flow disclosure | The flow is the order | Hints are materials, shown when the flow says | Retire the parallel array |
| `uncertainty_tension_prompt` | Keep a real unresolved tension | No | Task or closure | Optional | When the tension is the point | Do not require. No labelled section |
| `intellectual_coherence_bridge` | Connect to previous learning | Journey continuity and the component preamble | First lines of the next activity when a join is needed | Optional | A sentence only when two activities inside this practice need a join | Stop the required bridge and the **Connect your learning** heading |
| `study_orientation` | How to study this resource | Journey | No | Interactive ceremony | No | Remove from Practice generation and publication |
| `intellectual_frame` | Restate the outcome as the frame | Journey outcomes | Preamble | No | No | Remove from Practice generation and publication |
| `support_note` | Aside to support | No | Materials | Optional internal | No by default | Do not publish |
| `required_materials` | What GAM must write | No | Beat functions suggest types | Yes | The list itself is hidden | Keep |
| `materials` | Evidence, examples, prompts, feedback | No | No | Yes | Yes, in study-flow order | Keep |
| `episode_plan` | Internal structure | No | No | Yes | No | Keep internal |
| `learner_study_flow` | Order and disclosure of materials | No | Episode plan orders activities, not materials within them | Yes. This becomes the presentation authority | The sequence is visible. The metadata is not | Keep the current step object. Execute it on the Practice path |
| `page_synthesis.overview`, `learning_purpose`, `knowledge_summary`, `study_tips` | Whole-resource orientation and tips | Journey, preceding exposition, component preamble | Point-of-use materials | No | No | Stop requiring. Strip on Practice assembly |
| `page_synthesis.closing_paragraph` | End the whole resource | Successor component | Component closure | The close itself is kept under the closure role | Yes, after the activities, when authored | Stop rendering it before activities. Prefer one closure field so the old “closing paragraph of the whole course” meaning is not revived |
| Learning-outcome list and **Supports** badges | Display targets | Journey, when commissioned | Preamble can state the point | Ids stay for validation | Inside a journey, no second list. Standalone may say the point in the preamble | Stop the badge. Do not require a Knowledge summary to carry the outcomes |
| `editorial_opening_image` | Decorative opening | Journey policy is a separate open item | No | Current Practice rule requires `decision: "generate"` | Yes, decorative | Leave the rule. Do not absorb [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) |
| Moment headings | Label Interactive lesson phases | No | They hide the authored order | No | No | Remove on the new Practice path |
| Fixed Check sentence | Tell the learner to attempt first | No | The study flow already places feedback after commitment when that was authored | The disclosure values protect answer-bearing material | The feedback itself | Keep post-attempt withholding. Drop the universal sentence when the authored flow put the explanation first |

---

## 8. Rendering compared with Expository

Expository coherence comes from mechanisms Practice can reuse without becoming a chapter.

- Dedicated stage prompts. Interactive catalogue text is not the core, with a waiver appended.
- Assembly deletes prospectus fields if the model emits them (`sanitizeExpositoryPageSynthesis`).
- Design rationale stays off the page (`explanation_intent` versus `exposition`).
- Materials sit in the authored order. Anchors place a figure inside the prose that needs it.
- The only whole-resource close is the last substantive prose, and the renderer moves it to after the evidence it consolidates (`terminalClose` in `render-page.js`).
- Later stages cannot rewrite learner prose they do not own.

Practice should reuse the omission-after-generation, the single close after the work, the separation of design notes from learner prose, and dedicated prompts. Practice should not gain `sections[]` exposition or lose tasks, workspaces, and feedback.

C2 of the Heteroscedasticity journey is the prose benchmark: one explanatory voice, connections that advance the argument, and no second summary in front of the explanation. The Practice analogue is one teacherly voice through preamble, activity, and closure, with each sentence doing work the surrounding sentences have not already done.

---

## 9. Compatibility finding

Existing published Practice pages were rendered on the Interactive path. Switching that path for every `page_kind: "practice"` page would change resources that were not regenerated. The new path needs an explicit contract marker written by the new assembly. Pages without it keep today’s renderer.

Interactive moment fixtures, including the older heteroscedasticity beat-assignment page, protect the shared renderer. They must keep expecting Orient, Learn, Do, Check, and Transfer. Tests that only exist to lock Practice onto those headings, onto a mandatory knowledge summary, onto **What to produce**, or onto filler sentences, protect obsolete presentation. [VALIDATION.md](VALIDATION.md) separates the two.

---

## 10. Consequential findings outside this sprint

- [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity): Interactive still does not execute study flow as its presentation order. Sprint 109 must not “fix” that by changing the shared composer.
- [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration): Practice requires a generated editorial image while the journey’s own opening policy is unsettled. Left reserved.
- [PB-FA-055](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-055--diagnostic-feedback-quality): misconception-sensitive feedback is in scope as a preserved capability. A general feedback-quality programme is not opened here.
- [PB-FA-056](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-056--assessment-disclosure-orchestration): Assessment Pack disclosure is a different product. Practice disclosure in this sprint is the existing study-flow disclosure, executed for Practice only.
- Heteroscedasticity constituent captures for C1–C7 were not in the repository on 9 December ([HANDOVER-2026-12-09.md](../../../sprints/HANDOVER-2026-12-09.md)). C1 regeneration needs the commission and the canonical observations from the stored workflow, not invented data. Corpus arithmetic errors recorded in that handover are [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence) and are not corrected by this sprint.
