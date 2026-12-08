/**
 * Sprint 108 — overview and contents disclosures.
 * Grouped runs start with the first run open. Overview and contents
 * preferences are stored separately and are not learner records.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const shell = require("../lib/learning-journey-unified-shell.js");

function page(title, realisation) {
  const learningJourney = { design_intent: "Journey introduction for the learner." };
  if (realisation) learningJourney.phase_realisation = realisation;
  return {
    artifact_type: "page",
    product_id: "learning_journey",
    title: title,
    metadata: { workflow_id: "wf-" + title, page_id: "page-1" },
    sections: [
      { section_id: "journey_intro", order: 0, title: "Introduction", exposition: "Journey introduction for the learner." },
      { section_id: "s1", order: 1, title: "Name the disagreement", exposition: "Name what is in dispute. FULL-INTRO-C1" },
      { section_id: "s2", order: 2, title: "Test one claim", exposition: "Check a claim against evidence. FULL-INTRO-C2" },
      { section_id: "s3", order: 3, title: "Return to the first phase", exposition: "Use the earlier question again. FULL-INTRO-C3" }
    ],
    commissions: [
      { commission_id: "c1", section_id: "s1", order: 1, allocated_minutes: 20, title: "Name the disagreement" },
      { commission_id: "c2", section_id: "s2", order: 2, allocated_minutes: 25, title: "Test one claim" },
      { commission_id: "c3", section_id: "s3", order: 3, allocated_minutes: 15, title: "Return to the first phase" }
    ],
    learning_journey: learningJourney
  };
}

const grouped = {
  schema_version: "1.0.0",
  presentation: "grouped",
  phases: [
    { phase_id: "P1", title: "Establishing the problem", indicative_minutes: 35, purpose: "PURPOSE-P1" },
    { phase_id: "P2", title: "Testing the claim", indicative_minutes: 40, purpose: "PURPOSE-P2" }
  ],
  components: [],
  runs: [
    { run_id: "run-1", phase_ids: ["P1"], commission_ids: ["c1"], commissioned_minutes: 20, introduced_phase_ids: ["P1"], resumed: false },
    { run_id: "run-2", phase_ids: ["P1", "P2"], commission_ids: ["c2"], commissioned_minutes: 25, introduced_phase_ids: ["P2"], resumed: false },
    { run_id: "run-3", phase_ids: ["P1"], commission_ids: ["c3"], commissioned_minutes: 15, introduced_phase_ids: [], resumed: true }
  ]
};

function build(realisation, options) {
  return shell.buildLearningJourneyUnifiedShellHtml(
    page("Disclosure journey", realisation),
    [],
    Object.assign(
      {
        includeUnavailablePlaceholders: true,
        runtimeScript:
          "window.PRISM_LEARNER_RENDERER_VNEXT={mountLearnerResource:function(){return{ok:true,unmount:function(){}};}};"
      },
      options || {}
    )
  );
}

function overviewTemplate(html) {
  const start = html.indexOf('<template id="lj-resource-overview">');
  const end = html.indexOf("</template>", start);
  return html.slice(start, end);
}

function contents(html) {
  const start = html.indexOf('id="lj-shell-toc-label"');
  const end = html.indexOf("lj-shell__sidebar-footer", start);
  return html.slice(start, end);
}

test("a first visit opens the first grouped run and leaves the others closed", () => {
  const built = build(grouped);
  assert.equal(built.ok, true, built.code);
  const overview = overviewTemplate(built.html);
  const toc = contents(built.html);
  assert.equal((overview.match(/<details class="lj-shell-overview__run" open /g) || []).length, 1);
  assert.equal((overview.match(/<details class="lj-shell-overview__run"/g) || []).length, 3);
  assert.match(overview, /<details class="lj-shell-overview__run" open data-lj-phase-run="run-1"/);
  assert.match(overview, /<details class="lj-shell-overview__run" data-lj-phase-run="run-2"/);
  assert.match(overview, /<details class="lj-shell-overview__run" data-lj-phase-run="run-3"/);
  assert.equal((toc.match(/<details class="lj-shell__phase-disclosure" open /g) || []).length, 1);
  assert.match(toc, /data-lj-phase-group="run-1"/);
  assert.match(toc, /data-lj-phase-group="run-3"/);
  assert.match(overview, /FULL-INTRO-C1/);
  assert.match(overview, /FULL-INTRO-C2/);
  assert.match(overview, /FULL-INTRO-C3/);
  assert.match(overview, /Suggested study time:/);
  assert.equal(overview.includes("Expand all"), false);
  assert.equal(overview.includes("<details class=\"lj-shell-overview__introduction\""), false);
  assert.match(overview, /data-lj-phase-resumed="true"/);
  assert.match(overview, /Establishing the problem and Testing the claim/);
  assert.equal(overview.includes("PURPOSE-P1"), false);
  const summary = overview.slice(overview.indexOf("<summary"), overview.indexOf("</summary>"));
  assert.equal(summary.includes("data-lj-nav-id"), false);
  assert.match(summary, /data-lj-run-study-time="true"/);
  assert.match(summary, /Suggested study time:/);
  const panelAt = overview.indexOf("lj-shell-overview__run-panel");
  assert.ok(summary.length > 0 && overview.indexOf(summary) < panelAt);
});

test("flat and legacy overviews show the narrative without disclosure controls", () => {
  const absent = build(null);
  const flat = build({
    schema_version: "1.0.0",
    presentation: "flat",
    phases: [{ phase_id: "P1", title: "The whole inquiry", indicative_minutes: 60, purpose: "PURPOSE-P1" }],
    components: [],
    runs: [
      {
        run_id: "run-1",
        phase_ids: ["P1"],
        commission_ids: ["c1", "c2", "c3"],
        commissioned_minutes: 60,
        introduced_phase_ids: ["P1"],
        resumed: false
      }
    ]
  });
  [absent, flat].forEach(function (built) {
    assert.equal(built.ok, true, built.code);
    const overview = overviewTemplate(built.html);
    assert.equal(overview.includes("lj-shell-overview__run"), false);
    assert.equal(overview.includes("Expand all"), false);
    assert.match(overview, /FULL-INTRO-C1/);
    assert.match(overview, /FULL-INTRO-C3/);
    assert.match(overview, /Journey introduction for the learner/);
    assert.equal(contents(built.html).includes("data-lj-phase-group"), false);
  });
});

test("overview and contents preferences are independent, durable, and not learner records", () => {
  const published = build(grouped);
  const preview = build(grouped, {
    learnerRecordScope: "preview",
    learnerRecordScopeId: "wf-preview",
    journalSpec: { enabled: true, title: "Learning Journal", entries: [] }
  });
  assert.match(published.html, /data-lj-disclosure-preference="lj:wf-Disclosure journey:page-1"/);
  assert.match(preview.html, /data-lj-disclosure-preference="preview:wf-preview:lj:wf-Disclosure journey:page-1"/);
  assert.equal(published.html.includes("prism:lj-journal:ack:" + "lj:wf-Disclosure journey:page-1"), false);
  const script = published.html;
  assert.match(script, /prism:lj-shell:phase-disclosure:/);
  assert.equal(script.includes("prism:lj-shell:phase-disclosure:'+disclosurePreferenceKey"), true);
  const phaseKey = script.indexOf("prism:lj-shell:phase-disclosure:");
  const phaseSlice = script.slice(phaseKey, phaseKey + 80);
  assert.equal(phaseSlice.includes("learner-renderer-vnext:draft:"), false);
  assert.equal(phaseSlice.includes("prism:lj-journal:ack:"), false);
  assert.match(script, /localStorage\.getItem\(phaseDisclosureStorageKey\(surface\)\)/);
  assert.match(script, /localStorage\.setItem\(phaseDisclosureStorageKey\(surface\)/);
  assert.match(script, /applyPhaseDisclosure\('toc',sidebarPanel\)/);
  assert.match(script, /applyPhaseDisclosure\('overview',main\)/);
  assert.match(script, /stored\[id\]===true\|\|stored\[id\]===false/);
  assert.match(script, /parsed\.v!==1/);
  assert.match(script, /expandPhaseGroup\(id\);var entry=findResource/);
  assert.match(script, /sessionStorage\.getItem\(SIDEBAR_STORAGE_KEY\)/);
  assert.equal(contents(published.html).includes('class="lj-shell__toc-duration"'), false);
  assert.match(contents(published.html), /data-lj-nav-id="c1"[^>]*data-duration-minutes="20"/);
  assert.equal(published.html.includes("#fbf7f0"), false);
  assert.match(published.html, /\.lj-shell__toc-pending\{[^}]*color:var\(--learner-nav-muted,#64748b\)/);
  assert.match(published.html, /\.lj-shell__toc-link\[aria-current="page"\]/);
  assert.match(published.html, /margin-top:calc\(\(1lh - \.55em\) \/ 2\)/);
  assert.match(published.html, /\.lj-shell-overview__run\[open\]>\.lj-shell-overview__run-summary::before/);
  const overviewWrite = script.indexOf("writePhaseDisclosure('overview',main)");
  const tocWrite = script.indexOf("writePhaseDisclosure('toc',sidebarPanel)");
  assert.ok(overviewWrite > 0 && tocWrite > 0 && overviewWrite !== tocWrite);
});

test("a leading calendar or duration heading is omitted from a component introduction only", () => {
  const source = page("Heading filter", null);
  source.sections[0].exposition = "## Week one · 10 minutes\n\nThe journey still starts here.";
  source.sections[1].exposition =
    "## Week one · 10 minutes\n\nName what is in dispute.\n\n## Why the dispute matters\n\nBecause the claim is unsettled.";
  source.sections[2].exposition = "## Week one: how markets clear\n\nThe heading states the educational point.";
  const built = shell.buildLearningJourneyUnifiedShellHtml(source, [], {
    includeUnavailablePlaceholders: true,
    runtimeScript: "window.PRISM_LEARNER_RENDERER_VNEXT={mountLearnerResource:function(){return{ok:true,unmount:function(){}};}};"
  });
  assert.equal(built.ok, true, built.code);
  const overview = overviewTemplate(built.html);
  const body = overview.slice(
    overview.indexOf('class="lj-shell-overview__body"'),
    overview.indexOf('id="lj-shell-overview-components"')
  );
  assert.match(body, /Week one/);
  assert.match(body, /The journey still starts here/);
  const introductions = overview.match(/<div class="lj-shell-overview__introduction-body">[\s\S]*?<\/div>/g) || [];
  assert.equal(introductions.length >= 2, true);
  assert.match(introductions[0], /Name what is in dispute/);
  assert.match(introductions[0], /Why the dispute matters/);
  assert.equal(introductions[0].includes("Week one"), false);
  assert.equal(introductions[0].includes("10 minutes"), false);
  assert.match(introductions[1], /how markets clear/);
  assert.match(introductions[1], /The heading states the educational point/);
  assert.match(source.sections[1].exposition, /Week one · 10 minutes/);
});

test("an existing constituent that is not ready uses different learner wording from one that has not been created", () => {
  const built = build(null, { readinessByCommissionId: { c2: "not_ready" } });
  assert.equal(built.ok, true, built.code);
  const overview = overviewTemplate(built.html);
  const items = overview.split('class="lj-shell-overview__component"').slice(1);
  assert.equal(items.length, 3);
  assert.match(items[0], /Not created yet/);
  assert.equal(items[0].includes("Not ready yet"), false);
  assert.match(items[1], /Not ready yet/);
  assert.match(items[1], /data-lj-experience-readiness="not_ready"/);
  assert.equal(items[1].includes("Not created yet"), false);
  assert.match(items[2], /Not created yet/);
  const toc = contents(built.html);
  assert.match(toc, /data-lj-nav-id="c2"[^>]*data-lj-experience-readiness="not_ready"/);
  assert.match(toc, /data-lj-nav-id="c1"[^>]*data-lj-experience-pending="true"/);
  assert.equal(/data-lj-nav-id="c1"[^>]*data-lj-experience-readiness/.test(toc), false);
  const articles = built.html.match(/<article class="lj-shell-pending"[\s\S]*?<\/article>/g) || [];
  assert.match(articles[1], /This learning experience is not ready yet/);
  assert.match(articles[0], /This learning experience has not been created yet/);
  assert.equal(articles[0].includes("not ready yet"), false);
});

test("future editorial generation is told not to open with a calendar or duration heading", () => {
  const design = require("../lib/learning-journey-design-page.js");
  const progressive = design.buildProgressiveLearningJourneyDesignPagePrompt();
  const legacy = design.buildLearningJourneyDesignPagePrompt();
  [progressive, legacy].forEach(function (prompt) {
    assert.match(prompt, /Do not open an experience exposition with a heading that only names a week, day, session, lesson, or duration/);
    assert.match(prompt, /suggested study time/);
    assert.match(prompt, /substantive educational point/);
  });
});
