/**
 * Situated Task Design Page: the editorial opening image is commissioned consistently,
 * independently of whether the design warrants any pedagogical (section) visual.
 *
 * Cause: the Situated prompt framed the opening image as "normally" generated, allowed skip
 * for "unhelpful", and placed it beside a block that says graphics are optional and may be
 * omitted - so a design needing no instructional figure could drop the opening image as well.
 */

"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const design = require("../lib/situated-task-design-page.js");
const workspace = require("../lib/utilities-visual-jobs-workspace.js");

function editorialBriefs(pipeline) {
  return (pipeline.compilerResult.briefs || []).filter((b) => b && b.editorial_opening === true);
}

function pageWithoutOpening(options) {
  const fixture = design.buildSituatedTaskDesignPageFixture(options);
  assert.equal(fixture.ok, true, (fixture.errors || []).join("; "));
  const page = JSON.parse(JSON.stringify(fixture.page));
  delete page.editorial_opening_image;
  return page;
}

const GENERATE = {
  decision: "generate",
  subject: "A regional bank branch on a weekday morning",
  context: "The setting in which the learner will carry out their own analysis.",
  caption_intent: "Opening image of the setting in which the learner will act.",
  alt_text: "",
  detailed_description:
    "An illustration of a bank branch at the start of the day. It does not show findings or the decisions the learner must make."
};

test("prompt requires the opening image every time, independent of section figures", () => {
  const prompt = design.buildSituatedTaskDesignPagePrompt();

  assert.match(prompt, /Always emit editorial_opening_image at page root/);
  assert.match(prompt, /independently of whether the design warrants any section figure/i);
  assert.match(
    prompt,
    /needing no instructional diagram or pedagogical visual is NOT a reason to skip or omit the opening image/i
  );
  assert.match(prompt, /Never omit editorial_opening_image/);
  // The old soft wording that let a "no figures needed" design drop the image is gone.
  assert.doesNotMatch(prompt, /Normally emit exactly one generate decision/);
  assert.doesNotMatch(prompt, /misleading, inappropriate or unhelpful/);
});

test("the 'graphics are optional' guidance is scoped to section figures only", () => {
  const prompt = design.buildSituatedTaskDesignPagePrompt();
  const optionalAt = prompt.indexOf("OPTIONAL VISUAL PLANNING");
  const editorialAt = prompt.indexOf("EDITORIAL OPENING IMAGE (resource presentation");
  assert.ok(optionalAt !== -1 && editorialAt > optionalAt);
  const optionalBlock = prompt.slice(optionalAt, editorialAt);
  assert.match(optionalBlock, /optionality applies ONLY to section visual_affordances\[\]/i);
  assert.match(optionalBlock, /does not apply to the page-root editorial_opening_image/i);
});

test("copy instructions repeat that the opening image is always emitted and rarely skipped", () => {
  const copy = design.buildSituatedTaskDesignPageCopyInstructions();
  assert.match(copy, /ALWAYS emit editorial_opening_image at page root/);
  assert.match(copy, /independently of whether any section figure is warranted/i);
  assert.match(copy, /never omit it/i);
  assert.match(copy, /not having an instructional diagram is not a reason to skip/i);
  assert.match(copy, /Section graphics are optional/);
  assert.match(copy, /never applies to editorial_opening_image/);
  // Existing separate-contract guarantees are preserved.
  assert.match(copy, /"decision": "generate" \| "skip"/);
  assert.match(copy, /do not place it in visual_affordances/i);
});

test("an opening image is commissioned whether or not the design needs a pedagogical visual", () => {
  // No section figure warranted.
  const noFigure = pageWithoutOpening();
  noFigure.editorial_opening_image = JSON.parse(JSON.stringify(GENERATE));
  assert.equal(design.validateSituatedTaskDesignPage(noFigure).ok, true);
  const a = workspace.buildVisualJobsPipelineFromPage(noFigure);
  assert.equal(a.plannerResult.jobs.length, 0);
  assert.equal(editorialBriefs(a).length, 1);

  // Section figure warranted: still exactly one opening image, separate from the figure.
  const withFigure = pageWithoutOpening({ withActionSupportVisual: true });
  withFigure.editorial_opening_image = JSON.parse(JSON.stringify(GENERATE));
  assert.equal(design.validateSituatedTaskDesignPage(withFigure).ok, true);
  const b = workspace.buildVisualJobsPipelineFromPage(withFigure);
  assert.equal(b.plannerResult.jobs.length, 1);
  assert.equal(editorialBriefs(b).length, 1);
  assert.equal(editorialBriefs(b)[0].scope, "editorial");
});

test("the commissioning contract itself is unchanged: omitted still commissions, explicit skip is still honoured", () => {
  const omitted = pageWithoutOpening();
  assert.equal(editorialBriefs(workspace.buildVisualJobsPipelineFromPage(omitted)).length, 1);

  const skipped = pageWithoutOpening();
  skipped.editorial_opening_image = {
    decision: "skip",
    skip_reason: "No appropriate non-spoiling scene is possible for this task."
  };
  assert.equal(editorialBriefs(workspace.buildVisualJobsPipelineFromPage(skipped)).length, 0);
});
