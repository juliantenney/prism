"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const fflate = require("fflate");

const shell = require("../lib/learning-journey-unified-shell.js");
const ljPackage = require("../lib/learning-journey-learner-package.js");

const NOTE = shell.PENDING_EXPERIENCE_NOTE;
const STATUS = shell.PENDING_EXPERIENCE_STATUS;
const NOT_READY_STATUS = "Not ready yet";
const NOT_READY_NOTE = "This learning experience is not ready yet.";
const PUBLISHED_KEY = "v1::published-wf::learner-page";
const RUNTIME =
  "window.PRISM_LEARNER_RENDERER_VNEXT={mountLearnerResource:function(){return{ok:true,unmount:function(){}};}};";

function componentId(index) {
  return "c" + String(index).padStart(2, "0");
}

function journeyPage(count, extras) {
  const sections = [
    {
      section_id: "journey_intro",
      order: 0,
      title: "Introduction",
      exposition: "Journey introduction for the learner."
    }
  ];
  const commissions = [];
  for (let i = 1; i <= count; i += 1) {
    const id = componentId(i);
    sections.push({
      section_id: "s-" + id,
      order: i,
      title: "Component " + String(i).padStart(2, "0"),
      exposition: "Introduction for component " + i + "."
    });
    commissions.push({
      commission_id: id,
      section_id: "s-" + id,
      order: i,
      allocated_minutes: 20,
      product_id: "expository",
      title: "Component " + String(i).padStart(2, "0")
    });
  }
  return Object.assign(
    {
      artifact_type: "page",
      product_id: "learning_journey",
      title: "Review journey",
      sections: sections,
      commissions: commissions,
      learning_journey: {
        design_intent: "Journey introduction for the learner."
      }
    },
    extras || {}
  );
}

function mountableConstituent(index) {
  const id = componentId(index);
  const pageKey = PUBLISHED_KEY + ":" + id;
  return {
    commissionId: id,
    title: "Component " + String(index).padStart(2, "0"),
    productId: "expository",
    pageKey: pageKey,
    fragmentHtml:
      '<div data-renderer-root="true" data-persistence-page-key="' +
      pageKey +
      '"><h2>Mounted ' +
      id +
      "</h2><p>Completed experience " +
      id +
      "</p></div>"
  };
}

function unzipText(bytes, entry) {
  const files = fflate.unzipSync(bytes);
  assert.ok(files[entry], "missing zip entry " + entry);
  return Buffer.from(files[entry]).toString("utf8");
}

function htmlCount(html, needle) {
  let count = 0;
  let from = 0;
  while (true) {
    const at = html.indexOf(needle, from);
    if (at < 0) break;
    count += 1;
    from = at + needle.length;
  }
  return count;
}

test("review ZIP basename identifies the package as a review export", () => {
  assert.equal(shell.buildLearningJourneyZipBasename("Review journey"), "review-journey.zip");
  assert.equal(
    shell.buildLearningJourneyZipBasename("Review journey", { reviewExport: true }),
    "review-journey-review.zip"
  );
});

test("empty review export includes placeholders, notice, and review learner-record scope", () => {
  const page = journeyPage(2);
  const packaged = shell.assembleLearningJourneyUnifiedShellPackage({
    page: page,
    constituents: [],
    includeUnavailablePlaceholders: true,
    reviewExport: true,
    learnerRecordScope: "review",
    learnerRecordScopeId: "wf-review",
    readinessByCommissionId: { c01: "not_ready" },
    runtimeScript: RUNTIME,
    fflate: fflate
  });
  assert.equal(packaged.ok, true, packaged.error && packaged.error.message);
  assert.match(packaged.zipName, /-review\.zip$/);
  assert.doesNotMatch(packaged.zipName, /review-journey\.zip$/);

  const html = unzipText(packaged.bytes, "index.html");
  assert.match(html, /data-lj-review-export="true"/);
  assert.match(html, /Review copy\. Some experiences may not be ready yet\./);
  assert.ok(htmlCount(html, STATUS) >= 1);
  assert.ok(htmlCount(html, NOTE) >= 1);
  assert.ok(htmlCount(html, NOT_READY_STATUS) >= 1);
  assert.ok(htmlCount(html, NOT_READY_NOTE) >= 1);
  assert.match(html, /data-lj-disclosure-preference="review:wf-review:/);
  assert.doesNotMatch(html, /data-lj-disclosure-preference="preview:/);
  assert.doesNotMatch(html, /#fbf7f0/);
});

test("partial review export keeps completed components and Open-style placeholders", () => {
  const page = journeyPage(3);
  const packaged = shell.assembleLearningJourneyUnifiedShellPackage({
    page: page,
    constituents: [mountableConstituent(1)],
    includeUnavailablePlaceholders: true,
    reviewExport: true,
    learnerRecordScope: "review",
    learnerRecordScopeId: "wf-partial",
    readinessByCommissionId: { c02: "not_ready" },
    runtimeScript: RUNTIME,
    fflate: fflate
  });
  assert.equal(packaged.ok, true, packaged.error && packaged.error.message);
  assert.match(packaged.zipName, /-review\.zip$/);

  const html = unzipText(packaged.bytes, "index.html");
  assert.match(html, /Completed experience c01/);
  assert.match(html, /data-persistence-page-key="review::wf-partial::/);
  assert.equal(htmlCount(html, "Completed experience"), 1);
  assert.ok(htmlCount(html, STATUS) >= 1);
  assert.ok(htmlCount(html, NOTE) >= 1);
  assert.ok(htmlCount(html, NOT_READY_STATUS) >= 1);
  assert.ok(htmlCount(html, NOT_READY_NOTE) >= 1);
  assert.match(html, /data-lj-review-export="true"/);
});

test("complete review export still carries the review notice and separate record scope", () => {
  const page = journeyPage(2);
  const packaged = shell.assembleLearningJourneyUnifiedShellPackage({
    page: page,
    constituents: [mountableConstituent(1), mountableConstituent(2)],
    includeUnavailablePlaceholders: true,
    reviewExport: true,
    learnerRecordScope: "review",
    learnerRecordScopeId: "wf-full",
    runtimeScript: RUNTIME,
    fflate: fflate
  });
  assert.equal(packaged.ok, true, packaged.error && packaged.error.message);
  assert.match(packaged.zipName, /-review\.zip$/);

  const html = unzipText(packaged.bytes, "index.html");
  assert.equal(htmlCount(html, "Completed experience"), 2);
  assert.equal(htmlCount(html, NOTE), 0);
  assert.equal(htmlCount(html, NOT_READY_NOTE), 0);
  assert.match(html, /data-lj-review-export="true"/);
  assert.match(html, /data-persistence-page-key="review::wf-full::/);
  assert.match(html, /data-lj-disclosure-preference="review:wf-full:/);
  assert.doesNotMatch(html, /data-persistence-page-key="preview::/);
});

test("published Build ZIP readiness gate remains fail-closed for incomplete journeys", () => {
  const page = journeyPage(2);

  const preflight = ljPackage.preflightLearningJourneyLearnerPackage({
    page: page,
    learningJourneyWorkflowId: "wf-lj",
    workflows: [{ id: "wf-lj", product: "learning_journey", steps: [] }],
    runStateByWorkflowId: {},
    productAcceptsCommission: () => true
  });
  assert.equal(preflight.ok, false);
  assert.ok(preflight.blockers.length >= 2);

  const closedShell = shell.buildLearningJourneyUnifiedShellHtml(page, []);
  assert.equal(closedShell.ok, false);
  assert.equal(closedShell.code, "resources_required");

  const packaged = shell.assembleLearningJourneyUnifiedShellPackage({
    page: page,
    constituents: [],
    runtimeScript: RUNTIME,
    fflate: fflate
  });
  assert.equal(packaged.ok, false);
  assert.equal(packaged.error.code, "resources_required");

  const published = shell.assembleLearningJourneyUnifiedShellPackage({
    page: page,
    constituents: [mountableConstituent(1), mountableConstituent(2)],
    runtimeScript: RUNTIME,
    fflate: fflate
  });
  assert.equal(published.ok, true, published.error && published.error.message);
  assert.equal(published.zipName, "review-journey.zip");
  const publishedHtml = unzipText(published.bytes, "index.html");
  assert.doesNotMatch(publishedHtml, /data-lj-review-export=/);
  assert.doesNotMatch(publishedHtml, /Review copy\./);
  assert.doesNotMatch(publishedHtml, /data-lj-journey-key="review:/);
  assert.doesNotMatch(publishedHtml, /data-persistence-page-key="review::/);
});

test("ZIP automatically selects review or published export without a separate Review control", () => {
  const indexHtml = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const appJs = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

  assert.doesNotMatch(indexHtml, /id="utilitiesDownloadReviewJourneyBtn"/);
  assert.match(indexHtml, /id="utilitiesDownloadPackageBtn"[\s\S]*?>\s*ZIP\s*</);
  assert.doesNotMatch(indexHtml, /id="utilitiesDownloadUnifiedJourneyBtn"/);

  const downloadStart = appJs.indexOf(
    "function handleLearningJourneyUnifiedShellPackageDownload"
  );
  const legacyStart = appJs.indexOf("function handleLearningJourneyLearnerPackageDownload");
  assert.ok(downloadStart > 0);
  assert.ok(legacyStart > downloadStart);
  const downloadBody = appJs.slice(downloadStart, legacyStart);
  assert.match(downloadBody, /var reviewExport = !preflight\.ok/);
  assert.match(downloadBody, /learnerRecordScope:\s*reviewExport \? "review" : ""/);
  assert.match(downloadBody, /"Review package downloaded\."/);
  assert.match(downloadBody, /"Learning Journey package downloaded\."/);
  assert.match(downloadBody, /lj-review-zip/);
  assert.match(downloadBody, /lj-unified-shell-zip/);
  assert.match(downloadBody, /Incomplete journeys export as review packages/);
  assert.doesNotMatch(downloadBody, /Learning Journey is not ready for export\./);

  const packageRouter = appJs.slice(
    appJs.indexOf("function handleUtilitiesDownloadLearnerPackage"),
    appJs.indexOf("function handleUtilitiesDownloadLearnerPackage") + 900
  );
  assert.match(
    packageRouter,
    /isLearningJourneyCommissioningPreviewActive\(\)[\s\S]*handleLearningJourneyUnifiedShellPackageDownload\(\)/
  );
});
