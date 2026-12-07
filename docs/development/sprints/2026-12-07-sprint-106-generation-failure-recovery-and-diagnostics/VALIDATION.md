# Sprint 106 — Validation

**Status:** **CLOSED — COMPLETE** (`S106-D07`). M1–M5 accepted. Final regression: 147 passed, one pre-existing baseline failure, no identified Sprint 106 regressions.

---

## Acceptance gates (from charter)

| # | Criterion | Evidence |
| - | --------- | -------- |
| 1 | Progressive LJ Stage 1 validation failure demonstrable | **M3 automated:** invalid Stage 1 keeps a blocking error, shows recovery, and stores one diagnostic. Live checklist item 1 |
| 2 | Adapted copyable recovery prompt includes original requirements + actual findings | **M1 unit:** `assembleGenerationRecoveryPrompt` embeds original prompt + findings |
| 3 | Successful recovery with replacement AI response | **M3 automated:** a valid Stage 1 replacement clears the recovery panel and the blocking error. Live checklist item 3 |
| 4 | Explicit inability report recognised and handled | **M1 unit:** raw + fenced recognition; empty requirement list rejected; free-text rejected. **M2 unit:** `inability_report` stored only in diagnostic slots. **M3 automated:** recognised before ordinary validation; not accepted; recovery still offered |
| 5 | Repeated unsuccessful attempts without recursive prompt growth | **M1 unit:** rebase of recovery→recovery rejected; dual attempts root in same original |
| 6 | Diagnostics retained across success + reload | **M2 unit:** ring kept until explicit clear. **M3 automated:** success keeps the ring; a later hydration does not add an attempt. Live reload is checklist item 7 |
| 7 | Bounded retention (3) + deduplication | **M2 unit:** max 3, exact paste, sync dedupe, hydration ignored, concurrent queue, fingerprint collision does not merge distinct text |
| 8 | Diagnostic export + Clear run / delete cleanup | **M2 unit:** self-contained export; clear leaves accepted `final` in place; workflow resource delete removes diagnostics. **M3 automated:** explicit Clear run data removes diagnostics; capture reset and stage invalidation do not; duplication excludes diagnostic slots |
| 9 | Diagnostic storage failure handled without false retention claims | **M2 unit** and **M3 automated:** `mayClaimRetention` stays false and the revised prompt is still available |
| 10 | Consistent recovery on applicable families | **Satisfied** (`S106-D06`). Recovery is limited to capture-producing steps. Live: commissioned Practice Design Page and Expository Journey Plan, including a fenced plan with a runner footer (`S106-AD-007`). Interactive Define Learning Outcomes does not open the panel. Automated: interactive sequence, assessment pack, situated task, and legacy Learning Journey capture steps open the same panel. Inability reports are not stored as accepted captures. Ordinary invalid practice captures still persist. Validation requirements are unchanged |
| 11 | No regression in validation / generation / assembly | **Satisfied** at M5 review. S105 M1/M2/M3 **20/20** and workflow duplication **8/8**. One pre-existing duration-transport count assertion fails on the sprint baseline; Sprint 106 does not add those calls. See [SPRINT-106-CLOSURE.md](SPRINT-106-CLOSURE.md) |
| 12 | UX requires no technical understanding of validators | **Satisfied.** Live panel uses the S106-D05 wording. The technical status line is hidden while the panel is showing. Findings stay in the revised prompt and the export |

## Automated suites

| Suite | Focus | Result |
| ----- | ----- | ------ |
| `tests/s106-m1-generation-failure-recovery.test.js` | Prompt assembly, inability classification including a non-empty requirement list, stale-snapshot assembly | **15 / 15 pass** (2026-12-07, M2 gate re-check) |
| `tests/s106-m2-generation-failure-diagnostics.test.js` | Ring bound, exact paste, prompt binding, collision guard, duplication exclusion, dedupe, hydration, concurrency, cleanup epoch, export, storage failure | **15 / 15 pass** (2026-12-07) |
| `tests/s106-m3-progressive-lj-recovery.test.js` | Progressive LJ failure, snapshot, stale prompt, repeated failures, success, inability, downstream status, hydration, Clear run data, storage failure, paste-field clear | **10 / 10 pass** (2026-12-07) |
| `tests/s106-m4-cross-family-recovery.test.js` | Capture-producing families, Practice Design Page, Expository Journey Plan fence plus footer, Define Learning Outcomes excluded, paste-field clear | **11 / 11 pass** (2026-12-07) |
| `tests/s105-m1-lj-assembly.test.js` | Progressive LJ assembly regression smoke | **8 / 8 pass** |
| `tests/s105-m2-prompts-and-continuity.test.js` | Progressive LJ prompt/continuity regression | **5 / 5 pass** |
| `tests/s105-m3-lifecycle-and-orchestration.test.js` | Progressive LJ lifecycle / orchestration regression (file also contains one M4 live-acceptance case) | **7 / 7 pass** |

M5 combined run on 2026-12-07 (the suites above, plus `s104-lj-progressive-workload-fidelity`, `s104-m1-duration-transport`, `workflow-duplicate-full-copy`, `workflow-artefact-json-strict`, and `workflow-prism-step-marker`): **147 passed, one pre-existing baseline failure, no identified Sprint 106 regressions.** The failure is `Standalone Expository and Interactive workflows remain unchanged`. It counts `resolveEffectiveWorkflowDurationMinutes(` and expects 3. Baseline `app.js` already has 6, including the function declaration. Sprint 106 does not add or move those calls, and the test is unchanged. The other tests in that file passed.

## Manual / live

[M3-MANUAL-ACCEPTANCE.md](M3-MANUAL-ACCEPTANCE.md) records the progressive Learning Journey live pass. [S106-D05](decisions.md#s106-d05--accept-m3-with-final-editorial-adjustments-authorise-m4) accepts M3 and separates that live evidence from the automated checks for downstream invalidation, diagnostic storage failure, and copied-snapshot provenance.

[M4-MANUAL-ACCEPTANCE.md](M4-MANUAL-ACCEPTANCE.md) records the later live pass for progressive Learning Journey, commissioned Practice Design Page, and standalone Expository Journey Plan, including paste-field clearing. [S106-D06](decisions.md#s106-d06--accept-m4-authorise-m5) accepts M4. [S106-D07](decisions.md#s106-d07--accept-m5-close-sprint-106) accepts M5 and closes the sprint.
