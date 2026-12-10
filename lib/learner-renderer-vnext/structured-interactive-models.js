"use strict";

/**
 * Sprint 110 M3 — model.interactive: declarative, parameter-driven extension
 * of empirical (A) and analytical (B) catalogue figures.
 * Single authoritative evaluation snapshot drives figure, readouts, and equivalents.
 * No arbitrary JS execution; no parallel charting engine.
 */

var html = require("./render-html-utils");
var expr = require("./expression-ast");
var analytical = require("./structured-analytical-diagrams");

function loadEmpirical() {
  try {
    return require("./structured-empirical-figures");
  } catch (_err) {
    return null;
  }
}

var INTERACTIVE_KINDS = {
  "model.interactive": true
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
  return text(spec && (spec.kind || spec.figure_kind));
}

function isInteractiveModelSpec(spec) {
  return isPlainObject(spec) && !!INTERACTIVE_KINDS[kindToken(spec)];
}

function normalizeParameter(id, raw) {
  var p = isPlainObject(raw) ? raw : { value: raw };
  var value = finiteNumber(p.value != null ? p.value : p.initial);
  var min = finiteNumber(p.min != null ? p.min : p.minimum);
  var max = finiteNumber(p.max != null ? p.max : p.maximum);
  var step = finiteNumber(p.step != null ? p.step : p.increment);
  if (value == null) return null;
  if (min == null) min = value;
  if (max == null) max = value;
  if (!(max >= min)) {
    var t = min;
    min = max;
    max = t;
  }
  if (step == null || !(step > 0)) step = max > min ? (max - min) / 100 : 1;
  var control = text(p.control) || text(p.type) || "range";
  if (control !== "range" && control !== "number" && control !== "select") control = "range";
  var options = [];
  if (control === "select" && Array.isArray(p.options)) {
    p.options.forEach(function (opt) {
      if (isPlainObject(opt)) {
        var ov = finiteNumber(opt.value);
        if (ov != null) options.push({ value: ov, label: text(opt.label) || String(ov) });
      } else {
        var n = finiteNumber(opt);
        if (n != null) options.push({ value: n, label: String(n) });
      }
    });
  }
  return {
    id: id,
    label: text(p.label) || id,
    unit: text(p.unit),
    value: value,
    initial: value,
    min: min,
    max: max,
    step: step,
    control: control,
    options: options,
    precision: finiteNumber(p.precision)
  };
}

function normalizeParameters(raw) {
  var out = [];
  var byId = Object.create(null);
  if (Array.isArray(raw)) {
    raw.forEach(function (item) {
      if (!isPlainObject(item)) return;
      var id = text(item.id);
      if (!id) return;
      var p = normalizeParameter(id, item);
      if (!p) return;
      if (finiteNumber(item.initial) != null) p.initial = Number(item.initial);
      out.push(p);
      byId[id] = p;
    });
    return { list: out, byId: byId };
  }
  if (!isPlainObject(raw)) return { list: out, byId: byId };
  Object.keys(raw).forEach(function (id) {
    var p = normalizeParameter(id, raw[id]);
    if (!p) return;
    if (isPlainObject(raw[id]) && finiteNumber(raw[id].initial) != null) {
      p.initial = Number(raw[id].initial);
    }
    out.push(p);
    byId[id] = p;
  });
  return { list: out, byId: byId };
}

function parametersToObject(paramList) {
  var obj = {};
  (paramList || []).forEach(function (p) {
    obj[p.id] = {
      label: p.label,
      unit: p.unit,
      value: p.value,
      initial: p.initial != null ? p.initial : p.value,
      min: p.min,
      max: p.max,
      step: p.step,
      control: p.control,
      options: p.options || [],
      precision: p.precision
    };
  });
  return obj;
}

function parameterEnv(paramList, overrides) {
  var env = {};
  (paramList || []).forEach(function (p) {
    env[p.id] = overrides && overrides[p.id] != null ? Number(overrides[p.id]) : p.value;
  });
  return env;
}

function substituteFigureParameters(figureSpec, env) {
  // Deep clone via JSON; expressions already reference parameter ids as identifiers.
  var clone = JSON.parse(JSON.stringify(figureSpec || {}));
  if (!isPlainObject(clone.parameters)) clone.parameters = {};
  Object.keys(env || {}).forEach(function (k) {
    clone.parameters[k] = env[k];
  });
  return clone;
}

function evaluateValidity(validityExpr, env) {
  if (!text(validityExpr)) return { ok: true };
  var ev = expr.evaluateExpression(validityExpr, env);
  if (!ev.ok) return { ok: false, error: ev.error || "validity_undefined" };
  return { ok: !!ev.value, error: ev.value ? null : "invalid_combination" };
}

function normalizeReadouts(raw, snapshot) {
  var list = [];
  if (!Array.isArray(raw)) return list;
  raw.forEach(function (r, idx) {
    if (!isPlainObject(r)) return;
    var id = text(r.id) || "readout-" + String(idx + 1);
    var from = text(r.from) || text(r.bind) || id;
    var label = text(r.label) || from;
    var unit = text(r.unit);
    var value = null;
    var status = "ok";
    if (snapshot && snapshot.derived && Object.prototype.hasOwnProperty.call(snapshot.derived, from)) {
      value = snapshot.derived[from];
    } else if (snapshot && snapshot.env && Object.prototype.hasOwnProperty.call(snapshot.env, from)) {
      value = snapshot.env[from];
    } else if (text(r.expression)) {
      var ev = expr.evaluateExpression(r.expression, Object.assign({}, (snapshot && snapshot.env) || {}, (snapshot && snapshot.derived) || {}));
      if (ev.ok) value = ev.value;
      else status = ev.error || "undefined";
    } else {
      status = "unbound";
    }
    var meta = snapshot && snapshot.derivedMeta && snapshot.derivedMeta[from];
    if (meta && meta.unit && !unit) unit = meta.unit;
    if (meta && meta.label && !text(r.label)) label = meta.label;
    list.push({
      id: id,
      label: label,
      unit: unit,
      from: from,
      value: value,
      status: status,
      disclose: r.disclose !== false
    });
  });
  return list;
}

function renderReadoutsHtml(readouts, mode) {
  if (!readouts || !readouts.length) return "";
  var taskHide = mode === "task";
  return (
    '<div class="util-interactive-readouts" data-interactive-readouts="true">' +
    "<dl>" +
    readouts
      .map(function (r) {
        if (taskHide && r.disclose === false) return "";
        var val =
          r.status !== "ok" || r.value == null
            ? '<span class="util-interactive-readout-undefined">Unavailable</span>'
            : html.escapeHtml(
                require("./graphical-accessibility").formatPresentationalNumber(r.value) +
                  (r.unit ? " " + r.unit : "")
              );
        return (
          '<div class="util-interactive-readout" data-readout-id="' +
          html.escapeAttribute(r.id) +
          '"><dt>' +
          html.escapeHtml(r.label) +
          (r.unit ? ' <span class="util-interactive-unit">(' + html.escapeHtml(r.unit) + ")</span>" : "") +
          "</dt><dd data-readout-value=\"true\">" +
          val +
          "</dd></div>"
        );
      })
      .join("") +
    "</dl></div>"
  );
}

function renderControlsHtml(params, modelId) {
  if (!params || !params.length) return "";
  var parts = [
    '<div class="util-interactive-controls" data-interactive-controls="true">',
    '<p class="util-interactive-controls-heading">Parameters</p>'
  ];
  params.forEach(function (p) {
    var controlId = modelId + "-param-" + p.id;
    var numberId = controlId + "-number";
    var label =
      '<label class="util-interactive-param-label" for="' +
      html.escapeAttribute(p.control === "range" ? numberId : controlId) +
      '">' +
      html.escapeHtml(p.label) +
      (p.unit ? ' <span class="util-interactive-unit">(' + html.escapeHtml(p.unit) + ")</span>" : "") +
      "</label>";
    parts.push('<div class="util-interactive-param" data-parameter-id="' + html.escapeAttribute(p.id) + '">');
    parts.push(label);
    if (p.control === "select" && p.options.length) {
      parts.push(
        '<select id="' +
          html.escapeAttribute(controlId) +
          '" name="' +
          html.escapeAttribute(p.id) +
          '" data-interactive-param="' +
          html.escapeAttribute(p.id) +
          '" data-control="select">'
      );
      p.options.forEach(function (opt) {
        parts.push(
          '<option value="' +
            html.escapeAttribute(String(opt.value)) +
            '"' +
            (opt.value === p.value ? " selected" : "") +
            ">" +
            html.escapeHtml(opt.label) +
            "</option>"
        );
      });
      parts.push("</select>");
    } else {
      if (p.control === "range" || p.control === "number") {
        if (p.control === "range") {
          parts.push(
            '<input type="range" id="' +
              html.escapeAttribute(controlId) +
              '" name="' +
              html.escapeAttribute(p.id) +
              '-range" data-interactive-param="' +
              html.escapeAttribute(p.id) +
              '" data-control="range" min="' +
              html.escapeAttribute(String(p.min)) +
              '" max="' +
              html.escapeAttribute(String(p.max)) +
              '" step="' +
              html.escapeAttribute(String(p.step)) +
              '" value="' +
              html.escapeAttribute(String(p.value)) +
              '" aria-valuemin="' +
              html.escapeAttribute(String(p.min)) +
              '" aria-valuemax="' +
              html.escapeAttribute(String(p.max)) +
              '" aria-valuenow="' +
              html.escapeAttribute(String(p.value)) +
              '" aria-label="' +
              html.escapeAttribute(p.label + (p.unit ? " (" + p.unit + ")" : "")) +
              '">'
          );
        }
        parts.push(
          '<input type="number" id="' +
            html.escapeAttribute(numberId) +
            '" name="' +
            html.escapeAttribute(p.id) +
            '" data-interactive-param="' +
            html.escapeAttribute(p.id) +
            '" data-control="number" min="' +
            html.escapeAttribute(String(p.min)) +
            '" max="' +
            html.escapeAttribute(String(p.max)) +
            '" step="' +
            html.escapeAttribute(String(p.step)) +
            '" value="' +
            html.escapeAttribute(String(p.value)) +
            '" aria-label="' +
            html.escapeAttribute(p.label + " precise value" + (p.unit ? " (" + p.unit + ")" : "")) +
            '">'
        );
      }
    }
    parts.push("</div>");
  });
  parts.push(
    '<div class="util-interactive-actions">' +
      '<button type="button" class="util-interactive-reset" data-interactive-reset="true">Reset</button>' +
      "</div>"
  );
  parts.push(
    '<p class="util-interactive-status" data-interactive-status="true" aria-live="polite"></p>'
  );
  parts.push("</div>");
  return parts.join("");
}

function evaluateInteractiveModel(spec, overrides) {
  if (!isInteractiveModelSpec(spec)) {
    return { ok: false, error: "not_interactive_model" };
  }
  var params = normalizeParameters(spec.parameters);
  var env = parameterEnv(params.list, overrides);
  var validity = evaluateValidity(spec.validity, env);
  var figureSpec = substituteFigureParameters(spec.figure, env);
  if (isPlainObject(spec.derived)) {
    figureSpec.derived = Object.assign({}, figureSpec.derived || {}, spec.derived);
  }
  var figureModel = null;
  var figureHtml = "";
  var snapshot = { env: env, derived: {}, notes: [] };

  if (figureSpec && text(figureSpec.kind) === "diagram.axes") {
    figureModel = analytical.normalizeDiagramSpec(figureSpec, text(spec.id) || "interactive");
    if (figureModel) {
      figureHtml = analytical.renderDiagramFigure(figureModel);
      snapshot = figureModel.evaluationSnapshot || snapshot;
      snapshot.env = env;
    }
  } else if (figureSpec) {
    var empirical = loadEmpirical();
    if (empirical) {
      var figureForEmpirical = figureSpec;
      if (isPlainObject(spec.empirical_transform) && text(spec.empirical_transform.scale_y)) {
        var scaleEv = expr.evaluateExpression(spec.empirical_transform.scale_y, env);
        var scale = scaleEv.ok ? scaleEv.value : 1;
        var scaled = JSON.parse(JSON.stringify(figureSpec));
        if (Array.isArray(scaled.series)) {
          scaled.series.forEach(function (s) {
            (s.observations || []).forEach(function (obs) {
              if (obs && obs.y != null) obs.y = Number(obs.y) * scale;
            });
            if (Array.isArray(s.values)) {
              s.values = s.values.map(function (v) {
                return Number(v) * scale;
              });
            }
          });
        }
        figureForEmpirical = scaled;
      }
      // Normalize empirical kinds without re-entering interactive dispatch.
      if (typeof empirical.normalizeFigureSpec === "function" && text(figureForEmpirical.kind) !== "model.interactive") {
        figureModel = empirical.normalizeFigureSpec(figureForEmpirical, text(spec.id) || "interactive");
      }
      if (figureModel && typeof empirical.renderEmpiricalFigure === "function") {
        figureHtml = empirical.renderEmpiricalFigure(figureModel);
      }
      snapshot.derived = snapshot.derived || {};
      Object.keys(env).forEach(function (k) {
        snapshot.derived[k] = env[k];
      });
    }
  }

  if (!validity.ok) {
    snapshot.notes = (snapshot.notes || []).concat([
      { id: "validity", status: validity.error || "invalid_combination" }
    ]);
  }

  var mode = text(spec.mode) === "task" ? "task" : "exploratory";
  var readouts = normalizeReadouts(spec.readouts, {
    env: env,
    derived: Object.assign({}, env, (figureModel && figureModel.snapshot && figureModel.snapshot.derived) || snapshot.derived || {}),
    derivedMeta: (figureModel && figureModel.snapshot && figureModel.snapshot.derivedMeta) || {}
  });

  return {
    ok: true,
    id: text(spec.id) || "interactive",
    title: text(spec.title) || "Interactive model",
    mode: mode,
    parameters: params.list,
    env: env,
    validity: validity,
    figureModel: figureModel,
    figureHtml: figureHtml,
    readouts: readouts,
    snapshot: snapshot,
    persistence: isPlainObject(spec.persistence)
      ? {
          enabled: !!spec.persistence.enabled,
          key: text(spec.persistence.key) || text(spec.id) || "interactive"
        }
      : { enabled: false, key: text(spec.id) || "interactive" },
    accessibleDescription: text(spec.accessible_description),
    sourceSpec: spec
  };
}

function normalizeInteractiveModel(spec, id) {
  if (!isInteractiveModelSpec(spec)) return null;
  var withId = Object.assign({}, spec, { id: text(spec.id) || id || "interactive" });
  var evaluated = evaluateInteractiveModel(withId, null);
  if (!evaluated.ok) return null;
  return evaluated;
}

function renderInteractiveModel(model) {
  if (!model) return "";
  var safeId = String(model.id || "interactive").replace(/[^A-Za-z0-9_-]/g, "-");
  var src = model.sourceSpec || {};
  var payload = {
    id: model.id,
    mode: model.mode,
    parameters: parametersToObject(model.parameters),
    persistence: model.persistence,
    validity: src.validity,
    derived: src.derived,
    figure: src.figure,
    readouts: src.readouts,
    empirical_transform: src.empirical_transform,
    kind: "model.interactive",
    title: model.title
  };
  var statusText = "";
  if (!model.validity.ok) {
    statusText = "Current parameter combination is invalid or undefined.";
  } else if (model.snapshot && model.snapshot.notes && model.snapshot.notes.length) {
    var n0 = model.snapshot.notes[0];
    if (n0 && (n0.status === "none" || n0.status === "no_intersection_in_domain")) {
      statusText = "No solution in the current domain.";
    } else if (n0 && n0.detail) {
      statusText = String(n0.detail);
    }
  }
  var css =
    "<style>" +
    ".util-interactive-model{border:1px solid #d9e1e8;border-radius:8px;padding:1rem;margin:1rem 0;background:#fff}" +
    ".util-interactive-controls{display:grid;gap:0.75rem;margin:0.75rem 0}" +
    ".util-interactive-param{display:grid;gap:0.35rem}" +
    ".util-interactive-param input[type=range]{width:100%;max-width:28rem}" +
    ".util-interactive-param input[type=number],.util-interactive-param select{max-width:10rem}" +
    ".util-interactive-param-label{font-weight:600}" +
    ".util-interactive-actions{margin-top:0.25rem}" +
    ".util-interactive-reset{font:inherit;padding:0.4rem 0.75rem;cursor:pointer}" +
    ".util-interactive-status{min-height:1.25rem;color:#9a3412;font-size:0.95rem}" +
    ".util-interactive-readouts dl{display:grid;gap:0.35rem;margin:0.75rem 0}" +
    ".util-interactive-readout{display:grid;grid-template-columns:minmax(8rem,1fr) auto;gap:0.5rem}" +
    ".util-interactive-readout dt{font-weight:600}" +
    ".util-interactive-unit{font-weight:400;color:#475569}" +
    ".util-interactive-model :focus{outline:2px solid #1f4e79;outline-offset:2px}" +
    "</style>";
  return (
    css +
    '<section class="util-interactive-model" data-model-kind="model.interactive" data-model-id="' +
    html.escapeAttribute(safeId) +
    '" data-model-mode="' +
    html.escapeAttribute(model.mode) +
    '"' +
    (model.persistence.enabled
      ? ' data-model-persistence="true" data-model-persistence-key="' +
        html.escapeAttribute(model.persistence.key) +
        '"'
      : ' data-model-persistence="false"') +
    ">" +
    "<h3 class=\"util-interactive-model-title\">" +
    html.escapeHtml(model.title) +
    "</h3>" +
    (model.accessibleDescription
      ? '<p class="util-interactive-model-desc">' + html.escapeHtml(model.accessibleDescription) + "</p>"
      : "") +
    renderControlsHtml(model.parameters, safeId) +
    '<div class="util-interactive-figure" data-interactive-figure="true">' +
    (model.figureHtml || "") +
    "</div>" +
    renderReadoutsHtml(model.readouts, model.mode) +
    '<script type="application/json" data-interactive-model-spec="true">' +
    html.serializeJsonForScript(payload) +
    "</script>" +
    '<p class="util-interactive-status util-interactive-status-seed" hidden>' +
    html.escapeHtml(statusText) +
    "</p>" +
    "</section>"
  );
}

function validateInteractiveModelSpec(spec, path, errors) {
  if (!isPlainObject(spec)) {
    errors.push(path + " must be an object");
    return;
  }
  if (kindToken(spec) !== "model.interactive") {
    errors.push(path + ".kind unsupported interactive kind");
    return;
  }
  if (!isPlainObject(spec.parameters) || !Object.keys(spec.parameters).length) {
    errors.push(path + " [INTERACTIVE-01] parameters required");
  }
  if (!isPlainObject(spec.figure)) {
    errors.push(path + " [INTERACTIVE-01] figure (empirical or diagram.axes) required");
  } else {
    var fk = text(spec.figure.kind);
    if (fk === "diagram.axes") {
      analytical.validateAnalyticalFigureSpec(spec.figure, path + ".figure", errors);
    } else {
      var empiricalValidate = loadEmpirical();
      if (empiricalValidate && (empiricalValidate.EMPIRICAL_KINDS[fk] || fk === "chart.scatter")) {
        empiricalValidate.validateEmpiricalFigureSpec(spec.figure, path + ".figure", errors);
      } else {
        errors.push(path + ".figure.kind unsupported for model.interactive");
      }
    }
  }
  if (/script|new\s+Function|function\s*\(/i.test(JSON.stringify(spec))) {
    errors.push(path + " [INTERACTIVE-02] executable payload forbidden");
  }
}

function collectInteractiveSpecs(source, body) {
  var specs = [];
  function push(c) {
    if (isInteractiveModelSpec(c)) specs.push(c);
  }
  if (source && isPlainObject(source.model)) push(source.model);
  if (Array.isArray(source && source.models)) source.models.forEach(push);
  if (isPlainObject(body)) {
    if (isPlainObject(body.model)) push(body.model);
    if (Array.isArray(body.models)) body.models.forEach(push);
    if (isInteractiveModelSpec(body)) push(body);
    if (isPlainObject(body.figure) && kindToken(body.figure) === "model.interactive") push(body.figure);
  }
  return specs;
}

module.exports = {
  INTERACTIVE_KINDS: INTERACTIVE_KINDS,
  isInteractiveModelSpec: isInteractiveModelSpec,
  collectInteractiveSpecs: collectInteractiveSpecs,
  normalizeInteractiveModel: normalizeInteractiveModel,
  evaluateInteractiveModel: evaluateInteractiveModel,
  renderInteractiveModel: renderInteractiveModel,
  validateInteractiveModelSpec: validateInteractiveModelSpec,
  normalizeParameters: normalizeParameters,
  parameterEnv: parameterEnv
};
