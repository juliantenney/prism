# Sprint 109 — Validation and acceptance

**Status:** **CLOSED — COMPLETE.** M1–M5 are accepted. Sprint closed under [S109-D04](decisions.md#s109-d04--accept-m5-close-sprint-109). Standalone Practice educational acceptance remains deliberately deferred (`S109-AD-015`).  
**Exemplar:** [EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md)  
**Closure:** [SPRINT-109-CLOSURE.md](SPRINT-109-CLOSURE.md)

---

## 1. Educational acceptance

A regenerated Heteroscedasticity C1 is accepted when a reader can confirm all of the following against the exemplar, using the stored commission’s observations, outcomes, and ten-minute allocation.

- The preamble situates the household investigation and the fitted-versus-individual distinction, once.
- Activity 1 shows the authoritative scatterplot, fitted line, and accessible equivalent, reactivates observed value, fitted value, and residual at the point of use, shows the existing worked example, asks for a different household, then offers misconception-sensitive feedback and reconsideration.
- Activity 2 connects that interpretation to households with comparable incomes, asks for the fitted-versus-dispersion distinction, then offers targeted feedback and reconsideration.
- The closure consolidates the distinction and names **From expenditure variability to conditional error variance**, and it appears after both activities.
- No knowledge summary, study tips, outcome badge, **What to produce** block, or Orient / Learn / Do / Check / Transfer heading is on the page.
- The task instructions are intact.
- Prose is comparable in economy to the journey’s C2 Expository resource: connected, disciplinary, and free of a second briefing that repeats the preamble.

C1 is the principal specimen. It is not the only one. The automated cases in §3 cover structures C1 does not.

Human review records the result in this folder at M5. A pass that only checks HTML structure, without reading the prose against C2’s standard, is not educational acceptance.

---

## 2. Architectural acceptance

- Practice Run and Copy prompts for the four retained stages are the dedicated bodies. The Interactive Design Page sentence that the knowledge summary is mandatory is absent from those prompts, and it is not still present underneath a waiver.
- The Practice route does not ask a model to construct a learning sequence.
- A journey-commissioned fixture is valid with `page_synthesis` containing only `preamble` and `closure`, or either, or neither.
- The same fixture is invalid if validation still requires `knowledge_summary`.
- A new activity without `learner_study_flow`, with a duplicate `step`, with an unknown `material_id`, with a required material missing from the flow, or with a response step that has an empty `action`, fails validation.
- A post-attempt material introduced before any response step fails validation.
- Assembly of a published Practice page before the publication gate writes neither the stamp nor a stripped synthesis object.
- After the gate, assembly writes `ordered_activity_ids` in Episode Plan order, copies the study flow, sets the commissioned total duration, strips the five obsolete keys on that assembled page only, and stamps `practice_presentation: "109"`.
- A stored Practice page without the marker still renders on the pre-sprint path, with its stored synthesis fields intact.
- `expected_output` is present on the activity and absent as a **What to produce** region in stamped HTML.
- Where steps have `action`, the stamped HTML shows each action at its step and does not also lead with `learner_task`.
- Generic filler sentences are absent from a Practice activity whose cognition fields were left empty.
- Expository `finalizeExpositoryChapterForm`, Interactive moment composition, Situated Task, and Assessment Pack tests that this sprint does not retarget still pass without expectation edits.

---

## 2.1 Study-flow cases

| Fixture | Expected result |
| ------- | --------------- |
| Plot `available`, worked example `available`, response `initial_attempt` with action, feedback `post_attempt_feedback` | That DOM order. Feedback hidden until the response is committed. Reactivation sentence is the `action` on the plot step, not a prior-knowledge section |
| Two response steps, each with `action` | Each instruction sits with its response. `learner_task` is in the JSON and not a leading block |
| Attempt step first, explanation on `post_attempt` | Explanation withheld until commitment |
| Scaffold step before the response | Scaffold visible at that step, not relocated into a later moment |
| `reconsideration` with `action` after feedback | A further response opportunity after the feedback, using the existing response surface |
| Material id not in `required_materials` | Validation error |
| Required material absent from the flow | Validation error |
| Same material id on two steps | Validation error |

---

## 2.2 Rollback and publication

- Reassembling a legacy capture with the gate closed yields the legacy synthesis fields and no stamp.
- A contract-109 page whose Design Page partial never contained `knowledge_summary` is not sent to the legacy moment renderer as a repair.
- Export and preview of `practice_presentation: "109"` fail closed if the Practice render entry is not registered.

---

## 3. Representative automated cases

| Case | Arrangement under test | Pass condition |
| ---- | ---------------------- | -------------- |
| C1 shape | Preamble; `available` plot; `available` worked example; response with action; post-attempt feedback; second activity; closure | DOM order matches that list. The response action is after the example. Feedback is not before the attempt workspace |
| Open production | Template or text response, `expected_output` filled, one response step | HTML has that step’s action and the workspace. HTML has no **What to produce** |
| Multi-operation | Two response steps with distinct actions | Each action is with its own response. `learner_task` is not a leading block |
| Worked-example-led | Study-flow step for the worked example before the attempt step | Example is visible without a prior commitment |
| Attempt-before-explanation | Attempt step first; explanation on a post-attempt disclosure | Explanation is withheld until commitment. It is not moved into a Learn moment in front of the attempt |
| Evaluative | Episode plan uses `evaluative_judgement` and satisfies `evaluative_core` | Grammar validator passes. Marked HTML has no **Transfer your learning** wrapper |
| Standalone | No journey context in the prompt inputs | Page validates without knowledge summary, without a named successor, and with a preamble that states purpose |
| Journey-commissioned | Commission includes prior learning and a successor | Prompt boundaries forbid a knowledge summary and a restated outcome list. Closure may name the successor. Preamble does not repeat the journey introduction |
| Legacy Practice | Assembled page without `practice_presentation` | Snapshot or assertion of current moment headings still holds |

---

## 4. Capability regression

These protect genuine capabilities. They stay green. Expectation edits are allowed only where a marked Practice fixture previously asserted obsolete furniture. The capability itself must still be demonstrated.

- Episode-plan grammar, including evaluate’s `evaluative_core`
- Outcome text not rewritten; outcome ids still mapped
- Duration total equals the commissioned minutes
- Empty `required_materials` remains legal; GAM does not invent rows
- Selection contract, including cluster items and readable feedback objects
- Scatterplot sibling object, reference lines, accessible table, rejection of raw SVG in markdown
- Math render and math-entry modality
- Checklist diagnostic review when commissioned, including the existing maximum
- Response persistence and guided review runtime
- Editorial opening still required for a new Practice Design Page
- Earlier-work rule: learner-facing prose does not contain `{commission_id}.{elicitation_id}`

---

## 5. Tests that protect obsolete Practice presentation

Treat these as presentation locks, not capability locks. After plan approval, limit them to Interactive and to unmarked pages, or rewrite them for the marked path. Do not keep the product behaviour in order to keep the assertion.

- Assertions that Practice HTML contains **Explore the idea**, **Your task**, **Check your response**, or **Transfer your learning** as required structure
- Assertions that a Practice knowledge summary, overview, or learning purpose is present
- Assertions that **What to produce** or **Expected output** is a visible region on a Practice page
- Assertions that Practice renders **Connect your learning**, **How to think**, or **Structure your response** for empty source fields
- Assertions that Practice study flow does not affect material order
- Prompt tests that only check the Practice waiver is appended after the Interactive mandate, and that do not require the mandate to be gone

The investigation did not enumerate every test file. M3 and M5 include a search for those strings in Practice-scoped tests before the milestone is called accepted. Interactive files such as `tests/learner-renderer-vnext-compose-*.test.js` and the heteroscedasticity beat-assignment fixtures are capability and family locks for the shared renderer. They are not in this obsolete list.

---

## 6. Families that must be unaffected

Run the existing focused packs, without expectation changes, for:

- Expository chapter form, material anchors, and synthesis stripping
- Situated Task page kind and record placement
- Assessment Pack non-summative render path
- Interactive moment composition and Sprint 98 Option C scaffold relocation
- Learning Journey assembly and phase presentation

A failure in those packs stops the milestone. A failure that already exists on baseline `8a3ad69` is recorded as pre-existing and is not “fixed” by weakening the test.

---

## 7. C1 regeneration constraints

- Source of observations, outcomes, duration, and purpose: the stored Heteroscedasticity commission and workflow. Not this exemplar’s prose, and not invented figures.
- Do not apply the corpus arithmetic correction inside this sprint.
- If the stored C1 capture is still absent from the workspace, M5 says so and does not fabricate a page in its place. Educational acceptance then waits until the commission is available. Automated fixtures in §3 still run.
- Regenerated C1 is a new marked page. The previously published C1, if any, is left on the old renderer until someone republishes the new capture.

---

## 8. M1 prompt check (2026-12-10)

This section records the M1 prompt check, written before M1 was accepted. It does not describe M2.

Structured response materials stay one object. A native selection may be introduced on a response or reconsideration step, with its encapsulated feedback withheld by the existing interaction until submission. Separate answer-bearing explanatory materials stay on a post-attempt disclosure. M2 validation and M3 rendering must accept that arrangement. M1 only states it in the Design Learning Activities prompt.

Authoritative step `action` is stated in the DLA prompt. `learner_task` and `expected_output` are still required, because the unstamped renderer and the current validator still use them. There is no second learner-facing instruction path in the contract-109 prompt text.

The four assembled prompts, the Design Page copy instructions, and the remaining sequence brief are in [M1-ASSEMBLED-PROMPTS.md](M1-ASSEMBLED-PROMPTS.md). The stored Heteroscedasticity C1 captures are not in the repository, so the Episode Plan prompt uses the exemplar title, the ten-minute allocation, the fitted-versus-individual purpose, and the named successor. It does not invent observations or outcome statements.

Forbidden strings absent from those assembled texts: the knowledge-summary mandate, “independent attempt precedes complete formal explanation”, the Practice presentation-contract marker, and `practice_presentation: "109"`.

Residual shared text, recorded and not treated as an M1 defect: the Sprint 38 visual contract, still injected on Design Page, describes page-scoped rows that require region `knowledge_summary` and anchors that do not include preamble or closure. The Practice body forbids emitting those rows and forbids citing preamble or closure as anchors. Changing that shared contract would change Interactive. The smallest safe adjustment is the one already taken.

Automated result on 2026-12-10: `tests/s109-m1-practice-prompts.test.js` and the retargeted Practice prompt regressions in `s104-m2`, `s101e`, `s101f`, `s101g`, plus Interactive attempt-before and discovery-dependent guidance, passed (67 tests). `tests/page-dla-enrich.test.js` and `tests/s104-m3-downstream-practice-reconciliation.test.js` passed. `tests/s101-practice-product-identity-and-intake.test.js` was retargeted from a phrase the retired overlay does not contain to the live Design Page body, then passed with that pack.

No production stamp. No validator waiver. The sequence model call remains.

## 9. M1 review refinements (2026-12-10)

These were applied before M1 acceptance. M1 is now accepted. M2 implements the selection rule below.

**Episode Plan bindings — confirmed defect, Practice route guarded.** `isWorkflowStepDesignPageRow` is true for every step whose output is `page`. In the v2 pipeline that is every stage. The shared binders therefore give Design Episode Plan a binding to its own page, to Construct Learning Sequence, and — because `resolveEffectiveInputBindingsForPromptStep` calls the binder without the workflow, so the v2 early return does not run — to Generate Activity Materials. That is not regeneration policy. A fresh Episode Plan run can embed a previous Episode Plan capture and later-stage captures, because Episode Plan is outside the partial-mode rule that omits upstream bodies. The shared identity check is unchanged, so Interactive keeps its current bindings. Practice prompt resolution now drops a binding to the step itself or to a later step. Episode Plan then has no pipeline-page inputs. Design Learning Activities keeps the Episode Plan page only.

**Misconceptions.** The DLA prompt no longer places misconception treatment only in post-attempt prose. Anticipatory explanation, conceptual contrast, a worked example on a different operand, and evidence selection are valid. They must not state the answer to the learner's own task.

**Native selection.** Submission, explanation, and retry may stay inside one selection material. Separate post-attempt and reconsideration steps are for additional materials or further learner action. M2 and M3 must accept a selection that already does that work.

**GAM study flow.** Partial mode, which the API and Copilot copy both use, projected required materials and did not include `learner_study_flow`. The Practice commission projection now copies that existing field onto each commissioned activity. It does not add a second sequence and it does not embed the rest of the activity. Interactive projections are unchanged.

**Design Page bring-forward.** The shared Practice sentence told Design Page to write bring-forward into `activity_preamble` or `learner_task`. Design Page no longer receives that block. Design Learning Activities still does, and the sentence now places the wording in activity setup or the study-flow action. Situated Task and Assessment Pack are unchanged.

**Transitional route.** The contract-109 publication gate stays closed: no stamp, no stripping, no new renderer. The current Practice route can still generate, validate, and publish an unstamped page. Practice Design Page validation already allows a page without `knowledge_summary`. `learner_study_flow`, preamble, and closure are additional fields the current validators do not reject. Publication continues to use the current renderer, which shows `learner_task` and does not walk `action`. A page-scoped visual row is still rejected. Validators were not weakened.

## 10. M2 study-flow validation and deterministic sequence (2026-12-10)

M2 is accepted. This section records that gate. It does not by itself accept M3, and it does not open the publication gate.

The validator in `lib/practice-study-flow.js` checks activity identity, positive unique step numbers, recognised disclosures, material reference integrity, response-material placement, non-empty response and reconsideration actions, and the order among response, post-attempt, and reconsideration steps. A native selection may carry its answer and feedback on a response step. That does not require a separate post-attempt or reconsideration step. A page with no `learner_study_flow` stays on the legacy path.

Deterministic construction copies the Episode Plan activity order and each activity's study flow, sorted by step number. It keeps explicit activity timings when they sum to the commissioned duration. It records the commissioned total when activities have no timings. It does not invent a split, progression prose, or an extra activity. An invalid flow produces errors and no sequence.

New Practice workflows are Design Episode Plan, Design Learning Activities, Generate Activity Materials, and Design Page. Interactive still includes Construct Learning Sequence and still asks the model to author it. A leftover Practice sequence step resolves to a notice that the model is not called. If the activities carry a valid study flow, storing that step writes the deterministic capture and rejects a model revision.

Live Practice assembly passes `practiceSequence: "deterministic"` and `publicationGate: false`. A page whose activities carry a valid study flow receives that sequence and keeps its synthesis fields, with no stamp. A legacy capture without activity study flow keeps its model sequence. The strip and stamp run only when a test sets `publicationGate: true`.

Automated result on 2026-12-10: `tests/s109-m2-practice-study-flow.test.js` passed (18). The M1 prompt pack, Practice intake, commission-native pipelines, bring-forward parity, `s104-m2`, `s104-m3`, DLA and GAM enrichment, upstream-injection, Design Page visuals, and Interactive attempt-before and discovery guidance passed with it (165 in that regression run).

Unstamped pages still use the current renderer, so `learner_task` remains visible there. The dedicated renderer is §12 and is not selected for publication. The shared page-output identity check is unchanged outside Practice. D-015 stays open.

## 11. M2 review clarification (2026-12-10)

These three boundaries were accepted with M2. No publication stamp was added in that clarification. The renderer that consumes the dependency is §12.

**Mixed coverage.** No activity carrying `learner_study_flow` stays on the legacy path: validation is not applicable, and assembly keeps a stored sequence. Every activity carrying a valid flow takes the deterministic path. A mixture, one activity with a flow and another without, is incomplete: the activity that lacks the field fails with `learner_study_flow is required`, no sequence is built, and assembly rejects the page rather than projecting the covered activities only. An invalid flow on a covered page fails with that flow's diagnostics and no sequence.

**Disclosure association.** The dependency is the nearest preceding response in ascending `step` order. It is not stored. `resolveStudyFlowDisclosureDependencies` reads the study flow already copied onto the timeline. A post-attempt step is released only by commitment of its `precedingResponseStep`. In a two-response activity, committing step 1 releases that response's post-attempt material and does not release the second response's post-attempt material. The reconsideration step records the same response and the nearest preceding post-attempt step. M3 walks `{ step, action, material_ids, disclosure }` and calls this function. It does not pair materials by purpose, beat, or array position, and it does not write the dependency back onto the page.

**Activities without materials.** HIGH-LEVEL-DESIGN §4.2 requires one step, an empty `material_ids` list, and a response disclosure. That is the agreed contract, not a general response-surface rule and not an extra M2 ban. §4.5 separately requires at least one response step when a response surface exists, and that rule allows several response steps once materials are commissioned. Reflection, evaluation, transfer, and recall of earlier learner work are valid as that single response `action`, using `independent_reflection`, `independent_completion`, `initial_attempt`, or `independent_transfer_attempt`. A second step, including reconsideration after an attempt that commissioned no material, fails validation. M2 leaves the rule in place. [S109-AD-014](ARCHITECTURAL-DEBT.md) records it for later consideration.

`tests/s109-m2-practice-study-flow.test.js` passed (21) after these checks.

## 12. M3 contract-109 renderer (2026-12-10)

This section records the M3 implementation gate. Acceptance, including the Assessment Pack baseline check, is [§13](#13-m3-acceptance-and-the-assessment-pack-assertions-2026-12-10). The publication gate stayed closed.

`lib/practice-contract-109-render.js` walks the deterministic timeline in Episode Plan order and each study flow in ascending step order. It calls `resolveStudyFlowDisclosureDependencies`. The authored `action` is the learner-facing instruction. The renderer does not read `learner_task`, `expected_output`, cognition fields, beats, knowledge summaries, or study tips. It does not compose Orient, Learn, Do, Check, or Transfer moments, and it does not open a card for each step.

Materials go through `buildMaterialModel` and `renderMaterial`. A selection step uses the existing selection workspace, including its check, explanatory feedback, and retry. An open response uses `renderLearnerWorkspace` once for that response step. A material-free activity gets that one surface. Post-attempt and reconsideration regions stay hidden until the nearest preceding response is committed. Committing an earlier response does not release a later response's materials. Reconsideration points at the existing surface and does not add another textarea or selection.

The live route is unchanged. `renderLearnerPageHtml`, `compose-page-model.js`, `app.js` publication assembly, and `index.html` do not call this module. An unstamped Practice page still renders `learner_task` through the current composer. Expository and Interactive presentation checks in `tests/s87-t005-expository-presentation.test.js` passed. Four assertions in `tests/s93-assessment-pack-learner-render.test.js` fail because the inlined assessment runtime contains the literal `[object Object]` guard. That file was not edited in M3.

Browser evidence used the exemplar at `tests/fixtures/s109-m3/practice-109-exemplars.html`, which is the dedicated renderer and is not a published page. At `http://localhost/prism/tests/fixtures/s109-m3/practice-109-exemplars.html`, committing the first of two responses revealed only that response's note. Committing the second revealed the second note. Selection check showed "Correct." and the option explanation inside the existing result region. Changing the option cleared that result, and checking again showed "Not quite." with the other explanation. The open-response draft reported "Draft saved on this device" through the existing persistence runtime. The production exemplar had one textarea, with feedback and reconsideration both withheld against that same surface. Inline maths `\(b_1\)` typeset through the local MathJax already used by learner pages. The IDE browser panel was about 119 pixels wide, so a full-width editorial screenshot of the 632-pixel reading measure was not captured. Disclosure, selection feedback, and the reading measure were checked in the page itself.

`tests/s109-m3-practice-contract-109-render.test.js` passed (3), with `tests/s109-m2-practice-study-flow.test.js` (21), `tests/s101-practice-render-and-package.test.js` (3), and the vNext browser-artefact freshness check (2).

## 13. M3 acceptance and the Assessment Pack assertions (2026-12-10)

M3 is accepted. The four Assessment Pack failures are pre-existing. They are not an M3 regression, and they are not M4 work.

The assertions are in `tests/s93-assessment-pack-learner-render.test.js`:

- canonical assessment evidence hydrates into learner HTML (line 149)
- causal-evidence field shapes do not leak objects or design-only prose (line 517)
- stored E6 constructed prompt renders the learner task and withholds the workspace specification (line 703)
- structured delivery.stimulus renders scenario, alternatives and evidence before the response (line 1026)

Each is `assert.doesNotMatch(html, /\[object Object\]/)` on the full learner page, including the inlined assessment runtime. The match is inside `installAssessmentRuntime`, where the baseline guards a non-string rationale (`shared === "[object Object]"` and the same check on option feedback). The learner-visible assessment prose in those failures does not contain a leaked object.

`git diff 8a3ad69` is empty for `lib/learner-renderer-vnext/assessment-runtime.js`, `assessment-interactive.js`, `render-page.js`, and the s93 test. Blame places those guards on baseline commit `8a3ad69` (2026-12-09), before any Sprint 109 edit. Re-run on 2026-12-10: 4 failed, 0 passed.

Expository and Interactive checks in `tests/s87-t005-expository-presentation.test.js` passed with M3. The publication gate stayed closed.

Known limits at the M3 gate, since taken in M4 where §14 says so: disclosure commitment was page state and was not the draft store. The exemplar document uses one persistence root for every exemplar. Visual anchors, publication selection, and C1 regeneration were still ahead. S109-AD-014 is unchanged: an activity with no materials still has exactly one response step.

## 14. M4 one Practice architecture (2026-12-10)

[S109-D03](decisions.md#s109-d03--proposed-one-practice-architecture) is accepted. This section records the M4 implementation gate. M4 acceptance and the opening of M5 are recorded in §15–§16.

### Generation and publication

`renderLearnerPageHtml` selects a Practice page by `page_kind` or `product_id` before moment composition and calls `renderPracticeLearnerPage`. Interactive, Expository, Situated Task, and Assessment Pack still compose moments. Practice assembly with `practiceSequence: "deterministic"` writes the study-flow sequence, strips `overview`, `learning_purpose`, `knowledge_summary`, `study_tips`, and `closing_paragraph`, and does not write `practice_presentation`. A Practice page or Practice DLA capture with no study flow fails and names regeneration. A stored Practice Construct Learning Sequence step resolves as `practice_sequence_unsupported` and does not call a model. Interactive still receives the sequence brief.

Preview, export, and Learning Journey publication use `renderLearnerPageHtml`, so a Practice page on those paths uses the same renderer. The browser bundle was rebuilt (`lib/learner-renderer-vnext-browser.js?v=20261210-s109-m4`). `index.html` no longer loads `lib/ld-practice-presentation-contracts.js`. `applyPracticePresentationContractsToDraft` is removed from `app.js`. The contract module was still on disk at the §14 implementation gate for capability tests; §15 retires it.

### Persistence, disclosure, and anchors

Open-response commitment is `text_entry` state `value.committed`, set from `data-practice-109-committed` and cleared with the draft. Restoring that flag reopens only the associated withheld region. A checked selection restores `data-assessment-checked` and the existing assessment runtime recomputes its result. Newly revealed material sets the activity's polite live region to "Further material is now available." Preamble and closure are optional page regions and synthesis anchors. An unauthored region has no element. Activity sections use `id="activity-{activityId}"`. When several Practice articles share one document, preamble and closure ids are suffixed with `exemplar_id`. A single published page keeps `practice-preamble` and `practice-closure`. Sequential navigation lists those ids when at least two sections resolve.

### Browser evidence

At `http://localhost/prism/tests/fixtures/s109-m3/practice-109-exemplars.html`, committing the first of two responses stored `committed: true` on that workspace only, revealed only that note, and announced it in the Two responses article. Reload restored the text, the commitment, and that note, and left the second note hidden. Clear saved responses emptied both workspaces, removed the commitment, hid both notes, and deleted the draft. The journey exemplar resolves `practice-preamble-journey`, `activity-A-j1`, `activity-A-j2`, and `practice-closure-journey`. The attempt-first exemplar has neither preamble nor closure. Standalone has a preamble and no closure.

### Regression

Passed: `tests/s109-m1-practice-prompts.test.js`, `tests/s109-m2-practice-study-flow.test.js`, `tests/s109-m3-practice-contract-109-render.test.js`, `tests/s109-m4-practice-publication.test.js`, `tests/s104-m2` Practice episode-plan checks, `tests/s104-m3-downstream-practice-reconciliation.test.js` (retargeted), `tests/s101` Practice identity and render/package, `tests/qa-lj-commission-native-and-lifecycle`, `tests/s87-t005-expository-presentation.test.js`, `tests/learner-renderer-vnext-draft-persistence-imp019.test.js`, and the browser-artefact freshness check.

`tests/s104-m3` learner HTML no longer requires the old duration badge, the indicative minute range, or a learner-visible Knowledge summary. The tests still require the commissioned duration, the zero-material response step, the selection prompt, and the checklist statements. Those statements are reached because the sequence study flow names the materials.

### Baseline defects, reported separately

`tests/s93-assessment-pack-learner-render.test.js` still fails the same four `[object Object]` assertions listed in §13. M4 added rehydration of an already-checked selection in `assessment-runtime.js`. It did not change the rationale guard those assertions match. They remain baseline defects.

`tests/s107-situated-task-evidence.test.js` has two failures that look for `<td>5</td>` and `<td>1</td>`. The published cells are `<td class="util-table-numeric">5</td>` and `<td class="util-table-numeric">1</td>`. The observation values are present. The table and scatterplot renderers were not edited in M4. These are not taken as M4 work.

### Retargeted tests

- `tests/s109-m2-practice-study-flow.test.js` and `tests/s109-m3-practice-contract-109-render.test.js`: assertions that locked the closed publication gate and the moment composer for Practice now lock family selection, the unsupported sequence stage, and stripping without a stamp. Interactive moment composition and the Interactive sequence brief stay asserted.
- `tests/s104-m3-downstream-practice-reconciliation.test.js`: lean and rich Practice captures now carry a valid study flow, because a Practice capture without one is rejected. Learner HTML assertions follow the dedicated renderer. Duration numbers, the zero-material activity, the selection prompt, and the checklist criteria stay.

### Remaining limits

D-015 stays open. Interactive Construct Learning Sequence stays. `isWorkflowStepDesignPageRow` remains a shared identity check and was not changed. The exemplar gallery uses one persistence root. C1 regeneration is M5 (manual educational acceptance; §16). S109-AD-014 is unchanged.

## 15. M4 final review checks (2026-12-10)

Final integration and regression checks after the positive M4 implementation review. M4 is **accepted** on this evidence. M5 is open for manual educational acceptance only.

## 16. M5 opened — manual educational acceptance (2026-12-10)

M5 is open. Heteroscedasticity C1 regeneration and educational review are undertaken by Julian and ChatGPT through the PRISM Copilot workflow against §1 and [EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md).

### Practice Episode Plan precedes overlay (finding from authentic generation)

C1 Episode Plan validation rejected an pedagogically legitimate `analyse` sequence because shared grammar required `guided_inquiry` before `guided_practice`. The Practice prompt summarised ordering in prose that treated practise beats as peers and did not list the enforced precedes pairs.

**Fix (bounded, Practice-only):** `lib/practice-episode-plan.js` overlays the shared grammar for Practice EP validation and prompt summary by dropping:

- `analyse`: `guided_inquiry` → `guided_practice`
- `evaluate`: `guided_inquiry` → `guided_reasoning`

Interactive `validateSequenceAgainstGrammar` and shared `ARCHETYPE_GRAMMAR` are unchanged. `formatPracticeGrammarSummary` now emits phases, precedes, and cardinality from the same effective Practice grammar object used by `validatePracticeSequenceAgainstGrammar` / capture validation (`validateSequenceAgainstGrammarSpec` on the overlay).

**Tests:** `tests/s109-m5-practice-episode-grammar-overlay.test.js` — C1 analyse sequence valid for Practice and invalid for Interactive; evaluate reasoning-before-inquiry valid for Practice and invalid for Interactive; prompt omits the dropped pairs.

### Practice DLA/GAM schema alignment (finding from authentic generation)

C1 Design Learning Activities failed capture validation: missing `assembly_state`, `task_material_decision`, object-valued `specification` (validator requires non-empty strings), selection `response_fulfilment` without `response_kind: selection_choose`, incomplete `evidence_decision`, and missing activity `title`. The dedicated Practice sibling pedagogy omitted the shared machine-readable contract the validator enforces. Study flow and educational design were sound.

**Fix:**
- `lib/ld-dla-page-enrich-contract.js` — `buildPracticeDlaMachineReadableContract` reuses Practice-gated task_inputs, commissioning, evidence, providers, output, and activity-title fragments (not Interactive role/production/workbook pedagogy).
- `assembleLiveDlaCanonicalPrompt` joins sibling pedagogy with that schema authority.
- Practice GAM Studio graft again injects `buildGamV2CopilotSchemaInstructions` (was empty). Practice-gated attempt-before wording in the GAM contract.
- Design Page checked: Practice envelope + Sprint 38 already present; Interactive knowledge-summary mandate not restored.

**Tests:** `tests/s109-m5-practice-dla-gam-schema-alignment.test.js`.

### Response workspace instruction paragraphs (2026-12-10)

**Need:** Longer response-step instructions should appear as short purposeful paragraphs; short instructions remain single paragraphs. Workspace rendering previously escaped instruction text and did not honour Markdown blank-line breaks.

**Fix:** Practice sibling prompts add instruction-paragraph guidance (DLA/GAM). `renderLearnerWorkspace` renders multi-paragraph `responseLabel` via Markdown block into `.util-learner-workspace__instruction` with `aria-labelledby` (valid outside `<label>`), and keeps short instructions as a single labelled control with inline Markdown. Practice presentation CSS and export CSS space paragraphs and the following text-entry field with `--learner-space-2`. Response behaviour unchanged.

**Regression / render check:** `tests/s109-m5-workspace-instruction-paragraphs.test.js`.

### Practice commit control label and primary styling (2026-12-10)

**Defect:** Published Practice open-response commitment used the visible label “Commit response” on `.practice-109-commit`, and Practice presentation CSS did not reliably reach standalone / Learning Journey exports, leaving the control looking unstyled relative to established primary actions.

**Fix:** `lib/practice-contract-109-render.js` now emits visible label “Submit” while preserving `class="practice-109-commit"` and `data-practice-109-commit`. Primary action CSS covers default, `:hover:not(:disabled)`, `:focus-visible`, and `:disabled`. `getPractice109PresentationCss()` is injected by `renderPracticeLearnerPage`, and matching rules are included in `getUtilityVnextProseMeasureCss()` so standalone and unified Learning Journey exports receive them. Behaviour unchanged.

**Verification:** `tests/s109-m5-practice-commit-submit-button.test.js`; browser render of the inspectable fixture shows a blue primary **Submit** button with white label text.

### Practice GAM material activity_id ownership (2026-12-10)

**Defect:** Authentic Practice GAM captures emitted material rows without `activity_id` even when the enclosing activity carried `A1`. Existing enrichment validation already requires `activity_id` or `parent_activity_id` on material rows; the Practice sibling output contract under-specified ownership shape and the pre-emission check.

**Fix (prompt only):** `lib/practice-sibling-prompts.js` Practice GAM output contract now (1) states that every `materials[]` row must carry a non-empty `activity_id` exactly matching its enclosing `activities[].activity_id`, (2) includes a minimal canonical JSON example with `activity_id` on the parent and every material, and (3) adds that match to the pre-emission consistency check. Validators and other resource families unchanged.

**Regression:** `tests/s109-m5-practice-gam-material-activity-id.test.js`.

### Practice Episode Plan duration ownership contradiction (2026-12-10)

**Defect:** Practice EP prompt authoring responsibilities said “Per-activity minutes, when you set them…”, while `page-shell-create` / Practice EP shell validation treat `activities[].duration_minutes` as a DLA-owned field and reject it at shell stage.

**Fix (prompt only):** `lib/practice-sibling-prompts.js` now (1) treats the authoritative commissioned duration as a pedagogical planning constraint for grain and load, (2) explicitly prohibits emitting `activities[].duration_minutes` at Episode Plan stage, and (3) states that assembly writes the commissioned total when activities leave duration unset. No validator relaxation; no pedagogical grammar change; Interactive / other families untouched.

**Regression:** `tests/s109-m5-ep-duration-ownership.test.js` asserts the assembled/runtime EP prompt carries the prohibition, does not carry the former permitting wording, and that the shell validator still rejects `activities[].duration_minutes`.

### Integrated educational review — editorial refinements (2026-12-10)

Educational review of Heteroscedasticity C1, C3, C4, C6 and the integrated Learning Journey endorsed the Practice architecture path and requested bounded editorial refinements (prompt/guidance only; no regeneration in this pass).

**Implemented:**
- Shared `LD-LEARNER-FACING-PROSE-TYPOGRAPHY`: when continuous learner-facing prose names another Learning Journey component by published title, reproduce the exact title in Markdown italics. Discretionary emphasis ban unchanged. Applies on all routes that receive the shared contract.
- Practice DLA/GAM sibling prompts: instructional distinctness (action / material / stem / field each contribute distinctly); heading economy (avoid identical repeated activity/material/question headings); editorial economy (concise proportionate explanation and feedback without arbitrary word limits). Study-flow authority, response capabilities, scaffolding, worked examples, and diagnostic feedback retained.

**Recorded, not implemented here:**
- Numerical consistency / derived statistical evidence → [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence).
- Workload and timing feasibility → [PB-FA-025](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-025--duration-fidelity-learner-workload-budgeting).
- More authentic cross-resource reconsideration and constructed assessment where educationally warranted → future planning and commissioning considerations; not confirmed as architectural defects in this sprint.

No QA application or rubric changes. No speculative accessibility remediation. Educational acceptance and sprint closure are recorded in §17.

**Tests:** `tests/s109-m5-practice-editorial-refinements.test.js`; extended `tests/s98-learner-facing-prose-typography.test.js`.

### Practice editorial opening image missing from preview (finding from authentic generation)

C4 Practice learner preview omitted the editorial opening image. Cause: `renderPracticeLearnerPage` did not pass `visualAssets` into the dedicated renderer, and `editorialFigure` looked for inline `src` on the decision object instead of resolving the stored asset via the shared editorial opening hook. Fix: resolve `va-editorial-opening` / `editorial-opening` from `visualAssets` with `renderVisualAffordanceFigure` (decorative empty alt); pass `visualAssets` for standalone and LJ fragment paths. Fixture inline-src fallback retained. Tests: `tests/s109-m5-practice-editorial-opening.test.js`.

### Practice GAM scatterplot reference_lines accessibility (finding from authentic generation)

C1 GAM failed with `scatterplot.reference_lines[0].accessible_description [GAM-SCATTER-01] required`. The Practice sibling abbreviated scatterplot line named plot-level `accessible_description` and `reference_lines` endpoints but omitted per-line `label` / `accessible_description`. Fix: single shared authority `buildPracticeGamScatterplotAuthoringLine` used by the Practice GAM contract and sibling; canonical example includes a complete `reference_lines[]` entry. Validation unchanged.

Await further findings from authentic generation. No C1 regeneration by the implementation agent.

### Shared assessment runtime

`assessment-runtime.js` rehydrates `.util-assessment-item--interactive[data-assessment-checked="true"]` on install and on `prism:learner-draft-restored`. `tests/s93-assessment-pack-learner-render.test.js` is 14 pass / 4 fail. The four failures are still the inlined `[object Object]` rationale guards from §13. Learner-visible Assessment Pack HTML without scripts does not contain that string. Determinate check, incorrect retry, restore, and clear remain coherent (`tests/s109-m4-final-checks.test.js`, retargeted `tests/s101e-practice-selection-controls.test.js`).

### s107 table assertions

`tests/s107-situated-task-evidence.test.js` still fails two assertions that expect bare `<td>5</td>` / `<td>1</td>`. Published cells use `class="util-table-numeric"`. Observation values are present. Not taken as M4 work.

### Obsolete Practice prompt infrastructure

`lib/ld-practice-presentation-contracts.js` had no live consumer (`index.html` and `app.js` do not load or call it). It is deleted. Enduring pedagogical requirements now assert against `lib/practice-sibling-prompts.js` and shared validators (`ld-gam-page-enrich-contract`, Sprint 38 / VPC). Obsolete overlay-only tests were rewritten or retargeted. Capability protection retained for selection forms, control-led justification, workload principles, editorial opening image, scatterplot structured specs, preamble/closure visual anchors, and no Construct Learning Sequence on Practice.

### Published resource lifecycle

Synthetic fixtures through `renderLearnerResourceFragment` / `renderLearnerPageHtml` confirm standalone and journey Practice pages use the dedicated renderer, materials and selection interactions, sequential navigation for preamble / activity / closure, optional visual anchors, withheld post-attempt regions, and polite disclosure announcement. Selection commitment restores disclosure after reload and clears with the draft. Exemplar-gallery browser evidence from §14 remains separate from these packaged-fragment checks. New suite: `tests/s109-m4-final-checks.test.js`. Retargeted: `tests/s104-c6-practice-publication-qa.test.js` (study-flow placement instead of Check moments).

### Native selection persistence

Checked selection state is part of `assessment_selection` draft state. Restore sets `data-assessment-checked="true"`; the shared runtime rehydrates feedback; disclosure sync opens only the associated withheld region. Clear sets checked to `"false"` and re-hides disclosure. Assessment Pack determinate behaviour is unchanged apart from the intentional rehydration.

### Regression

Passed: s109-m1–m4, s109-m4-final-checks, s104-c6 retargeted, s87 expository/interactive, s101 Practice identity/intake, s101e selection controls/adoption/C3 repair/DP visual affordances (retargeted), scatterplot reference lines, s105 Practice scatterplot publication (study-flow attached for live Practice render).

Baseline defects, reported separately and not remediated: s93 four `[object Object]` assertions; s107 two table-cell assertions; `tests/s105-lj-commission-workload-estimation.test.js` “Integrated performances…” advisory-warning assertion (workload estimator, not Practice presentation).

---

## 17. M5 educational acceptance and sprint closure (2026-12-10)

M5 educational acceptance is **complete**. [S109-D04](decisions.md#s109-d04--accept-m5-close-sprint-109) closes Sprint 109. [PB-FA-059](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-059--practice-architectural-simplification-and-editorial-coherence) is delivered.

### Educational acceptance

| Specimen / check | Result |
| ---------------- | ------ |
| Integrated Heteroscedasticity Learning Journey | **Accepted** |
| Questionnaire design Practice at 5 minutes | **Accepted** |
| Questionnaire design Practice at 15 minutes | **Accepted** |
| Questionnaire design Practice at 30 minutes | **Accepted** |
| Scaling of intellectual demand, scaffolding, independence, feedback, and reconsideration across those durations | **Demonstrated and accepted** |
| Prompt–validator contract corrections from §16 | **Accepted** |
| Editorial economy, Submit button styling, workspace paragraph formatting and spacing | **Accepted** |
| Standalone Practice educational acceptance | **Deliberately deferred** by the product owner; not a release blocker (`S109-AD-015`) |

### Closure regression

Established Sprint 109 pack (s109-m1–m5, s104-c6, s87-t005, s101 Practice identity/intake, s101e selection suites, scatterplot reference lines, s105 Practice scatterplot publication, s98 typography, s104-m2/m3 Practice): **144 passed, 0 failed.**

Closure-suite note: `tests/s105-practice-scatterplot-publication.test.js` assertion for the forbid-raw-SVG contract was aligned to the live sibling wording (`raw <svg>` / `GAM-SVG-01`). The contract prohibition was already present.

### Outstanding debt and future opportunities (preserved, not closed here)

| Item | Disposition |
| ---- | ----------- |
| [D-015](../../../development/governance/ARCHITECTURAL-DEBT.md#d-015--interactive-learning-sequence-study-flow-fidelity) | Remains open; Interactive-only |
| [PB-FA-025](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-025--duration-fidelity-learner-workload-budgeting) | Remains open; Sprint 109 QA note retained |
| [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence) | Remains open; Sprint 109 QA note retained |
| [PB-FA-030](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-030--practice-interaction-surfaces) | Open, unallocated |
| [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) | Reserved for the vibe coding day |
| [PB-FA-055](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-055--diagnostic-feedback-quality) | Open; Practice preserves capability inside choreography |
| `S109-AD-014` | No-materials single-response rule retained for later consideration |
| `S109-AD-015` | Standalone Practice educational acceptance deferred |
| Cross-resource reconsideration / constructed assessment | Future planning and commissioning; not confirmed as an architectural defect |

Baseline defects listed in §15 remain standing and were not remediated in this closure.
