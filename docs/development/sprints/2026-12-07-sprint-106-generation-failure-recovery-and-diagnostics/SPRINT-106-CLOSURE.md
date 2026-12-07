# Sprint 106 — Closure record

**Sprint:** 106 — Generation Failure Recovery and Diagnostics  
**Opened:** 2026-12-07  
**Closed:** 2026-12-07  
**Status:** **CLOSED — COMPLETE**  
**Final close:** [S106-D07](decisions.md#s106-d07--accept-m5-close-sprint-106)  
**Baseline:** `97461b1`  
**Do not start Sprint 107.**

Sprint 106 is **CLOSED — COMPLETE**. M5 and this report are accepted. Milestones 106A and M1–M5 are complete. [PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics) is delivered.

---

## Implementation summary

Assisted recovery is in Run mode for every step that collects a paste. The panel is inline, with **Copy revised prompt** and **Download support information**. A successful copy of a retained failure empties the paste field and leaves the panel, the diagnostic history, and the consecutive failure count in place. The next paste is the next real submission.

The revised prompt is built from the original copied prompt, or from a reconstructed prompt when that copy is missing. Reconstruction is disclosed. A stale snapshot is discarded when the live prompt has changed. The rejected response body is not copied into the revised prompt. The diagnostic export keeps it.

Inability reports are recognised before ordinary validation and are never written to accepted `final` / `raw` slots. Ordinary invalid captures on non-Learning Journey steps keep their existing persistence.

Diagnostic history keeps the last three distinct failures per step, with the prompt that belonged to each failure. Clear run data and workflow deletion remove that history. Ordinary capture resets and downstream invalidation do not. A duplicated workflow does not copy diagnostic history.

`sanitizePrismRunCapturedOutput` keeps a complete ```json block, including when a runner footer follows it. Validation rules are unchanged.

## Acceptance criteria

| # | Criterion | Result |
| - | --------- | ------ |
| 1 | Progressive Learning Journey Stage 1 validation failure | **Satisfied.** Live, and `s106-m3`. |
| 2 | Copyable recovery prompt with original requirements and the actual findings | **Satisfied.** Live revised prompts; `s106-m1`. |
| 3 | Successful recovery with a replacement response | **Satisfied.** Live on progressive Learning Journey, commissioned Practice Design Page, and Expository Journey Plan. |
| 4 | Explicit inability report | **Satisfied.** Live, and automated. Never stored as an accepted artefact. |
| 5 | Repeated failures without recursive prompt growth | **Satisfied.** `s106-m1` and `s106-m3`. No hard stop. |
| 6 | Diagnostics kept across success and reload | **Satisfied.** Live on progressive Learning Journey, including reload. |
| 7 | Last three failures, with deduplication | **Satisfied.** `s106-m2`. Exact paste. Hydration does not add an attempt. |
| 8 | Export, Clear run data, and workflow deletion | **Satisfied.** Live export and Clear run data. Deletion and the partial-deletion limitation are automated (`S106-AD-006`). |
| 9 | Diagnostic storage failure | **Satisfied by automated evidence.** Recovery still assembles. Retention is not claimed. Recorded in S106-D05 as not a full live pass. |
| 10 | Recovery on representative non-LJ families | **Satisfied.** Live: Practice Design Page and Expository Journey Plan. Automated: interactive sequence, assessment pack, situated task, and legacy Learning Journey capture steps. Define Learning Outcomes does not open the panel. |
| 11 | No regression in validation, generation, or assembly | **Satisfied**, with one pre-existing duration-transport assertion recorded below. S105 M1–M3 passed. Learner-facing renderer files and generation-contract libraries are not in the working-tree diff. |
| 12 | No technical understanding required | **Satisfied.** Live panel uses the S106-D05 wording. Technical findings stay in the revised prompt and the export. |

Downstream invalidation wording and copied-snapshot provenance remain automated evidence, as recorded in S106-D05. Live exports confirmed reconstructed prompts.

## Test results — 2026-12-07

The plan’s regression pack was run together: `s106-m1` through `s106-m4`, S105 M1–M3, `s104-lj-progressive-workload-fidelity`, `s104-m1-duration-transport`, workflow duplication, strict JSON, and the step-marker sanitizer cases.

**147 passed. One pre-existing baseline failure. No identified Sprint 106 regressions.**

The failure is `Standalone Expository and Interactive workflows remain unchanged` in `tests/s104-m1-duration-transport.test.js`. It expects three occurrences of `resolveEffectiveWorkflowDurationMinutes(` in `app.js`. The sprint baseline already has six, including the function declaration. Sprint 106 does not add or move those calls, and the test is unchanged. The other duration-transport tests in that file passed, including lossless transport across commissioned families.

S105 M3’s “validation errors” status assertion now checks the blocking-error flag and that the step is not **Step complete**. The recovery panel hides the technical status line. Next stays blocked. That is the accepted M3 presentation, not a change to the duration or stage rules.

## Live acceptance

Recorded in [M3-MANUAL-ACCEPTANCE.md](M3-MANUAL-ACCEPTANCE.md), [M4-MANUAL-ACCEPTANCE.md](M4-MANUAL-ACCEPTANCE.md), S106-D05, and S106-D06.

- Progressive Learning Journey, including paste-field clearing.
- Commissioned Practice Design Page: inability, replacement, progression, diagnostic retention, paste-field clearing.
- Standalone Expository Journey Plan: the same sequence, including a fenced plan with a runner footer.

## Working-tree review

Changed production files are `app.js`, `index.html` (two script tags), `style.css` (recovery panel only), and `lib/prism-workflow-resources.js` (duplicate can skip a slot). New modules are `lib/generation-failure-recovery.js` and `lib/generation-failure-diagnostics.js`.

`app.js` changes are the recovery panel, diagnostic lifecycle, inability blocking, prompt snapshot on the existing Copy action, the sanitizer’s complete-fence check, and test hooks. Accepted-capture collection still reads stage captures. Diagnostic slots use `run_capture_failed:` and `run_capture_prompt:`, which the `run_capture:` delete pattern does not match.

No learner-renderer file, page-assembly contract, or prompt-contract library is modified. PB-FA-032, PB-FA-047, commissioning, unified shell, and duration transport are untouched.

## Known limitations

| ID | Limitation |
| -- | ---------- |
| `S106-AD-006` | Workflow deletion clears diagnostics before the full resource delete. If that later delete fails, the history may already be gone while the workflow remains. No transactional delete in this sprint. |
| `S106-AD-008` | Typing into the paste field in pieces can record intermediate unsuccessful attempts. A single paste counts once. Non-blocking. |
| Session count | The consecutive-failure count is in-memory. It resets on a full reload. The diagnostic ring survives. |

## Deferred

| Item | State |
| ---- | ----- |
| [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) | **Open and unallocated.** Ordinary invalid non-LJ captures may still be written to accepted slots. |
| [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment) | **Outstanding and unallocated.** |
| [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) | **Outstanding and unallocated.** |
| [PB-FA-048](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-048--generation-failure-recovery-and-diagnostics) | **Delivered** (`S106-D07`). |

## PB-FA-048

The backlog objective is met: ordinary users can recover from an unsuccessful generation without reading validator output; the revised prompt is deterministic and rooted in the original prompt; the last three distinct failures are retained, exported, and cleared with run data or workflow deletion; inability reports are not accepted artefacts. No extra model call builds the prompt. Diagnostics are not assembly inputs.
