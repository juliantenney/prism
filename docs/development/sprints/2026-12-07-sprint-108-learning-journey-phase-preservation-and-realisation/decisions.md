# Sprint 108 — Decisions

## S108-D01 — Open Sprint 108 — M1 pending review

**Date:** 2026-12-07  
**Status:** **Accepted** as the opening decision. The plan itself is **pending review**.  
**Baseline:** `c67c13f93d1fb14044754efa40adb17c33fc22e9` (working tree clean at open)  
**Intended completion:** Tuesday 8 December 2026

**Decision:**

1. Open **Sprint 108 — Learning Journey Phase Preservation and Realisation** as the active sprint, delivering [PB-FA-050](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-050--learning-journey-phase-preservation-and-realisation).
2. Present [SPRINT-108-PLAN.md](SPRINT-108-PLAN.md) as **M1**. The architectural recommendations, data contract, presentation rules, and acceptance criteria in that plan are proposals for review.
3. **Do not implement** preservation, assembly changes, Stage 2 prompt edits, authoring presentation, or published presentation until a later decision accepts M1.
4. Keep the existing non-empty `developmental_phases` contract in force while M1 is under review. A single phase, if the plan is accepted, is an ungrouped journey for presentation and is still a valid Stage 2 capture.
5. Leave [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) and the planned vibe coding day outside this sprint. Leave [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows), [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance), [PB-FA-044](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-044--northbridge-exhibit-a-correlation-coefficient-deferred-editorial-repair), and [PB-FA-027](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-027--learning-design-extraction-analysis-and-refinement) as they stand.
6. Sprint 107 remains closed. `S107-AD-001` stands.

### Milestone authority

| Milestone | Authority after S108-D01 |
| --------- | ------------------------ |
| **M1** | **Presented** — awaiting review |
| **M2–M4** | Blocked pending M1 acceptance |

---

## S108-D02 — Accept M1 with clarifications; authorise M2

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** Review of [SPRINT-108-PLAN.md](SPRINT-108-PLAN.md)  
**Baseline at acceptance:** `c67c13f93d1fb14044754efa40adb17c33fc22e9`

**Decision:**

1. **Accept M1.** The architecture, single-phase flat presentation, deterministic `phase_realisation` projection, sequence-run grouping, duration accounting, and accessible collapsible sidebar are agreed, subject to the clarifications below. The plan now includes them.
2. **Authorise M2 only:** deterministic phase preservation and projection, the Stage 2 prompt refinement, ownership protection so a Stage 5 partial cannot emit the projection, and the automated tests for that contract.
3. Stop at M2 for review. **Do not begin M3** (authoring preview, published overview, or sidebar presentation).
4. Northbridge and Political Economy stay unregenerated. Automated checks of the Stage 2 prompt are text checks. They are not an evaluation of the prompt's educational effectiveness.

### Clarifications

| ID | Binding clarification |
| -- | --------------------- |
| **C1** | A phase is introduced by the earliest run whose `phase_ids` contain it, including a cross-phase run. `introduced_phase_ids` lists those newly introduced phases in Stage 2 order. `resumed` is true exactly when `introduced_phase_ids` is empty. An exclusive run of a phase that was first introduced inside an earlier cross-phase run is resumed. |
| **C2** | Each phase's Stage 2 `indicative_minutes` is stored once on `phases[]`. Authoring shows that budget once, on the run that introduces the phase, including when that run is cross-phase. Each introduced phase keeps its own budget figure. The run's `commissioned_minutes` stays a separate total. Cross-phase component time is not split across phases. |
| **C3** | Tests may assert the wording of the Stage 2 prompt. They do not judge whether a later generation subdivides well. Existing Northbridge and Political Economy captures are not regenerated. Educational evaluation of the revised prompt waits for subsequent ordinary Learning Journey generation. |

### Milestone authority

| Milestone | Authority after S108-D02 |
| --------- | ------------------------ |
| **M1** | **Accepted** |
| **M2** | **Authorised** — implement and stop for review |
| **M3–M4** | Blocked pending M2 review |

---

## S108-D03 — Accept M2; authorise M3; keep constituent presentation out of scope

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** M2 implementation and [S108-D02](#s108-d02--accept-m1-with-clarifications-authorise-m2)  
**Baseline at acceptance:** `c67c13f93d1fb14044754efa40adb17c33fc22e9`

**Decision:**

1. **Accept M2.** The deterministic projection, phase introduction and resumption semantics, duration accounting, Stage 2 prompt refinement, and Stage 5 ownership protection are agreed.
2. The 27 passing tests from `tests/s108-m2-phase-realisation.test.js`, `tests/s105-m1-lj-assembly.test.js`, `tests/s105-m2-prompts-and-continuity.test.js`, and `tests/s105-m3-lifecycle-and-orchestration.test.js` are sufficient evidence for that acceptance.
3. Node messages `resource_store_unavailable` and `catalogue_store_unavailable` during the Sprint 105 M3 run are environmental. Node has no IndexedDB. They are not product failures.
4. **Scope decision.** Keep `constituent_id` on the preserved phase record. Do not add constituent titles, and do not add constituent-level presentation, in this sprint. Authoring headings, the published overview, and the sidebar use phase titles only.
5. **Authorise M3 only:** authoring preview, published overview, and published sidebar, reading `phase_realisation` as the authoritative source.
6. Stop at M3 for review. **Do not begin M4.** Do not regenerate or republish Northbridge or Political Economy. Those journeys stay reserved for M4 live acceptance.

### Milestone authority

| Milestone | Authority after S108-D03 |
| --------- | ------------------------ |
| **M1** | **Accepted** |
| **M2** | **Accepted** |
| **M3** | **Authorised** — implement and stop for review |
| **M4** | Blocked pending M3 review |

---

## S108-D04 — Accept M3; add learner Open before live acceptance

**Date:** 2026-12-07  
**Status:** **Accepted** for M3. The learner Open milestone is **in scope and not yet implemented**.  
**Depends on:** M3 presentation and [S108-D03](#s108-d03--accept-m2-authorise-m3-keep-constituent-presentation-out-of-scope)

**Decision:**

1. **Accept M3.** Authoring preview, published overview, and published sidebar read `phase_realisation` as agreed.
2. Add one milestone before live acceptance: the existing Learning Journey **Open** action opens the learner-facing unified shell, including when some components are not yet created.
3. That milestone is contained. It reuses `buildLearningJourneyUnifiedShellHtml`. It does not add a renderer, a second authoring view, or a new control. Build, ZIP publication, and `preflightLearningJourneyLearnerPackage` stay fail-closed.
4. The approach is recorded in the sprint plan. **Do not implement it in this decision.** Stop for review of the approach.
5. Live acceptance stays blocked until this milestone is reviewed. Do not regenerate or republish Northbridge or Political Economy. [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) and the other Sprint 108 exclusions stay outside the sprint.

### Milestone authority

| Milestone | Authority after S108-D04 |
| --------- | ------------------------ |
| **M1–M3** | **Accepted** |
| **Learner Open** | **In scope** — approach recorded, implementation not started |
| **Live acceptance** | Blocked until learner Open is reviewed |

---

## S108-D05 — Accept learner Open as M4; move live acceptance to M5

**Date:** 2026-12-07  
**Status:** **Accepted** for implementation. M4 is implemented and **pending review**. M5 has not started.  
**Depends on:** [S108-D04](#s108-d04--accept-m3-add-learner-open-before-live-acceptance)

**Decision:**

1. Accept the Learning Journey Open approach for implementation inside Sprint 108.
2. Revise the milestone structure. **M4** delivers learner preview through the existing Open action. **M5** covers live acceptance, regression testing, and closure.
3. M4 keeps the in-app commissioning surface. Open renders the learner shell. Complete components use the existing constituent-package fragment. Other components stay in sequence as shell-owned experiences that show the existing title, introduction, indicative duration, and a sentence that the learning experience has not been created yet. The learner-facing text does not use internal implementation terms.
4. Preview journal acknowledgements and constituent activity drafts use a preview key, separate from published learner records. Opening the preview does not generate components, change commissioning status, or write workflow run state.
5. Build and ZIP publication stay fail-closed. Open for other PRISM products is unchanged.
6. **Do not begin M5.** Do not regenerate or republish Northbridge or Political Economy.

### Milestone authority

| Milestone | Authority after S108-D05 |
| --------- | ------------------------ |
| **M1–M3** | **Accepted** |
| **M4** — learner preview through Open | **Implemented — pending review** |
| **M5** — live acceptance, regression, and closure | Not started |

---

## S108-D06 — Accept M4; authorise M5 live acceptance

**Date:** 2026-12-07  
**Status:** **Accepted.** M5 live acceptance is authorised and **waiting on the user**. Sprint closure has not started.  
**Depends on:** [S108-D05](#s108-d05--accept-learner-open-as-m4-move-live-acceptance-to-m5)

**Decision:**

1. **Accept M4.** The Open implementation, the eight passing tests in `tests/s108-m4-learner-open.test.js`, the neighbouring shell regressions, and the browser fixture checks are sufficient evidence to proceed.
2. The shared sidebar display preference (`prism:lj-shell:sidebar-state`) is acceptable. It is not a learner record.
3. **Accepted limitation.** A completed component whose package cannot be extracted receives the same learner wording as an uncreated component. No further implementation is required for this.
4. **Authorise M5 live acceptance only.** Northbridge and Political Economy are tested manually through the existing Open action. Prepare each journey by assembling the Design Page from its stored stage captures, then Preview HTML, then Open. That assembly projects `phase_realisation`. It does not call a model, regenerate a stage, or commission a component. Do not use Build. If a stage capture is missing or stale, record that and stop.
5. Stop for live user acceptance. Do not close the sprint in this decision.

---

## S108-D07 — Overnight checkpoint during M5 live acceptance

**Date:** 2026-12-07  
**Status:** **Recorded.** Sprint 108 stays **open**. Closure has not started.  
**Depends on:** [S108-D06](#s108-d06--accept-m4-authorise-m5-live-acceptance)

**Decision:**

1. M1–M4 are accepted. M5 live acceptance is underway and is not complete.
2. Political Economy opened in the learner-facing shell without component generation. Live checks covered phase grouping, sidebar disclosures, and component introduction presentation.
3. Adaptive duration formatting is implemented. Automated formatter tests passed. Final live confirmation of those labels is still outstanding.
4. Northbridge live acceptance and the remaining accessibility checks are outstanding.
5. Disclosure defaults and module-scale interface refinements are deferred for consideration tomorrow. They are not authorised implementation tonight.
6. Sprint scope and exclusions are unchanged. [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) and the other excluded items stay outside. Do not regenerate Northbridge or Political Economy. Do not close the sprint in this decision.

---

## S108-D08 — Agree the learner run-disclosure refinement

**Date:** 2026-12-08  
**Status:** **Accepted for implementation.** Manual acceptance of the resulting interface is outstanding. Sprint 108 stays **open**.  
**Depends on:** [S108-D07](#s108-d07--overnight-checkpoint-during-m5-live-acceptance)

**Decision:**

1. Replace the 12-component introduction threshold for the learner overview. A grouped journey uses one native disclosure per stored phase run. The first visit opens the first run and closes the rest. An open run shows that run's component titles, suggested study times, and complete editorial introductions. Expand all, Collapse all, and per-component introduction disclosures are removed. Several runs may stay open. The journey introduction, editorial image, and journey-level suggested study time stay visible.
2. A single-phase journey, and a journey with no phase projection, shows the complete editorial narrative without disclosure controls. Its contents list stays flat.
3. The contents list keeps its existing presentation and navigation. Its first-visit default matches the overview. Several contents groups may stay open. Navigating to a component in a closed contents group still opens that group. Overview and contents disclosure states are not synchronised.
4. Persist the two disclosure states independently in browser storage, scoped to the Learning Journey, with preview and published preferences separate, using the stable run id. Restore a fully closed set. Fall back to the first-run-open default when no valid preference exists or storage is unavailable. Keep these display preferences separate from learner records.
5. Continue to use `phase_realisation`, including cross-phase and resumed runs. Do not add another grouping model, renderer, configuration option, or navigation mechanism. Learner preview and published journeys use the same presentation. Adaptive duration formatting, commissioning behaviour, publication completeness validation, and Journal functionality stay as they are.
6. Record [PB-FA-051](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-051--contextual-journal-entries-within-the-learning-journey-overview) as open and unallocated. Do not investigate or implement it in Sprint 108.
7. Do not regenerate Northbridge or Political Economy. Do not close the sprint in this decision. Manual acceptance of the refinement is still required. Northbridge live acceptance and final confirmation of adaptive duration labels remain outstanding.

---

## S108-D09 — Accept Situated Task exact-data scatterplots

**Date:** 2026-12-08  
**Status:** **Accepted.** Sprint 108 stays **open**.  
**Depends on:** the progressive Design Page source and visual-contract repair (`91b8ccf`).

**Decision:**

1. Live visual acceptance passed for optional exact-data scatterplot evidence on progressive Situated Task Design Pages.
2. The figure plots the stored observations and derives the accessible table from those observations. It does not calculate or display a statistic.
3. Validation of the evidence object does not establish fidelity to the locked source. Manual comparison with dataset E remains required.
4. Generalised graphical realisation is already [PB-FA-035](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-035--shared-structured-representations-and-native-svg-rendering). It stays open and unallocated. Architectural choices stay open. This decision does not investigate or implement that item. [PB-FA-018](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-018--shared-data-and-mathematical-visualisation) also stays open.
5. The agreed Sprint 108 overview refinements and the review ZIP export remain pending. Do not close the sprint in this decision.

---

## S108-D10 — Accept the overview and presentation refinements

**Date:** 2026-12-08  
**Status:** **Accepted.** Sprint 108 stays **open**.  
**Depends on:** [S108-D08](#s108-d08--agree-the-learner-run-disclosure-refinement)

**Decision:**

1. Live acceptance passed for the learner overview and presentation refinements, including the run disclosures agreed in S108-D08.
2. Disclosure triangles sit with the first line of a phase heading. Sidebar contents keep duration metadata and do not show component study times. Phase study time stays visible in a collapsed overview summary. The selected contents item stays distinguishable, including when that experience is not ready. A leading calendar or duration heading is omitted from a component introduction on display only. Open uses the same prose-measure styling as ZIP delivery. An existing constituent that is not yet ready uses different learner wording from one that has not been created.
3. Pending components use the same neutral background as ready components. The selected contents item keeps its blue background. Pending status wording stays, in muted text.
4. The sidebar Overview label is unchanged. First-visit disclosure behaviour is unchanged. No journey or Design Page was regenerated.
5. The review ZIP export is the next increment and is not part of this acceptance. The published Build ZIP gate stays fail-closed. Do not close the sprint in this decision. Northbridge live acceptance remains outstanding.

---

## S108-D11 — Accept review ZIP and Authoring usability refinements

**Date:** 2026-12-08  
**Status:** **Accepted.** Sprint 108 stays **open** until [S108-D12](#s108-d12--accept-m5-close-sprint-108).  
**Depends on:** [S108-D10](#s108-d10--accept-the-overview-and-presentation-refinements)  
**Checkpoint:** `beee8d3`

**Decision:**

1. Live acceptance passed for the review ZIP export and the Authoring usability refinements.
2. The existing ZIP control chooses the export type from completeness. A complete Learning Journey produces the published ZIP. An incomplete journey produces the review ZIP, with the review filename, discreet notice, Open-style placeholders, and isolated review learner-record and disclosure storage. Production readiness criteria stay fail-closed for published packages. Other products keep ordinary ZIP behaviour.
3. Advanced Resource JSON gains Copy JSON, using the existing clipboard helper and confirmation convention, disabled when empty. The Assemble From Current Workflow Run control is removed. Automatic assembly and the discard-and-load path remain. Preview HTML and Clear remain.
4. Political Economy review ZIP works. Copy JSON works. Northbridge continues to present as expected. No journeys were regenerated. No second renderer was introduced.

---

## S108-D12 — Accept M5; close Sprint 108

**Date:** 2026-12-08  
**Status:** **Accepted.** Sprint 108 is **CLOSED — COMPLETE**.  
**Depends on:** [S108-D11](#s108-d11--accept-review-zip-and-authoring-usability-refinements)  
**Closure record:** [SPRINT-108-CLOSURE.md](SPRINT-108-CLOSURE.md)

**Decision:**

1. **Accept M5** and close Sprint 108. [PB-FA-050](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-050--learning-journey-phase-preservation-and-realisation) is delivered.
2. Live acceptance covers Political Economy phase disclosure and learner presentation, overview and presentation refinements, adaptive duration labels as used in live checking, Northbridge continued presentation, review ZIP on Political Economy, and Copy JSON.
3. The proportionate closure regression pack passed: **96 tests, 0 failures.** Node `resource_store_unavailable` / `catalogue_store_unavailable` messages during `s105-m3` remain environmental. Pre-existing baseline failures recorded under [PB-S-008](../../../backlog/PRODUCT-BACKLOG.md#pb-s-008--full-suite-pre-existing-failures-technical-debt) and earlier Sprint 108 notes (`s91` editorial caption numbering; `s97` journal placement order; Sprint 107 closure-pack failures) were not adopted as Sprint 108 regressions and were not fixed here.
4. Broaden [PB-FA-027](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-027--learning-design-extraction-analysis-and-refinement) to Learning Design Extraction, Analysis and Refinement. Retain all existing requirements. January scheduling and pre-production Learning Journey analysis priority stand. No implementation or investigation now. Do not create a separate backlog item.
5. [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) remains reserved for the vibe coding day. [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows), [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance), [PB-FA-051](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-051--contextual-journal-entries-within-the-learning-journey-overview), [PB-FA-044](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-044--northbridge-exhibit-a-correlation-coefficient-deferred-editorial-repair), and [PB-FA-035](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-035--shared-structured-representations-and-native-svg-rendering) stay as recorded. `S107-AD-001` stands.
6. No further Sprint 108 feature development is authorised.
