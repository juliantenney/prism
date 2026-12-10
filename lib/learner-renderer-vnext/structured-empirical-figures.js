"use strict";

/**
 * Sprint 110 M1 — shared empirical figure kinds on the deterministic SVG path.
 * Reuses scatterplot styling conventions. Does not evaluate expressions (M2).
 */

var html = require("./render-html-utils");
var graphA11y = require("./graphical-accessibility");

var EMPIRICAL_KINDS = {
  "chart.scatter": true,
  "chart.line": true,
  "chart.bar": true,
  "chart.histogram": true,
  "figure.panel": true
};

function text(value) {
  return String(value == null ? "" : value).trim();
}

function isPlainObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function finiteNumber(value) {
  var n = Number(value);
  return isFinite(n) ? n : null;
}

function kindToken(spec) {
  return text(spec && (spec.kind || spec.figure_kind || spec.chart_kind));
}

function loadAnalyticalApi() {
  try {
    return require("./structured-analytical-diagrams");
  } catch (_err) {
    return null;
  }
}

function isEmpiricalFigureSpec(spec) {
  return isPlainObject(spec) && !!EMPIRICAL_KINDS[kindToken(spec)];
}

function isCatalogueFigureSpec(spec) {
  if (isEmpiricalFigureSpec(spec)) return true;
  var kind = kindToken(spec);
  if (kind === "diagram.axes" || kind === "model.interactive") return true;
  var analytical = loadAnalyticalApi();
  return !!(analytical && analytical.isAnalyticalFigureSpec(spec));
}

function collectFigureSpecs(source, body) {
  var specs = [];
  function push(candidate) {
    if (isCatalogueFigureSpec(candidate)) specs.push(candidate);
  }
  if (source && isPlainObject(source.figure)) push(source.figure);
  if (Array.isArray(source && source.figures)) {
    source.figures.forEach(push);
  }
  if (isPlainObject(body)) {
    if (isPlainObject(body.figure)) push(body.figure);
    if (Array.isArray(body.figures)) body.figures.forEach(push);
    if (isEmpiricalFigureSpec(body)) push(body);
  }
  return specs;
}

function readObservations(list) {
  var out = [];
  if (!Array.isArray(list)) return out;
  list.forEach(function (item, idx) {
    if (!isPlainObject(item)) return;
    var x = finiteNumber(item.x);
    var y = finiteNumber(item.y);
    if (x == null || y == null) return;
    out.push({
      label:
        text(item.label) ||
        text(item.id) ||
        text(item.name) ||
        "Point " + String(idx + 1),
      x: x,
      y: y
    });
  });
  return out;
}

function readSeries(spec) {
  var series = [];
  if (!isPlainObject(spec)) return series;
  if (Array.isArray(spec.series) && spec.series.length) {
    spec.series.forEach(function (entry, idx) {
      if (!isPlainObject(entry)) return;
      var observations = readObservations(
        Array.isArray(entry.observations) ? entry.observations : entry.points
      );
      if (observations.length < 1) return;
      series.push({
        id: text(entry.id) || "series-" + String(idx + 1),
        label: text(entry.label) || text(entry.id) || "Series " + String(idx + 1),
        connectPoints: resolveConnectPointsFlag(entry.connect_points, entry.connectPoints),
        observations: observations
      });
    });
  }
  if (!series.length) {
    var obs = readObservations(spec.observations || spec.points);
    if (obs.length) {
      series.push({
        id: "series-1",
        label: text(spec.series_label) || "Series",
        connectPoints: resolveConnectPointsFlag(spec.connect_points, spec.connectPoints),
        observations: obs
      });
    }
  }
  return series;
}

function resolveConnectPointsFlag(a, b) {
  if (a === false || b === false) return false;
  if (a === true || b === true) return true;
  return null;
}

function normalizeAxis(axisRaw, values, fallbackLabel) {
  var axis = isPlainObject(axisRaw) ? axisRaw : {};
  var dataMin = values.length ? Math.min.apply(null, values) : 0;
  var dataMax = values.length ? Math.max.apply(null, values) : 1;
  var min =
    axis.minimum != null && isFinite(Number(axis.minimum))
      ? Number(axis.minimum)
      : axis.min != null && isFinite(Number(axis.min))
        ? Number(axis.min)
        : dataMin;
  var max =
    axis.maximum != null && isFinite(Number(axis.maximum))
      ? Number(axis.maximum)
      : axis.max != null && isFinite(Number(axis.max))
        ? Number(axis.max)
        : dataMax;
  if (!(max > min)) {
    min = dataMin - 1;
    max = dataMax + 1;
  }
  var rawStep = axis.tick_interval != null ? axis.tick_interval : axis.step;
  var tickInterval =
    rawStep != null && isFinite(Number(rawStep)) && Number(rawStep) > 0
      ? Number(rawStep)
      : graphA11y.chooseTickInterval(min, max, 5);
  // Re-harmonise overcrowded authored intervals.
  if ((max - min) / tickInterval > 12) {
    tickInterval = graphA11y.chooseTickInterval(min, max, 5);
  }
  var rawLabel = text(axis.label) || fallbackLabel;
  var unitText = text(axis.unit);
  var axisLabel =
    unitText && rawLabel.indexOf(unitText) === -1 ? rawLabel + " (" + unitText + ")" : rawLabel;
  return {
    label: axisLabel,
    minimum: min,
    maximum: max,
    tickInterval: tickInterval,
    scale: text(axis.scale) || "linear"
  };
}

function buildLinearTicks(min, max, step) {
  var ticks = [];
  if (!(max > min) || !(step > 0)) return ticks;
  var start = Math.ceil(min / step - 1e-9) * step;
  for (var v = start; v <= max + step * 1e-9; v += step) {
    ticks.push(Number(v.toPrecision(12)));
    if (ticks.length > 40) break;
  }
  return ticks;
}

function formatAxisTick(value, step) {
  return graphA11y.formatPresentationalNumber(value, { step: step });
}

function formatPresentationalCell(value) {
  if (typeof value === "number" && isFinite(value)) {
    return graphA11y.formatPresentationalNumber(value);
  }
  var n = finiteNumber(value);
  if (n != null && String(value).trim() !== "" && /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(String(value).trim())) {
    return graphA11y.formatPresentationalNumber(n);
  }
  return value == null ? "" : value;
}

function semanticTableHtml(table) {
  if (!table || !Array.isArray(table.columns) || !table.columns.length) return "";
  var caption = text(table.caption);
  var rows = Array.isArray(table.rows) ? table.rows : [];
  var thead =
    "<thead><tr>" +
    table.columns
      .map(function (col) {
        return "<th scope=\"col\">" + html.escapeHtml(String(col)) + "</th>";
      })
      .join("") +
    "</tr></thead>";
  var tbody =
    "<tbody>" +
    rows
      .map(function (row) {
        var cells = Array.isArray(row) ? row : [];
        return (
          "<tr>" +
          cells
            .map(function (cell, idx) {
              var tag = idx === 0 && table.rowHeaderColumn === 0 ? "th" : "td";
              var scope = tag === "th" ? ' scope="row"' : "";
              return "<" + tag + scope + ">" + html.escapeHtml(String(cell == null ? "" : cell)) + "</" + tag + ">";
            })
            .join("") +
          "</tr>"
        );
      })
      .join("") +
    "</tbody>";
  return (
    '<table class="util-empirical-figure-table">' +
    (caption ? "<caption>" + html.escapeHtml(caption) + "</caption>" : "") +
    thead +
    tbody +
    "</table>"
  );
}

function deriveLineTable(series) {
  var columns = ["Observation"];
  series.forEach(function (s) {
    columns.push(s.label + " x");
    columns.push(s.label + " y");
  });
  var maxLen = 0;
  series.forEach(function (s) {
    if (s.observations.length > maxLen) maxLen = s.observations.length;
  });
  var rows = [];
  for (var i = 0; i < maxLen; i += 1) {
    var row = [];
    var label = "";
    series.forEach(function (s, sIdx) {
      var pt = s.observations[i];
      if (sIdx === 0) label = pt ? pt.label : String(i + 1);
      if (sIdx === 0) row.push(label);
      row.push(pt ? formatPresentationalCell(pt.x) : "");
      row.push(pt ? formatPresentationalCell(pt.y) : "");
    });
    rows.push(row);
  }
  return { columns: columns, rows: rows, rowHeaderColumn: 0, caption: "Observed values" };
}

function deriveBarTable(categories, series) {
  var columns = ["Category"].concat(series.map(function (s) {
    return s.label;
  }));
  var rows = categories.map(function (cat, idx) {
    return [cat].concat(
      series.map(function (s) {
        return formatPresentationalCell(s.values[idx]);
      })
    );
  });
  return { columns: columns, rows: rows, rowHeaderColumn: 0, caption: "Category values" };
}

function deriveHistogramTable(bins, yMeasure) {
  if (yMeasure === "frequency_density") {
    return {
      columns: ["Bin start", "Bin end", "Width", "Frequency", "Frequency density"],
      rows: bins.map(function (bin) {
        return [
          formatPresentationalCell(bin.from),
          formatPresentationalCell(bin.to),
          formatPresentationalCell(bin.width),
          formatPresentationalCell(bin.frequency),
          formatPresentationalCell(bin.plotValue)
        ];
      }),
      rowHeaderColumn: 0,
      caption: "Histogram bins"
    };
  }
  return {
    columns: ["Bin start", "Bin end", "Width", "Frequency"],
    rows: bins.map(function (bin) {
      return [
        formatPresentationalCell(bin.from),
        formatPresentationalCell(bin.to),
        formatPresentationalCell(bin.width),
        formatPresentationalCell(bin.frequency)
      ];
    }),
    rowHeaderColumn: 0,
    caption: "Histogram bins"
  };
}

function resolveTable(spec, derived) {
  if (derived && derived.columns && derived.columns.length) return derived;
  if (isPlainObject(spec.table) && Array.isArray(spec.table.columns)) {
    return {
      caption: text(spec.table.caption) || derived.caption,
      columns: spec.table.columns,
      rows: Array.isArray(spec.table.rows) ? spec.table.rows : [],
      rowHeaderColumn: spec.table.row_header_column_index === 0 || spec.table.row_header_column === 0 ? 0 : null
    };
  }
  return derived;
}

function svgShell(safeId, title, accessibleDesc, W, H, className, dataAttrs) {
  var svgTitleId = className + "-title-" + safeId;
  var svgDescId = accessibleDesc ? className + "-desc-" + safeId : "";
  var labelledBy = svgTitleId + (svgDescId ? " " + svgDescId : "");
  var attrs = dataAttrs || "";
  var parts = [];
  parts.push(
    '<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 ' +
      W +
      " " +
      H +
      '" class="' +
      className +
      ' util-graphical-figure-svg" style="width:100%;max-width:min(100%,600px);height:auto;display:block;margin:0.75rem 0;background:#ffffff;border:1px solid #d9e1e8;border-radius:6px;" aria-labelledby="' +
      html.escapeAttribute(labelledBy) +
      '"' +
      attrs +
      ">"
  );
  parts.push('<title id="' + html.escapeAttribute(svgTitleId) + '">' + html.escapeHtml(title || "Figure") + "</title>");
  if (svgDescId) {
    parts.push('<desc id="' + html.escapeAttribute(svgDescId) + '">' + html.escapeHtml(accessibleDesc) + "</desc>");
  }
  return parts;
}

function drawCartesianChrome(svgParts, xAxis, yAxis, padL, padT, plotW, plotH, W, H, mapX, mapY) {
  var xTicks = buildLinearTicks(xAxis.minimum, xAxis.maximum, xAxis.tickInterval);
  var yTicks = buildLinearTicks(yAxis.minimum, yAxis.maximum, yAxis.tickInterval);
  xTicks.forEach(function (xv) {
    var px = mapX(xv).toFixed(2);
    svgParts.push(
      '<line x1="' + px + '" y1="' + padT + '" x2="' + px + '" y2="' + (padT + plotH) + '" stroke="#e8edf2" stroke-width="1"></line>'
    );
    svgParts.push(
      '<text x="' +
        px +
        '" y="' +
        (padT + plotH + 20) +
        '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="12" fill="#334155">' +
        html.escapeHtml(formatAxisTick(xv, xAxis.tickInterval)) +
        "</text>"
    );
  });
  yTicks.forEach(function (yv) {
    var py = mapY(yv).toFixed(2);
    svgParts.push(
      '<line x1="' + padL + '" y1="' + py + '" x2="' + (padL + plotW) + '" y2="' + py + '" stroke="#e8edf2" stroke-width="1"></line>'
    );
    svgParts.push(
      '<text x="' +
        (padL - 10) +
        '" y="' +
        (Number(py) + 4).toFixed(2) +
        '" text-anchor="end" font-family="system-ui,-apple-system,sans-serif" font-size="12" fill="#334155">' +
        html.escapeHtml(formatAxisTick(yv, yAxis.tickInterval)) +
        "</text>"
    );
  });
  svgParts.push(
    '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (padL + plotW) + '" y2="' + (padT + plotH) + '" stroke="#1e293b" stroke-width="1.5"></line>'
  );
  svgParts.push(
    '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#1e293b" stroke-width="1.5"></line>'
  );
  svgParts.push(
    '<text x="' +
      (padL + plotW / 2).toFixed(2) +
      '" y="' +
      (H - 14) +
      '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="13" font-weight="600" fill="#1e293b">' +
      html.escapeHtml(xAxis.label) +
      "</text>"
  );
  svgParts.push(
    '<text x="18" y="' +
      (padT + plotH / 2).toFixed(2) +
      '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="13" font-weight="600" fill="#1e293b" transform="rotate(-90 18 ' +
      (padT + plotH / 2).toFixed(2) +
      ')">' +
      html.escapeHtml(yAxis.label) +
      "</text>"
  );
}

function legendHtml(items, representation) {
  if (!items || !items.length) return "";
  var rep = representation || "fill";
  return (
    '<ul class="util-empirical-figure-legend" data-legend-representation="' +
    html.escapeAttribute(rep) +
    '">' +
    items
      .map(function (item) {
        var itemRep = item.representation || rep;
        var swatch = graphA11y.legendSwatchHtml(item.encoding, html.escapeAttribute, {
          representation: itemRep,
          lineStyle: item.lineStyle
        });
        var cueText =
          (typeof graphA11y.legendCueForRepresentation === "function"
            ? graphA11y.legendCueForRepresentation(item.encoding, itemRep)
            : item.encoding && item.encoding.labelCue) || "";
        var cue = cueText ? " (" + cueText + ")" : "";
        return (
          '<li data-series-id="' +
          html.escapeAttribute(item.id) +
          '" data-encoding="' +
          html.escapeAttribute(item.encoding && item.encoding.id ? item.encoding.id : "") +
          '">' +
          swatch +
          "<span>" +
          html.escapeHtml(item.label) +
          '<span class="util-graph-legend-encoding-cue">' +
          html.escapeHtml(cue) +
          "</span></span></li>"
        );
      })
      .join("") +
    "</ul>"
  );
}

function wrapFigure(kind, innerSvg, legend, table, caption, extraAttrs) {
  return (
    '<figure class="util-empirical-figure" data-figure-kind="' +
    html.escapeAttribute(kind) +
    '"' +
    (extraAttrs || "") +
    ">" +
    innerSvg +
    legend +
    (caption ? '<figcaption class="util-empirical-figure-caption">' + html.escapeHtml(caption) + "</figcaption>" : "") +
    "</figure>" +
    semanticTableHtml(table)
  );
}

function normalizeLineFigure(spec, id) {
  var series = readSeries(spec);
  if (!series.length) return null;
  // chart.line defaults to connected series; explicit false disables.
  series = series.map(function (s) {
    return Object.assign({}, s, {
      connectPoints: s.connectPoints === false ? false : true
    });
  });
  var allX = [];
  var allY = [];
  series.forEach(function (s) {
    s.observations.forEach(function (pt) {
      allX.push(pt.x);
      allY.push(pt.y);
    });
  });
  if (allX.length < 2) return null;
  if (series.length > graphA11y.MAX_CATEGORICAL_SERIES) return null;
  var title = text(spec.title) || "Line chart";
  return {
    id: id,
    kind: "chart.line",
    title: title,
    accessibleDescription: graphA11y.resolveAccessibleDescription(
      text(spec.accessible_description) || text(spec.alt_text),
      "chart.line",
      { title: title, seriesCount: series.length }
    ),
    caption: text(spec.caption),
    xAxis: normalizeAxis(spec.x_axis, allX, "X"),
    yAxis: normalizeAxis(spec.y_axis, allY, "Y"),
    series: series,
    table: resolveTable(spec, deriveLineTable(series)),
    showPointLabels: spec.show_point_labels === true
  };
}

function renderLineFigure(model) {
  var W = 600;
  var H = 380;
  var padL = 74;
  var padR = 24;
  var padT = 24;
  var padB = 62;
  var plotW = W - padL - padR;
  var plotH = H - padT - padB;
  var xAxis = model.xAxis;
  var yAxis = model.yAxis;
  var xSpan = xAxis.maximum - xAxis.minimum || 1;
  var ySpan = yAxis.maximum - yAxis.minimum || 1;
  function mapX(x) {
    return padL + ((x - xAxis.minimum) / xSpan) * plotW;
  }
  function mapY(y) {
    return padT + plotH - ((y - yAxis.minimum) / ySpan) * plotH;
  }
  var safeId = String(model.id || "line").replace(/[^A-Za-z0-9_-]/g, "-");
  var svgParts = svgShell(safeId, model.title, model.accessibleDescription, W, H, "util-empirical-line-svg");
  svgParts.splice(1, 0, graphA11y.patternDefsSvg(safeId));
  drawCartesianChrome(svgParts, xAxis, yAxis, padL, padT, plotW, plotH, W, H, mapX, mapY);
  var legendItems = [];
  model.series.forEach(function (s, idx) {
    var encoding = graphA11y.resolveSeriesEncoding(idx, model.series.length);
    if (!encoding) return;
    legendItems.push({ id: s.id, label: s.label, encoding: encoding });
    if (s.connectPoints && s.observations.length >= 2) {
      var poly = s.observations
        .map(function (pt) {
          return mapX(pt.x).toFixed(2) + "," + mapY(pt.y).toFixed(2);
        })
        .join(" ");
      svgParts.push(
        '<polyline class="util-empirical-series-line" data-series-id="' +
          html.escapeAttribute(s.id) +
          '" data-encoding="' +
          html.escapeAttribute(encoding.id) +
          '" fill="none" stroke="' +
          encoding.color +
          '" stroke-width="2"' +
          (encoding.lineDash ? ' stroke-dasharray="' + encoding.lineDash + '"' : "") +
          ' points="' +
          html.escapeAttribute(poly) +
          '"></polyline>'
      );
    }
    s.observations.forEach(function (pt) {
      var px = mapX(pt.x);
      var py = mapY(pt.y);
      var tip =
        s.label +
        " · " +
        pt.label +
        ": (" +
        graphA11y.formatPresentationalNumber(pt.x) +
        ", " +
        graphA11y.formatPresentationalNumber(pt.y) +
        ")";
      var markerAttrs =
        ' data-series-id="' +
        html.escapeAttribute(s.id) +
        '" data-encoding="' +
        html.escapeAttribute(encoding.id) +
        '" data-x="' +
        html.escapeAttribute(String(pt.x)) +
        '" data-y="' +
        html.escapeAttribute(String(pt.y)) +
        '"><title>' +
        html.escapeHtml(tip) +
        "</title";
      // renderMarkerElement closes the tag; inject title before the closing bracket via replace.
      var marker = graphA11y.renderMarkerElement(encoding, px, py, 4.5, "");
      marker = marker.replace(
        /><\/(circle|rect|polygon|path)>$/,
        ' data-series-id="' +
          html.escapeAttribute(s.id) +
          '" data-encoding="' +
          html.escapeAttribute(encoding.id) +
          '" data-x="' +
          html.escapeAttribute(String(pt.x)) +
          '" data-y="' +
          html.escapeAttribute(String(pt.y)) +
          '"><title>' +
          html.escapeHtml(tip) +
          "</title></$1>"
      );
      void markerAttrs;
      svgParts.push(marker);
      if (model.showPointLabels && pt.label) {
        svgParts.push(
          '<text x="' +
            px.toFixed(2) +
            '" y="' +
            Math.max(padT + 11, py - 9).toFixed(2) +
            '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="11" fill="#334155">' +
            html.escapeHtml(pt.label) +
            "</text>"
        );
      }
    });
  });
  svgParts.push("</svg>");
  return wrapFigure(
    "chart.line",
    svgParts.join(""),
    legendHtml(legendItems, "line"),
    model.table,
    model.caption,
    ' data-series-count="' + String(model.series.length) + '"'
  );
}

function normalizeBarFigure(spec, id) {
  if (!isPlainObject(spec)) return null;
  var grouping = text(spec.grouping) === "stacked" ? "stacked" : "grouped";
  var categories = Array.isArray(spec.categories)
    ? spec.categories.map(function (c) {
        return text(c);
      })
    : [];
  if (!categories.length && Array.isArray(spec.category_labels)) {
    categories = spec.category_labels.map(function (c) {
      return text(c);
    });
  }
  if (!categories.length) return null;
  var series = [];
  if (!Array.isArray(spec.series) || !spec.series.length) return null;
  for (var i = 0; i < spec.series.length; i += 1) {
    var entry = spec.series[i];
    if (!isPlainObject(entry) || !Array.isArray(entry.values)) return null;
    if (entry.values.length !== categories.length) return null;
    var values = entry.values.map(function (v) {
      return finiteNumber(v);
    });
    if (values.some(function (v) {
      return v == null;
    }))
      return null;
    series.push({
      id: text(entry.id) || "series-" + String(i + 1),
      label: text(entry.label) || text(entry.id) || "Series " + String(i + 1),
      values: values
    });
  }
  var yValues = [];
  if (grouping === "stacked") {
    categories.forEach(function (_c, idx) {
      var sum = 0;
      series.forEach(function (s) {
        sum += s.values[idx];
      });
      yValues.push(sum);
    });
  } else {
    series.forEach(function (s) {
      s.values.forEach(function (v) {
        yValues.push(v);
      });
    });
  }
  if (series.length > graphA11y.MAX_CATEGORICAL_SERIES) return null;
  var yAxis = normalizeAxis(spec.y_axis, yValues.concat([0]), text(spec.y_axis && spec.y_axis.label) || "Value");
  if (yAxis.minimum > 0) yAxis.minimum = 0;
  var title = text(spec.title) || "Bar chart";
  return {
    id: id,
    kind: "chart.bar",
    title: title,
    accessibleDescription: graphA11y.resolveAccessibleDescription(
      text(spec.accessible_description) || text(spec.alt_text),
      "chart.bar",
      { title: title, seriesCount: series.length, categoryCount: categories.length, grouping: grouping }
    ),
    caption: text(spec.caption),
    grouping: grouping,
    categories: categories,
    series: series,
    xLabel: text(spec.x_axis && spec.x_axis.label) || "Category",
    yAxis: yAxis,
    table: resolveTable(spec, deriveBarTable(categories, series))
  };
}

function renderBarFigure(model) {
  var W = 600;
  var H = 380;
  var padL = 74;
  var padR = 24;
  var padT = 24;
  var padB = 72;
  var plotW = W - padL - padR;
  var plotH = H - padT - padB;
  var yAxis = model.yAxis;
  var ySpan = yAxis.maximum - yAxis.minimum || 1;
  function mapY(y) {
    return padT + plotH - ((y - yAxis.minimum) / ySpan) * plotH;
  }
  var nCat = model.categories.length;
  var nSer = model.series.length;
  var groupWidth = plotW / Math.max(1, nCat);
  var safeId = String(model.id || "bar").replace(/[^A-Za-z0-9_-]/g, "-");
  var svgParts = svgShell(
    safeId,
    model.title,
    model.accessibleDescription,
    W,
    H,
    "util-empirical-bar-svg",
    ' data-bar-grouping="' + html.escapeAttribute(model.grouping) + '"'
  );
  var yTicks = buildLinearTicks(yAxis.minimum, yAxis.maximum, yAxis.tickInterval);
  yTicks.forEach(function (yv) {
    var py = mapY(yv).toFixed(2);
    svgParts.push(
      '<line x1="' + padL + '" y1="' + py + '" x2="' + (padL + plotW) + '" y2="' + py + '" stroke="#e8edf2" stroke-width="1"></line>'
    );
    svgParts.push(
      '<text x="' +
        (padL - 10) +
        '" y="' +
        (Number(py) + 4).toFixed(2) +
        '" text-anchor="end" font-family="system-ui,-apple-system,sans-serif" font-size="12" fill="#334155">' +
        html.escapeHtml(formatAxisTick(yv, yAxis.tickInterval)) +
        "</text>"
    );
  });
  svgParts.push(
    '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (padL + plotW) + '" y2="' + (padT + plotH) + '" stroke="#1e293b" stroke-width="1.5"></line>'
  );
  svgParts.push(
    '<line x1="' + padL + '" y1="' + padT + '" x2="' + padL + '" y2="' + (padT + plotH) + '" stroke="#1e293b" stroke-width="1.5"></line>'
  );
  svgParts.push(
    '<text x="' +
      (padL + plotW / 2).toFixed(2) +
      '" y="' +
      (H - 14) +
      '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="13" font-weight="600" fill="#1e293b">' +
      html.escapeHtml(model.xLabel) +
      "</text>"
  );
  svgParts.push(
    '<text x="18" y="' +
      (padT + plotH / 2).toFixed(2) +
      '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="13" font-weight="600" fill="#1e293b" transform="rotate(-90 18 ' +
      (padT + plotH / 2).toFixed(2) +
      ')">' +
      html.escapeHtml(yAxis.label) +
      "</text>"
  );

  var legendItems = model.series.map(function (s, idx) {
    return {
      id: s.id,
      label: s.label,
      encoding: graphA11y.resolveSeriesEncoding(idx, model.series.length)
    };
  });

  model.categories.forEach(function (cat, cIdx) {
    var groupX = padL + cIdx * groupWidth;
    var labelX = groupX + groupWidth / 2;
    svgParts.push(
      '<text x="' +
        labelX.toFixed(2) +
        '" y="' +
        (padT + plotH + 20) +
        '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="12" fill="#334155">' +
        html.escapeHtml(cat) +
        "</text>"
    );
    if (model.grouping === "stacked") {
      var stackBase = 0;
      model.series.forEach(function (s, sIdx) {
        var value = s.values[cIdx];
        var encoding = graphA11y.resolveSeriesEncoding(sIdx, model.series.length);
        var y0 = mapY(stackBase);
        var y1 = mapY(stackBase + value);
        var top = Math.min(y0, y1);
        var height = Math.abs(y0 - y1);
        var barW = groupWidth * 0.62;
        var barX = groupX + (groupWidth - barW) / 2;
        var fill = graphA11y.fillForEncoding(encoding, safeId);
        svgParts.push(
          '<rect class="util-empirical-bar" data-series-id="' +
            html.escapeAttribute(s.id) +
            '" data-encoding="' +
            html.escapeAttribute(encoding ? encoding.id : "") +
            '" data-category="' +
            html.escapeAttribute(cat) +
            '" x="' +
            barX.toFixed(2) +
            '" y="' +
            top.toFixed(2) +
            '" width="' +
            barW.toFixed(2) +
            '" height="' +
            Math.max(0.5, height).toFixed(2) +
            '" fill="' +
            fill +
            '" stroke="' +
            (encoding ? encoding.color : "#1f4e79") +
            '" stroke-width="1"><title>' +
            html.escapeHtml(s.label + " · " + cat + ": " + graphA11y.formatPresentationalNumber(value)) +
            "</title></rect>"
        );
        stackBase += value;
      });
    } else {
      var barW = (groupWidth * 0.72) / Math.max(1, nSer);
      model.series.forEach(function (s, sIdx) {
        var value = s.values[cIdx];
        var encoding = graphA11y.resolveSeriesEncoding(sIdx, model.series.length);
        var y1 = mapY(value);
        var y0 = mapY(0);
        var top = Math.min(y0, y1);
        var height = Math.abs(y0 - y1);
        var barX = groupX + groupWidth * 0.14 + sIdx * barW;
        var fill = graphA11y.fillForEncoding(encoding, safeId);
        svgParts.push(
          '<rect class="util-empirical-bar" data-series-id="' +
            html.escapeAttribute(s.id) +
            '" data-encoding="' +
            html.escapeAttribute(encoding ? encoding.id : "") +
            '" data-category="' +
            html.escapeAttribute(cat) +
            '" x="' +
            barX.toFixed(2) +
            '" y="' +
            top.toFixed(2) +
            '" width="' +
            Math.max(1, barW - 2).toFixed(2) +
            '" height="' +
            Math.max(0.5, height).toFixed(2) +
            '" fill="' +
            fill +
            '" stroke="' +
            (encoding ? encoding.color : "#1f4e79") +
            '" stroke-width="1"><title>' +
            html.escapeHtml(s.label + " · " + cat + ": " + graphA11y.formatPresentationalNumber(value)) +
            "</title></rect>"
        );
      });
    }
  });
  svgParts.splice(1, 0, graphA11y.patternDefsSvg(safeId));
  svgParts.push("</svg>");
  return wrapFigure(
    "chart.bar",
    svgParts.join(""),
    legendHtml(legendItems, "bar"),
    model.table,
    model.caption,
    ' data-bar-grouping="' + html.escapeAttribute(model.grouping) + '"'
  );
}

function buildHistogramBins(spec) {
  var yMeasure = text(spec.y_measure) === "frequency_density" ? "frequency_density" : "frequency";
  var edges = Array.isArray(spec.bin_edges) ? spec.bin_edges.map(finiteNumber) : null;
  if (edges && edges.length >= 2 && edges.every(function (e) {
    return e != null;
  })) {
    for (var e = 1; e < edges.length; e += 1) {
      if (!(edges[e] > edges[e - 1])) return { ok: false, error: "bin_edges_not_increasing" };
    }
    var observations = Array.isArray(spec.observations)
      ? spec.observations
          .map(function (v) {
            return isPlainObject(v) ? finiteNumber(v.x != null ? v.x : v.value) : finiteNumber(v);
          })
          .filter(function (v) {
            return v != null;
          })
      : null;
    var bins = [];
    for (var i = 0; i < edges.length - 1; i += 1) {
      var from = edges[i];
      var to = edges[i + 1];
      var width = to - from;
      var frequency = 0;
      if (observations) {
        observations.forEach(function (v) {
          var include = i === edges.length - 2 ? v >= from && v <= to : v >= from && v < to;
          if (include) frequency += 1;
        });
      } else if (Array.isArray(spec.bins) && isPlainObject(spec.bins[i])) {
        var authored = finiteNumber(spec.bins[i].frequency);
        if (authored == null) return { ok: false, error: "authored_bin_frequency" };
        frequency = authored;
      } else {
        return { ok: false, error: "histogram_requires_observations_or_bin_frequencies" };
      }
      var plotValue = yMeasure === "frequency_density" ? frequency / width : frequency;
      bins.push({ from: from, to: to, width: width, frequency: frequency, plotValue: plotValue });
    }
    if (yMeasure === "frequency" && !histogramBinsEqualWidth(bins)) {
      return { ok: false, error: "unequal_bins_require_frequency_density" };
    }
    return { ok: true, bins: bins, yMeasure: yMeasure };
  }
  if (Array.isArray(spec.bins) && spec.bins.length) {
    var authoredBins = [];
    for (var b = 0; b < spec.bins.length; b += 1) {
      var raw = spec.bins[b];
      if (!isPlainObject(raw)) return { ok: false, error: "bin_object" };
      var bf = finiteNumber(raw.from != null ? raw.from : raw.start);
      var bt = finiteNumber(raw.to != null ? raw.to : raw.end);
      var freq = finiteNumber(raw.frequency);
      if (bf == null || bt == null || !(bt > bf) || freq == null) return { ok: false, error: "authored_bin" };
      var w = bt - bf;
      authoredBins.push({
        from: bf,
        to: bt,
        width: w,
        frequency: freq,
        plotValue: yMeasure === "frequency_density" ? freq / w : freq
      });
    }
    if (yMeasure === "frequency" && !histogramBinsEqualWidth(authoredBins)) {
      return { ok: false, error: "unequal_bins_require_frequency_density" };
    }
    return { ok: true, bins: authoredBins, yMeasure: yMeasure };
  }
  return { ok: false, error: "histogram_shape" };
}

function histogramBinsEqualWidth(bins) {
  if (!bins || !bins.length) return true;
  var w0 = bins[0].width;
  if (!(w0 > 0)) return false;
  var tol = 1e-9 * Math.max(1, Math.abs(w0));
  return bins.every(function (bin) {
    return Math.abs(bin.width - w0) <= tol;
  });
}

function normalizeHistogramFigure(spec, id) {
  var built = buildHistogramBins(spec);
  if (!built.ok) return null;
  var xs = [];
  var ys = [0];
  built.bins.forEach(function (bin) {
    xs.push(bin.from, bin.to);
    ys.push(bin.plotValue);
  });
  var yLabel =
    text(spec.y_axis && spec.y_axis.label) ||
    (built.yMeasure === "frequency_density" ? "Frequency density" : "Frequency");
  var yAxis = normalizeAxis(Object.assign({}, spec.y_axis || {}, { label: yLabel }), ys, yLabel);
  if (yAxis.minimum > 0) yAxis.minimum = 0;
  var title = text(spec.title) || "Histogram";
  return {
    id: id,
    kind: "chart.histogram",
    title: title,
    accessibleDescription: graphA11y.resolveAccessibleDescription(
      text(spec.accessible_description) || text(spec.alt_text),
      "chart.histogram",
      { title: title, yMeasure: built.yMeasure, binCount: built.bins.length }
    ),
    caption: text(spec.caption),
    yMeasure: built.yMeasure,
    bins: built.bins,
    xAxis: normalizeAxis(spec.x_axis, xs, text(spec.x_axis && spec.x_axis.label) || "Value"),
    yAxis: yAxis,
    table: resolveTable(spec, deriveHistogramTable(built.bins, built.yMeasure))
  };
}

function renderHistogramFigure(model) {
  var W = 600;
  var H = 380;
  var padL = 74;
  var padR = 24;
  var padT = 24;
  var padB = 62;
  var plotW = W - padL - padR;
  var plotH = H - padT - padB;
  var xAxis = model.xAxis;
  var yAxis = model.yAxis;
  var xSpan = xAxis.maximum - xAxis.minimum || 1;
  var ySpan = yAxis.maximum - yAxis.minimum || 1;
  function mapX(x) {
    return padL + ((x - xAxis.minimum) / xSpan) * plotW;
  }
  function mapY(y) {
    return padT + plotH - ((y - yAxis.minimum) / ySpan) * plotH;
  }
  var safeId = String(model.id || "histogram").replace(/[^A-Za-z0-9_-]/g, "-");
  var svgParts = svgShell(
    safeId,
    model.title,
    model.accessibleDescription,
    W,
    H,
    "util-empirical-histogram-svg",
    ' data-y-measure="' + html.escapeAttribute(model.yMeasure) + '"'
  );
  drawCartesianChrome(svgParts, xAxis, yAxis, padL, padT, plotW, plotH, W, H, mapX, mapY);
  model.bins.forEach(function (bin) {
    var x0 = mapX(bin.from);
    var x1 = mapX(bin.to);
    var y0 = mapY(0);
    var y1 = mapY(bin.plotValue);
    var top = Math.min(y0, y1);
    var height = Math.abs(y0 - y1);
    svgParts.push(
      '<rect class="util-empirical-histogram-bar" data-bin-from="' +
        html.escapeAttribute(String(bin.from)) +
        '" data-bin-to="' +
        html.escapeAttribute(String(bin.to)) +
        '" data-frequency="' +
        html.escapeAttribute(String(bin.frequency)) +
        '" data-plot-value="' +
        html.escapeAttribute(String(bin.plotValue)) +
        '" x="' +
        Math.min(x0, x1).toFixed(2) +
        '" y="' +
        top.toFixed(2) +
        '" width="' +
        Math.max(0.5, Math.abs(x1 - x0)).toFixed(2) +
        '" height="' +
        Math.max(0.5, height).toFixed(2) +
        '" fill="#1f4e79" fill-opacity="0.85" stroke="#ffffff" stroke-width="1"><title>' +
        html.escapeHtml(
          "[" +
            graphA11y.formatPresentationalNumber(bin.from) +
            ", " +
            graphA11y.formatPresentationalNumber(bin.to) +
            "] frequency " +
            graphA11y.formatPresentationalNumber(bin.frequency) +
            (model.yMeasure === "frequency_density"
              ? "; density " + graphA11y.formatPresentationalNumber(bin.plotValue)
              : "")
        ) +
        "</title></rect>"
    );
  });
  svgParts.push("</svg>");
  return wrapFigure(
    "chart.histogram",
    svgParts.join(""),
    "",
    model.table,
    model.caption,
    ' data-y-measure="' + html.escapeAttribute(model.yMeasure) + '"'
  );
}

function sharedScaleAxes(panelModels) {
  var xs = [];
  var ys = [];
  panelModels.forEach(function (panel) {
    if (!panel) return;
    if (panel.kind === "chart.line" || panel.kind === "chart.scatter") {
      (panel.series || [{ observations: panel.observations || [] }]).forEach(function (s) {
        (s.observations || []).forEach(function (pt) {
          xs.push(pt.x);
          ys.push(pt.y);
        });
      });
    }
    if (panel.kind === "chart.histogram") {
      panel.bins.forEach(function (bin) {
        xs.push(bin.from, bin.to);
        ys.push(0, bin.plotValue);
      });
    }
    if (panel.kind === "chart.bar") {
      ys.push(0);
      if (panel.grouping === "stacked") {
        panel.categories.forEach(function (_c, idx) {
          var sum = 0;
          panel.series.forEach(function (s) {
            sum += s.values[idx];
          });
          ys.push(sum);
        });
      } else {
        panel.series.forEach(function (s) {
          s.values.forEach(function (v) {
            ys.push(v);
          });
        });
      }
    }
  });
  return {
    x: normalizeAxis({}, xs, "X"),
    y: normalizeAxis({}, ys.concat([0]), "Y")
  };
}

function applySharedAxis(panelAxis, sharedAxis, options) {
  var opts = options || {};
  var next = Object.assign({}, panelAxis || {}, {
    minimum: sharedAxis.minimum,
    maximum: sharedAxis.maximum,
    tickInterval: sharedAxis.tickInterval
  });
  if (opts.forceZeroMin) next.minimum = 0;
  if (opts.maxCeiling != null && isFinite(Number(opts.maxCeiling))) {
    next.maximum = Math.max(next.maximum, Number(opts.maxCeiling));
    next.tickInterval = graphA11y.chooseTickInterval(next.minimum, next.maximum, 5);
  }
  return next;
}

function normalizeFigureSpec(spec, id) {
  var kind = kindToken(spec);
  // model.interactive is handled by structured-interactive-models (avoid circular require).
  if (kind === "model.interactive") return null;
  if (kind === "diagram.axes") {
    var analytical = loadAnalyticalApi();
    return analytical ? analytical.normalizeDiagramSpec(spec, id) : null;
  }
  if (kind === "chart.line") return normalizeLineFigure(spec, id);
  if (kind === "chart.bar") return normalizeBarFigure(spec, id);
  if (kind === "chart.histogram") return normalizeHistogramFigure(spec, id);
  if (kind === "figure.panel") {
    var scaleMode = text(spec.scale_mode) === "shared" ? "shared" : "independent";
    if (spec.require_comparable_scales === true) scaleMode = "shared";
    var panels = [];
    if (!Array.isArray(spec.panels) || !spec.panels.length) return null;
    spec.panels.forEach(function (panelSpec, idx) {
      if (!isPlainObject(panelSpec)) return;
      var panelKind = kindToken(panelSpec);
      if (panelKind === "figure.panel") return;
      if (panelKind === "chart.scatter") {
        panels.push({
          kind: "chart.scatter",
          legacySpec: panelSpec,
          id: id + "-panel-" + String(idx + 1)
        });
        return;
      }
      var normalized = normalizeFigureSpec(panelSpec, id + "-panel-" + String(idx + 1));
      if (normalized) panels.push(normalized);
    });
    if (!panels.length) return null;
    var panelTitle = text(spec.title) || "Panel figure";
    return {
      id: id,
      kind: "figure.panel",
      title: panelTitle,
      accessibleDescription: graphA11y.resolveAccessibleDescription(
        text(spec.accessible_description) || text(spec.alt_text),
        "figure.panel",
        { title: panelTitle, panelCount: panels.length, scaleMode: scaleMode }
      ),
      caption: text(spec.caption),
      scaleMode: scaleMode,
      panels: panels
    };
  }
  if (kind === "chart.scatter") {
    return { id: id, kind: "chart.scatter", legacySpec: spec };
  }
  return null;
}

function renderEmpiricalFigure(model, scatterRenderer) {
  if (!model) return "";
  if (model.kind === "diagram.axes") {
    var analyticalRender = loadAnalyticalApi();
    return analyticalRender ? analyticalRender.renderDiagramFigure(model) : "";
  }
  if (model.kind === "chart.line") return renderLineFigure(model);
  if (model.kind === "chart.bar") return renderBarFigure(model);
  if (model.kind === "chart.histogram") return renderHistogramFigure(model);
  if (model.kind === "chart.scatter") {
    if (typeof scatterRenderer !== "function") return "";
    return scatterRenderer(model.legacySpec, model.id);
  }
  if (model.kind === "figure.panel") {
    var shared = model.scaleMode === "shared" ? sharedScaleAxes(model.panels.filter(function (p) {
      return p.kind !== "chart.scatter";
    })) : null;
    var parts = model.panels
      .map(function (panel, idx) {
        var panelModel = panel;
        if (shared && panel.kind === "chart.line") {
          panelModel = Object.assign({}, panel, {
            xAxis: applySharedAxis(panel.xAxis, shared.x),
            yAxis: applySharedAxis(panel.yAxis, shared.y)
          });
        }
        if (shared && panel.kind === "chart.histogram") {
          panelModel = Object.assign({}, panel, {
            xAxis: applySharedAxis(panel.xAxis, shared.x),
            yAxis: applySharedAxis(panel.yAxis, shared.y, {
              forceZeroMin: true,
              maxCeiling: panel.yAxis && panel.yAxis.maximum
            })
          });
        }
        if (shared && panel.kind === "chart.bar") {
          panelModel = Object.assign({}, panel, {
            yAxis: applySharedAxis(panel.yAxis, shared.y, {
              forceZeroMin: true,
              maxCeiling: panel.yAxis && panel.yAxis.maximum
            })
          });
        }
        var rendered = renderEmpiricalFigure(panelModel, scatterRenderer);
        var heading = text(panel.title) || "Panel " + String(idx + 1);
        return (
          '<section class="util-empirical-panel" data-panel-index="' +
          String(idx) +
          '"><h4 class="util-empirical-panel-title">' +
          html.escapeHtml(heading) +
          "</h4>" +
          rendered +
          "</section>"
        );
      })
      .join("");
    return (
      '<div class="util-empirical-panel-group" data-figure-kind="figure.panel" data-scale-mode="' +
      html.escapeAttribute(model.scaleMode) +
      '">' +
      (model.title ? '<h3 class="util-empirical-panel-group-title">' + html.escapeHtml(model.title) + "</h3>" : "") +
      parts +
      "</div>"
    );
  }
  return "";
}

function adaptLegacyScatterToFigure(scatterSpec) {
  if (!isPlainObject(scatterSpec)) return null;
  if (isEmpiricalFigureSpec(scatterSpec)) return scatterSpec;
  return Object.assign({}, scatterSpec, { kind: "chart.scatter" });
}

function validateEmpiricalFigureSpec(spec, path, errors) {
  if (!isPlainObject(spec)) {
    errors.push(path + " must be an object");
    return;
  }
  var kind = kindToken(spec);
  if (kind === "model.interactive") {
    errors.push(path + ".kind model.interactive must be validated via structured-interactive-models");
    return;
  }
  if (kind === "diagram.axes") {
    var analyticalValidate = loadAnalyticalApi();
    if (analyticalValidate) {
      analyticalValidate.validateAnalyticalFigureSpec(spec, path, errors);
    } else {
      errors.push(path + ".kind analytical module unavailable");
    }
    return;
  }
  if (!EMPIRICAL_KINDS[kind]) {
    errors.push(path + ".kind unsupported empirical kind");
    return;
  }
  if (kind === "chart.line") {
    if (!normalizeLineFigure(spec, "tmp")) {
      errors.push(path + " [EMPIRICAL-01] chart.line requires series or observations with at least two points overall");
    }
    var lineSeries = Array.isArray(spec.series) ? spec.series.length : 1;
    if (lineSeries > graphA11y.MAX_CATEGORICAL_SERIES) {
      graphA11y.resolveSeriesEncoding(0, lineSeries, errors, path);
    }
  } else if (kind === "chart.bar") {
    if (!normalizeBarFigure(spec, "tmp")) {
      errors.push(
        path +
          " [EMPIRICAL-01] chart.bar requires categories[] and series[].values aligned by category; grouping grouped|stacked"
      );
    }
    var barSeries = Array.isArray(spec.series) ? spec.series.length : 0;
    if (barSeries > graphA11y.MAX_CATEGORICAL_SERIES) {
      graphA11y.resolveSeriesEncoding(0, barSeries, errors, path);
    }
    if (text(spec.grouping) === "stacked") {
      // Guidance enforced at validation narrative level: stacked series must be additive components.
      // Structural validation remains value-length alignment above.
    }
  } else if (kind === "chart.histogram") {
    var built = buildHistogramBins(spec);
    if (!built.ok) {
      errors.push(path + " [EMPIRICAL-01] chart.histogram invalid (" + built.error + ")");
      if (built.error === "unequal_bins_require_frequency_density") {
        errors.push(
          path +
            " [EMPIRICAL-02] unequal bin widths require y_measure frequency_density (frequency height is invalid)"
        );
      }
    }
    if (spec.y_measure != null && spec.y_measure !== "frequency" && spec.y_measure !== "frequency_density") {
      errors.push(path + ".y_measure must be frequency or frequency_density");
    }
  } else if (kind === "figure.panel") {
    if (!Array.isArray(spec.panels) || !spec.panels.length) {
      errors.push(path + ".panels [EMPIRICAL-01] required");
    } else {
      spec.panels.forEach(function (panel, idx) {
        validateEmpiricalFigureSpec(panel, path + ".panels[" + idx + "]", errors);
      });
    }
    if (spec.scale_mode != null && spec.scale_mode !== "shared" && spec.scale_mode !== "independent") {
      errors.push(path + ".scale_mode must be shared or independent");
    }
  }
}

module.exports = {
  EMPIRICAL_KINDS: EMPIRICAL_KINDS,
  kindToken: kindToken,
  isEmpiricalFigureSpec: isEmpiricalFigureSpec,
  isCatalogueFigureSpec: isCatalogueFigureSpec,
  collectFigureSpecs: collectFigureSpecs,
  adaptLegacyScatterToFigure: adaptLegacyScatterToFigure,
  normalizeFigureSpec: normalizeFigureSpec,
  renderEmpiricalFigure: renderEmpiricalFigure,
  validateEmpiricalFigureSpec: validateEmpiricalFigureSpec,
  buildHistogramBins: buildHistogramBins,
  histogramBinsEqualWidth: histogramBinsEqualWidth,
  deriveLineTable: deriveLineTable,
  deriveBarTable: deriveBarTable,
  deriveHistogramTable: deriveHistogramTable,
  formatPresentationalCell: formatPresentationalCell,
  chooseTickInterval: graphA11y.chooseTickInterval,
  formatPresentationalNumber: graphA11y.formatPresentationalNumber
};
