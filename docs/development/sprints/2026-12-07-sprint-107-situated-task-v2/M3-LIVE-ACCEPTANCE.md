# Sprint 107 — M3 live acceptance

**Date:** 2026-12-07  
**Status:** **Accepted** ([S107-D04](decisions.md#s107-d04--accept-m3-close-sprint-107))

Two Situated Tasks were re-commissioned inside the existing Northbridge Learning Journey. The accepted journey document was not regenerated.

## Confirmed

- All five progressive stages generated.
- Assembly, authoring, publication, and export succeeded.
- Educational quality was comparable to the previous pipeline.
- Journal producer and consumer contracts held.
- Earlier learner work was accessible at runtime.
- New learner responses persisted.
- A downstream consumer could use the new artefact.

## Speed and size

Generation was subjectively substantially faster. The complete progressive workflow appeared to take less time than the first stage of the legacy workflow.

No formal timings were taken. No word counts of the captures or the assembled page were taken. Those measurements are not a pass/fail criterion. The qualitative observation is the usability note.

## Standalone

Standalone live testing was not run. [S107-AD-001](SPRINT-107-CLOSURE.md#known-limitations) records that waiver. It is not a passed standalone live test.

## Compatibility observed during acceptance

Clearing run data on an existing Situated Task left that workflow on the legacy pipeline. Re-commissioning created an `s107_v1` workflow. That is the intended compatibility rule: stored workflows stay as they are, and a new commission takes the progressive flag.
