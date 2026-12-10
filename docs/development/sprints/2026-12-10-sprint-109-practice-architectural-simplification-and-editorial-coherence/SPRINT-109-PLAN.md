# Sprint 109 — Plan

**Status:** **S109-D02 and S109-D03 accepted.** 109A is complete. M1–M4 are accepted. M5 is open for manual educational acceptance (PRISM Copilot).  
**Depends on:** [S109-D01](decisions.md#s109-d01--open-sprint-109--practice-architectural-simplification-and-editorial-coherence-plan-pending-review)  
**Design:** [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md)

---

## 1. Intent

Remove from Practice the generation requirements, reasoning artefacts, validation, and presentation that rebuild instructional duties the Learning Journey and the commission already discharge. Keep the local design of the practice, and keep standalone use intelligible.

The visible result is a preamble, activities in authored order, and a closure after the work. The production result is four model calls, one deterministic sequence, and validators that do not demand a knowledge summary, a lesson grammar, or generic cognition sentences.

---

## 2. Milestones

Each milestone stops for review. Later milestones are blocked until the preceding gate is accepted.

| Milestone | Work | Gate |
| --------- | ---- | ---- |
| **109A** | Review incorporated. Freeze the confirmed decisions and the study-flow, prompt, rollback, and publication-gate rules | Acceptance of [S109-D02](decisions.md#s109-d02--approve-the-sprint-109-design-and-authorise-m1). No code |
| **M1** | Dedicated bodies for the four stages, in the seven sections. Remove the inherited instructions listed in the design from the Practice route. Stop cognition filler. The DLA body authors `learner_study_flow` to the validation rules. Design Page authors only preamble and closure | Prompt tests: the Practice route does not contain the mandatory knowledge-summary sentence, the attempt-before-explanation mandate, or a trailing Practice waiver over the Interactive catalogue. Interactive and Expository prompts unchanged. No `practice_presentation` stamp |
| **M2** | Study-flow validator. Assembly can project `learning_sequence` and strip the five obsolete keys on a page under test. The Practice sequence model call is removed from the workflow prompt path. Publication stays on the current path | Validator fixtures for completeness, order, material reference, and response disclosure. A legacy capture assembled without the gate still contains its old synthesis fields and has no stamp |
| **M3** | Practice renderer for a test page: preamble, step `action` at that step, materials in step order, post-attempt withholding, closure after activities. Unmarked pages stay on the current composer | Renderer tests for C1-shaped order, a multi-response activity, an attempt-first activity, and an unmarked Practice page that still shows today’s moments. Still no publication stamp |
| **M4** | One Practice architecture, as [§8](#8-revised-m4-plan-proposed). Live renderer, deterministic assembly, anchors, commitment persistence, disclosure announcement, publication. No stamp and no legacy Practice presentation | **Accepted.** [VALIDATION.md](VALIDATION.md) §14–§15 |
| **M5** | Regenerate Heteroscedasticity C1 from the stored commission. Educational review against the exemplar. Closure record | **Open — manual educational acceptance** via PRISM Copilot (Julian and ChatGPT). [VALIDATION.md](VALIDATION.md) §1 and §16 |

---

## 3. What each milestone must not do

- **109A** does not edit `lib/` or `app.js`.
- **M1** does not change validators or the renderer, does not stamp `practice_presentation`, and does not remove the sequence model call. Prompt text that the current validator would reject is not “fixed” by weakening the validator. Page-scoped visual rows are not commissioned while preamble and closure are illegal anchors. The sequence prompt, while the call remains, copies the authored study flow.
- **M2** does not stamp `practice_presentation` and does not strip synthesis keys on any page the product can preview or export. Test doubles may exercise the stripper only in memory.
- **M3** does not edit `compose-page-model.js` moment order for Interactive. The Practice path is a separate render entry. It is not selected for published pages until M4.
- **M4** does not add interaction types or graphics forms.
- **M5** does not invent household observations, rewrite commissioned outcomes, or correct corpus arithmetic.

---

## 4. Representative cases

Held as fixtures once M3 exists. They are specified in [VALIDATION.md](VALIDATION.md).

- C1 journey shape: preamble, plot and reactivation, worked example, response action, feedback, second activity, closure after both.
- Multi-operation: two response steps, each with its own `action`, and no leading copy of `learner_task`.
- Open production: a justification field, no **What to produce** twin, `expected_output` present in JSON and absent in HTML.
- Worked-example-led: example step before the attempt step, example visible immediately.
- Attempt-before-explanation: attempt step first, explanatory material on a post-attempt disclosure, hidden until commitment.
- Evaluative practice: an `evaluative_judgement` beat, grammar still enforced, no Transfer moment wrapped around it.
- Standalone: no journey context, preamble carries purpose, no successor sentence required, no knowledge summary required.

---

## 5. Test policy

Sections 5–7 record the M1–M3 rules. [§8](#8-revised-m4-plan-proposed) is the accepted M4 plan. M4 is accepted. M5 is open for manual educational acceptance.

Tests that protect a capability listed in the charter stay, and are retargeted only when their fixture is a marked Practice page whose expected HTML was the obsolete furniture.

Tests whose only assertion is that Practice HTML contains **Explore the idea**, **What to produce**, **Knowledge summary**, **Connect your learning**, or a filler sentence are obsolete for the marked path. They are rewritten or limited to unmarked and Interactive pages. They are not kept as a reason to retain the furniture.

Interactive heteroscedasticity moment fixtures stay untouched.

---

## 6. Rollback

The M1–M3 rule was that `practice_presentation` is the rollback boundary, and that omitting the marker returns a page to the moment renderer. [§8](#8-revised-m4-plan-proposed) proposes to retire that boundary. Under the proposal there is one Practice renderer, and a superseded Practice page is regenerated or reassembled. Interactive and the other families are not rolled onto the Practice renderer.

---

## 7. Review rulings

These were the open review questions. [S109-D02](decisions.md#s109-d02--approve-the-sprint-109-design-and-authorise-m1) adopts them on acceptance.

1. Retire the Practice Construct Learning Sequence model call. Assembly projects the sequence.
2. Store component prose in `page_synthesis.preamble` and `page_synthesis.closure`.
3. Strip retired synthesis keys only on newly assembled contract-109 pages.
4. Journey-commissioned pages do not repeat the outcome list. Ids remain for validation. Standalone purpose lives in the preamble.
5. The existing study-flow step is sufficient, with the disclosure value `available` and with validation of completeness, order, material reference, and response disclosure.
6. Publish contract `109` only when prompts, validation, assembly, and rendering support it together.

---

## 8. Revised M4 plan (proposed)

Accepted as [S109-D03](decisions.md#s109-d03--proposed-one-practice-architecture). M4 is accepted. The governing clarification is [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md) §14. Evidence is [VALIDATION.md](VALIDATION.md) §14–§15.

### Infrastructure to retain

- The dedicated Practice renderer and `resolveStudyFlowDisclosureDependencies`.
- The four Practice prompt bodies, study-flow validation, and deterministic sequence construction, including the no-materials single-response rule (S109-AD-014).
- Episode-plan grammar, outcome fidelity, commissioned duration, and editorial opening image.
- Shared material and interaction capabilities: `renderMaterial`, selection workspace and assessment check/feedback/retry, `renderLearnerWorkspace`, tables, mathematical notation, scatterplots, and the existing draft-persistence store and page key.
- Interactive moment composition, `parseLearnerTask`, and Construct Learning Sequence. D-015 stays an Interactive residual.
- Expository, Situated Task, and Assessment Pack presentation.
- The shared visual-affordance contract. `knowledge_summary` remains a page region for families that use it.
- Journey publication shell and learner packaging.

### Infrastructure to retire

These are Practice-specific. They are not shared capabilities.

- `practice_presentation: "109"` as a renderer switch, and the test-only `publicationGate` that stamps it. Practice is selected by product family.
- Sending Practice pages through moment composition, including the unstamped path that shows `learner_task` and Orient / Learn / Do / Check / Transfer.
- A supported reader for stored Practice workflows that still contain Construct Learning Sequence, and the Practice sequence-model notice kept for that leftover step. Interactive still has the stage and the model call.
- Any remaining Practice prompt overlay that reintroduces the knowledge-summary mandate, the attempt-before-explanation sequence brief, or cognition filler. M1 replaced the catalogue-plus-waiver body. M4 removes a dormant overlay if one is still on the Practice route.
- Assembly that keeps obsolete Practice synthesis fields unless a stamp is set. Practice assembly always removes `overview`, `learning_purpose`, `knowledge_summary`, `study_tips`, and `closing_paragraph` from the assembled page.
- Tests whose only job is to keep that superseded Practice behaviour: unstamped Practice HTML must show moment headings or `learner_task`, a legacy Practice capture must keep a model sequence, or a closed gate must refuse to strip. Where the same assertion protects Interactive, Expository, Situated Task, or Assessment Pack, the test stays and the fixture stays on that family.

### Shared dependencies

- `renderLearnerPageHtml` is the live entry. Practice must branch there by family, before `buildComposedPageModel`. The composer is not edited for Interactive.
- `lib/page-vnext-assemble.js` merges all families. The Practice sequence projection and synthesis strip run for Practice pages without a stamp flag. Other families' merges stay.
- `lib/sprint38-visual-affordances.js` allows only `knowledge_summary` as a page region. Practice preamble and closure need to be added for Practice. The existing region is not removed.
- Draft persistence reads and writes workspace ids on `main.util-learner-renderer-vnext`. Practice commitment uses that store. It does not add a second one.
- Sequential section navigation does not treat `data-activity-id` as an element id. Practice activity, preamble, and closure regions need real ids the existing anchor and navigation mechanisms can address.
- The shared page-output identity check stays deferred. It is not a Practice deletion.

### Integration changes

- Preview, export, API capture, and Copilot copy for Practice use the four-call workflow, the deterministic sequence, and the dedicated renderer.
- Standalone Practice and Practice inside a Learning Journey publish through that same renderer. The journey shell is not redesigned.
- Open-response commitment and selection check both release the associated post-attempt and reconsideration regions, and that release is restored from the existing draft after reload.
- When a withheld region becomes visible, a polite live region announces it. Selection feedback stays inside the existing result region.
- Page-scoped Practice visual rows may anchor to the preamble, an activity material, or the closure. They do not require `knowledge_summary`.
- No new interaction type, graphics form, or correctness gate.

### Regression protection

Retarget Practice expectations that lock moment furniture. Keep the capability suites from earlier sprints, not only the nine M3 exemplars:

- Study-flow validation, mixed coverage, nearest-response disclosure, duration rules, and the single material-free response (`tests/s109-m2-practice-study-flow.test.js`).
- Practice prompts, four-call pipeline, and Interactive Construct Learning Sequence (`tests/s109-m1-practice-prompts.test.js`, Practice intake, `tests/qa-lj-commission-native-and-lifecycle.test.js`).
- Episode-plan grammar and downstream Practice reconciliation (`tests/s104-m2-practice-episode-plan.test.js`, `tests/s104-m3-downstream-practice-reconciliation.test.js`), retargeted where they currently expect a Practice knowledge summary or moment heading.
- Selection, tables, maths, scatterplots, text workspaces, and draft persistence in the learner-renderer suite.
- Expository and Interactive presentation (`tests/s87-t005-expository-presentation.test.js`). Situated Task and Assessment Pack suites. The four pre-existing `tests/s93-assessment-pack-learner-render.test.js` failures in [VALIDATION.md](VALIDATION.md) §13 are baseline defects in an inlined script guard. M4 does not take them unless an M4 edit touches that runtime.
- Journey workload and publication smoke that treats Practice as a component, without asserting Interactive moment names on the Practice page.

### Acceptance criteria

- A Practice page from preview, export, and a Learning Journey uses the dedicated renderer and does not contain moment sections or a second copy of `learner_task`.
- No `practice_presentation` branch remains on the Practice path.
- Assembled Practice pages carry the deterministic sequence and do not carry the five obsolete synthesis fields.
- Committing one response does not reveal a later response's material, including after reload.
- Newly disclosed material is announced.
- A Practice visual row can anchor to preamble, an activity material, or closure.
- Interactive, Expository, Situated Task, and Assessment Pack expectations that are not the §13 baseline failures still pass.
- S109-AD-014 is still enforced. D-015 stays open.
