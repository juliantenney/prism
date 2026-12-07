# Sprint 106 — Architectural debt & assurance ledger

**Sprint:** 106 — Generation Failure Recovery and Diagnostics  
**Updated:** 2026-12-07

---

## In scope to resolve in Sprint 106 (after plan approval)

| ID | Item | Target |
| -- | ---- | ------ |
| `S106-AD-001` | No assisted recovery when blocking validation fails; operators must interpret technical status lines | **Accepted in M4** (`S106-D06`). The same panel covers capture-producing steps. Steps that are not pasted back, including Define Learning Outcomes, do not open it |
| `S106-AD-002` | Failed submissions not durably retained; success/reload destroys evidence | **M2 storage accepted.** Progressive LJ confirms retention only after a successful write |
| `S106-AD-003` | Unused “validation errors and was not auto-saved” toast path; weak ordinary-user guidance | **M3 accepted.** While the recovery panel is showing, the technical validation error is not on the step status. It remains in the revised prompt and the diagnostic export |
| `S106-AD-004` | No shared unambiguous inability-report path (risk of validation failure loops) | **M1 library complete. M3 accepted for progressive Learning Journey. M4 recognises inability on other capture-producing steps and does not write those reports into accepted slots** |
| `S106-AD-006` | Workflow deletion clears diagnostics before the full resource delete. If that later delete fails, diagnostics are already gone and the workflow remains | **Recorded (`S106-D04`).** No transactional deletion refactor in this sprint |
| `S106-AD-007` | `sanitizePrismRunCapturedOutput` removed the closing fence of a complete ` ```json ` block | **Corrected.** A complete ```json block is kept, including after a runner footer. The live strict-JSON proof is Expository Journey Plan. Orphan fences, incomplete fences, unfenced JSON, and prose footers are unchanged. Validation rules are unchanged |
| `S106-AD-008` | The paste field syncs on each input. Typing a response in pieces can record those pieces as unsuccessful attempts and advance the consecutive count before the finished response is submitted | **Known, non-blocking. Retained at closure** (`S106-D07`). A single paste of the finished response is one submission. Not fixed |

---

## Separate architectural assurance (not Sprint 106 implementation)

| ID | Item | Tracking |
| -- | ---- | -------- |
| `S106-AD-005` | Non-LJ families may durable-persist non-empty **invalid** captures into accepted `final`/`raw` slots (`shouldPersist` allows `hasBlockingValidationError && hasNonEmptyAcceptedCaptureNow`), unlike progressive LJ’s zero durable-accept of invalids | **[PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance)** — record only; no silent remodel in S106 |

---

## Explicitly excluded

- [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) — reserved for live demonstration
- [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) / [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows) / [PB-FA-046](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-046--situated-task-producer-side-artefact-elicitation-guidance)
- General generation history, API automation, telemetry, cost tracking
- Wholesale accepted-capture persistence refactor
- Changes to validation rule semantics
