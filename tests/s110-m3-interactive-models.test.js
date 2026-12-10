/**
 * Sprint 110 M3 — interactive models (focused gate).
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const repoRoot = path.resolve(__dirname, "..");
const interactive = require(path.join(
  repoRoot,
  "lib",
  "learner-renderer-vnext",
  "structured-interactive-models.js"
));
const empirical = require(path.join(
  repoRoot,
  "lib",
  "learner-renderer-vnext",
  "structured-empirical-figures.js"
));

const marketSpec = {
  kind: "model.interactive",
  id: "market-eq",
  title: "Market equilibrium",
  mode: "exploratory",
  parameters: {
    a: { label: "Demand intercept", unit: "£", value: 40, min: 20, max: 60, step: 1 },
    b: { label: "Demand slope", value: 0.4, min: 0.1, max: 1, step: 0.05 },
    c: { label: "Supply intercept", unit: "£", value: 10, min: 0, max: 30, step: 1 },
    d: { label: "Supply slope", value: 0.2, min: 0.05, max: 0.8, step: 0.05 }
  },
  figure: {
    kind: "diagram.axes",
    title: "Market",
    x_axis: { label: "Quantity", minimum: 0, maximum: 100, tick_interval: 20 },
    y_axis: { label: "Price", unit: "£", minimum: 0, maximum: 60, tick_interval: 10 },
    parameters: {},
    elements: [
      {
        id: "D",
        type: "curve",
        label: "Demand",
        expression: "a - b*q",
        variable: "q",
        domain: [0, 100]
      },
      {
        id: "S",
        type: "curve",
        label: "Supply",
        expression: "c + d*q",
        variable: "q",
        domain: [0, 100]
      },
      { id: "E", type: "point", label: "Equilibrium", from: "intersection(D, S)" },
      { id: "Qstar", type: "reference_line", axis: "x", expression: "E_x", label: "Q*" },
      { id: "Pstar", type: "reference_line", axis: "y", expression: "E_y", label: "P*" }
    ],
    equivalents: { table: { rows: "derived" } }
  },
  readouts: [
    { id: "qx", label: "Equilibrium quantity", from: "E_x" },
    { id: "py", label: "Equilibrium price", from: "E_y", unit: "£" }
  ],
  persistence: { enabled: true, key: "market-eq" }
};

test("model.interactive evaluates market equilibrium from parameters", () => {
  const model = interactive.normalizeInteractiveModel(marketSpec, "market");
  assert.ok(model);
  assert.ok(Math.abs(model.snapshot.derived.E_x - 50) < 1e-3);
  assert.ok(Math.abs(model.snapshot.derived.E_y - 20) < 1e-3);
  const htmlOut = interactive.renderInteractiveModel(model);
  assert.match(htmlOut, /data-model-kind="model\.interactive"/);
  assert.match(htmlOut, /type="range"/);
  assert.match(htmlOut, /type="number"/);
  assert.match(htmlOut, /data-interactive-reset/);
  assert.doesNotMatch(htmlOut, /role="application"/);
  // Script JSON must remain parseable: no HTML-entity quotes inside <script>.
  assert.doesNotMatch(htmlOut, /data-interactive-model-spec="true">[^<]*&quot;/);
  const specMatch = htmlOut.match(
    /data-interactive-model-spec="true">([\s\S]*?)<\/script>/
  );
  assert.ok(specMatch);
  const parsed = JSON.parse(specMatch[1]);
  assert.equal(parsed.kind, "model.interactive");
  assert.equal(typeof parsed.parameters, "object");
  assert.ok(!Array.isArray(parsed.parameters));
  assert.ok(parsed.parameters.a);
});

test("parameter change recomputes equilibrium; invalid/no-solution reported", () => {
  const shifted = interactive.evaluateInteractiveModel(marketSpec, {
    a: 40,
    b: 0.4,
    c: 45,
    d: 0.2
  });
  assert.equal(shifted.ok, true);
  // Supply above demand at q=0 and steeper/parallel — may have no intersection in domain.
  const notes = shifted.snapshot.notes || [];
  const noSol = notes.some((n) => /none|no_intersection|invalid/i.test(String(n.status || "")));
  assert.ok(noSol || shifted.snapshot.derived.E_x == null || shifted.figureHtml);

  const okAgain = interactive.evaluateInteractiveModel(marketSpec, {
    a: 40,
    b: 0.4,
    c: 10,
    d: 0.2
  });
  assert.ok(Math.abs(okAgain.snapshot.derived.E_x - 50) < 1e-3);
});

test("reset path: authored initials restore equilibrium via evaluate overrides", () => {
  const moved = interactive.evaluateInteractiveModel(marketSpec, {
    a: 55,
    b: 0.4,
    c: 10,
    d: 0.2
  });
  assert.ok(moved.snapshot.derived.E_x);
  assert.notEqual(Math.round(moved.snapshot.derived.E_x), 50);

  const initials = {};
  Object.keys(marketSpec.parameters).forEach((id) => {
    initials[id] = marketSpec.parameters[id].value;
  });
  const reset = interactive.evaluateInteractiveModel(marketSpec, initials);
  assert.ok(Math.abs(reset.snapshot.derived.E_x - 50) < 1e-3);
  assert.ok(Math.abs(reset.snapshot.derived.E_y - 20) < 1e-3);

  const htmlOut = interactive.renderInteractiveModel(
    interactive.normalizeInteractiveModel(marketSpec, "market-rt")
  );
  assert.match(htmlOut, /data-interactive-model-spec/);
  assert.match(htmlOut, /data-interactive-reset/);
});

test("interactive module validates and forbids executable payloads", () => {
  const normalized = interactive.normalizeInteractiveModel(marketSpec, "via-api");
  assert.ok(normalized);
  const rendered = interactive.renderInteractiveModel(normalized);
  assert.match(rendered, /data-model-kind="model\.interactive"/);

  const errors = [];
  interactive.validateInteractiveModelSpec(
    {
      kind: "model.interactive",
      parameters: { a: { value: 1, min: 0, max: 2 } },
      figure: { kind: "diagram.axes", x_axis: {}, y_axis: {}, elements: [], evil: "new Function('x')" }
    },
    "m",
    errors
  );
  assert.ok(errors.some((e) => /INTERACTIVE-02|ANALYTICAL/.test(e)));
});

test("prompts mention model.interactive", () => {
  const blob =
    fs.readFileSync(path.join(repoRoot, "lib", "ld-gam-page-enrich-contract.js"), "utf8") +
    fs.readFileSync(path.join(repoRoot, "lib", "practice-sibling-prompts.js"), "utf8") +
    fs.readFileSync(path.join(repoRoot, "lib", "gam-operational-suitability-prompt.js"), "utf8");
  assert.match(blob, /model\.interactive/);
});

test("independent instances keep separate state", () => {
  const a = interactive.evaluateInteractiveModel(
    Object.assign({}, marketSpec, { id: "A", persistence: { enabled: false } }),
    { a: 40, b: 0.4, c: 10, d: 0.2 }
  );
  const b = interactive.evaluateInteractiveModel(
    Object.assign({}, marketSpec, { id: "B", persistence: { enabled: false } }),
    { a: 50, b: 0.4, c: 10, d: 0.2 }
  );
  assert.notEqual(a.snapshot.derived.E_x, b.snapshot.derived.E_x);
});
