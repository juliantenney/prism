/**
 * Sprint 108 M3 — phase presentation reads phase_realisation.
 * Renderers do not rebuild membership from elements or prose.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const shell = require("../lib/learning-journey-unified-shell.js");
const design = require("../lib/learning-journey-design-page.js");
const duration = require("../lib/indicative-duration.js");

const PURPOSE_P1 = "PURPOSE-P1-ESTABLISH-THE-PROBLEM";
const PURPOSE_P2 = "PURPOSE-P2-TEST-THE-CLAIM";
const PURPOSE_P3 = "PURPOSE-P3-JUDGEMENT";
const SCAFFOLD = "SCAFFOLD-INTERNAL-DESIGN-COMMENTARY";
const CONSTITUENT = "CJ-SECRET-CONSTITUENT";
const LONG_TITLE =
  "Working from a contested local claim toward a judgement that can be defended in writing without collapsing the inquiry into a single week-shaped block of teaching";

function resourceHtml(label) {
  return '<main data-renderer="vnext"><h2>' + label + "</h2><p>" + label + "</p></main>";
}

function phase(id, title, minutes, purpose) {
  return {
    phase_id: id,
    order: 0,
    title: title,
    purpose: purpose,
    indicative_minutes: minutes,
    scaffolding_and_evidence: SCAFFOLD,
    dependencies: [],
    constituent_id: CONSTITUENT
  };
}

function run(id, phaseIds, commissionIds, minutes, introduced, resumed) {
  return {
    run_id: id,
    phase_ids: phaseIds,
    commission_ids: commissionIds,
    commissioned_minutes: minutes,
    introduced_phase_ids: introduced,
    resumed: resumed
  };
}

function pageFor(components, realisation, options) {
  const opts = options || {};
  const sections = [
    {
      section_id: "journey_intro",
      title: "About this journey",
      order: 1,
      exposition: opts.intro || "The journey introduction stays in full."
    }
  ];
  const commissions = [];
  components.forEach(function (component, index) {
    const sequence = index + 1;
    sections.push({
      section_id: component.sectionId,
      title: component.title,
      order: sequence + 1,
      exposition: component.introduction == null ? "Learners do this work." : component.introduction
    });
    commissions.push({
      commission_id: component.commissionId,
      section_id: component.sectionId,
      order: sequence,
      title: component.title,
      product_id: "expository",
      status: "supported",
      allocated_minutes: component.allocatedMinutes,
      specification_text: "INTERNAL_SPEC " + component.commissionId
    });
  });
  if (opts.closing) {
    sections.push({
      section_id: "closing_note",
      title: "Closing note",
      order: sections.length + 1,
      exposition: "A note after the last experience."
    });
  }
  const learningJourney = {
    allocated_minutes: opts.journeyMinutes == null ? 90 : opts.journeyMinutes,
    design_intent: "Authoring rationale that learners should not need.",
    journal: opts.journal || { enabled: false, title: "Your Learning Journal", entries: [] }
  };
  if (realisation) learningJourney.phase_realisation = realisation;
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "learning_journey",
    title: opts.title || "Phase presentation fixture",
    activities: [],
    sections: sections,
    commissions: commissions,
    learning_journey: learningJourney
  };
}

function resourcesFor(components) {
  return components.map(function (component) {
    return {
      commissionId: component.commissionId,
      title: component.title,
      html: resourceHtml(component.title),
      productId: "expository"
    };
  });
}

function buildShell(components, realisation, options) {
  const built = shell.buildLearningJourneyUnifiedShellHtml(
    pageFor(components, realisation, options),
    resourcesFor(components),
    {
      editorialHtml: '<figure data-region="editorial-opening"><img alt="" src="media/editorial-opening.png"></figure>',
      runtimeScript:
        "window.PRISM_LEARNER_RENDERER_VNEXT={mountLearnerResource:function(main,opts){main.innerHTML=opts.html;return {ok:true,root:main};}};"
    }
  );
  assert.equal(built.ok, true, built.code || "shell failed");
  return built.html;
}

function buildPreview(components, realisation, options) {
  const built = design.buildLearningJourneyCommissioningPreviewHtml(
    pageFor(components, realisation, options)
  );
  assert.equal(built.ok, true, built.error || "preview failed");
  return built.html;
}

function overviewTemplate(html) {
  const start = html.indexOf('<template id="lj-resource-overview">');
  assert.ok(start >= 0);
  const end = html.indexOf("</template>", start);
  return html.slice(start, end);
}

function sidebarContents(html) {
  const start = html.indexOf('id="lj-shell-toc-label"');
  assert.ok(start >= 0);
  const end = html.indexOf("lj-shell__sidebar-footer", start);
  return html.slice(start, end);
}

function journalNav(html) {
  const marker = 'class="lj-shell__journal-nav-wrap"';
  const start = html.indexOf(marker);
  if (start < 0) return "";
  const end = html.indexOf("lj-shell__toc-wrap", start);
  return html.slice(start, end);
}

function phaseSections(html) {
  return html.split('class="lj-commissioning-preview__phase"').slice(1);
}

const worked = [
  { commissionId: "c1", sectionId: "s1", title: "Name the disagreement", allocatedMinutes: 20, introduction: "Name what is in dispute." },
  { commissionId: "c2", sectionId: "s2", title: "Test one claim", allocatedMinutes: 25, introduction: "Check a claim against evidence." },
  { commissionId: "c3", sectionId: "s3", title: "Return to the first phase", allocatedMinutes: 15, introduction: "Use the earlier question again." },
  { commissionId: "c4", sectionId: "s4", title: "Make the judgement", allocatedMinutes: 30, introduction: "State a judgement and its limit." }
];

const workedRealisation = {
  schema_version: "1.0.0",
  presentation: "grouped",
  phases: [
    phase("P1", "Establishing the problem", 35, PURPOSE_P1),
    phase("P2", "Testing the claim", 40, PURPOSE_P2),
    phase("P3", LONG_TITLE, 45, PURPOSE_P3)
  ],
  components: [],
  runs: [
    run("run-1", ["P1"], ["c1"], 20, ["P1"], false),
    run("run-2", ["P1", "P2"], ["c2"], 25, ["P2"], false),
    run("run-3", ["P1"], ["c3"], 15, [], true),
    run("run-4", ["P3"], ["c4"], 30, ["P3"], false)
  ]
};

test("a journey without phase_realisation keeps the flat overview and sidebar", () => {
  const html = buildShell(worked.slice(0, 2), null);
  const overview = overviewTemplate(html);
  assert.equal(overview.includes("lj-shell-overview__phase"), false);
  assert.equal((overview.match(/<h3 class="lj-shell-overview__component-title">/g) || []).length, 2);
  assert.equal(overview.includes("<h4"), false);
  assert.equal(overview.includes("Expand all"), false);
  assert.equal(overview.includes("Collapse all"), false);
  assert.equal(overview.includes("<details"), false);
  assert.match(overview, /Name what is in dispute\./);
  assert.match(overview, /Check a claim against evidence\./);
  const contents = sidebarContents(html);
  assert.equal(contents.includes("data-lj-phase-group"), false);
  assert.equal((contents.match(/data-lj-nav-id="/g) || []).length, 3);
});

test("a single-phase flat projection stays ungrouped", () => {
  const realisation = {
    schema_version: "1.0.0",
    presentation: "flat",
    phases: [phase("P1", "The whole inquiry", 90, PURPOSE_P1)],
    components: [],
    runs: [run("run-1", ["P1"], ["c1", "c2"], 90, ["P1"], false)]
  };
  const html = buildShell(worked.slice(0, 2), realisation);
  const overview = overviewTemplate(html);
  assert.equal(overview.includes(PURPOSE_P1), false);
  assert.equal(overview.includes("lj-shell-overview__phase"), false);
  assert.equal(overview.includes("Expand all"), false);
  assert.equal(overview.includes("<details"), false);
  assert.match(overview, /Name what is in dispute\./);
  const preview = buildPreview(worked.slice(0, 2), realisation);
  assert.equal(preview.includes("lj-commissioning-preview__phase"), false);
  assert.equal((preview.match(/<h2>/g) || []).length, 3);
});

test("grouped authoring shows each purpose and phase budget once, and keeps commissioned time separate", () => {
  const preview = buildPreview(worked, workedRealisation, { closing: true });
  const sections = phaseSections(preview);
  assert.equal(sections.length, 4);
  assert.match(sections[0], /Establishing the problem/);
  assert.match(sections[0], new RegExp(PURPOSE_P1));
  assert.match(sections[0], /Phase budget:/);
  assert.match(sections[0], /data-lj-phase-id="P1"/);
  assert.match(sections[0], /data-duration-minutes="35"/);
  assert.match(sections[0], /data-duration-minutes="20"/);
  assert.match(sections[0], /Commissioned study time:/);
  assert.equal(sections[0].includes(CONSTITUENT), false);
  assert.equal(sections[0].includes(SCAFFOLD), false);

  assert.match(sections[1], /Establishing the problem and Testing the claim/);
  assert.match(sections[1], new RegExp(PURPOSE_P2));
  assert.equal(sections[1].includes(PURPOSE_P1), false);
  assert.match(sections[1], /data-lj-phase-id="P2"/);
  assert.match(sections[1], /data-lj-phase-budget="true"[^>]*data-duration-minutes="40"/);
  assert.match(sections[1], /data-lj-commissioned-study-time="true"[^>]*data-duration-minutes="25"/);
  assert.equal((sections[1].match(/data-lj-phase-budget="true"/g) || []).length, 1);

  assert.match(sections[2], /data-lj-phase-resumed="true"/);
  assert.match(sections[2], /lj-commissioning-preview__sr-only"> continued/);
  assert.equal(sections[2].includes(PURPOSE_P1), false);
  assert.equal(sections[2].includes("Phase budget:"), false);
  assert.match(sections[2], /data-duration-minutes="15"/);
  assert.match(sections[2], /<h3>/);

  assert.match(sections[3], new RegExp(LONG_TITLE));
  assert.match(sections[3], /data-lj-phase-id="P3"/);
  assert.match(sections[3], /data-duration-minutes="30"/);
  assert.match(preview, /Closing note/);
  const closingAt = preview.indexOf("Closing note");
  const lastPhaseAt = preview.lastIndexOf("lj-commissioning-preview__phase");
  assert.ok(closingAt > lastPhaseAt);
  assert.equal((preview.match(new RegExp(PURPOSE_P2, "g")) || []).length, 1);
  assert.equal(preview.includes(CONSTITUENT), false);
  assert.match(preview, /Create|Open|commission/);
});

test("three phase titles join with a serial comma", () => {
  const realisation = {
    schema_version: "1.0.0",
    presentation: "grouped",
    phases: [
      phase("P1", "Alpha", 10, PURPOSE_P1),
      phase("P2", "Beta", 10, PURPOSE_P2),
      phase("P3", "Gamma", 10, PURPOSE_P3)
    ],
    components: [],
    runs: [run("run-1", ["P1", "P2", "P3"], ["c1"], 30, ["P1", "P2", "P3"], false)]
  };
  const preview = buildPreview(worked.slice(0, 1), realisation);
  assert.match(preview, /Alpha, Beta, and Gamma/);
  assert.equal((preview.match(/data-lj-phase-budget="true"/g) || []).length, 3);
  assert.equal((preview.match(/data-lj-commissioned-study-time="true"/g) || []).length, 1);
});

test("grouped overview and sidebar follow the stored runs and hide design commentary", () => {
  const html = buildShell(worked, workedRealisation, {
    journal: { enabled: true, title: "My Learning Journal", entries: [] }
  });
  const overview = overviewTemplate(html);
  assert.equal(overview.includes(PURPOSE_P1), false);
  assert.equal(overview.includes(PURPOSE_P2), false);
  assert.equal(overview.includes(SCAFFOLD), false);
  assert.equal(overview.includes(CONSTITUENT), false);
  assert.equal(overview.includes("Phase budget"), false);
  assert.match(overview, /<h2 id="lj-shell-overview-heading"/);
  assert.match(overview, /Suggested study time: /);
  const phaseBlocks = overview.split('class="lj-shell-overview__phase"').slice(1);
  assert.equal(phaseBlocks.length, 4);
  assert.match(phaseBlocks[0], /<h3 class="lj-shell-overview__phase-title">/);
  assert.match(phaseBlocks[0], /<h4 class="lj-shell-overview__component-title">/);
  assert.match(phaseBlocks[0], /data-lj-nav-id="c1"/);
  assert.match(phaseBlocks[0], /data-duration-minutes="20"/);
  assert.match(phaseBlocks[1], /Establishing the problem and Testing the claim/);
  assert.match(phaseBlocks[1], /data-lj-nav-id="c2"/);
  assert.match(phaseBlocks[2], /lj-shell__sr-only"> continued/);
  assert.match(phaseBlocks[2], /data-lj-phase-resumed="true"/);
  assert.match(phaseBlocks[2], /data-duration-minutes="15"/);
  assert.match(phaseBlocks[3], new RegExp(LONG_TITLE));
  assert.equal(overview.includes("Expand all"), false);
  assert.equal(overview.includes("Collapse all"), false);
  assert.equal(overview.includes("lj-shell-overview__introduction\""), false);
  assert.match(overview, /Name what is in dispute\./);
  assert.match(overview, /<details class="lj-shell-overview__run" open /);
  assert.equal((overview.match(/<details class="lj-shell-overview__run" open /g) || []).length, 1);
  assert.equal((overview.match(/<details class="lj-shell-overview__run"/g) || []).length, 4);
  assert.equal(duration.formatIndicativeDuration(25).length > 0, true);
  assert.match(phaseBlocks[1], new RegExp(duration.formatIndicativeDuration(25).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  const contents = sidebarContents(html);
  const groups = contents.split("<details").slice(1);
  assert.equal(groups.length, 4);
  assert.match(groups[0], /^ class="lj-shell__phase-disclosure" open /);
  groups.slice(1).forEach(function (group) {
    assert.match(group, /^ class="lj-shell__phase-disclosure" data-lj-phase-group="/);
    assert.equal(/^ class="lj-shell__phase-disclosure" open /.test(group), false);
  });
  groups.forEach(function (group) {
    assert.equal(group.slice(0, group.indexOf("</summary>")).includes("data-lj-nav-id"), false);
  });
  assert.match(groups[1], /Establishing the problem and Testing the claim/);
  assert.match(groups[2], /lj-shell__sr-only"> continued/);
  ["c1", "c2", "c3", "c4"].forEach(function (id) {
    assert.equal((contents.match(new RegExp('data-lj-nav-id="' + id + '"', "g")) || []).length, 1);
  });
  assert.match(contents, /data-lj-nav-id="overview"/);
  assert.equal(contents.slice(0, contents.indexOf("<details")).includes('data-lj-nav-id="overview"'), true);
  const journal = journalNav(html);
  assert.match(journal, /data-lj-nav-id="journal"/);
  assert.equal(journal.includes("data-lj-phase-group"), false);
  assert.match(html, /\.lj-shell__phase-disclosure\[open\]>\.lj-shell__phase-items\{display:grid/);
  assert.match(html, /function expandPhaseGroup/);
  assert.match(html, /expandPhaseGroup\(id\);var entry=findResource/);
});

test("a grouped overview opens the first run and shows each introduction in full", () => {
  const components = [];
  const commissionIds = [];
  for (let index = 0; index < 13; index += 1) {
    const id = "c" + (index + 1);
    commissionIds.push(id);
    components.push({
      commissionId: id,
      sectionId: "s" + (index + 1),
      title: "Component " + (index + 1),
      allocatedMinutes: 10,
      introduction: "Introduction " + (index + 1)
    });
  }
  const realisation = {
    schema_version: "1.0.0",
    presentation: "grouped",
    phases: [phase("P1", "First half", 60, PURPOSE_P1), phase("P2", "Second half", 70, PURPOSE_P2)],
    components: [],
    runs: [
      run("run-1", ["P1"], commissionIds.slice(0, 6), 60, ["P1"], false),
      run("run-2", ["P2"], commissionIds.slice(6), 70, ["P2"], false)
    ]
  };
  const overview = overviewTemplate(buildShell(components, realisation, { journeyMinutes: 130 }));
  assert.equal((overview.match(/<details class="lj-shell-overview__introduction"/g) || []).length, 0);
  assert.equal(overview.includes("Expand all"), false);
  assert.equal((overview.match(/<details class="lj-shell-overview__run" open /g) || []).length, 1);
  assert.equal((overview.match(/<details class="lj-shell-overview__run"/g) || []).length, 2);
  for (let index = 0; index < 13; index += 1) {
    assert.match(overview, new RegExp("Introduction " + (index + 1)));
  }
});

test("a module-scale journey keeps one control per component inside expanded groups", () => {
  const components = [];
  const runs = [];
  const phases = [];
  const titles = [
    "Locating the disagreement in the source",
    LONG_TITLE,
    "Testing the claim against a second source and a limit case",
    "Returning to an earlier question after the comparison",
    "Stating a judgement that names what remains uncertain"
  ];
  let cursor = 0;
  titles.forEach(function (title, phaseIndex) {
    const phaseId = "P" + (phaseIndex + 1);
    const count = phaseIndex === 2 ? 12 : 10;
    const ids = [];
    for (let offset = 0; offset < count; offset += 1) {
      cursor += 1;
      const id = "c" + cursor;
      ids.push(id);
      components.push({
        commissionId: id,
        sectionId: "s" + cursor,
        title: "Component " + cursor,
        allocatedMinutes: 20,
        introduction: "Introduction for component " + cursor + "."
      });
    }
    phases.push(phase(phaseId, title, count * 20, "PURPOSE-" + phaseId));
    const introduced = phaseIndex === 3 ? [] : [phaseId];
    runs.push(run("run-" + (phaseIndex + 1), [phaseId], ids, count * 20, introduced, phaseIndex === 3));
  });
  assert.ok(components.length >= 50);
  const realisation = {
    schema_version: "1.0.0",
    presentation: "grouped",
    phases: phases,
    components: [],
    runs: runs
  };
  const html = buildShell(components, realisation, { journeyMinutes: components.length * 20 });
  const overview = overviewTemplate(html);
  const contents = sidebarContents(html);
  assert.equal((overview.match(/data-lj-nav-id="c/g) || []).length, components.length);
  assert.equal((contents.match(/data-lj-nav-id="c/g) || []).length, components.length);
  assert.equal((contents.match(/<details class="lj-shell__phase-disclosure" open /g) || []).length, 1);
  assert.equal((contents.match(/<details class="lj-shell__phase-disclosure"/g) || []).length, 5);
  assert.equal((overview.match(/<details class="lj-shell-overview__run" open /g) || []).length, 1);
  assert.match(contents, new RegExp(LONG_TITLE));
  assert.equal(overview.includes("lj-shell-overview__introduction\""), false);
  assert.match(contents, /lj-shell__sr-only"> continued/);
  assert.equal(overview.includes("PURPOSE-P1"), false);
});
