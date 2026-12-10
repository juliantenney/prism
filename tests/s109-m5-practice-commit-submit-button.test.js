/**
 * Sprint 109 M5 — Practice commit control label and primary action styling.
 * Verifies rendered markup and that export/presentation CSS carry hover/focus/disabled.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("path");
const { pathToFileURL } = require("node:url");

const practiceRender = require("../lib/practice-contract-109-render.js");
const { renderLearnerPageHtml } = require("../lib/learner-renderer-vnext/render-learner-page.js");

function readExportCssFromAppJs() {
  const appJs = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
  const marker =
    ".util-learner-renderer-vnext .practice-109-commit,.util-learner-renderer-vnext .practice-109 .util-assessment-check{";
  assert.ok(appJs.indexOf(marker) !== -1, "export CSS missing practice-109-commit primary rule");
  assert.ok(
    appJs.indexOf(
      ".util-learner-renderer-vnext .practice-109-commit:hover:not(:disabled),.util-learner-renderer-vnext .practice-109 .util-assessment-check:hover:not(:disabled){background:#1e40af}"
    ) !== -1,
    "export CSS missing practice-109-commit hover"
  );
  assert.ok(
    appJs.indexOf(
      ".util-learner-renderer-vnext .practice-109-commit:focus-visible,.util-learner-renderer-vnext .practice-109 .util-assessment-check:focus-visible{outline:2px solid #2563eb;outline-offset:2px}"
    ) !== -1,
    "export CSS missing practice-109-commit focus-visible"
  );
  assert.ok(
    appJs.indexOf(
      ".util-learner-renderer-vnext .practice-109-commit:disabled,.util-learner-renderer-vnext .practice-109 .util-assessment-check:disabled{color:#fff;background:#93c5fd;cursor:not-allowed;opacity:.7}"
    ) !== -1,
    "export CSS missing practice-109-commit disabled"
  );
  return true;
}

function pageWithOpenResponse() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Submit button check",
    page_synthesis: {},
    activities: [
      {
        activity_id: "A1",
        title: "Write the comparison",
        learner_task: "Compare the readings.",
        expected_output: "A short comparison.",
        learner_study_flow: [
          {
            step: 1,
            action: "Write the comparison.",
            material_ids: [],
            disclosure: "initial_attempt"
          },
          {
            step: 2,
            action: "Read the note.",
            material_ids: ["M1"],
            disclosure: "post_attempt"
          }
        ],
        materials: [
          {
            material_id: "M1",
            material_type: "text",
            activity_id: "A1",
            title: "Note",
            body_format: "markdown",
            body: "The fitted reading uses every point."
          }
        ],
        required_materials: [{ material_id: "M1", material_type: "text", purpose: "note" }]
      }
    ],
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      total_duration_minutes: 10,
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              action: "Write the comparison.",
              material_ids: [],
              disclosure: "initial_attempt"
            },
            {
              step: 2,
              action: "Read the note.",
              material_ids: ["M1"],
              disclosure: "post_attempt"
            }
          ]
        }
      ]
    }
  };
}

function assertPrimaryCommitCss(css, label) {
  assert.match(css, /\.practice-109-commit/, label + " missing .practice-109-commit");
  assert.match(css, /background:\s*#1d4ed8/i, label + " missing primary background");
  assert.match(css, /\.practice-109-commit:hover:not\(:disabled\)/i, label + " missing hover");
  assert.match(css, /background:\s*#1e40af/i, label + " missing hover colour");
  assert.match(css, /\.practice-109-commit:focus-visible/i, label + " missing focus-visible");
  assert.match(css, /\.practice-109-commit:disabled/i, label + " missing disabled");
}

test("Practice open-response control renders Submit with data-practice-109-commit", () => {
  const html = practiceRender.renderPracticeContract109(pageWithOpenResponse());
  assert.match(html, /class="practice-109-commit"[^>]*data-practice-109-commit/);
  assert.match(html, />Submit<\/button>/);
  assert.doesNotMatch(html, /Commit response/);
});

test("standalone Practice learner page injects presentation CSS and Submit label", () => {
  const rendered = renderLearnerPageHtml(pageWithOpenResponse(), {
    includeRuntimeScripts: false,
    rootTag: "main"
  });
  const html = String(rendered && rendered.html ? rendered.html : rendered);
  assert.match(html, /id="prism-practice-109-css"/);
  assert.match(html, />Submit<\/button>/);
  assert.doesNotMatch(html, /Commit response/);
  assertPrimaryCommitCss(html, "standalone inject");
});

test("export CSS and Practice presentation CSS include primary commit states", () => {
  assertPrimaryCommitCss(practiceRender.getPractice109PresentationCss(), "presentation");
  assert.equal(readExportCssFromAppJs(), true);
});

test("writes inspectable Practice document with Submit and primary commit CSS", () => {
  const article = practiceRender.renderPracticeContract109(pageWithOpenResponse());
  const css = practiceRender.getPractice109PresentationCss();
  const standalone = renderLearnerPageHtml(pageWithOpenResponse(), {
    includeRuntimeScripts: false,
    rootTag: "main"
  });
  const standaloneHtml = String(standalone && standalone.html ? standalone.html : standalone);
  const doc =
    "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
    "<title>Practice Submit button verify</title><style>" +
    css +
    "</style></head><body class=\"util-page-export util-page-export--vnext\">" +
    standaloneHtml +
    "</body></html>";
  const out = path.join(__dirname, "fixtures", "s109-m5", "practice-commit-submit-verify.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, doc, "utf8");
  assert.match(
    doc,
    /<button type="button" class="practice-109-commit" data-practice-109-commit>Submit<\/button>/
  );
  assert.doesNotMatch(doc, /Commit response/);
  assertPrimaryCommitCss(doc, "verify document");
  assert.ok(fs.existsSync(out));
  assert.equal(pathToFileURL(out).protocol, "file:");
});
