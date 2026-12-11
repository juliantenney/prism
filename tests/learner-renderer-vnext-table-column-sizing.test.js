/**
 * Shared learner table column sizing: row-label columns stay readable,
 * ordinary words wrap at word boundaries, wide tables keep overflow-x hosts.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  renderMarkdownBlock
} = require("../lib/learner-renderer-vnext/render-html-utils.js");
const { renderMaterial } = require("../lib/learner-renderer-vnext/render-material");
const {
  buildMaterialModel
} = require("../lib/learner-renderer-vnext/parse-material");
const practiceRender = require("../lib/practice-contract-109-render.js");

const repoRoot = path.resolve(__dirname, "..");
const appJs = fs.readFileSync(path.join(repoRoot, "app.js"), "utf8");

function extractVnextTableCss(source) {
  const start = source.indexOf(
    ".util-learner-renderer-vnext .util-table-scroll,.util-learner-renderer-vnext .util-material-table"
  );
  assert.ok(start >= 0, "expected shared vnext table-scroll CSS");
  const end = source.indexOf(
    ".util-learner-renderer-vnext td.util-table-numeric",
    start
  );
  assert.ok(end > start, "expected numeric table CSS after scroll rules");
  return source.slice(start, end);
}

test("Shared CSS: ordinary tables fill reading width; wide tables may scroll", () => {
  const css = extractVnextTableCss(appJs);
  assert.match(
    css,
    /\.util-table-scroll table,\.util-learner-renderer-vnext \.util-exposition-table-scroll table,\.util-learner-renderer-vnext \.util-table-scroll\.util-material-table table,\.util-learner-renderer-vnext \.util-empirical-figure-table\{width:100%;max-width:100%;table-layout:fixed/
  );
  assert.match(
    css,
    /\.util-exposition-table-breakout > table,\.util-learner-renderer-vnext \.util-table-scroll\.util-exposition-table-breakout table/
  );
  assert.match(
    css,
    /util-learner-table-breakout:not\(\.util-learner-table-workspace\) \.util-table-scroll table/
  );
  assert.match(css, /width:max-content;min-width:100%;max-width:none;table-layout:auto/);
  assert.match(css, /overflow-x:auto/);
});

test("Shared CSS: cells prefer word-boundary wrap and soft row-label mins", () => {
  const css = extractVnextTableCss(appJs);
  assert.match(
    css,
    /util-table-scroll th,\.util-learner-renderer-vnext \.util-table-scroll td,\.util-learner-renderer-vnext \.util-exposition-table-scroll th,\.util-learner-renderer-vnext \.util-exposition-table-scroll td,\.util-learner-renderer-vnext \.util-empirical-figure-table th,\.util-learner-renderer-vnext \.util-empirical-figure-table td\{min-width:0;max-width:100%;white-space:normal;overflow-wrap:break-word;word-break:normal/
  );
  assert.match(css, /util-table-scroll thead th/);
  assert.doesNotMatch(
    css,
    /util-table-scroll th,[^"]*overflow-wrap:anywhere/
  );
  assert.match(
    css,
    /th\[scope=\\"row\\"\].*min-width:7ch/
  );
  assert.match(
    css,
    /util-table-scroll td:first-child.*min-width:7ch/
  );
});

test("Shared CSS: numeric body cells stay nowrap; headings wrap", () => {
  assert.match(
    appJs,
    /\.util-learner-renderer-vnext td\.util-table-numeric,\.util-learner-renderer-vnext tbody th\.util-table-numeric\{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap\}/
  );
  assert.doesNotMatch(
    appJs,
    /\.util-learner-renderer-vnext td\.util-table-numeric,\.util-learner-renderer-vnext th\.util-table-numeric\{/
  );
});

test("Practice CSS: ordinary tables fill measure; soft label mins; scroll retained", () => {
  const css = practiceRender.getPractice109PresentationCss();
  assert.match(css, /\.practice-109 \.util-table-scroll\s*\{[^}]*overflow-x:\s*auto/);
  assert.match(
    css,
    /\.practice-109 \.util-table-scroll table,\s*\.practice-109 table\s*\{[^}]*width:\s*100%;[^}]*max-width:\s*100%;[^}]*table-layout:\s*fixed/
  );
  assert.match(
    css,
    /\.practice-109 th,\s*\.practice-109 td\s*\{[^}]*min-width:\s*0;[^}]*overflow-wrap:\s*break-word/
  );
  assert.match(css, /\.practice-109 thead th\s*\{[^}]*white-space:\s*normal/);
  assert.match(
    css,
    /th\[scope="row"\][^}]*min-width:\s*7ch/
  );
  assert.match(
    css,
    /util-learner-table-breakout:not\(\.util-learner-table-workspace\)/
  );
  assert.match(
    css,
    /\.util-learner-table-workspace\.util-learner-table-breakout\{width:100%;max-width:var\(--learner-reading-width,70ch\)/
  );
  assert.match(css, /data-table-workspace-layout="expanded"/);
  assert.doesNotMatch(css, /min-width:8rem/);
});

test("Rendered markdown material table keeps semantic markup and scroll host", () => {
  const body = [
    "| Criterion | Assessment | Qualification |",
    "| --- | --- | --- |",
    "| Validity | Strong when sources converge | Meets threshold |",
    "| Reliability | Repeats under similar conditions | Provisional |"
  ].join("\n");
  const mdHtml = renderMarkdownBlock(body, { wrapTables: true });
  assert.match(mdHtml, /util-table-scroll/);
  assert.match(mdHtml, /util-material-table/);
  assert.match(mdHtml, /<table[\s>]/);
  assert.match(mdHtml, /<th[\s>]/);
  assert.match(mdHtml, /Criterion/);
  assert.match(mdHtml, /Assessment/);
  assert.match(mdHtml, /Qualification/);
  assert.doesNotMatch(mdHtml, /style="[^"]*width:\s*\d/);

  const material = buildMaterialModel(
    {
      material_id: "mat-criteria",
      material_type: "reference_table",
      title: "Criteria",
      body_format: "markdown",
      body: body
    },
    0
  );
  const materialHtml = String(renderMaterial(material) || "");
  assert.match(materialHtml, /util-table-scroll/);
  assert.match(materialHtml, /<table[\s>]/);
  assert.doesNotMatch(materialHtml, /style="[^"]*width:\s*\d/);
});

test("Four-column numerical table with long headings stays in reading measure", () => {
  const body = [
    "| Buyer group A (bicycles per week) | Buyer group B (bicycles per week) | Seller group A (bicycles per week) | Seller group B (bicycles per week) |",
    "| --- | --- | --- | --- |",
    "| 3 | 2 | 0 | 1 |",
    "| 2 | 1 | 1 | 2 |",
    "| 1 | 0 | 2 | 3 |"
  ].join("\n");
  const mdHtml = renderMarkdownBlock(body, { wrapTables: true });
  assert.match(mdHtml, /util-table-scroll util-material-table/);
  assert.doesNotMatch(mdHtml, /util-exposition-table-breakout/);
  assert.match(mdHtml, /util-table-numeric/);
  assert.match(mdHtml, /Buyer group A \(bicycles per week\)/);
  assert.match(mdHtml, /Seller group B \(bicycles per week\)/);

  const css = extractVnextTableCss(appJs);
  assert.match(css, /table-layout:fixed/);
  assert.match(css, /thead th[^\{]*\{[^}]*white-space:normal/);
  // Workspace progressive path also sizes from wrapped headings.
  const workspaceCss = require("../lib/learner-renderer-vnext/table-workspace-presentation-css.js").getTableWorkspacePresentationCss();
  assert.match(
    workspaceCss,
    /\.util-learner-table-workspace__table table\{width:100%;max-width:100%;table-layout:fixed/
  );
  assert.match(workspaceCss, /thead th\{white-space:normal/);
});
