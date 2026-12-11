"use strict";

/**
 * Sprint 110 M2 — diagram.axes analytical figures on shared SVG chrome.
 * Geometry, intersections, derived quantities and accessible tables come from
 * one evaluation snapshot. Foundation for M3 parameter binding (no interactive runtime here).
 */

var html = require("./render-html-utils");
var graphA11y = require("./graphical-accessibility");
var expr = require("./expression-ast");
var modelFn = require("./model-functions");

var ANALYTICAL_KINDS = {
  "diagram.axes": true
};

var ELEMENT_TYPES = {
  curve: true,
  segment: true,
  point: true,
  intersection: true,
  reference_line: true,
  arrow: true,
  label: true,
  region: true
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

/**
 * Resolve a numeric literal or restricted expression against the snapshot env.
 * Used for authored coordinates, domain endpoints, and reference positions.
 */
function resolveExprNumber(raw, env) {
  if (finiteNumber(raw) != null) return finiteNumber(raw);
  if (typeof raw === "string" && text(raw)) {
    var ev = expr.evaluateExpression(raw, env || {});
    if (ev.ok && isFinite(ev.value)) return ev.value;
  }
  return null;
}

function isTechnicalEvaluationStatus(status) {
  var s = String(status || "");
  return (
    /^invalid_/.test(s) ||
    /^unknown_identifier:/.test(s) ||
    /^unsupported_member:/.test(s) ||
    /^unexpected_/.test(s) ||
    /^expression_/.test(s) ||
    s === "derived_undefined" ||
    s === "invalid_number"
  );
}

function kindToken(spec) {
  return text(spec && (spec.kind || spec.figure_kind));
}

function isAnalyticalFigureSpec(spec) {
  return isPlainObject(spec) && !!ANALYTICAL_KINDS[kindToken(spec)];
}

function collectDiagramSpecs(source, body) {
  var specs = [];
  function push(candidate) {
    if (isAnalyticalFigureSpec(candidate)) specs.push(candidate);
  }
  if (source && isPlainObject(source.figure)) push(source.figure);
  if (Array.isArray(source && source.figures)) source.figures.forEach(push);
  if (isPlainObject(body)) {
    if (isPlainObject(body.figure)) push(body.figure);
    if (Array.isArray(body.figures)) body.figures.forEach(push);
    if (isAnalyticalFigureSpec(body)) push(body);
  }
  return specs;
}

function normalizeAxis(axisRaw, fallbackLabel) {
  var axis = isPlainObject(axisRaw) ? axisRaw : {};
  var min = finiteNumber(axis.minimum != null ? axis.minimum : axis.min);
  var max = finiteNumber(axis.maximum != null ? axis.maximum : axis.max);
  if (min == null) min = 0;
  if (max == null) max = min + 1;
  if (!(max > min)) {
    max = min + 1;
  }
  var rawStep = axis.tick_interval != null ? axis.tick_interval : axis.step;
  var tickInterval =
    rawStep != null && finiteNumber(rawStep) > 0
      ? Number(rawStep)
      : graphA11y.chooseTickInterval(min, max, 5);
  if ((max - min) / tickInterval > 12) tickInterval = graphA11y.chooseTickInterval(min, max, 5);
  var rawLabel = text(axis.label) || fallbackLabel;
  var unitText = text(axis.unit);
  var axisLabel =
    unitText && rawLabel.indexOf(unitText) === -1 ? rawLabel + " (" + unitText + ")" : rawLabel;
  return {
    label: axisLabel,
    unit: unitText,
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

function parseEnv(spec) {
  var env = {};
  if (isPlainObject(spec.parameters)) {
    Object.keys(spec.parameters).forEach(function (key) {
      var n = finiteNumber(spec.parameters[key]);
      if (n != null) env[key] = n;
    });
  }
  return env;
}

function normalizeCurveElement(el, index) {
  var id = text(el.id) || "curve-" + String(index + 1);
  var label = text(el.label) || id;
  var variable = text(el.variable) || "x";
  var style = text(el.style) || text(el.line_style) || "solid";
  if (Array.isArray(el.pieces) && el.pieces.length) {
    var pieces = [];
    el.pieces.forEach(function (p) {
      if (!isPlainObject(p) || !Array.isArray(p.domain) || p.domain.length < 2) return;
      var expression = text(p.expression);
      if (!expression) return;
      var parsed = expr.parseExpression(expression);
      if (!parsed.ok) return;
      pieces.push({
        domain: [Number(p.domain[0]), Number(p.domain[1])],
        expression: expression,
        include_start: p.include_start !== false,
        include_end: p.include_end == null ? undefined : !!p.include_end
      });
    });
    if (!pieces.length) return null;
    return {
      id: id,
      type: "curve",
      label: label,
      variable: variable,
      pieces: pieces,
      style: style,
      encodingIndex: null
    };
  }
  var expression = text(el.expression);
  if (!expression) return null;
  var parsed = expr.parseExpression(expression);
  if (!parsed.ok) return null;
  var domain = Array.isArray(el.domain) && el.domain.length >= 2 ? [Number(el.domain[0]), Number(el.domain[1])] : null;
  if (!domain || !(domain[1] > domain[0])) return null;
  return {
    id: id,
    type: "curve",
    label: label,
    variable: variable,
    expression: expression,
    domain: domain,
    style: style,
    encodingIndex: null
  };
}

function evaluateDiagram(spec) {
  var env = parseEnv(spec);
  var derived = {};
  var derivedMeta = {};
  var notes = [];
  var elements = Array.isArray(spec.elements) ? spec.elements : [];
  var curvesById = Object.create(null);
  var xAxis = normalizeAxis(spec.x_axis, "X");
  var yAxis = normalizeAxis(spec.y_axis, "Y");
  var geometry = {
    curves: [],
    segments: [],
    points: [],
    endpoints: [],
    referenceLines: [],
    arrows: [],
    labels: [],
    regions: []
  };

  var sampleOpts = {
    env: env,
    samples: 160,
    yMin: yAxis.minimum,
    yMax: yAxis.maximum
  };

  // Pass 1: curves
  var curveIndex = 0;
  elements.forEach(function (el, idx) {
    if (!isPlainObject(el) || text(el.type) !== "curve") return;
    var curve = normalizeCurveElement(el, idx);
    if (!curve) {
      notes.push({ id: text(el.id) || "curve", status: "invalid_curve" });
      return;
    }
    curve.encodingIndex = curveIndex;
    curveIndex += 1;
    curvesById[curve.id] = curve;
    var sample;
    if (curve.pieces) {
      var allPoints = [];
      var gaps = [];
      curve.pieces.forEach(function (piece, pIdx) {
        var part = expr.sampleCurveExpression(piece.expression, curve.variable, piece.domain, Object.assign({}, sampleOpts, { samples: 80 }));
        if (!part.ok) {
          notes.push({ id: curve.id, status: part.error });
          return;
        }
        if (pIdx > 0) gaps.push(allPoints.length);
        allPoints = allPoints.concat(part.points);
        part.gaps.forEach(function (g) {
          gaps.push(allPoints.length - part.points.length + g);
        });
      });
      sample = { ok: true, points: allPoints, gaps: gaps };
      modelFn.piecewiseEndpoints(curve, env).forEach(function (ep) {
        geometry.endpoints.push({
          curveId: curve.id,
          x: ep.x,
          y: ep.y,
          included: ep.included,
          side: ep.side,
          encodingIndex: curve.encodingIndex
        });
      });
    } else {
      sample = expr.sampleCurveExpression(
        curve.expression,
        curve.variable,
        curve.domain,
        sampleOpts
      );
    }
    if (!sample.ok) {
      notes.push({ id: curve.id, status: sample.error });
      return;
    }
    geometry.curves.push({
      id: curve.id,
      label: curve.label,
      encodingIndex: curve.encodingIndex,
      style: curve.style,
      points: sample.points,
      gaps: sample.gaps || []
    });
  });

  function bindEnv() {
    return Object.assign({}, env, derived);
  }

  function recordDerived(key, value, meta) {
    derived[key] = value;
    derivedMeta[key] = meta || derivedMeta[key] || { label: key, unit: "", role: "quantity" };
  }

  function evaluateDerivedBlock() {
    if (!isPlainObject(spec.derived)) return;
    Object.keys(spec.derived).forEach(function (key) {
      var src = spec.derived[key];
      if (isPlainObject(src) && typeof src.expression === "string") {
        var evObj = expr.evaluateExpression(src.expression, bindEnv());
        if (evObj.ok) {
          derived[key] = evObj.value;
          derivedMeta[key] = {
            label: text(src.label) || key,
            unit: text(src.unit),
            role: text(src.role) || "quantity"
          };
        } else notes.push({ id: key, status: evObj.error || "derived_undefined" });
      } else if (typeof src === "string") {
        var ev = expr.evaluateExpression(src, bindEnv());
        if (ev.ok) {
          derived[key] = ev.value;
          derivedMeta[key] = { label: key, unit: "", role: "quantity" };
        } else notes.push({ id: key, status: ev.error || "derived_undefined" });
      } else if (finiteNumber(src) != null) {
        derived[key] = Number(src);
        derivedMeta[key] = { label: key, unit: "", role: "quantity" };
      }
    });
  }

  // Pass 2: intersections and points — bind E_x / E_y before derived expressions.
  elements.forEach(function (el, idx) {
    if (!isPlainObject(el)) return;
    var type = text(el.type);
    if (type === "intersection" || (type === "point" && text(el.from).indexOf("intersection(") === 0)) {
      var from = text(el.from);
      var m = from.match(/^intersection\(\s*([A-Za-z0-9_-]+)\s*,\s*([A-Za-z0-9_-]+)\s*\)$/);
      if (!m && type === "intersection") {
        m = [
          null,
          text(el.curve_a || el.a),
          text(el.curve_b || el.b)
        ];
      }
      if (!m || !m[1] || !m[2]) {
        notes.push({ id: text(el.id) || "intersection", status: "invalid_intersection_ref" });
        return;
      }
      var ca = curvesById[m[1]];
      var cb = curvesById[m[2]];
      if (!ca || !cb) {
        notes.push({ id: text(el.id) || "intersection", status: "unknown_curve" });
        return;
      }
      var hit = modelFn.intersection(ca, cb, { env: bindEnv() });
      var pid = text(el.id) || "E" + String(idx);
      var plabel = text(el.label) || "Intersection";
      if (!hit.ok) {
        notes.push({
          id: pid,
          status: hit.status || hit.error || "no_intersection_in_domain",
          detail: hit.uncertainty || (hit.notes && hit.notes.join("; ")) || ""
        });
        recordDerived(pid + "_status", 0, {
          label: plabel + " status",
          unit: "",
          role: "status",
          statusText: hit.status || "none"
        });
        return;
      }
      if (hit.uncertainty) {
        notes.push({ id: pid, status: hit.status, detail: hit.uncertainty });
      }
      var which = finiteNumber(el.solution_index);
      var sol =
        hit.solutions && hit.solutions.length
          ? hit.solutions[which != null ? Math.max(0, Math.min(hit.solutions.length - 1, which)) : 0]
          : { x: hit.x, y: hit.y };
      geometry.points.push({
        id: pid,
        label: plabel,
        x: sol.x,
        y: sol.y,
        kind: "intersection",
        intersectionStatus: hit.status,
        encodingIndex: 0
      });
      recordDerived(pid + "_x", sol.x, {
        label: plabel + " (" + (xAxis.label || "x") + ")",
        unit: xAxis.unit || "",
        role: "coordinate"
      });
      recordDerived(pid + "_y", sol.y, {
        label: plabel + " (" + (yAxis.label || "y") + ")",
        unit: yAxis.unit || "",
        role: "coordinate"
      });
      if (hit.status === "multiple" && hit.solutions) {
        hit.solutions.forEach(function (s, sIdx) {
          if (sIdx === 0) return;
          geometry.points.push({
            id: pid + "_" + String(sIdx + 1),
            label: plabel + " (" + String(sIdx + 1) + ")",
            x: s.x,
            y: s.y,
            kind: "intersection",
            intersectionStatus: hit.status,
            encodingIndex: 0
          });
        });
      }
      return;
    }
    if (type === "point") {
      var px = finiteNumber(el.x);
      var py = finiteNumber(el.y);
      if (px == null && text(el.x_expression)) {
        var ex = expr.evaluateExpression(el.x_expression, bindEnv());
        if (ex.ok) px = ex.value;
      }
      if (py == null && text(el.y_expression)) {
        var ey = expr.evaluateExpression(el.y_expression, bindEnv());
        if (ey.ok) py = ey.value;
      }
      if (px == null || py == null) {
        notes.push({ id: text(el.id) || "point", status: "invalid_point" });
        return;
      }
      geometry.points.push({
        id: text(el.id) || "P" + String(idx),
        label: text(el.label) || "Point",
        x: px,
        y: py,
        kind: "point",
        encodingIndex: 0
      });
      recordDerived((text(el.id) || "P" + String(idx)) + "_x", px, {
        label: (text(el.label) || "Point") + " (" + (xAxis.label || "x") + ")",
        unit: xAxis.unit || "",
        role: "coordinate"
      });
      recordDerived((text(el.id) || "P" + String(idx)) + "_y", py, {
        label: (text(el.label) || "Point") + " (" + (yAxis.label || "y") + ")",
        unit: yAxis.unit || "",
        role: "coordinate"
      });
    }
  });

  // Pass 3: derived expressions — after geometry bindings so E.x / E_x resolve.
  evaluateDerivedBlock();

  // Pass 4: segments, reference lines, arrows, labels, regions
  elements.forEach(function (el, idx) {
    if (!isPlainObject(el)) return;
    var type = text(el.type);
    if (type === "segment") {
      var x1 = resolveExprNumber(el.x1 != null ? el.x1 : el.from && el.from.x, bindEnv());
      var y1 = resolveExprNumber(el.y1 != null ? el.y1 : el.from && el.from.y, bindEnv());
      var x2 = resolveExprNumber(el.x2 != null ? el.x2 : el.to && el.to.x, bindEnv());
      var y2 = resolveExprNumber(el.y2 != null ? el.y2 : el.to && el.to.y, bindEnv());
      if (x1 == null || y1 == null || x2 == null || y2 == null) {
        notes.push({ id: text(el.id) || "segment", status: "invalid_segment" });
        return;
      }
      geometry.segments.push({
        id: text(el.id) || "seg-" + idx,
        label: text(el.label),
        x1: x1,
        y1: y1,
        x2: x2,
        y2: y2,
        style: text(el.line_style) || "solid",
        encodingIndex: 1
      });
    } else if (type === "reference_line") {
      var axisToken = text(el.axis).toLowerCase();
      var axis = axisToken === "y" ? "y" : axisToken === "x" ? "x" : "";
      var at = resolveExprNumber(el.at != null ? el.at : el.value, bindEnv());
      if (at == null && text(el.expression)) {
        at = resolveExprNumber(el.expression, bindEnv());
      }
      if (at == null) {
        var orientation = text(el.orientation).toLowerCase();
        var fromX = el.from ? resolveExprNumber(el.from.x, bindEnv()) : null;
        var fromY = el.from ? resolveExprNumber(el.from.y, bindEnv()) : null;
        var toX = el.to ? resolveExprNumber(el.to.x, bindEnv()) : null;
        var toY = el.to ? resolveExprNumber(el.to.y, bindEnv()) : null;
        if (orientation === "horizontal") {
          axis = "y";
          at = fromY != null ? fromY : toY;
        } else if (orientation === "vertical") {
          axis = "x";
          at = fromX != null ? fromX : toX;
        } else if (
          fromY != null &&
          toY != null &&
          Math.abs(fromY - toY) <= 1e-9 * Math.max(1, Math.abs(fromY))
        ) {
          axis = "y";
          at = fromY;
        } else if (
          fromX != null &&
          toX != null &&
          Math.abs(fromX - toX) <= 1e-9 * Math.max(1, Math.abs(fromX))
        ) {
          axis = "x";
          at = fromX;
        }
      }
      if (!axis) axis = "x";
      if (at == null) {
        notes.push({ id: text(el.id) || "ref", status: "invalid_reference_line" });
        return;
      }
      geometry.referenceLines.push({
        id: text(el.id) || "ref-" + idx,
        label: text(el.label),
        axis: axis,
        at: at,
        style: text(el.line_style) || "dashed",
        encodingIndex: 3
      });
    } else if (type === "arrow") {
      var ax1 = resolveExprNumber(el.x1 != null ? el.x1 : el.from && el.from.x, bindEnv());
      var ay1 = resolveExprNumber(el.y1 != null ? el.y1 : el.from && el.from.y, bindEnv());
      var ax2 = resolveExprNumber(el.x2 != null ? el.x2 : el.to && el.to.x, bindEnv());
      var ay2 = resolveExprNumber(el.y2 != null ? el.y2 : el.to && el.to.y, bindEnv());
      if (ax1 == null || ay1 == null || ax2 == null || ay2 == null) return;
      geometry.arrows.push({
        id: text(el.id) || "arrow-" + idx,
        label: text(el.label),
        x1: ax1,
        y1: ay1,
        x2: ax2,
        y2: ay2,
        encodingIndex: 2
      });
    } else if (type === "label") {
      var lx = resolveExprNumber(el.x, bindEnv());
      var ly = resolveExprNumber(el.y, bindEnv());
      if (lx == null || ly == null) return;
      geometry.labels.push({
        id: text(el.id) || "label-" + idx,
        text: text(el.text) || text(el.label),
        x: lx,
        y: ly
      });
    } else if (type === "region") {
      var region = {
        id: text(el.id) || "region-" + idx,
        label: text(el.label),
        encodingIndex: 2,
        points: []
      };
      if (Array.isArray(el.polygon) && el.polygon.length >= 3) {
        el.polygon.forEach(function (pt) {
          var rx = resolveExprNumber(pt && pt.x, bindEnv());
          var ry = resolveExprNumber(pt && pt.y, bindEnv());
          if (rx != null && ry != null) region.points.push({ x: rx, y: ry });
        });
      } else if (text(el.upper) && text(el.lower)) {
        var rVar = text(el.variable) || "x";
        var exprDom = Array.isArray(el.domain) ? el.domain : null;
        if (exprDom && exprDom.length >= 2) {
          var exprLo = resolveExprNumber(exprDom[0], bindEnv());
          var exprHi = resolveExprNumber(exprDom[1], bindEnv());
          if (exprLo != null && exprHi != null && exprHi > exprLo) {
            var upperBand = [];
            var lowerBand = [];
            var si;
            for (si = 0; si <= 40; si += 1) {
              var sx = exprLo + ((exprHi - exprLo) * si) / 40;
              var local = Object.assign({}, bindEnv());
              local[rVar] = sx;
              var yu = expr.evaluateExpression(el.upper, local);
              var yl = expr.evaluateExpression(el.lower, local);
              if (!yu.ok || !yl.ok || !isFinite(yu.value) || !isFinite(yl.value)) continue;
              upperBand.push({ x: sx, y: yu.value });
              lowerBand.push({ x: sx, y: yl.value });
            }
            region.points = upperBand.concat(lowerBand.reverse());
          }
        }
      } else if (text(el.between) || (text(el.curve_a) && text(el.curve_b))) {
        var ids = text(el.between)
          ? text(el.between).split(/\s*,\s*/)
          : [text(el.curve_a), text(el.curve_b)];
        var ra = curvesById[ids[0]];
        var rb = curvesById[ids[1]];
        var rDom = Array.isArray(el.domain) ? el.domain : null;
        if (ra && rb) {
          var da = modelFn.curveDomain(ra);
          var db = modelFn.curveDomain(rb);
          if (da && db) {
            var rLo = rDom ? resolveExprNumber(rDom[0], bindEnv()) : Math.max(da[0], db[0]);
            var rHi = rDom ? resolveExprNumber(rDom[1], bindEnv()) : Math.min(da[1], db[1]);
            if (rLo != null && rHi != null && rHi > rLo) {
              var upper = [];
              var lower = [];
              var s;
              for (s = 0; s <= 40; s += 1) {
                var rx = rLo + ((rHi - rLo) * s) / 40;
                var ya = modelFn.evaluateCurveAt(ra, rx, bindEnv());
                var yb = modelFn.evaluateCurveAt(rb, rx, bindEnv());
                if (!ya.ok || !yb.ok) continue;
                upper.push({ x: rx, y: Math.max(ya.value, yb.value) });
                lower.push({ x: rx, y: Math.min(ya.value, yb.value) });
              }
              region.points = upper.concat(lower.reverse());
            }
          }
        }
      }
      if (region.points.length >= 3) geometry.regions.push(region);
      else notes.push({ id: region.id, status: "invalid_region" });
    }
  });

  return {
    env: env,
    derived: derived,
    derivedMeta: derivedMeta,
    geometry: geometry,
    notes: notes,
    curvesById: curvesById,
    xAxis: xAxis,
    yAxis: yAxis
  };
}

function formatQuantity(value, unit) {
  var num = graphA11y.formatPresentationalNumber(value);
  var u = text(unit);
  return u ? num + " " + u : num;
}

function axisColumnLabel(axis, fallback) {
  // normalizeAxis already folds unit into label when present.
  return text(axis && axis.label) || fallback;
}

function formatPointCoordinate(value) {
  return graphA11y.formatPresentationalNumber(value);
}

/**
 * Accessible numerical equivalent for analytical diagrams.
 * Points use economical Point | X | Y columns (units once in headers).
 * Empty / header-only tables are suppressed. Authored concrete tables win when supplied.
 */
function deriveAccessibleTable(snapshot, spec) {
  var meta = snapshot.derivedMeta || {};
  var seen = Object.create(null);
  var pointRows = [];
  var relationRows = [];
  var xCol = axisColumnLabel(snapshot.xAxis, "x");
  var yCol = axisColumnLabel(snapshot.yAxis, "y");

  (snapshot.geometry.points || []).forEach(function (pt) {
    if (pt.kind !== "intersection" && pt.kind !== "point") return;
    var label = pt.label || pt.id;
    if (pt.intersectionStatus && pt.intersectionStatus !== "found") {
      label += " (" + pt.intersectionStatus + ")";
    }
    pointRows.push([
      label,
      formatPointCoordinate(pt.x),
      formatPointCoordinate(pt.y)
    ]);
    seen[pt.id + "_x"] = true;
    seen[pt.id + "_y"] = true;
  });

  Object.keys(snapshot.derived || {}).forEach(function (key) {
    if (seen[key]) return;
    if (/_status$/.test(key)) {
      var st = meta[key];
      relationRows.push([
        (st && st.label) || key,
        text(st && st.statusText) || "unavailable"
      ]);
      return;
    }
    if (/_x$|_y$/.test(key)) {
      var base = key.replace(/_x$|_y$/, "");
      if (seen[base + "_x"] || seen[base + "_y"]) return;
    }
    var m = meta[key] || { label: key, unit: "" };
    if (m.role === "coordinate") {
      var stem = key.replace(/_x$|_y$/, "");
      if (seen[stem + "_x"] || seen[stem + "_y"]) return;
    }
    relationRows.push([m.label || key, formatQuantity(snapshot.derived[key], m.unit)]);
  });

  (snapshot.notes || []).forEach(function (note) {
    if (!note) return;
    // Technical evaluator tokens must not appear as learner-facing table values.
    if (isTechnicalEvaluationStatus(note.status)) return;
    var msg = String(note.status || "");
    if (note.detail) msg += (msg ? " — " : "") + String(note.detail);
    if (!msg) return;
    relationRows.push([note.id || "Note", msg]);
  });

  var authored =
    isPlainObject(spec.equivalents) && isPlainObject(spec.equivalents.table)
      ? spec.equivalents.table
      : null;

  if (authored) {
    if (authored.omit === true || authored.suppress === true || authored.rows === false) {
      return null;
    }
    if (Array.isArray(authored.rows)) {
      if (!authored.rows.length) return null;
      return {
        caption: text(authored.caption) || "Derived relationships",
        columns: Array.isArray(authored.columns) && authored.columns.length
          ? authored.columns
          : pointRows.length && !relationRows.length
            ? ["Point", xCol, yCol]
            : ["Relationship", "Value"],
        rows: authored.rows,
        rowHeaderColumn: 0
      };
    }
  }

  if (!pointRows.length && !relationRows.length) return null;

  var caption =
    authored && text(authored.caption) ? text(authored.caption) : "Derived relationships";

  // Prefer economical point coordinates when that is the meaningful equivalent.
  if (pointRows.length && !relationRows.length) {
    return {
      caption: caption,
      columns: ["Point", xCol, yCol],
      rows: pointRows,
      rowHeaderColumn: 0
    };
  }

  // Mixed: keep points economical, then append non-coordinate relationships.
  if (pointRows.length && relationRows.length) {
    var mixedRows = pointRows
      .map(function (row) {
        return [row[0], xCol + " = " + row[1] + "; " + yCol + " = " + row[2]];
      })
      .concat(relationRows);
    return {
      caption: caption,
      columns:
        Array.isArray(authored && authored.columns) && authored.columns.length === 2
          ? authored.columns
          : ["Relationship", "Value"],
      rows: mixedRows,
      rowHeaderColumn: 0
    };
  }

  return {
    caption: caption,
    columns:
      Array.isArray(authored && authored.columns) && authored.columns.length
        ? authored.columns
        : ["Relationship", "Value"],
    rows: relationRows,
    rowHeaderColumn: 0
  };
}

function normalizeDiagramSpec(spec, id) {
  if (!isAnalyticalFigureSpec(spec)) return null;
  var snapshot = evaluateDiagram(spec);
  var xAxis = snapshot.xAxis || normalizeAxis(spec.x_axis, "X");
  var yAxis = snapshot.yAxis || normalizeAxis(spec.y_axis, "Y");
  var title = text(spec.title) || "Analytical diagram";
  return {
    id: id,
    kind: "diagram.axes",
    title: title,
    accessibleDescription: graphA11y.resolveAccessibleDescription(
      text(spec.accessible_description) || text(spec.alt_text),
      "diagram.axes",
      { title: title }
    ),
    caption: text(spec.caption),
    xAxis: xAxis,
    yAxis: yAxis,
    snapshot: snapshot,
    table: deriveAccessibleTable(snapshot, spec),
    // Foundation for M3: expose evaluation snapshot for parameter rebinding.
    evaluationSnapshot: {
      parameters: snapshot.env,
      derived: snapshot.derived,
      derivedMeta: snapshot.derivedMeta,
      notes: snapshot.notes,
      status: (snapshot.notes || []).map(function (n) {
        return n.status;
      })
    }
  };
}

function svgShell(safeId, title, accessibleDesc, W, H) {
  var titleId = "diagram-title-" + safeId;
  var descId = accessibleDesc ? "diagram-desc-" + safeId : "";
  var labelledBy = titleId + (descId ? " " + descId : "");
  var parts = [];
  parts.push(
    '<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 ' +
      W +
      " " +
      H +
      '" class="util-analytical-diagram-svg util-graphical-figure-svg" style="width:100%;max-width:min(100%,640px);height:auto;display:block;margin:0.75rem 0;background:#ffffff;border:1px solid #d9e1e8;border-radius:6px;" aria-labelledby="' +
      html.escapeAttribute(labelledBy) +
      '">'
  );
  parts.push('<title id="' + html.escapeAttribute(titleId) + '">' + html.escapeHtml(title || "Diagram") + "</title>");
  if (descId) {
    parts.push('<desc id="' + html.escapeAttribute(descId) + '">' + html.escapeHtml(accessibleDesc) + "</desc>");
  }
  parts.push(graphA11y.patternDefsSvg(safeId));
  return parts;
}

function drawAxes(svgParts, xAxis, yAxis, padL, padT, plotW, plotH, W, H, mapX, mapY) {
  buildLinearTicks(xAxis.minimum, xAxis.maximum, xAxis.tickInterval).forEach(function (xv) {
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
        html.escapeHtml(graphA11y.formatPresentationalNumber(xv, { step: xAxis.tickInterval })) +
        "</text>"
    );
  });
  buildLinearTicks(yAxis.minimum, yAxis.maximum, yAxis.tickInterval).forEach(function (yv) {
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
        html.escapeHtml(graphA11y.formatPresentationalNumber(yv, { step: yAxis.tickInterval })) +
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

function polylineFromPoints(points, gaps) {
  var gapSet = Object.create(null);
  (gaps || []).forEach(function (g) {
    gapSet[g] = true;
  });
  var parts = [];
  var current = [];
  points.forEach(function (pt, idx) {
    if (gapSet[idx] && current.length) {
      parts.push(current);
      current = [];
    }
    current.push(pt);
  });
  if (current.length) parts.push(current);
  return parts;
}

function renderDiagramFigure(model) {
  if (!model || model.kind !== "diagram.axes") return "";
  var W = 640;
  var H = 420;
  var padL = 74;
  var padR = 28;
  var padT = 28;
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
  var safeId = String(model.id || "diagram").replace(/[^A-Za-z0-9_-]/g, "-");
  var svgParts = svgShell(safeId, model.title, model.accessibleDescription, W, H);
  var clipId = safeId + "-plot-clip";
  svgParts.splice(
    2,
    0,
    '<defs><clipPath id="' +
      clipId +
      '"><rect x="' +
      padL +
      '" y="' +
      padT +
      '" width="' +
      plotW +
      '" height="' +
      plotH +
      '"></rect></clipPath></defs>'
  );
  drawAxes(svgParts, xAxis, yAxis, padL, padT, plotW, plotH, W, H, mapX, mapY);

  var geo = model.snapshot.geometry;
  var legendItems = [];
  svgParts.push('<g class="util-analytical-plot" clip-path="url(#' + clipId + ')">');

  (geo.regions || []).forEach(function (region) {
    var enc = graphA11y.resolveSeriesEncoding(region.encodingIndex || 2, 6);
    var pts = region.points
      .map(function (pt) {
        return mapX(pt.x).toFixed(2) + "," + mapY(pt.y).toFixed(2);
      })
      .join(" ");
    svgParts.push(
      '<polygon class="util-analytical-region" data-region-id="' +
        html.escapeAttribute(region.id) +
        '" points="' +
        html.escapeAttribute(pts) +
        '" fill="' +
        graphA11y.fillForEncoding(enc, safeId) +
        '" fill-opacity="0.35" stroke="' +
        (enc ? enc.color : "#334155") +
        '" stroke-width="1"><title>' +
        html.escapeHtml(region.label || region.id) +
        "</title></polygon>"
    );
  });

  (geo.curves || []).forEach(function (curve) {
    var enc = graphA11y.resolveSeriesEncoding(curve.encodingIndex || 0, 6);
    legendItems.push({ id: curve.id, label: curve.label, encoding: enc, style: curve.style });
    var segments = polylineFromPoints(curve.points, curve.gaps);
    segments.forEach(function (seg) {
      if (seg.length < 2) return;
      var poly = seg
        .map(function (pt) {
          return mapX(pt.x).toFixed(2) + "," + mapY(pt.y).toFixed(2);
        })
        .join(" ");
      var dash =
        curve.style === "dashed"
          ? "7 4"
          : curve.style === "dotted"
            ? "2 3"
            : enc && enc.lineDash
              ? enc.lineDash
              : "";
      svgParts.push(
        '<polyline class="util-analytical-curve" data-curve-id="' +
          html.escapeAttribute(curve.id) +
          '" data-encoding="' +
          html.escapeAttribute(enc ? enc.id : "") +
          '" fill="none" stroke="' +
          (enc ? enc.color : "#1f4e79") +
          '" stroke-width="2.25"' +
          (dash ? ' stroke-dasharray="' + dash + '"' : "") +
          ' points="' +
          html.escapeAttribute(poly) +
          '"><title>' +
          html.escapeHtml(curve.label) +
          "</title></polyline>"
      );
    });
  });

  (geo.segments || []).forEach(function (seg) {
    var enc = graphA11y.resolveSeriesEncoding(seg.encodingIndex || 1, 6);
    svgParts.push(
      '<line class="util-analytical-segment" x1="' +
        mapX(seg.x1).toFixed(2) +
        '" y1="' +
        mapY(seg.y1).toFixed(2) +
        '" x2="' +
        mapX(seg.x2).toFixed(2) +
        '" y2="' +
        mapY(seg.y2).toFixed(2) +
        '" stroke="' +
        (enc ? enc.color : "#0f766e") +
        '" stroke-width="2"' +
        (seg.style === "dashed" || (enc && enc.lineDash) ? ' stroke-dasharray="7 4"' : "") +
        "></line>"
    );
  });

  (geo.referenceLines || []).forEach(function (ref) {
    var enc = graphA11y.resolveSeriesEncoding(ref.encodingIndex || 3, 6);
    if (ref.axis === "x") {
      var px = mapX(ref.at).toFixed(2);
      svgParts.push(
        '<line class="util-analytical-reference" x1="' +
          px +
          '" y1="' +
          padT +
          '" x2="' +
          px +
          '" y2="' +
          (padT + plotH) +
          '" stroke="' +
          (enc ? enc.color : "#334155") +
          '" stroke-width="1.5" stroke-dasharray="6 4"><title>' +
          html.escapeHtml(ref.label || "Reference") +
          "</title></line>"
      );
    } else {
      var py = mapY(ref.at).toFixed(2);
      svgParts.push(
        '<line class="util-analytical-reference" x1="' +
          padL +
          '" y1="' +
          py +
          '" x2="' +
          (padL + plotW) +
          '" y2="' +
          py +
          '" stroke="' +
          (enc ? enc.color : "#334155") +
          '" stroke-width="1.5" stroke-dasharray="6 4"><title>' +
          html.escapeHtml(ref.label || "Reference") +
          "</title></line>"
      );
    }
  });

  (geo.arrows || []).forEach(function (arrow) {
    var enc = graphA11y.resolveSeriesEncoding(arrow.encodingIndex || 2, 6);
    var x1 = mapX(arrow.x1);
    var y1 = mapY(arrow.y1);
    var x2 = mapX(arrow.x2);
    var y2 = mapY(arrow.y2);
    svgParts.push(
      '<line class="util-analytical-arrow" x1="' +
        x1.toFixed(2) +
        '" y1="' +
        y1.toFixed(2) +
        '" x2="' +
        x2.toFixed(2) +
        '" y2="' +
        y2.toFixed(2) +
        '" stroke="' +
        (enc ? enc.color : "#9a3412") +
        '" stroke-width="2" marker-end="url(#' +
        safeId +
        '-arrowhead)"></line>'
    );
  });
  svgParts.splice(
    3,
    0,
    '<defs><marker id="' +
      safeId +
      '-arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#9a3412"></path></marker></defs>'
  );

  function inPlot(x, y) {
    return (
      x >= xAxis.minimum - 1e-9 &&
      x <= xAxis.maximum + 1e-9 &&
      y >= yAxis.minimum - 1e-9 &&
      y <= yAxis.maximum + 1e-9
    );
  }

  (geo.endpoints || []).forEach(function (ep) {
    if (!inPlot(ep.x, ep.y)) return;
    var enc = graphA11y.resolveSeriesEncoding(ep.encodingIndex || 0, 6);
    var color = enc ? enc.color : "#1f4e79";
    var cx = mapX(ep.x).toFixed(2);
    var cy = mapY(ep.y).toFixed(2);
    if (ep.included) {
      svgParts.push(
        '<circle class="util-analytical-endpoint util-analytical-endpoint-included" cx="' +
          cx +
          '" cy="' +
          cy +
          '" r="4.5" fill="' +
          color +
          '" stroke="#ffffff" stroke-width="1.5"><title>Included endpoint</title></circle>'
      );
    } else {
      svgParts.push(
        '<circle class="util-analytical-endpoint util-analytical-endpoint-excluded" cx="' +
          cx +
          '" cy="' +
          cy +
          '" r="4.5" fill="#ffffff" stroke="' +
          color +
          '" stroke-width="2"><title>Excluded endpoint</title></circle>'
      );
    }
  });

  (geo.points || []).forEach(function (pt) {
    if (!inPlot(pt.x, pt.y)) return;
    var enc = graphA11y.resolveSeriesEncoding(0, 6);
    var marker = graphA11y.renderMarkerElement(enc, mapX(pt.x), mapY(pt.y), 5, "");
    marker = marker.replace(
      /><\/(circle|rect|polygon|path)>$/,
      ' data-point-id="' +
        html.escapeAttribute(pt.id) +
        '"><title>' +
        html.escapeHtml(
          pt.label +
            " (" +
            graphA11y.formatPresentationalNumber(pt.x) +
            ", " +
            graphA11y.formatPresentationalNumber(pt.y) +
            ")"
        ) +
        "</title></$1>"
    );
    svgParts.push(marker);
    if (pt.label) {
      svgParts.push(
        '<text x="' +
          (mapX(pt.x) + 8).toFixed(2) +
          '" y="' +
          (mapY(pt.y) - 8).toFixed(2) +
          '" font-family="system-ui,-apple-system,sans-serif" font-size="12" fill="#1e293b">' +
          html.escapeHtml(pt.label) +
          "</text>"
      );
    }
  });

  (geo.labels || []).forEach(function (lab) {
    svgParts.push(
      '<text class="util-analytical-label" x="' +
        mapX(lab.x).toFixed(2) +
        '" y="' +
        mapY(lab.y).toFixed(2) +
        '" font-family="system-ui,-apple-system,sans-serif" font-size="12" fill="#1e293b">' +
        html.escapeHtml(lab.text) +
        "</text>"
    );
  });

  svgParts.push("</g>");
  svgParts.push("</svg>");

  var legend =
    '<ul class="util-empirical-figure-legend" data-legend-representation="curve">' +
    legendItems
      .map(function (item) {
        var cue =
          typeof graphA11y.legendCueForRepresentation === "function"
            ? graphA11y.legendCueForRepresentation(item.encoding, "curve")
            : item.encoding && item.encoding.labelCue;
        return (
          '<li data-series-id="' +
          html.escapeAttribute(item.id) +
          '">' +
          graphA11y.legendSwatchHtml(item.encoding, html.escapeAttribute, {
            representation: "curve",
            lineStyle: item.style
          }) +
          "<span>" +
          html.escapeHtml(item.label) +
          (cue
            ? '<span class="util-graph-legend-encoding-cue"> (' + html.escapeHtml(cue) + ")</span>"
            : "") +
          "</span></li>"
        );
      })
      .join("") +
    "</ul>";

  var table = model.table;
  var tableHtml = "";
  if (
    table &&
    Array.isArray(table.columns) &&
    table.columns.length &&
    Array.isArray(table.rows) &&
    table.rows.length
  ) {
    tableHtml =
      '<div class="util-table-scroll util-material-table"><table class="util-empirical-figure-table"><caption>' +
      html.escapeHtml(table.caption || "Derived values") +
      "</caption><thead><tr>" +
      table.columns
        .map(function (c) {
          return '<th scope="col">' + html.escapeHtml(String(c)) + "</th>";
        })
        .join("") +
      "</tr></thead><tbody>" +
      table.rows
        .map(function (row) {
          return (
            "<tr>" +
            (Array.isArray(row) ? row : [])
              .map(function (cell, i) {
                var tag = i === 0 ? "th" : "td";
                var scope = i === 0 ? ' scope="row"' : "";
                var numericClass =
                  i > 0 && table.columns.length === 3
                    ? ' class="util-table-numeric"'
                    : "";
                return (
                  "<" +
                  tag +
                  scope +
                  numericClass +
                  ">" +
                  html.escapeHtml(String(cell == null ? "" : cell)) +
                  "</" +
                  tag +
                  ">"
                );
              })
              .join("") +
            "</tr>"
          );
        })
        .join("") +
      "</tbody></table></div>";
  }

  return (
    '<figure class="util-analytical-figure util-empirical-figure" data-figure-kind="diagram.axes">' +
    svgParts.join("") +
    legend +
    (model.caption
      ? '<figcaption class="util-empirical-figure-caption">' + html.escapeHtml(model.caption) + "</figcaption>"
      : "") +
    "</figure>" +
    tableHtml
  );
}

function validateAnalyticalFigureSpec(spec, path, errors) {
  if (!isPlainObject(spec)) {
    errors.push(path + " must be an object");
    return;
  }
  if (kindToken(spec) !== "diagram.axes") {
    errors.push(path + ".kind unsupported analytical kind");
    return;
  }
  if (!isPlainObject(spec.x_axis) || !isPlainObject(spec.y_axis)) {
    errors.push(path + " [ANALYTICAL-01] x_axis and y_axis required");
  }
  if (!Array.isArray(spec.elements) || !spec.elements.length) {
    errors.push(path + " [ANALYTICAL-01] elements[] required");
    return;
  }
  spec.elements.forEach(function (el, idx) {
    if (!isPlainObject(el)) {
      errors.push(path + ".elements[" + idx + "] must be an object");
      return;
    }
    var type = text(el.type);
    if (!ELEMENT_TYPES[type]) {
      errors.push(path + ".elements[" + idx + "].type unsupported");
      return;
    }
    if (type === "curve") {
      if (Array.isArray(el.pieces)) {
        el.pieces.forEach(function (p, pIdx) {
          if (!isPlainObject(p) || !text(p.expression)) {
            errors.push(path + ".elements[" + idx + "].pieces[" + pIdx + "] invalid");
            return;
          }
          var parsed = expr.parseExpression(p.expression);
          if (!parsed.ok) {
            errors.push(
              path + ".elements[" + idx + "].pieces[" + pIdx + "].expression [" + parsed.error + "]"
            );
          }
        });
      } else {
        var parsed = expr.parseExpression(el.expression);
        if (!parsed.ok) {
          errors.push(path + ".elements[" + idx + "].expression [" + parsed.error + "]");
        }
        if (!Array.isArray(el.domain) || el.domain.length < 2) {
          errors.push(path + ".elements[" + idx + "].domain required");
        }
      }
    }
    if (/script|function\s*\(|new\s+Function/i.test(JSON.stringify(el))) {
      errors.push(path + ".elements[" + idx + "] [ANALYTICAL-02] executable payload forbidden");
    }
  });
  // Static evaluation must not silently accept broken required geometry/derived rows.
  // Interactive runtime undefined states remain snapshot notes, not silent success here.
  var snapshot = evaluateDiagram(spec);
  (snapshot.notes || []).forEach(function (note) {
    if (!note || !isTechnicalEvaluationStatus(note.status)) return;
    errors.push(
      path +
        " [ANALYTICAL-EVAL] " +
        text(note.id || "element") +
        ": " +
        String(note.status || "evaluation_failed")
    );
  });
  var requiredTypes = { reference_line: true, region: true, intersection: true };
  spec.elements.forEach(function (el) {
    if (!isPlainObject(el) || !requiredTypes[text(el.type)]) return;
    var eid = text(el.id);
    if (!eid) return;
    var type = text(el.type);
    if (type === "reference_line") {
      var hasRef = (snapshot.geometry.referenceLines || []).some(function (r) {
        return r.id === eid;
      });
      if (!hasRef) {
        errors.push(path + " [ANALYTICAL-EVAL] " + eid + ": required reference_line missing from geometry");
      }
    }
    if (type === "region") {
      var hasRegion = (snapshot.geometry.regions || []).some(function (r) {
        return r.id === eid;
      });
      if (!hasRegion) {
        errors.push(path + " [ANALYTICAL-EVAL] " + eid + ": required region missing from geometry");
      }
    }
    if (type === "intersection") {
      var hasPoint = (snapshot.geometry.points || []).some(function (p) {
        return p.id === eid;
      });
      if (!hasPoint) {
        errors.push(path + " [ANALYTICAL-EVAL] " + eid + ": required intersection missing from geometry");
      }
    }
  });
}

module.exports = {
  ANALYTICAL_KINDS: ANALYTICAL_KINDS,
  kindToken: kindToken,
  isAnalyticalFigureSpec: isAnalyticalFigureSpec,
  collectDiagramSpecs: collectDiagramSpecs,
  normalizeDiagramSpec: normalizeDiagramSpec,
  renderDiagramFigure: renderDiagramFigure,
  validateAnalyticalFigureSpec: validateAnalyticalFigureSpec,
  evaluateDiagram: evaluateDiagram
};
