"use strict";

/**
 * Shared graphical accessibility and visual design helpers (Sprint 110).
 * Intrinsic to the shared SVG architecture — not a parallel accessibility subsystem.
 * Applies to empirical charts (M1), analytical diagrams (M2), and interactive models (M3).
 */

var MAX_CATEGORICAL_SERIES = 6;

/**
 * CVD-aware categorical palette with redundant encodings.
 * Colours chosen for mutual discrimination under greyscale / common CVD conditions;
 * each entry also carries a distinct marker, line dash, and fill pattern id.
 */
var CATEGORICAL_ENCODINGS = Object.freeze([
  {
    id: "series-a",
    color: "#1f4e79",
    marker: "circle",
    lineDash: "",
    pattern: "solid",
    labelCue: "solid circle"
  },
  {
    id: "series-b",
    color: "#0f766e",
    marker: "square",
    lineDash: "7 4",
    pattern: "hatch-forward",
    labelCue: "dashed square"
  },
  {
    id: "series-c",
    color: "#9a3412",
    marker: "triangle",
    lineDash: "2 3",
    pattern: "hatch-back",
    labelCue: "dotted triangle"
  },
  {
    id: "series-d",
    color: "#334155",
    marker: "diamond",
    lineDash: "10 3 2 3",
    pattern: "dots",
    labelCue: "dash-dot diamond"
  },
  {
    id: "series-e",
    color: "#7c2d12",
    marker: "cross",
    lineDash: "1 4",
    pattern: "crosshatch",
    labelCue: "sparse cross"
  },
  {
    id: "series-f",
    color: "#115e59",
    marker: "plus",
    lineDash: "12 4 2 4 2 4",
    pattern: "vertical",
    labelCue: "long-dash plus"
  }
]);

function text(value) {
  return String(value == null ? "" : value).trim();
}

function finiteNumber(value) {
  var n = Number(value);
  return isFinite(n) ? n : null;
}

/**
 * Presentational number formatting for axes, tooltips, and derived tables.
 * Preserves computational precision in source data; strips trailing zeros / float artefacts.
 */
function formatPresentationalNumber(value, options) {
  var opts = options && typeof options === "object" ? options : {};
  var n = finiteNumber(value);
  if (n == null) return "";
  if (Object.is(n, -0)) n = 0;
  var abs = Math.abs(n);
  var maxFrac =
    opts.maxFractionDigits != null && isFinite(Number(opts.maxFractionDigits))
      ? Math.max(0, Math.min(12, Number(opts.maxFractionDigits)))
      : null;
  var step = finiteNumber(opts.step);
  if (step != null && step > 0 && maxFrac == null) {
    if (step >= 1) maxFrac = 0;
    else maxFrac = Math.min(8, Math.max(0, Math.ceil(-Math.log10(step))));
  }
  if (maxFrac == null) {
    if (abs === 0) return "0";
    if (abs >= 1000) maxFrac = 0;
    else if (abs >= 100) maxFrac = 1;
    else if (abs >= 1) maxFrac = 3;
    else if (abs >= 0.01) maxFrac = 4;
    else maxFrac = 6;
  }
  // Avoid binary float noise before trimming.
  var rounded = Number(n.toFixed(Math.min(12, maxFrac + 2)));
  var fixed = rounded.toFixed(maxFrac);
  if (fixed.indexOf(".") === -1) return fixed;
  return fixed.replace(/\.?0+$/, "");
}

function niceNum(range, round) {
  var r = Math.abs(Number(range));
  if (!(r > 0) || !isFinite(r)) return 1;
  var exp = Math.floor(Math.log10(r));
  var f = r / Math.pow(10, exp);
  var nf;
  if (round) {
    if (f < 1.5) nf = 1;
    else if (f < 3) nf = 2;
    else if (f < 7) nf = 5;
    else nf = 10;
  } else if (f <= 1) nf = 1;
  else if (f <= 2) nf = 2;
  else if (f <= 5) nf = 5;
  else nf = 10;
  return nf * Math.pow(10, exp);
}

/**
 * Choose a presentation tick interval for [min, max] targeting ~targetCount ticks.
 */
function chooseTickInterval(min, max, targetCount) {
  var lo = Number(min);
  var hi = Number(max);
  if (!(hi > lo) || !isFinite(lo) || !isFinite(hi)) return 1;
  var target = targetCount != null && targetCount > 1 ? Number(targetCount) : 5;
  var span = hi - lo;
  var rough = span / Math.max(1, target - 1);
  var step = niceNum(rough, true);
  if (!(step > 0)) step = span / Math.max(1, target - 1);
  // Cap density so labels cannot pack closer than ~1/10 of the span.
  if (span / step > 12) step = niceNum(span / 6, true);
  if (span / step < 2) step = niceNum(span / 3, true);
  return Number(step.toPrecision(12));
}

function resolveSeriesEncoding(index, seriesCount, errors, path) {
  if (seriesCount > MAX_CATEGORICAL_SERIES) {
    if (errors && path) {
      errors.push(
        path +
          " [GRAPH-A11Y-01] at most " +
          MAX_CATEGORICAL_SERIES +
          " categorical series; do not recycle indistinguishable encodings"
      );
    }
    return null;
  }
  if (index < 0 || index >= CATEGORICAL_ENCODINGS.length) return null;
  return CATEGORICAL_ENCODINGS[index];
}

function patternDefsSvg(safeId) {
  var pid = String(safeId || "fig").replace(/[^A-Za-z0-9_-]/g, "-");
  var defs = ['<defs>'];
  CATEGORICAL_ENCODINGS.forEach(function (enc) {
    var id = pid + "-pat-" + enc.pattern;
    if (enc.pattern === "solid") return;
    if (enc.pattern === "hatch-forward") {
      defs.push(
        '<pattern id="' +
          id +
          '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="' +
          enc.color +
          '" stroke-width="2"></line></pattern>'
      );
    } else if (enc.pattern === "hatch-back") {
      defs.push(
        '<pattern id="' +
          id +
          '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="6" stroke="' +
          enc.color +
          '" stroke-width="2"></line></pattern>'
      );
    } else if (enc.pattern === "dots") {
      defs.push(
        '<pattern id="' +
          id +
          '" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="' +
          enc.color +
          '"></circle></pattern>'
      );
    } else if (enc.pattern === "crosshatch") {
      defs.push(
        '<pattern id="' +
          id +
          '" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0L6 6M6 0L0 6" stroke="' +
          enc.color +
          '" stroke-width="1.25"></path></pattern>'
      );
    } else if (enc.pattern === "vertical") {
      defs.push(
        '<pattern id="' +
          id +
          '" width="5" height="5" patternUnits="userSpaceOnUse"><line x1="2" y1="0" x2="2" y2="5" stroke="' +
          enc.color +
          '" stroke-width="2"></line></pattern>'
      );
    }
  });
  defs.push("</defs>");
  return defs.join("");
}

function fillForEncoding(enc, safeId) {
  if (!enc) return "#1f4e79";
  if (enc.pattern === "solid") return enc.color;
  return "url(#" + String(safeId || "fig").replace(/[^A-Za-z0-9_-]/g, "-") + "-pat-" + enc.pattern + ")";
}

function renderMarkerElement(enc, cx, cy, size, attrs) {
  var s = size != null ? size : 4.5;
  var x = Number(cx);
  var y = Number(cy);
  var extra = attrs || "";
  var color = enc && enc.color ? enc.color : "#1f4e79";
  var marker = enc && enc.marker ? enc.marker : "circle";
  if (marker === "square") {
    var half = s;
    return (
      '<rect class="util-empirical-series-point" x="' +
      (x - half).toFixed(2) +
      '" y="' +
      (y - half).toFixed(2) +
      '" width="' +
      (half * 2).toFixed(2) +
      '" height="' +
      (half * 2).toFixed(2) +
      '" fill="' +
      color +
      '" stroke="#ffffff" stroke-width="1.5"' +
      extra +
      "></rect>"
    );
  }
  if (marker === "triangle") {
    var pts =
      x.toFixed(2) +
      "," +
      (y - s).toFixed(2) +
      " " +
      (x - s).toFixed(2) +
      "," +
      (y + s).toFixed(2) +
      " " +
      (x + s).toFixed(2) +
      "," +
      (y + s).toFixed(2);
    return (
      '<polygon class="util-empirical-series-point" points="' +
      pts +
      '" fill="' +
      color +
      '" stroke="#ffffff" stroke-width="1.5"' +
      extra +
      "></polygon>"
    );
  }
  if (marker === "diamond") {
    var d =
      x.toFixed(2) +
      "," +
      (y - s).toFixed(2) +
      " " +
      (x + s).toFixed(2) +
      "," +
      y.toFixed(2) +
      " " +
      x.toFixed(2) +
      "," +
      (y + s).toFixed(2) +
      " " +
      (x - s).toFixed(2) +
      "," +
      y.toFixed(2);
    return (
      '<polygon class="util-empirical-series-point" points="' +
      d +
      '" fill="' +
      color +
      '" stroke="#ffffff" stroke-width="1.5"' +
      extra +
      "></polygon>"
    );
  }
  if (marker === "cross") {
    var a = s * 0.85;
    return (
      '<path class="util-empirical-series-point" d="M' +
      (x - a).toFixed(2) +
      " " +
      (y - a).toFixed(2) +
      "L" +
      (x + a).toFixed(2) +
      " " +
      (y + a).toFixed(2) +
      "M" +
      (x + a).toFixed(2) +
      " " +
      (y - a).toFixed(2) +
      "L" +
      (x - a).toFixed(2) +
      " " +
      (y + a).toFixed(2) +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="2"' +
      extra +
      "></path>"
    );
  }
  if (marker === "plus") {
    var p = s * 0.95;
    return (
      '<path class="util-empirical-series-point" d="M' +
      x.toFixed(2) +
      " " +
      (y - p).toFixed(2) +
      "V" +
      (y + p).toFixed(2) +
      "M" +
      (x - p).toFixed(2) +
      " " +
      y.toFixed(2) +
      "H" +
      (x + p).toFixed(2) +
      '" fill="none" stroke="' +
      color +
      '" stroke-width="2"' +
      extra +
      "></path>"
    );
  }
  return (
    '<circle class="util-empirical-series-point" cx="' +
    x.toFixed(2) +
    '" cy="' +
    y.toFixed(2) +
    '" r="' +
    s.toFixed(2) +
    '" fill="' +
    color +
    '" stroke="#ffffff" stroke-width="1.5"' +
    extra +
    "></circle>"
  );
}

function legendCueForRepresentation(enc, representation) {
  if (!enc) return "";
  var rep = String(representation || "fill");
  if (rep === "line" || rep === "curve") {
    var dash =
      enc.lineDash === ""
        ? "solid"
        : enc.lineDash === "7 4"
          ? "dashed"
          : enc.lineDash === "2 3"
            ? "dotted"
            : "custom-dash";
    return dash + " " + (enc.marker || "marker");
  }
  if (rep === "bar" || rep === "region" || rep === "fill") {
    return (enc.pattern === "solid" ? "solid fill" : enc.pattern + " fill") +
      (enc.marker ? "" : "");
  }
  return enc.labelCue || "";
}

/**
 * Representation-aware legend swatch.
 * @param {object} enc encoding
 * @param {function} escapeAttr
 * @param {{ representation?: "line"|"curve"|"bar"|"region"|"fill", lineStyle?: string }} options
 */
function legendSwatchHtml(enc, escapeAttr, options) {
  if (!enc) return "";
  var esc = typeof escapeAttr === "function" ? escapeAttr : function (v) {
    return String(v);
  };
  var opts = options && typeof options === "object" ? options : {};
  var rep = String(opts.representation || "fill");
  if (rep === "line" || rep === "curve") {
    var dash = opts.lineStyle === "dashed" ? "7 4" : opts.lineStyle === "dotted" ? "2 3" : enc.lineDash || "";
    var marker = enc.marker || "circle";
    var line =
      '<span aria-hidden="true" class="util-graph-legend-line" style="display:inline-block;width:1.35rem;height:0;border-top:2.5px solid ' +
      esc(enc.color) +
      ";" +
      (dash ? "border-top-style:dashed;border-image:none;stroke-dasharray:" + esc(dash) + ";" : "") +
      'margin-right:0.15rem;vertical-align:middle;position:relative;">';
    // Use an SVG mini-swatch so dash + marker match the plot.
    return (
      '<span aria-hidden="true" class="util-graph-legend-swatch util-graph-legend-swatch-line" style="display:inline-flex;align-items:center;margin-right:0.45rem;vertical-align:middle;">' +
      '<svg width="28" height="12" viewBox="0 0 28 12" focusable="false">' +
      '<line x1="1" y1="6" x2="20" y2="6" stroke="' +
      esc(enc.color) +
      '" stroke-width="2.25"' +
      (dash ? ' stroke-dasharray="' + esc(dash) + '"' : "") +
      "></line>" +
      (marker === "square"
        ? '<rect x="20" y="2.5" width="7" height="7" fill="' + esc(enc.color) + '" stroke="#fff" stroke-width="1"></rect>'
        : marker === "triangle"
          ? '<polygon points="23.5,2 27,10 20,10" fill="' + esc(enc.color) + '" stroke="#fff" stroke-width="1"></polygon>'
          : marker === "diamond"
            ? '<polygon points="23.5,2 27,6 23.5,10 20,6" fill="' + esc(enc.color) + '" stroke="#fff" stroke-width="1"></polygon>'
            : '<circle cx="23.5" cy="6" r="3.2" fill="' + esc(enc.color) + '" stroke="#fff" stroke-width="1"></circle>') +
      "</svg></span>"
    );
  }
  // Bar / region / fill: show colour + pattern.
  if (enc.pattern === "solid") {
    return (
      '<span aria-hidden="true" class="util-graph-legend-swatch util-graph-legend-swatch-fill" style="display:inline-block;width:0.95rem;height:0.95rem;margin-right:0.45rem;background:' +
      esc(enc.color) +
      ';border:1px solid #1e293b;vertical-align:middle;"></span>'
    );
  }
  var bg = enc.color;
  var style =
    "display:inline-block;width:0.95rem;height:0.95rem;margin-right:0.45rem;border:1px solid #1e293b;vertical-align:middle;background:" +
    esc(bg) +
    ";";
  if (enc.pattern.indexOf("hatch") === 0) {
    style +=
      "background-image:repeating-linear-gradient(45deg,transparent,transparent 1px,#fff 1px,#fff 3px);";
  } else if (enc.pattern === "dots") {
    style +=
      "background-image:radial-gradient(#fff 1px,transparent 1px);background-size:4px 4px;";
  } else if (enc.pattern === "crosshatch") {
    style +=
      "background-image:repeating-linear-gradient(45deg,transparent,transparent 1px,#fff 1px,#fff 3px),repeating-linear-gradient(-45deg,transparent,transparent 1px,#fff 1px,#fff 3px);";
  } else if (enc.pattern === "vertical") {
    style +=
      "background-image:repeating-linear-gradient(90deg,transparent,transparent 2px,#fff 2px,#fff 4px);";
  }
  return (
    '<span aria-hidden="true" class="util-graph-legend-swatch util-graph-legend-swatch-fill" style="' +
    style +
    '"></span>'
  );
}

function structuralAccessibleDescription(kind, details) {
  var d = details && typeof details === "object" ? details : {};
  var title = text(d.title);
  var parts = [];
  if (title) parts.push(title + ".");
  if (kind === "chart.line") {
    parts.push(
      "Line chart with " +
        String(d.seriesCount || 0) +
        " series. Values are listed in the accompanying data table."
    );
  } else if (kind === "chart.bar") {
    parts.push(
      (d.grouping === "stacked" ? "Stacked" : "Grouped") +
        " bar chart with " +
        String(d.seriesCount || 0) +
        " series across " +
        String(d.categoryCount || 0) +
        " categories. Values are listed in the accompanying data table."
    );
  } else if (kind === "chart.histogram") {
    parts.push(
      "Histogram showing " +
        (d.yMeasure === "frequency_density" ? "frequency density" : "frequency") +
        " across " +
        String(d.binCount || 0) +
        " bins. Bin values are listed in the accompanying data table."
    );
  } else if (kind === "figure.panel") {
    parts.push(
      "Multi-panel figure with " +
        String(d.panelCount || 0) +
        " panels using " +
        (d.scaleMode || "independent") +
        " scales."
    );
  } else {
    parts.push("Figure. Numerical values are listed in the accompanying data table.");
  }
  return parts.join(" ");
}

function resolveAccessibleDescription(authored, kind, details) {
  var a = text(authored);
  if (a) return a;
  return structuralAccessibleDescription(kind, details);
}

module.exports = {
  MAX_CATEGORICAL_SERIES: MAX_CATEGORICAL_SERIES,
  CATEGORICAL_ENCODINGS: CATEGORICAL_ENCODINGS,
  formatPresentationalNumber: formatPresentationalNumber,
  chooseTickInterval: chooseTickInterval,
  niceNum: niceNum,
  resolveSeriesEncoding: resolveSeriesEncoding,
  patternDefsSvg: patternDefsSvg,
  fillForEncoding: fillForEncoding,
  renderMarkerElement: renderMarkerElement,
  legendSwatchHtml: legendSwatchHtml,
  legendCueForRepresentation: legendCueForRepresentation,
  structuralAccessibleDescription: structuralAccessibleDescription,
  resolveAccessibleDescription: resolveAccessibleDescription
};
