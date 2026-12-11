/**
 * Shared table_entry workspace layout: wrap headings/labels, soft mins,
 * progressive breakout beyond reading measure, scroll fallback retained.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  getTableWorkspacePresentationCss
} = require("../lib/learner-renderer-vnext/table-workspace-presentation-css.js");
const practiceRender = require("../lib/practice-contract-109-render.js");
const unifiedShell = require("../lib/learning-journey-unified-shell.js");
const ljDesign = require("../lib/learning-journey-design-page.js");

const appJsPath = path.join(__dirname, "..", "app.js");

test("shared workspace CSS: wrap + soft mins + progressive breakout + scroll host", () => {
  const css = getTableWorkspacePresentationCss();
  assert.match(
    css,
    /\.util-learner-table-workspace\.util-learner-table-breakout\{width:100%;max-width:var\(--learner-reading-width,70ch\)/
  );
  assert.match(
    css,
    /\[data-table-workspace-layout="expanded"\]\{width:min\(var\(--table-workspace-breakout-width/
  );
  assert.match(
    css,
    /\.util-learner-table-workspace__material>\.util-icon-heading,\.util-learner-renderer-vnext \.util-learner-table-workspace__guidance\{max-width:var\(--learner-reading-width,70ch\)\}/
  );
  assert.match(
    css,
    /\.util-learner-table-workspace__table th,\.util-learner-renderer-vnext \.util-learner-table-workspace__table td\{min-width:0;max-width:100%;white-space:normal;overflow-wrap:break-word;word-break:normal/
  );
  assert.match(
    css,
    /\.util-learner-table-workspace__table table\{width:100%;max-width:100%;table-layout:fixed/
  );
  assert.match(css, /thead th\{white-space:normal/);
  assert.match(css, /min-width:7ch/);
  assert.match(
    css,
    /\.util-learner-table-workspace__cell--editable\{[^}]*min-width:0/
  );
  assert.match(
    css,
    /\.util-learner-table-workspace__input\{[^}]*min-width:0;[^}]*min-height:4\.5rem;[^}]*resize:vertical/
  );
  assert.match(css, /overflow-x:auto/);
  assert.doesNotMatch(css, /min-width:8rem/);
  assert.doesNotMatch(css, /overflow-wrap:anywhere/);
});

test("app.js composition CSS wires shared table workspace presentation", () => {
  const source = fs.readFileSync(appJsPath, "utf8");
  assert.match(source, /function resolveTableWorkspacePresentationCss/);
  assert.match(source, /getTableWorkspacePresentationCss/);
  assert.match(source, /table-workspace-presentation-css\.js/);
  assert.match(source, /PRISM_LEARNER_RENDERER_VNEXT/);
  assert.match(
    source,
    /typeof require === ["']function["']/
  );
  assert.match(
    source,
    /util-learner-table-breakout:not\(\.util-learner-table-workspace\) \.util-table-scroll table/
  );
});

test("Practice presentation CSS includes shared workspace progressive layout", () => {
  const css = practiceRender.getPractice109PresentationCss();
  assert.match(
    css,
    /\.util-learner-table-workspace\.util-learner-table-breakout\{width:100%;max-width:var\(--learner-reading-width,70ch\)/
  );
  assert.match(
    css,
    /\.practice-109 \.util-learner-table-breakout:not\(\.util-learner-table-workspace\) \.util-table-scroll table/
  );
  assert.doesNotMatch(css, /min-width:8rem/);
});

test("LJ shell: table_entry defaults to reading measure; other breakouts stay capped", () => {
  const journey = ljDesign.buildLearningJourneyDesignPageFixture({
    title: "Breakout journey",
    sections: [
      {
        section_id: "journey_intro",
        title: "About",
        order: 1,
        exposition: "Overview"
      },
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
    /util-material-table-block,body\.lj-shell-body \.util-learner-renderer-vnext \.util-exposition-table-breakout\{width:100%;max-width:var\(--learner-reading-width,70ch\)/
  );
  assert.match(
    shell.html,
    /util-learner-table-workspace\.util-learner-table-breakout\{width:100%;max-width:var\(--learner-reading-width,70ch\)/
  );
  assert.match(shell.html, /getTableWorkspacePresentationCss|util-learner-table-workspace__input/);
  assert.doesNotMatch(shell.html, /width:min\(75rem/);
});
