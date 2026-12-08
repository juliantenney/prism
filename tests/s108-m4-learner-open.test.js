"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const shell = require("../lib/learning-journey-unified-shell.js");
const ljPackage = require("../lib/learning-journey-learner-package.js");

const NOTE = shell.PENDING_EXPERIENCE_NOTE;
const STATUS = shell.PENDING_EXPERIENCE_STATUS;
const PUBLISHED_KEY = "v1::published-wf::learner-page";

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
  const page = {
    artifact_type: "page",
    product_id: "learning_journey",
    title: "Preview journey",
    sections: sections,
    commissions: commissions,
    learning_journey: {
      design_intent: "Journey introduction for the learner."
    }
  };
  return Object.assign(page, extras || {});
}

function realResource(index) {
  const id = componentId(index);
  return {
    commissionId: id,
    title: "Component " + String(index).padStart(2, "0"),
    productId: "expository",
    pageKey: PUBLISHED_KEY + ":" + id,
    html:
      '<div data-renderer-root="true" data-persistence-page-key="' +
      PUBLISHED_KEY +
      ":" +
      id +
      '"><h2>Mounted ' +
      id +
      "</h2><p>Completed experience " +
      id +
      "</p></div>"
  };
}

function previewOptions(extra) {
  return Object.assign(
    {
      includeUnavailablePlaceholders: true,
      learnerRecordScope: "preview",
      learnerRecordScopeId: "wf-lj-preview",
      runtimeScript:
        "window.PRISM_LEARNER_RENDERER_VNEXT={mountLearnerResource:function(){return{ok:true,unmount:function(){}};}};",
      journalSpec: { enabled: true, title: "Learning Journal", entries: [] }
    },
    extra || {}
  );
}

function groupedRealisation(count) {
  const sizes = [10, 10, 12, 10, count - 42];
  const phases = [];
  const runs = [];
  let cursor = 1;
  sizes.forEach(function (size, phaseIndex) {
    const phaseId = "P" + (phaseIndex + 1);
    const ids = [];
    for (let n = 0; n < size; n += 1) {
      ids.push(componentId(cursor));
      cursor += 1;
    }
    phases.push({
      phase_id: phaseId,
      title: "Phase " + (phaseIndex + 1),
      indicative_minutes: size * 20,
      purpose: "PURPOSE-" + phaseId
    });
    runs.push({
      run_id: "run-" + (phaseIndex + 1),
      phase_ids: [phaseId],
      introduced_phase_ids: [phaseId],
      commission_ids: ids,
      commissioned_minutes: size * 20,
      resumed: false
    });
  });
  return {
    schema_version: "1.0.0",
    presentation: "grouped",
    phases: phases,
    runs: runs
  };
}

function uniqueComponentNav(html) {
  const seen = [];
  const re = /data-lj-nav-id="([^"]+)"/g;
  let match;
  while ((match = re.exec(html))) {
    const id = match[1];
    if (id === "overview" || id === "journal" || seen.indexOf(id) >= 0) continue;
    seen.push(id);
  }
  return seen;
}

test("no completed components stay in sequence as learner-facing pending experiences", () => {
  const page = journeyPage(3);
  const built = shell.buildLearningJourneyUnifiedShellHtml(page, [], previewOptions());
  assert.equal(built.ok, true, built.code);
  assert.equal(built.resources.length, 3);
  assert.equal(htmlCount(built.html, NOTE), 3);
  assert.equal(htmlCount(built.html, "Not created yet"), 6);
  assert.equal(htmlCount(built.html, "Completed experience"), 0);
  assert.match(built.html, /Introduction for component 2/);
  assert.match(built.html, /data-duration-minutes="20"/);
  const visible = built.html.match(/<article class="lj-shell-pending"[\s\S]*?<\/article>/g) || [];
  assert.equal(visible.length, 3);
  visible.forEach(function (article) {
    assert.match(article, new RegExp(escapeRegExp(NOTE)));
    assert.doesNotMatch(article, /placeholder|shell-owned|commission|phase id|unavailable/i);
  });
  const order = uniqueComponentNav(built.html);
  assert.deepEqual(order, ["c01", "c02", "c03"]);
  order.forEach(function (id) {
    assert.equal(htmlCount(built.html, 'data-lj-nav-id="' + id + '"'), 2);
  });
});

test("a partly completed journey keeps completed experiences and pending experiences in order", () => {
  const page = journeyPage(3);
  const built = shell.buildLearningJourneyUnifiedShellHtml(
    page,
    [realResource(2)],
    previewOptions()
  );
  assert.equal(built.ok, true, built.code);
  assert.deepEqual(
    built.resources.map((row) => row.commissionId),
    ["c01", "c02", "c03"]
  );
  assert.equal(built.resources[0].unavailable, true);
  assert.equal(built.resources[1].unavailable, false);
  assert.equal(built.resources[2].unavailable, true);
  assert.match(built.html, /Completed experience c02/);
  assert.equal(htmlCount(built.html, NOTE), 2);
  assert.match(built.html, /isPendingExperience\(entry\)/);
  assert.match(built.html, /isShellOwnedView\(entry\)\{return isOverview\(entry\)\|\|isJournal\(entry\)\|\|isPendingExperience\(entry\)/);
  assert.match(built.html, /expandPhaseGroup\(id\);var entry=findResource/);
  const manifest = JSON.parse(
    built.html.match(/id="lj-shell-manifest">([\s\S]*?)<\/script>/)[1]
  );
  const byId = Object.fromEntries(manifest.map((row) => [row.commissionId, row.kind]));
  assert.equal(byId.c01, "pending");
  assert.equal(byId.c02, "resource");
  assert.equal(byId.c03, "pending");
  assert.equal(byId.journal, "journal");
});

test("a fully completed journey renders experiences without the pending note", () => {
  const page = journeyPage(3);
  const built = shell.buildLearningJourneyUnifiedShellHtml(
    page,
    [realResource(1), realResource(2), realResource(3)],
    previewOptions()
  );
  assert.equal(built.ok, true, built.code);
  assert.equal(htmlCount(built.html, NOTE), 0);
  assert.equal(htmlCount(built.html, STATUS), 0);
  assert.equal(htmlCount(built.html, "Completed experience"), 3);
  assert.equal(
    built.resources.some((row) => row.unavailable),
    false
  );
});

test("a grouped module of 52 components keeps every component in its phase group", () => {
  const page = journeyPage(52, {
    learning_journey: {
      design_intent: "Module introduction.",
      phase_realisation: groupedRealisation(52)
    }
  });
  const resources = [1, 11, 21, 33, 43].map(realResource);
  const built = shell.buildLearningJourneyUnifiedShellHtml(page, resources, previewOptions());
  assert.equal(built.ok, true, built.code);
  assert.equal(built.resources.length, 52);
  assert.equal(htmlCount(built.html, 'data-lj-phase-group="'), 5);
  assert.equal(htmlCount(built.html, NOTE), 47);
  assert.equal(htmlCount(built.html, "Completed experience"), 5);
  assert.doesNotMatch(built.html, /PURPOSE-P/);
  const ids = built.resources.map((row) => row.commissionId);
  assert.equal(ids[0], "c01");
  assert.equal(ids[51], "c52");
  assert.equal(new Set(ids).size, 52);
  assert.equal(htmlCount(built.html, "<details class=\"lj-shell-overview__introduction\""), 0);
  assert.equal(htmlCount(built.html, "<details class=\"lj-shell-overview__run\" open "), 1);
  assert.equal(htmlCount(built.html, "<details class=\"lj-shell__phase-disclosure\" open "), 1);
  assert.equal(htmlCount(built.html, "Introduction for component 52."), 2);
});

test("preview learner records use a separate key from published records", () => {
  const page = journeyPage(1);
  const published = shell.buildLearningJourneyUnifiedShellHtml(page, [realResource(1)], {
    runtimeScript: "window.PRISM_LEARNER_RENDERER_VNEXT={mountLearnerResource:function(){return{ok:true,unmount:function(){}};}};",
    journalSpec: { enabled: true, title: "Learning Journal", entries: [] },
    artefactContract: {
      produces: [
        {
          commissionId: "c01",
          pageKey: PUBLISHED_KEY + ":c01",
          artefactId: "note",
          workspaceId: "response"
        }
      ],
      references: []
    }
  });
  const preview = shell.buildLearningJourneyUnifiedShellHtml(
    page,
    [realResource(1)],
    previewOptions({
      artefactContract: {
        produces: [
          {
            commissionId: "c01",
            pageKey: PUBLISHED_KEY + ":c01",
            artefactId: "note",
            workspaceId: "response"
          }
        ],
        references: [
          {
            commissionId: "c01",
            pageKey: PUBLISHED_KEY + ":c01",
            artefactId: "note",
            workspaceId: "response"
          }
        ]
      }
    })
  );
  assert.equal(published.ok, true);
  assert.equal(preview.ok, true);
  const publishedKey = PUBLISHED_KEY + ":c01";
  const previewKey = "preview::wf-lj-preview::" + publishedKey;
  assert.match(published.html, new RegExp('data-persistence-page-key="' + escapeRegExp(publishedKey) + '"'));
  assert.match(preview.html, new RegExp('data-persistence-page-key="' + escapeRegExp(previewKey) + '"'));
  assert.doesNotMatch(
    preview.html,
    new RegExp('data-persistence-page-key="' + escapeRegExp(publishedKey) + '"')
  );
  assert.match(preview.html, /data-lj-journey-key="preview:wf-lj-preview:/);
  assert.doesNotMatch(published.html, /data-lj-journey-key="preview:/);
  const contract = JSON.parse(
    preview.html.match(/id="lj-shell-artefact-contract">([\s\S]*?)<\/script>/)[1]
  );
  assert.equal(contract.produces[0].pageKey, previewKey);
  assert.equal(contract.references[0].commissionId, "c01");
  assert.notEqual(
    "learner-renderer-vnext:draft:" + previewKey,
    "learner-renderer-vnext:draft:" + publishedKey
  );
  assert.notEqual(
    "prism:lj-journal:ack:" + preview.journeyKey,
    "prism:lj-journal:ack:" + published.journeyKey
  );
});

test("Build still rejects an incomplete journey and does not fill pending experiences", () => {
  const page = journeyPage(2);
  const closed = shell.buildLearningJourneyUnifiedShellHtml(page, []);
  assert.equal(closed.ok, false);
  assert.equal(closed.code, "resources_required");

  const preflight = ljPackage.preflightLearningJourneyLearnerPackage({
    page: page,
    learningJourneyWorkflowId: "wf-lj",
    workflows: [{ id: "wf-lj", product: "learning_journey", steps: [] }],
    runStateByWorkflowId: {},
    productAcceptsCommission: () => true
  });
  assert.equal(preflight.ok, false);
  assert.ok(preflight.blockers.length >= 2);
  assert.ok(
    preflight.blockers.every((row) => /Missing constituent|not yet produced/i.test(row.reason))
  );

  const packaged = shell.assembleLearningJourneyUnifiedShellPackage({
    page: page,
    constituents: []
  });
  assert.equal(packaged.ok, false);
  assert.equal(packaged.error.code, "resources_required");
});

test("ambiguous and in-progress commissions are not treated as complete", () => {
  assert.equal(
    shell.learningJourneyPreviewIncludesConstituent({
      status: "complete",
      constituentWorkflowId: "wf-c1"
    }),
    true
  );
  ["ambiguous", "not_commissioned", "production", "authoring", "unsupported", "unknown", ""].forEach(
    function (status) {
      assert.equal(
        shell.learningJourneyPreviewIncludesConstituent({
          status: status,
          constituentWorkflowId: "wf-a",
          openWorkflowId: "wf-b"
        }),
        false,
        status
      );
    }
  );
  assert.equal(
    shell.learningJourneyPreviewIncludesConstituent({ status: "complete" }),
    false
  );
});

test("Open wires the learner shell and leaves other products on the existing tab path", () => {
  const app = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
  const openStart = app.indexOf("function handleUtilitiesOpenInNewTab");
  const openEnd = app.indexOf("function handleUtilitiesClear");
  const openFn = app.slice(openStart, openEnd);
  assert.match(openFn, /utilitiesCurrentViewIsLearningJourneyCommissioningPreview\(\)/);
  assert.match(openFn, /openLearningJourneyLearnerPreview\(\)/);
  assert.match(openFn, /resolveUtilitiesExportHtmlForDownload\(\)/);
  const previewStart = app.indexOf("function openLearningJourneyLearnerPreview");
  const previewFn = app.slice(previewStart, openStart);
  assert.match(previewFn, /includeUnavailablePlaceholders:\s*true/);
  assert.match(previewFn, /learnerCss:\s*getUtilityVnextProseMeasureCss\(\)/);
  assert.match(previewFn, /readinessByCommissionId/);
  assert.match(previewFn, /status === "production" \|\| status === "authoring" \|\| status === "ambiguous"/);
  assert.match(previewFn, /learnerRecordScope:\s*"preview"/);
  assert.match(previewFn, /persistRecoveredGraphics:\s*false/);
  assert.match(previewFn, /publishDiagnostics:\s*false/);
  assert.doesNotMatch(previewFn, /preflightLearningJourneyLearnerPackage/);
  assert.doesNotMatch(previewFn, /saveWorkflowRunStateStore\(/);
  assert.match(app, /buildLearningJourneyCommissioningPreviewHtml/);
  const downloadStart = app.indexOf("function handleLearningJourneyUnifiedShellPackageDownload");
  const downloadFn = app.slice(downloadStart, app.indexOf("function handleUtilitiesOpenInNewTab") > downloadStart
    ? app.indexOf("function resolveLearningJourneyUnifiedShellLib")
    : downloadStart + 4000);
  assert.match(downloadFn, /preflightLearningJourneyLearnerPackage/);
});

function htmlCount(html, needle) {
  let count = 0;
  let from = 0;
  while (from < html.length) {
    const at = html.indexOf(needle, from);
    if (at < 0) break;
    count += 1;
    from = at + needle.length;
  }
  return count;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
