# Sprint 106 M4 — Manual acceptance

M4 is accepted ([S106-D06](decisions.md#s106-d06--accept-m4-authorise-m5)). The sprint is closed ([S106-D07](decisions.md#s106-d07--accept-m5-close-sprint-106)).

## Live results — 2026-12-07

These browser checks passed:

- Progressive Learning Journey recovery, including a successful **Copy revised prompt** that empties the paste field and leaves the panel, the diagnostic history, and the consecutive failure count in place.
- Commissioned Practice **Design Page** recovery: inability reporting, a successful replacement, restored progression, and diagnostic retention. The same copy action empties the paste field.
- Standalone Expository **Expository Journey Plan** recovery, including the paste-field clearing enhancement. A contract-valid fenced plan, including a runner footer after the fence, completes the step.

Interactive **Define Learning Outcomes** is not a live recovery step. A created Self-study or Workshop workflow does not ask the author to paste that result back, and it is not saved as a run capture.

Typing into the paste field in pieces, rather than pasting the finished response, can record those pieces as unsuccessful attempts. That limitation is recorded as `S106-AD-008`. It does not block M4.

## Practice Design Page

Use a commissioned Practice workflow (page enrichment v2 and partial page outputs). Open Run mode on **Design Page** (`step_design_page`).

1. Paste `not a page`. Expect **Let's try again**, **Copy revised prompt**, and no technical error in the step status. A successful copy empties the paste field and leaves the recovery panel in place. Next stays blocked. If the copy fails, or the failure was not saved, the paste stays in the field.
2. Paste this inability report. Expect **The AI needs your help**, the summary, and the unmet requirement. The step stays incomplete, and the report is not saved as the accepted capture. A successful copy of the revised prompt empties the field and leaves this panel in place.

```json
{
  "artifact_type": "prism_generation_inability_report",
  "schema_version": "1.0.0",
  "cannot_satisfy": true,
  "summary": "I cannot design this page without a learner level.",
  "unsatisfied_requirements": [
    {
      "requirement": "Name the learner level",
      "reason": "The brief does not say who the page is for."
    }
  ]
}
```

3. Paste the page below into the empty field. Expect the recovery panel to close, **Step complete**, Next available, and a quiet **Download support information** that still contains the first failed paste.

```json
{
  "artifact_type": "page",
  "schema_version": "2.0.0",
  "product_id": "practice",
  "page_kind": "practice",
  "title": "Formulate and solve multiplier equations",
  "page_synthesis": {
    "overview": { "body": "A short practice opening." },
    "knowledge_summary": { "body": "Multipliers attach a constraint to an objective." }
  },
  "editorial_opening_image": {
    "decision": "generate",
    "subject": "Practice atmosphere",
    "context": "Decorative opening only.",
    "caption_intent": "Atmosphere for practice.",
    "alt_text": "",
    "detailed_description": "A quiet scene suggesting equations without showing a worked solution."
  },
  "assembly_state": {
    "current_stage": "design_page",
    "enriched_by": ["design_page"]
  }
}
```

## Expository Journey Plan

Create an **Expository Resource**. Open Run mode on **Expository Journey Plan** (`step_expository_journey_plan`). This is the strict-JSON capture a created workflow actually asks the author to paste.

1. Paste `not a plan`. Expect **Let's try again** and **Copy revised prompt**. A successful copy empties the field and leaves the panel in place. Next stays blocked.
2. Paste the inability report above, with a summary about a missing learner level. Expect **The AI needs your help**. The report is not saved as the accepted plan. A successful copy empties the field.
3. Paste the fenced plan below, including the fences. A line `STEP 4 OUTPUT: expository_journey_plan` may follow the closing fence. Expect the panel to close, **Step complete**, Next available, and a quiet **Download support information** that still contains `not a plan`.

````text
```json
{
  "artifact_type": "expository_journey_plan",
  "title": "How inflation is measured",
  "audience": "General adult learners",
  "journey_intent": "Explain what a price index measures.",
  "commissioned_purpose": "Explain how a consumer price index summarises changing prices.",
  "epistemic_form": "A measured explanation of an index, not a debate.",
  "sections": [
    {
      "section_id": "S1",
      "title": "A basket of prices",
      "purpose": "Show why one number can stand for many prices.",
      "knowledge_focus": "A price index compares a fixed basket over time.",
      "conceptual_move": "From separate prices to one comparison.",
      "dependencies": [],
      "lo_refs": [],
      "elaboration_intentions": [],
      "representation_needs": [],
      "connections": [],
      "synthesis": "CPI is a summary of price change, not a price itself.",
      "order": 1
    }
  ]
}
```
````
