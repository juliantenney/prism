# Sprint 108 — Plan (M1)

**Status:** **M5 LIVE ACCEPTANCE UNDERWAY.** [S108-D10](decisions.md#s108-d10--accept-the-overview-and-presentation-refinements) accepts the overview and presentation refinements. The review ZIP export is the next increment. M1–M4 are accepted. Closure has not started.  
**Sprint:** 108 — Learning Journey Phase Preservation and Realisation  
**Backlog:** [PB-FA-050](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-050--learning-journey-phase-preservation-and-realisation)  
**Date:** 2026-12-07  
**Intended completion:** Tuesday 8 December 2026  
**Baseline:** `c67c13f93d1fb14044754efa40adb17c33fc22e9`

This plan is the M1 deliverable: architectural recommendations, the data contract, presentation rules, and acceptance criteria. [S108-D02](decisions.md#s108-d02--accept-m1-with-clarifications-authorise-m2) accepted it with three clarifications, which this text now uses. M2 implements preservation, projection, the Stage 2 prompt refinement, and tests. [S108-D03](decisions.md#s108-d03--accept-m2-authorise-m3-keep-constituent-presentation-out-of-scope) accepted M2. [S108-D04](decisions.md#s108-d04--accept-m3-add-learner-open-before-live-acceptance) accepted M3. [S108-D05](decisions.md#s108-d05--accept-learner-open-as-m4-move-live-acceptance-to-m5) accepts learner Open as M4 and moves live acceptance to M5. [S108-D06](decisions.md#s108-d06--accept-m4-authorise-m5-live-acceptance) accepts M4. [S108-D07](decisions.md#s108-d07--overnight-checkpoint-during-m5-live-acceptance) records that Political Economy has been opened. [S108-D08](decisions.md#s108-d08--agree-the-learner-run-disclosure-refinement) agrees the learner run-disclosure refinement. Northbridge and final duration confirmation remain. Closure has not started.

The read-only assessment completed on 2026-12-07, after `c67c13f`, established that phases can be projected from stored stage captures without a new generation. This plan keeps that conclusion. It supersedes the assessment's sidebar treatment (a phase title repeated on every component) with collapsible groups, and it supersedes the suggestion to allow an empty phase list. A single phase remains valid and renders as the current flat journey.

---

## 1. What the pipeline already does

Progressive Learning Journey workflows (`s105_v1`) store five stage captures. Publication rebuilds the page from those captures in `assembleLearningJourneyPageFromPartials`. There is no model call on that path.

| Stage | Owns | Phase relationship |
| ----- | ---- | ------------------ |
| 1 Requirements | Journey minutes, outcomes, profile, purpose | No phases |
| 2 Progression | `developmental_phases[]`: `phase_id`, `title`, optional `constituent_id`, `purpose`, `indicative_minutes`, `scaffolding_and_evidence`, `dependencies` | Authoritative phases. The array must be non-empty. Phase ids are unique. Phase minutes are positive integers and must sum to the Stage 1 journey total. Nothing caps the count, the names, or how many components later sit in a phase |
| 3 Elements | One `phase_id` per element, plus the element's own `indicative_minutes` | Every element names a known phase. Element minutes inside a phase must sum to that phase's Stage 2 budget. Every phase must have at least one element |
| 4 Commissions | `element_ids`, `order`, `allocated_minutes`, `section_id`, `dependencies`, `artefact_references` | A commission has no phase id. It must name at least one known element. Every element must be named by at least one commission. The same element id is not rejected if two commissions both list it |
| 5 Design Page | Learner-facing `title`, `sections[]`, editorial opening, journal framing | Forbidden from emitting `developmental_phases`, `journey_structure`, `elements`, or commissions. Allowed `learning_journey` keys on the partial are `design_intent` and `journal` only |

Assembly copies commissions in `order` and drops `element_ids`. The published page keeps `sections`, `commissions`, and `learning_journey` (`allocated_minutes`, `design_intent`, `continuity`, `journal`). The final-page validator rejects a top-level field named `journey`, `elements`, or `rationale`. It does not reject an added object under `learning_journey`.

The Stage 2 prompt currently tells the model to sequence phases along a named pattern: orientation and grounding, guided practice, retrieval and revisiting, transfer and evidence, consolidation. Those words are examples in prose, not a schema enum. They still prescribe a shape. The schema itself does not.

Authoring preview (`buildLearningJourneyCommissioningPreviewHtml`) walks sections in order: journey introduction, then one experience per commission, with that experience's exposition and one set of commissioning controls. The published overview lists each commission once, with its title as a `data-lj-nav-id` button, its indicative duration, and its existing introduction behind disclosure. Introductions start open at 12 components or fewer and closed above that. The sidebar lists Overview, then one button per commission using the same navigation id, then the journal in its own block. `showResource` is the only navigation mechanism.

Northbridge (accepted 90-minute exemplar) and Political Economy (30-hour, 50-component module) were both generated through this five-stage path in Sprint 105. Their stage captures, if still stored on the workflows, are sufficient for a later republication to project phases. The captures are not in the repository. An assembled page whose captures have been cleared, a legacy monolithic journey, and HTML that has already been exported cannot recover phases. Prose must not be parsed to replace them.

---

## 2. Architectural recommendations

These are proposals. Accepting M1 accepts them.

### R1 — Keep the non-empty phase contract, and treat one phase as ungrouped

`developmental_phases` stays a non-empty array. An empty list remains invalid. Stage 2 expresses "this journey should not be subdivided" by emitting exactly one phase whose title and purpose describe the journey as a whole. The model chooses that title. PRISM does not supply a required name.

Presentation of a recoverable record with exactly one phase is the current flat authoring preview, the current flat overview, and the current flat sidebar. The phase is still preserved on the page. It is not rendered as a group, because a single group would repeat the journey.

This avoids a schema change, leaves every stored Stage 2 capture valid, and still lets Stage 2 decide that subdivision is not educationally appropriate.

### R2 — Ask Stage 2 to judge subdivision, and stop prescribing a phase pattern

M2 revises the Stage 2 prompt only. The stage is asked to decide whether subdivision into meaningful phases is educationally appropriate for this journey, these learners, and this duration. Phases are warranted when they mark a real change in what learners are doing, the support they need, or the evidence they produce. When they are not warranted, the capture contains exactly one phase.

The prompt no longer offers a canonical sequence of phase types, a teaching-week pattern, a phase count, or a distribution of components. Minute reconciliation, unique `phase_id` values, and dependencies on earlier phase ids stay. The sample object may continue to show one phase. That sample is a shape, not a required design.

Stage 3 and Stage 4 prompts stay as they are, apart from any sentence that would still tell the model to follow the removed pattern. Stage 3 continues to require a `phase_id` on every element. No new validation error is added. No second model call is added. Existing Northbridge and Political Economy captures are not regenerated to exercise the prompt. An automated assertion on the prompt text is the check.

### R3 — The assembler owns the projection

`assembleLearningJourneyPageFromPartials` builds `learning_journey.phase_realisation` from Stages 2, 3, and 4 after those stages have validated. Stage 5 cannot emit it. A Stage 5 partial that contains it fails closed. The final page schema version stays `2.0.0`.

The projection is a copy and a grouping. It does not invent phases, rename them, split commissions, or move components.

### R4 — Missing phase information stays flat

Render the grouped presentation only when `phase_realisation.presentation` is `grouped`. Any other page — no object, a legacy monolithic page, a cleared run, an export that predates republication — uses the current markup in all three views. Renderers do not infer phases from titles, week words, or section prose.

Republication of a progressive workflow that still holds its five current stage captures is the recovery path. Already exported HTML changes only when it is exported again after that republication.

### R5 — Preservation and presentation are different selections

The preserved object holds the design record: purpose, scaffolding and evidence, phase dependencies, the Stage 2 indicative budget, element ids, and each commission's phase membership.

Learner-facing views select a subset: phase titles, run-level commissioned study time, and the components already shown. Purpose, scaffolding, phase ids, element ids, constituent ids, and the Stage 2 budget stay off the learner overview and off the sidebar.

The authoring preview selects a larger subset: headings, purposes, the phase budget, the commissioned study time, and the associated components with their existing commissioning controls. Scaffolding and evidence stay in the preserved object and are not added to the preview in this sprint.

### R6 — A component is a commission, and it appears once

Membership is a property of the commission, derived from the phases of its elements. The commission keeps its `order`, its `section_id`, its `dependencies`, its `artefact_references`, and its single `data-lj-nav-id` (the commission id). Overview, sidebar, and authoring each show that control once. Collapsing a group hides it. It does not create a second control and it does not remove the commission from the sequence.

Phase dependencies and commission dependencies are preserved. Nothing in the shell reads them as a lock, a prerequisite gate, or a completion rule.

### R7 — Group by sequence runs, so cross-phase and non-contiguous membership stay in order

A **run** is a maximal contiguous span of commissions whose phase-id tuple is identical. The tuple is the commission's phase ids, unique, in Stage 2 order.

Walk commissions in `order`:

- a commission whose elements all share one phase has a one-id tuple;
- a commission whose elements come from more than one phase is cross-phase and has a longer tuple;
- when the next commission's tuple differs, the current run closes and a new run opens.

A phase that appears, yields to another tuple, and appears again produces two runs. The later run is the same phase resumed. Components are not pulled forward to sit together, and intervening components are not placed inside the wrong group.

A cross-phase commission is not copied under each of its phases, and it is not forced into one of them. It occupies the run for its own tuple, in the position its `order` already gives it. Its navigation control is the one button it already has.

Overview and the journal stay outside runs. Overview remains the first sidebar destination. The journal remains in its existing journal block. An optional closing section in the authoring preview stays after the last experience and is not wrapped in a phase.

### R8 — Stage 2 budgets and commissioned durations are different numbers

Stage 2 `indicative_minutes` is a design budget for a phase. It sums to the journey total across phases. Element minutes inside a phase reconcile to that budget.

Stage 4 `allocated_minutes` is the duration of a commissioned component. Those minutes also sum to the journey total. A cross-phase commission has one duration covering elements from several phases.

Those two totals describe the same journey from two design stages. They are not added together. A cross-phase commission's minutes are counted in exactly one run. They are not added to each phase the commission touches, and they are not divided among those phases.

The author sees each phase's Stage 2 budget once, on the run that introduces that phase (`introduced_phase_ids`). When the introducing run is cross-phase, each newly introduced phase keeps its own budget line. That line is distinct from the run's commissioned study time (`S108-D02` C2).

Learner-facing phase study time is the sum of `allocated_minutes` for the commissions in that run, formatted with the existing indicative-duration helper. The Stage 2 budget is not shown to learners. The journey-level suggested study time stays the figure the overview already shows.

Because each commission is in exactly one run, the run totals partition the journey total.

### R9 — Constituent journeys are preserved and not given a new navigation tier

When Stage 2 `journey_structure.mode` is `constituent`, each phase's `constituent_id` is copied onto the preserved phase. [S108-D03](decisions.md#s108-d03--accept-m2-authorise-m3-keep-constituent-presentation-out-of-scope) keeps that id and excludes constituent titles and constituent-level presentation from this sprint. Authoring headings, the published overview, and the sidebar use phase titles only. Live acceptance does not depend on constituent mode; an automated fixture covers the preserved field.

### R10 — Run disclosures are presentation preferences

A grouped overview and the contents list each use one native `details` disclosure per stored run. On a first visit the first run is open and the remaining runs are closed. Several runs may stay open at the same time.

Opening an overview run shows that run's component titles, suggested study times, and complete editorial introductions. Component introductions are not separate disclosures. There is no Expand all or Collapse all control. The journey introduction, editorial image, and journey-level suggested study time stay outside the run disclosures.

The contents list keeps its existing buttons and navigation. Its first-visit default matches the overview. Navigating to a component in a closed contents group still opens that group. Opening or closing a group in one view does not change the other view.

Each view stores its open and closed runs in `localStorage`, scoped to that Learning Journey, with preview and published shells kept separate. The stored record uses the run id. A saved fully closed set is restored. A missing, invalid, or unavailable store falls back to the first-run-open default. These preferences are display preferences. They are not learner records, and they are separate from the session preference for the contents rail.

A disclosure summary does not carry `data-lj-nav-id` and does not call `showResource`.

A single-phase journey, and a journey with no phase projection, shows the complete editorial narrative without disclosure controls. Its contents list stays flat.

[S108-D08](decisions.md#s108-d08--agree-the-learner-run-disclosure-refinement) records this refinement. It replaces the earlier 12-component introduction threshold.

---

## 3. Proposed data contract

Added only by the assembler, under the existing `learning_journey` object. Absent on any page that was not assembled from current progressive captures.

```json
{
  "learning_journey": {
    "allocated_minutes": 1800,
    "design_intent": "…",
    "continuity": "…",
    "journal": {},
    "phase_realisation": {
      "schema_version": "1.0.0",
      "presentation": "grouped",
      "phases": [
        {
          "phase_id": "P1",
          "order": 1,
          "title": "Establishing the problem",
          "purpose": "Learners can distinguish the claim from the evidence.",
          "indicative_minutes": 600,
          "scaffolding_and_evidence": "Worked cases, then a short independent judgement.",
          "dependencies": [],
          "constituent_id": ""
        }
      ],
      "components": [
        {
          "commission_id": "C2",
          "order": 2,
          "element_ids": ["E2", "E3"],
          "phase_ids": ["P1", "P2"],
          "allocated_minutes": 90,
          "cross_phase": true
        }
      ],
      "runs": [
        {
          "run_id": "run-1",
          "phase_ids": ["P1"],
          "commission_ids": ["C1"],
          "commissioned_minutes": 40,
          "introduced_phase_ids": ["P1"],
          "resumed": false
        }
      ]
    }
  }
}
```

| Field | Rule |
| ----- | ---- |
| `schema_version` | `"1.0.0"`. The page schema version stays `"2.0.0"` |
| `presentation` | `"flat"` when `phases.length` is 1. `"grouped"` when `phases.length` is greater than 1. Renderers obey this field |
| `phases[]` | Stage 2 order. `order` is 1-based in that array. `indicative_minutes` is the Stage 2 budget, copied. `dependencies` is normalised to an array of phase id strings. `constituent_id` is an empty string when the journey is `single` |
| `components[]` | One entry per commission, in commission `order`. `element_ids` stay in the order Stage 4 declared. `phase_ids` are the unique phases of those elements, sorted in Stage 2 order. `cross_phase` is true when `phase_ids.length` is greater than 1. `allocated_minutes` is the commission duration |
| `runs[]` | Produced by the walk in R7. `run_id` is `run-1`, `run-2`, … in walk order. `commissioned_minutes` is the sum of those commissions' `allocated_minutes`. `introduced_phase_ids` lists the phases in this run that have not appeared in any earlier run, in Stage 2 order. A cross-phase run can introduce one or more of its phases. `resumed` is true exactly when `introduced_phase_ids` is empty (`S108-D02` C1) |

`purpose` and `scaffolding_and_evidence` are copied verbatim. They are design text. Learner renderers do not display them.

The assembler checks two invariants and fails the projection if either is false, which fails assembly of that progressive workflow:

1. Every commission id appears in exactly one run, in the same order as `commissions[]`.
2. The sum of `runs[].commissioned_minutes` equals the sum of `commissions[].allocated_minutes`.

A mismatch between a phase's Stage 2 budget and the commissioned minutes of runs that mention that phase is expected when a cross-phase commission carries some of the phase's elements. It is not an assembly error. Both numbers are kept.

Stage 5's allowed `learning_journey` keys remain `design_intent` and `journal`. The published-page validator accepts `phase_realisation` and does not require it. Top-level `journey`, `elements`, and `rationale` stay forbidden, so this object is not placed there.

### 3.1 Worked membership

Phases in order: P1 Establishing the problem, P2 Testing the claim, P3 Judgement.

| Commission | Elements | Tuple | Run |
| ---------- | -------- | ----- | --- |
| C1 | E1 in P1 | P1 | run-1 introduces P1. `resumed: false` |
| C2 | E2 in P1, E3 in P2 | P1, P2 | run-2 introduces P2 only. `resumed: false` |
| C3 | E4 in P2 | P2 | run-3 introduces nothing. `resumed: true` |
| C4 | E5 in P1 | P1 | run-4 introduces nothing. `resumed: true` |
| C5 | E6 in P3 | P3 | run-5 introduces P3. `resumed: false` |

C2's minutes are counted only in run-2. They are not added to run-1 or run-3, and they are not split between P1 and P2. C4 stays after C3. P1 is not rearranged into a single block. The sidebar and the overview follow run-1 … run-5, which is the same commission order as today.

P1's Stage 2 budget is shown to the author on run-1, because that run introduces P1. P2's budget is shown once on run-2, the cross-phase run that first includes P2, as P2's own budget. It is not added to run-2's commissioned minutes. Run-3 and run-4 are resumed, so they show commissioned study time only.

---

## 4. Presentation rules

Apply only when `presentation` is `grouped`. When `presentation` is `flat`, or the object is absent, the three views stay byte-for-byte equivalent in structure to the current markup: same headings, same controls, same disclosure threshold.

Visible text uses phase titles. `phase_id`, `element_id`, `commission_id`, and `constituent_id` are not shown to learners. A `data-lj-phase-ids` attribute on a group is available for tests.

### 4.1 Authoring preview

The preview remains a commissioning surface. Product labels, status, and Create or Open controls stay on each commission, once.

Before the journey introduction, nothing about phases is inserted. After the introduction, experiences are wrapped by run:

| Run | What the author sees |
| --- | -------------------- |
| Run that introduces one or more phases (`introduced_phase_ids` non-empty) | The run heading, then, for each phase in `introduced_phase_ids`, that phase's purpose and a line labelled **Phase budget** from that phase's own `indicative_minutes`. Then one line labelled **Commissioned study time** from the run's `commissioned_minutes`. Then the existing experience blocks. A cross-phase run uses the joined phase titles as its heading and shows a separate budget for each phase it introduces. Those budgets are not added together and are not a split of the commissioned total |
| Resumed run (`resumed: true`) | The same heading rules, with visually hidden text "continued". Commissioned study time for this run only. Purposes and phase budgets are not repeated, because every phase in the run was introduced earlier. This includes an exclusive run of a phase whose first appearance was inside a cross-phase run |

Each duration line carries `data-duration-minutes` with the integer it formats, so the budget and the commissioned total can be told apart in tests. The two figures are never added into a third total.

`constituent_id` stays on the preserved record and is not shown. [S108-D03](decisions.md#s108-d03--accept-m2-authorise-m3-keep-constituent-presentation-out-of-scope) excludes constituent titles and any constituent-level line from authoring and from learner views.

Experience headings inside a grouped preview move down one level so the phase heading is the parent. In the flat preview, experience headings stay at their current level.

### 4.2 Published overview

The journey introduction, the editorial image, and the journey-level suggested study time stay visible above the component list.

For a grouped journey, each stored run is a native disclosure. The first run starts open. The others start closed. Opening a run shows every component in that run: its title button, its suggested study time, and its complete editorial introduction. A resumed run keeps the visually hidden "continued". A cross-phase run uses the joined phase titles. Several runs may stay open together.

Purpose, scaffolding, phase budget, product names, commissioning status, and authoring controls are not shown.

Heading outline when grouped: the overview title stays `h2`, the run heading is `h3` inside the disclosure summary, and the component title is `h4`. When flat, component titles stay `h3` and the introductions are shown in full, with no disclosure controls.

The component title button remains the only `data-lj-nav-id` control in the list. Preview status markers stay on uncreated components.

### 4.3 Sidebar

The contents list stays one sequence.

- Overview is an ungrouped item, first, as now.
- Each run is a disclosure inside the contents list. The summary is the run heading (phase title, or joined titles). A resumed run includes visually hidden "continued".
- On a first visit the first run is open and the remaining runs are closed. Several runs may stay open. A later visit restores the saved state, including a fully closed list.
- Inside the disclosure, the existing component buttons appear in order, including the indicative duration they already show. Each button keeps its `data-lj-nav-id`.
- The summary does not carry `data-lj-nav-id`.
- The journal block is unchanged and is not placed inside a phase.

Groups use `details` and `summary`. The collapsed content is not in the tab order. Activating a component from the overview opens that component's contents group and then calls the existing `showResource`. It does not open the matching overview run. If the learner is already on a component, collapsing and re-expanding its group does not change which resource is mounted.

Phase titles are not repeated as secondary text on each component button.

A run that contains one commission is still a disclosure. That is what lets a cross-phase commission name both phases without printing those titles on the button, and without cloning the button.

### 4.4 Single-phase and absent records

| Page | Authoring | Overview | Sidebar |
| ---- | --------- | -------- | ------- |
| `presentation: "flat"` (exactly one phase) | Current preview | Complete editorial narrative, no disclosure controls | Current flat sidebar |
| No `phase_realisation` | Current preview | Complete editorial narrative, no disclosure controls | Current flat sidebar |
| `presentation: "grouped"` | §4.1 | §4.2 | §4.3 |

The preserved phase on a flat page remains available on the assembled JSON. It is not given a heading.

---

## 5. Milestones after acceptance

### M2 — Deterministic preservation, assembly, and automated tests

Authorised only after M1 is accepted.

- Project `phase_realisation` in `lib/learning-journey-assemble.js`.
- Reject the object on a Stage 5 partial. Accept it, without requiring it, on the published page.
- Revise the Stage 2 prompt as in R2. Leave Stage 3's requirement that every element has a `phase_id` in place.
- Tests: contiguous grouping; consecutive cross-phase commissions with the same membership form one run; a phase first introduced by a cross-phase run is `introduced_phase_ids` there and `resumed` on a later exclusive run; non-contiguous phase as two runs with order preserved; `constituent_id` copied unchanged; single phase sets `presentation` to `flat`; a page with no object still validates; run minutes sum to the journey allocation and a cross-phase duration is not split; Stage 5 rejection; the Stage 2 prompt text asks for the subdivision judgement and still requires a non-empty phase list. That prompt assertion does not evaluate educational effectiveness.

M2 does not change preview or shell markup. It is implemented and waiting for review.

### M3 — Authoring and published presentation

Authorised only after M2 is accepted.

- Authoring preview in `lib/learning-journey-design-page.js`.
- Published overview and sidebar in `lib/learning-journey-unified-shell.js`, including the disclosure behaviour in R10.
- Tests for the three views against a flat page, a contiguous grouped page, a cross-phase commission, and a resumed phase. Assert one navigation id per commission, no purpose text in the learner overview or sidebar, and both duration labels in the authoring preview. [S108-D08](decisions.md#s108-d08--agree-the-learner-run-disclosure-refinement) replaces the 12-component introduction threshold with the run disclosures in R10.

M3 does not republish Northbridge or Political Economy.

### M4 — Learner preview through Open

[S108-D05](decisions.md#s108-d05--accept-learner-open-as-m4-move-live-acceptance-to-m5). Implemented and pending review.

The in-app utilities view stays the commissioning surface. For a Learning Journey, the existing **Open** action builds one document with `buildLearningJourneyUnifiedShellHtml`. Open for other products still writes the current export HTML into a new tab.

- Complete commissions use the same constituent-package fragment the ZIP builder already extracts.
- Every other commission stays in the sequence as a shell-owned experience: existing title, section introduction, indicative duration, and one sentence that the learning experience has not yet been created. Learner-facing text does not use internal implementation terms.
- Overview, phase groups, sidebar, and navigation use that full sequence. Build and ZIP still require every commission to be Complete.
- Preview journal acknowledgements and constituent activity drafts use a preview key, separate from published learner records. Open does not create workflows, change production status, or write workflow run state.
- Ambiguous matches stay uncreated experiences. Open does not choose among them.

### M5 — Live acceptance, regression, and closure

Authorised by [S108-D06](decisions.md#s108-d06--accept-m4-authorise-m5-live-acceptance). Underway. [S108-D07](decisions.md#s108-d07--overnight-checkpoint-during-m5-live-acceptance) records the overnight position. [S108-D08](decisions.md#s108-d08--agree-the-learner-run-disclosure-refinement) agrees the learner run-disclosure refinement and authorises its implementation during M5. That implementation is ready for manual acceptance. Northbridge, remaining accessibility checks on the live journeys, and final confirmation of adaptive duration labels are outstanding. Closure has not started.

1. Confirm whether the Northbridge and Political Economy workflows still hold their five stage captures.
2. Where they do, republish from those captures without a new generation. Confirm grouped presentation when the stored Stage 2 has more than one phase, component order unchanged, one control per component, and navigation to a component inside a collapsed group from the overview.
3. Where captures have been cleared, record that case as unavailable. Do not reconstruct phases from the published prose. Confirm the stored page still publishes flat.
4. Run the focused regression pack from M2 and M3, plus the existing Learning Journey assembly and overview tests.
5. Close the sprint only when the acceptance criteria below are met or explicitly waived in the closure decision.

The two journeys are the contrasting cases: Northbridge is the short accepted exemplar; Political Economy is the module-scale journey. Neither is a requirement to regenerate, and neither is edited for [PB-FA-044](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-044--northbridge-exhibit-a-correlation-coefficient-deferred-editorial-repair) or [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration).

---

## 6. Acceptance criteria

| # | Criterion | Evidence |
| - | --------- | -------- |
| 1 | A progressive assembly copies phases, element membership, and commission order into `learning_journey.phase_realisation` | M2 tests. M5 republication when captures exist |
| 2 | Each commission appears in exactly one run, in its existing order. Run commissioned minutes sum to the journey allocation. A cross-phase commission's minutes are counted once | M2 tests |
| 3 | A non-contiguous phase produces more than one run and does not reorder commissions | M2 tests. M3 markup order |
| 4 | Exactly one phase sets `presentation` to `flat`. The authoring preview and sidebar stay ungrouped. The overview shows the complete editorial narrative without disclosure controls | M2 and M3 tests |
| 5 | A page with no `phase_realisation` keeps the current authoring preview and flat sidebar, and shows the complete editorial narrative without disclosure controls | M3 tests. M5 if a live journey has no captures |
| 6 | Authoring preview shows phase headings, purposes, phase budgets, commissioned study times, and the existing components and controls, once each | M3 tests |
| 7 | A grouped overview uses one disclosure per run. The first run starts open. An open run shows component titles, suggested study times, and complete introductions. Journey introduction, editorial image, and journey-level study time stay visible. Purpose and the Stage 2 budget stay hidden | M3 and M5 disclosure tests. M5 when republished |
| 8 | Contents groups are disclosures. The first run starts open, several runs may stay open, and component buttons are not duplicated. Overview and journal stay outside the groups | M3 and M5 disclosure tests |
| 9 | Collapsing a contents group does not remove the component from overview navigation. Opening a component expands its contents group and does not change the overview disclosure state | M3 tests. M5 disclosure checks |
| 10 | Stage 5 cannot emit the projection. Assembly does not call a model | M2 tests |
| 11 | The Stage 2 prompt asks whether subdivision is appropriate, allows one phase, and does not prescribe a count, a name list, a week pattern, or a component distribution. The non-empty validator stays. The assertion checks instruction text only (`S108-D02` C3). It is not an evaluation of educational effectiveness, and it does not regenerate stored journeys | M2 prompt assertion |
| 12 | Overview and contents disclosure states persist independently per journey, with preview and published preferences separate. A fully closed set is restored. A missing or invalid preference uses the first-run-open default. Flat and legacy journeys have no run disclosures | M5 disclosure tests |
| 13 | Northbridge and Political Economy are attempted as live cases only from stored captures. A missing capture is recorded and is not repaired by prose parsing or regeneration | M5 record |
| 14 | PB-FA-047, the vibe coding day, and the other excluded backlog items have no changes in the sprint diff | Closure review |
| 15 | Learning Journey Open shows the unified shell for complete and uncreated components, isolates preview learner records, and leaves Build fail-closed | M4 tests |

---

## 7. Outside this sprint

- [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) and the vibe coding day.
- [PB-FA-045](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-045--structured-incoming-artefact-references-on-commissioned-workflows), [PB-FA-049](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-049--non-lj-accepted-capture-persistence-on-validation-failure-assurance), [PB-FA-044](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-044--northbridge-exhibit-a-correlation-coefficient-deferred-editorial-repair), [PB-FA-027](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-027--learning-design-extraction-technology-independent-educational-designs).
- Allowing an empty phase list.
- A new error when one element id is listed on two commissions.
- A constituent-journey navigation tier.
- Branching, sequencing locks, duplicated components, and any model call during assembly or publication.
- Regenerating Northbridge or Political Economy.
- Changing published-shell journal behaviour, standalone constituent publishing, or the indicative-duration formatter. M4 adds a shell-owned view for an experience that has not been created, and isolates preview learner records from published ones.
- Rendering `scaffolding_and_evidence` in any of the three views.
