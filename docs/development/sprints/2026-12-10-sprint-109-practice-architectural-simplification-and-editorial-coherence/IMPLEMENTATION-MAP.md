# Sprint 109 — Implementation map

**Status:** **CLOSED — COMPLETE** ([S109-D04](decisions.md#s109-d04--accept-m5-close-sprint-109)). M1–M5 accepted.  
**Charter:** [SPRINT-109-CHARTER.md](SPRINT-109-CHARTER.md)  
**Plan:** [SPRINT-109-PLAN.md](SPRINT-109-PLAN.md)  
**Design:** [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md)

---

## Sequence

```text
109A  Design review incorporated                                    COMPLETE
M1    Dedicated prompts; remove inherited Practice instructions   ACCEPTED
M2    Study-flow validation; assembly in tests only; no stamp     ACCEPTED
M3    Practice renderer, not yet selected for publication         ACCEPTED
M4    One Practice architecture; live publication                ACCEPTED
M5    Educational acceptance and closure                          ACCEPTED — SPRINT CLOSED
```

[S109-D02](decisions.md#s109-d02--approve-the-sprint-109-design-and-authorise-m1) records M1–M3. [S109-D03](decisions.md#s109-d03--proposed-one-practice-architecture) records M4. [S109-D04](decisions.md#s109-d04--accept-m5-close-sprint-109) accepts M5 and closes the sprint.

---

## Milestones

| Milestone | Scope | Likely files, after approval | State |
| --------- | ----- | ---------------------------- | ----- |
| **109A** | Review refinements incorporated. Decision accepted | Sprint documents only | **Complete** |
| **M1** | Four dedicated prompt bodies; remove inherited Practice instructions; stop filler. Do not stamp | `lib/practice-sibling-prompts.js`; Practice route in `app.js`; `lib/page-dla-enrich.js` Practice filler branch; `lib/practice-episode-plan.js` delegates the body | **Accepted** |
| **M2** | Study-flow validator. Assembly projection and stripping covered by tests. Sequence model call removed from the Practice prompt path. No publication stamp and no strip of exportable pages | `lib/practice-study-flow.js`; `lib/page-vnext-assemble.js` with the gate closed; Practice DLA and GAM capture checks; Practice family omits Construct Learning Sequence | **Accepted** |
| **M3** | Render entry that walks `action`, materials, and disclosure, with preamble and closure. Not wired to publication | `lib/practice-contract-109-render.js`. Exemplars in `tests/fixtures/s109-m3/`. No edit to Interactive moment order | **Accepted** |
| **M4** | One Practice architecture: live renderer, deterministic assembly without a stamp, activity and visual anchors, commitment persistence, disclosure announcement, standalone and journey publication, capability regression | [SPRINT-109-PLAN.md](SPRINT-109-PLAN.md) §8. `renderLearnerPageHtml`, Practice assembly, visual page regions, existing draft persistence | **Accepted** |
| **M5** | C1 regeneration from the stored commission; exemplar review; closure | PRISM Copilot (Julian and ChatGPT); [VALIDATION.md](VALIDATION.md) §1 and §16 | **Open — manual educational acceptance** |

File names in the M1–M4 column are the expected owners from the investigation. Plan approval may rename the sibling module. Implementation does not start new production stages beyond the four model calls.

---

## Boundaries

| Concern | Owner after approval | Must not |
| ------- | -------------------- | -------- |
| Practice prompt text | Practice sibling module | Append waivers to the Interactive Design Page catalogue and leave the mandate in place |
| Beat grammar | Existing episode-plan grammar | Relax `evaluative_core` or other gates while removing Transfer as a visible moment |
| Study-flow order | Existing step `{ step, action, material_ids, disclosure }`, authored at DLA, copied by assembly, validated for completeness, order, material reference, and response disclosure | Invent a second sequence schema. The disclosure value `available` is the one added token |
| Learner HTML for Practice | Practice render entry, once M4 is accepted | Change `compose-page-model.js` behaviour for Interactive, Expository, Situated Task, or Assessment |
| Learner HTML for other families | Current renderer | Strip their synthesis or drop their moments |
| Journey pipeline | Unchanged | Edit journey prompts to compensate for Practice |
| Observations and outcomes | Stored commission | Invent household data or rewrite outcomes during C1 regeneration |

---

## Contract evolution recorded here so a later chat does not rediscover it

- New optional `page_synthesis.preamble` and `page_synthesis.closure`
- Disclosure value `available` on the existing `disclosure` field
- Page marker `practice_presentation: "109"` was the M1–M3 safety switch and was never written on the live path. [S109-D03](decisions.md#s109-d03--proposed-one-practice-architecture) proposes to retire it
- Practice assembly writes `learning_sequence` and stops consuming a sequence-model partial for that family
- Retired synthesis keys are stripped only on a stamped page until the revised M4 plan is accepted. The proposal strips them on every assembled Practice page
- `expected_output` retained on the activity JSON

No other schema is proposed. M4 and M5 are accepted. Sprint 109 is closed.
