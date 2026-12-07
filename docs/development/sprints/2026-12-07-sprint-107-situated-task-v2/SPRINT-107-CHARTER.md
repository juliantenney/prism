# Sprint 107 — Charter

**Sprint:** 107 — Situated Task v2  
**Status:** **CLOSED — COMPLETE** (`S107-D04`, 2026-12-07). No further development is authorised.  
**Opened:** 2026-12-07  
**Baseline:** `3897183`  
**Primary backlog item:** [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment)  
**Plan:** [SPRINT-107-PLAN.md](SPRINT-107-PLAN.md)

---

## 1. Problem

Situated Task Stages 1–4 (*Situation*, *Activity*, *Support*, *Learning Return*) ask for self-contained prose in one continuous conversation. Stage 5 (*Design Page*) then re-authors the entire published page, including the educational decisions those earlier stages already made. The Design Page prompt alone is 2,953 words. That mass is the principal source of generation latency and of output that repeats work instead of adding it.

## 2. Objective

Migrate newly authored Situated Tasks, standalone and Learning Journey commissioned, onto the established progressive-capture pattern:

- each stage owns a compact structured artefact;
- deterministic assembly builds the published page from those artefacts;
- the Design Page authors only the learner-facing composition that still needs judgement;
- pedagogical richness, authentic task design, and the Situated Task educational contract stay intact.

## 3. Hard invariants

- Preserve `situated_learning` purpose / activity / record / reconnection, learner-owned enactment, `activities: []`, ordered `sections[]`, and optional embedded, consolidated, or hybrid recording.
- Do not flatten Situated Task into Interactive or Practice activity templates.
- The published page remains `artifact_type: "page"`, `schema_version: "2.0.0"`.
- Journal producer and consumer behaviour stays on the contracts already in force. No second reference mechanism.
- Newly authored Situated Design Pages still always commission an editorial opening. Journey-shell image orchestration stays in [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration).
- Stored Situated Tasks that are not on the new progressive flag keep their current monolithic Design Page path. Do not regenerate the Northbridge exemplar.
- [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) stays open. This sprint does not refactor accepted-capture persistence for other families.
- Workload feasibility stays the existing non-blocking adapter on the assembled page. No new estimator.

## 4. Non-goals

- [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) — subsequent sprint.
- [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows) — structured incoming artefact intake.
- [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) — cross-family persistence assurance.
- Assessment Pack progressive capture ([PB-FA-034](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-034--assessment-pack-progressive-capture-and-deterministic-assembly)).
- Shared native SVG work ([PB-FA-035](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-035--shared-structured-representations-and-native-svg-rendering)).
- Renderer redesign of situated record surfaces.
- API automation of generation.

The exit gate is met by [S107-D04](decisions.md#s107-d04--accept-m3-close-sprint-107). The sprint is **CLOSED — COMPLETE**. Standalone live testing remains the accepted limitation `S107-AD-001`.
