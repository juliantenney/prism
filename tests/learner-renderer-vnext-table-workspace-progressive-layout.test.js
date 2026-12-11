/**
 * Progressive table_entry sizing: reading-measure default; expand only when
 * post-wrap metrics show unusable response cells or residual overflow.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("path");

const {
  getTableWorkspacePresentationCss
} = require("../lib/learner-renderer-vnext/table-workspace-presentation-css.js");
const layout = require("../lib/learner-renderer-vnext/table-workspace-layout-runtime.js");
const practiceRender = require("../lib/practice-contract-109-render.js");
const unifiedShell = require("../lib/learning-journey-unified-shell.js");
const ljDesign = require("../lib/learning-journey-design-page.js");

test("CSS defaults to reading measure; expansion is attribute-gated", () => {
  const css = getTableWorkspacePresentationCss();
  assert.match(
    css,
    /\.util-learner-table-workspace\.util-learner-table-breakout\{width:100%;max-width:var\(--learner-reading-width,70ch\)/
  );
  assert.match(
    css,
    /\[data-table-workspace-layout="expanded"\]\{width:min\(var\(--table-workspace-breakout-width/
  );
  assert.doesNotMatch(
    css,
    /\.util-learner-table-workspace\.util-learner-table-breakout\{[^}]*width:min\(var\(--learner-navigation-width/
  );
  assert.match(css, /overflow-wrap:break-word/);
  assert.match(css, /overflow-x:auto/);
  assert.doesNotMatch(css, /min-width:8rem/);
});

test("Practice CSS keeps progressive default + expansion gate", () => {
  const css = practiceRender.getPractice109PresentationCss();
  assert.match(
    css,
    /\.util-learner-table-workspace\.util-learner-table-breakout\{width:100%;max-width:var\(--learner-reading-width,70ch\)/
  );
  assert.match(css, /data-table-workspace-layout="expanded"/);
});

test("LJ shell defaults table workspaces to reading measure; expanded uses main cap", () => {
  const journey = ljDesign.buildLearningJourneyDesignPageFixture({
    title: "Breakout journey",
    sections: [
      { section_id: "journey_intro", title: "About", order: 1, exposition: "Overview" },
      { section_id: "s1", title: "Workspace", order: 2, exposition: "A." }
    ],
    commissions: [
      {
        commission_id: "c1",
        section_id: "s1",
        order: 1,
        title: "Workspace",
        product_id: "interactive",
        status: "supported",
        specification_text: "A"
      }
    ]
  });
  assert.equal(journey.ok, true);
  const shell = unifiedShell.buildLearningJourneyUnifiedShellHtml(journey.page, [
    {
      commissionId: "c1",
      title: "Workspace",
      html:
        '<article data-renderer="vnext"><div class="util-learner-table-workspace util-learner-table-breakout" data-workspace-kind="table_entry"></div></article>'
    }
  ]);
  assert.equal(shell.ok, true);
  assert.match(
    shell.html,
    /util-learner-table-workspace\.util-learner-table-breakout\{width:100%;max-width:var\(--learner-reading-width,70ch\)/
  );
  assert.match(
    shell.html,
    /util-learner-table-workspace\.util-learner-table-breakout\[data-table-workspace-layout="expanded"\]\{width:min\(var\(--table-workspace-breakout-width,100cqi\),100cqi\)/
  );
  assert.doesNotMatch(
    shell.html,
    /util-learner-table-workspace\.util-learner-table-breakout\{width:100cqi;max-width:100cqi/
  );
});

test("fit decision: comfortable editable cells stay at reading measure", () => {
  const fit = layout.evaluateTableWorkspaceFit({
    editableWidths: [170, 165, 160],
    scrollOverflow: false,
    readingWidth: 560,
    maxWidth: 1100,
    usableEditablePx: layout.USABLE_EDITABLE_CH * 16
  });
  assert.equal(fit.expand, false);
  assert.equal(fit.reason, "fits-reading-measure");
});

test("fit decision: narrow post-wrap editable cells request expansion", () => {
  const fit = layout.evaluateTableWorkspaceFit({
    editableWidths: [90, 88],
    scrollOverflow: false,
    readingWidth: 560,
    maxWidth: 1100,
    usableEditablePx: layout.USABLE_EDITABLE_CH * 16
  });
  assert.equal(fit.expand, true);
  assert.equal(fit.reason, "editable-cell-too-narrow");
});

test("fit decision: residual scroll overflow after wrap requests expansion", () => {
  const fit = layout.evaluateTableWorkspaceFit({
    editableWidths: [200, 200],
    scrollOverflow: true,
    readingWidth: 560,
    maxWidth: 1100,
    usableEditablePx: layout.USABLE_EDITABLE_CH * 16
  });
  assert.equal(fit.expand, true);
  assert.equal(fit.reason, "scroll-overflow-after-wrap");
});

test("choose width: expands only as far as needed, not to the viewport cap", () => {
  const reading = 560;
  const max = 1100;
  const usable = layout.USABLE_EDITABLE_CH * 16;
  const choice = layout.chooseTableWorkspaceWidth(
    function measureAtWidth(width) {
      // At reading width cells are too narrow; they become usable from ~720px.
      var cell = width < 720 ? 100 : 200;
      return {
        editableWidths: [cell, cell],
        scrollOverflow: false
      };
    },
    reading,
    max,
    usable
  );
  assert.equal(choice.expanded, true);
  assert.ok(choice.width >= 720 - 4);
  assert.ok(choice.width < max - 50, "must not jump to full viewport cap");
});

test("choose width: C6-like comfortable table remains at reading width", () => {
  const reading = 560;
  const max = 1100;
  const usable = layout.USABLE_EDITABLE_CH * 16;
  const choice = layout.chooseTableWorkspaceWidth(
    function measureAtWidth() {
      return {
        editableWidths: [170, 165],
        scrollOverflow: false
      };
    },
    reading,
    max,
    usable
  );
  assert.equal(choice.expanded, false);
  assert.equal(choice.width, reading);
  assert.equal(choice.reason, "fits-reading-measure");
});

test("runtime module is wired into browser entry and draft persistence", () => {
  const browserEntry = fs.readFileSync(
    path.join(__dirname, "..", "lib", "learner-renderer-vnext", "browser-entry.js"),
    "utf8"
  );
  assert.match(browserEntry, /installTableWorkspaceLayoutRuntime/);
  const persistence = fs.readFileSync(
    path.join(__dirname, "..", "lib", "learner-renderer-vnext", "learner-draft-persistence.js"),
    "utf8"
  );
  assert.match(persistence, /table-workspace-layout-runtime/);
  const draftRuntime = fs.readFileSync(
    path.join(__dirname, "..", "lib", "learner-renderer-vnext", "learner-draft-runtime.js"),
    "utf8"
  );
  assert.match(draftRuntime, /installTableWorkspaceLayoutRuntime/);
});
