"use strict";

/**
 * Sprint 110 M2 — restricted, bounded expression AST.
 * No eval / new Function / executable payloads.
 * Scope includes arithmetic, trig, exponential, logs, piecewise (OD-02/OD-03).
 */

var MAX_SOURCE_CHARS = 400;
var MAX_NODES = 120;
var MAX_DEPTH = 24;
var MAX_EXPONENT_ABS = 12;

var ALLOWED_FUNCTIONS = {
  min: true,
  max: true,
  abs: true,
  sqrt: true,
  ln: true,
  log: true,
  sin: true,
  cos: true,
  tan: true,
  exp: true,
  piecewise: true
};

function text(value) {
  return String(value == null ? "" : value).trim();
}

function isPlainObject(value) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function tokenize(source) {
  var s = String(source == null ? "" : source);
  if (s.length > MAX_SOURCE_CHARS) {
    return { ok: false, error: "expression_too_long" };
  }
  var tokens = [];
  var i = 0;
  while (i < s.length) {
    var ch = s.charAt(i);
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if ("+-*/^(),".indexOf(ch) !== -1) {
      tokens.push({ type: ch === "," ? "comma" : "op", value: ch });
      i += 1;
      continue;
    }
    // Coordinate projection (E.x / E.y): dot followed by an identifier letter.
    // Must be recognised before numeric ".5" so authored member access does not
    // collapse into invalid_number.
    if (ch === "." && i + 1 < s.length && /[A-Za-z_]/.test(s.charAt(i + 1))) {
      tokens.push({ type: "op", value: "." });
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      var start = i;
      var sawDot = ch === ".";
      i += 1;
      while (i < s.length) {
        var c = s.charAt(i);
        if (c === "." && !sawDot) {
          sawDot = true;
          i += 1;
          continue;
        }
        if (/[0-9]/.test(c)) {
          i += 1;
          continue;
        }
        break;
      }
      var num = Number(s.slice(start, i));
      if (!isFinite(num)) return { ok: false, error: "invalid_number" };
      tokens.push({ type: "number", value: num });
      continue;
    }
    if (/[A-Za-z_]/.test(ch)) {
      var idStart = i;
      i += 1;
      while (i < s.length && /[A-Za-z0-9_]/.test(s.charAt(i))) i += 1;
      tokens.push({ type: "ident", value: s.slice(idStart, i) });
      continue;
    }
    if (ch === "<" || ch === ">" || ch === "=" || ch === "!") {
      var two = s.slice(i, i + 2);
      if (two === "<=" || two === ">=" || two === "==" || two === "!=") {
        tokens.push({ type: "cmp", value: two });
        i += 2;
        continue;
      }
      if (ch === "<" || ch === ">") {
        tokens.push({ type: "cmp", value: ch });
        i += 1;
        continue;
      }
    }
    return { ok: false, error: "unexpected_char:" + ch };
  }
  return { ok: true, tokens: tokens };
}

function Parser(tokens) {
  this.tokens = tokens;
  this.i = 0;
  this.nodeCount = 0;
}

Parser.prototype.peek = function () {
  return this.tokens[this.i] || null;
};

Parser.prototype.consume = function () {
  var t = this.tokens[this.i];
  this.i += 1;
  return t;
};

Parser.prototype.match = function (type, value) {
  var t = this.peek();
  if (!t || t.type !== type) return false;
  if (value != null && t.value !== value) return false;
  this.consume();
  return true;
};

Parser.prototype.node = function (node, depth) {
  this.nodeCount += 1;
  if (this.nodeCount > MAX_NODES) throw new Error("expression_too_complex");
  if (depth > MAX_DEPTH) throw new Error("expression_too_deep");
  return node;
};

Parser.prototype.parse = function () {
  var expr = this.parseComparison(0);
  if (this.peek()) throw new Error("trailing_tokens");
  return expr;
};

Parser.prototype.parseComparison = function (depth) {
  var left = this.parseAdd(depth + 1);
  var t = this.peek();
  if (t && t.type === "cmp") {
    this.consume();
    var right = this.parseAdd(depth + 1);
    return this.node({ type: "cmp", op: t.value, left: left, right: right }, depth);
  }
  return left;
};

Parser.prototype.parseAdd = function (depth) {
  var node = this.parseMul(depth + 1);
  while (this.peek() && this.peek().type === "op" && (this.peek().value === "+" || this.peek().value === "-")) {
    var op = this.consume().value;
    var right = this.parseMul(depth + 1);
    node = this.node({ type: "binary", op: op, left: node, right: right }, depth);
  }
  return node;
};

Parser.prototype.parseMul = function (depth) {
  var node = this.parsePow(depth + 1);
  while (this.peek() && this.peek().type === "op" && (this.peek().value === "*" || this.peek().value === "/")) {
    var op = this.consume().value;
    var right = this.parsePow(depth + 1);
    node = this.node({ type: "binary", op: op, left: node, right: right }, depth);
  }
  return node;
};

Parser.prototype.parsePow = function (depth) {
  var left = this.parseUnary(depth + 1);
  if (this.peek() && this.peek().type === "op" && this.peek().value === "^") {
    this.consume();
    var right = this.parsePow(depth + 1); // right-associative
    return this.node({ type: "binary", op: "^", left: left, right: right }, depth);
  }
  return left;
};

Parser.prototype.parseUnary = function (depth) {
  if (this.peek() && this.peek().type === "op" && this.peek().value === "-") {
    this.consume();
    return this.node({ type: "unary", op: "-", arg: this.parseUnary(depth + 1) }, depth);
  }
  if (this.peek() && this.peek().type === "op" && this.peek().value === "+") {
    this.consume();
    return this.parseUnary(depth + 1);
  }
  return this.parsePrimary(depth + 1);
};

Parser.prototype.parsePrimary = function (depth) {
  var t = this.peek();
  if (!t) throw new Error("unexpected_end");
  if (t.type === "number") {
    this.consume();
    return this.node({ type: "number", value: t.value }, depth);
  }
  if (t.type === "ident") {
    this.consume();
    if (this.match("op", "(")) {
      var name = t.value.toLowerCase();
      if (!ALLOWED_FUNCTIONS[name]) throw new Error("unknown_function:" + t.value);
      var args = [];
      if (!this.match("op", ")")) {
        args.push(this.parseComparison(depth + 1));
        while (this.match("comma")) {
          args.push(this.parseComparison(depth + 1));
        }
        if (!this.match("op", ")")) throw new Error("expected_rparen");
      }
      return this.node({ type: "call", name: name, args: args }, depth);
    }
    // Restricted member access: Ident.x / Ident.y → Ident_x / Ident_y bindings
    // from the evaluation snapshot (intersection/point coordinates).
    var identName = t.value;
    if (this.match("op", ".")) {
      var prop = this.peek();
      if (!prop || prop.type !== "ident") throw new Error("expected_member");
      this.consume();
      if (prop.value !== "x" && prop.value !== "y") {
        throw new Error("unsupported_member:" + prop.value);
      }
      identName = identName + "_" + prop.value;
    }
    return this.node({ type: "ident", name: identName }, depth);
  }
  if (this.match("op", "(")) {
    var inner = this.parseComparison(depth + 1);
    if (!this.match("op", ")")) throw new Error("expected_rparen");
    return inner;
  }
  throw new Error("unexpected_token:" + t.type);
};

function parseExpression(source) {
  var tok = tokenize(source);
  if (!tok.ok) return { ok: false, error: tok.error };
  try {
    var parser = new Parser(tok.tokens);
    var ast = parser.parse();
    return { ok: true, ast: ast, nodeCount: parser.nodeCount };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

function collectIdents(ast, out) {
  if (!ast) return;
  if (ast.type === "ident") out[ast.name] = true;
  if (ast.type === "unary") collectIdents(ast.arg, out);
  if (ast.type === "binary" || ast.type === "cmp") {
    collectIdents(ast.left, out);
    collectIdents(ast.right, out);
  }
  if (ast.type === "call") {
    (ast.args || []).forEach(function (a) {
      collectIdents(a, out);
    });
  }
}

function evaluateAst(ast, env) {
  if (!ast) return { ok: false, error: "empty_ast", value: null };
  if (ast.type === "number") return { ok: true, value: ast.value };
  if (ast.type === "ident") {
    if (!env || !Object.prototype.hasOwnProperty.call(env, ast.name)) {
      return { ok: false, error: "unknown_identifier:" + ast.name, value: null };
    }
    var v = env[ast.name];
    if (v == null || !isFinite(Number(v))) {
      return { ok: false, error: "undefined_identifier:" + ast.name, value: null, undefined: true };
    }
    return { ok: true, value: Number(v) };
  }
  if (ast.type === "unary") {
    var a = evaluateAst(ast.arg, env);
    if (!a.ok) return a;
    if (ast.op === "-") return { ok: true, value: -a.value };
    return a;
  }
  if (ast.type === "cmp") {
    var cl = evaluateAst(ast.left, env);
    var cr = evaluateAst(ast.right, env);
    if (!cl.ok || !cr.ok) return cl.ok ? cr : cl;
    var cmp = false;
    if (ast.op === "<") cmp = cl.value < cr.value;
    else if (ast.op === ">") cmp = cl.value > cr.value;
    else if (ast.op === "<=") cmp = cl.value <= cr.value;
    else if (ast.op === ">=") cmp = cl.value >= cr.value;
    else if (ast.op === "==") cmp = cl.value === cr.value;
    else if (ast.op === "!=") cmp = cl.value !== cr.value;
    return { ok: true, value: cmp ? 1 : 0 };
  }
  if (ast.type === "binary") {
    var left = evaluateAst(ast.left, env);
    if (!left.ok) return left;
    var right = evaluateAst(ast.right, env);
    if (!right.ok) return right;
    var lv = left.value;
    var rv = right.value;
    var out;
    if (ast.op === "+") out = lv + rv;
    else if (ast.op === "-") out = lv - rv;
    else if (ast.op === "*") out = lv * rv;
    else if (ast.op === "/") {
      if (rv === 0) return { ok: false, error: "division_by_zero", value: null, undefined: true };
      out = lv / rv;
    } else if (ast.op === "^") {
      if (Math.abs(rv) > MAX_EXPONENT_ABS && Math.abs(lv) > 1) {
        return { ok: false, error: "exponent_budget", value: null };
      }
      out = Math.pow(lv, rv);
    } else return { ok: false, error: "unknown_op", value: null };
    if (!isFinite(out)) return { ok: false, error: "non_finite", value: null, undefined: true };
    return { ok: true, value: out };
  }
  if (ast.type === "call") {
    return evaluateCall(ast.name, ast.args || [], env);
  }
  return { ok: false, error: "unknown_node", value: null };
}

function evaluateCall(name, args, env) {
  if (name === "piecewise") {
    // piecewise(cond1, val1, cond2, val2, ..., default?)
    if (args.length < 2) return { ok: false, error: "piecewise_arity", value: null };
    var i;
    for (i = 0; i + 1 < args.length; i += 2) {
      var cond = evaluateAst(args[i], env);
      if (!cond.ok) return cond;
      if (cond.value) {
        return evaluateAst(args[i + 1], env);
      }
    }
    if (args.length % 2 === 1) {
      return evaluateAst(args[args.length - 1], env);
    }
    return { ok: false, error: "piecewise_no_match", value: null, undefined: true };
  }
  var values = [];
  for (var a = 0; a < args.length; a += 1) {
    var ev = evaluateAst(args[a], env);
    if (!ev.ok) return ev;
    values.push(ev.value);
  }
  var result;
  if (name === "min") {
    if (!values.length) return { ok: false, error: "min_arity", value: null };
    result = Math.min.apply(null, values);
  } else if (name === "max") {
    if (!values.length) return { ok: false, error: "max_arity", value: null };
    result = Math.max.apply(null, values);
  } else if (name === "abs") {
    if (values.length !== 1) return { ok: false, error: "abs_arity", value: null };
    result = Math.abs(values[0]);
  } else if (name === "sqrt") {
    if (values.length !== 1) return { ok: false, error: "sqrt_arity", value: null };
    if (values[0] < 0) return { ok: false, error: "sqrt_negative", value: null, undefined: true };
    result = Math.sqrt(values[0]);
  } else if (name === "ln" || name === "log") {
    if (values.length !== 1) return { ok: false, error: "log_arity", value: null };
    if (!(values[0] > 0)) return { ok: false, error: "log_domain", value: null, undefined: true };
    result = Math.log(values[0]);
  } else if (name === "exp") {
    if (values.length !== 1) return { ok: false, error: "exp_arity", value: null };
    result = Math.exp(values[0]);
  } else if (name === "sin") {
    if (values.length !== 1) return { ok: false, error: "sin_arity", value: null };
    result = Math.sin(values[0]);
  } else if (name === "cos") {
    if (values.length !== 1) return { ok: false, error: "cos_arity", value: null };
    result = Math.cos(values[0]);
  } else if (name === "tan") {
    if (values.length !== 1) return { ok: false, error: "tan_arity", value: null };
    result = Math.tan(values[0]);
  } else {
    return { ok: false, error: "unknown_function:" + name, value: null };
  }
  if (!isFinite(result)) return { ok: false, error: "non_finite", value: null, undefined: true };
  return { ok: true, value: result };
}

function evaluateExpression(source, env) {
  var parsed = parseExpression(source);
  if (!parsed.ok) return { ok: false, error: parsed.error, value: null };
  return evaluateAst(parsed.ast, env || {});
}

function sampleCurveExpression(expression, variable, domain, options) {
  var opts = options || {};
  var samples = opts.samples != null ? Math.max(8, Math.min(400, Number(opts.samples))) : 120;
  var envBase = Object.assign({}, opts.env || {});
  var lo = Number(domain[0]);
  var hi = Number(domain[1]);
  var yMin = opts.yMin != null && isFinite(Number(opts.yMin)) ? Number(opts.yMin) : null;
  var yMax = opts.yMax != null && isFinite(Number(opts.yMax)) ? Number(opts.yMax) : null;
  var jumpFactor = opts.jumpFactor != null ? Number(opts.jumpFactor) : 25;
  if (!(hi > lo)) return { ok: false, error: "invalid_domain", points: [], gaps: [] };
  var parsed = parseExpression(expression);
  if (!parsed.ok) return { ok: false, error: parsed.error, points: [], gaps: [] };
  var points = [];
  var gaps = [];
  var prevDefined = false;
  var prev = null;
  var i;

  function evalAt(x) {
    var env = Object.assign({}, envBase);
    env[variable] = x;
    return evaluateAst(parsed.ast, env);
  }

  for (i = 0; i <= samples; i += 1) {
    var x = lo + ((hi - lo) * i) / samples;
    var ev = evalAt(x);
    if (!ev.ok || ev.undefined || !isFinite(ev.value)) {
      if (prevDefined) gaps.push(points.length);
      prevDefined = false;
      prev = null;
      continue;
    }
    // Clip to authored y window when provided — treat out-of-window as a break.
    if (yMin != null && yMax != null && (ev.value < yMin || ev.value > yMax)) {
      if (prevDefined) gaps.push(points.length);
      prevDefined = false;
      prev = null;
      continue;
    }
    if (prev && prevDefined) {
      var dx = x - prev.x;
      var dy = Math.abs(ev.value - prev.y);
      var spanY =
        yMin != null && yMax != null ? Math.max(1e-9, yMax - yMin) : Math.max(1, Math.abs(prev.y) + Math.abs(ev.value));
      // Probe midpoint when the jump is extreme relative to the plotting span.
      if (dx > 0 && dy > spanY * (jumpFactor / 100)) {
        var midX = 0.5 * (prev.x + x);
        var mid = evalAt(midX);
        if (!mid.ok || mid.undefined || !isFinite(mid.value)) {
          gaps.push(points.length);
          prevDefined = false;
          prev = null;
          // Fall through to add current point as a new segment start.
        } else if (yMin != null && yMax != null && (mid.value < yMin || mid.value > yMax)) {
          gaps.push(points.length);
          prevDefined = false;
          prev = null;
        } else if (Math.abs(mid.value - prev.y) + Math.abs(ev.value - mid.value) > dy * 1.5) {
          // Non-monotonic spike across a pole-like feature — break the polyline.
          gaps.push(points.length);
          prevDefined = false;
          prev = null;
        }
      }
    }
    points.push({ x: x, y: ev.value });
    prevDefined = true;
    prev = { x: x, y: ev.value };
  }
  return { ok: true, points: points, gaps: gaps, ast: parsed.ast };
}

module.exports = {
  MAX_SOURCE_CHARS: MAX_SOURCE_CHARS,
  MAX_NODES: MAX_NODES,
  MAX_DEPTH: MAX_DEPTH,
  ALLOWED_FUNCTIONS: ALLOWED_FUNCTIONS,
  parseExpression: parseExpression,
  evaluateAst: evaluateAst,
  evaluateExpression: evaluateExpression,
  sampleCurveExpression: sampleCurveExpression,
  collectIdents: collectIdents
};
