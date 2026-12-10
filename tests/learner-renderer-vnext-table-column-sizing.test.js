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

test("Shared CSS: material tables size to content inside overflow hosts", () => {
  const css = extractVnextTableCss(appJs);
  assert.match(
    css,
    /\.util-table-scroll table,\.util-learner-renderer-vnext \.util-exposition-table-scroll table\{width:max-content;min-width:100%/
  );
  assert.match(
    css,
    /\.util-table-scroll\.util-material-table table\{width:max-content;min-width:100%;max-width:none;table-layout:auto\}/
  );
  assert.doesNotMatch(
    css,
    /\.util-table-scroll\.util-material-table table\{width:100%;table-layout:auto\}/
  );
  assert.match(css, /overflow-x:auto/);
});

test("Shared CSS: cells prefer word-boundary wrap and readable row-label mins", () => {
  const css = extractVnextTableCss(appJs);
  assert.match(
    css,
    /\.util-table-scroll th,\.util-learner-renderer-vnext \.util-table-scroll td,\.util-learner-renderer-vnext \.util-exposition-table-scroll th,\.util-learner-renderer-vnext \.util-exposition-table-scroll td\{min-width:6\.5rem;white-space:normal;overflow-wrap:break-word;word-break:normal/
  );
  assert.doesNotMatch(
    css,
    /util-table-scroll th,[^"]*min-width:0;[^"]*overflow-wrap:anywhere/
  );
  assert.match(
    css,
    /th\[scope=\\"row\\"\].*min-width:10rem/
  );
  assert.match(
    css,
    /util-table-scroll td:first-child.*min-width:10rem/
  );
});

test("Shared CSS: numeric cell treatment remains intact", () => {
  assert.match(
    appJs,
    /\.util-learner-renderer-vnext td\.util-table-numeric,\.util-learner-renderer-vnext th\.util-table-numeric\{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap\}/
  );
});

test("Practice CSS: scroll host + label-column mins align with shared sizing", () => {
  const css = practiceRender.getPractice109PresentationCss();
  assert.match(css, /\.practice-109 \.util-table-scroll\s*\{[^}]*overflow-x:\s*auto/);
  assert.match(
    css,
    /\.practice-109 \.util-table-scroll table\s*\{[^}]*width:\s*max-content;[^}]*min-width:\s*100%/
  );
  assert.match(
    css,
    /\.practice-109 th,\s*\.practice-109 td\s*\{[^}]*min-width:\s*6\.5rem;[^}]*overflow-wrap:\s*break-word/
  );
  assert.match(
    css,
    /th\[scope="row"\][^}]*min-width:\s*10rem/
  );
  assert.match(
    css,
    /\.practice-109 table\s*\{[^}]*width:\s*max-content;[^}]*min-width:\s*100%/
  );
  assert.doesNotMatch(css, /\.practice-109 table\s*\{[^}]*[^-\w]width:\s*100%;/);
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
