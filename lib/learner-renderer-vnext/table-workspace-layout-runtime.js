"use strict";

/**
 * Progressive table_entry workspace sizing.
 *
 * Default: stay within the reading measure with natural wrapping.
 * Shared table CSS uses table-layout:fixed so measurements reflect wrapped
 * heading widths rather than unwrapped preferred intrinsic widths.
 * Expand beyond that only when post-wrap layout leaves response cells
 * unusable or the scroll host still overflows — then only as far as needed
 * up to the viewport/navigation cap. Horizontal scroll remains the final fallback.
 *
 * Breakout is not decided from workspace type, column count, or unwrapped
 * intrinsic text width alone.
 */

var LAYOUT_ATTR = "data-table-workspace-layout";
var LAYOUT_EXPANDED = "expanded";
var WIDTH_VAR = "--table-workspace-breakout-width";
var WORKSPACE_SELECTOR =
  '.util-learner-table-workspace[data-workspace-kind="table_entry"]';

/** Target usable width for an editable response cell after wrapping (not a CSS min-width). */
var USABLE_EDITABLE_CH = 8;
var FIT_TOLERANCE_PX = 2;
var WIDTH_SEARCH_TOLERANCE_PX = 4;

function qa(scope, sel) {
  return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
}

function rootFontSizePx(doc) {
  try {
    var root = doc.documentElement || doc.body;
    var size = doc.defaultView.getComputedStyle(root).fontSize;
    var px = parseFloat(size);
    return px > 0 ? px : 16;
  } catch (_err) {
    return 16;
  }
}

function readCssPxLength(doc, cssText, fallbackPx) {
  if (!doc || !doc.body) return fallbackPx;
  var probe = doc.createElement("div");
  probe.setAttribute("data-table-workspace-measure", "true");
  probe.style.cssText =
    "position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;width:" +
    cssText +
    ";max-width:none;height:0;margin:0;padding:0;border:0;";
  doc.body.appendChild(probe);
  var width = probe.getBoundingClientRect().width;
  if (probe.parentNode) probe.parentNode.removeChild(probe);
  return width > 0 ? width : fallbackPx;
}

function measureReadingWidthPx(workspace, win, doc) {
  var fromVar = readCssPxLength(doc, "var(--learner-reading-width,70ch)", 0);
  if (fromVar > 0) return fromVar;
  var parent = workspace.parentElement;
  if (parent) {
    var parentWidth = parent.getBoundingClientRect().width;
    if (parentWidth > 0) return parentWidth;
  }
  return Math.min(win.innerWidth || 0, rootFontSizePx(doc) * 70);
}

function measureViewportCapPx(workspace, win, doc) {
  var gutter = readCssPxLength(doc, "var(--learner-page-gutter,1rem)", rootFontSizePx(doc));
  var nav = readCssPxLength(
    doc,
    "var(--learner-navigation-width,1200px)",
    1200
  );
  var viewport = Math.max(0, (win.innerWidth || 0) - 2 * gutter);
  var cap = Math.min(nav > 0 ? nav : viewport, viewport > 0 ? viewport : nav);

  // Learning Journey shell: prefer the available main content box when present.
  var main = workspace.closest
    ? workspace.closest(".lj-shell__main")
    : null;
  if (main) {
    var mainWidth = main.clientWidth || main.getBoundingClientRect().width;
    if (mainWidth > 0) cap = Math.min(cap, mainWidth);
  }
  return cap;
}

function clearExpansion(workspace) {
  workspace.removeAttribute(LAYOUT_ATTR);
  workspace.style.removeProperty(WIDTH_VAR);
  workspace.style.removeProperty("width");
  workspace.style.removeProperty("max-width");
}

function applyExpansion(workspace, widthPx) {
  var width = Math.ceil(widthPx);
  workspace.style.setProperty(WIDTH_VAR, width + "px");
  workspace.setAttribute(LAYOUT_ATTR, LAYOUT_EXPANDED);
}

/**
 * Pure fit decision from post-wrap metrics (testable without layout engine).
 * @param {{
 *   editableWidths: number[],
 *   scrollOverflow: boolean,
 *   readingWidth: number,
 *   maxWidth: number,
 *   usableEditablePx: number
 * }} metrics
 * @returns {{ expand: boolean, reason: string }}
 */
function evaluateTableWorkspaceFit(metrics) {
  var m = metrics || {};
  var usable = Number(m.usableEditablePx) || 0;
  var widths = Array.isArray(m.editableWidths) ? m.editableWidths : [];
  var i;
  for (i = 0; i < widths.length; i += 1) {
    if (Number(widths[i]) + FIT_TOLERANCE_PX < usable) {
      return { expand: true, reason: "editable-cell-too-narrow" };
    }
  }
  if (m.scrollOverflow) {
    return { expand: true, reason: "scroll-overflow-after-wrap" };
  }
  return { expand: false, reason: "fits-reading-measure" };
}

function collectPostWrapMetrics(workspace, readingWidth, maxWidth, usableEditablePx) {
  var cells = qa(workspace, ".util-learner-table-workspace__cell--editable");
  var editableWidths = cells.map(function (cell) {
    return cell.getBoundingClientRect().width;
  });
  var scrollHost =
    workspace.querySelector(".util-learner-table-workspace__table") ||
    workspace.querySelector(".util-table-scroll");
  var scrollOverflow = false;
  if (scrollHost) {
    scrollOverflow = scrollHost.scrollWidth > scrollHost.clientWidth + FIT_TOLERANCE_PX;
  }
  return {
    editableWidths: editableWidths,
    scrollOverflow: scrollOverflow,
    readingWidth: readingWidth,
    maxWidth: maxWidth,
    usableEditablePx: usableEditablePx
  };
}

/**
 * Choose the narrowest width in [reading, max] that satisfies post-wrap fit.
 * Returns readingWidth when no expansion is required.
 */
function chooseTableWorkspaceWidth(measureAtWidth, readingWidth, maxWidth, usableEditablePx) {
  var reading = Math.max(0, Number(readingWidth) || 0);
  var max = Math.max(reading, Number(maxWidth) || reading);
  var baseline = measureAtWidth(reading);
  var baselineFit = evaluateTableWorkspaceFit(
    Object.assign({}, baseline, {
      readingWidth: reading,
      maxWidth: max,
      usableEditablePx: usableEditablePx
    })
  );
  if (!baselineFit.expand) {
    return { width: reading, expanded: false, reason: baselineFit.reason };
  }
  if (max <= reading + WIDTH_SEARCH_TOLERANCE_PX) {
    return { width: reading, expanded: false, reason: "viewport-at-reading-measure" };
  }

  var lo = reading;
  var hi = max;
  var best = max;
  var bestReason = "expanded-to-cap";
  var guard = 0;
  while (hi - lo > WIDTH_SEARCH_TOLERANCE_PX && guard < 24) {
    guard += 1;
    var mid = (lo + hi) / 2;
    var metrics = measureAtWidth(mid);
    var fit = evaluateTableWorkspaceFit(
      Object.assign({}, metrics, {
        readingWidth: reading,
        maxWidth: max,
        usableEditablePx: usableEditablePx
      })
    );
    if (fit.expand) {
      lo = mid;
    } else {
      best = mid;
      bestReason = fit.reason === "fits-reading-measure" ? "expanded-minimally" : fit.reason;
      hi = mid;
    }
  }

  var capMetrics = measureAtWidth(best);
  var capFit = evaluateTableWorkspaceFit(
    Object.assign({}, capMetrics, {
      readingWidth: reading,
      maxWidth: max,
      usableEditablePx: usableEditablePx
    })
  );
  if (capFit.expand && best >= max - WIDTH_SEARCH_TOLERANCE_PX) {
    return { width: max, expanded: true, reason: "expanded-to-cap-scroll-fallback" };
  }
  return { width: best, expanded: best > reading + WIDTH_SEARCH_TOLERANCE_PX, reason: bestReason };
}

function fitTableWorkspace(workspace, win, doc) {
  if (!workspace || !win || !doc) return { ok: false, reason: "missing-context" };

  clearExpansion(workspace);
  // Force layout at the default reading-bound width before measuring.
  void workspace.offsetWidth;

  var readingWidth = measureReadingWidthPx(workspace, win, doc);
  var maxWidth = measureViewportCapPx(workspace, win, doc);
  if (maxWidth < readingWidth) maxWidth = readingWidth;
  var usableEditablePx = USABLE_EDITABLE_CH * rootFontSizePx(doc);

  function measureAtWidth(widthPx) {
    if (widthPx <= readingWidth + WIDTH_SEARCH_TOLERANCE_PX) {
      clearExpansion(workspace);
    } else {
      applyExpansion(workspace, widthPx);
    }
    void workspace.offsetWidth;
    return collectPostWrapMetrics(workspace, readingWidth, maxWidth, usableEditablePx);
  }

  var choice = chooseTableWorkspaceWidth(
    measureAtWidth,
    readingWidth,
    maxWidth,
    usableEditablePx
  );

  if (!choice.expanded) {
    clearExpansion(workspace);
  } else {
    applyExpansion(workspace, choice.width);
  }
  void workspace.offsetWidth;

  return {
    ok: true,
    expanded: !!choice.expanded,
    width: choice.width,
    readingWidth: readingWidth,
    maxWidth: maxWidth,
    reason: choice.reason
  };
}

function fitAllTableWorkspaces(root, win, doc) {
  var workspaces = qa(root, WORKSPACE_SELECTOR);
  return workspaces.map(function (workspace) {
    return fitTableWorkspace(workspace, win, doc);
  });
}

/**
 * @param {Element|Document} root
 * @returns {{ ok: boolean, dispose: Function, refit: Function }}
 */
function installTableWorkspaceLayoutRuntime(root) {
  if (!root) return { ok: false, dispose: function () {}, refit: function () {} };
  if (root.__prismTableWorkspaceLayoutRuntime) {
    return root.__prismTableWorkspaceLayoutRuntime;
  }

  var doc = root.ownerDocument || (typeof document !== "undefined" ? document : null);
  var win = doc && doc.defaultView ? doc.defaultView : typeof window !== "undefined" ? window : null;
  if (!doc || !win) {
    return { ok: false, dispose: function () {}, refit: function () {} };
  }

  var frame = 0;
  var disposed = false;

  function refit() {
    if (disposed) return [];
    return fitAllTableWorkspaces(root, win, doc);
  }

  function scheduleRefit() {
    if (disposed) return;
    if (frame) win.cancelAnimationFrame(frame);
    frame = win.requestAnimationFrame(function () {
      frame = 0;
      refit();
    });
  }

  var resizeObserver = null;
  if (typeof win.ResizeObserver === "function") {
    resizeObserver = new win.ResizeObserver(function () {
      scheduleRefit();
    });
    var observed = root.nodeType === 9 ? root.documentElement || root.body : root;
    if (observed) resizeObserver.observe(observed);
    qa(root, WORKSPACE_SELECTOR).forEach(function (workspace) {
      resizeObserver.observe(workspace);
    });
  }

  function onResize() {
    scheduleRefit();
  }
  win.addEventListener("resize", onResize);

  // Initial fit after current layout settles.
  scheduleRefit();

  var api = {
    ok: true,
    refit: refit,
    dispose: function () {
      if (disposed) return;
      disposed = true;
      if (frame) win.cancelAnimationFrame(frame);
      frame = 0;
      win.removeEventListener("resize", onResize);
      if (resizeObserver) resizeObserver.disconnect();
      qa(root, WORKSPACE_SELECTOR).forEach(clearExpansion);
      delete root.__prismTableWorkspaceLayoutRuntime;
    }
  };
  root.__prismTableWorkspaceLayoutRuntime = api;
  return api;
}

function disposeTableWorkspaceLayoutRuntime(root) {
  if (root && root.__prismTableWorkspaceLayoutRuntime) {
    root.__prismTableWorkspaceLayoutRuntime.dispose();
  }
}

module.exports = {
  USABLE_EDITABLE_CH: USABLE_EDITABLE_CH,
  LAYOUT_ATTR: LAYOUT_ATTR,
  LAYOUT_EXPANDED: LAYOUT_EXPANDED,
  WIDTH_VAR: WIDTH_VAR,
  evaluateTableWorkspaceFit: evaluateTableWorkspaceFit,
  chooseTableWorkspaceWidth: chooseTableWorkspaceWidth,
  fitTableWorkspace: fitTableWorkspace,
  fitAllTableWorkspaces: fitAllTableWorkspaces,
  installTableWorkspaceLayoutRuntime: installTableWorkspaceLayoutRuntime,
  disposeTableWorkspaceLayoutRuntime: disposeTableWorkspaceLayoutRuntime
};
