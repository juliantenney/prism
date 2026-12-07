# Sprint 106 — Implementation map

**Status:** **CLOSED — COMPLETE** (`S106-D07`)  
**Charter:** [SPRINT-106-CHARTER.md](SPRINT-106-CHARTER.md)  
**Plan:** [SPRINT-106-PLAN.md](SPRINT-106-PLAN.md)  
**Decisions:** [S106-D02](decisions.md#s106-d02--approve-sprint-106-plan-with-amendments)

---

## Separately gated milestone sequence

```text
106A  Plan review & contract freeze (S106-D02)                         COMPLETE
M1    Shared recovery prompt assembly + inability pre-check            ACCEPTED (S106-D03)
M2    Diagnostic ring storage, dedupe, export, clear/delete            ACCEPTED (S106-D04)
M3    Run-mode recovery UX + progressive LJ wire-up + prompt snapshot ACCEPTED (S106-D05)
M4    Cross-family wire-up (capture-producing steps), inability UX    ACCEPTED (S106-D06)
M5    Regression, live/manual acceptance, closure report               ACCEPTED (S106-D07)
```

---

## Milestones

| Milestone | Scope | State |
| --------- | ----- | ----- |
| **106A** | Review amendments; accept `S106-D02`; freeze contracts | **Complete** |
| **M1** | `lib/generation-failure-recovery.js`: assemble recovery prompt from original + findings; recognise inability report (raw + single fenced JSON; at least one requirement/reason); prompt-source / guidance helpers; focused unit tests | **Accepted** (`S106-D03`) |
| **M2** | `lib/generation-failure-diagnostics.js`: last 3 distinct failures per step; exact paste and exact collision checks; bound prompt per failure; export; dedupe; cleanup epoch; Clear run / delete hooks; duplication excludes diagnostic slots | **Accepted** (`S106-D04`) |
| **M3** | Progressive Learning Journey: inline recovery panel; Copy revised prompt; work-status; secondary download + disclosure; prompt snapshot on Copy; inability before ordinary validation and durable accept; consecutive soft guidance; diagnostics on real submissions | **Accepted** (`S106-D05`) |
| **M4** | Same mechanism for capture-producing steps outside progressive Learning Journey. Inability reports are not accepted artefacts. Ordinary invalid non-LJ captures still persist. Representative tests: commissioned Practice Design Page and Expository Journey Plan. Define Learning Outcomes does not open recovery | **Accepted** (`S106-D06`) |
| **M5** | Acceptance criteria, regression evidence, closure report | **Accepted** (`S106-D07`) |

---

## Module boundaries

| Concern | Owner | Must not |
| ------- | ----- | -------- |
| Recovery prompt + inability classification | `lib/generation-failure-recovery.js` | Call an LLM; read accepted captures as “failed history”; family-specific forks |
| Diagnostic ring I/O | `lib/generation-failure-diagnostics.js` (resource store only) | Call recovery assembly; write `run_capture:{id}:final/raw`; feed assemblers |
| UI | Run-mode step panel in `app.js` / `index.html` styles (M3+) | Invent per-product recovery chrome |
| Validation rules | Existing validators | Change rule semantics in this sprint |
| Non-LJ invalid durable-accept inconsistency | [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance) | Silent “fix” inside S106 without decision |

---

## Regression boundaries

- Progressive LJ assembly and invalidation suites (S105/S104) remain green.
- No change to authoritative duration transport, commissioning, or unified shell.
- Diagnostics absent from `collectAcceptedProgressiveLearningJourneyStageCaptures` and peer collectors.
- PB-FA-047 and PB-FA-032 untouched.
