# Sprint 107 — Plan

**Status:** **CLOSED — COMPLETE** — [S107-D04](decisions.md#s107-d04--accept-m3-close-sprint-107) accepted M3 and closed the sprint. Live acceptance is [M3-LIVE-ACCEPTANCE.md](M3-LIVE-ACCEPTANCE.md). Standalone live testing was waived (`S107-AD-001`). No word counts or formal timings were taken.  
**Sprint:** 107 — Situated Task v2  
**Backlog:** [PB-FA-032](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-032--situated-task-v2-migration--structured-progressive-capture-and-pipeline-alignment)  
**Date:** 2026-12-07  
**Baseline:** `3897183`

This plan applies the progressive-capture pattern already used for Learning Journey (Sprint 105) and, earlier, for Interactive, Practice, and Expository partial pages. Situated Task's intermediate stages are pedagogical design stages, as Learning Journey's are, so the sibling is `lib/learning-journey-assemble.js`, not a new framework and not an extension of the Interactive page-enrichment stage order.

## Approved clarifications (`S107-D02`)

1. Compactness applies to intermediate design artefacts and to generated scaffolding the page does not need. It does not impose word counts, and it does not constrain a learner-facing scenario, body of evidence, source material, or support that the task educationally needs.
2. Design Page is an editorial realisation stage. It composes the learner-facing page from decisions already made. The assembler copies those authoritative upstream decisions onto the published page and does not rewrite them.
3. Commissioned live acceptance uses one Situated Task that is both a Journal producer and a Journal consumer. Acceptance checks elicitation identity, runtime recording, and access to the earlier learner work.
4. New progressive Situated stages inherit Sprint 106 generation-failure recovery and diagnostics through the existing shared integration. There is no Situated-only recovery path.
5. Downstream invalidation, persistence, and reload follow the Sprint 105 progressive-capture pattern.
6. Existing legacy Situated Tasks and their published artefacts stay as stored. This sprint does not migrate or regenerate them.
7. Live acceptance records the word count of each generated capture. Where practical it also records generation time, as an indicative usability note. Generation time is not a pass/fail criterion.

---

## 1. Current pipeline

Newly authored Situated Tasks use five steps (`lib/first-class-workflow-family.js`, `SITUATED_TASK_STEPS`):

| Step | Canonical id | Stored output name | What the model is asked to produce |
| ---- | ------------ | ------------------ | ----------------------------------- |
| 1 Situation | `step_situated_situation` | `situated_situation` | A self-contained prose document headed `SITUATION` |
| 2 Activity | `step_situated_activity` | `situated_activity` | A self-contained prose document headed `ACTIVITY` |
| 3 Support | `step_situated_support` | `situated_support` | A self-contained prose document headed `SUPPORT` |
| 4 Learning Return | `step_situated_learning_return` | `situated_learning_return` | A self-contained prose document headed `LEARNING RETURN` |
| 5 Design Page | `step_design_page` | `situated_task_page` | One complete page JSON object |

Stages 1–4 have no capture schema. A non-empty paste is stored. Only Stage 5 is parsed and validated (`parseSituatedTaskDesignPageCaptureForStorage` → `validateSituatedTaskDesignPage`). Publication reads that Stage 5 object directly (`resolvePageForRenderOrAssembly`). There is no assembler, no `partialPageOutputs` flag, and no downstream invalidation when an earlier stage changes.

Continuity is the chat. Stage 1's template contains `{{ORIGINAL_BRIEF}}`. Stages 2–4 tell the model to treat earlier messages as authoritative and to write another self-contained document. Stage 5 tells the model not to ask for those documents again, then requires it to restate every educational decision inside `situated_learning`, write `sections[]`, specify record entries and their placement, and optionally commission section visuals and the editorial opening.

The family builder does not set input bindings between these steps, and Situated Task is excluded from the commission-context delivery used by other products (`isCommissionContextDeliveryStep` returns false for every Situated step). Commissioned work still reaches Stage 1, because `{{ORIGINAL_BRIEF}}` resolves through `composeSituatedTaskOriginalBrief`, which includes purpose, audience, source, constraints, allocated duration, commission specification, journey context, published titles, and educational dependencies when those are present. The Design Page does not receive that brief again. It receives the bring-forward block only (`isCommissionBringForwardOnlyStep`).

### 1.1 Where the verbosity comes from

Measured on `3897183` from the current prompt sources:

| Instruction | Words |
| ----------- | ----: |
| Situation prompt | 651 |
| Activity prompt | 479 |
| Support prompt | 411 |
| Learning Return prompt | 379 |
| **Stages 1–4 prompts** | **1,920** |
| Design Page prompt | 2,953 |
| of which the shared section-visual authoring block | 584 |
| Design Page copy guidance appended on Copy | 386 |
| **Fresh-copy instruction total, before the commission brief** | **5,259** |

The Design Page prompt is several times longer than the smallest valid page. `buildSituatedTaskDesignPageFixture({ withActionSupportVisual: true })` serialises to **615 words** of JSON. That fixture is a short three-section example, not a live generation. There is no stored Situated Task generation transcript in the repository, so this plan does not invent a "typical essay" length. The structural cost is still clear:

1. **Four unbounded prose documents.** Each prompt requires a self-contained analysis (seven numbered questions at Situation, eight at Activity). Nothing limits length, and nothing checks that the next stage can actually use the result.
2. **The conversation keeps all four documents.** Later prompts do not replace that context with a compact artefact. Latency grows with the chat, not only with the current prompt.
3. **Stage 5 re-authors the decisions.** `situated_learning` (purpose, activity, optional support keys, record, reconnection, entries) is typed again inside the page, together with `sections[]`, visuals, the editorial opening, and envelope boilerplate (`artifact_type`, `schema_version`, `activities: []`, `assembly_state`).
4. **The Design Page prompt teaches the whole contract every time.** Enactability rules, the JSON envelope, record-entry rules, the visual-affordance example, and the editorial-opening policy are one prompt, whether or not this task needs a figure.
5. **Failure is late.** An invalid page is rejected only at Stage 5, after the prose stages have already been accepted. Recovery (Sprint 106) can open on that Design Page failure; it cannot validate Stages 1–4 because they have no schema.
6. **Duplicated guidance.** Stage prompts and the Design Page prompt both explain product boundaries, duration, handoff, and "do not produce the Design Page yet" / "do not redesign the activity".

What is not waste, and must remain model work: the educational decisions themselves, the learner-facing section prose, whether a section figure is warranted, the editorial opening, and where each record entry sits relative to those sections.

---

## 2. Proposed v2 pipeline

New Situated Task workflows (standalone Create and Learning Journey commission) set `progressive_capture_version: "s107_v1"` on the delivery seed and `outputSpec.partialPageOutputs` / `progressiveCaptureVersion` the same way Learning Journey sets `s105_v1`. Stored workflows without that flag stay on the current path.

```text
Situation JSON ──► Activity JSON ──► Support JSON ──► Learning Return JSON
                                                              │
                                                              ▼
                         Design Page partial (learner-facing only)
                                                              │
                                                              ▼
                    situated-task-assemble.js  →  published page
```

Each stage returns one fenced JSON object and the existing runner footer. Accepted captures are the authority for later stages. The handoff injected into a later prompt is a short anchor list built from those captures (the Learning Journey `buildAuthoritativeStageHandoffSection` pattern), not a dump of the upstream JSON and not a request to re-read the chat.

| Stage | Owns | Does not own |
| ----- | ---- | ------------ |
| **1 Situation** | Why situated activity is the learning vehicle; who the learners are; the authentic opportunity; constraints, including authoritative duration when present; product fit; whether this task depends on earlier learner work | The undertaking, support, record entries, learner-facing sections |
| **2 Activity** | What the learner actually does, the circumstances, the scope, and what judgement stays with the learner | Restating the Situation analysis; support scheme; record; sections |
| **3 Support** | Only the support this activity needs, using the existing optional keys, and an explicit list of supports that are intentionally absent | Redesigning the activity; learner-facing prose |
| **4 Learning Return** | What must survive, how much recording is proportionate, where that learning goes next and how it is used, and the record entries (identity, order, label, prompt, and any producer binding) | Section prose; `placement` (section ids do not exist yet) |
| **5 Design Page** | Editorial realisation only: learner-facing `title` and `sections[]`; editorial opening; optional section visuals; placement of existing entries against section ids | Any field owned above. Emitting a full `situated_learning` object, or a full record entry, is rejected. This stage does not redesign the task |

**Product fit** stays the Stage 1 stop that already exists in prose. The structured field is `product_fit`: `situated_task`, or a sibling product when the brief's centre of gravity is Expository, Interactive, or Assessment Pack, with a short reason. Downstream stages do not accept a capture while Stage 1 says this is not a Situated Task. That is the current "state that clearly and stop" rule, made checkable. It does not add a product router.

**Recording mode** stays the current rule. An entry with `placement.after_section_id` is embedded after that section. An entry without placement is consolidated. A mixture is hybrid. No new mode enum.

**Workload.** Duration remains a constraint in the stage prompts that already carry it (Situation, Activity, Support, Learning Return), in shorter stage-specific sentences. The numeric advisory stays `lib/situated-task-workload-feasibility-adapter.js`, run on the **assembled** page, non-blocking, without a new estimator. Section reading load cannot be assessed before `sections[]` exist, so this sprint does not add an earlier adapter.

**Visuals.** Section figures stay optional and stay on the shared section-scoped visual-affordance contract, authored only at Design Page. The shared authoring helper remains the source of those lines. Stages 1–4 do not receive it. The Design Page prompt should introduce that block as the contract to use when a figure is warranted, not as material the model must satisfy on every task. The editorial opening stays a separate page-root decision, always emitted, generate by default, skip only in the exceptional case the current prompt already allows. Choosing which openings the journey shell displays is [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) and is out of scope.

---

## 3. Artefact contracts and deterministic assembly

### 3.1 Stage artefacts

Stages 1–4 use one envelope, following `learning_journey_stage`:

- `artifact_type: "situated_task_stage"`
- `schema_version: "1.0.0"`
- `stage`: `situation` | `activity` | `support` | `learning_return`

Stage 5's **capture** is a thin partial, not the published page:

- `artifact_type: "page"`
- `schema_version: "2.0.0"`
- owned keys only: `title`, `sections`, `editorial_opening_image`, optional visual-planning keys, `record_placement`, `assembly_state`
- `record_placement` is `{ entry_id, after_section_id? }[]`. `entry_id` must already exist on the Stage 4 capture. `after_section_id`, when present, must be a `sections[].section_id` on this partial. Omitting an entry from the list leaves it consolidated.

The **published** page remains the current contract: `artifact_type: "page"`, `schema_version: "2.0.0"`, no page-level `product_id`, `activities: []`, `sections[]`, `situated_learning`, `assembly_state`, optional visuals, `editorial_opening_image`. `validateSituatedTaskDesignPage` remains the gate for that published object. Stage validators are new and check only the stage they own.

### 3.2 Who types what

| Published field | Written by |
| --------------- | ---------- |
| `artifact_type`, `schema_version`, `activities: []` | Assembler, as constants |
| `assembly_state` (`current_stage: design_page`, `enriched_by` listing the contributing stages, `calls_model: true`) | Assembler |
| `situated_learning.purpose` | Stage 1, copied |
| `situated_learning.activity` | Stage 2, copied |
| Optional support keys (`boundaries`, `attention`, `adaptation`, `social_configuration`, `stopping`, and the record-side `record_distinctions` / `record_depth` when Stage 4 judges them relevant) | Stage 3 for the five support keys; Stage 4 for the two record keys. Empty values are omitted, as the current validator requires |
| `situated_learning.record.retain` and `record.entries[]` without placement | Stage 4, copied |
| `entry.placement` | Assembler, from Stage 5 `record_placement` |
| `situated_learning.reconnection` | Stage 4, copied |
| `entry.artefact` | Stage 4, copied. Stage 5 cannot add, drop, or rename `elicitation_id` |
| `title`, `sections[]` | Stage 5 |
| `editorial_opening_image` | Stage 5 |
| `visual_affordance_schema_version`, `activities_visual_review`, `visual_affordances` | Stage 5, omitted when no section figure is warranted |

A Stage 5 partial that contains `situated_learning`, `activities` with any row, `product_id`, `commissions`, or `page_synthesis` fails closed. The assembler does not merge those fields in.

Assembly lives in a new `lib/situated-task-assemble.js`, invoked from the Situated branch of `resolvePageForRenderOrAssembly` when the workflow is progressive. That mirrors `lib/learning-journey-assemble.js`. Interactive `STAGE_ORDER` in `lib/page-vnext-assemble.js` stays untouched: those stages enrich a page shell, and these stages do not.

Publication requires all five captures valid and current. A stale downstream capture is not assembled.

### 3.3 Journal producer and consumer — preserved, not redesigned

Reviewed against the current code. Both contracts already have a home. This sprint keeps them.

**Producer (what this task elicits).**

- The journey lists required elicitations on the commission seed as `required_learner_artefacts` (`listRequiredLearnerArtefactsForCommission`: Journal entries and downstream `artefact_references`, deduplicated).
- A Situated Task declares each one on the matching record entry as `artefact: { elicitation_id, response_kind: "constructed_text" }`. The id spelling and case are exact. Ordinary process notes omit `artefact`.
- `validateSituatedTaskDesignPage(page, { requiredLearnerArtefacts })` already fails closed when a required id is missing, and rejects any `response_kind` other than `constructed_text`.
- The record renderer already mounts `learner-constructed-{elicitationId}` from that binding. The shell and Journal already consume `{commission_id}.{elicitation_id}`.

That is the contract. This sprint does not move Situated producers onto Practice `response_fulfilment` or onto Expository `learner_artefacts.produces`. The validator's existing read of `learner_artefacts.produces` stays a compatibility read only.

Because Stage 4 will own the entries, the existing composer `composeCommissionedLearnerArtefactProducerInstruction` is attached to **Stage 4**, not rewritten. It already has the Situated wording (exact `elicitation_id`, `constructed_text`, no extra ids). Today that composer is only appended from `applyCommissionedOriginalBriefDelivery` when `isCommissionLearnerFacingCopyStep` is true, and that function returns false for every Situated step, so the exact id list is not currently injected. The Design Page prompt describes the shape in general. [PB-FA-046](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-046--situated-task-producer-side-artefact-elicitation-guidance) recorded that this was left in place because live commissioning still produced the artefact. Attaching the existing composer to the stage that now authors the entries is that same declaration, in the same shape. The assembled page is what the validator and the renderer read. Stage 5 may place entries and must not rewrite the binding.

On the progressive path, acceptance of the assembled page passes `requiredLearnerArtefacts` into the validator that already implements the check. The current storage parser calls the validator without that option; this sprint does not change that call for **legacy** monolithic pages.

**Consumer (earlier learner work this task uses).**

- Incoming references stay inside the Stage 1 brief (`composeSituatedTaskOriginalBrief`: commission specification, journey context, educational dependencies, published titles). [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows) is the home for a later structured intake. This sprint does not add one.
- Stage 1 records the educational decision it already has to make: no prior learner work, or prior learner work identified by published title (or a generic reference when no title directory is supplied) and how this task uses it. That note is an anchor for Stage 2 and for Design Page prose. It is not a new artefact id.
- Learner-facing bring-forward stays `composeCommissionedLearnerFacingBringForwardInstruction`, on the Design Page, which is still the stage that writes learner-facing prose. The Situated-specific rules stay: once, inside the section that introduces what the learner does now; no stand-alone "have available" section; published titles; no delivery mechanics.
- The assembled shell's injection of earlier learner work is unchanged.

### 3.4 Invalidation, persistence, and reload

M2 follows the Sprint 105 progressive-capture lifecycle, using the same behaviour Learning Journey already has: editing or replacing an accepted upstream stage clears later captures, their completion flags, the assembled snapshot, and the workload warning on the Design Page step, and tells the author to re-run those steps. Reload revalidates the stored stage captures and does not resurrect a cleared downstream stage. Diagnostic history from Sprint 106 is not purged by that clear. An invalid paste on a progressive Situated stage is not durably accepted. That does not change other families and does not close [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance). Legacy monolithic Situated Tasks, including their published pages, keep their current persistence and are not migrated.

### 3.5 Recovery

When M2 makes the new stages storeable captures, they use the shared Sprint 106 recovery and diagnostics path already used by other capture-producing steps. No Situated-specific recovery module, prompt rewriter, or diagnostic store.

---

## 4. Standalone and commissioned routes

One stage topology for both. The difference is whether `readWorkflowCommissionContext` has commission context, which is already how the brief is chosen.

| | Standalone | Commissioned |
| --- | --- | --- |
| Stage 1 brief | Author focus, audience, source, constraints | The same, plus specification, journey context, dependencies, published titles, and allocated minutes when present |
| Prior learner work | Stage 1 `handoff.kind` is `none`. The page establishes what the learner needs | Stage 1 may record an explicit prior-work handoff. Stage 2 designs this task as using that work, not as redoing it. Design Page writes the bring-forward once |
| Producer binding | No `required_learner_artefacts`. Entries omit `artefact` unless the design genuinely needs a shared contribution, which a standalone task does not invent | Stage 4 binds each required `elicitation_id` on the matching entry |
| Duration | Author constraints only, as today | Authoritative commissioned minutes stay a design constraint. The adapter still compares the assembled page with that allocation |
| Publication | Standalone learner package from the assembled page | Same page contract inside the journey shell. Commission intake is unchanged |

Existing commissioned and standalone workflows without `s107_v1`, and every Situated page already published from them, continue to publish from the stored monolithic Design Page. They are not migrated and not regenerated. The Northbridge exemplar is in that set.

---

## 5. Comparison of generation size

Two different quantities are easy to conflate. The **published page** of a short task does not shrink by an order of magnitude: the learner still needs the task prose. What shrinks is **what the model must write and re-write**, and **what it must read**, before that page exists.

### 5.1 Measured now

Instruction sizes are in §1.1. In addition, the built-in Design Page fixture with one section visual is **615 words** of JSON. Under the current pipeline the model must emit that whole object at Stage 5, after four prose documents that the fixture does not contain. No live Situated Task transcript is in the repository, so those four documents are not given a word count here. The first live pair in M3 records them for the legacy path only if a legacy run is deliberately kept for comparison; the acceptance runs themselves are progressive.

### 5.2 Same fixture, split by the proposed ownership

Encoding that fixture's decisions as five captures (the fixture plus two short support sentences so Stage 3 is non-empty) produces:

| Capture | Words of JSON |
| ------- | ------------: |
| Stage 1 Situation | 60 |
| Stage 2 Activity | 72 |
| Stage 3 Support | 26 |
| Stage 4 Learning Return, including four record entries | 138 |
| Stage 5 learner-facing partial, including one visual | 435 |
| **Model-authored total** | **731** |
| Assembled page (the published object) | 628 |
| of which `situated_learning`, copied rather than retyped | 228 |

731 is larger than 628 because each stage has its own small envelope. That is expected, and it is not the saving. The saving on this fixture is the **absence of four prose documents**, and Stage 5 no longer retypes the 228 words of `situated_learning` or the constant envelope. On a real task the prose documents are the large term; the stage JSON grows only with the decisions, and the Design Page JSON grows only with learner-facing prose and any figure brief.

### 5.3 What M3 will record

For one standalone task and one commissioned task, record the word count of each accepted capture and of the assembled page. Where the generation session makes it practical, also record how long generation took. That time is an indicative usability note for review. It is not a threshold the run must beat. No acceptance check caps the length of a scenario, a body of evidence, source material, learner-facing support, or section prose. The plan is off if Stage 5 still contains `situated_learning`, or if any stage's accepted capture is a prose essay with a JSON fence around it. Prompt review checks that each stage prompt states that stage's job and schema, and that the Design Page prompt no longer teaches the fields the assembler copies. The 1,920 + 2,953 word prompt baseline is the comparison point for that review, not a budget for learner-facing content.

---

## 6. Milestones

Each milestone stops for review. `S107-D02` authorises M1 only.

| Milestone | Delivers | Does not deliver |
| --------- | -------- | ---------------- |
| **107A** | This plan, approved with the clarifications above. | Further architectural investigation. |
| **M1** | Stage schemas and validators; `lib/situated-task-assemble.js`; legacy dual-read inside that library; fixture tests that assemble a published page, copy upstream decisions unchanged, and reject foreign fields. The family flag stays **off**, so Create, commission, and stored workflows are unchanged. | Prompts, app.js wiring, invalidation, recovery wiring, live generation. |
| **M2** | Stage prompts and compact handoff; producer composer attached to Stage 4; bring-forward left on Design Page; Sprint 105 invalidation, persistence, and reload; Sprint 106 shared recovery on the new capture steps; flag **on** for new Create and new commission intake. | Live acceptance, shell image orchestration, other families, a Situated-specific recovery path. |
| **M3** | Focused automated regression, then one standalone live generation and one commissioned live generation. The commissioned task is both Journal producer and consumer. Record the size and indicative timing notes from §5.3. | Northbridge regeneration, PB-FA-047, PB-FA-049. |

---

## 7. Regression and live acceptance

### 7.1 Automated

- New stage validators accept a minimal valid capture and reject missing required fields, empty optional keys that should have been omitted, duplicate entry ids, and a non-`constructed_text` artefact.
- Assembler copies owned fields, applies placement only for known entry ids and known section ids, forces `activities: []`, and rejects a Design Page partial that includes `situated_learning` or a populated `activities` array.
- Assembled page passes the existing `validateSituatedTaskDesignPage`, including the required-elicitation option when the commission seed lists one.
- A commissioned producer fixture binds `learner-constructed-{elicitationId}` exactly as `tests/s104-artefact-contract-f01-f02.test.js` already expects. No new producer shape.
- Bring-forward copy rules used by `tests/s104-situated-bring-forward-parity.test.js` still hold for the Design Page prompt.
- Legacy workflow with a monolithic Design Page and no `s107_v1` flag still publishes that page and does not require stage JSON.
- Editing Stage 2 on a progressive workflow clears Stages 3–5 and does not publish the previous assembly.
- Workload advisory still runs on the assembled page and still does not block acceptance.
- An invalid progressive stage paste is not stored as the accepted capture. A legacy Situated paste keeps today's persistence behaviour.
- Interactive, Practice, Expository, Assessment Pack, and Learning Journey stage orders and assemblers are not modified. Their existing focused suites stay green.
- Sprint 106 recovery still opens for a Situated capture step that fails validation, through the shared recovery integration, and a rejected paste is still not treated as an accepted capture. M2 does not add a Situated-only recovery path.

### 7.2 Live

Two new generations, after M2 is accepted. Not the Northbridge exemplar.

1. **Standalone.** A Situated Task whose learning is the activity itself (investigation, observation, or an equivalent authentic undertaking). Confirm: the page reads as the task; support stays subordinate; recording is present only where it has an educational reason, in embedded, consolidated, or hybrid form as the design warrants; `activities` is empty; no Interactive worksheet replaces the doing; the editorial opening is commissioned; a section figure appears only if it helps the learner act.
2. **Commissioned**, inside a small Learning Journey that is not Northbridge. The same Situated Task both uses an earlier learner artefact and produces a declared one. Confirm: the earlier work is named by published title and is available to the learner at runtime; the produced artefact's `elicitation_id` matches the journey declaration exactly; the record surface accepts the learner's own wording under that id; the Journal or the later consumer can read that artefact; duration advice, if any, is advisory.

Both runs record the per-stage word counts from §5.3, and generation time where practical. Educational judgement of the task (authentic activity, learner-owned enactment, disciplinary sense, and whatever scenario, evidence, or support the task needs) is part of acceptance. A shorter capture is not, by itself, a better result.

### 7.3 Explicitly not acceptance criteria

- Which decorative opening the journey shell prefers when both the journey and the component commission one ([PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration)).
- Structured `artefact_references` on child intake ([PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows)).
- Closing the non-LJ persistence inconsistency ([PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance)).
- Regenerating or editing the accepted Northbridge journey.
