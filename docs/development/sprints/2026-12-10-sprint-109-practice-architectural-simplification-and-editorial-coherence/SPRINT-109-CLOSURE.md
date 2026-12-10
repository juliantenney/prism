# Sprint 109 — Closure record

**Sprint:** 109 — Practice Architectural Simplification and Editorial Coherence  
**Opened:** 2026-12-10  
**Closed:** 2026-12-10  
**Status:** **CLOSED — COMPLETE**  
**Final close:** [S109-D04](decisions.md#s109-d04--accept-m5-close-sprint-109)  
**Baseline:** `8a3ad69`  
**No further development is authorised.**

Sprint 109 is **CLOSED — COMPLETE**. M5 educational acceptance and this report are accepted. Milestones M1–M5 are complete. [PB-FA-059](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-059--practice-architectural-simplification-and-editorial-coherence) is delivered.

---

## Implementation summary

Practice no longer generates, validates, or publishes as a complete Interactive resource. Dedicated sibling prompts cover Episode Plan, Design Learning Activities, Generate Activity Materials, and Design Page. The Practice Construct Learning Sequence model call is removed. `learner_study_flow` is the authoritative presentation order. One dedicated renderer serves every Practice page, selected by product family.

Inherited Orient / Learn / Do / Check / Transfer ceremony, knowledge-summary mandate, deterministic cognition filler, and opening-word task splits are withdrawn from Practice. Preamble and closure remain optional synthesis anchors. Journey-commissioned Practice situates and hands off without reconstructing journey-owned duties.

M5 corrected prompt–validator contracts (Practice EP precedes overlay, DLA/GAM machine-readable schema, scatterplot reference-line accessibility, EP duration ownership, GAM material `activity_id`) and accepted editorial refinements (Learning Journey title italics, instructional and heading economy, Submit primary styling, workspace instruction paragraphs, editorial opening via `visualAssets`).

---

## Live acceptance

| Check | Result |
| ----- | ------ |
| Integrated Heteroscedasticity Learning Journey | **Accepted** |
| Contrasting questionnaire design Practice experiences at 5, 15, and 30 minutes | **Accepted** |
| Scaling of intellectual demand, scaffolding, independence, feedback, and reconsideration | **Demonstrated and accepted** |
| Prompt–validator contract corrections | **Accepted** |
| Editorial economy, Submit button styling, workspace paragraph formatting and spacing | **Accepted** |
| Standalone Practice educational acceptance | **Deliberately deferred** by the product owner; not a release blocker (`S109-AD-015`) |

---

## Acceptance criteria

| Area | Result |
| ---- | ------ |
| Dedicated Practice prompts; inherited Interactive duties withdrawn | **Satisfied.** M1. |
| Study-flow validation; no Practice sequence model call; no premature stamp | **Satisfied.** M2. |
| Dedicated Practice renderer | **Satisfied.** M3. |
| One Practice architecture selected by product family | **Satisfied.** M4 / `S109-D03`. |
| Educational acceptance of journey-integrated Practice and scaled questionnaire designs | **Satisfied.** M5 / `S109-D04`. |
| Standalone Practice live educational acceptance | **Deferred** (`S109-AD-015`). Architecture remains usable; formal acceptance postponed. |
| D-015 and other families undisturbed | **Satisfied.** |

---

## Test results — 2026-12-10

Established Sprint 109 closure regression pack:

`tests/s109-m1-practice-prompts.test.js`  
`tests/s109-m2-practice-study-flow.test.js`  
`tests/s109-m3-practice-contract-109-render.test.js`  
`tests/s109-m4-practice-publication.test.js`  
`tests/s109-m4-final-checks.test.js`  
`tests/s109-m5-ep-duration-ownership.test.js`  
`tests/s109-m5-practice-commit-submit-button.test.js`  
`tests/s109-m5-practice-dla-gam-schema-alignment.test.js`  
`tests/s109-m5-practice-editorial-opening.test.js`  
`tests/s109-m5-practice-editorial-refinements.test.js`  
`tests/s109-m5-practice-episode-grammar-overlay.test.js`  
`tests/s109-m5-practice-gam-material-activity-id.test.js`  
`tests/s109-m5-workspace-instruction-paragraphs.test.js`  
`tests/s104-c6-practice-publication-qa.test.js`  
`tests/s87-t005-expository-presentation.test.js`  
`tests/s101-practice-product-identity-and-intake.test.js`  
`tests/s101e-practice-selection-controls.test.js`  
`tests/s101e-practice-selection-adoption.test.js`  
`tests/s101e-c3-selection-payload-repair.test.js`  
`tests/s101e-practice-dp-visual-affordances.test.js`  
`tests/scatterplot-reference-lines.test.js`  
`tests/s105-practice-scatterplot-publication.test.js`  
`tests/s98-learner-facing-prose-typography.test.js`  
`tests/s104-m2-practice-episode-plan.test.js`  
`tests/s104-m3-downstream-practice-reconciliation.test.js`

**144 passed. 0 failed. No identified Sprint 109 regressions.**

One closure-suite assertion in `s105-practice-scatterplot-publication` was retargeted to match the live Practice sibling wording (`raw <svg>` / `GAM-SVG-01`); the forbid-raw-SVG contract itself was already present.

### Known baseline failures (not Sprint 109 regressions)

Recorded earlier and left standing:

1. `s93` four `[object Object]` rationale-guard assertions.
2. `s107` two table-cell assertions that expect bare `<td>` without `util-table-numeric`.
3. `tests/s105-lj-commission-workload-estimation.test.js` “Integrated performances…” advisory-warning assertion.
4. Earlier notes under [PB-S-008](../../../backlog/PRODUCT-BACKLOG.md#pb-s-008--full-suite-pre-existing-failures-technical-debt) (`s91`, `s97`, Sprint 107 closure-pack failures).

---

## Deferred and outside

| Item | State |
| ---- | ----- |
| [PB-FA-059](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-059--practice-architectural-simplification-and-editorial-coherence) | **Delivered** (`S109-D04`). |
| Standalone Practice educational acceptance | **Deferred** — `S109-AD-015`. Not a release blocker. |
| [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity) | **Open.** Interactive-only. Practice execution does not close it. |
| [PB-FA-025](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-025--duration-fidelity-learner-workload-budgeting) | **Open.** Sprint 109 QA note retained. |
| [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence) | **Open.** Sprint 109 QA note retained. |
| [PB-FA-030](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-030--practice-interaction-surfaces) | **Open, unallocated.** |
| [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) | **Reserved for the vibe coding day.** |
| [PB-FA-055](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-055--diagnostic-feedback-quality) | **Open.** Capability preserved inside Practice choreography; item not delivered. |
| `S109-AD-014` | No-materials single-response rule retained for later consideration. |
| Cross-resource reconsideration / constructed assessment | Future planning and commissioning; not confirmed as an architectural defect. |
| [PB-FA-027](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-027--learning-design-extraction-analysis-and-refinement) | **Open.** January strategic work. |
| Post-Christmas **Becoming a Political Economist** production | Outside Sprint 109. |

---

## PB-FA-059

The backlog objective is met: Practice generation, validation, and publication withdraw Interactive-inherited whole-resource duties that Learning Journeys already discharge; local pedagogical choreography and editorial coherence are preserved; journey-integrated educational acceptance passed. No further sprint work is authorised.
