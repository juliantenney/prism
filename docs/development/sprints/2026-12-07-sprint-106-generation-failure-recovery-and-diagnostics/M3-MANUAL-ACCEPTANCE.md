# Sprint 106 M3 — Manual acceptance checklist

## Live results — 2026-12-07

Live testing was substantially successful. These checks passed:

- Validation failure recognition
- Revised prompt assembly
- Successful recovery
- Diagnostic export
- Persistence across reload
- Inability-report recognition
- Consecutive-failure escalation
- Bounded retention
- Deduplication
- Workflow duplication
- Clear run data
- Workflow isolation

A later browser pass confirmed the friendly panel without the technical validation error, reconstructed prompt provenance in the export, readable attributed inability explanations, successful recovery and progression, and the support download remaining after recovery and reload.

[S106-D05](decisions.md#s106-d05--accept-m3-with-final-editorial-adjustments-authorise-m4) accepts M3. Downstream invalidation, diagnostic storage failure, and copied-snapshot provenance were assured by automated tests rather than a full live pass. The final wording is the copy in that decision.

## Checklist

**Scope:** progressive Learning Journey only.  
**Decision:** [S106-D04](decisions.md#s106-d04--accept-m2-with-diagnostic-lifecycle-refinements-authorise-m3)  
**Do not start M4 while this checklist is under review.**

Use a progressive Learning Journey in Run mode. Northbridge Economics is the programme exemplar. Stage 1 (Requirements) is enough for most items. Copy the step instructions once before the first failure if you want the revised prompt to use that saved prompt rather than a rebuilt one.

| # | Check | Pass when |
| - | ----- | --------- |
| 1 | Initial Stage 1 validation failure | Paste text that is not a valid Stage 1 capture. The step stays incomplete. An inline panel explains, in plain language, that PRISM cannot use the response. There is no modal. |
| 2 | Copying and inspecting the revised prompt | **Copy revised prompt** is the primary action and uses the usual copied confirmation. The clipboard text tells the model to fix the actual findings, includes the original or rebuilt generation prompt, and does not replace the prompt saved by the normal Copy action. |
| 3 | Successful recovery | Paste a valid Stage 1 response. The panel disappears and the step shows its normal complete state. |
| 4 | Repeated failures | Three different unsuccessful pastes recommend reviewing the requirements or getting support. PRISM still accepts another try. There is no hard stop. A repeated paste of the same text does not count as a new failure. |
| 5 | Explicit inability report | Paste one JSON inability report (`artifact_type` `prism_generation_inability_report`, `cannot_satisfy` true, a summary, and at least one requirement and reason). The panel attributes that report to the AI. The step is not complete and is not stored as an accepted capture. |
| 6 | Diagnostic export after successful recovery | After item 3, **Download details for technical support** still offers the earlier unsuccessful attempts. The file includes the disclosure that it may contain educational content, prompts, and AI responses, and that PRISM does not send it automatically. |
| 7 | Diagnostic retention across browser reload | Reload the workflow. The earlier unsuccessful attempt is still in a new download. Reloading does not create an extra attempt. The “several attempts” guidance may start again after reload; that count is for the current session. |
| 8 | Clear run data | Clear run data removes the diagnostic download for that workflow. Changing an upstream stage, or any internal capture reset that is not Clear run data, leaves the diagnostic history in place. |
| 9 | Workflow duplication | Duplicate the workflow. The copy has no diagnostic history. The source workflow still has its own history. |
| 10 | Accurate status of downstream work | After a later stage has been accepted, make Stage 1 invalid again. The panel says this step is not complete and that later dependent steps stay blocked. It does not say earlier saved work is unchanged. |
| 11 | Diagnostic storage failure | If the support record cannot be stored, the panel says so and **Copy revised prompt** remains available. It does not say the attempt was kept. |

## Live testing notes

1. Open PRISM from the local site and select a progressive Learning Journey.
2. Enter Run mode and open Stage 1.
3. Use **Copy** on the step instructions if you want a saved original prompt. Then paste an invalid response into the step output.
4. Read the panel under the step status. Copy the revised prompt and confirm the clipboard contents before pasting a valid replacement.
5. For the inability check, paste only the inability JSON, with no surrounding prose.
6. Download the support file after a successful replacement, then reload the browser and download again.
7. Exercise Clear run data and Duplicate workflow on a copy you can discard.
