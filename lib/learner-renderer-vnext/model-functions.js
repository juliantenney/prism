"use strict";

/**
 * Sprint 110 M2 — reusable mathematical primitives (not discipline-specific helpers).
 * Called by name from diagram evaluation; AI may not define new function bodies.
 */

var expr = require("./expression-ast");

function text(value) {
  return String(value == null ? "" : value).trim();
}

function finiteNumber(value) {
  var n = Number(value);
  return isFinite(n) ? n : null;
}

function evaluateCurveAt(curve, x, env) {
  var variable = text(curve.variable) || "x";
  var local = Object.assign({}, env || {});
  local[variable] = x;
  if (Array.isArray(curve.pieces) && curve.pieces.length) {
    var i;
    for (i = 0; i < curve.pieces.length; i += 1) {
      var piece = curve.pieces[i];
      var d0 = finiteNumber(piece.domain && piece.domain[0]);
      var d1 = finiteNumber(piece.domain && piece.domain[1]);
      if (d0 == null || d1 == null) continue;
      var includeLo = piece.include_start !== false;
      var includeHi = piece.include_end !== false;
      if (i < curve.pieces.length - 1 && piece.include_end == null) includeHi = false;
      var inDom =
        (includeLo ? x >= d0 : x > d0) && (includeHi ? x <= d1 : x < d1);
      if (!inDom) continue;
      var ev = expr.evaluateExpression(piece.expression, local);
      if (!ev.ok) return ev;
      return { ok: true, value: ev.value, pieceIndex: i };
    }
    return { ok: false, error: "outside_piecewise_domain", undefined: true, value: null };
  }
  return expr.evaluateExpression(curve.expression, local);
}

function curveDomain(curve) {
  if (Array.isArray(curve.pieces) && curve.pieces.length) {
    var lo = Infinity;
    var hi = -Infinity;
    curve.pieces.forEach(function (p) {
      var a = finiteNumber(p.domain && p.domain[0]);
      var b = finiteNumber(p.domain && p.domain[1]);
      if (a != null && a < lo) lo = a;
      if (b != null && b > hi) hi = b;
    });
    if (!(hi > lo)) return null;
    return [lo, hi];
  }
  if (Array.isArray(curve.domain) && curve.domain.length >= 2) {
    var d0 = finiteNumber(curve.domain[0]);
    var d1 = finiteNumber(curve.domain[1]);
    if (d0 == null || d1 == null || !(d1 > d0)) return null;
    return [d0, d1];
  }
  return null;
}

function bothDefined(curveA, curveB, x, env) {
  var ya = evaluateCurveAt(curveA, x, env);
  var yb = evaluateCurveAt(curveB, x, env);
  if (!ya.ok || !yb.ok || ya.undefined || yb.undefined) {
    return { ok: false, undefined: true };
  }
  return { ok: true, ya: ya.value, yb: yb.value, diff: ya.value - yb.value };
}

/**
 * Find intersections of two single-valued curves over overlapping domains.
 * Returns all roots found within sampling resolution, with explicit status.
 * Rejects candidate roots when either curve is undefined on the straddled interval.
 */
function intersection(curveA, curveB, options) {
  var opts = options || {};
  var env = opts.env || {};
  var samples = opts.samples != null ? opts.samples : 240;
  var maxRoots = opts.maxRoots != null ? opts.maxRoots : 8;
  var domA = curveDomain(curveA);
  var domB = curveDomain(curveB);
  if (!domA || !domB) {
    return { ok: false, status: "missing_domain", solutions: [], notes: ["missing_domain"] };
  }
  var lo = Math.max(domA[0], domB[0]);
  var hi = Math.min(domA[1], domB[1]);
  if (!(hi > lo)) {
    return {
      ok: false,
      status: "no_overlapping_domain",
      solutions: [],
      notes: ["no_overlapping_domain"]
    };
  }

  var solutions = [];
  var notes = [];
  var definedCount = 0;
  var nearZeroCount = 0;
  var absDiffSum = 0;
  var prev = null;
  var i;

  function pushSolution(x, y, kind) {
    if (solutions.length >= maxRoots) return;
    var dup = solutions.some(function (s) {
      return Math.abs(s.x - x) < 1e-6;
    });
    if (dup) return;
    solutions.push({ x: x, y: y, kind: kind || "transversal" });
  }

  function refine(a, b, fa) {
    var left = a;
    var right = b;
    var fLeft = fa;
    var k;
    for (k = 0; k < 48; k += 1) {
      var mid = 0.5 * (left + right);
      var midEval = bothDefined(curveA, curveB, mid, env);
      if (!midEval.ok) {
        notes.push("root_rejected_undefined_interval");
        return null;
      }
      var fm = midEval.diff;
      if (Math.abs(fm) < 1e-10 || Math.abs(right - left) < 1e-10) {
        return { x: mid, y: midEval.ya };
      }
      if (fLeft * fm <= 0) {
        right = mid;
      } else {
        left = mid;
        fLeft = fm;
      }
    }
    var end = bothDefined(curveA, curveB, left, env);
    if (!end.ok) return null;
    return { x: left, y: 0.5 * (end.ya + end.yb) };
  }

  for (i = 0; i <= samples; i += 1) {
    var x = lo + ((hi - lo) * i) / samples;
    var cur = bothDefined(curveA, curveB, x, env);
    if (!cur.ok) {
      prev = null;
      continue;
    }
    definedCount += 1;
    absDiffSum += Math.abs(cur.diff);
    if (Math.abs(cur.diff) < 1e-8) {
      nearZeroCount += 1;
      pushSolution(x, cur.ya, "exact");
      prev = { x: x, diff: cur.diff };
      continue;
    }
    if (prev && prev.diff * cur.diff < 0) {
      // Midpoint probe: reject false roots across a discontinuity / hole.
      var midX = 0.5 * (prev.x + x);
      var mid = bothDefined(curveA, curveB, midX, env);
      if (!mid.ok) {
        notes.push("false_root_across_discontinuity");
        prev = { x: x, diff: cur.diff };
        continue;
      }
      var hit = refine(prev.x, x, prev.diff);
      if (hit) pushSolution(hit.x, hit.y, "transversal");
      else notes.push("refinement_failed");
    } else if (prev && Math.abs(cur.diff) < 1e-6 && Math.abs(prev.diff) < 1e-6) {
      pushSolution(x, cur.ya, "tangent_candidate");
    }
    prev = { x: x, diff: cur.diff };
  }

  if (definedCount > 20 && nearZeroCount / definedCount > 0.85) {
    return {
      ok: false,
      status: "coincident",
      solutions: [],
      notes: notes.concat(["curves_coincident_on_domain"]),
      uncertainty: "Curves are numerically coincident on the overlapping domain; distinct intersection points are not reported."
    };
  }

  if (!solutions.length) {
    // Soft tangent: min |diff| small without sign change.
    var minAbs = Infinity;
    var minX = null;
    var minY = null;
    for (i = 0; i <= samples; i += 1) {
      var xx = lo + ((hi - lo) * i) / samples;
      var ev = bothDefined(curveA, curveB, xx, env);
      if (!ev.ok) continue;
      var ad = Math.abs(ev.diff);
      if (ad < minAbs) {
        minAbs = ad;
        minX = xx;
        minY = ev.ya;
      }
    }
    if (minX != null && minAbs < 1e-4) {
      pushSolution(minX, minY, "tangent");
      return {
        ok: true,
        status: "tangent",
        solutions: solutions,
        notes: notes,
        x: solutions[0].x,
        y: solutions[0].y,
        uncertainty: "Approximate tangency within sampling tolerance."
      };
    }
    return {
      ok: false,
      status: "none",
      solutions: [],
      notes: notes.concat(["no_intersection_in_domain"]),
      uncertainty: null
    };
  }

  var status = solutions.length === 1 ? "found" : "multiple";
  if (solutions.some(function (s) {
    return s.kind === "tangent" || s.kind === "tangent_candidate";
  })) {
    status = solutions.length === 1 ? "tangent" : "multiple";
  }

  return {
    ok: true,
    status: status,
    solutions: solutions,
    notes: notes,
    x: solutions[0].x,
    y: solutions[0].y,
    uncertainty:
      solutions.length > 1
        ? "Multiple intersections found within sampling resolution; first solution used where a single point is required."
        : null
  };
}

/**
 * Piecewise endpoint descriptors for conventional filled/hollow markers.
 * include_start/include_end default: closed at start, open at end except final piece.
 */
function piecewiseEndpoints(curve, env) {
  if (!Array.isArray(curve.pieces) || !curve.pieces.length) return [];
  var out = [];
  var localEnv = env || {};
  curve.pieces.forEach(function (piece, i) {
    var d0 = finiteNumber(piece.domain && piece.domain[0]);
    var d1 = finiteNumber(piece.domain && piece.domain[1]);
    if (d0 == null || d1 == null) return;
    var includeLo = piece.include_start !== false;
    var includeHi = piece.include_end !== false;
    if (i < curve.pieces.length - 1 && piece.include_end == null) includeHi = false;
    var forced = Object.assign({}, piece, { include_start: true, include_end: true });
    var y0 = evaluateCurveAt(Object.assign({}, curve, { pieces: [forced] }), d0, localEnv);
    var y1 = evaluateCurveAt(Object.assign({}, curve, { pieces: [forced] }), d1, localEnv);
    if (y0.ok) {
      out.push({ x: d0, y: y0.value, included: includeLo, side: "start", pieceIndex: i });
    }
    if (y1.ok) {
      out.push({ x: d1, y: y1.value, included: includeHi, side: "end", pieceIndex: i });
    }
  });
  return out;
}

module.exports = {
  evaluateCurveAt: evaluateCurveAt,
  curveDomain: curveDomain,
  intersection: intersection,
  piecewiseEndpoints: piecewiseEndpoints,
  bothDefined: bothDefined
};
