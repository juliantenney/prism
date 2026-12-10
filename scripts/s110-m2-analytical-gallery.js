/**
 * Sprint 110 M2 — production-renderer analytical gallery.
 * One-shot operator script; not a full-suite runner.
 */
"use strict";

const fs = require("fs");
const path = require("path");

const repoRoot = path.resolve(__dirname, "..");
const outDir = path.join(
  repoRoot,
  "docs",
  "development",
  "sprints",
  "2026-12-10-sprint-110-disciplinary-graphical-representations",
  "exemplars"
);

const empirical = require(path.join(
  repoRoot,
  "lib",
  "learner-renderer-vnext",
  "structured-empirical-figures.js"
));

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function render(spec, id) {
  const model = empirical.normalizeFigureSpec(spec, id);
  if (!model) throw new Error("normalize failed: " + id);
  const html = empirical.renderEmpiricalFigure(model);
  if (!html) throw new Error("render empty: " + id);
  return { model: model, html: html };
}

const SPECS = [
  {
    id: "m2-01-supply-demand",
    title: "1. Supply and demand with computed equilibrium",
    note: "Demand P=40−0.4Q, supply P=10+0.2Q. Equilibrium from intersection(D,S) only.",
    spec: {
      kind: "diagram.axes",
      title: "Market for good X",
      accessible_description:
        "Quantity on the horizontal axis and price on the vertical axis. A downward-sloping demand curve and an upward-sloping supply curve intersect at a marked equilibrium point, with dashed reference lines at the equilibrium quantity and price.",
      x_axis: { label: "Quantity", minimum: 0, maximum: 100, tick_interval: 20 },
      y_axis: { label: "Price", unit: "£", minimum: 0, maximum: 50, tick_interval: 10 },
      elements: [
        {
          id: "D",
          type: "curve",
          label: "Demand",
          expression: "40 - 0.4*q",
          variable: "q",
          domain: [0, 100]
        },
        {
          id: "S",
          type: "curve",
          label: "Supply",
          expression: "10 + 0.2*q",
          variable: "q",
          domain: [0, 100]
        },
        { id: "E", type: "point", label: "Equilibrium", from: "intersection(D, S)" },
        { id: "Qstar", type: "reference_line", axis: "x", expression: "E_x", label: "Q*" },
        { id: "Pstar", type: "reference_line", axis: "y", expression: "E_y", label: "P*" },
        { id: "lblD", type: "label", text: "D", x: 85, y: 8 },
        { id: "lblS", type: "label", text: "S", x: 85, y: 28 }
      ],
      equivalents: { table: { caption: "Derived from evaluation snapshot", rows: "derived" } }
    }
  },
  {
    id: "m2-02-curve-shift",
    title: "2. Supply curve shift (original vs revised)",
    note: "Original supply S and revised S′ (parallel upward shift). Distinct encodings; no interactive controls.",
    spec: {
      kind: "diagram.axes",
      title: "Supply shift",
      accessible_description:
        "Demand with original supply and a revised supply curve shifted upward. Curves are distinguished by colour and dash pattern. An arrow indicates the direction of the shift.",
      x_axis: { label: "Quantity", minimum: 0, maximum: 100, tick_interval: 20 },
      y_axis: { label: "Price", unit: "£", minimum: 0, maximum: 50, tick_interval: 10 },
      elements: [
        {
          id: "D",
          type: "curve",
          label: "Demand",
          expression: "40 - 0.4*q",
          variable: "q",
          domain: [0, 100]
        },
        {
          id: "S",
          type: "curve",
          label: "Supply (original)",
          expression: "10 + 0.2*q",
          variable: "q",
          domain: [0, 100]
        },
        {
          id: "Sp",
          type: "curve",
          label: "Supply (revised)",
          expression: "18 + 0.2*q",
          variable: "q",
          domain: [0, 100],
          style: "dashed"
        },
        { id: "E0", type: "point", label: "E", from: "intersection(D, S)" },
        { id: "E1", type: "point", label: "E′", from: "intersection(D, Sp)" },
        {
          id: "shift",
          type: "arrow",
          label: "Shift",
          x1: 70,
          y1: 24,
          x2: 70,
          y2: 32
        }
      ],
      equivalents: { table: { rows: "derived" } }
    }
  },
  {
    id: "m2-03-ppf",
    title: "3. Production possibility frontier (nonlinear)",
    note: "Frontier y = sqrt(100 − x²) on [0, 10].",
    spec: {
      kind: "diagram.axes",
      title: "Production possibility frontier",
      accessible_description:
        "A bowed-out production possibility frontier relating output of good X to output of good Y. A marked feasible interior point and an arrow toward the frontier are shown.",
      x_axis: { label: "Good X", minimum: 0, maximum: 10, tick_interval: 2 },
      y_axis: { label: "Good Y", minimum: 0, maximum: 10, tick_interval: 2 },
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
        { id: "arr", type: "arrow", x1: 4, y1: 4, x2: 5.5, y2: 6.5 },
        {
          id: "eff",
          type: "point",
          label: "On frontier",
          x_expression: "6",
          y_expression: "sqrt(100 - 6^2)"
        }
      ],
      equivalents: { table: { rows: "derived" } }
    }
  },
  {
    id: "m2-04-piecewise",
    title: "4. Piecewise mathematical function",
    note: "f(x) = −x on [−2,0), 0.5x+1 on [0,4].",
    spec: {
      kind: "diagram.axes",
      title: "Piecewise function",
      accessible_description:
        "A piecewise-defined function with one expression on the negative interval and another on the non-negative interval, plotted on shared axes.",
      x_axis: { label: "x", minimum: -2, maximum: 4, tick_interval: 1 },
      y_axis: { label: "y", minimum: -1, maximum: 5, tick_interval: 1 },
      elements: [
        {
          id: "f",
          type: "curve",
          label: "f(x)",
          variable: "x",
          pieces: [
            { domain: [-2, 0], expression: "-x" },
            { domain: [0, 4], expression: "0.5*x + 1" }
          ]
        },
        { id: "brk", type: "point", label: "Join", x: 0, y: 1 }
      ],
      equivalents: { table: { rows: "derived" } }
    }
  },
  {
    id: "m2-05-discontinuity",
    title: "5. Nonlinear function with a discontinuity",
    note: "y = 1/(x−2) on [0,4]; sampling breaks across the pole.",
    spec: {
      kind: "diagram.axes",
      title: "Discontinuous rational function",
      accessible_description:
        "Graph of one over x minus two on a closed interval that includes a vertical asymptote. Separate curve segments appear on either side of the discontinuity; they are not joined across the hole.",
      x_axis: { label: "x", minimum: 0, maximum: 4, tick_interval: 1 },
      y_axis: { label: "y", minimum: -8, maximum: 8, tick_interval: 2 },
      elements: [
        {
          id: "g",
          type: "curve",
          label: "1/(x−2)",
          expression: "1/(x-2)",
          variable: "x",
          domain: [0, 4]
        },
        { id: "asym", type: "reference_line", axis: "x", at: 2, label: "x = 2" }
      ],
      equivalents: { table: { rows: "derived" } }
    }
  },
  {
    id: "m2-06-shaded-region",
    title: "6. Shaded analytical region",
    note: "Region between demand and supply on [0, Q*], with Q* from intersection.",
    spec: {
      kind: "diagram.axes",
      title: "Region between curves",
      accessible_description:
        "Demand and supply curves with a shaded region between them from the origin to the equilibrium quantity. The shaded fill uses a patterned encoding distinct from the curve strokes.",
      x_axis: { label: "Quantity", minimum: 0, maximum: 80, tick_interval: 20 },
      y_axis: { label: "Price", unit: "£", minimum: 0, maximum: 40, tick_interval: 10 },
      elements: [
        {
          id: "D",
          type: "curve",
          label: "Demand",
          expression: "40 - 0.4*q",
          variable: "q",
          domain: [0, 80]
        },
        {
          id: "S",
          type: "curve",
          label: "Supply",
          expression: "10 + 0.2*q",
          variable: "q",
          domain: [0, 80]
        },
        { id: "E", type: "point", label: "Equilibrium", from: "intersection(D, S)" },
        {
          id: "between",
          type: "region",
          label: "Area between curves",
          between: "D, S",
          domain: [0, 50]
        }
      ],
      equivalents: { table: { rows: "derived" } }
    }
  },
  {
    id: "m2-07-non-economics",
    title: "7. Non-economics disciplinary example (physics)",
    note: "Simple harmonic motion y = 3*sin(x) with a marked peak from the evaluator.",
    spec: {
      kind: "diagram.axes",
      title: "Simple harmonic motion",
      accessible_description:
        "Displacement against phase angle for a sinusoidal oscillation of amplitude three. A marked peak point and a horizontal reference at zero displacement are shown.",
      x_axis: { label: "Phase (rad)", minimum: 0, maximum: 6.3, tick_interval: 1.57 },
      y_axis: { label: "Displacement", minimum: -4, maximum: 4, tick_interval: 1 },
      elements: [
        {
          id: "osc",
          type: "curve",
          label: "y = 3 sin(x)",
          expression: "3*sin(x)",
          variable: "x",
          domain: [0, 6.283185307179586]
        },
        { id: "zero", type: "reference_line", axis: "y", at: 0, label: "Equilibrium position" },
        {
          id: "peak",
          type: "point",
          label: "Peak",
          x_expression: "1.5707963267948966",
          y_expression: "3*sin(1.5707963267948966)"
        },
        { id: "seg", type: "segment", x1: 0, y1: 0, x2: 1.5707963267948966, y2: 3, line_style: "dashed" }
      ],
      equivalents: { table: { rows: "derived" } }
    }
  }
];

function main() {
  ensureDir(outDir);
  const sections = [];
  const derivedChecks = [];

  SPECS.forEach(function (item) {
    const rendered = render(item.spec, item.id);
    const snap = rendered.model.snapshot;
    derivedChecks.push({
      id: item.id,
      derived: snap.derived,
      notes: snap.notes,
      curveCount: (snap.geometry.curves || []).length,
      pointCount: (snap.geometry.points || []).length,
      regionCount: (snap.geometry.regions || []).length,
      gapCount: (snap.geometry.curves || []).reduce(function (n, c) {
        return n + ((c.gaps && c.gaps.length) || 0);
      }, 0)
    });
    sections.push(
      '<section class="exemplar" id="' +
        item.id +
        '"><h2>' +
        item.title +
        "</h2><p class=\"note\">" +
        item.note +
        "</p>" +
        rendered.html +
        "</section>"
    );
  });

  const doc =
    "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\">" +
    "<title>Sprint 110 M2 — Analytical diagrams gallery</title>" +
    "<style>" +
    "body{font-family:system-ui,-apple-system,sans-serif;margin:1.5rem auto;max-width:760px;background:#f8fafc;color:#0f172a;line-height:1.45}" +
    "h1{font-size:1.5rem;margin:0 0 0.5rem}h2{font-size:1.15rem;margin:1.75rem 0 0.35rem}" +
    ".note{color:#475569;font-size:0.95rem;margin:0 0 0.75rem}" +
    "ul.util-empirical-figure-legend{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:0.75rem;margin:0.5rem 0}" +
    "table{border-collapse:collapse;width:100%;margin:0.75rem 0;background:#fff}" +
    "th,td{border:1px solid #cbd5e1;padding:0.35rem 0.5rem;text-align:left}" +
    "caption{font-weight:600;text-align:left;margin-bottom:0.35rem}" +
    ".meta{font-size:0.9rem;color:#64748b;margin-bottom:1.5rem}" +
    "</style></head><body>" +
    "<h1>Sprint 110 M2 — Analytical diagrams</h1>" +
    "<p class=\"meta\">Production renderers (<code>structured-analytical-diagrams</code> via shared catalogue path). " +
    "All derived values originate from the restricted evaluator. M3 interactive runtime is not included.</p>" +
    sections.join("\n") +
    "</body></html>";

  const galleryPath = path.join(outDir, "m2-analytical-gallery.html");
  fs.writeFileSync(galleryPath, doc, "utf8");
  fs.writeFileSync(
    path.join(outDir, "m2-analytical-gallery-snapshot.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), checks: derivedChecks }, null, 2),
    "utf8"
  );

  // Sanity: supply–demand equilibrium
  const sd = derivedChecks.find(function (c) {
    return c.id === "m2-01-supply-demand";
  });
  if (!sd || Math.abs(sd.derived.E_x - 50) > 1e-3 || Math.abs(sd.derived.E_y - 20) > 1e-3) {
    throw new Error("Supply–demand equilibrium mismatch: " + JSON.stringify(sd && sd.derived));
  }
  if (!(derivedChecks.find(function (c) { return c.id === "m2-05-discontinuity"; }).gapCount >= 1)) {
    throw new Error("Expected discontinuity gaps");
  }
  if (!(derivedChecks.find(function (c) { return c.id === "m2-06-shaded-region"; }).regionCount >= 1)) {
    throw new Error("Expected shaded region");
  }

  console.log("Wrote", galleryPath);
  console.log("Equilibrium E≈(", sd.derived.E_x, ",", sd.derived.E_y, ")");
}

main();
