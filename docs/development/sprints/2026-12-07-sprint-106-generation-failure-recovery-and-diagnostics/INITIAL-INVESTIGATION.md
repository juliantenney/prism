# Sprint 106 — Initial investigation (accepted)

**Date:** 2026-12-07  
**Status:** **Accepted** — investigation-only; informed Sprint 106 opening  
**Baseline inspected:** `97461b1` / then-current `master` capture pipeline in `app.js` and `lib/prism-workflow-resources.js`

---

## Questions answered

### What happens to a submitted generation response when validation fails?

`syncWorkflowRunCapturedOutputToState` keeps the paste in in-memory `workflowRunCapturedOutputs` / `…Raw`, writes a message into an ephemeral validation map, and clears step completion. Progressive Learning Journey (and LJ Design Page) additionally clear in-memory capture refs / `stageCaptures` and invalidate downstream stages. Authoritative durable persist is blocked for those LJ paths (`ljDesignPageBlocked`).

### Are the original response and detailed validation results retained?

Not durably for progressive LJ failures. Validation maps are session-only and omitted from `buildWorkflowRunStateSnapshotForCurrentSelection()`. Structured validator codes are largely collapsed to a single status string. Workflow Export is definition/prompts only.

### Do subsequent successful submissions overwrite evidence of previous failures?

Yes. Success clears the validation entry, replaces in-memory paste, and writes accepted `final`/`raw` slots in place. Prior failed paste is lost unless the operator manually preserved it.

### Is behaviour consistent across workflow families and stages?

No. Progressive LJ / LJ Design Page intentionally never durable-accept invalids. Many non-LJ paths can still durable-write non-empty invalid captures to accepted slots (`!hasBlockingValidationError || hasNonEmptyAcceptedCaptureNow`). Episode Plan / suitability maps are not fully aligned with the same persist gate set as page/LJ/strict JSON.

### What diagnostic information is available to the user?

A technical step status line (“This result has validation errors: …”). An error autosave toast helper exists but is never invoked. No assisted recovery, no failed-attempt download.

### Could existing capture/export support retrospective investigation?

Only if the failed paste remained on screen (or was the durable current payload on a non-LJ path) and was manually copied. After overwrite/reload, accepted storage and export cannot reconstruct the Connect More Stage 1 failure.

### Existing backlog coverage?

None for assisted recovery or failed-submission retention prior to PB-FA-048. Historical sprint notes (e.g. S77-T-026) documented manual dump protocols only.

---

## Implication for Sprint 106

Assisted recovery must be the product surface. Diagnostic retention must be a **separate side channel** that survives success and reload without weakening fail-closed acceptance — especially progressive LJ’s zero persistence of invalid captures as authoritative inputs.
