"use strict";

/**
 * Sprint 110 M3 — browser/export runtime for model.interactive.
 * Recomputes from the declarative spec via the shared evaluator; does not
 * destroy focused controls during updates; no role="application".
 */

function getApi() {
  if (typeof require === "function") {
    try {
      return require("./structured-interactive-models");
    } catch (_err) {}
  }
  var roots = [];
  if (typeof globalThis !== "undefined") roots.push(globalThis);
  if (typeof window !== "undefined") roots.push(window);
  for (var i = 0; i < roots.length; i += 1) {
    var root = roots[i];
    if (root && root.PRISM_LEARNER_RENDERER_VNEXT && root.PRISM_LEARNER_RENDERER_VNEXT.interactiveModels) {
      return root.PRISM_LEARNER_RENDERER_VNEXT.interactiveModels;
    }
    if (root && root.PRISM_INTERACTIVE_MODELS) return root.PRISM_INTERACTIVE_MODELS;
  }
  return null;
}

function storageGet(key) {
  try {
    if (typeof localStorage === "undefined") return null;
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (_err) {
    return null;
  }
}

function storageSet(key, value) {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch (_err) {}
}

function readSpec(root) {
  var node = root.querySelector('[data-interactive-model-spec="true"]');
  if (!node) return null;
  var raw = String(node.textContent || "").trim();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (_err) {
    // Defense: older artefacts may have HTML-entity-encoded JSON (&quot;).
    // Script text is not entity-decoded by the parser; reverse common entities.
    try {
      var decoded = raw
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
      return JSON.parse(decoded);
    } catch (_err2) {
      return null;
    }
  }
}

function collectOverrides(root) {
  var overrides = {};
  var nodes = root.querySelectorAll("[data-interactive-param]");
  for (var i = 0; i < nodes.length; i += 1) {
    var el = nodes[i];
    var id = el.getAttribute("data-interactive-param");
    var control = el.getAttribute("data-control");
    if (!id) continue;
    // Prefer number inputs as authoritative precise values when both exist.
    if (control === "range" && root.querySelector('[data-interactive-param="' + id + '"][data-control="number"]')) {
      continue;
    }
    var n = Number(el.value);
    if (isFinite(n)) overrides[id] = n;
  }
  return overrides;
}

function syncControlValues(root, env) {
  Object.keys(env || {}).forEach(function (id) {
    var value = env[id];
    var nodes = root.querySelectorAll('[data-interactive-param="' + id + '"]');
    for (var i = 0; i < nodes.length; i += 1) {
      var el = nodes[i];
      if (document.activeElement === el) continue;
      el.value = String(value);
      if (el.getAttribute("data-control") === "range") {
        el.setAttribute("aria-valuenow", String(value));
      }
    }
  });
}

function updateStatus(root, text) {
  var status = root.querySelector("[data-interactive-status]");
  if (!status) return;
  status.textContent = text || "";
}

function recompute(root, api, spec, options) {
  var opts = options || {};
  var overrides = opts.overrides || collectOverrides(root);
  var evaluated = api.evaluateInteractiveModel(spec, overrides);
  if (!evaluated || !evaluated.ok) {
    updateStatus(root, "Unable to evaluate model.");
    return;
  }
  var figureHost = root.querySelector("[data-interactive-figure]");
  if (figureHost) {
    figureHost.innerHTML = evaluated.figureHtml || "";
  }
  var readoutHost = root.querySelector("[data-interactive-readouts]");
  if (readoutHost) {
    // Rebuild readout values in place where possible.
    evaluated.readouts.forEach(function (r) {
      var row = readoutHost.querySelector('[data-readout-id="' + r.id + '"] [data-readout-value]');
      if (!row) return;
      if (r.status !== "ok" || r.value == null) {
        row.innerHTML = '<span class="util-interactive-readout-undefined">Unavailable</span>';
      } else {
        var formatted = String(r.value);
        try {
          var graphA11y = require("./graphical-accessibility");
          formatted = graphA11y.formatPresentationalNumber(r.value);
        } catch (_err) {}
        row.textContent = formatted + (r.unit ? " " + r.unit : "");
      }
    });
  }
  syncControlValues(root, evaluated.env);
  var statusText = "";
  if (!evaluated.validity.ok) {
    statusText = "Current parameter combination is invalid or undefined.";
  } else {
    var notes = (evaluated.snapshot && evaluated.snapshot.notes) || [];
    for (var i = 0; i < notes.length; i += 1) {
      var st = notes[i] && notes[i].status;
      if (st === "none" || st === "no_intersection_in_domain") {
        statusText = "No solution in the current domain.";
        break;
      }
      if (notes[i].detail) {
        statusText = String(notes[i].detail);
        break;
      }
    }
  }
  updateStatus(root, statusText);
  if (evaluated.persistence && evaluated.persistence.enabled) {
    var pageKey = root.getAttribute("data-model-persistence-page") || "";
    var key =
      "prism.interactive." +
      (pageKey ? pageKey + "." : "") +
      (evaluated.persistence.key || evaluated.id);
    storageSet(key, { parameters: evaluated.env, updatedAt: Date.now() });
  }
  return evaluated;
}

function mountInteractiveModel(root, options) {
  var api = getApi();
  if (!api || typeof api.evaluateInteractiveModel !== "function") {
    return { ok: false, reason: "interactive_api_unavailable" };
  }
  var spec = readSpec(root);
  if (!spec) return { ok: false, reason: "missing_spec" };
  spec.kind = "model.interactive";

  var persistenceEnabled = root.getAttribute("data-model-persistence") === "true";
  var persistenceKey = root.getAttribute("data-model-persistence-key") || spec.id || "interactive";
  if (persistenceEnabled) {
    var pageKey = (options && options.pageKey) || root.getAttribute("data-model-persistence-page") || "";
    var stored = storageGet("prism.interactive." + (pageKey ? pageKey + "." : "") + persistenceKey);
    if (stored && stored.parameters) {
      Object.keys(stored.parameters).forEach(function (id) {
        var nodes = root.querySelectorAll('[data-interactive-param="' + id + '"]');
        for (var i = 0; i < nodes.length; i += 1) {
          nodes[i].value = String(stored.parameters[id]);
        }
      });
    }
  }

  function onInput(ev) {
    var target = ev.target;
    if (!target || !target.getAttribute) return;
    var id = target.getAttribute("data-interactive-param");
    if (!id) return;
    // Mirror range ↔ number without stealing focus.
    var control = target.getAttribute("data-control");
    var value = Number(target.value);
    if (!isFinite(value)) return;
    var others = root.querySelectorAll('[data-interactive-param="' + id + '"]');
    for (var i = 0; i < others.length; i += 1) {
      if (others[i] === target) continue;
      others[i].value = String(value);
      if (others[i].getAttribute("data-control") === "range") {
        others[i].setAttribute("aria-valuenow", String(value));
      }
    }
    void control;
    recompute(root, api, spec, {});
  }

  function onReset(ev) {
    ev.preventDefault();
    var initials = {};
    var params = spec.parameters;
    if (Array.isArray(params)) {
      params.forEach(function (p) {
        if (!p || !p.id) return;
        initials[p.id] = p.initial != null ? p.initial : p.value;
      });
    } else if (params && typeof params === "object") {
      Object.keys(params).forEach(function (id) {
        var p = params[id] || {};
        initials[id] = p.initial != null ? p.initial : p.value;
      });
    }
    Object.keys(initials).forEach(function (id) {
      var nodes = root.querySelectorAll('[data-interactive-param="' + id + '"]');
      for (var i = 0; i < nodes.length; i += 1) {
        nodes[i].value = String(initials[id]);
        if (nodes[i].getAttribute("data-control") === "range") {
          nodes[i].setAttribute("aria-valuenow", String(initials[id]));
        }
      }
    });
    recompute(root, api, spec, { overrides: initials });
  }

  root.addEventListener("input", onInput);
  root.addEventListener("change", onInput);
  var resetBtn = root.querySelector("[data-interactive-reset]");
  if (resetBtn) resetBtn.addEventListener("click", onReset);

  // Seed status from current values.
  recompute(root, api, spec, {});

  return {
    ok: true,
    root: root,
    recompute: function () {
      return recompute(root, api, spec, {});
    },
    unmount: function () {
      root.removeEventListener("input", onInput);
      root.removeEventListener("change", onInput);
      if (resetBtn) resetBtn.removeEventListener("click", onReset);
    }
  };
}

function mountAllInteractiveModels(scope, options) {
  var root = scope || (typeof document !== "undefined" ? document : null);
  if (!root || !root.querySelectorAll) return [];
  var nodes = root.querySelectorAll('[data-model-kind="model.interactive"]');
  var mounts = [];
  for (var i = 0; i < nodes.length; i += 1) {
    mounts.push(mountInteractiveModel(nodes[i], options));
  }
  return mounts;
}

module.exports = {
  mountInteractiveModel: mountInteractiveModel,
  mountAllInteractiveModels: mountAllInteractiveModels,
  recomputeInteractiveModel: function (root) {
    var api = getApi();
    var spec = readSpec(root);
    if (!api || !spec) return null;
    spec.kind = "model.interactive";
    return recompute(root, api, spec, {});
  }
};
