"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const renderer = require("../lib/practice-contract-109-render.js");
const study = require("../lib/practice-study-flow.js");
const { renderLearnerPageHtml } = require("../lib/learner-renderer-vnext/render-learner-page.js");

const EXEMPLAR_PATH = path.join(
  __dirname,
  "fixtures",
  "s109-m3",
  "practice-109-exemplars.html"
);

function step(n, action, materialIds, disclosure) {
  return {
    step: n,
    action: action,
    material_ids: materialIds,
    disclosure: disclosure
  };
}

function hiddenFields(id) {
  return {
    learner_task: "TASK-" + id + " First, do not show this opening-word split.",
    expected_output: "OUTPUT-" + id,
    reasoning_orientation: "COGNITION-" + id,
    prior_knowledge_activation: "COGNITION-PRIOR-" + id,
    self_explanation_prompt: "COGNITION-SELF-" + id,
    transfer_or_application_task: "COGNITION-TRANSFER-" + id,
    episode_plan: {
      beats: [{ id: "do", function: "worked_thinking" }]
    }
  };
}

function activity(id, title, flow, materials) {
  return Object.assign(
    {
      activity_id: id,
      title: title,
      learner_study_flow: flow,
      materials: materials || [],
      required_materials: materials || []
    },
    hiddenFields(id)
  );
}

function page(spec) {
  const activities = spec.activities;
  const timeline = activities.map(function (item) {
    return {
      activity_id: item.activity_id,
      learner_study_flow: item.learner_study_flow
    };
  });
  const synthesis = {
    overview: "OVERVIEW-" + spec.exemplar,
    learning_purpose: "PURPOSE-" + spec.exemplar,
    knowledge_summary: "SUMMARY-" + spec.exemplar,
    study_tips: "TIP-" + spec.exemplar,
    closing_paragraph: "CLOSING-" + spec.exemplar
  };
  if (spec.preamble) synthesis.preamble = spec.preamble;
  if (spec.closure) synthesis.closure = spec.closure;
  const built = {
    exemplar_id: spec.exemplar,
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: spec.title,
    page_synthesis: synthesis,
    activities: activities,
    learning_sequence: {
      ordered_activity_ids: activities.map(function (item) {
        return item.activity_id;
      }),
      timeline: timeline
    }
  };
  if (spec.minutes) built.learning_sequence.total_duration_minutes = spec.minutes;
  if (spec.image) built.editorial_opening_image = spec.image;
  if (spec.journey) built.journey_id = spec.journey;
  return built;
}

const SCHEMATIC_PLOT = {
  title: "Schematic comparison",
  x_axis: {
    label: "Measure A",
    scale: "linear",
    minimum: 0,
    maximum: 2,
    tick_interval: 1
  },
  y_axis: {
    label: "Measure B",
    scale: "linear",
    minimum: 0,
    maximum: 2,
    tick_interval: 1
  },
  observations: [
    { id: "P1", label: "P1", x: 1, y: 1 },
    { id: "P2", label: "P2", x: 2, y: 2 }
  ],
  show_point_labels: true,
  accessible_description: "Schematic plot with two points."
};

const LINE_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><rect width="320" height="120" fill="#f5f5f8"/><line x1="24" y1="96" x2="296" y2="28" stroke="#1d4ed8" stroke-width="2"/></svg>'
  );

function exemplars() {
  return [
    page({
      exemplar: "worked-example",
      title: "Worked example then attempt",
      minutes: 10,
      preamble: "Use the worked reading, then try the comparison yourself.",
      closure: "Leave the comparison in your own words.",
      image: {
        decision: "asset",
        alt_text: "A straight line rising across a plain field.",
        src: LINE_SVG
      },
      activities: [
        activity(
          "A-example",
          "Read, then compare",
          [
            step(1, "Follow the worked reading.", ["M-example", "M-plot"], "available"),
            step(2, "Now compare the two readings.", ["M-prompt"], "initial_attempt")
          ],
          [
            {
              material_id: "M-example",
              material_type: "worked_example",
              title: "Two readings of a line",
              body_format: "markdown",
              body:
                "Read the fitted line before you answer.\n\n| Reading | What it uses |\n| --- | --- |\n| Fitted line | The whole set of points |\n| Single point | One case |\n\nThe slope is \\(b_1\\)."
            },
            {
              material_id: "M-plot",
              material_type: "text",
              title: "Schematic plot",
              scatterplot: SCHEMATIC_PLOT
            },
            {
              material_id: "M-prompt",
              material_type: "text",
              title: "Your comparison",
              body: "The two readings are in front of you."
            }
          ]
        )
      ]
    }),
    page({
      exemplar: "attempt-first",
      title: "Attempt then explanation",
      activities: [
        activity(
          "A-attempt",
          "Commit, then read",
          [
            step(1, "Make the comparison before you read the note.", ["M-stem"], "initial_attempt"),
            step(2, "Read the note on your comparison.", ["M-note"], "post_attempt")
          ],
          [
            {
              material_id: "M-stem",
              material_type: "text",
              body: "Two readings of the same line are available."
            },
            {
              material_id: "M-note",
              material_type: "text",
              body: "The fitted reading uses every point. A single point does not."
            }
          ]
        )
      ]
    }),
    page({
      exemplar: "selection",
      title: "Selection with feedback",
      activities: [
        activity(
          "A-select",
          "Choose a reading",
          [step(1, "Choose the statement that matches the line.", ["M-sel"], "initial_attempt")],
          [
            {
              material_id: "M-sel",
              material_type: "selection",
              title: "The line",
              response_fulfilment: { response_kind: "selection" },
              selection: {
                form: "single_select",
                prompt: "Which statement describes the line?",
                options: [
                  { key: "fitted", text: "The line is a fitted summary." },
                  { key: "case", text: "The line is one case." }
                ],
                correct_answer: "fitted",
                feedback: "The line summarises the plotted points.",
                option_feedback: {
                  fitted: "That matches the fitted line.",
                  case: "One point is not the line."
                }
              }
            }
          ]
        )
      ]
    }),
    page({
      exemplar: "multi-response",
      title: "Two responses",
      activities: [
        activity(
          "A-multi",
          "Two separate comparisons",
          [
            step(1, "First comparison.", ["M-r1"], "initial_attempt"),
            step(2, "Read the first note.", ["M-p1"], "post_attempt"),
            step(3, "Second comparison.", ["M-r2"], "independent_completion"),
            step(4, "Read the second note.", ["M-p2"], "post_attempt_feedback")
          ],
          [
            { material_id: "M-r1", material_type: "text", body: "Stimulus for the first comparison." },
            { material_id: "M-p1", material_type: "text", body: "First note, released only by the first response." },
            { material_id: "M-r2", material_type: "text", body: "Stimulus for the second comparison." },
            { material_id: "M-p2", material_type: "text", body: "Second note, released only by the second response." }
          ]
        )
      ]
    }),
    page({
      exemplar: "production",
      title: "Production, feedback, revision",
      activities: [
        activity(
          "A-produce",
          "Write, then revise",
          [
            step(1, "Write the comparison in your own words.", ["M-brief"], "initial_attempt"),
            step(2, "Read the note, then return to your comparison.", ["M-feedback"], "post_attempt"),
            step(3, "Revise the comparison you already wrote.", [], "reconsideration")
          ],
          [
            {
              material_id: "M-brief",
              material_type: "text",
              body: "Write from the two readings. Do not add a second answer box later."
            },
            {
              material_id: "M-feedback",
              material_type: "text",
              body: "A fitted reading has to account for every point."
            }
          ]
        )
      ]
    }),
    page({
      exemplar: "evaluative",
      title: "Evaluate the comparison",
      activities: [
        activity(
          "A-eval",
          "Judge the comparison",
          [
            step(1, "Read the two claims.", ["M-claims"], "available"),
            step(2, "Judge which comparison is better supported.", [], "independent_reflection")
          ],
          [
            {
              material_id: "M-claims",
              material_type: "text",
              body: "Claim A uses the fitted line. Claim B uses one point."
            }
          ]
        )
      ]
    }),
    page({
      exemplar: "material-free",
      title: "Response without a new material",
      activities: [
        activity(
          "A-free",
          "Use the earlier comparison",
          [step(1, "Use the earlier comparison.", [], "independent_reflection")],
          []
        )
      ]
    }),
    page({
      exemplar: "journey",
      title: "Practice in a journey",
      minutes: 10,
      journey: "LJ-schematic",
      preamble: "This follows the comparison you just read.",
      closure: "The next component uses this comparison.",
      activities: [
        activity(
          "A-j1",
          "First comparison",
          [step(1, "Carry the earlier reading into this comparison.", [], "initial_attempt")],
          []
        ),
        activity(
          "A-j2",
          "Second comparison",
          [step(1, "Make a second comparison from the same reading.", [], "independent_completion")],
          []
        )
      ]
    }),
    page({
      exemplar: "standalone",
      title: "Standalone practice",
      preamble: "Practise reading a fitted line.",
      activities: [
        activity(
          "A-stand",
          "A fitted line",
          [step(1, "Describe what the fitted line is doing.", [], "initial_attempt")],
          []
        )
      ]
    })
  ];
}

function article(doc, exemplar) {
  const token = 'data-exemplar="' + exemplar + '"';
  const marker = doc.indexOf(token);
  if (marker < 0) throw new Error("missing exemplar " + exemplar);
  const start = doc.lastIndexOf("<article ", marker);
  const re = /<\/?article\b[^>]*>/gi;
  re.lastIndex = start;
  let depth = 0;
  let match;
  while ((match = re.exec(doc))) {
    if (match[0][1] === "/") depth -= 1;
    else depth += 1;
    if (depth === 0) return doc.slice(start, match.index + match[0].length);
  }
  throw new Error("unclosed exemplar " + exemplar);
}

function visibleText(fragment) {
  return fragment
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function count(fragment, pattern) {
  const found = String(fragment || "").match(pattern);
  return found ? found.length : 0;
}

test("contract 109 exemplars render the authored study flow", () => {
  const pages = exemplars();
  pages.forEach(function (item) {
    const built = study.buildPracticeLearningSequencePartial(item);
    assert.equal(built.ok, true, JSON.stringify(built.errors || built));
  });
  const before = JSON.stringify(pages);
  const doc = renderer.renderPracticeContract109Document(pages);
  assert.equal(JSON.stringify(pages), before);
  pages.forEach(function (item) {
    assert.equal(item.practice_presentation, undefined);
  });

  fs.mkdirSync(path.dirname(EXEMPLAR_PATH), { recursive: true });
  fs.writeFileSync(EXEMPLAR_PATH, doc);

  const worked = article(doc, "worked-example");
  assert.match(worked, /Follow the worked reading\./);
  assert.match(worked, /Now compare the two readings\./);
  assert.match(worked, /Fitted line/);
  assert.match(worked, /The whole set of points/);
  assert.match(worked, /b_1/);
  assert.match(worked, /Schematic plot with two points\./);
  assert.match(worked, /class="practice-109-preamble util-prose-measure"/);
  assert.match(worked, /class="practice-109-closure util-prose-measure"/);
  assert.match(worked, /alt="A straight line rising across a plain field\."/);
  assert.match(worked, /10 minutes/);
  assert.ok(worked.indexOf("Follow the worked reading.") < worked.indexOf("Now compare the two readings."));
  assert.ok(worked.indexOf("Fitted line") < worked.indexOf("Now compare the two readings."));
  assert.equal(count(worked, /<textarea/g), 1);
  assert.equal(count(visibleText(worked).match(/Now compare the two readings\./g) || []), 1);

  const attempt = article(doc, "attempt-first");
  assert.match(attempt, /Make the comparison before you read the note\./);
  assert.match(attempt, /data-practice-109-release="practice-109-A-attempt-step-1"/);
  assert.match(attempt, /hidden/);
  assert.match(attempt, /The fitted reading uses every point/);
  assert.equal(count(attempt, /<textarea/g), 1);
  assert.equal(count(attempt, /practice-109-preamble/g), 0);
  assert.equal(count(attempt, /practice-109-closure/g), 0);
  assert.equal(count(attempt, /practice-109-editorial/g), 0);
  assert.equal(count(attempt, /practice-109-duration/g), 0);
  assert.ok(
    attempt.indexOf("Make the comparison before you read the note.") <
      attempt.indexOf("The fitted reading uses every point")
  );

  const selection = article(doc, "selection");
  assert.match(selection, /Choose the statement that matches the line\./);
  assert.match(selection, /Which statement describes the line\?/);
  assert.match(selection, /data-assessment-check/);
  assert.match(selection, /data-assessment-result/);
  assert.match(selection, /The line summarises the plotted points\./);
  assert.match(selection, /data-workspace-kind="assessment_selection"/);
  assert.doesNotMatch(selection, /Question \d/);
  assert.match(selection, /The line/);
  assert.equal(count(selection, /<textarea/g), 0);
  assert.equal(count(selection, /data-practice-109-commit/g), 0);
  assert.equal(count(selection, /data-assessment-result/g), 1);
  assert.equal(count(visibleText(selection).match(/Choose the statement that matches the line\./g) || []), 1);

  const multi = article(doc, "multi-response");
  assert.match(multi, /data-practice-109-release="practice-109-A-multi-step-1"/);
  assert.match(multi, /data-practice-109-release="practice-109-A-multi-step-3"/);
  assert.match(multi, /First note, released only by the first response\./);
  assert.match(multi, /Second note, released only by the second response\./);
  assert.equal(count(multi, /<textarea/g), 2);
  assert.equal(count(multi, /data-practice-109-commit/g), 2);
  const firstRelease = multi.indexOf('data-practice-109-release="practice-109-A-multi-step-1"');
  const secondRelease = multi.indexOf('data-practice-109-release="practice-109-A-multi-step-3"');
  const firstNote = multi.indexOf("First note, released only by the first response.");
  const secondNote = multi.indexOf("Second note, released only by the second response.");
  assert.ok(firstRelease < firstNote && firstNote < secondRelease);
  assert.ok(secondRelease < secondNote);
  assert.equal(count(visibleText(multi).match(/First comparison\./g) || []), 1);
  assert.equal(count(visibleText(multi).match(/Second comparison\./g) || []), 1);

  const production = article(doc, "production");
  assert.equal(count(production, /<textarea/g), 1);
  assert.match(production, /data-practice-109-reconsideration-for="practice-109-A-produce-step-1"/);
  assert.match(production, /Revise the comparison you already wrote\./);
  assert.match(production, /A fitted reading has to account for every point\./);
  assert.ok(
    production.indexOf("Write the comparison in your own words.") <
      production.indexOf("Revise the comparison you already wrote.")
  );
  assert.equal(count(production, /data-practice-109-response=/g), 1);

  const evaluative = article(doc, "evaluative");
  assert.match(evaluative, /Claim A uses the fitted line/);
  assert.match(evaluative, /Judge which comparison is better supported\./);
  assert.equal(count(evaluative, /<textarea/g), 1);
  assert.doesNotMatch(evaluative, /data-composition-moment|Explore the idea|What to produce/);
  assert.ok(evaluative.indexOf("Claim A uses the fitted line") < evaluative.indexOf("Judge which comparison"));

  const free = article(doc, "material-free");
  assert.match(free, /Use the earlier comparison\./);
  assert.equal(count(free, /<textarea/g), 1);
  assert.equal(count(free, /data-material-id/g), 0);
  assert.equal(count(free, /data-practice-109-commit/g), 0);

  const journey = article(doc, "journey");
  assert.match(journey, /data-practice-context="journey"/);
  assert.match(journey, /This follows the comparison you just read\./);
  assert.match(journey, /The next component uses this comparison\./);
  assert.equal(count(journey, /practice-109-activity-title/g), 2);
  assert.equal(count(journey, /<textarea/g), 2);
  assert.match(journey, /data-activity-id="A-j1"/);
  assert.match(journey, /data-activity-id="A-j2"/);

  const standalone = article(doc, "standalone");
  assert.match(standalone, /data-practice-context="standalone"/);
  assert.match(standalone, /class="practice-109-preamble util-prose-measure"/);
  assert.equal(count(standalone, /practice-109-closure/g), 0);
  assert.doesNotMatch(standalone, /LJ-schematic/);

  const visible = visibleText(doc);
  ["TASK-", "OUTPUT-", "COGNITION-", "PURPOSE-", "SUMMARY-", "TIP-", "OVERVIEW-", "CLOSING-", "worked_thinking"].forEach(
    function (token) {
      assert.equal(visible.indexOf(token), -1, token);
    }
  );
  assert.doesNotMatch(doc, /data-composition-moment|Explore the idea|What to produce/);
  assert.match(doc, /<label\b[^>]*for="practice-109-/);
  assert.match(selection, /<legend\b/);
  assert.match(doc, /data-practice-109-release=/);
  assert.match(doc, /initializeLearnerDraftPersistence/);
  assert.match(doc, /data-assessment-check/);
});

test("Practice publication uses the dedicated renderer and Interactive keeps moment composition", () => {
  const live = fs.readFileSync(
    path.join(__dirname, "..", "lib", "learner-renderer-vnext", "render-learner-page.js"),
    "utf8"
  );
  const compose = fs.readFileSync(
    path.join(__dirname, "..", "lib", "learner-renderer-vnext", "compose-page-model.js"),
    "utf8"
  );
  assert.match(live, /isPracticeLearnerPage/);
  assert.match(live, /renderPracticeContract109/);
  assert.doesNotMatch(compose, /renderPracticeContract109|practice-contract-109/);
  const practice = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Compare the line",
    page_synthesis: { preamble: "The line is the fit." },
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            { step: 1, action: "Compare this household.", material_ids: [], disclosure: "initial_attempt" }
          ]
        }
      ]
    },
    activities: [
      {
        activity_id: "A1",
        title: "Compare two readings",
        learner_task: "First, interpret the line before you compare."
      }
    ]
  };
  const rendered = renderLearnerPageHtml(practice, { includeRuntimeScripts: false });
  assert.equal(rendered.error, null);
  assert.match(rendered.html, /data-page-kind="practice"/);
  assert.match(rendered.html, /id="practice-preamble"/);
  assert.match(rendered.html, /id="activity-A1"/);
  assert.match(rendered.html, /Compare this household\./);
  assert.doesNotMatch(rendered.html, /data-composition-moment|First, interpret the line before you compare/);
  assert.equal(practice.practice_presentation, undefined);
  const interactive = {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "interactive",
    page_kind: "interactive",
    title: "Interactive comparison",
    activities: [
      {
        activity_id: "A1",
        title: "Compare two readings",
        learner_task: "First, interpret the line before you compare.",
        materials: [],
        episode_plan: {
          archetype: "apply",
          beats: [
            { id: "orient", function: "framing" },
            { id: "model", function: "worked_thinking" },
            { id: "do", function: "guided_practice" },
            { id: "check", function: "verification" }
          ]
        }
      }
    ]
  };
  const interactiveRendered = renderLearnerPageHtml(interactive, { includeRuntimeScripts: false });
  assert.equal(interactiveRendered.error, null);
  assert.match(interactiveRendered.html, /data-page-kind="interactive"/);
  assert.match(interactiveRendered.html, /First, interpret the line before you compare\./);
  assert.doesNotMatch(interactiveRendered.html, /practice-109-action|data-page-kind="practice"/);
});
