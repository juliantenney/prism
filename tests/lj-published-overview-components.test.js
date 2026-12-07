/**
 * Published Learning Journey overview lists each component title, indicative
 * duration, and the existing introduction behind disclosure.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const shell = require("../lib/learning-journey-unified-shell.js");
const duration = require("../lib/indicative-duration.js");

const LONG_INTRO_TAIL = "UNIQUE-UNTRUNCATED-INTRODUCTION-TAIL-49";

function resourceHtml(label) {
  return (
    '<main data-renderer="vnext"><p>' + label + "</p></main>"
  );
}

function pageFor(components, options) {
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
    const sequence = component.order == null ? index + 1 : component.order;
    sections.push({
      section_id: component.sectionId,
      title: component.title,
      order: sequence + 1,
      exposition: component.introduction == null ? "" : component.introduction
    });
    const row = {
      commission_id: component.commissionId,
      section_id: component.sectionId,
      order: sequence,
      title: component.title,
      product_id: component.productId || "expository",
      status: "supported",
      specification_text: "INTERNAL_SPEC_SHOULD_NOT_LEAK " + component.commissionId
    };
    if (component.allocatedMinutes != null) {
      row.allocated_minutes = component.allocatedMinutes;
    }
    commissions.push(row);
  });
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "learning_journey",
    title: opts.title || "Overview fixture",
    activities: [],
    sections: opts.shuffleSections ? sections.slice().reverse() : sections,
    commissions: commissions,
    learning_journey: {
      allocated_minutes: opts.journeyMinutes == null ? 90 : opts.journeyMinutes,
      design_intent: "Authoring rationale that learners should not need.",
      journal: { enabled: false, title: "Your Learning Journal", entries: [] }
    }
  };
}

function resourcesFor(components) {
  return components.map(function (component) {
    return {
      commissionId: component.commissionId,
      title: component.title,
      html: resourceHtml(component.commissionId),
      productId: component.productId || "expository"
    };
  });
}

function build(components, options) {
  const built = shell.buildLearningJourneyUnifiedShellHtml(
    pageFor(components, options),
    resourcesFor(components),
    {
      editorialHtml: '<figure data-region="editorial-opening"><img alt="" src="media/editorial-opening.png"></figure>',
      runtimeScript: "window.PRISM_LEARNER_RENDERER_VNEXT={mountLearnerResource:function(){return {ok:true};}};"
    }
  );
  assert.equal(built.ok, true, built.code || "shell failed");
  return built.html;
}

function overviewTemplate(html) {
  const start = html.indexOf('<template id="lj-resource-overview">');
  assert.ok(start >= 0, "overview template missing");
  const end = html.indexOf("</template>", start);
  return html.slice(start, end);
}

function componentBlocks(overview) {
  return overview.split('<li class="lj-shell-overview__component">').slice(1);
}

test("a short journey keeps the introduction and shows expanded component introductions", () => {
  const fullIntro = "Learners compare two sources before they decide. " + "word ".repeat(80) + "END-OF-SHORT-INTRO";
  const html = build(
    [
      {
        commissionId: "c2",
        sectionId: "exp_2",
        title: "Second component",
        introduction: "Second introduction in full.",
        allocatedMinutes: 20,
        order: 2
      },
      {
        commissionId: "c1",
        sectionId: "exp_1",
        title: "First component",
        introduction: fullIntro,
        allocatedMinutes: 15,
        order: 1
      },
      {
        commissionId: "c3",
        sectionId: "exp_3",
        title: "Undated component",
        introduction: "This component has no allocated duration.",
        allocatedMinutes: null,
        order: 3
      },
      {
        commissionId: "c4",
        sectionId: "exp_4",
        title: "Untitled introduction component",
        introduction: "",
        allocatedMinutes: 10,
        order: 4
      }
    ],
    { shuffleSections: true, journeyMinutes: 90 }
  );
  const overview = overviewTemplate(html);
  const journeyLabel = duration.formatIndicativeDuration(90);
  const firstLabel = duration.formatIndicativeDuration(15);
  const secondLabel = duration.formatIndicativeDuration(20);
  const undatedIndex = overview.indexOf("Undated component");
  const missingIntroIndex = overview.indexOf("Untitled introduction component");

  assert.match(overview, /The journey introduction stays in full\./);
  assert.ok(overview.indexOf("data-region=\"editorial-opening\"") < overview.indexOf("lj-shell-overview__body"));
  assert.match(overview, new RegExp("Suggested study time: " + journeyLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.ok(overview.indexOf("lj-shell-overview__body") < overview.indexOf("lj-shell-overview-components"));
  assert.match(overview, /Expand all/);
  assert.match(overview, /Collapse all/);
  assert.match(overview, /aria-controls="lj-shell-overview-components"/);
  assert.match(overview, /role="group" aria-label="Component introductions"/);

  const titles = ["First component", "Second component", "Undated component", "Untitled introduction component"];
  let previous = -1;
  titles.forEach(function (title) {
    const at = overview.indexOf(">" + title + "<");
    assert.ok(at > previous, title + " is out of authoritative order");
    previous = at;
  });

  assert.match(overview, /data-lj-nav-id="c1"/);
  assert.match(overview, /data-lj-nav-id="c2"/);
  const blocks = componentBlocks(overview);
  assert.equal(blocks.length, 4);
  assert.match(blocks[0], /<details class="lj-shell-overview__introduction" open>/);
  assert.match(blocks[0], /END-OF-SHORT-INTRO/);
  assert.equal(blocks[0].includes(fullIntro.slice(0, 40)), true);
  assert.match(blocks[0], new RegExp(firstLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(blocks[1], new RegExp(secondLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.equal(blocks[2].includes("lj-shell-overview__component-duration"), false);
  assert.equal(blocks[3].includes("<details"), false);
  assert.match(blocks[3], /data-lj-nav-id="c4"/);
  assert.ok(undatedIndex > 0 && missingIntroIndex > undatedIndex);
  assert.equal(overview.includes("INTERNAL_SPEC_SHOULD_NOT_LEAK"), false);
  assert.equal(overview.includes("data-product-id"), false);
  assert.equal(overview.includes("Expository"), false);
  assert.equal(overview.includes("Commissioning"), false);
  assert.match(html, /data-lj-overview-expand-all/);
  assert.match(html, /introNodes\[di\]\.open=introOpen/);
});

test("a 50-component journey uses the same overview and starts compact", () => {
  const components = [];
  for (let i = 1; i <= 50; i += 1) {
    const id = "c" + String(i).padStart(2, "0");
    components.push({
      commissionId: id,
      sectionId: "exp_" + String(i),
      title: "Component " + String(i),
      introduction:
        i === 50
          ? "Component fifty introduction. " + "detail ".repeat(30) + LONG_INTRO_TAIL
          : "Introduction for component " + String(i) + ".",
      allocatedMinutes: i === 7 ? null : 20
    });
  }
  const html = build(components, { title: "Module-length journey", journeyMinutes: 1000 });
  const overview = overviewTemplate(html);
  const blocks = componentBlocks(overview);
  assert.equal(blocks.length, 50);
  assert.equal(blocks[0].includes('introduction" open'), false);
  assert.equal(blocks[49].includes('introduction" open'), false);
  assert.match(blocks[49], /Component 50/);
  assert.match(blocks[49], new RegExp(LONG_INTRO_TAIL));
  assert.equal(blocks[6].includes("lj-shell-overview__component-duration"), false);
  assert.match(blocks[0], /data-lj-nav-id="c01"/);
  assert.match(blocks[49], /data-lj-nav-id="c50"/);
  let previous = -1;
  for (let i = 1; i <= 50; i += 1) {
    const at = overview.indexOf(">Component " + String(i) + "<");
    assert.ok(at > previous, "component " + i + " out of order");
    previous = at;
  }
  assert.equal(overview.includes("INTERNAL_SPEC_SHOULD_NOT_LEAK"), false);
  assert.match(overview, /Expand all/);
  assert.match(overview, /Collapse all/);
  assert.equal(shell.OVERVIEW_EXPANDED_INTRODUCTION_MAX < 50, true);
});
