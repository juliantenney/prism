# Sprint 109 — High-level design

**Status:** **Accepted** under [S109-D02](decisions.md#s109-d02--approve-the-sprint-109-design-and-authorise-m1) (2026-12-10), including the clarifications in that decision. M1–M4 are accepted. Sections 9–12 record the dual-path publication rules that governed M1–M3. [§14](#14-proposed-single-practice-architecture) is accepted as [S109-D03](decisions.md#s109-d03--proposed-one-practice-architecture). M5 is open for manual educational acceptance (PRISM Copilot).  
**Baseline:** `8a3ad69`

The Learning Journey carries the macro-level instructional design: purpose, progression across components, authoritative outcomes, commissioned duration, prior-component foundations, and cross-component continuity. Practice carries the local instructional design of the commissioned episode: its activities, their choreography, and the component preamble and closure that situate that episode.

The objective is to remove machinery Practice no longer needs. It is not to add pedagogical machinery.

---

## 1. Confirmed decisions

| Decision | Consequence |
| -------- | ----------- |
| Retire Construct Learning Sequence as a Practice model call | Assembly writes `learning_sequence` from the Episode Plan order, the commissioned duration, and the study flow Design Learning Activities authored |
| Retain four model calls | Episode Plan, Design Learning Activities, Generate Activity Materials, Design Page |
| Introduce component preamble and closure | Optional `page_synthesis.preamble` and `page_synthesis.closure` |
| Remove obsolete synthesis fields only from newly assembled Practice artefacts | `overview`, `learning_purpose`, `knowledge_summary`, `study_tips`, and `closing_paragraph` are stripped only when assembly is building a `practice_presentation: "109"` page. Stored legacy pages and their partials are not rewritten |
| Version the presentation contract | `practice_presentation: "109"` selects the new renderer. Pages without it keep today’s presentation |
| Leave the other families unchanged | Expository, Situated Task, Assessment Pack, and legacy Interactive keep their prompts, assembly, and renderers |

---

## 2. Target shape

A published Practice page under the new contract, top to bottom:

1. Title, and the commissioned duration when a duration is shown at all.
2. Editorial opening image, under the current Practice rule.
3. Component preamble, when one was authored and it is not empty.
4. Activities, in Episode Plan order. Inside each activity, the learner meets `learner_study_flow` steps in ascending `step` order.
5. Component closure, when one was authored, after the activities.

No orientation stack. No knowledge summary. No study tips. No outcome-badge row. No moment headings. No **What to produce** block. No generic cognition sentences.

Standalone pages use the same shape. The preamble may then carry purpose and assumed prior knowledge, because no journey supplies them. The closure does not have to name a successor.

Inside a journey, the preamble connects to preceding learning and states the purpose of this practice. It does not restate the journey introduction, the outcome list, or the preceding exposition. The closure consolidates this practice and names the successor when the commission has one.

---

## 3. Stage responsibilities

| Stage | Model call | Owns | Must not reconstruct |
| ----- | ---------- | ---- | -------------------- |
| Design Episode Plan | Yes | Activity grain, archetype, grammar-legal beats, outcome mapping, optional per-activity minute allocation when the episode itself needs a split | Journey purpose, knowledge summary, task prose, cognition filler, a second sequence |
| Design Learning Activities | Yes | `learner_task`, internal `expected_output`, optional local activity setup, `required_materials`, and the activity’s `learner_study_flow` | Journey overview, prior-knowledge essay, bridge ceremony, uncommissioned transfer, generic filler |
| Generate Activity Materials | Yes | Material bodies, selection, scatterplot, feedback prose, in the commissioned ids | New materials, new tasks, new step order, reteaching the preceding component |
| Construct Learning Sequence | No | Assembly writes `ordered_activity_ids`, durations, and copies each activity’s study flow onto `timeline[]` | A model-authored reorder, progression essay, or attempt-before-explanation mandate |
| Design Page | Yes | Title, preamble, closure, editorial image, visual plan | `overview`, `learning_purpose`, `knowledge_summary`, `study_tips`, activity redesign |

`activities[].duration_minutes` remains DLA-owned. The Episode Plan must not emit it; the shell validator rejects it. The authoritative commissioned duration is retained as a pedagogical planning constraint for activity grain and beat load. When activities leave per-activity duration unset, assembly writes the commissioned total and does not invent a split. [PB-FA-025](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-025--duration-fidelity-learner-workload-budgeting) stays out of scope. Learner-facing prose still must not turn those minutes into pace targets.

---

## 4. Study flow is the local choreography

For every activity generated under this contract, `learner_study_flow` is the authoritative order of evidence, instruction, response, support, feedback, and reconsideration.

The step object already exists. Sprint 98 recorded it as `{ step, action, material_ids, disclosure }` on `learning_sequence.timeline[]`. The current renderer reads `step`, `disclosure`, and `material_ids`, and ignores `action`. This sprint uses the whole object. It does not add a second sequence.

Design Learning Activities authors the flow beside `required_materials`. Assembly copies it onto the matching timeline entry. Generate Activity Materials does not reorder steps or rename ids.

One added disclosure token, `available`, is required because the existing sets name an attempt, a scaffold, and post-attempt feedback, and they have no name for essential evidence or a worked example that is simply shown at that step. `available` is a value of the existing `disclosure` field. It is not a new array or a new artefact.

### 4.1 Closed disclosure set

| Disclosure | Role on the Practice path |
| ---------- | ------------------------- |
| `available` | Evidence, explanation, or a worked example on a distinct operand. Shown when the learner reaches this step |
| `initial_attempt`, `independent_completion`, `independent_reflection`, `independent_transfer_attempt` | The learner commits a response. The step’s `action` is the instruction. Response surfaces are introduced here |
| `optional_scaffold`, `conceptual_scaffold` | Support shown at this step, open. Step order places it before or after commitment. The Practice path does not collapse these until after an attempt |
| `post_attempt`, `after_commitment`, `post_attempt_feedback`, `feedback_disclosure` | Withheld until the learner has committed the nearest preceding response step |
| `reconsideration` | A further response opportunity after feedback. Requires `action`. Follows a post-attempt step. Uses an existing response surface rather than a new section |

Any other disclosure fails validation on a new Practice activity.

### 4.2 Completeness

- Every new activity has a `learner_study_flow` array with at least one step.
- An activity with no separate materials has one step. Its `action` is the instruction. `material_ids` is empty. Its disclosure is a response disclosure.
- An activity with materials has one step for each point at which the learner meets something new.

### 4.3 Ordering

- `step` is a positive integer, unique within the activity.
- Publication order is ascending `step`. Array order is not a second order.
- Duplicate or missing `step` values fail validation.
- A post-attempt or reconsideration step has a strictly lower-numbered response step before it.
- A reconsideration step has a post-attempt step before it.

### 4.4 Material reference

- Every id in `material_ids` exists on that activity’s `required_materials` at Design Learning Activities, and on `materials` after Generate Activity Materials.
- Every required material id appears in exactly one step. The learner meets it once. Earlier steps remain visible as the activity continues. They are not repeated by listing the id again.
- Unknown ids, duplicate introductions, and unreferenced required materials fail validation.
- A material with `response_fulfilment` is introduced on a response step or on a reconsideration step, not on `available` or post-attempt.
- A separate material that states the answer to the learner’s own operand, including a sample of that operand or an explanatory feedback body that is not encapsulated inside a response control, is introduced on a post-attempt step. A worked example on a different operand may use `available`.

### 4.5 Response disclosure

- Every response step and every reconsideration step has a non-empty `action`.
- An activity with a response surface has at least one response step.
- Post-attempt materials stay hidden until the learner commits the nearest preceding response step. After that commitment they stay available, including on reconsideration.
- `action` may also be present on an `available` or scaffold step when the learner needs a sentence there. It may be empty when the material itself is the guidance.

### 4.6 Structured response materials

Introducing a response material is not the same act as disclosing feedback encapsulated inside that material.

A native selection material may contain the response options, the answer key, and option-specific feedback in one object. Introducing that material on a response step or a reconsideration step is valid. The existing interaction withholds the key and the option-specific feedback until submission. Do not split the material into a response half and a post-attempt half in order to satisfy this contract.

A separate answer-bearing explanatory material remains subject to post-attempt disclosure, as in §4.4.

This distinction binds M1 prompts and the M2 validation and M3 rendering acceptance. M1 does not implement that validator or renderer.

---

## 5. Instructions at the point of need

`learner_task` remains the activity-level statement of the work. It is required for design and validation. The renderer does not split it by opening words.

The learner sees step `action` text at that step, with that step’s materials.

For a valid newly generated contract-109 activity, every response step and every reconsideration step has a non-empty `action`. That `action` is the only learner-facing instruction. `learner_task` and `expected_output` stay on the activity for design and validation. The page does not also present `learner_task`, including as a fallback when a response step has no `action`: a response step without `action` is invalid on this contract. There is no second learner-facing instruction path.

Several intellectual operations or several responses each carry the instruction on their own step. C1 Activity 1 can say “interpret this other household” on the response step, after the plot and the worked example.

`expected_output` is not a **What to produce** region.

Unstamped pages keep the current presentation, including the current use of `learner_task`. M1 still requires `learner_task` and `expected_output` because the current validator and the unstamped renderer depend on them. Publishing `action` as the sole learner-facing instruction waits for the presentation contract.

---

## 6. Pedagogical functions, without ceremony

These functions stay. None of them is a mandatory heading, a generated filler sentence, or a cognition field the page must display.

| Function | How Practice realises it |
| -------- | ------------------------ |
| Scaffolding | A scaffold step, or an `available` step, placed where the episode needs the support. Open at that point. Not an “optional support” drawer forced after the attempt |
| Prior-knowledge activation | An `action` and, when needed, a short `available` material immediately before the operation that depends on the idea. C1 reactivates observed value, fitted value, and residual beside the household plot. The generic `prior_knowledge_activation` sentence is not generated |
| Misconception treatment | Feedback prose on the post-attempt step, written for the likely misreading of that response. Not a standing misconceptions section |
| Formative feedback | The post-attempt step’s materials. Withheld until commitment. Not a Check moment |
| Reconsideration | A `reconsideration` step after that feedback, using the same kind of response surface the learner already used. Not an extra reflective essay unless the episode plan’s beat requires that production |
| Transfer | A response step whose disclosure is `independent_transfer_attempt`, when the Episode Plan selects transfer inside this episode. Otherwise the component closure hands the question to the next component. Not a **Transfer your learning** section |

Episode-plan beats remain the internal reason these steps exist. The beat list is not printed.

---

## 7. Page prose

`page_synthesis` remains the object Design Page writes. Under the new contract it may contain only:

- `preamble` — component entry, before activities;
- `closure` — component close, after activities.

Both are optional strings or `{ body }` values, consistent with the existing synthesis reader. Empty and omitted are valid.

Preamble and closure are not ceremony. Omit a preamble that would only repeat the journey. Omit a closure that would only repeat the last feedback.

Visual rows anchor to the preamble, an activity material, or the closure. They do not use `region: "knowledge_summary"` on the new path. A row that cites a stripped field fails validation and names the allowed anchors.

---

## 8. Prompt architecture

Practice stops using the Interactive catalogue as the core prompt with a Practice waiver after it. Each of the four model calls gets one dedicated body. Copy mode and Run mode use that same body. Runner guidance for Practice Design Page is the Practice output contract.

The section order follows the Expository separation of context, authority, boundaries, and output, under these headings:

1. Role and purpose
2. Inputs and authoritative constraints
3. Pedagogical principles
4. Authoring responsibilities
5. Boundaries and exclusions
6. Output contract
7. Quality and validation requirements

Shared modules that are already product-agnostic stay shared and are included once: learner-facing prose typography, workload-authoring principles, the maths render contract, strict JSON, and Sprint 38 visual affordances on Design Page. Practice educational rules are not restated inside those modules.

### 8.1 What is removed, not overridden

M1 deletes these from the Practice route. It does not leave them in the prompt and append a contradiction.

| Inherited instruction | Disposition |
| --------------------- | ----------- |
| Design Page catalogue requirement for `knowledge_summary`, `overview`, `learning_purpose`, and `study_tips` | Drop. The Practice body allows only preamble and closure |
| Runner `what_to_check` line that the knowledge summary is mandatory | Drop for Practice. Other families keep it |
| `LD-DESIGN-PAGE-PARTIAL-CONTRACT` | Already absent from Practice. Do not add it |
| Learning Sequence brief, including the attempt-before-explanation mandate and progression prose | Drop with the model call |
| Practice presentation block appended after the Interactive body | Replace. Do not keep `lib/ld-practice-presentation-contracts.js` as a second layer. Fold any rule that is still true into the relevant section once |
| Deterministic cognition filler in `page-dla-enrich.js` | Delete the Practice branch that writes those sentences |
| Repeated checklist, workload, and transfer warnings that appear in both the presentation block and the DLA or GAM practice branches | One statement, in the stage that owns the decision |
| Educational-quality line that orders every prediction or investigation flow as attempt-before-explanation | Drop on the Practice route. The study flow carries the authored order |

The new bodies do not cite sprint numbers, do not recite retired field names as things to fill, and do not tell the model both to omit a field and to treat it as mandatory.

### 8.2 What each body must still say

- Episode Plan: commission outcomes are mapped and not rewritten. Beat grammar stays. No task prose and no page briefing.
- Design Learning Activities: the study-flow rules in §4, learner-facing `action` text, `learner_task` and `expected_output` as design fields, materials only when the beat needs them, and the functions in §6 as optional steps rather than required sections.
- Generate Activity Materials: realise commissioned ids and bodies. Do not add steps or materials. Place answer-bearing prose only in materials whose step is post-attempt.
- Design Page: title, optional preamble, optional closure, editorial image, visual plan. Journey context is an input. When it is present, preamble and closure connect to it. When it is absent, preamble may carry purpose. Neither field restates a knowledge summary.

---

## 9. Assembly and the publication gate

Assembly for a new Practice page:

- merges Design Learning Activities and Generate Activity Materials as it does now, and still freezes beats;
- does not read a sequence-model partial;
- writes `ordered_activity_ids` from the Episode Plan;
- writes durations from the episode allocation or the single commissioned total;
- copies each activity’s `learner_study_flow` onto the timeline;
- patches preamble, closure, title, editorial image, and the visual plan;
- strips the five obsolete synthesis keys from the assembled page only;
- stamps `practice_presentation: "109"` only when the publication gate below is open.

The stamp is the switch the renderer reads. Preview, export, and journey assembly must not present a page as contract `109` until all four of the following are true in the same release:

1. The four Practice prompt bodies are the ones the workflow actually sends.
2. Assembly projects the sequence and strips obsolete keys only on the page it is building.
3. Study-flow validation in §4 rejects an incomplete flow before that page is stamped.
4. The Practice renderer can walk `action`, materials, and disclosure, and can place preamble and closure.

Until that gate is open, assembly of Practice stays on the current path: no stamp, no stripping, no new renderer. M1 and M2 may land prompts and validators behind tests. They must not publish contract `109`. The enabling change is one milestone after the renderer exists, as [SPRINT-109-PLAN.md](SPRINT-109-PLAN.md) defines it.

### 9.1 Transitional milestone safety

M1 changes Practice prompt text and stops the Practice cognition-filler branch. It does not stamp `practice_presentation`, weaken a validator, add a waiver, strip synthesis fields, or remove the Construct Learning Sequence model call.

Three dependencies keep that change compatible with the current validator and the unstamped renderer:

1. **Visual anchors.** `page_synthesis.preamble` and `page_synthesis.closure` are not yet legal evidence anchors, and a page-scoped visual row still requires `region: "knowledge_summary"`. Until M4 extends that allow-list, the Practice Design Page prompt does not commission page-scoped visual rows and does not cite preamble or closure as anchors. Activity-scoped rows and an empty `visual_affordances` array remain valid. The shared visual-affordance contract stays injected. The prompt does not author a knowledge summary in order to host a figure.
2. **Instructions.** The unstamped renderer still shows `learner_task` and does not yet walk step `action`. M1 authors `action` and still requires `learner_task` and `expected_output`, so current validation and the legacy presentation keep a task. That is not a second published instruction path. Contract `109` is the point at which `action` becomes the only learner-facing instruction.
3. **Sequence call.** M1 left the Construct Learning Sequence model call in place and told it to copy the authored study flow. M2 removes that call from the Practice route. Assembly writes the sequence. The publication gate stays closed.

---

## 10. Rollback

Two different artefacts are involved.

**Legacy pages.** They have no `practice_presentation` stamp. Assembly does not strip them. The current renderer remains their presentation. Rollback is “do not regenerate them.” Reassembling an old capture without the new gate reproduces today’s page, including any knowledge summary or closing paragraph stored on that capture.

**Newly assembled contract-109 pages.** Obsolete synthesis fields are removed from the assembled page. They are not deleted from older runs’ stored partials. A page whose Design Page partial never contained those fields, because the new prompt did not ask for them, cannot be repaired by switching on the legacy renderer. The legacy renderer would show a Practice page with no preamble slot and no study-flow order. That is not a supported recovery.

Recovery of a defective new page is:

- reassemble from the four stage partials under contract `109`, or
- regenerate the stage that authored the defect and assemble again.

It is not a fallback onto Orient, Learn, Do, Check, and Transfer. The publication gate exists so a page is not stamped `109` before that recovery path is real.

If contract `109` must be withdrawn after publication, the withdrawal stops new stamps and leaves already stamped pages on the `109` renderer. It does not rewrite them back into stripped fields they no longer contain. Republication onto the legacy renderer requires a regenerated page that still carries the old synthesis fields, which only a pre-109 Design Page capture has.

---

## 11. Existing resources and other families

Pages without `practice_presentation: "109"` render as they do today. That includes published Practice pages and Interactive heteroscedasticity fixtures.

Interactive moment composition, Expository chapter assembly, Situated Task, and Assessment Pack are not edited to serve the Practice path. [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity) stays an Interactive residual.

---

## 12. Contract classes

**Use existing contracts**

- Episode-plan grammar and outcome fidelity
- Material commissioning and GAM realisation, including selection and scatterplot
- The study-flow step object `{ step, action, material_ids, disclosure }`
- Editorial opening, duration equality, widgets, maths, accessibility, and persistence

**Contract evolution**

- Dedicated Practice prompt bodies for the four stages, with the inherited instructions in §8.1 removed
- `page_synthesis.preamble` and `page_synthesis.closure`
- Closed disclosure set, including `available`
- Study-flow validation in §4
- Assembly projection of `learning_sequence` and stripping of five keys on the assembled `109` page only
- `practice_presentation: "109"`, written only behind the publication gate
- `expected_output` retained in JSON and omitted from HTML
- No Practice cognition filler

**Retire for new Practice pages**

- The Construct Learning Sequence model call and its copy prompt
- Required knowledge summary, overview, learning purpose, and study tips
- Moment composition, opening-word task splits, and learner-facing outcome badges on the stamped path
- Generation requirements for the cognition fields that the audit retired

---

## 13. Risks

- Design Learning Activities now carries the choreography. The prompt has to ask for a short step list, not a second episode plan.
- `available` must not become a label the learner sees. It is a disclosure value.
- Showing both `learner_task` and every `action` would recreate the double instruction this sprint is removing. Section 5 is the rule.
- Stripping keys before the renderer can show preamble, closure, and step order would publish a thinner page on the old moment layout. The publication gate forbids that.
- Post-attempt withholding keys off disclosure and step order. A material-type rule that always parks checklists in a Check moment would recreate the five-part structure.

---

## 14. Proposed single Practice architecture

This section is accepted as [S109-D03](decisions.md#s109-d03--proposed-one-practice-architecture). M4 under it is accepted. [S109-D02](decisions.md#s109-d02--approve-the-sprint-109-design-and-authorise-m1) remains the record of M1–M3. M5 is open for manual educational acceptance.

Julian's clarification, 2026-12-10: PRISM has no other users. Generated learning resources are development artefacts and can be regenerated. Backward compatibility with superseded Practice pages and Practice workflow configurations is not required. Established educational and technical capabilities from previous sprints remain required. The end state is one Practice architecture. It is not a contract-109 path beside a legacy Practice path.

What this changes:

- Practice pages are recognised by `product_id` / `page_kind`, not by `practice_presentation`. The stamp is not the renderer switch and is not written.
- Every Practice page uses `lib/practice-contract-109-render.js`. Practice pages do not enter moment composition. The moment composer, opening-word task split, and Construct Learning Sequence model call stay for Interactive.
- Practice assembly always projects the deterministic study-flow sequence and removes `overview`, `learning_purpose`, `knowledge_summary`, `study_tips`, and `closing_paragraph` from the assembled Practice page. The test-only publication gate is retired.
- A stored Practice workflow that still contains Construct Learning Sequence is not a supported configuration. Interactive workflows that contain that stage are unchanged.
- `learner_task` and `expected_output` remain design fields. They are not a second learner-facing instruction.
- Shared material, selection, text-response, maths, table, scatterplot, draft-persistence, and assessment-check behaviour stay. Practice stops using a shared capability only by not calling it. The capability is not deleted.
- Preamble and closure become legal visual-evidence anchors for Practice. `knowledge_summary` remains a legal page region for families that still use it.
- Response commitment is stored with the existing draft persistence, keyed by the existing workspace id, so a reload does not hide material the learner has already released. Newly disclosed material is announced with an existing polite live region.
- Expository, Situated Task, Assessment Pack, legacy Interactive, and D-015 are unchanged.

The M1–M3 safety rules in §§9–11 stay in force until this section is accepted. They are how the sprint avoided publishing a stripped page on the moment layout before the renderer existed. That risk is now met by using the renderer for Practice, not by keeping two Practice presentations.
