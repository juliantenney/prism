# Sprint 106 — Charter

**Sprint:** 106 — Generation Failure Recovery and Diagnostics  
**Status:** **CLOSED — COMPLETE** (`S106-D07`, 2026-12-07)  
**Opened:** 2026-12-07  
**Baseline:** `97461b1`  
**Primary backlog item:** [PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics)

---

## 1. Trigger and problem statement

During Connect More, Learning Journey Stage 1 generation once failed blocking validation. The failed response was not retained; a subsequent generation succeeded. There was no evidence of the cause, and the operator had no assisted path to recover without understanding validators, JSON schemas, or PRISM internals.

Pre-sprint investigation confirmed:

- Progressive Learning Journey invalid captures are intentionally never durable-accepted (“zero persistence of invalid captures”).
- Validation detail is ephemeral session state and is not part of run-state snapshots.
- Successful resubmission overwrites in-memory paste and accepted slots; prior failures are lost.
- Workflow export does not include run captures or validation evidence.
- Ordinary users see only a technical status line; the unused “not auto-saved” toast path is never invoked.
- No backlog item previously covered assisted recovery or failed-submission retention.

## 2. Objective

Enable ordinary PRISM users to recover from unsuccessful AI generation responses **without** needing to understand validation errors, JSON schemas, or PRISM’s internal architecture.

**Primary deliverable:** assisted recovery (plain-language explanation, adapted copyable retry prompt, clear work status).  
**Supporting infrastructure:** bounded durable diagnostic retention and export for technical support and retrospective investigation.

## 3. Hard invariants

- Existing validation rules, completion semantics, and downstream invalidation behaviour are preserved.
- Rejected diagnostic captures must **never** become authoritative inputs to downstream generation or assembly.
- Diagnostic storage is separate from authoritative `final` / `raw` capture slots.
- No additional LLM call to construct the adapted recovery prompt (deterministic assembly only).
- Each retry prompt is derived from the **original** generation prompt, not from a previous retry prompt (no recursive accumulation).
- Shared infrastructure across workflow families; no product-specific recovery/diagnostic stacks.
- Design recovery so later automated API generation could consume the same contracts — **without implementing automation now**.
- Do not start [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) or [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration).

## 4. Explicit non-goals

- Changes to existing validation rules.
- Wholesale refactoring of accepted-capture persistence (record non-LJ inconsistency as [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) only).
- General generation history, API automation, telemetry, or cost tracking.
- Situated Task v2 migration.
- Learning Journey editorial image orchestration (reserved for next week’s live demonstration).

## 5. Acceptance criteria (sprint exit)

The sprint must demonstrate:

1. Progressive Learning Journey Stage 1 validation failure.
2. A correctly adapted, copyable recovery prompt containing the original requirements and actual validation findings.
3. Successful recovery using a replacement AI response.
4. Recognition and appropriate handling of an explicit AI inability report.
5. Repeated unsuccessful attempts without recursive prompt growth.
6. Diagnostic retention across successful recovery and application reload.
7. Bounded retention (last three rejected submissions per step) and deduplication.
8. Diagnostic export and cleanup (Clear run data / workflow deletion).
9. Graceful handling of diagnostic storage failures.
10. Consistent recovery behaviour across representative non-LJ workflow families.
11. No regression in existing validation, generation, or assembly behaviour.
12. A user experience that requires no technical understanding of PRISM’s validation architecture.

## 6. Exit gate

Sprint 106 may close only after implementation milestones are complete and verified, and live/manual acceptance of the criteria above is recorded. Plan approval is recorded as `S106-D02`. **Stop at each milestone gate** (M1 before M2, etc.).

The exit gate is met by [S106-D07](decisions.md#s106-d07--accept-m5-close-sprint-106). The sprint is **CLOSED — COMPLETE**.
