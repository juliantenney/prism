# Sprint 106 — Status

**Sprint:** 106 — Generation Failure Recovery and Diagnostics  
**Updated:** 2026-12-07

## 2026-12-07 — Sprint 106 closed

- [S106-D07](decisions.md#s106-d07--accept-m5-close-sprint-106) accepts M5 and closes the sprint as **CLOSED — COMPLETE**.
- [PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics) is delivered. [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) stays open and unallocated. [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) and [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) stay outstanding.
- Accepted limitations retained: `S106-AD-006`, `S106-AD-008`, and the in-memory consecutive-failure count.
- Final regression: **147 passed, one pre-existing baseline failure, no identified Sprint 106 regressions.**
- Do not start Sprint 107.

| Milestone | State |
| --------- | ----- |
| 106A Plan review | **Complete** (`S106-D02`) |
| M1 Recovery prompt + inability | **Accepted** (`S106-D03`) |
| M2 Diagnostic retention | **Accepted** (`S106-D04`) |
| M3 Recovery UX + progressive LJ | **Accepted** (`S106-D05`) |
| M4 Cross-family wire-up | **Accepted** (`S106-D06`) |
| M5 Assurance and closure | **Accepted** (`S106-D07`) |

---

## 2026-12-07 — M4 accepted; M5 assurance prepared

- [S106-D06](decisions.md#s106-d06--accept-m4-authorise-m5) accepts M4 and authorises M5. S106-D01 through S106-D05 are unchanged.
- Closure report: [SPRINT-106-CLOSURE.md](SPRINT-106-CLOSURE.md). The sprint is **not closed**. Do not start Sprint 107.
- [PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics) is delivered. [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) stays open. `S106-AD-008` stays a non-blocking limitation.
- Final regression pack: **147 pass, 1 fail.** The failure is the pre-existing `resolveEffectiveWorkflowDurationMinutes(` count in `s104-m1-duration-transport`. Sprint 106 does not add those calls.

| Milestone | State |
| --------- | ----- |
| 106A Plan review | **Complete** (`S106-D02`) |
| M1 Recovery prompt + inability | **Accepted** (`S106-D03`) |
| M2 Diagnostic retention | **Accepted** (`S106-D04`) |
| M3 Recovery UX + progressive LJ | **Accepted** (`S106-D05`) |
| M4 Cross-family wire-up | **Accepted** (`S106-D06`) |
| M5 Assurance and closure | **Prepared for review** |

---

## 2026-12-07 — M4 live evidence recorded; gate not closed

- Recovery runs only for steps that collect a run capture. Define Learning Outcomes, Model Knowledge, and Generate Learning Content keep their output names and do not open the panel.
- Regression fixtures use created-workflow shapes: commissioned Practice Design Page with page enrichment v2, Expository Journey Plan as the strict-JSON capture, and page-pipeline steps whose output name is `page`. Interactive Define Learning Outcomes is a negative case.
- Live browser acceptance passed for progressive Learning Journey, commissioned Practice Design Page, and standalone Expository Journey Plan, including **Copy revised prompt** emptying the paste field.
- Typing a response in pieces can record intermediate unsuccessful attempts (`S106-AD-008`). That does not block M4.
- **M4 is not accepted.** Do not start M5.

---

## 2026-12-07 — S106-AD-007 corrected; M4 still at gate

- `sanitizePrismRunCapturedOutput` now keeps a complete ```json block and still removes a following runner footer. Orphan fences, incomplete fences, unfenced JSON, and prose captures are unchanged.
- Interactive Define Learning Outcomes accepts the existing contract-valid fence: the recovery panel closes, the step is complete, Next is available, and the earlier failure stays available from the quiet support download.
- **M4 is not accepted.** Do not start M5.

---

## 2026-12-07 — M4 assurance gap, still at gate

- The fenced Define Learning Outcomes fixture is valid for the strict-JSON contract. Run capture rejects it because `sanitizePrismRunCapturedOutput` strips the closing fence (`S106-AD-007`). That validator was not changed.
- A Practice Design Page partial that the current capture check accepts now covers the full recovery sequence: failure, revised prompt, valid replacement, panel dismissed, step complete, Next unblocked, diagnostic kept, quiet support download.
- The same panel opens for storeable steps in interactive, expository, assessment pack, situated task, and legacy Learning Journey. A non-storing step does not open it.
- **M4 is not accepted.** Do not start M5.

---

## 2026-12-07 — M3 accepted; M4 implemented (gate)

- [S106-D05](decisions.md#s106-d05--accept-m3-with-final-editorial-adjustments-authorise-m4) accepts M3. Live browser evidence and automated-only evidence are distinguished in that decision. S106-D01 through S106-D04 are unchanged.
- **M4 delivered:** the same recovery panel, prompt snapshot, diagnostic record, and quiet support download now run for storeable steps outside progressive Learning Journey. Inability reports are not written to accepted `final` / `raw` slots. Ordinary invalid captures on those families still persist.
- Representative tests: practice Design Page (page structure) and interactive Define Learning Outcomes (strict JSON), plus the existing progressive Learning Journey suite.
- **M4 is not accepted.** Do not start M5.

| Milestone | State |
| --------- | ----- |
| 106A Plan review | **Complete** (`S106-D02`) |
| M1 Recovery prompt + inability | **Accepted** (`S106-D03`) |
| M2 Diagnostic retention | **Accepted** (`S106-D04`) |
| M3 Recovery UX + progressive LJ | **Accepted** (`S106-D05`) |
| M4 Cross-family wire-up | **Live evidence recorded — pending M4 gate** |
| M5 Acceptance & closure | Blocked |

---

## 2026-12-07 — M3 live pass; presentation refinements in review

- Live acceptance passed for validation failure, revised prompt assembly, successful recovery, diagnostic export, reload persistence, inability recognition, consecutive-failure escalation, bounded retention, deduplication, workflow duplication, Clear run data, and workflow isolation.
- Refinements now in the build, still at the M3 gate: terse recovery copy, technical errors kept in the revised prompt and export only, plain-language inability explanations, quiet support download after success and reload, and `prompt_source` / `prompt_snapshot_present` distinguishing a copied prompt from a reconstructed one.
- **M3 is not accepted.** Do not start M4.

---

## 2026-12-07 — M2 accepted; M3 implemented (gate)

- [S106-D04](decisions.md#s106-d04--accept-m2-with-diagnostic-lifecycle-refinements-authorise-m3) accepts M2 and records duplication exclusion, clear-run versus capture-reset, exact collision checks, and the partial deletion limitation. S106-D01, S106-D02, and S106-D03 are unchanged.
- **M3 delivered for progressive Learning Journey:** inline recovery panel, Copy revised prompt, support download with disclosure, snapshot on the existing Copy action, inability recognition before ordinary validation, consecutive-failure guidance, diagnostic retention of failed submissions. No modal. Other workflow families are not wired.
- Manual checklist: [M3-MANUAL-ACCEPTANCE.md](M3-MANUAL-ACCEPTANCE.md).
- Tests: `s106-m1` **15/15**; `s106-m2` **15/15**; `s106-m3` **9/9**; S105 M1/M2/M3 **20/20**; workflow duplication **8/8**.
- PB-FA-032, PB-FA-047, and PB-FA-049 remain out of scope. **Stopped at M3 gate.**

| Milestone | State |
| --------- | ----- |
| 106A Plan review | **Complete** (`S106-D02`) |
| M1 Recovery prompt + inability | **Accepted** (`S106-D03`) |
| M2 Diagnostic retention | **Accepted** (`S106-D04`) |
| M3 Recovery UX + progressive LJ | **Implemented — pending M3 gate review** |
| M4 Cross-family + inability UX | Blocked on M3 gate |
| M5 Acceptance & closure | Blocked |

---

## 2026-12-07 — M1 accepted; M2 implemented (gate)

- [S106-D03](decisions.md#s106-d03--accept-m1-with-a-non-empty-inability-list-authorise-m2) accepts M1 and requires at least one non-empty `requirement` / `reason` pair. [SPRINT-106-PLAN.md](SPRINT-106-PLAN.md) now describes the agreed implementation. S106-D01 and S106-D02 are unchanged.
- **M2 delivered:** `lib/generation-failure-diagnostics.js` + `tests/s106-m2-generation-failure-diagnostics.test.js`. Clear run data and workflow deletion call diagnostic cleanup. No Run-mode UI and no capture-pipeline integration.
- Tests: `s106-m1` **15/15**; `s106-m2` **12/12**; S105 M1/M2/M3 **20/20**.
- PB-FA-032, PB-FA-047, and PB-FA-049 remain out of scope. **Stopped at M2 gate.**

| Milestone | State |
| --------- | ----- |
| 106A Plan review | **Complete** (`S106-D02`) |
| M1 Recovery prompt + inability | **Accepted** (`S106-D03`; non-empty inability list) |
| M2 Diagnostic retention | **Implemented — pending M2 gate review** |
| M3 Recovery UX + LJ Stage 1 | Blocked on M2 gate |
| M4 Cross-family + inability UX | Blocked |
| M5 Acceptance & closure | Blocked |

---

## 2026-12-07 — S106-D02 accepted; 106A complete; M1 implemented (gate)

- Plan approved with amendments ([S106-D02](decisions.md#s106-d02--approve-sprint-106-plan-with-amendments)).
- **106A complete.** Milestone sequence authorised; M2–M5 remain blocked pending M1 review.
- **M1 delivered:** `lib/generation-failure-recovery.js` + `tests/s106-m1-generation-failure-recovery.test.js`; script tag added in `index.html`.
- M1 scope: shared recovery prompt assembly, inability-report recognition (raw + single fenced JSON), prompt-source resolution / stale-snapshot guard helpers, guidance/status/disclosure pure helpers. **No diagnostic storage, no Run-mode UI wire-up, no capture-pipeline integration yet** (M2/M3).
- Tests: `s106-m1` **15/15**; S105 M1/M2/M3 regression **8+5+7 / 20 pass**.
- PB-FA-032 / PB-FA-047 remain out of scope. **Stopped at M1 gate.**

## 2026-12-07 — M1 gate verification (no M2)

- S106-D02 already recorded R1–R10 and the eight additional requirements. Plan narrative still defers conflicts to that decision (see gate notes).
- M1 correction, preserving the existing module: `assembleGenerationRecoveryPrompt` now embeds the prompt selected by `resolveRecoveryPromptSource` (stale snapshot is dropped when upstream requirements changed). Fence recognition matches the existing whole-paste rule: raw JSON, or exactly one ```json block. Path A / Path B wording no longer tells the model to return only an inability report.
- Still no diagnostic storage, Run-mode UI, or capture-pipeline pre-check.
- Focused tests re-run: `s106-m1` **15/15**; S105 M1/M2/M3 **20/20**. **Stopped at M1 gate.**

## 2026-12-07 — Sprint opened; plan pending review (`S106-D01`)

- Connect More complete; development freeze lifted for this sprint opening.
- Investigation of validation/diagnostic architecture accepted → [INITIAL-INVESTIGATION.md](INITIAL-INVESTIGATION.md).
- Backlog: [PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics) (sprint-allocated), [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) (assurance only).
- Sprint pack created under `docs/development/sprints/2026-12-07-sprint-106-generation-failure-recovery-and-diagnostics/`.
- Proposed plan filed: [SPRINT-106-PLAN.md](SPRINT-106-PLAN.md).
- **No implementation** until plan approval (`S106-D02`).
- PB-FA-047 remains reserved for next week’s live demonstration; Situated Task v2 not started.
