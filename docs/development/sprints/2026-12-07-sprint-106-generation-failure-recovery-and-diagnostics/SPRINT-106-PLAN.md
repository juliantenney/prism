# Sprint 106 — Plan

**Status:** **AGREED** — [S106-D02](decisions.md#s106-d02--approve-sprint-106-plan-with-amendments) approved the plan with amendments; [S106-D03](decisions.md#s106-d03--accept-m1-with-a-non-empty-inability-list-authorise-m2) accepted M1 and authorised M2; [S106-D04](decisions.md#s106-d04--accept-m2-with-diagnostic-lifecycle-refinements-authorise-m3) accepted M2 and authorised M3. S106-D01, S106-D02, and S106-D03 are unchanged history.  
**Sprint:** 106 — Generation Failure Recovery and Diagnostics  
**Backlog:** [PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics)  
**Date:** 2026-12-07

This file describes the agreed implementation. It began as the review proposal; the sections below now match the accepted decisions rather than the earlier open recommendations.

---

## 1. Shared recovery prompt assembly architecture

### 1.1 Principle

Assisted recovery is a **deterministic prompt rewriter**, not a second model call and not a product-specific template farm.

```text
originalAssembledPrompt  +  validationFindingsEnvelope
        │
        ▼
 assembleGenerationRecoveryPrompt(...)   // pure, shared module
        │
        ▼
 recoveryPromptText  (always rooted in originalAssembledPrompt)
```

### 1.2 Module boundary

| Piece | Home | Responsibility |
| ----- | ---- | -------------- |
| Recovery prompt assembly | `lib/generation-failure-recovery.js` | Build the recovery prompt; recognise inability reports; pure guidance, status, and disclosure helpers. No storage and no LLM call. |
| Diagnostic retention | `lib/generation-failure-diagnostics.js` | Ring of the last 3 distinct failures, exact paste, bound prompts, export, cleanup, persistence outcomes. Calls the resource store. Does **not** call recovery assembly. |
| UI orchestration | `app.js` Run-mode step panel (M3+) | Recovery panel, copy, download, status copy, capture-pipeline pre-check. Not part of M2. |
| Original prompt capture | Snapshot API in the diagnostics module; Copy path wires it in M3 | Save the current assembled prompt per step. Failures bind the prompt they were given and do not follow a later snapshot. |

Validators and family-specific capture parsers remain authoritative. Recovery consumes their findings. Diagnostic storage does not change validation results. A storage failure does not block recovery-prompt assembly.

### 1.3 Prompt composition (deterministic)

Each recovery prompt is assembled as ordered sections:

1. **Recovery framing** — the previous response could not be used. Choose exactly one path.
2. **Validation findings** — human-readable findings and structured codes from the rejected submission, as problems to fix. The rejected response body is **omitted** here (it stays in the diagnostic export only).
3. **Path B contract** — the inability-report shape, used only when the model cannot satisfy the requirements.
4. **Exclusive paths** — Path A is a complete replacement in the original output format. Path B is the inability report only. The two must not be combined, and Path B must not cancel the original format instructions that apply to Path A.
5. **Original generation prompt** — the verbatim prompt selected for this attempt.
6. **Closing restatement** — one path only.

**Rooting rule:** The base is the original assembled generation prompt, never a previous recovery prompt. Retry N and retry N+1 differ in the findings block, not by stacking recovery preambles.

### 1.4 Original prompt snapshot

At the moment the user copies the step generation prompt (existing Copy path / equivalent assemble path), store:

- `prompt_text` (full assembled body)
- `prompt_fingerprint` (stable hash)
- `assembled_at`
- `step_id` / workflow ids

Recovery uses that snapshot when it is still current. If no snapshot exists, re-resolve the current step prompt and disclose that the prompt was reconstructed. If upstream requirements have changed and a rebuilt prompt is available, **discard the stale snapshot**, use the rebuilt prompt, and disclose that rebuild. A fingerprint difference alone does not discard the snapshot; the caller signals `upstreamChanged`. M3 wires Copy for progressive Learning Journey. Copying a revised prompt does not replace that snapshot. M2 stores whatever prompt text it is given with the failure, and can also store the current snapshot for a later failure to bind.

### 1.5 Future API automation (design only)

The same pure function signature should accept `{ originalPrompt, findings, attemptMeta }` and return `{ recoveryPromptText, inabilityContractVersion }`. A later API driver could call it without UI. **Not implemented in this sprint.**

---

## 2. User-facing interaction and wording

### 2.1 When to show

Show the **Generation recovery** panel when a storeable step has a **current blocking validation failure** and non-empty submitted text.

After a successful accept of that step: remove the recovery panel and restore the normal success presentation. Diagnostic history remains available via a quiet secondary control (e.g. “Download recent generation diagnostics”) without persistent warnings.

### 2.2 Primary panel (ordinary user)

Agreed copy (accessible, non-technical; rendered in M3):

> **PRISM could not use this response**  
> The AI’s reply did not meet the requirements for this step, so it has not been saved as finished work.  
>  
> **What to do next**  
> 1. Copy the revised prompt below.  
> 2. Paste it into the same AI conversation.  
> 3. Paste the AI’s new full reply back into this step in PRISM.  
>  
> [ **Copy revised prompt** ]  
>  
> If the AI says it cannot meet the requirements, paste that reply here anyway — PRISM will recognise it and will not treat it as a normal failed answer.

Secondary, visually quieter:

> [ Download details for technical support ]

Retention confirmation (only after durable write succeeds):

> A copy of this unsuccessful attempt has been kept for support (up to three per step).

If diagnostic persistence fails:

> PRISM could not keep a support copy of this attempt. You can still use the revised prompt. If you need support help, copy the AI reply from your chat before trying again.

### 2.3 Status of existing work (accurate)

| Situation | User-facing status |
| --------- | ------------------ |
| This step never accepted | “This step is not complete yet.” |
| A previous accept is still the durable result, and the caller can say so | “This attempt was not accepted. A previously accepted result for this step is still on file until a valid replacement is accepted.” |
| Durable state does not support an “unchanged” claim (including the non-LJ case tracked by PB-FA-049) | “This attempt was not accepted. Check this step’s saved status before continuing.” Do **not** say previously saved work is unchanged. |
| Downstream invalidated because this upstream failed (LJ) | Keep existing invalidation messaging. The recovery panel says later dependent steps stay blocked until this step is accepted. |
| Explicit inability report recognised | “The AI reported that it cannot meet the requirements.” Attribute the explanation to the AI. Do not say PRISM has established that the requirements are impossible. |

### 2.4 After successful recovery

- Normal step-complete / autosave success presentation.
- No lingering error styling.
- Optional quiet link: “Download recent generation diagnostics” if any retained records exist for the step/workflow.

### 2.5 Consistency

One shared panel for applicable workflow families. Representative acceptance scenarios (progressive LJ Stage 1, a later LJ stage, one page-structure family, one strict-JSON family) demonstrate the shared path. They do **not** limit the implementation to those families. Placement is inline beneath the step output status, with shared CSS and no modal (M3).

After **three consecutive** unsuccessful submissions, guidance recommends reviewing the requirements or seeking technical support. There is **no hard retry limit**. The consecutive-failure count is separate from the diagnostic ring length and resets after a successful accept.

Download copy must say that support information may contain educational content, prompts, and AI responses, and that PRISM does not transmit it automatically.

---

## 3. Explicit inability-report contract

### 3.1 Problem

If the model cannot comply, an ordinary free-text apology or partial JSON becomes another blocking validation failure and drives another recovery cycle. That is confusing and can loop.

### 3.2 Agreed contract (`S106-D02` R1, refined by `S106-D03`)

A submitted response is an **inability report** only when the whole paste is either standalone JSON or exactly one ```json block (the same whole-paste shape as `extractSingleFencedJsonBody`), and the object is:

```json
{
  "artifact_type": "prism_generation_inability_report",
  "schema_version": "1.0.0",
  "cannot_satisfy": true,
  "unsatisfied_requirements": [
    {
      "requirement": "…",
      "reason": "…"
    }
  ],
  "summary": "…"
}
```

Recognition rules:

1. Run **before** ordinary stage, page, and artefact validators, including non-LJ families. Pipeline wiring is M3. M1 supplies the recogniser; M2 only stores a caller-supplied `inability_report` classification.
2. Require exact `artifact_type`, `schema_version` `1.0.0`, and `cannot_satisfy === true`.
3. `unsatisfied_requirements` must be a non-empty array. Each entry needs a non-empty `requirement` and a non-empty `reason`.
4. `summary` must be non-empty.
5. Do **not** treat the report as a stage or page capture, do **not** mark the step complete, and do **not** write accepted `final` / `raw` slots.
6. Present the summary in plain language and attribute it to the AI.
7. Record a diagnostic entry classified `inability_report` when M3 asks M2 to store one. Storage never promotes that entry into an accepted slot.
8. Prose around a fence, a bare ``` fence, more than one ```json block, and free-text apologies are **not** inability reports.

---

## 4. Diagnostic storage contract

### 4.1 Separation from accepted captures

| Kind | Slot key | Role |
| ---- | -------- | ---- |
| Accepted final | `run_capture:{stepId}:final` | Authoritative. Untouched by diagnostics. |
| Accepted raw | `run_capture:{stepId}:raw` | Authoritative. Untouched by diagnostics. |
| Failed-attempt ring | `run_capture_failed:{stepId}:ring` | Newest-first JSON array, max 3 distinct attempts. |
| Bound prompts | `run_capture_failed:{stepId}:prompts` | Fingerprint → prompt text for attempts still in the ring. |
| Current prompt snapshot | `run_capture_prompt:{stepId}:snapshot` | Latest snapshot for a future failure to bind. Not a substitute for an older failure’s prompt. |

Diagnostic slots are workflow text resources. Assemblers and accepted-capture collectors do not read them. Run-state `captureRefs` are not extended with failure refs in M2.

### 4.2 Record shape (self-contained export unit)

```json
{
  "record_version": "1.0.0",
  "attempt_id": "…",
  "submission_identity": "…",
  "recorded_at": "ISO-8601",
  "workflow_id": "…",
  "workflow_family": "learning_journey|practice|…",
  "step_id": "…",
  "stage_id": "learning_requirements|…|null",
  "validator_id": "progressive_lj_stage|page_structure|…",
  "validator_version": "…|null",
  "classification": "validation_failure|inability_report",
  "human_findings": ["…"],
  "structured_diagnostics": { "code": "…", "errors": [], "raw_maps": {} },
  "prompt_fingerprint": "…",
  "prompt_snapshot_present": true,
  "submitted_response": "… exact paste, including line endings …",
  "validation_context": { }
}
```

The ring record stores the prompt **fingerprint**, not a second copy of the prompt body. The bound-prompt resource holds each distinct body once. Export joins them so each attempt includes the prompt that was bound when that attempt was recorded. A later call to save the current snapshot must not change an older attempt’s export. `validator_version` is the caller’s string, or `null`.

### 4.3 Lifecycle guarantees

| Event | Behaviour |
| ----- | --------- |
| User or model submission that failed | Append after a durable write. The result says whether retention succeeded. |
| Same submission synced or autosaved again | No-op. Do not refresh `recorded_at` and do not create another attempt. |
| Hydration or revalidation | Do **not** create a diagnostic attempt. |
| Later successful accept | Ring **retained**. Success does not delete diagnostics. |
| Reload | Ring and bound prompts survive in the resource store. |
| Download | Self-contained JSON for one step or the workflow, including each attempt’s prompt, response, and findings. |
| Clear run data | Bump a cleanup epoch, then delete rings, bound prompts, and snapshots for that workflow. |
| Workflow deletion | Same diagnostic cleanup, then the existing full resource delete. If the later delete fails, diagnostics may already be gone while the workflow remains. Sprint 106 does not add a transactional delete (`S106-D04`). |
| Workflow duplication | Do not copy rings, bound prompt bodies, or snapshots. The source workflow is unchanged. The duplicate starts with no recovery history (`S106-D04`). |
| Stage invalidation or in-memory capture reset | Keep diagnostic history. Only explicit Clear run data and workflow deletion purge it (`S106-D04`). |
| In-flight write vs cleanup | If the epoch changes, the write does not report retention and deletes anything it just stored. |
| Concurrent writes | Per-workflow queue. The ring stays at three and does not lose a write to a stale read. |
| Storage failure | `retained: false`. Recovery assembly is a separate module and still runs. Validation is unchanged. |

### 4.4 What must never happen

- Assemblers, progressive LJ stage collection, commissioning, or prompt upstream binding reading `run_capture_failed:*`.
- Promoting a failed record into `final`/`raw` because it is “the latest text”.

---

## 5. Submission identity and deduplication

### 5.1 Identity

```text
submission_identity = hash(
  workflow_id + step_id +
  normalized_submitted_response_bytes +
  classification +
  stable_findings_fingerprint
)
```

- Submitted response bytes are **exact**. This sprint does not normalise line endings. A later change would have to record any normalisation explicitly.
- `stable_findings_fingerprint`: hash of sorted structured error codes and sorted human findings. The stored record keeps the original finding order.

### 5.2 Dedup behaviour

- If the exact submitted response, classification, and canonical findings match any current ring entry, leave the ring unchanged (no timestamp refresh, no move-to-front). A shared fingerprint is not sufficient when the text differs (`S106-D04`). Prompt bodies that share a fingerprint are stored under separate keys and exported by exact text.
- A distinct submission enqueues at the front and drops the oldest once the ring would exceed 3.
- Hydration and revalidation never enqueue, even when the paste is new to the ring.

### 5.3 Attempt identifier

Separate `attempt_id` (UUID) per **new** ring entry for support correlation; not used for dedup.

---

## 6. Integration points across workflow families

### 6.1 Capture pipeline (M3, not M2)

M3 hooks the shared path inside `syncWorkflowRunCapturedOutputToState` and the equivalent Next / hydration paths. Order:

1. Recognise a **valid** inability report **before** ordinary validation and before authoritative persistence. Invalid inability-shaped JSON falls through to ordinary validation.
2. Never write an inability report or a diagnostic record into accepted `final` / `raw` slots, including non-LJ families. This does not change the existing non-LJ behaviour for ordinary invalid captures (PB-FA-049).
3. Assemble the recovery prompt from the prompt source and the findings.
4. Ask the diagnostics module to persist. Use its persistence outcome for any retention sentence.
5. Hydration and silent revalidation may refresh UI from stored state. They must not call diagnostic record with a submission ingress.

M2 exposes the storage API and the clear-run / delete hooks only. It does not change validation or the capture pipeline.

### 6.2 Representative coverage for acceptance

| Family / stage | Role |
| -------------- | ---- |
| Progressive LJ Stage 1 | Primary acceptance scenario (M3) |
| Progressive LJ later stage | Shared path and invalidation messaging |
| A page-structure family and a strict-JSON family | Acceptance evidence that the shared UX is not LJ-only |
| Other applicable storeable families | Same shared mechanism. The rows above are not an allow-list. |

### 6.3 Explicitly unchanged

- Validator logic and error production.
- Progressive LJ zero durable-accept of invalid captures.
- Downstream invalidation rules.
- Accepted-capture slot semantics (aside from recording PB-FA-049).

### 6.4 Copy prompt integration

Extend the existing Copy generation prompt path so each copy refreshes the per-step prompt snapshot used by recovery assembly.

---

## 7. Implementation milestones and regression testing

Agreed sequence. M1–M5 are accepted. The sprint is **CLOSED — COMPLETE** (`S106-D07`). User-facing sentences in section 2 are superseded by the editorial copy in S106-D05. Recovery applies to capture-producing steps, as recorded in S106-D06.

| Milestone | Scope | Gate |
| --------- | ----- | ---- |
| **106A** | Plan review amendments; freeze contracts in `decisions.md` (`S106-D02`) | Review approval |
| **M1** | Shared inability pre-check + recovery prompt assembly module + unit tests | Focused tests; no UI yet optional stub |
| **M2** | Diagnostic ring storage, dedupe, export JSON, clear-run / delete hooks; retention confirmation only on success | Focused storage/lifecycle tests |
| **M3** | Run-mode recovery UI (copy revised prompt, status copy, secondary download); prompt snapshot on Copy; wire choke point for LJ Stage 1 | LJ Stage 1 automated + manual |
| **M4** | Extend wire-up to representative non-LJ families; inability-report UX; success restores normal presentation; quiet post-success diagnostics access | Cross-family tests + manual |
| **M5** | Regression pack, live acceptance checklist, VALIDATION.md evidence, closure decision | Full acceptance criteria |

### 7.1 Regression testing strategy

- **New focused suites:** recovery prompt rooting (no recursion); inability recognition; ring bound/dedupe; export shape; clear-run/delete cleanup; storage failure does not claim retention.
- **LJ progressive lifecycle:** existing S105/S104 suites must remain green — invalid still not accepted; invalidation unchanged.
- **Capture persist gates:** assert diagnostics never appear in assembler inputs / `collectAcceptedProgressiveLearningJourneyStageCaptures`.
- **Manual:** Connect More–class Stage 1 failure → copy revised prompt → successful replacement; inability report paste; reload after success still exports diagnostics; Clear run removes them.

---

## 8. Resolved decisions

Recorded in [S106-D02](decisions.md#s106-d02--approve-sprint-106-plan-with-amendments) and [S106-D03](decisions.md#s106-d03--accept-m1-with-a-non-empty-inability-list-authorise-m2). The IDs below are closed.

| ID | Agreed resolution |
| -- | ----------------- |
| R1 | Inability report: standalone JSON or one whole-paste ```json block; required fields and types; at least one requirement/reason pair (`S106-D03`); free text is not a report. |
| R2 | Snapshot on Copy; reconstruct and disclose when missing; discard a stale snapshot when upstream requirements changed. |
| R3 | PB-FA-049 stays deferred. Do not refactor non-LJ accepted-capture persistence. |
| R4 | Exact-paste identity. No end-of-line normalisation unless a later decision records it. |
| R5 | One ring resource per step, plus one bound-prompt resource and one current-snapshot resource. |
| R6 | Recovery prompt omits the rejected body. Diagnostic export includes it. |
| R7 | Inline panel under the step output status. Shared CSS. No modal. |
| R8 | Pass validator version through when the caller has one; otherwise `null`. |
| R9 | Deduplicate identical submissions. Hydration and revalidation do not create attempts. |
| R10 | Situated Task v2, PB-FA-047, validation-rule changes, wholesale persistence refactor, and history / telemetry / API automation stay excluded. |

---

## 9. Review outcome

**S106-D02** approved the milestone sequence with the amendments now written into this plan. **S106-D03** accepted M1. **S106-D04** accepted M2. **S106-D05** accepted M3. **S106-D06** accepted M4. **S106-D07** accepted M5 and closed the sprint as **CLOSED — COMPLETE**. Do not start Sprint 107.
