# Sprint 108 — Closure record

**Sprint:** 108 — Learning Journey Phase Preservation and Realisation  
**Opened:** 2026-12-07  
**Closed:** 2026-12-08  
**Status:** **CLOSED — COMPLETE**  
**Final close:** [S108-D12](decisions.md#s108-d12--accept-m5-close-sprint-108)  
**Baseline:** `c67c13f93d1fb14044754efa40adb17c33fc22e9`  
**Usability checkpoint:** `beee8d3`  
**No further development is authorised.**

Sprint 108 is **CLOSED — COMPLETE**. M5 and this report are accepted. Milestones M1–M5 are complete. [PB-FA-050](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-050--learning-journey-phase-preservation-and-realisation) is delivered.

---

## Implementation summary

Progressive Learning Journey assembly projects stored Stage 2–4 phase captures onto `learning_journey.phase_realisation`. Presentation is `flat` when there is one phase, otherwise `grouped` by stored sequence runs. `constituent_id` is retained and is not presented.

Authoring preview, published overview, and learner Open share the unified shell. Grouped journeys disclose each phase run. The first visit opens the first run. Overview and contents preferences are independent. Adaptive duration formatting labels study time in hours where appropriate. Pending experiences use Open-style placeholders, with separate wording for not created and not ready, and neutral pending styling.

ZIP assesses Learning Journey completeness. Complete journeys export as published packages. Incomplete journeys export as review packages (`*-review.zip`), with a discreet notice, placeholders, and isolated review learner-record and disclosure storage. Production readiness criteria stay fail-closed for published packages. Advanced Resource JSON provides Copy JSON; automatic assembly remains; the manual Assemble control is removed.

---

## Live acceptance

| Check | Result |
| ----- | ------ |
| Political Economy phase disclosure, independent TOC/overview, persistence, adaptive duration | **Passed** |
| Overview and presentation refinements (S108-D10), including neutral pending styling | **Passed** |
| Northbridge continued presentation | **Passed** (continued as expected; not regenerated) |
| Political Economy review ZIP | **Passed** |
| Copy JSON | **Passed** |
| Situated Task exact-data scatterplots (S108-D09) | **Passed** live visual acceptance; source fidelity to dataset E remains manual |

Northbridge and Political Economy were not regenerated in this sprint.

---

## Acceptance criteria

| Area | Result |
| ---- | ------ |
| Deterministic phase preservation and assembly | **Satisfied.** `S108-D03`. Automated in `s108-m2`. |
| Authoring and published grouped/flat presentation | **Satisfied.** `S108-D04`. |
| Learner Open with incomplete placeholders | **Satisfied.** `S108-D06`. |
| Run disclosure and presentation refinements | **Satisfied.** `S108-D08`, `S108-D10`. |
| Review ZIP and Authoring usability | **Satisfied.** `S108-D11`. |
| Published Build ZIP readiness gate | **Satisfied.** Incomplete journeys cannot be packaged as published exports. |
| No second shell renderer; no regeneration of live exemplars | **Satisfied.** |

---

## Test results — 2026-12-08

Proportionate closure pack:

`tests/s108-m2-phase-realisation.test.js`  
`tests/s108-m3-phase-presentation.test.js`  
`tests/s108-m4-learner-open.test.js`  
`tests/s108-m5-run-disclosures.test.js`  
`tests/s108-m5-review-zip.test.js`  
`tests/s108-m5-resource-json-controls.test.js`  
`tests/s108-m5-indicative-duration-units.test.js`  
`tests/lj-published-overview-components.test.js`  
`tests/s95-m2-learning-journey-unified-shell.test.js`  
`tests/s95-m5-unified-publishing-ui.test.js`  
`tests/s96-lj-publishing-default.test.js`  
`tests/s104-presentation-refinements.test.js`  
`tests/s104-final-workload-policy-and-presentation.test.js`  
`tests/s105-m1-lj-assembly.test.js`  
`tests/s105-m2-prompts-and-continuity.test.js`  
`tests/s105-m3-lifecycle-and-orchestration.test.js`  
`tests/s93-authoring-current-workflow-preview.test.js`

**96 passed. 0 failed. No identified Sprint 108 regressions.**

Node logs `resource_store_unavailable` and `catalogue_store_unavailable` during `s105-m3` because Node has no IndexedDB. Those tests still passed. They are environmental, not product failures.

### Known baseline failures (not Sprint 108 regressions)

Recorded earlier and left standing:

1. `s91` “Authoring Preview and Open HTML include an attached editorial image” expects `Figure 1.` in a caption the preview fallback does not number.
2. `s97` “enabled journal sits outside Contents” expects the journal label after the first contents list close.
3. The two Sprint 107 closure-pack failures remain under [PB-S-008](../../../backlog/PRODUCT-BACKLOG.md#pb-s-008--full-suite-pre-existing-failures-technical-debt).

### Assurance limitations

| ID | Limitation |
| -- | ---------- |
| Extraction failure wording | A completed component whose package cannot be extracted uses the same learner wording as an uncreated component (`S108-D06`). |
| Scatterplot source fidelity | Validation does not establish fidelity to locked source data. Manual comparison remains required (`S108-D09`). |
| `S107-AD-001` | Standalone Situated Task live testing remains waived. |

---

## Deferred and outside

| Item | State |
| ---- | ----- |
| [PB-FA-050](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-050--learning-journey-phase-preservation-and-realisation) | **Delivered** (`S108-D12`). |
| [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) | **Reserved for the vibe coding day.** Outside Sprint 108. |
| [PB-FA-027](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-027--learning-design-extraction-analysis-and-refinement) | **Open.** Broadened 2026-12-08. January strategic work. Not implemented. |
| [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows) | **Open, unallocated.** |
| [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) | **Open, unallocated.** |
| [PB-FA-051](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-051--contextual-journal-entries-within-the-learning-journey-overview) | **Open, unallocated.** |
| [PB-FA-044](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-044--northbridge-exhibit-a-correlation-coefficient-deferred-editorial-repair) | **Open.** Minor outstanding correction. |
| [PB-FA-035](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-035--shared-structured-representations-and-native-svg-rendering) | **Open, unallocated.** |

---

## PB-FA-050

The backlog objective is met: progressive Learning Journey phases are preserved at assembly and realised for authors and learners through grouped or flat presentation, Open preview, published packaging, and review export for incomplete journeys. No further sprint work is authorised.
