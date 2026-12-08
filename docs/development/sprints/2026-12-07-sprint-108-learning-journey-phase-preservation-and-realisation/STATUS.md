# Sprint 108 — Status

**Status:** **OPEN — M5 LIVE ACCEPTANCE** (`S108-D10`, 2026-12-08). The overview and presentation refinements passed live acceptance. Northbridge remains outstanding. The review ZIP export is the next increment. Sprint closure has not started.  
**Baseline:** `c67c13f93d1fb14044754efa40adb17c33fc22e9`  
**Intended completion:** Tuesday 8 December 2026  
**Live acceptance:** in progress. Northbridge and Political Economy are not regenerated and no further components are commissioned.

| Gate | State |
| ---- | ----- |
| **M1** — Architecture, design decisions, and acceptance criteria | **Accepted** (`S108-D02`), including clarifications C1–C3 |
| **M2** — Deterministic preservation, assembly, and automated tests | **Accepted** (`S108-D03`). 27 tests. Node storage messages are environmental |
| **M3** — Authoring and published presentation, including accessible navigation | **Accepted** (`S108-D04`) |
| **M4** — Learner preview through Open, including incomplete components | **Accepted** (`S108-D06`) |
| **M5** — Live acceptance, regression, and closure | **Underway** (`S108-D10`). Overview and presentation refinements accepted. Northbridge outstanding. Review ZIP export is next. Closure has not started |

[PB-FA-050](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-050--learning-journey-phase-preservation-and-realisation) is not delivered. [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) stays reserved for the vibe coding day.

## M2 verification — 2026-12-07

`node --test tests/s108-m2-phase-realisation.test.js tests/s105-m1-lj-assembly.test.js tests/s105-m2-prompts-and-continuity.test.js tests/s105-m3-lifecycle-and-orchestration.test.js`

**27 passed, 0 failed.** The Sprint 105 M3 run logs `resource_store_unavailable` and `catalogue_store_unavailable` because Node has no IndexedDB. Those tests still passed. [S108-D03](decisions.md#s108-d03--accept-m2-authorise-m3-keep-constituent-presentation-out-of-scope) records them as environmental, not product failures.

## M3 verification — 2026-12-07

`node --test tests/s108-m3-phase-presentation.test.js tests/lj-published-overview-components.test.js tests/s95-m2-learning-journey-unified-shell.test.js tests/s104-presentation-refinements.test.js tests/s108-m2-phase-realisation.test.js`

Browser checks used local fixtures, including a 52-component journey. They did not load or republish Northbridge or Political Economy.

Two failures in neighbouring suites were already present on the sprint baseline and are not M3 regressions: `s91` "Authoring Preview and Open HTML include an attached editorial image" expects `Figure 1.` in a caption the preview fallback does not number, and `s97` "enabled journal sits outside Contents" expects the journal label to follow the first contents list close.

## M4 verification — 2026-12-07

`node --test tests/s108-m4-learner-open.test.js`

**8 passed, 0 failed.** The same run's neighbouring shell suites (`s108-m3`, published overview, `s95` unified shell, `s104` presentation) passed. Browser checks used local fixtures for an empty journey, a partly completed journey, a completed journey, and a 52-component grouped journey. They did not load or republish Northbridge or Political Economy.

[S108-D06](decisions.md#s108-d06--accept-m4-authorise-m5-live-acceptance) accepts that evidence. The shared sidebar preference is acceptable. A completed component whose package cannot be extracted uses the same learner wording as an uncreated component. That limitation is accepted, and no further implementation is required.

## M5 preparation — 2026-12-07

Open reads the Design Page currently in the Utilities preview. Phase groups appear only when that page contains `learning_journey.phase_realisation`. Assembly from the five stored stage captures writes that object. A page assembled before this sprint does not have it, and opening that older page stays flat.

For each journey: select the workflow so Utilities assembles from the current run, or use **Assemble From Current Workflow Run** if the editor is holding an older page. Then **Preview HTML**, then **Open**. Do not regenerate a stage, commission a component, or use Build. If assembly reports a missing or stale stage, record it and stop. A stored Stage 2 with exactly one phase stays flat. That is the accepted presentation.

## M5 progress — overnight checkpoint 2026-12-07

[S108-D07](decisions.md#s108-d07--overnight-checkpoint-during-m5-live-acceptance).

Political Economy opened in the learner shell without component generation. Phase grouping, sidebar disclosures, and component introduction presentation were checked on that journey. Adaptive duration formatting is implemented, and `tests/s108-m5-indicative-duration-units.test.js` passed with the Sprint 104 duration checks. Final live confirmation of those labels is outstanding.

[S108-D10](decisions.md#s108-d10--accept-the-overview-and-presentation-refinements) records live acceptance of the overview and presentation refinements. Northbridge live acceptance remains outstanding. The review ZIP export is the next increment. Scope and exclusions are unchanged. The sprint is not closed.
