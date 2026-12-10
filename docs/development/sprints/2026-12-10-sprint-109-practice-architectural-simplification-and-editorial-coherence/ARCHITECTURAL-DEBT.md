# Sprint 109 — Architectural debt

**Sprint:** 109 — Practice Architectural Simplification and Editorial Coherence  
**Updated:** 2026-12-10  
**Status:** **CLOSED — COMPLETE** ([S109-D04](decisions.md#s109-d04--accept-m5-close-sprint-109)). Outstanding items below remain in programme backlog or accepted limitations.

---

## Resolved in M1–M5 (accepted)

| ID | Item | Resolution |
| -- | ---- | ---------- |
| `S109-AD-001` | Practice prompts, validators, and the renderer still require or perform Interactive whole-resource duties the journey already discharges | M1–M4 removed the inherited prompt duties, Practice sequence model call, selected the dedicated renderer, and stripped obsolete synthesis |
| `S109-AD-002` | Construct Learning Sequence is a Practice model call that cannot change order | Practice call removed. A stored Practice workflow that still lists the stage fails clearly and does not call a model. Interactive still calls the model |
| `S109-AD-003` | `learner_study_flow` is authored and not executed as Practice presentation order | Dedicated renderer selected for every Practice page before moment composition. The dependency stays derived |
| `S109-AD-004` | Deterministic cognition filler and opening-word task splits | Practice pages do not enter the moment composer. Interactive still uses the opening-word split |
| `S109-AD-005` | Knowledge summary and closing paragraph render before activities | Practice assembly strips the five obsolete synthesis fields and does not stamp. Closure renders after activities when authored |
| `S109-AD-006` | Design Page catalogue mandate and Practice waiver contradict each other in one prompt | Preamble and closure are legal page regions and synthesis anchors. `knowledge_summary` remains legal for other families. The shared page-output identity check stays deferred |
| `S109-AD-011` | Constituent captures for Heteroscedasticity C1–C7 were not in the repository on 9 December | M5 used stored commissions via PRISM Copilot; journey-integrated educational acceptance passed |
| `S109-AD-013` | Stamping contract `109` before the renderer exists would publish a stripped page on the legacy moment layout | The stamp is not written. Practice is selected by family |

---

## Recorded, not taken by this sprint (preserved in backlog)

| ID | Item | Where it stays |
| -- | ---- | -------------- |
| `S109-AD-007` | Interactive does not execute study flow as its presentation order | [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity). Practice-only execution must not be described as closing D-015 |
| `S109-AD-008` | Journey and component editorial images have no single learner-facing rule | [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) |
| `S109-AD-009` | Derived quantitative claims in the Heteroscedasticity corpus are not verified before publication | [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence) |
| `S109-AD-010` | Further Practice interaction types | [PB-FA-030](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-030--practice-interaction-surfaces) |
| `S109-AD-012` | Diagnostic feedback quality as a cross-product programme | [PB-FA-055](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-055--diagnostic-feedback-quality). This sprint preserves the capability inside Practice choreography and does not deliver that item |
| `S109-AD-014` | An activity with no commissioned materials has exactly one response step | Agreed in HIGH-LEVEL-DESIGN §4.2. Reflection, evaluation, and recall of earlier work fit that step's `action`. A second step, including revision after an unmaterialised attempt, is not expressible unless a material is commissioned. M2 did not relax the rule and did not add an interaction. Later consideration is open |
| `S109-AD-015` | Standalone Practice educational acceptance | Deliberately deferred by the product owner at Sprint 109 close. Architecture remains usable for standalone publication. Formal educational acceptance is postponed and is not a release blocker. Recorded under [S109-D04](decisions.md#s109-d04--accept-m5-close-sprint-109) |
| Workload / timing feasibility (QA note) | Remains open | [PB-FA-025](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-025--duration-fidelity-learner-workload-budgeting) |
| Cross-resource reconsideration / constructed assessment | Future planning and commissioning | Not confirmed as an architectural defect; not a new backlog item |

---

## Explicitly excluded

- Redesign of Expository, Situated Task, Assessment Pack, legacy Interactive, or Learning Journey stage prompts
- A general-purpose sequencing framework
- New interaction types, graphics infrastructure, or computational evidence verification
- A second Practice presentation kept beside the dedicated renderer. M4 renders every Practice page with that renderer. Previously generated Practice pages are development artefacts and are regenerated or reassembled. Interactive and the other families are not rerendered under the Practice contract
- `lib/ld-practice-presentation-contracts.js` — retired in the M4 final checks. Live Practice prompts are `lib/practice-sibling-prompts.js`
- Workload estimation ([PB-FA-025](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-025--duration-fidelity-learner-workload-budgeting))
