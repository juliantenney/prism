# Sprint 107 — Closure record

**Sprint:** 107 — Situated Task v2  
**Opened:** 2026-12-07  
**Closed:** 2026-12-07  
**Status:** **CLOSED — COMPLETE**  
**Final close:** [S107-D04](decisions.md#s107-d04--accept-m3-close-sprint-107)  
**Baseline:** `3897183`  
**No further development is authorised.**

Sprint 107 is **CLOSED — COMPLETE**. M3 and this report are accepted. Milestones 107A and M1–M3 are complete. [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) is delivered.

---

## Implementation summary

Newly created standalone and commissioned Situated Tasks use `s107_v1`. Each of Situation, Activity, Support, and Learning Return returns a stage artefact. Design Page returns the learner-facing partial, including the editorial opening. The assembler copies the authoritative upstream decisions onto the published page. A workflow without exactly `s107_v1` stays on the monolithic Design Page path.

Learning Return receives the existing Journal producer instruction. Design Page keeps bring-forward. Invalid progressive captures are not durably accepted, and they use the shared Sprint 106 recovery panel. Downstream stages clear when an upstream capture changes.

## Live acceptance

Recorded in [M3-LIVE-ACCEPTANCE.md](M3-LIVE-ACCEPTANCE.md) and S107-D04.

Two re-commissioned Situated Tasks inside the existing Northbridge Learning Journey passed all five stages, assembly, authoring, publication, and export. Journal producer and consumer behaviour held, including access to earlier learner work, persistence of new responses, and downstream consumption. Educational quality was comparable to the previous pipeline. Generation felt substantially faster; no formal timings or word counts were taken.

## Acceptance criteria

| # | Criterion | Result |
| - | --------- | ------ |
| 1 | Five progressive stages, compact artefacts, deterministic assembly | **Satisfied.** Live on two commissioned tasks. Automated in `s107-m1` and `s107-m2`. |
| 2 | Journal producer identity preserved through assembly | **Satisfied.** Live. `s104-artefact-contract-f01-f02`. |
| 3 | Journal consumer and bring-forward preserved | **Satisfied.** Live. `s104-situated-bring-forward-parity`. |
| 4 | Editorial opening still commissioned | **Satisfied.** `s104-situated-editorial-opening-always`. Shell orchestration remains PB-FA-047. |
| 5 | Legacy monolithic Situated Tasks unchanged | **Satisfied.** Clearing run data left the legacy version in place. Re-commissioning created `s107_v1`. |
| 6 | Shared Sprint 106 recovery on the new stages | **Satisfied by automated evidence.** `s107-m2` and `s106-m3` / `s106-m4`. |
| 7 | Sibling workflows undisturbed | **Satisfied.** Learning Journey assembly and cross-family recovery stayed green. |
| 8 | Standalone live generation | **Waived.** `S107-AD-001`. Not a passed live test. |
| 9 | Word counts and generation timings | **Not taken.** Subjective speed note only. Not a threshold. |

## Test results — 2026-12-07

The closure pack was `s107-m1`, `s107-m2`, `s104` artefact, bring-forward, editorial-opening, and Situated workload tests, the Sprint 92 Situated Task suites, `s105-m1`, and `s106-m1` through `s106-m4`.

**167 passed. Two pre-existing failures. No identified Sprint 107 regressions.**

1. `2. LJ prompt guidance contains Situated Task centre-of-gravity discriminator` in `tests/s92-situated-task-slice3-lj-commission.test.js` expects the sentence `facilitated workshop reasoning remains Interactive` in `TEMPLATES.learning_commissions`. That sentence is not in `lib/learning-journey-sibling-prompts.js`. Sprint 107 did not edit that file.
2. `5. Hybrid: placed alongside sections; unplaced in consolidated record region` in `tests/s92-situated-task-record-placement-page-kind.test.js` failed its order assertion. The test builds its own page. Sprint 107 did not edit the learner renderer.

## Known limitations

| ID | Limitation |
| -- | ---------- |
| `S107-AD-001` | Standalone live testing was waived. Shared architecture, automated coverage of both routes, and the Learning Journey emphasis were the grounds. This is an accepted limitation, not a passed standalone live test. |

## Deferred

| Item | State |
| ---- | ----- |
| [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) | **Delivered** (`S107-D04`). |
| [PB-FA-046](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-046--situated-task-producer-side-artefact-elicitation-guidance) | **Delivered with PB-FA-032.** Learning Return carries the existing elicitation contract. Live acceptance confirmed it. |
| [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) | **Open and unallocated.** |
| [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) | **Open and unallocated.** Progressive Situated captures refuse an invalid accept. Other families are unchanged. |
| [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows) | **Open.** Incoming references stay on the existing brief. |

## PB-FA-032

The backlog objective is met for newly created Situated Tasks: stage-owned artefacts, deterministic assembly, and the existing educational page contract. Legacy stored tasks are unchanged. No further sprint work is authorised.
