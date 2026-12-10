# Sprint 109 — Decisions

## S109-D01 — Open Sprint 109 — Practice Architectural Simplification and Editorial Coherence (plan pending review)

**Date:** 2026-12-10  
**Status:** **Accepted**  
**Baseline:** `8a3ad69`

**Decision:**

1. Open **Sprint 109 — Practice Architectural Simplification and Editorial Coherence** as the active sprint.
2. Create backlog item **[PB-FA-059](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-059--practice-architectural-simplification-and-editorial-coherence)** as the primary sprint vehicle.
3. Accept the pre-sprint investigation, including the Learning Journey redistribution audit, and file it as [INITIAL-INVESTIGATION.md](INITIAL-INVESTIGATION.md).
4. Accept the educational model and the architectural decisions in this decision. They bind later planning and implementation.
5. File [EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md) as the principal acceptance specimen. It is a quality reference, not a template every Practice resource must copy.
6. Present [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md) and [SPRINT-109-PLAN.md](SPRINT-109-PLAN.md) for review. **Do not implement** prompts, schemas, validators, assembly, or renderers until a later decision records plan approval.
7. Leave Expository, Situated Task, Assessment Pack, legacy Interactive, and Learning Journey production outside this sprint.
8. Leave [PB-FA-030](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-030--practice-interaction-surfaces), [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration), [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence), and [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity) unallocated. Sprint 109 does not close them.

### Agreed educational model

A Practice resource comprises a proportionate preamble, an ordered sequence of purposeful practice activities, and an appropriate concluding synthesis, application, or transition.

Within a Learning Journey, the preamble situates the component in the wider progression, connects with relevant preceding learning, and establishes the purpose of the current practice. The closure consolidates what this practice accomplished and, where a successor exists, hands the intellectual question forward.

Preamble and closure are not mandatory ceremony. Standalone Practice remains supported. When no journey supplies purpose or a successor, the component itself carries the minimum entry and close a learner needs.

Activities may contain internally choreographed sequences of explanation, evidence, worked examples, learner actions, scaffolding, feedback, and reconsideration. Those structures vary with educational purpose.

Practice continues to read as an intentionally designed learning experience. Procedural narration and redundancy are reduced. The educator’s intellectual guidance, connective prose, and disciplinary voice stay.

### Agreed architectural decisions

1. **Redistributed responsibility.** Learning Journeys now hold the instructional responsibilities that Interactive used to carry inside one complete resource: overarching purpose, developmental progression, authoritative outcomes, commissioned duration, prior-component foundations, cross-component continuity, and runtime display of earlier learner work. Where the journey and the constituent commission already discharge a responsibility, Practice must not be required to reconstruct it in generation, reasoning, artefacts, or validation. This is architectural simplification. It is not only a cut in published prose.
2. **Local reasoning stays.** Practice keeps the pedagogical reasoning that shapes the commissioned capability, and the reasoning a standalone resource needs when no journey is present.
3. **Episode Plan stays.** Its archetype and beat grammar remain the internal design of the practice. Beats are not a learner-facing ceremony.
4. **Design reasoning and learner prose stay distinct.** Internal fields may guide commissioning and validation. They are published only when the learner needs that sentence.
5. **One sequence representation.** Investigate making the existing `timeline[].learner_study_flow` authoritative for Practice presentation at material level. Do not introduce a second sequencing schema unless that representation cannot express the required choreography. The investigation finds that it can express order and disclosure. The proposed plan therefore adopts it.
6. **Presentation subtraction.** The new Practice rendering path drops the inherited Orient, Learn, Do, Check, and Transfer structure; drops linguistic splitting of `learner_task`; drops deterministic generic cognition filler; and does not publish `expected_output` as a **What to produce** block. `expected_output` may remain a design and validation field.
7. **Authored disclosure.** Explanation, examples, and scaffolds may precede or follow commitment, as the authored study flow says. Post-attempt feedback, answer disclosure, reconsideration, and response integrity stay.
8. **Conclusions follow the work.** A component closure renders after the activities it consolidates.
9. **Model calls.** Keep a separate model call only where the stage still has a distinct, necessary responsibility after the redistribution audit. The proposed plan retires the Practice Construct Learning Sequence model call because that step is forbidden to change an order the Episode Plan already fixed, and because duration is commissioned. That retirement is part of the plan under review, not a licence to edit the workflow in this decision.
10. **Other families.** Do not redesign Expository, Situated Task, Assessment Pack, or legacy Interactive. Record consequential findings. Do not add interaction types, graphics infrastructure, computational evidence verification, or a general-purpose sequencing framework.

### What remained open at opening

The field dispositions, the four-call pipeline, and the Practice renderer were proposed for review. [S109-D02](#s109-d02--approve-the-sprint-109-design-and-authorise-m1) accepts that review and authorises M1 only.

---

## S109-D02 — Approve the Sprint 109 design and authorise M1

**Date:** 2026-12-10  
**Status:** **Accepted**  
**Date accepted:** 2026-12-10  
**Depends on:** [S109-D01](#s109-d01--open-sprint-109--practice-architectural-simplification-and-editorial-coherence-plan-pending-review) and the review refinements now incorporated in [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md)  
**Baseline:** `8a3ad69`

**Decision:**

1. **Approve** the Sprint 109 high-level design, including the three clarifications recorded below. Authorise **M1 only**. Stop at the M1 gate.
2. Mark **109A** complete. M2–M5 stay blocked until their own gates.
3. Treat the Learning Journey as the owner of macro-level instructional design and Practice as the owner of the local instructional design of the commissioned episode.
4. Do not add pedagogical machinery. Remove the machinery listed in the design.

### Confirmed architecture

| Choice | Ruling |
| ------ | ------ |
| Construct Learning Sequence as a Practice model call | **Retired.** Deterministic assembly writes `learning_sequence` |
| Model calls | **Four:** Episode Plan, Design Learning Activities, Generate Activity Materials, Design Page |
| Component prose | **`page_synthesis.preamble` and `page_synthesis.closure`**, both optional |
| Obsolete synthesis keys | **Stripped only on the newly assembled contract-109 page.** Legacy artefacts and their stored partials are not rewritten |
| Presentation version | **`practice_presentation: "109"`**. Unstamped pages keep the current renderer |
| Other families | **Unchanged:** Expository, Situated Task, Assessment Pack, legacy Interactive |

### Refinements that bind implementation

1. **Study flow.** For every newly generated activity, `learner_study_flow` is the local choreography. The existing step `{ step, action, material_ids, disclosure }` is the representation. Validation enforces completeness, unique ascending `step` order, exact material reference, and response disclosure, as specified in [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md) §4. The disclosure value `available` is added for essential evidence and distinct-operand examples. No second sequence schema is added.
2. **Instructions at the point of need.** On a valid contract-109 activity, step `action` is the only learner-facing instruction. Response and reconsideration steps require a non-empty `action`. `learner_task` is the activity-level design statement and is not a second learner-facing path. See the accepted clarification below.
3. **Functions without ceremony.** Scaffolding, prior-knowledge activation, misconception treatment, formative feedback, reconsideration, and transfer remain available as authored steps or as component closure. They are not generic sections, filler sentences, or required headings.
4. **Prompts.** M1 replaces catalogue-plus-override with one dedicated body per retained stage, in the seven sections in the design. Inherited responsibilities are removed from the Practice route. They are not left in place under a waiver. Shared product-agnostic modules stay shared.
5. **Rollback.** Legacy pages are never stripped. A contract-109 page is recovered by reassembly or regeneration under that contract. It is not recovered by sending a stripped page through the legacy moment renderer. Withdrawal of the contract stops new stamps and leaves stamped pages on the `109` renderer.
6. **Publication gate.** `practice_presentation: "109"` is not stamped, previewed, or exported until the Practice prompts, the study-flow validator, the deterministic assembly, and the Practice renderer are all in place. M1 does not open that gate.

### Still out of scope

Expository, Situated Task, Assessment Pack, legacy Interactive, and Learning Journey production. [PB-FA-030](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-030--practice-interaction-surfaces), [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration), [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence), and [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity).

### Accepted clarifications

These were recorded with acceptance. They bind M1 and the later milestones named with them.

1. **Structured response materials.** A native selection material may contain options, an answer key, and option-specific feedback. Introducing it on a response or reconsideration step is valid. The existing interaction withholds that encapsulated feedback until submission. Separate answer-bearing explanatory materials stay on a post-attempt step. Do not split a structured response material to satisfy the study-flow contract. M2 validation and M3 rendering must accept this. M1 states it in the prompts and does not implement the validator or renderer.
2. **Authoritative step actions.** On a valid contract-109 activity, step `action` is the only learner-facing instruction. Response and reconsideration steps require a non-empty `action`. `learner_task` and `expected_output` remain for design and validation. There is no learner-facing fallback onto `learner_task`. Unstamped pages keep the current presentation.
3. **Transitional safety.** M1 does not expose a generation route whose output the current validator rejects, and it does not stamp `practice_presentation: "109"`. It does not weaken validators or add waivers. Page-scoped visual rows are not commissioned while preamble and closure are illegal anchors. The sequence model call remains until M2; its Practice prompt copies the authored study flow and does not impose attempt-before-explanation.
4. **Native selection feedback and retry.** A native selection may submit, explain, and offer another try inside the one response material. A separate post-attempt step or reconsideration step is not required when that interaction already does the work. Those steps remain available when the episode needs another material or a further learner action. M2 validation and M3 rendering must accept a selection-only response. M1 states this in the prompts.

---

## S109-D03 — Proposed: one Practice architecture

**Date:** 2026-12-10  
**Status:** **Accepted** (2026-12-10). M4 under this decision is **accepted**. M5 educational acceptance and sprint closure are recorded in [S109-D04](#s109-d04--accept-m5-close-sprint-109). S109-D02 still records what M1–M3 did.

M3 is accepted. The four Assessment Pack failures recorded in [VALIDATION.md](VALIDATION.md) §13 fail on baseline `8a3ad69` and are not an M3 regression.

Julian clarified that generated resources are development artefacts, that superseded Practice pages and Practice workflow configurations do not need to keep working, and that established capabilities across disciplines do. The intended end state is one Practice architecture.

This decision replaces these S109-D02 rulings for M4:

- `practice_presentation: "109"` is not the renderer switch and is not written. Practice is selected by product family.
- Unstamped Practice pages do not keep the moment renderer.
- Obsolete Practice synthesis keys are removed by Practice assembly, not only on a stamped page.
- A stored Practice workflow that still lists Construct Learning Sequence is not supported. Interactive still has that stage.
- Previously generated Practice pages are regenerated or reassembled onto the dedicated renderer. There is no parallel legacy Practice presentation to roll back onto.

S109-D02 continues to govern what M1–M3 did. Other families, D-015, and the study-flow contract, including the no-materials single-response rule, are unchanged. The implementation plan is [SPRINT-109-PLAN.md](SPRINT-109-PLAN.md) §8.

### Milestone authority

| Milestone | Authority |
| --------- | --------- |
| **109A** | **Complete** |
| **M1** | **Accepted** (2026-12-10). Dedicated prompts and removal of Practice filler and inherited prompt text |
| **M2** | **Accepted** (2026-12-10). Study-flow validation and deterministic sequence construction. The Practice sequence model call is removed. The publication gate stays closed |
| **M3** | **Accepted** (2026-12-10). Dedicated Practice renderer. Presentation is accepted. It is not yet the live publication path |
| **M4** | **Accepted** (2026-12-10). [VALIDATION.md](VALIDATION.md) §14–§15 |
| **M5** | **Accepted** (2026-12-10). [S109-D04](#s109-d04--accept-m5-close-sprint-109) |

---

## S109-D04 — Accept M5; close Sprint 109

**Date:** 2026-12-10  
**Status:** **Accepted.** Sprint 109 is **CLOSED — COMPLETE**.  
**Depends on:** [S109-D03](#s109-d03--proposed-one-practice-architecture) and M5 educational acceptance  
**Closure record:** [SPRINT-109-CLOSURE.md](SPRINT-109-CLOSURE.md)

**Decision:**

1. **Accept M5** and close Sprint 109. [PB-FA-059](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-059--practice-architectural-simplification-and-editorial-coherence) is delivered.
2. Live educational acceptance covers the integrated Heteroscedasticity Learning Journey; contrasting questionnaire design Practice experiences at 5, 15, and 30 minutes; demonstrated scaling of intellectual demand, scaffolding, independence, feedback, and reconsideration; prompt–validator contract corrections; and editorial economy including Submit button styling and workspace paragraph formatting and spacing.
3. Standalone Practice educational acceptance is **deliberately deferred** by the product owner. It is not a release blocker. Recorded as `S109-AD-015` in [ARCHITECTURAL-DEBT.md](ARCHITECTURAL-DEBT.md).
4. The established Sprint 109 closure regression pack passed: **144 tests, 0 failures.** Pre-existing baseline failures (`s93`, `s107`, `s105-lj` workload advisory, and notes under [PB-S-008](../../../backlog/PRODUCT-BACKLOG.md#pb-s-008--full-suite-pre-existing-failures-technical-debt)) were not adopted as Sprint 109 regressions and were not fixed here.
5. Outstanding architectural debt and future improvement opportunities remain in the backlog and debt ledger as recorded: [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity), [PB-FA-025](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-025--duration-fidelity-learner-workload-budgeting), [PB-FA-030](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-030--practice-interaction-surfaces), [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration), [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence), [PB-FA-055](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-055--diagnostic-feedback-quality), `S109-AD-014`, and cross-resource reconsideration / constructed assessment as future commissioning considerations.
6. No further Sprint 109 feature development, architectural investigation, or generation testing is authorised.
