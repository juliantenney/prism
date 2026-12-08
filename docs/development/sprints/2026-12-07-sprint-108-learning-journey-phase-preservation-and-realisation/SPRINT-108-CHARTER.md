# Sprint 108 — Charter

**Sprint:** 108 — Learning Journey Phase Preservation and Realisation  
**Status:** **OPEN — M5 LIVE ACCEPTANCE** (`S108-D10`, 2026-12-08). The overview and presentation refinements passed live acceptance. Northbridge remains outstanding. The review ZIP export is the next increment. Closure has not started.  
**Opened:** 2026-12-07  
**Intended completion:** Tuesday 8 December 2026  
**Baseline:** `c67c13f93d1fb14044754efa40adb17c33fc22e9`  
**Primary backlog item:** [PB-FA-050](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-050--learning-journey-phase-preservation-and-realisation)  
**Plan:** [SPRINT-108-PLAN.md](SPRINT-108-PLAN.md)

---

## 1. Problem

Stage 2 of a progressive Learning Journey designs ordered developmental phases. Stage 3 places each learning element in one phase. Stage 4 commissions components against elements and does not carry a phase id. Deterministic assembly then publishes sections and commissions and drops the phases, the element membership, and the element ids.

Authors and learners therefore see a flat sequence. That sequence is a valid presentation for a short journey. On a module-scale journey the phase structure the pipeline already designed is unavailable, so the overview and the sidebar cannot show how the journey is organised.

## 2. Objective

Make that existing phase structure useful to authors and learners, particularly for module-scale journeys:

- preserve authoritative phase information and component relationships through deterministic assembly;
- present a selected subset of that information in the authoring preview, the published overview, and the sidebar;
- keep a single-phase journey, and every journey without recoverable phase information, on the current flat presentation.

## 3. Hard invariants

- PRISM stays agnostic about educational structure. The generation process owns whether phases exist, what they are called, how long they are, and how components sit inside them.
- The published page remains `artifact_type: "page"`, `schema_version: "2.0.0"`, `product_id: "learning_journey"`.
- Component order, commission identity, section identity, dependencies, artefact references, and `data-lj-nav-id` navigation stay as they are. One commission has one navigation control.
- Assembly and publication do not call a model, do not branch, and do not enforce a sequence.
- Journeys whose stage captures cannot supply phases keep today's flat authoring preview, overview, and sidebar.
- Assessment Pack remains non-summative. Constituent products remain standalone-publishable. Author Learning Journey download remains unified-only.
- Northbridge remains the accepted Connect More exemplar. This sprint does not edit it except by republication from stored stage captures when those captures are still present.
- [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) and the vibe coding day stay outside this sprint.

## 4. Non-goals

- An empty `developmental_phases` array, a phase-count cap, prescribed phase names, a teaching-week pattern, or a required distribution of components.
- Duplicated component instances, a second navigation control per phase, or a constituent-journey navigation tier.
- Inferring phases from learner-facing prose, week labels, or headings.
- Regenerating Northbridge or Political Economy.
- [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows), [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance), [PB-FA-044](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-044--northbridge-exhibit-a-correlation-coefficient-deferred-editorial-repair), and [PB-FA-027](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-027--learning-design-extraction-technology-independent-educational-designs).
- Workload-estimator changes and editorial-image orchestration.
- Contextual Journal entries inside the Learning Journey overview ([PB-FA-051](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-051--contextual-journal-entries-within-the-learning-journey-overview)). Recorded during Sprint 108 and left unallocated.

The exit gate is a later decision after live acceptance. M1–M4 are accepted. M5 is underway. [S108-D08](decisions.md#s108-d08--agree-the-learner-run-disclosure-refinement) agrees the learner run-disclosure refinement; manual acceptance of that interface is outstanding. Closure has not started.
