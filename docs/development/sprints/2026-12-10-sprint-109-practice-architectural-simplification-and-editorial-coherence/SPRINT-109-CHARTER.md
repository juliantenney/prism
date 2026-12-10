# Sprint 109 — Charter

**Sprint:** 109 — Practice Architectural Simplification and Editorial Coherence  
**Status:** **CLOSED — COMPLETE** ([S109-D04](decisions.md#s109-d04--accept-m5-close-sprint-109)).  
**Opened:** 2026-12-10  
**Closed:** 2026-12-10  
**Baseline:** `8a3ad69`  
**Primary backlog item:** [PB-FA-059](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-059--practice-architectural-simplification-and-editorial-coherence) — **delivered**  
**Closure:** [SPRINT-109-CLOSURE.md](SPRINT-109-CLOSURE.md)  
**Plan:** [SPRINT-109-PLAN.md](SPRINT-109-PLAN.md) — M1–M5 accepted

---

## 1. Problem

Practice was carved out of Interactive so a Learning Journey could commission a focused practice component. The journey then took on the responsibilities a complete Interactive resource used to carry alone: purpose, progression, outcomes, duration, prior learning, and continuity into the next component.

Practice generation, validation, and publication still behave as if Practice were that complete resource. The shared Design Page catalogue requires a knowledge summary. The renderer builds Orient, Learn, Do, Check, and Transfer. Cognition fields are filled with generic sentences. One task instruction is split by its opening words. A concluding synthesis, when written, appears before the activities.

The published result repeats the journey, the preceding exposition, and the activity. The production result spends model calls and validation on artefacts the commission has already settled.

## 2. Objective

Simplify Practice by removing responsibilities and presentation apparatus inherited from Interactive, wherever the Learning Journey and the constituent commission already discharge them.

Preserve Practice’s educational sophistication: prior-knowledge activation, disciplinary reasoning, conceptual contrast, self-explanation, evidence use, scaffolding, misconception-sensitive feedback, evaluative judgement, independent practice, and reconsideration. These are functions. They are not mandatory visible sections.

Improve editorial coherence, instructional economy, production efficiency, and fidelity to the authored learning design. This is subtraction. It is not a new pedagogy.

## 3. Agreed educational model

A Practice resource comprises:

- a proportionate preamble;
- an ordered sequence of purposeful practice activities;
- an appropriate concluding synthesis, application, or transition.

In a Learning Journey, the preamble situates this component, connects with relevant preceding learning, and states why this practice is the work now. The closure consolidates what has been accomplished and establishes an intellectual handover where a successor exists.

Neither preamble nor closure is ceremony. Either may be omitted when it would only repeat the journey or the activity. Standalone Practice remains usable: the component then carries the entry and close that no journey supplies.

Activities may choreograph explanation, evidence, worked examples, learner actions, scaffolding, feedback, and reconsideration. The choreography follows the educational purpose. It is not a fixed five-part lesson.

The reference specimen is [EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md). It illustrates quality. It does not fix the shape of every later Practice resource.

## 4. Hard invariants

- Where the journey or the commission already discharges an instructional responsibility, Practice generation, reasoning artefacts, and validation must not require Practice to reconstruct it.
- Local pedagogical reasoning stays where it defines the commissioned practice or where standalone use needs it.
- The Episode Plan and its grammar stay. Beats remain internal design.
- The Learning Journey owns macro-level instructional design. Practice owns the local instructional design of the commissioned episode.
- For newly generated activities, `learner_study_flow` (`step`, `action`, `material_ids`, `disclosure`) is the authoritative local choreography. Validation enforces completeness, order, material reference, and response disclosure. No second sequencing schema is added.
- Step `action` carries the instruction at the point the learner needs it. Linguistic heuristics do not split `learner_task`.
- The new Practice rendering path does not impose Orient, Learn, Do, Check, or Transfer.
- Scaffolding, prior-knowledge activation, misconception treatment, formative feedback, reconsideration, and transfer remain available as authored choreography. They are not generic learner-facing sections.
- Practice does not write deterministic generic cognition filler.
- `expected_output` is not automatically a learner-facing **What to produce** block.
- Authored design decides whether explanation, examples, and scaffolds come before or after commitment.
- Answer-bearing feedback, reconsideration, and response integrity remain protected.
- A conclusion follows the learning it consolidates.
- [S109-D03](decisions.md#s109-d03--proposed-one-practice-architecture) is accepted. Practice is selected by product family. `practice_presentation` is not the renderer switch and is not written. M4 is accepted. M5 is open for manual educational acceptance.
- Expository, Situated Task, Assessment Pack, and legacy Interactive behaviour stay as they are.
- Evidence, accessibility, mathematical notation, graphics, response persistence, and feedback capabilities stay.
- Assessment Pack remains non-summative. Constituent products remain standalone-publishable. Author Learning Journey download remains unified-only.
- [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity) stays an Interactive residual. This sprint does not reopen Sprint 98 and does not build a general study-flow engine.

## 5. Acceptance criteria

The sprint is accepted only when the checks in [VALIDATION.md](VALIDATION.md) show all of the following.

- Practice resources show a coherent progression at component level and at activity level.
- Learner-facing prose is natural, purposeful, and substantially less repetitive.
- Each visible element makes a distinct educational contribution.
- Material placement follows the authored study flow.
- Feedback and scaffolding appear where that authored design places them.
- Prior knowledge, misconceptions, and other pedagogical considerations are realised through the learning experience, not through unused metadata or generic filler.
- Introductions and conclusions carry the Learning Journey continuity that belongs to this component, and they do not rebuild the journey’s own purpose, outcomes, or progression.
- Generation requirements, metadata, and validation that only existed to reconstruct journey-owned responsibilities are removed.
- Standalone Practice remains usable.
- Expository, Situated Task, Assessment Pack, and legacy Interactive tests that protect those families still pass without modification of their expected presentation.
- Representative cases beyond C1 are covered: open production, worked-example-led practice, attempt-before-explanation practice, and evaluative practice.

## 6. Non-goals

- Redesign of Expository, Situated Task, Assessment Pack, legacy Interactive, or the Learning Journey pipeline.
- New interaction types ([PB-FA-030](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-030--practice-interaction-surfaces)).
- Expanded graphics infrastructure, native number lines ([D-016](../../../development/governance/ARCHITECTURAL-DEBT.md#d-016--native-deterministic-number-line-and-quantitative-scale-rendering)), or computational verification of derived quantities ([PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence)).
- A general-purpose sequencing framework, or making Interactive execute `learner_study_flow` as a full engine.
- Editorial-image orchestration across the journey ([PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration)).
- Workload estimation ([PB-FA-025](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-025--duration-fidelity-learner-workload-budgeting)).
- Regeneration of the whole Heteroscedasticity journey. C1 is the Practice specimen. Other constituents are republished only if a later decision says so.
- Silent migration of already published Practice pages onto the new renderer.
