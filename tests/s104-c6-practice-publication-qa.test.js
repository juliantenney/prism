/**
 * C6 Practice publication capabilities, retargeted to the Sprint 109 dedicated
 * Practice renderer and study-flow disclosure (M4 final checks).
 *
 * Enduring protections retained:
 * 1. Task evidence precedes the response; answer-bearing feedback is post-attempt.
 * 2. Matching pairs serialise without [object Object] and grade correctly.
 * 3. Practice navigation does not invent a Self assessment destination.
 * 4. Supplementary post-attempt evidence stays withheld until commitment.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { renderLearnerPageHtml, renderLearnerResourceFragment } = require("../lib/learner-renderer-vnext");
const {
  normalizeMatchingPairsMap
} = require("../lib/learner-renderer-vnext/normalize-selection.js");
const assessmentInteractive = require("../lib/learner-renderer-vnext/assessment-interactive.js");
const { installAssessmentRuntime } = require("../lib/learner-renderer-vnext/assessment-runtime.js");
const sectionNav = require("../lib/learner-renderer-vnext/sequential-section-nav.js");

function buildStudyFlowPracticePage(pairsPayload) {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Retrieving the principles of statistical and causal reasoning",
    page_synthesis: {
      preamble: "Retrieve the core distinctions.",
      closure: "Carry the distinctions forward."
    },
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              action: "Inspect the evidence table.",
              material_ids: ["A1-M1"],
              disclosure: "available"
            },
            {
              step: 2,
              action: "Match each case to its interpretation.",
              material_ids: ["A1-M2"],
              disclosure: "initial_attempt"
            },
            {
              step: 3,
              action: "Read the explanatory feedback.",
              material_ids: ["A1-M3"],
              disclosure: "post_attempt"
            }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A1",
        title: "Interpreting correlation and graphical evidence",
        materials: [
          {
            material_id: "A1-M1",
            material_type: "text",
            title: "Simulated economic evidence cases",
            body_format: "markdown",
            body:
              "### Case 1\n\n| Business | Advertising | Sales |\n| --- | --- | --- |\n| B1 | 10 | 20 |\n| B2 | 20 | 25 |\n\nPearson correlation: \\(r=0.30\\)."
          },
          {
            material_id: "A1-M2",
            material_type: "selection",
            title: "Match interpretations",
            selection: {
              form: "matching",
              prompt: "Match each case to its interpretation.",
              left: [
                { id: "case1", text: "Case 1" },
                { id: "case2", text: "Case 2" },
                { id: "case3", text: "Case 3" }
              ],
              right: [
                { id: "1a", text: "Market A stronger" },
                { id: "1b", text: "Market B stronger" },
                { id: "2c", text: "Curved zero r" },
                { id: "3c", text: "Single outlier shifts r" }
              ],
              pairs: pairsPayload
            }
          },
          {
            material_id: "A1-M3",
            material_type: "text",
            title: "Explanatory feedback",
            body: "The feedback explains each matched interpretation."
          }
        ]
      }
    ]
  };
}

function runMatchingRuntimeCheck(correctMapAttr, selectedValuesBySubject) {
  let resultHtml = "";
  let resultHidden = true;
  const attrs = {
    "data-assessment-form": "matching",
    "data-assessment-correct-map": correctMapAttr,
    "data-assessment-checked": "false"
  };
  const selects = Object.keys(selectedValuesBySubject).map((subject) => ({
    value: selectedValuesBySubject[subject],
    getAttribute(name) {
      if (name === "data-assessment-subject") return subject;
      return null;
    }
  }));
  const resultRegion = {
    get hidden() {
      return resultHidden;
    },
    set hidden(v) {
      resultHidden = !!v;
    },
    className: "",
    get innerHTML() {
      return resultHtml;
    },
    set innerHTML(v) {
      resultHtml = String(v || "");
    },
    textContent: ""
  };
  const item = {
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    setAttribute(name, val) {
      attrs[name] = String(val);
    },
    removeAttribute(name) {
      delete attrs[name];
    },
    closest() {
      return null;
    },
    querySelector(sel) {
      if (sel === "[data-assessment-result]") return resultRegion;
      return null;
    },
    querySelectorAll(sel) {
      if (sel === "select[data-assessment-pair]") return selects;
      return [];
    }
  };
  const checkButton = {
    closest(sel) {
      if (sel === "[data-assessment-check]") return checkButton;
      if (sel === ".util-assessment-item--interactive") return item;
      return null;
    }
  };
  const listeners = {};
  const root = {
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
    removeEventListener(type) {
      delete listeners[type];
    },
    querySelectorAll() {
      return [];
    },
    querySelector() {
      return null;
    }
  };
  const handle = installAssessmentRuntime(root);
  assert.equal(handle.ok, true);
  listeners.click({ target: checkButton, preventDefault() {} });
  return {
    checked: attrs["data-assessment-checked"],
    lastResult: attrs["data-assessment-last-result"] || null,
    resultHtml,
    resultHidden
  };
}

test("Task evidence precedes the matching response; feedback is post-attempt withheld", () => {
  const page = buildStudyFlowPracticePage([
    { left_id: "case1", right_id: "1b" },
    { left_id: "case2", right_id: "2c" },
    { left_id: "case3", right_id: "3c" }
  ]);
  const rendered = renderLearnerPageHtml(page, { includeRuntimeScripts: true });
  assert.equal(rendered.error, null, String(rendered.error || ""));
  const html = rendered.html;
  const evidencePos = html.indexOf("A1-M1");
  const workspacePos = html.indexOf("data-assessment-form=\"matching\"");
  const feedbackPos = html.indexOf("The feedback explains each matched interpretation.");
  const withheldPos = html.indexOf('data-practice-109-release=');
  assert.ok(evidencePos >= 0, "evidence material rendered");
  assert.ok(workspacePos >= 0, "matching workspace rendered");
  assert.ok(feedbackPos >= 0, "feedback material rendered");
  assert.ok(withheldPos >= 0, "post-attempt material is withheld");
  assert.ok(evidencePos < workspacePos, "evidence before matching response");
  assert.ok(workspacePos < feedbackPos, "matching response before post-attempt feedback");
  assert.doesNotMatch(html, /data-composition-moment|learner-check-a1-heading/);
});

test("Matching pairs normalise and serialise without [object Object], and runtime grades submissions", () => {
  const left = [
    { id: "case1", text: "Case 1" },
    { id: "case2", text: "Case 2" },
    { id: "case3", text: "Case 3" }
  ];
  const right = [
    { id: "1a", text: "Market A stronger" },
    { id: "1b", text: "Market B stronger" },
    { id: "2c", text: "Curved zero r" },
    { id: "3c", text: "Single outlier shifts r" }
  ];
  assert.deepEqual(
    normalizeMatchingPairsMap(
      [
        { left_id: "case1", right_id: "1b" },
        { left_id: "case2", right_id: "2c" },
        { left_id: "case3", right_id: "3c" }
      ],
      left,
      right
    ),
    { case1: "1b", case2: "2c", case3: "3c" }
  );
  assert.deepEqual(
    normalizeMatchingPairsMap(
      [
        { subject: "case1", match: "1b" },
        { left: "case2", right: "2c" },
        ["case3", "3c"]
      ],
      left,
      right
    ),
    { case1: "1b", case2: "2c", case3: "3c" }
  );

  const page = buildStudyFlowPracticePage([
    { left_id: "case1", right_id: "1b" },
    { left_id: "case2", right_id: "2c" },
    { left_id: "case3", right_id: "3c" }
  ]);
  const rendered = renderLearnerPageHtml(page, { includeRuntimeScripts: true });
  assert.equal(rendered.error, null);
  const withoutScripts = String(rendered.html || "").replace(/<script[\s\S]*?<\/script>/g, "");
  assert.doesNotMatch(withoutScripts, /\[object Object\]/);
  const mapMatch = rendered.html.match(/data-assessment-correct-map="([^"]+)"/);
  assert.ok(mapMatch);
  assert.equal(mapMatch[1], "case1:1b|case2:2c|case3:3c");

  const directHtml = assessmentInteractive.renderAssessmentItem(
    {
      id: "m-direct",
      item_type: "matching",
      stem: "Match each case.",
      prompt: { left, right },
      judgement: {
        pairs: [
          { left_id: "case1", right_id: "1b" },
          { left_id: "case2", right_id: "2c" },
          { left_id: "case3", right_id: "3c" }
        ]
      }
    },
    0
  );
  assert.doesNotMatch(directHtml, /\[object Object\]/);
  assert.match(directHtml, /data-assessment-correct-map="case1:1b\|case2:2c\|case3:3c"/);

  const correctRes = runMatchingRuntimeCheck(mapMatch[1], {
    case1: "1b",
    case2: "2c",
    case3: "3c"
  });
  assert.equal(correctRes.checked, "true");
  assert.equal(correctRes.lastResult, "correct");
  assert.match(correctRes.resultHtml, /Correct\./);

  const wrongRes = runMatchingRuntimeCheck(mapMatch[1], {
    case1: "1a",
    case2: "2c",
    case3: "3c"
  });
  assert.equal(wrongRes.lastResult, "incorrect");
  assert.match(wrongRes.resultHtml, /Not quite\./);

  const incompleteRes = runMatchingRuntimeCheck(mapMatch[1], {
    case1: "1b",
    case2: "",
    case3: "3c"
  });
  assert.equal(incompleteRes.lastResult, null);
  assert.match(incompleteRes.resultHtml, /Choose a match for each item before checking\./);
});

test("Published Practice navigation omits Self assessment when no assessment section exists", () => {
  const page = buildStudyFlowPracticePage([
    { left_id: "case1", right_id: "1b" },
    { left_id: "case2", right_id: "2c" },
    { left_id: "case3", right_id: "3c" }
  ]);
  const rendered = renderLearnerResourceFragment(page);
  assert.equal(rendered.error, null);
  assert.match(rendered.html, /data-assessment-check|data-assessment-form="matching"/);
  const items = sectionNav.buildSectionNavItems(rendered.html, null);
  const navIds = items.map((i) => i.id);
  assert.ok(navIds.includes("practice-preamble"));
  assert.ok(navIds.includes("activity-A1"));
  assert.ok(navIds.includes("practice-closure"));
  assert.ok(!navIds.includes("journey-assessment"));
  assert.doesNotMatch(sectionNav.renderSequentialSectionNavHtml(items), /Self assessment/);
});

test("Supplementary post-attempt evidence stays withheld until the response is committed", () => {
  const page = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Interpreting contrasting statistical relationships",
    learning_sequence: {
      ordered_activity_ids: ["A2"],
      timeline: [
        {
          activity_id: "A2",
          learner_study_flow: [
            {
              step: 1,
              action: "Inspect the retailer table.",
              material_ids: ["A2-M1"],
              disclosure: "available"
            },
            {
              step: 2,
              action: "Write your initial interpretation.",
              material_ids: [],
              disclosure: "initial_attempt"
            },
            {
              step: 3,
              action: "Compare the two correlation calculations.",
              material_ids: ["A2-M4"],
              disclosure: "post_attempt"
            }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A2",
        title: "Interpret advertising expenditure and sales revenue",
        materials: [
          {
            material_id: "A2-M1",
            material_type: "text",
            title: "Advertising expenditure and sales revenue",
            body: "| Retailer | Advertising | Sales |\n| --- | ---: | ---: |\n| R1 | 1 | 18 |\n| R10 | 10 | 15 |"
          },
          {
            material_id: "A2-M4",
            material_type: "text",
            title: "Compare two correlation calculations",
            body: "All 10 retailers: 0.47. Excluding R10: 1.00."
          }
        ]
      }
    ]
  };
  const rendered = renderLearnerPageHtml(page, { includeRuntimeScripts: false });
  assert.equal(rendered.error, null);
  assert.match(rendered.html, /Advertising expenditure and sales revenue/);
  assert.match(rendered.html, /data-practice-109-release=/);
  assert.match(rendered.html, /Compare two correlation calculations/);
  const releaseBlock = rendered.html.match(
    /<div class="practice-109-withheld"[\s\S]*?Compare two correlation calculations[\s\S]*?<\/div>/
  );
  assert.ok(releaseBlock, "post-attempt comparison is in a withheld region");
  assert.match(releaseBlock[0], /hidden/);
});
