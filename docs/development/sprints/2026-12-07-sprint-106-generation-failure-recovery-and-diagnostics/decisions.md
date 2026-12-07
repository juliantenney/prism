# Sprint 106 — Decisions

## S106-D01 — Open Sprint 106 — Generation Failure Recovery and Diagnostics (plan pending review)

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Baseline:** `97461b1`

**Decision:**

1. Lift the Connect More development freeze for programme planning purposes and open **Sprint 106 — Generation Failure Recovery and Diagnostics** as the active sprint.
2. Create backlog item **[PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics)** as the primary sprint vehicle (assisted recovery primary; diagnostic retention supporting).
3. Create backlog item **[PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance)** to record the non-LJ accepted-capture persistence inconsistency as a **separate architectural assurance** item — **not** implemented in Sprint 106 unless a later decision explicitly pulls it in.
4. Treat the pre-sprint investigation as **accepted** and file it as [INITIAL-INVESTIGATION.md](INITIAL-INVESTIGATION.md).
5. Present [SPRINT-106-PLAN.md](SPRINT-106-PLAN.md) for review. **Do not implement** recovery, diagnostics storage, or related UI until **S106-D02** records plan approval (with any agreed amendments).
6. Keep [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) reserved for next week’s live development demonstration. Do not begin [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) / Journal slices under this sprint.

---

## S106-D02 — Approve Sprint 106 plan (with amendments)

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** Review of [SPRINT-106-PLAN.md](SPRINT-106-PLAN.md)  
**Baseline at approval:** `97461b1`

**Decision:**

1. **Approve** the Sprint 106 plan and milestone sequence (`106A` → `M1`–`M5`), subject to the amendments below. Authorise implementation from **Milestone M1**.
2. Complete **106A** (contract freeze) via this decision and the updated plan/charter/map documents.
3. Proceed to **M1 only** after this decision: shared recovery prompt assembly and inability-report recognition. **Stop at the M1 gate** for review before M2.
4. [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) and [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) remain out of scope.

### Plan risk resolutions

| ID | Resolution |
| -- | ---------- |
| **R1** | Approve the structured inability-report contract. Recognise **both** a standalone JSON object **and** a single Markdown-fenced JSON object, using existing extraction conventions where appropriate. Require valid contract fields and types. Do **not** recognise arbitrary free-text apologies as structured inability reports. |
| **R2** | Approve prompt snapshot on Copy and reconstruction fallback. **Disclose** reconstruction. **Guard against stale** prompt snapshots where upstream requirements have changed. |
| **R3** | Confirm deferral to [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance). Do **not** refactor existing non-LJ accepted-capture persistence in this sprint. |
| **R4** | Approve exact-paste deduplication (document any EOL normalisation if later required; prefer exact). |
| **R5** | Approve a single bounded diagnostic ring resource per step. |
| **R6** | Approve omission of the rejected response body from the default recovery prompt (retain in diagnostic download only). |
| **R7** | Approve inline recovery panel beneath step output status (shared CSS; no modal). |
| **R8** | Approve validator version passthrough when available; else `null`. |
| **R9** | Approve careful dedupe / ignore silent hydration for new ring entries unless paste changed. |
| **R10** | Confirm excluded work remains excluded (Situated v2, PB-FA-047, validation rule changes, wholesale persistence refactor, history/telemetry/API automation). |

### Additional binding requirements

1. **Integration ordering:** Recognise valid inability reports **before** ordinary validation and authoritative persistence. They must **never** enter accepted `final`/`raw` slots, including in non-LJ families.
2. **Inability UX attribution:** Present inability reports in accessible plain language. Attribute the explanation to the **AI**, not as PRISM independently establishing that requirements are impossible.
3. **Consecutive unsuccessful guidance:** After **three consecutive** unsuccessful submissions, adjust user-facing guidance to recommend reviewing requirements or seeking technical support. **No hard retry limit.** Keep consecutive-failure count **distinct** from diagnostic ring length; **reset** the count after successful acceptance.
4. **Diagnostic export prompt:** Exports must include the **original assembled prompt associated with each retained failure**, where available, alongside submitted response and findings. Do **not** substitute a later prompt snapshot. Avoid unnecessary duplication in storage.
5. **Download disclosure:** Inform users that downloaded support information may contain their educational content, prompts and AI responses. **No automatic transmission** of diagnostic information.
6. **Accurate work-status claims:** All statements about preserved work and completion must reflect actual workflow state. Do **not** claim previously saved work is unchanged where persistence or invalidation behaviour does not support that claim.
7. **Shared mechanism breadth:** Use the shared recovery mechanism across **applicable** workflow families. Representative acceptance tests do **not** limit implementation to those families.
8. **Unambiguous dual output path:** Original prompt output-format instructions and the inability-report alternative must be unambiguous and must not create contradictory instructions.

### Milestone authority

| Milestone | Authority after S106-D02 |
| --------- | ------------------------ |
| **106A** | **Complete** (this decision) |
| **M1** | **Authorised** — implement and stop for review |
| **M2–M5** | Blocked pending M1 gate review |

---

## S106-D03 — Accept M1 with a non-empty inability list; authorise M2

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** [S106-D02](#s106-d02--approve-sprint-106-plan-with-amendments)  
**Does not replace:** S106-D01 or S106-D02. Those decisions stay as the approval history.

**Decision:**

1. **Accept M1** (shared recovery prompt assembly and inability-report recognition), including the whole-paste fence rule and the stale-snapshot guard already implemented.
2. **Refine the inability contract:** `unsatisfied_requirements` must contain **at least one** entry. Each entry must have a non-empty `requirement` and a non-empty `reason`. An empty array, a missing array, or an entry with a blank requirement or reason is **not** a valid inability report.
3. Reconcile [SPRINT-106-PLAN.md](SPRINT-106-PLAN.md) so it describes this agreed implementation. Where the earlier plan text disagreed with S106-D02, the plan is updated; the decision records above are unchanged.
4. **Authorise M2 only:** diagnostic retention and export infrastructure. **Stop at the M2 gate** before M3 UI or capture-pipeline integration.
5. [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment), [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration), and [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) remain outside the implementation scope.

### M2 storage rules recorded with this authority

- Keep the last three **distinct** rejected submissions per workflow step, in diagnostic storage only.
- Preserve submitted responses **exactly** (no end-of-line normalisation in this sprint).
- Bind each retained failure to the original assembled prompt and validation context that belonged to that failure, where they were available. Do not fill a missing prompt from a later snapshot.
- Deduplicate repeated sync and autosave of the same submission. Hydration and revalidation must not create a new diagnostic attempt.
- Serialize writes so a concurrent update cannot drop a record or grow the ring past three.
- Export self-contained diagnostic JSON.
- Clear run data and workflow deletion remove diagnostic rings, bound prompts, and prompt snapshots, and a cleanup epoch stops an in-flight write from recreating them.
- Return an explicit persistence outcome. Storage failure does not assemble a recovery prompt, does not change validation, and must not be reported as retained.

---

## S106-D04 — Accept M2 with diagnostic lifecycle refinements; authorise M3

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** [S106-D03](#s106-d03--accept-m1-with-a-non-empty-inability-list-authorise-m2)  
**Does not replace:** S106-D01, S106-D02, or S106-D03. Those decisions stay as the approval history.

**Decision:**

1. **Accept M2** (diagnostic retention and export), subject to the refinements below.
2. **Workflow duplication excludes diagnostic history.** Rings, retained diagnostic prompt bodies, and recovery prompt snapshots belong to the workflow instance, not the workflow design. A duplicate starts its own recovery history. The source workflow is left unchanged.
3. **Ordinary capture-state resets and stage invalidation do not purge diagnostics.** Explicit Clear run data and workflow deletion do.
4. **Fingerprint collisions must not collapse distinct submissions or distinct prompt bodies.** Deduplication and prompt binding use exact content comparison where a shared fingerprint would otherwise hide a difference.
5. **Record the partial workflow-deletion limitation.** Diagnostic cleanup runs before the full resource delete. If that later delete fails, diagnostic history may already be gone while the workflow remains, and deletion is cancelled. Do not add a transactional deletion refactor in this sprint.
6. **Authorise M3 only:** shared recovery UX and progressive Learning Journey integration. **Stop at the M3 gate** before M4.
7. [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment), [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration), and [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) remain outside the implementation scope. The shared recovery design may be adopted by other families later; this milestone’s acceptance scope is progressive Learning Journey only.

---

## S106-D05 — Accept M3 with final editorial adjustments; authorise M4

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** [S106-D04](#s106-d04--accept-m2-with-diagnostic-lifecycle-refinements-authorise-m3)  
**Does not replace:** S106-D01, S106-D02, S106-D03, or S106-D04.

**Decision:**

1. **Accept M3** for progressive Learning Journey, including the final editorial adjustments below.
2. **User-facing copy** when the recovery panel is showing:
   - Ordinary guidance: “PRISM couldn't use this response. Copy the revised prompt into your AI chat, then paste the new response.”
   - Support disclosure, including after a successful recovery: “Support information may contain your content and AI responses.”
   - The exported file keeps the fuller notice that the download may contain educational content, prompts, and AI responses, and that it has not been transmitted automatically.
   - Inability reports use the heading “The AI needs your help”, show the AI’s explanation and unmet requirements, and ask the user to review those before trying again.
3. **Live evidence** (browser): validation failure recognition; revised prompt assembly; friendly panel without the technical validation error; reconstructed prompt provenance in the diagnostic export; readable attributed inability explanations; successful recovery and progression; support download after successful recovery; accepted response, completed status, and support download preserved across reload; persistence across reload; consecutive-failure escalation; bounded retention; deduplication; workflow duplication; Clear run data; workflow isolation.
4. **Automated evidence, not a full live pass:** downstream invalidation and its wording; diagnostic storage failure without loss of assisted recovery; copied-snapshot provenance (`prompt_source` / `prompt_snapshot_present`). Live exports confirmed reconstructed prompts. Copied-snapshot distinction is covered by `s106-m3`.
5. **Authorise M4:** extend the same recovery and diagnostic path across the remaining in-scope storeable workflow families. **Stop at the M4 gate** before M5.
6. Inability reports must never become accepted artefacts, including on non-LJ families. Ordinary invalid non-LJ captures keep their existing persistence. [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) is not in scope. [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) and [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) remain out of scope.

---

## S106-D06 — Accept M4; authorise M5

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** [S106-D05](#s106-d05--accept-m3-with-final-editorial-adjustments-authorise-m4)  
**Does not replace:** S106-D01, S106-D02, S106-D03, S106-D04, or S106-D05.

**Decision:**

1. **Accept M4.** Recovery and diagnostics extend to capture-producing steps outside progressive Learning Journey. A step opens the panel only when Run mode collects a paste. An output name alone is not enough. Define Learning Outcomes, Model Knowledge, and Generate Learning Content do not open recovery.
2. **Live evidence** (browser): progressive Learning Journey; commissioned Practice Design Page (inability reporting, successful replacement, restored progression, diagnostic retention); standalone Expository Journey Plan, including a contract-valid fenced plan with a runner footer. On each, a successful **Copy revised prompt** empties the paste field and leaves the panel, the diagnostic history, and the consecutive failure count in place.
3. **`S106-AD-007` is corrected.** `sanitizePrismRunCapturedOutput` keeps a complete ```json block, including after a runner footer. Validation rules are unchanged. The live strict-JSON proof is Expository Journey Plan.
4. **Retain `S106-AD-008`.** Typing into the paste field in pieces can record those pieces as unsuccessful attempts. A single paste of the finished response is one submission. This does not block M4.
5. Ordinary invalid non-LJ captures keep their existing persistence. [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) stays a separate open assurance item. [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) and [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) remain out of scope.
6. **Authorise M5:** final assurance and Sprint 106 closure preparation. Stop for review of that closure report. Do not close the sprint in this decision. Do not start Sprint 107.

---

## S106-D07 — Accept M5; close Sprint 106

**Date:** 2026-12-07  
**Status:** **Accepted**  
**Depends on:** [S106-D06](#s106-d06--accept-m4-authorise-m5)  
**Does not replace:** S106-D01, S106-D02, S106-D03, S106-D04, S106-D05, or S106-D06.

**Decision:**

1. **Accept M5** and the Sprint 106 closure report. **Close Sprint 106 as `CLOSED — COMPLETE`.** Milestones 106A and M1–M5 are complete.
2. **Mark [PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics) delivered.**
3. **Preserve [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) as open and unallocated.** Ordinary invalid non-LJ captures keep their existing persistence.
4. **Preserve [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) and [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) as outstanding and unallocated.**
5. **Retain the accepted limitations:** `S106-AD-006` (partial deletion), `S106-AD-008` (intermediate typing), and the in-memory consecutive-failure count. Downstream invalidation, diagnostic storage failure, and copied-snapshot provenance remain automated evidence, as recorded in S106-D05.
6. **Record the final regression result:** 147 passed, one pre-existing baseline failure (`Standalone Expository and Interactive workflows remain unchanged` in `tests/s104-m1-duration-transport.test.js`). No identified Sprint 106 regressions. That duration-transport test is not modified.
7. Do not start Sprint 107.
