/**
 * Analytical accessible equivalents: economical point columns, suppress empty tables.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const empirical = require("../lib/learner-renderer-vnext/structured-empirical-figures");

test("PPF-like points use Point | axis columns without repeating units per row", () => {
  const model = empirical.normalizeFigureSpec(
    {
      kind: "diagram.axes",
      title: "Production possibility frontier",
      accessible_description: "Bowed-out PPF with marked points.",
      x_axis: { label: "Good X", unit: "units", minimum: 0, maximum: 10, tick_interval: 2 },
      y_axis: { label: "Good Y", unit: "units", minimum: 0, maximum: 10, tick_interval: 2 },
      elements: [
        {
          id: "ppf",
          type: "curve",
          label: "Frontier",
          expression: "sqrt(100 - x^2)",
          variable: "x",
          domain: [0, 10]
        },
        { id: "feas", type: "point", label: "Feasible", x: 4, y: 4 },
        {
          id: "eff",
          type: "point",
          label: "On frontier",
          x_expression: "6",
          y_expression: "sqrt(100 - 6^2)"
        }
      ],
      equivalents: { table: { rows: "derived" } }
    },
    "ppf-economy"
  );
  assert.ok(model.table);
  assert.deepEqual(model.table.columns, ["Point", "Good X (units)", "Good Y (units)"]);
  // Axis labels already fold units once via normalizeAxis.
  assert.equal(model.table.rows.length, 2);
  assert.equal(model.table.rows[0][0], "Feasible");
  assert.equal(model.table.rows[0][1], "4");
  const html = empirical.renderEmpiricalFigure(model);
  assert.match(html, /util-table-scroll/);
  assert.doesNotMatch(html, /Good X \(units\) = 4/);
});

test("curve-only diagram suppresses empty derived-relationship table", () => {
  const model = empirical.normalizeFigureSpec(
    {
      kind: "diagram.axes",
      title: "Frontier only",
      accessible_description: "Curve without marked points.",
      x_axis: { label: "x", minimum: 0, maximum: 5, tick_interval: 1 },
      y_axis: { label: "y", minimum: 0, maximum: 5, tick_interval: 1 },
      elements: [
        {
          id: "c",
          type: "curve",
          label: "f",
          expression: "5 - x",
          variable: "x",
          domain: [0, 5]
        }
      ],
      equivalents: { table: { rows: "derived" } }
    },
    "curve-only"
  );
  assert.equal(model.table, null);
  const html = empirical.renderEmpiricalFigure(model);
  assert.doesNotMatch(html, /Derived relationships/);
  assert.doesNotMatch(html, /util-empirical-figure-table/);
});

test("authored omit suppresses derived table; authored rows are honoured", () => {
  const omitted = empirical.normalizeFigureSpec(
    {
      kind: "diagram.axes",
      title: "Omit",
      accessible_description: "Points present but authored table omitted.",
      x_axis: { label: "x", minimum: 0, maximum: 5, tick_interval: 1 },
      y_axis: { label: "y", minimum: 0, maximum: 5, tick_interval: 1 },
      elements: [{ id: "p", type: "point", label: "P", x: 1, y: 2 }],
      equivalents: { table: { omit: true } }
    },
    "omit"
  );
  assert.equal(omitted.table, null);

  const authored = empirical.normalizeFigureSpec(
    {
      kind: "diagram.axes",
      title: "Authored",
      accessible_description: "Authored equivalent table.",
      x_axis: { label: "x", minimum: 0, maximum: 5, tick_interval: 1 },
      y_axis: { label: "y", minimum: 0, maximum: 5, tick_interval: 1 },
      elements: [{ id: "p", type: "point", label: "P", x: 1, y: 2 }],
      equivalents: {
        table: {
          caption: "Authored coordinates",
          columns: ["Label", "x", "y"],
          rows: [["P", "1", "2"]]
        }
      }
    },
    "authored"
  );
  assert.equal(authored.table.caption, "Authored coordinates");
  assert.deepEqual(authored.table.rows, [["P", "1", "2"]]);
});
