/**
 * Sprint 110 M3 — interactive gallery + standalone/unified publication evidence.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const fflate = require("fflate");

const repoRoot = path.resolve(__dirname, "..");
const outDir = path.join(
  repoRoot,
  "docs",
  "development",
  "sprints",
  "2026-12-10-sprint-110-disciplinary-graphical-representations",
  "exemplars"
);
const pubDir = path.join(outDir, "publication");

const interactive = require(path.join(
  repoRoot,
  "lib",
  "learner-renderer-vnext",
  "structured-interactive-models.js"
));
const exportRuntimeSource = fs.readFileSync(
  path.join(repoRoot, "lib", "learner-renderer-vnext-export-runtime.js"),
  "utf8"
);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

/**
 * Safe to embed JS inside a classic <script> element.
 * - Prevent premature </script> close
 * - Neutralize <script …> string literals so static HTML scanners / nested
 *   markup inside the bundle cannot be mistaken for real DOM script nodes
 */
function escapeScriptContent(source) {
  return String(source || "")
    .replace(/<\/script/gi, "<\\/script")
    .replace(/<script/gi, "\\u003cscript");
}

const SHARED_STYLES =
  "body{font-family:system-ui,-apple-system,sans-serif;margin:1.5rem auto;max-width:820px;background:#f8fafc;color:#0f172a;line-height:1.45}" +
  "h1{font-size:1.5rem}h2{font-size:1.15rem;margin-top:1.75rem}.note{color:#475569}.meta{color:#64748b;font-size:0.9rem}" +
  "ul.util-empirical-figure-legend{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:0.75rem}" +
  "table{border-collapse:collapse;width:100%;margin:0.75rem 0;background:#fff}th,td{border:1px solid #cbd5e1;padding:0.35rem 0.5rem}";

const MOUNT_BOOT =
  "(function(){var g=typeof globalThis!=='undefined'?globalThis:window;" +
  "var api=g.PRISM_LEARNER_RENDERER_VNEXT||(g.module&&g.module.exports);" +
  "if(api&&typeof api.mountAllInteractiveModels==='function'){" +
  "api.mountAllInteractiveModels(document);" +
  "}})();";

function wrapSelfContainedHtml(title, bodyInner, styles) {
  return (
    "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>" +
    title +
    "</title><style>" +
    (styles || SHARED_STYLES) +
    "</style></head><body>" +
    bodyInner +
    "<script>\n" +
    escapeScriptContent(exportRuntimeSource) +
    "\n</script>\n<script>\n" +
    MOUNT_BOOT +
    "\n</script></body></html>"
  );
}

function marketFigure(extraElements) {
  return {
    kind: "diagram.axes",
    title: "Market",
    accessible_description:
      "Quantity and price axes with demand and supply curves. Equilibrium and reference lines update from the evaluated model.",
    x_axis: { label: "Quantity", minimum: 0, maximum: 100, tick_interval: 20 },
    y_axis: { label: "Price", unit: "£", minimum: 0, maximum: 60, tick_interval: 10 },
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
    ].concat(extraElements || []),
    equivalents: { table: { rows: "derived" } }
  };
}

const SPECS = [
  {
    id: "m3-01-market",
    title: "1. Market equilibrium",
    note: "Manipulate demand and supply intercepts/slopes; equilibrium and reference lines recompute.",
    spec: {
      kind: "model.interactive",
      id: "m3-01-market",
      title: "Market equilibrium",
      mode: "exploratory",
      parameters: {
        a: { label: "Demand intercept", unit: "£", value: 40, min: 20, max: 60, step: 1 },
        b: { label: "Demand slope", value: 0.4, min: 0.1, max: 1, step: 0.05 },
        c: { label: "Supply intercept", unit: "£", value: 10, min: 0, max: 30, step: 1 },
        d: { label: "Supply slope", value: 0.2, min: 0.05, max: 0.8, step: 0.05 }
      },
      figure: marketFigure(),
      readouts: [
        { id: "qx", label: "Equilibrium quantity", from: "E_x" },
        { id: "py", label: "Equilibrium price", from: "E_y", unit: "£" }
      ],
      persistence: { enabled: true, key: "m3-01-market" }
    }
  },
  {
    id: "m3-02-budget",
    title: "2. Budget constraint",
    note: "Income and prices set intercepts; constraint line recomputes.",
    spec: {
      kind: "model.interactive",
      id: "m3-02-budget",
      title: "Budget constraint",
      mode: "exploratory",
      parameters: {
        m: { label: "Income", unit: "£", value: 100, min: 40, max: 200, step: 5 },
        px: { label: "Price of X", unit: "£", value: 10, min: 2, max: 40, step: 1 },
        py: { label: "Price of Y", unit: "£", value: 20, min: 2, max: 40, step: 1 }
      },
      derived: {
        x_intercept: { expression: "m / px", label: "X intercept", unit: "units" },
        y_intercept: { expression: "m / py", label: "Y intercept", unit: "units" }
      },
      figure: {
        kind: "diagram.axes",
        title: "Budget set",
        accessible_description: "Budget line in good-X / good-Y space with intercepts from income and prices.",
        x_axis: { label: "Good X", minimum: 0, maximum: 50, tick_interval: 10 },
        y_axis: { label: "Good Y", minimum: 0, maximum: 50, tick_interval: 10 },
        elements: [
          {
            id: "B",
            type: "curve",
            label: "Budget line",
            expression: "(m - px*x) / py",
            variable: "x",
            domain: [0, 50]
          },
          {
            id: "Xi",
            type: "point",
            label: "X intercept",
            x_expression: "m / px",
            y_expression: "0"
          },
          {
            id: "Yi",
            type: "point",
            label: "Y intercept",
            x_expression: "0",
            y_expression: "m / py"
          }
        ],
        equivalents: { table: { rows: "derived" } }
      },
      readouts: [
        { id: "xi", label: "X intercept", from: "x_intercept", unit: "units" },
        { id: "yi", label: "Y intercept", from: "y_intercept", unit: "units" }
      ]
    }
  },
  {
    id: "m3-03-ppf",
    title: "3. Production possibility frontier",
    note: "Capacity parameter scales the nonlinear frontier; investigate feasible combinations.",
    spec: {
      kind: "model.interactive",
      id: "m3-03-ppf",
      title: "Production possibility frontier",
      mode: "exploratory",
      parameters: {
        capacity: { label: "Productive capacity", value: 10, min: 4, max: 14, step: 0.5 }
      },
      figure: {
        kind: "diagram.axes",
        title: "PPF",
        accessible_description: "Nonlinear production possibility frontier scaled by productive capacity.",
        x_axis: { label: "Good X", minimum: 0, maximum: 14, tick_interval: 2 },
        y_axis: { label: "Good Y", minimum: 0, maximum: 14, tick_interval: 2 },
        elements: [
          {
            id: "ppf",
            type: "curve",
            label: "Frontier",
            expression: "sqrt(capacity^2 - x^2)",
            variable: "x",
            domain: [0, 14]
          },
          { id: "feas", type: "point", label: "Feasible", x: 3, y: 3 }
        ],
        equivalents: { table: { rows: "derived" } }
      },
      readouts: [{ id: "cap", label: "Capacity", from: "capacity" }]
    }
  },
  {
    id: "m3-04-tax",
    title: "4. Tax incidence",
    note: "Per-unit tax shifts supply; equilibrium and tax wedge recompute.",
    spec: {
      kind: "model.interactive",
      id: "m3-04-tax",
      title: "Tax incidence",
      mode: "exploratory",
      parameters: {
        a: { label: "Demand intercept", unit: "£", value: 40, min: 25, max: 55, step: 1 },
        b: { label: "Demand slope", value: 0.4, min: 0.2, max: 0.8, step: 0.05 },
        c: { label: "Supply intercept", unit: "£", value: 10, min: 0, max: 20, step: 1 },
        d: { label: "Supply slope", value: 0.2, min: 0.1, max: 0.5, step: 0.05 },
        t: { label: "Per-unit tax", unit: "£", value: 6, min: 0, max: 20, step: 1 }
      },
      figure: {
        kind: "diagram.axes",
        title: "Market with tax",
        accessible_description:
          "Demand, untaxed supply and taxed supply. Equilibria and the vertical tax wedge update from the model.",
        x_axis: { label: "Quantity", minimum: 0, maximum: 100, tick_interval: 20 },
        y_axis: { label: "Price", unit: "£", minimum: 0, maximum: 60, tick_interval: 10 },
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
          {
            id: "St",
            type: "curve",
            label: "Supply + tax",
            expression: "c + t + d*q",
            variable: "q",
            domain: [0, 100],
            style: "dashed"
          },
          { id: "E0", type: "point", label: "No-tax equilibrium", from: "intersection(D, S)" },
          { id: "E1", type: "point", label: "Taxed equilibrium", from: "intersection(D, St)" },
          {
            id: "wedge",
            type: "segment",
            label: "Tax wedge",
            x1: 40,
            y1: 20,
            x2: 40,
            y2: 26,
            line_style: "dashed"
          }
        ],
        equivalents: { table: { rows: "derived" } }
      },
      readouts: [
        { id: "q1", label: "Taxed quantity", from: "E1_x" },
        { id: "pc", label: "Consumer price", from: "E1_y", unit: "£" },
        { id: "tax", label: "Tax", from: "t", unit: "£" }
      ]
    }
  },
  {
    id: "m3-05-empirical",
    title: "5. Empirical chart (parameter-driven scale)",
    note: "Existing chart.line catalogue with a scale parameter.",
    spec: {
      kind: "model.interactive",
      id: "m3-05-empirical",
      title: "Scaled price index series",
      mode: "exploratory",
      parameters: {
        scale: { label: "Index scale", value: 1, min: 0.5, max: 1.5, step: 0.05 }
      },
      empirical_transform: { scale_y: "scale" },
      figure: {
        kind: "chart.line",
        title: "Price paths",
        accessible_description: "Two market price index series scaled by the interactive parameter.",
        x_axis: { label: "Month", minimum: 0, maximum: 3, tick_interval: 1 },
        y_axis: { label: "Index", minimum: 40, maximum: 180, tick_interval: 20 },
        series: [
          {
            id: "a",
            label: "Market A",
            observations: [
              { label: "M0", x: 0, y: 100 },
              { label: "M1", x: 1, y: 104 },
              { label: "M2", x: 2, y: 109 },
              { label: "M3", x: 3, y: 111 }
            ]
          },
          {
            id: "b",
            label: "Market B",
            observations: [
              { label: "M0", x: 0, y: 100 },
              { label: "M1", x: 1, y: 98 },
              { label: "M2", x: 2, y: 97 },
              { label: "M3", x: 3, y: 95 }
            ]
          }
        ]
      },
      readouts: [{ id: "sc", label: "Scale factor", from: "scale" }]
    }
  },
  {
    id: "m3-06-shm",
    title: "6. Simple harmonic motion",
    note: "Amplitude and frequency parameters recompute the sinusoid and peak readout.",
    spec: {
      kind: "model.interactive",
      id: "m3-06-shm",
      title: "Simple harmonic motion",
      mode: "exploratory",
      parameters: {
        A: { label: "Amplitude", value: 3, min: 0.5, max: 4, step: 0.1 },
        w: { label: "Angular frequency", value: 1, min: 0.5, max: 2.5, step: 0.1 }
      },
      figure: {
        kind: "diagram.axes",
        title: "Oscillation",
        accessible_description: "Sinusoidal displacement against phase with amplitude and frequency controls.",
        x_axis: { label: "Phase (rad)", minimum: 0, maximum: 6.3, tick_interval: 1.57 },
        y_axis: { label: "Displacement", minimum: -4.5, maximum: 4.5, tick_interval: 1 },
        elements: [
          {
            id: "osc",
            type: "curve",
            label: "Displacement",
            expression: "A*sin(w*x)",
            variable: "x",
            domain: [0, 6.283185307179586]
          },
          { id: "zero", type: "reference_line", axis: "y", at: 0, label: "Zero" },
          {
            id: "peak",
            type: "point",
            label: "Peak",
            x_expression: "1.5707963267948966 / w",
            y_expression: "A"
          }
        ],
        equivalents: { table: { rows: "derived" } }
      },
      readouts: [
        { id: "amp", label: "Amplitude", from: "A" },
        { id: "freq", label: "Angular frequency", from: "w" }
      ]
    }
  },
  {
    id: "m3-07-boundary",
    title: "7. Boundary conditions",
    note: "Valid, undefined, and no-solution states; recover by adjusting parameters.",
    spec: {
      kind: "model.interactive",
      id: "m3-07-boundary",
      title: "Boundary conditions",
      mode: "exploratory",
      parameters: {
        a: { label: "Demand intercept", value: 40, min: 5, max: 60, step: 1 },
        c: { label: "Supply intercept", value: 10, min: 0, max: 55, step: 1 },
        gap: { label: "Domain gap marker", value: 1, min: 0, max: 1, step: 1, control: "select", options: [
          { value: 0, label: "Show continuous curves" },
          { value: 1, label: "Force high supply (no intersection)" }
        ] }
      },
      validity: "a > c",
      figure: {
        kind: "diagram.axes",
        title: "Validity and solutions",
        accessible_description:
          "Demand and supply used to demonstrate valid equilibria, invalid combinations, and absent intersections.",
        x_axis: { label: "Quantity", minimum: 0, maximum: 100, tick_interval: 20 },
        y_axis: { label: "Price", unit: "£", minimum: 0, maximum: 60, tick_interval: 10 },
        elements: [
          {
            id: "D",
            type: "curve",
            label: "Demand",
            expression: "a - 0.4*q",
            variable: "q",
            domain: [0, 100]
          },
          {
            id: "S",
            type: "curve",
            label: "Supply",
            expression: "c + gap*40 + 0.2*q",
            variable: "q",
            domain: [0, 100]
          },
          { id: "E", type: "point", label: "Equilibrium", from: "intersection(D, S)" }
        ],
        equivalents: { table: { rows: "derived" } }
      },
      readouts: [
        { id: "qx", label: "Equilibrium quantity", from: "E_x" },
        { id: "py", label: "Equilibrium price", from: "E_y", unit: "£" }
      ]
    }
  }
];

function renderSpec(spec) {
  const model = interactive.normalizeInteractiveModel(spec, spec.id);
  if (!model) throw new Error("normalize failed: " + spec.id);
  return interactive.renderInteractiveModel(model);
}

function main() {
  ensureDir(outDir);
  ensureDir(pubDir);

  const sections = SPECS.map(function (item) {
    const html = renderSpec(item.spec);
    if (item.id === "m3-01-market") {
      const m = interactive.normalizeInteractiveModel(item.spec, item.id);
      if (Math.abs(m.snapshot.derived.E_x - 50) > 1e-3 || Math.abs(m.snapshot.derived.E_y - 20) > 1e-3) {
        throw new Error("Market equilibrium mismatch");
      }
    }
    // Guard: script JSON must not be HTML-entity-encoded (&quot; breaks JSON.parse).
    if (html.indexOf("&quot;") !== -1) {
      throw new Error("Interactive HTML still contains &quot; entities for " + item.id);
    }
    if (!/type="application\/json"[^>]*>\s*\{/.test(html)) {
      throw new Error("Missing raw JSON script payload for " + item.id);
    }
    return (
      '<section class="exemplar" id="' +
      item.id +
      '"><h2>' +
      item.title +
      '</h2><p class="note">' +
      item.note +
      "</p>" +
      html +
      "</section>"
    );
  });

  const galleryPath = path.join(outDir, "m3-interactive-gallery.html");
  // Keep a publication copy of the production runtime for zip/accompanying evidence.
  const runtimeCopy = path.join(pubDir, "learner-renderer-vnext-export-runtime.js");
  fs.writeFileSync(runtimeCopy, exportRuntimeSource, "utf8");

  const galleryBody =
    "<h1>Sprint 110 M3 — Interactive disciplinary models</h1>" +
    "<p class=\"meta\">Self-contained gallery: production renderers + embedded export runtime (offline). " +
    "Derived values from the restricted evaluator only. Open this file directly — no server or companion scripts required.</p>" +
    sections.join("\n");
  const gallery = wrapSelfContainedHtml(
    "Sprint 110 M3 — Interactive models gallery",
    galleryBody,
    SHARED_STYLES
  );
  if (gallery.indexOf('src="publication/') !== -1 || gallery.indexOf("src='publication/") !== -1) {
    throw new Error("Gallery must not depend on external publication/*.js");
  }
  fs.writeFileSync(galleryPath, gallery, "utf8");

  const standalone = wrapSelfContainedHtml(
    "M3 standalone — market equilibrium",
    "<h1>M3 standalone — market equilibrium</h1>" + renderSpec(SPECS[0].spec),
    SHARED_STYLES
  );
  fs.writeFileSync(path.join(pubDir, "m3-standalone-market.html"), standalone, "utf8");

  // Unified LJ shell: self-contained HTML (also packaged with runtime copy in zip).
  const unified = wrapSelfContainedHtml(
    "M3 unified LJ shell",
    "<h1>Unified Learning Journey shell — interactive models</h1>" +
      "<p>Two independent instances (market + SHM).</p>" +
      renderSpec(SPECS[0].spec) +
      renderSpec(SPECS[5].spec),
    SHARED_STYLES
  );
  fs.writeFileSync(path.join(pubDir, "m3-unified-lj-shell.html"), unified, "utf8");

  const zipFiles = {
    "index.html": fflate.strToU8(unified),
    "learner-renderer-vnext-export-runtime.js": fflate.strToU8(exportRuntimeSource)
  };
  const zipped = fflate.zipSync(zipFiles);
  fs.writeFileSync(path.join(pubDir, "m3-unified-lj-shell.zip"), zipped);

  console.log("Wrote", galleryPath);
  console.log("Wrote publication artefacts under", pubDir);
}

main();
