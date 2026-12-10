"use strict";

/**
 * Client runtime for Assessment Pack checks and the end-of-pack summary.
 * Judgement is deterministic. There is no model call and no pathway routing.
 *
 * Sprint 95 M1: install/dispose are container-scoped. Standalone export still
 * auto-boots via getAssessmentRuntimeScript().
 */

function resolveRendererRoot(node) {
  if (!node || !node.closest) return null;
  return (
    node.closest('[data-renderer="vnext"]') ||
    node.closest("main.util-learner-renderer-vnext") ||
    null
  );
}

/**
 * @param {Element|Document} root
 * @returns {{ ok: boolean, dispose: Function }|undefined}
 */
function installAssessmentRuntime(root) {
  if (!root) return { ok: false, dispose: function () {} };
  if (root.__prismAssessmentRuntime) return root.__prismAssessmentRuntime;

  function q(scope, sel) {
    return scope.querySelector(sel);
  }
  function qa(scope, sel) {
    return Array.prototype.slice.call(scope.querySelectorAll(sel));
  }
  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function typesetMathInNode(node) {
    if (!node || typeof window === "undefined") return;
    var mj = window.MathJax;
    if (!mj || typeof mj.typesetPromise !== "function") return;
    var text = String(node.textContent || "");
    if (!/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/.test(text)) return;
    try {
      if (typeof mj.typesetClear === "function") mj.typesetClear([node]);
    } catch (_) {}
    try {
      Promise.resolve(mj.typesetPromise([node])).catch(function () {});
    } catch (_) {}
  }
  function setResult(item, html, isError) {
    var region = q(item, "[data-assessment-result]");
    if (!region) return;
    region.hidden = false;
    region.className = "util-assessment-result" + (isError ? " util-assessment-result--prompt" : "");
    region.innerHTML = html;
    typesetMathInNode(region);
  }
  function rationale(item, selected) {
    var shared = String(item.getAttribute("data-assessment-rationale") || "").trim();
    if (shared === "[object Object]") shared = "";
    var rawMap = String(item.getAttribute("data-assessment-feedback-map") || "");
    var map = {};
    if (rawMap) {
      try {
        map = JSON.parse(rawMap) || {};
      } catch (e) {
        map = {};
      }
    }
    var keys = [];
    if (Array.isArray(selected)) keys = selected;
    else if (selected) keys = [String(selected)];
    var parts = [];
    keys.forEach(function (key) {
      var value = map[key];
      if (typeof value === "string" && value.trim() && value.trim() !== "[object Object]") {
        parts.push(value.trim());
      }
    });
    if (!parts.length && keys.length === 1) {
      var correctKey = String(item.getAttribute("data-assessment-correct") || "");
      var fallback = keys[0] === correctKey ? map.correct : map.incorrect;
      if (typeof fallback === "string" && fallback.trim() && fallback.trim() !== "[object Object]") {
        parts.push(fallback.trim());
      }
    }
    var text = parts.length ? parts.join("\n\n") : shared;
    if (!text || text === "[object Object]") return "";
    return '<p class="util-assessment-rationale">' + escapeHtml(text) + "</p>";
  }
  function notify(item) {
    try {
      var target = resolveRendererRoot(item) || item;
      var event = null;
      if (typeof CustomEvent === "function") {
        event = new CustomEvent("prism:learner-workspace-change", {
          bubbles: true,
          detail: {
            kind: "assessment_selection",
            workspaceId: item.getAttribute("data-workspace-id") || ""
          }
        });
      } else if (typeof document !== "undefined" && document.createEvent) {
        event = document.createEvent("Event");
        event.initEvent("prism:learner-workspace-change", true, true);
      }
      if (event && target && target.dispatchEvent) target.dispatchEvent(event);
    } catch (e) {}
  }
  function syncExplanation(item) {
    if (!item || !item.closest) return;
    var unit = item.closest('[data-assessment-mode="determinate"]');
    if (!unit) return;
    var region = q(unit, "[data-assessment-explanation]");
    if (!region) return;
    var items = qa(unit, ".util-assessment-item--interactive");
    var ready =
      items.length > 0 &&
      items.every(function (node) {
        return String(node.getAttribute("data-assessment-checked") || "") === "true";
      });
    if (ready) {
      region.hidden = false;
      if (region.removeAttribute) region.removeAttribute("hidden");
      typesetMathInNode(region);
    } else {
      region.hidden = true;
      region.setAttribute("hidden", "");
    }
  }
  function invalidate(item) {
    if (!item || String(item.getAttribute("data-assessment-checked") || "") !== "true") {
      syncExplanation(item);
      return;
    }
    item.setAttribute("data-assessment-checked", "false");
    item.removeAttribute("data-assessment-last-result");
    var region = q(item, "[data-assessment-result]");
    if (region) {
      region.hidden = true;
      region.innerHTML = "";
    }
    var host = item.closest ? item.closest('[data-region="assessment"]') : null;
    if (host && host.getAttribute("data-feedback-timing") === "end_of_pack") {
      var finish = q(host, "[data-assessment-finish]");
      if (finish) finish.disabled = false;
    }
    syncExplanation(item);
    notify(item);
  }
  function mark(item, result) {
    item.setAttribute("data-assessment-checked", "true");
    item.setAttribute("data-assessment-last-result", result);
    notify(item);
  }
  function splitList(value) {
    return String(value || "")
      .split("|")
      .map(function (part) {
        return part.trim();
      })
      .filter(Boolean);
  }
  function sameSet(left, right) {
    if (left.length !== right.length) return false;
    var copy = right.slice();
    var i;
    for (i = 0; i < left.length; i += 1) {
      var at = copy.indexOf(left[i]);
      if (at < 0) return false;
      copy.splice(at, 1);
    }
    return true;
  }
  function parseMap(value) {
    var out = {};
    splitList(value).forEach(function (pair) {
      var cut = pair.indexOf(":");
      if (cut < 1) return;
      out[pair.slice(0, cut)] = pair.slice(cut + 1);
    });
    return out;
  }
  function checkSingle(item) {
    var selected = q(item, "input[type=radio]:checked");
    var value = selected ? String(selected.value || "") : "";
    if (!value) {
      setResult(item, "<p>Select an answer before checking.</p>", true);
      item.setAttribute("data-assessment-checked", "false");
      notify(item);
      return;
    }
    var ok = value === String(item.getAttribute("data-assessment-correct") || "");
    setResult(
      item,
      (ok ? "<p><strong>Correct.</strong></p>" : "<p><strong>Not quite.</strong></p>") +
        rationale(item, value),
      false
    );
    mark(item, ok ? "correct" : "incorrect");
  }
  function checkMultiple(item) {
    var selected = qa(item, "input[type=checkbox]:checked").map(function (input) {
      return String(input.value || "");
    });
    if (!selected.length) {
      setResult(item, "<p>Select at least one answer before checking.</p>", true);
      return;
    }
    var expected = splitList(item.getAttribute("data-assessment-correct-set"));
    var ok = sameSet(selected, expected);
    var message = "<p><strong>" + (ok ? "Correct." : "Not quite.") + "</strong></p>";
    if (!ok) {
      var missing = expected.filter(function (key) {
        return selected.indexOf(key) < 0;
      });
      var extra = selected.filter(function (key) {
        return expected.indexOf(key) < 0;
      });
      if (missing.length && !extra.length) message += "<p>The selection is incomplete.</p>";
      else if (extra.length && !missing.length) {
        message += "<p>The selection includes an option that does not belong.</p>";
      } else {
        message +=
          "<p>The selection is missing a correct option and includes an option that does not belong.</p>";
      }
    }
    setResult(item, message + rationale(item, selected), false);
    mark(item, ok ? "correct" : "incorrect");
  }
  function checkOrder(item) {
    var current = qa(item, "[data-assessment-element-id]").map(function (node) {
      return String(node.getAttribute("data-assessment-element-id") || "");
    });
    var expected = splitList(item.getAttribute("data-assessment-correct-order"));
    var ok = current.join("|") === expected.join("|");
    setResult(
      item,
      (ok
        ? "<p><strong>Correct.</strong></p>"
        : "<p><strong>Not quite.</strong> That order is not the one this question asks for.</p>") +
        rationale(item),
      false
    );
    mark(item, ok ? "correct" : "incorrect");
  }
  function checkMap(item, selector, emptyMessage) {
    var expected = parseMap(item.getAttribute("data-assessment-correct-map"));
    var nodes = qa(item, selector);
    if (!nodes.length) {
      setResult(item, "<p>" + emptyMessage + "</p>", true);
      return;
    }
    var missing = false;
    var wrong = false;
    nodes.forEach(function (node) {
      var subject = String(node.getAttribute("data-assessment-subject") || "");
      var value = String(node.value || "");
      if (!value) missing = true;
      else if (expected[subject] !== value) wrong = true;
    });
    if (missing) {
      setResult(item, "<p>" + emptyMessage + "</p>", true);
      return;
    }
    var ok = !wrong;
    setResult(
      item,
      (ok ? "<p><strong>Correct.</strong></p>" : "<p><strong>Not quite.</strong></p>") + rationale(item),
      false
    );
    mark(item, ok ? "correct" : "incorrect");
  }
  function checkItem(item) {
    var form = String(item.getAttribute("data-assessment-form") || "single_answer_mcq");
    if (form === "multiple_answer_mcq") checkMultiple(item);
    else if (form === "ordering") checkOrder(item);
    else if (form === "classification") {
      checkMap(item, "select[data-assessment-assignment]", "Choose a category for each item before checking.");
    } else if (form === "matching") {
      checkMap(item, "select[data-assessment-pair]", "Choose a match for each item before checking.");
    } else checkSingle(item);
    syncExplanation(item);
  }
  function refreshOrder(list) {
    if (!list) return;
    var rows = qa(list, "li");
    rows.forEach(function (li, index) {
      var pos = q(li, "[data-assessment-position]");
      if (pos) pos.textContent = String(index + 1);
      var up = q(li, "[data-assessment-move=up]");
      var down = q(li, "[data-assessment-move=down]");
      if (up) up.disabled = index === 0;
      if (down) down.disabled = index === rows.length - 1;
    });
  }
  function moveElement(button) {
    var li = button.closest ? button.closest("li") : null;
    if (!li || !li.parentNode) return;
    var direction = button.getAttribute("data-assessment-move");
    if (direction === "up" && li.previousElementSibling && !button.disabled) {
      li.parentNode.insertBefore(li, li.previousElementSibling);
    }
    if (direction === "down" && li.nextElementSibling && !button.disabled) {
      li.parentNode.insertBefore(li.nextElementSibling, li);
    }
    refreshOrder(li.parentNode);
    var item = button.closest ? button.closest(".util-assessment-item--interactive") : null;
    if (item && String(item.getAttribute("data-assessment-checked") || "") === "true") invalidate(item);
    else if (item) notify(item);
  }
  function evidenceWords(successful, checked) {
    if (checked <= 1) {
      return "Limited evidence: " + checked + " checked component" + (checked === 1 ? "" : "s") + ".";
    }
    if (successful === checked) {
      return "Consistently successful evidence across " + checked + " checked components.";
    }
    if (successful === 0) {
      return "These checked components did not yet provide successful evidence for this outcome.";
    }
    return "Mixed evidence across " + checked + " checked components.";
  }
  function evidenceBar(label, successful, checked) {
    var pct = checked ? Math.round((100 * successful) / checked) : 0;
    var words = evidenceWords(successful, checked);
    var count = successful + " of " + checked + " successful";
    return (
      '<div class="util-evidence-row"><p class="util-evidence-statement">' +
      escapeHtml(label) +
      '</p><div class="util-evidence-bar" role="img" aria-label="' +
      escapeHtml(count + " " + words) +
      '"><span style="width:' +
      pct +
      '%"></span></div><p class="util-evidence-count">' +
      escapeHtml(count) +
      '</p><p class="util-evidence-note">' +
      escapeHtml(words) +
      "</p></div>"
    );
  }
  function finishAssessment(section) {
    qa(section, ".util-assessment-item--interactive").forEach(function (item) {
      var form = String(item.getAttribute("data-assessment-form") || "single_answer_mcq");
      var ready = true;
      if (form === "multiple_answer_mcq") ready = qa(item, "input[type=checkbox]:checked").length > 0;
      else if (form === "ordering") ready = true;
      else if (form === "classification") {
        ready = qa(item, "select[data-assessment-assignment]").every(function (node) {
          return !!node.value;
        });
      } else if (form === "matching") {
        ready = qa(item, "select[data-assessment-pair]").every(function (node) {
          return !!node.value;
        });
      } else ready = !!q(item, "input[type=radio]:checked");
      if (ready) checkItem(item);
    });
    summarise(section);
    var button = q(section, "[data-assessment-finish]");
    if (button) button.disabled = true;
  }
  function summarise(section) {
    var region = q(section, "[data-assessment-summary]");
    if (!region) return;
    var index = {};
    try {
      index = JSON.parse(section.getAttribute("data-assessment-outcome-index") || "{}");
    } catch (e) {
      index = {};
    }
    var buckets = {};
    function bucket(id) {
      if (!buckets[id]) buckets[id] = { correct: 0, incorrect: 0, named: "" };
      return buckets[id];
    }
    var items = qa(section, ".util-assessment-item--interactive");
    items.forEach(function (item) {
      var result = String(item.getAttribute("data-assessment-last-result") || "");
      var ids = splitList(item.getAttribute("data-assessment-outcomes"));
      if (!result) return;
      ids.forEach(function (id) {
        var row = bucket(id);
        var label = String(index[id] || "").trim();
        if (label && label !== id) row.named = label;
        if (result === "correct") row.correct += 1;
        else row.incorrect += 1;
      });
    });
    var namedRows = [];
    Object.keys(buckets).forEach(function (id) {
      var row = buckets[id];
      var checked = row.correct + row.incorrect;
      if (!row.named || !checked) return;
      namedRows.push({ label: row.named, successful: row.correct, checked: checked });
    });
    var intent = String(section.getAttribute("data-assessment-intent") || "formative_check");
    var htmlOut = "";
    if (!namedRows.length) {
      htmlOut =
        "<p>Checked responses cannot be named from the learning-outcome statements, so this summary does not distinguish areas.</p>";
    } else {
      if (intent === "pretest_diagnostic") {
        htmlOut +=
          "<p><strong>Advisory recommendation.</strong> This does not change what you can study, and it does not certify what you know.</p>";
      }
      namedRows.forEach(function (row) {
        htmlOut += evidenceBar(row.label, row.successful, row.checked);
      });
    }
    region.hidden = false;
    region.innerHTML = htmlOut;
    typesetMathInNode(region);
  }

  function eventInScope(event) {
    var target = event && event.target;
    if (!target) return false;
    if (root === target) return true;
    if (root.nodeType === 9) return true;
    if (typeof document !== "undefined" && root === document) return true;
    if (typeof root.contains === "function") return root.contains(target);
    return true;
  }

  function onClick(event) {
    if (!eventInScope(event)) return;
    var move =
      event.target && event.target.closest ? event.target.closest("[data-assessment-move]") : null;
    if (move) {
      event.preventDefault();
      if (!move.disabled) moveElement(move);
      return;
    }
    var finish =
      event.target && event.target.closest ? event.target.closest("[data-assessment-finish]") : null;
    if (finish) {
      event.preventDefault();
      var finished = finish.closest('[data-region="assessment"]');
      if (finished) finishAssessment(finished);
      return;
    }
    var openReview =
      event.target && event.target.closest
        ? event.target.closest("[data-assessment-open-review]")
        : null;
    if (openReview) {
      event.preventDefault();
      var article = openReview.closest('[data-assessment-mode="constructed"]');
      var review = article ? q(article, "[data-assessment-review-region]") : null;
      if (review) {
        var alreadyOpen =
          openReview.getAttribute("aria-expanded") === "true" || review.hidden === false;
        if (!alreadyOpen) {
          var primaryResponse = null;
          var responseWorkspaces = qa(
            article,
            '[data-workspace-kind="text_entry"][data-assessment-judgement="none"]'
          );
          for (var wi = 0; wi < responseWorkspaces.length; wi++) {
            if (
              responseWorkspaces[wi].closest &&
              responseWorkspaces[wi].closest("[data-assessment-review-region]")
            ) {
              continue;
            }
            primaryResponse = q(responseWorkspaces[wi], "textarea.util-learner-workspace__input");
            if (primaryResponse) break;
          }
          var hasAttempt = !!(primaryResponse && String(primaryResponse.value || "").trim());
          if (!hasAttempt) {
            var confirmHost =
              typeof window !== "undefined"
                ? window
                : typeof globalThis !== "undefined"
                  ? globalThis
                  : null;
            var confirmed =
              confirmHost && typeof confirmHost.confirm === "function"
                ? confirmHost.confirm(
                    "You haven't written a response yet. The review guidance may reveal information you could otherwise work out independently. You can try the task first, or open the guidance now if you'd prefer to use it to help you learn.\n\nOpen the review guidance?"
                  )
                : false;
            if (!confirmed) return;
          }
        }
        review.hidden = false;
        if (review.removeAttribute) review.removeAttribute("hidden");
        openReview.setAttribute("aria-expanded", "true");
        var status = q(review, "[data-assessment-review-status]");
        if (status) {
          status.textContent =
            "Self-review guidance is available. Your written response is not marked.";
        }
        try {
          if (review.focus) review.focus();
        } catch (err) {}
      }
      return;
    }
    var reviewSummary =
      event.target && event.target.closest ? event.target.closest("[data-assessment-review]") : null;
    if (reviewSummary) {
      var section = reviewSummary.closest('[data-region="assessment"]');
      if (section) summarise(section);
      return;
    }
    var btn =
      event.target && event.target.closest ? event.target.closest("[data-assessment-check]") : null;
    if (!btn) return;
    var item = btn.closest(".util-assessment-item--interactive");
    if (!item) return;
    var host = item.closest('[data-region="assessment"]');
    if (host && host.getAttribute("data-feedback-timing") === "end_of_pack") return;
    event.preventDefault();
    checkItem(item);
  }

  function onChange(event) {
    if (!eventInScope(event)) return;
    var target = event.target;
    if (!target || !target.closest || !target.matches) return;
    var watched =
      target.matches('input[type="radio"][data-assessment-option]') ||
      target.matches('input[type="checkbox"][data-assessment-option]') ||
      target.matches("select[data-assessment-assignment]") ||
      target.matches("select[data-assessment-pair]");
    if (!watched) return;
    var changed = target.closest(".util-assessment-item--interactive");
    if (changed) invalidate(changed);
  }

  qa(root, "[data-assessment-order]").forEach(refreshOrder);
  function rehydrateChecked() {
    qa(root, '.util-assessment-item--interactive[data-assessment-checked="true"]').forEach(checkItem);
  }
  root.addEventListener("click", onClick);
  root.addEventListener("change", onChange);
  root.addEventListener("prism:learner-draft-restored", rehydrateChecked);
  rehydrateChecked();

  function dispose() {
    if (!root.__prismAssessmentRuntime) return;
    if (typeof root.removeEventListener === "function") {
      root.removeEventListener("click", onClick);
      root.removeEventListener("change", onChange);
      root.removeEventListener("prism:learner-draft-restored", rehydrateChecked);
    }
    delete root.__prismAssessmentRuntime;
  }

  var api = { ok: true, dispose: dispose };
  root.__prismAssessmentRuntime = api;
  return api;
}

function disposeAssessmentRuntime(root) {
  if (root && root.__prismAssessmentRuntime && typeof root.__prismAssessmentRuntime.dispose === "function") {
    root.__prismAssessmentRuntime.dispose();
  }
}

function getAssessmentRuntimeScript() {
  return (
    "(function(){" +
    installAssessmentRuntime.toString() +
    disposeAssessmentRuntime.toString() +
    resolveRendererRoot.toString() +
    "function boot(){" +
    "var roots=document.querySelectorAll('[data-renderer=\"vnext\"]');" +
    "if(roots&&roots.length){Array.prototype.forEach.call(roots,function(root){installAssessmentRuntime(root);});return;}" +
    "installAssessmentRuntime(document);" +
    "}" +
    "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);" +
    "else boot();" +
    "})();"
  );
}

module.exports = {
  installAssessmentRuntime: installAssessmentRuntime,
  disposeAssessmentRuntime: disposeAssessmentRuntime,
  resolveRendererRoot: resolveRendererRoot,
  getAssessmentRuntimeScript: getAssessmentRuntimeScript
};
