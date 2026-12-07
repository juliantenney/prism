# Sprint 107 — Decisions

## S107-D01 — Open Sprint 107 — Situated Task v2 (plan pending review)

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Baseline:** `3897183` (Sprint 106 closed; working tree clean)

**Decision:**

1. Open **Sprint 107 — Situated Task v2** as the active sprint, delivering [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment).
2. Present [SPRINT-107-PLAN.md](SPRINT-107-PLAN.md) for review. **Do not implement** stage schemas, prompts, assembly, or workflow wiring until **S107-D02** records plan approval (with any agreed amendments).
3. Reuse the Sprint 105 progressive-capture pattern (structured stage artefacts, owned fields, deterministic assembly, legacy dual-read, downstream invalidation). Do not invent a second pipeline architecture.
4. Preserve the existing Learning Journal producer and consumer behaviour. Do not redesign those contracts in this sprint.
5. Leave [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) open and unallocated. Adopting the progressive capture rule for **new** Situated Task workflows does not close that assurance item and does not change other product families.
6. Reserve [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) for a subsequent sprint. Do not change which editorial openings the assembled Learning Journey shell shows.

---

## S107-D02 — Approve Sprint 107 plan with clarifications; authorise M1

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** Review of [SPRINT-107-PLAN.md](SPRINT-107-PLAN.md)  
**Baseline at approval:** `3897183`

**Decision:**

1. **Approve** the Sprint 107 plan and the five-stage ownership model, deterministic assembler, `s107_v1` version flag, and standalone/commissioned compatibility strategy, subject to the clarifications below. The plan file now includes them.
2. Complete **107A**. Authorise **M1 only**: library-level stage contracts, validation, and deterministic assembly, with the production feature flag off.
3. Stop at M1 readiness for review. **Do not begin M2** (prompts, app.js wiring, invalidation, recovery hookup, or turning the flag on) until a later decision accepts M1.
4. No further architectural investigation and no unrelated refactoring.

### Clarifications

| ID | Binding clarification |
| -- | --------------------- |
| **C1** | Compactness applies to intermediate design artefacts and unnecessary generated scaffolding. Do not impose arbitrary word counts, and do not constrain educationally necessary learner-facing scenarios, evidence, source materials, or support. |
| **C2** | Design Page is an editorial realisation stage, not a second design exercise. The assembler preserves authoritative upstream decisions and does not silently redesign them. |
| **C3** | Commissioned live acceptance exercises both Journal producer and consumer responsibilities, ideally in the same Situated Task. Verify elicitation identity, runtime recording, and access to earlier learner work. |
| **C4** | New progressive Situated Task stages inherit Sprint 106 generation-failure recovery and diagnostics through the established shared integration. Do not introduce family-specific recovery machinery. |
| **C5** | Downstream invalidation, persistence, and reload follow the established Sprint 105 progressive-capture pattern. |
| **C6** | Preserve existing legacy Situated Tasks and published artefacts. Do not migrate or regenerate them. |
| **C7** | Record actual generated output word counts during live acceptance. Where practical, record generation time as an indicative usability measure, not a deterministic performance criterion. |

### Milestone authority

| Milestone | Authority after S107-D02 |
| --------- | ------------------------ |
| **107A** | **Complete** (this decision) |
| **M1** | **Authorised** — implement and stop for review |
| **M2–M3** | Blocked pending M1 review |

---

## S107-D03 — Accept M1; authorise M2

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** [S107-D02](#s107-d02--approve-sprint-107-plan-with-clarifications-authorise-m1)

**Decision:**

1. **Accept M1.** The stage contracts, validators, and deterministic assembler in `lib/situated-task-assemble.js` are the progressive Situated Task capture contract.
2. **Authorise M2 only:** enable `s107_v1` for newly created standalone and commissioned Situated Tasks; compact stage prompts and authoritative handoff; Sprint 105 capture, persistence, reload, and downstream invalidation; deterministic assembly on the existing publication path; Sprint 106 recovery through the shared integration; Journal producer guidance on Learning Return; existing Journal consumer and bring-forward behaviour; editorial opening commissioning; legacy monolithic Situated Tasks unchanged.
3. Stop at M2 readiness for review. **Do not begin M3** (live generation, word-count recording, or exemplar regeneration).

### Milestone authority

| Milestone | Authority after S107-D03 |
| --------- | ------------------------- |
| **107A** | **Complete** |
| **M1** | **Accepted** |
| **M2** | **Authorised** — implement and stop for review |
| **M3** | Blocked pending M2 review |

---

## S107-D04 — Accept M3; close Sprint 107

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** [S107-D03](#s107-d03--accept-m1-authorise-m2)  
**Does not replace:** S107-D01, S107-D02, or S107-D03.

**Decision:**

1. **Accept M3** and the Sprint 107 closure report. **Close Sprint 107 as `CLOSED — COMPLETE`.** Milestones 107A and M1–M3 are complete.
2. **Mark [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) delivered.** The producer declaration in [PB-FA-046](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-046--situated-task-producer-side-artefact-elicitation-guidance) is included in that delivery: Learning Return binds the existing `elicitation_id` / `constructed_text` contract, and the live acceptance confirmed it.
3. **Live evidence.** Two Situated Tasks were re-commissioned inside the existing Northbridge Learning Journey. All five progressive stages ran. Assembly, authoring, publication, and export succeeded. Educational quality was comparable to the previous pipeline. Journal producer and consumer contracts held: earlier learner work was accessible, new responses persisted, and downstream consumption worked. The accepted Northbridge journey document was not regenerated.
4. **Speed.** Generation was subjectively substantially faster. The complete progressive workflow appeared to take less time than the first stage of the legacy workflow. No formal timings and no word counts were taken. That observation is the usability note. It is not a performance threshold.
5. **`S107-AD-001`.** Standalone live testing is waived. The waiver is a proportionate assurance decision: the standalone and commissioned routes share the same family, prompts, capture lifecycle, and assembler, automated regression covers both, and the programme emphasis is Learning Journeys. Record it as an accepted limitation. It is not a passed standalone live test.
6. **Legacy compatibility.** Clearing run data on an existing Situated Task leaves it on the legacy pipeline. Re-commissioning creates `s107_v1`. That matches the rule that only newly created workflows take the progressive flag.
7. **Preserve [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) and [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) as open and unallocated.**
8. **Record the final regression result:** 167 passed, 2 pre-existing failures in tests this sprint did not change (`tests/s92-situated-task-slice3-lj-commission.test.js` centre-of-gravity sentence; `tests/s92-situated-task-record-placement-page-kind.test.js` hybrid record order). No identified Sprint 107 regressions.
9. No further development is authorised. Do not start another sprint from this decision.
