/**
 * Sprint 95 M2 — Unified Learning Journey single-document shell.
 *
 * Additive publishing path. Does not replace multi-document ZIP assembly.
 * Reuses M1 mountLearnerResource / unmountLearnerResource.
 */
(function (root, factory) {
  "use strict";
  var api = factory(root);
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (typeof root !== "undefined") {
    root.PRISM_LEARNING_JOURNEY_UNIFIED_SHELL = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  var OVERVIEW_NAV_ID = "overview";
  var OVERVIEW_NAV_TITLE = "Overview";
  var JOURNAL_NAV_ID = "journal";
  var JOURNAL_NAV_SECTION_LABEL = "Learning Journal";
  var JOURNAL_DEFAULT_TITLE = "Your Learning Journal";

  function asText(value) {
    return value == null ? "" : String(value).trim();
  }

  function resolveIndicativeDurationLib() {
    if (root && root.PrismIndicativeDuration) return root.PrismIndicativeDuration;
    if (typeof require === "function") {
      try {
        return require("./indicative-duration.js");
      } catch (_err) {}
    }
    return null;
  }

  function parsePositiveMinutes(value) {
    if (value == null || value === "") return null;
    var n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  /**
   * Sprint 104 final policy: compute aggregate journey indicative duration
   * strictly from the exact total allocated minutes (never by summing
   * individual component indicative ranges).
   */
  function resolveJourneyTotalAllocatedMinutes(page, opts) {
    var o = opts && typeof opts === "object" ? opts : {};
    var direct =
      parsePositiveMinutes(o.allocatedMinutes) ||
      parsePositiveMinutes(o.totalAllocatedMinutes) ||
      parsePositiveMinutes(page && page.learning_journey && page.learning_journey.allocated_minutes) ||
      parsePositiveMinutes(page && page.allocated_minutes);
    if (direct != null) return direct;
    var commissions = page && Array.isArray(page.commissions) ? page.commissions : [];
    if (!commissions.length) return null;
    var sum = 0;
    for (var i = 0; i < commissions.length; i += 1) {
      var m = parsePositiveMinutes(commissions[i] && commissions[i].allocated_minutes);
      if (m == null) return null;
      sum += m;
    }
    return sum > 0 ? sum : null;
  }

  function resolveCommissionAllocatedMinutes(page, commissionId, htmlStr) {
    var cid = asText(commissionId);
    var commissions = page && Array.isArray(page.commissions) ? page.commissions : [];
    for (var i = 0; i < commissions.length; i += 1) {
      var c = commissions[i];
      if (!c) continue;
      if (asText(c.commission_id || c.id) === cid) {
        var m = parsePositiveMinutes(c.allocated_minutes);
        if (m != null) return m;
      }
    }
    var src = String(htmlStr || "");
    var match = src.match(/\bdata-duration-minutes=["'](\d+(?:\.\d+)?)["']/i);
    if (match) {
      var fromAttr = parsePositiveMinutes(match[1]);
      if (fromAttr != null) return fromAttr;
    }
    return null;
  }

  function stripStandaloneTimingNote(htmlStr) {
    return String(htmlStr || "").replace(
      /<p\b[^>]*\bdata-timing-guidance-note=["']true["'][^>]*>[\s\S]*?<\/p>/gi,
      ""
    );
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolveMathDelimiterProtectionApi() {
    if (typeof globalThis !== "undefined" && globalThis.PRISM_MATH_DELIMITER_PROTECTION) {
      return globalThis.PRISM_MATH_DELIMITER_PROTECTION;
    }
    if (typeof window !== "undefined" && window.PRISM_MATH_DELIMITER_PROTECTION) {
      return window.PRISM_MATH_DELIMITER_PROTECTION;
    }
    if (typeof require === "function") {
      try {
        return require("./math-delimiter-markdown-protection.js");
      } catch (_err) {
        return null;
      }
    }
    return null;
  }

  function renderOverviewInlineMarkdown(text) {
    var raw = String(text == null ? "" : text);
    if (!raw) return "";
    var mathApi = resolveMathDelimiterProtectionApi();
    var protectedMath =
      mathApi && typeof mathApi.protectSupportedMathDelimiters === "function"
        ? mathApi.protectSupportedMathDelimiters(raw, { includeInline: true, includeBlock: true })
        : null;
    var source = protectedMath ? protectedMath.text : raw;
    var escaped = escapeHtml(source);
    escaped = escaped.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    escaped = escaped.replace(/__([^_\n]+)__/g, "<strong>$1</strong>");
    escaped = escaped.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    escaped = escaped.replace(/(^|[^_])_([^_\n]+)_/g, "$1<em>$2</em>");
    escaped = escaped.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    if (protectedMath && mathApi && typeof mathApi.restoreProtectedMathDelimiters === "function") {
      return mathApi.restoreProtectedMathDelimiters(
        escaped,
        protectedMath.tokens,
        { kind: "both" },
        escapeHtml
      );
    }
    return escaped;
  }

  /**
   * Render journey-intro Markdown for the Overview destination.
   * Prefer learner-renderer markdown utilities when available (Node);
   * otherwise use a self-contained headings/lists/paragraphs renderer.
   */
  function renderOverviewMarkdown(text) {
    var raw = asText(text);
    if (!raw) return "";
    if (typeof require === "function") {
      try {
        var htmlUtils = require("./learner-renderer-vnext/render-html-utils.js");
        if (htmlUtils && typeof htmlUtils.renderMarkdownBlock === "function") {
          return String(htmlUtils.renderMarkdownBlock(raw) || "");
        }
      } catch (_err) {}
    }
    var bulletLineRe = /^[-*•]\s+(.+)$/;
    var lines = raw.replace(/\r\n?/g, "\n").split("\n");
    var index = 0;
    var parts = [];
    while (index < lines.length) {
      var trimmed = String(lines[index] || "").trim();
      if (!trimmed) {
        index += 1;
        continue;
      }
      var headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
      if (headingMatch) {
        var depth = Math.min(Math.max(headingMatch[1].length, 1), 6);
        var headingTag = depth <= 2 ? "h3" : "h" + String(Math.min(depth + 1, 6));
        parts.push(
          "<" +
            headingTag +
            ' class="lj-shell-overview__heading">' +
            renderOverviewInlineMarkdown(headingMatch[2]) +
            "</" +
            headingTag +
            ">"
        );
        index += 1;
        continue;
      }
      var bulletMatch = trimmed.match(bulletLineRe);
      if (bulletMatch) {
        var bulletBodies = [];
        while (index < lines.length) {
          var bulletLine = String(lines[index] || "").trim().match(bulletLineRe);
          if (!bulletLine) break;
          bulletBodies.push(String(bulletLine[1] || "").trim());
          index += 1;
        }
        parts.push(
          "<ul>" +
            bulletBodies
              .map(function (bodyText) {
                return "<li>" + renderOverviewInlineMarkdown(bodyText) + "</li>";
              })
              .join("") +
            "</ul>"
        );
        continue;
      }
      var orderedMatch = trimmed.match(/^\d+[\)\.]\s+(.+)$/);
      if (orderedMatch) {
        var orderedBodies = [];
        while (index < lines.length) {
          var orderedLine = String(lines[index] || "")
            .trim()
            .match(/^\d+[\)\.]\s+(.+)$/);
          if (!orderedLine) break;
          orderedBodies.push(String(orderedLine[1] || "").trim());
          index += 1;
        }
        parts.push(
          "<ol>" +
            orderedBodies
              .map(function (bodyText) {
                return "<li>" + renderOverviewInlineMarkdown(bodyText) + "</li>";
              })
              .join("") +
            "</ol>"
        );
        continue;
      }
      var paragraphLines = [trimmed];
      index += 1;
      while (index < lines.length) {
        var next = String(lines[index] || "").trim();
        if (!next) break;
        if (/^(#{1,6})\s+/.test(next)) break;
        if (bulletLineRe.test(next) || /^\d+[\)\.]\s+/.test(next)) break;
        paragraphLines.push(next);
        index += 1;
      }
      parts.push("<p>" + renderOverviewInlineMarkdown(paragraphLines.join(" ")) + "</p>");
    }
    return parts.join("");
  }

  /**
   * A component introduction sometimes opens with a heading that only repeats
   * the week, day, session, lesson, or duration already shown by the shell.
   * Drop that leading heading at display time. Keep the stored text unchanged,
   * and keep a heading that still states an educational point.
   */
  function headingIsCalendarOrDurationOnly(text) {
    var value = asText(text)
      .toLowerCase()
      .replace(/[’']/g, "");
    if (!value) return false;
    var stripped = value
      .replace(
        /(?:suggested\s+study\s+time\s*:?\s*)?\d+(?:\.\d+)?(?:\s*(?:–|-|to)\s*\d+(?:\.\d+)?)?\s*(?:minutes?|mins?|hours?|hrs?)/g,
        " "
      )
      .replace(
        /\b(?:weeks?|days?|sessions?|lessons?)\s+(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\b/g,
        " "
      )
      .replace(/\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/g, " ")
      .replace(/[·•|:,\-–—/]+/g, " ")
      .replace(/\b(?:the|a|an|and|of|for)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return !stripped;
  }

  function omitLeadingCalendarOrDurationHeading(markdown) {
    var raw = String(markdown == null ? "" : markdown);
    var normalized = raw.replace(/\r\n?/g, "\n");
    var match = /^\s*(#{1,6}[ \t]+)([^\n]+)\n?/.exec(normalized);
    if (!match || !headingIsCalendarOrDurationOnly(match[2])) return raw;
    return normalized.slice(match[0].length).replace(/^\n+/, "");
  }

  function renderComponentIntroduction(text) {
    var source = omitLeadingCalendarOrDurationHeading(text);
    return source ? renderOverviewMarkdown(source) : "";
  }

  var PENDING_EXPERIENCE_NOTE = "This learning experience has not been created yet.";
  var PENDING_EXPERIENCE_STATUS = "Not created yet";
  var NOT_READY_EXPERIENCE_NOTE = "This learning experience is not ready yet.";
  var NOT_READY_EXPERIENCE_STATUS = "Not ready yet";

  function pendingExperienceCopy(readiness) {
    if (asText(readiness) === "not_ready") {
      return { note: NOT_READY_EXPERIENCE_NOTE, status: NOT_READY_EXPERIENCE_STATUS };
    }
    return { note: PENDING_EXPERIENCE_NOTE, status: PENDING_EXPERIENCE_STATUS };
  }

  function buildPendingExperienceHtml(title, introduction, durationLabel, minutes, readiness) {
    var introHtml = introduction ? renderComponentIntroduction(introduction) : "";
    var copy = pendingExperienceCopy(readiness);
    var shownMinutes = parsePositiveMinutes(minutes);
    var durationHtml = "";
    if (durationLabel && shownMinutes != null) {
      durationHtml =
        '<p class="lj-shell-pending__duration" data-duration-minutes="' +
        escapeAttr(String(shownMinutes)) +
        '" data-indicative-duration="' +
        escapeAttr(durationLabel) +
        '">' +
        escapeHtml(durationLabel) +
        "</p>";
    }
    return (
      '<article class="lj-shell-pending" data-lj-experience-pending="true"' +
      (asText(readiness) === "not_ready" ? ' data-lj-experience-readiness="not_ready"' : "") +
      ">" +
      '<h2 class="lj-shell-pending__title" data-lj-resource-title="true" tabindex="-1">' +
      escapeHtml(asText(title) || "Learning experience") +
      "</h2>" +
      durationHtml +
      (introHtml ? '<div class="lj-shell-pending__introduction">' + introHtml + "</div>" : "") +
      '<p class="lj-shell-pending__note">' +
      escapeHtml(copy.note) +
      "</p></article>"
    );
  }

  /**
   * Open preview includes a constituent only when production status is complete
   * and exactly one constituent workflow is known. Ambiguous and in-progress
   * commissions stay out of the package path.
   */
  function learningJourneyPreviewIncludesConstituent(statusRow) {
    var row = statusRow && typeof statusRow === "object" ? statusRow : {};
    if (asText(row.status).toLowerCase() !== "complete") return false;
    return !!asText(row.constituentWorkflowId || row.openWorkflowId);
  }

  function learnerRecordStorageScope(options) {
    var scope = asText(options && options.learnerRecordScope);
    if (scope === "preview" || scope === "review") return scope;
    return "";
  }

  function previewLearnerRecordPrefix(options) {
    var opts = options && typeof options === "object" ? options : {};
    var scope = learnerRecordStorageScope(opts);
    if (!scope) return "";
    return scope + "::" + (asText(opts.learnerRecordScopeId) || "journey") + "::";
  }

  function scopeLearnerRecordKey(key, prefix) {
    var raw = asText(key);
    if (!raw || !prefix) return raw;
    if (raw.indexOf(prefix) === 0) return raw;
    return prefix + raw;
  }

  function rewritePersistencePageKey(html, pageKey) {
    var source = String(html || "");
    if (!pageKey || !/\bdata-persistence-page-key\s*=/i.test(source)) return source;
    return source.replace(
      /\bdata-persistence-page-key\s*=\s*(["'])[\s\S]*?\1/i,
      'data-persistence-page-key="' + escapeAttr(pageKey) + '"'
    );
  }

  function scopeArtefactContractPageKeys(contract, prefix) {
    if (!prefix || !contract || typeof contract !== "object") return contract;
    ["produces", "references"].forEach(function (field) {
      if (!Array.isArray(contract[field])) return;
      contract[field] = contract[field].map(function (row) {
        if (!row || typeof row !== "object" || !asText(row.pageKey)) return row;
        var next = Object.assign({}, row);
        next.pageKey = scopeLearnerRecordKey(row.pageKey, prefix);
        return next;
      });
    });
    return contract;
  }

  function readGroupedPhaseRealisation(page) {
    var lj = page && page.learning_journey;
    var record = lj && lj.phase_realisation;
    if (!record || record.presentation !== "grouped") return null;
    if (!Array.isArray(record.runs) || !record.runs.length) return null;
    var phaseById = Object.create(null);
    var phases = Array.isArray(record.phases) ? record.phases : [];
    var phaseIndex;
    for (phaseIndex = 0; phaseIndex < phases.length; phaseIndex += 1) {
      var phase = phases[phaseIndex];
      var phaseId = asText(phase && phase.phase_id);
      if (!phaseId || phaseById[phaseId]) continue;
      phaseById[phaseId] = phase;
    }
    var runByCommission = Object.create(null);
    var runIndex;
    for (runIndex = 0; runIndex < record.runs.length; runIndex += 1) {
      var run = record.runs[runIndex];
      if (!run || typeof run !== "object") continue;
      var commissionIds = Array.isArray(run.commission_ids) ? run.commission_ids : [];
      var commissionIndex;
      for (commissionIndex = 0; commissionIndex < commissionIds.length; commissionIndex += 1) {
        var commissionId = asText(commissionIds[commissionIndex]);
        if (!commissionId || runByCommission[commissionId]) continue;
        runByCommission[commissionId] = run;
      }
    }
    return { phaseById: phaseById, runByCommission: runByCommission };
  }

  function phaseTitlesForRun(run, phaseById) {
    var ids = Array.isArray(run && run.phase_ids) ? run.phase_ids : [];
    var titles = [];
    var index;
    for (index = 0; index < ids.length; index += 1) {
      var phase = phaseById[asText(ids[index])];
      var title = asText(phase && phase.title);
      if (title) titles.push(title);
    }
    return titles;
  }

  function joinPhaseTitles(titles) {
    if (!titles.length) return "Phase";
    if (titles.length === 1) return titles[0];
    if (titles.length === 2) return titles[0] + " and " + titles[1];
    var last = titles[titles.length - 1];
    var head = [];
    var index;
    for (index = 0; index < titles.length - 1; index += 1) head.push(titles[index]);
    return head.join(", ") + ", and " + last;
  }

  function phaseRunHeadingHtml(run, phaseById, titleClass) {
    var heading = joinPhaseTitles(phaseTitlesForRun(run, phaseById));
    var continued =
      run && run.resumed === true
        ? '<span class="lj-shell__sr-only"> continued</span>'
        : "";
    return (
      '<span class="' +
      titleClass +
      '">' +
      escapeHtml(heading) +
      continued +
      "</span>"
    );
  }

  function phaseIdsAttr(run) {
    var ids = Array.isArray(run && run.phase_ids) ? run.phase_ids : [];
    var parts = [];
    var index;
    for (index = 0; index < ids.length; index += 1) {
      var id = asText(ids[index]);
      if (id) parts.push(id);
    }
    return parts.join(" ");
  }

  function formatRunStudyTime(minutes) {
    var total = parsePositiveMinutes(minutes);
    if (total == null) return "";
    var indLib = resolveIndicativeDurationLib();
    if (!indLib || typeof indLib.formatIndicativeDuration !== "function") return "";
    return asText(indLib.formatIndicativeDuration(total));
  }

  function buildOverviewComponentListHtml(rows, phaseView) {
    var list = Array.isArray(rows) ? rows : [];
    if (!list.length) return "";
    var i;
    function renderComponentItem(row, headingTag) {
      var title = asText(row && row.title) || "Component";
      var navId = asText(row && row.commissionId);
      var introduction = asText(row && row.introduction);
      var introductionHtml = introduction ? renderComponentIntroduction(introduction) : "";
      var pendingCopy = pendingExperienceCopy(row && row.readiness);
      var durationLabel = asText(row && row.indicativeDurationLabel);
      var minutes = parsePositiveMinutes(row && row.allocatedMinutes);
      var durationHtml = "";
      if (durationLabel && minutes != null) {
        durationHtml =
          '<p class="lj-shell-overview__component-duration" data-duration-minutes="' +
          escapeAttr(String(minutes)) +
          '" data-indicative-duration="' +
          escapeAttr(durationLabel) +
          '">' +
          escapeHtml(durationLabel) +
          "</p>";
      }
      var introductionBlock = introductionHtml
        ? '<div class="lj-shell-overview__introduction-body">' + introductionHtml + "</div>"
        : "";
      var pending = !!(row && row.unavailable);
      var pendingHtml = pending
        ? '<p class="lj-shell-overview__pending">' +
          escapeHtml(pendingCopy.status) +
          "</p>"
        : "";
      return (
        '<li class="lj-shell-overview__component"' +
        (pending ? ' data-lj-experience-pending="true"' : "") +
        (pending && asText(row && row.readiness) === "not_ready"
          ? ' data-lj-experience-readiness="not_ready"'
          : "") +
        ">" +
        "<" +
        headingTag +
        ' class="lj-shell-overview__component-title">' +
        '<button type="button" class="lj-shell-overview__component-link" data-lj-nav-id="' +
        escapeAttr(navId) +
        '">' +
        escapeHtml(title) +
        "</button></" +
        headingTag +
        ">" +
        pendingHtml +
        durationHtml +
        introductionBlock +
        "</li>"
      );
    }

    var overviewRunCount = 0;
    function renderPhaseGroup(run, itemHtml) {
      var studyLabel = formatRunStudyTime(run && run.commissioned_minutes);
      var studyMinutes = parsePositiveMinutes(run && run.commissioned_minutes);
      var studyHtml = "";
      if (studyLabel && studyMinutes != null) {
        studyHtml =
          '<p class="lj-shell-overview__phase-duration" data-lj-run-study-time="true" data-duration-minutes="' +
          escapeAttr(String(studyMinutes)) +
          '">Suggested study time: ' +
          escapeHtml(studyLabel) +
          "</p>";
      }
      overviewRunCount += 1;
      var runId = asText(run && run.run_id);
      return (
        '<li class="lj-shell-overview__phase" data-lj-phase-run="' +
        escapeAttr(runId) +
        '" data-lj-phase-ids="' +
        escapeAttr(phaseIdsAttr(run)) +
        '" data-lj-phase-resumed="' +
        (run && run.resumed === true ? "true" : "false") +
        '">' +
        '<details class="lj-shell-overview__run"' +
        (overviewRunCount === 1 ? " open" : "") +
        ' data-lj-phase-run="' +
        escapeAttr(runId) +
        '">' +
        '<summary class="lj-shell-overview__run-summary">' +
        '<span class="lj-shell-overview__run-heading">' +
        "<h3 class=\"lj-shell-overview__phase-title\">" +
        phaseRunHeadingHtml(run, phaseView.phaseById, "lj-shell-overview__phase-heading") +
        "</h3>" +
        studyHtml +
        "</span></summary>" +
        '<div class="lj-shell-overview__run-panel">' +
        '<ol class="lj-shell-overview__phase-components">' +
        itemHtml.join("") +
        "</ol></div></details></li>"
      );
    }

    var chunks = [];
    var openRun = null;
    var openItems = [];
    function flushPhase() {
      if (!openRun) return;
      chunks.push(renderPhaseGroup(openRun, openItems));
      openRun = null;
      openItems = [];
    }
    for (i = 0; i < list.length; i += 1) {
      var row = list[i] || {};
      var navId = asText(row.commissionId);
      var run =
        phaseView && phaseView.runByCommission ? phaseView.runByCommission[navId] || null : null;
      if (!run) {
        flushPhase();
        chunks.push(renderComponentItem(row, "h3"));
        continue;
      }
      if (!openRun || asText(openRun.run_id) !== asText(run.run_id)) {
        flushPhase();
        openRun = run;
        openItems = [];
      }
      openItems.push(renderComponentItem(row, "h4"));
    }
    flushPhase();
    return (
      '<ol id="lj-shell-overview-components" class="lj-shell-overview__components" data-lj-overview-components="true">' +
      chunks.join("") +
      "</ol>"
    );
  }

  function buildOverviewTemplateHtml(introText, headingText, editorialHtml, timingMeta, componentRows, phaseView) {
    var heading = asText(headingText) || OVERVIEW_NAV_TITLE;
    var body = renderOverviewMarkdown(introText);
    var banner = asText(editorialHtml) ? String(editorialHtml) : "";
    var timing = timingMeta && typeof timingMeta === "object" ? timingMeta : null;
    var timingHtml = "";
    if (timing && timing.indicativeLabel) {
      timingHtml =
        '<div class="lj-shell-overview__timing" data-lj-timing-guidance="true">' +
        '<p class="lj-shell-overview__duration" data-duration-minutes="' +
        escapeAttr(String(timing.allocatedMinutes)) +
        '" data-indicative-duration="' +
        escapeAttr(timing.indicativeLabel) +
        '">Suggested study time: ' +
        escapeHtml(timing.indicativeLabel) +
        "</p>" +
        (timing.guidanceNote
          ? '<p class="lj-shell-overview__timing-note" data-timing-guidance-note="true">' +
            escapeHtml(timing.guidanceNote) +
            "</p>"
          : "") +
        "</div>";
    }
    return (
      '<article class="lj-shell-overview" data-lj-overview="true" role="region" aria-labelledby="lj-shell-overview-heading">' +
      '<h2 id="lj-shell-overview-heading" class="lj-shell-overview__title" data-lj-resource-title="true" tabindex="-1">' +
      escapeHtml(heading) +
      "</h2>" +
      timingHtml +
      banner +
      '<div class="lj-shell-overview__body">' +
      (body || "<p></p>") +
      "</div>" +
      buildOverviewComponentListHtml(componentRows, phaseView) +
      "</article>"
    );
  }

  /**
   * Normalise Learning Journal fixture/pipeline specs (S97-D03).
   * Additive and backward compatible: absent/invalid → disabled empty journal.
   */
  function normalizeLearningJournalSpec(input) {
    var src = input && typeof input === "object" ? input : null;
    var enabled = !!(src && src.enabled === true);
    var title = asText(src && src.title) || JOURNAL_DEFAULT_TITLE;
    var entries = [];
    var seenIds = Object.create(null);
    var rows = src && Array.isArray(src.entries) ? src.entries : [];
    rows.forEach(function (row, index) {
      if (!row || typeof row !== "object") return;
      var entryId =
        asText(row.entry_id || row.entryId) ||
        "journal-entry-" + String(index + 1);
      if (seenIds[entryId]) return;
      seenIds[entryId] = true;
      var order = Number(row.order);
      if (!isFinite(order)) order = index + 1;
      entries.push({
        entryId: entryId,
        order: order,
        title: asText(row.title) || "Journal entry",
        framing: asText(row.framing),
        artefactId: asText(row.artefact_id || row.artefactId)
      });
    });
    entries.sort(function (a, b) {
      if (a.order !== b.order) return a.order - b.order;
      return String(a.entryId).localeCompare(String(b.entryId));
    });
    return {
      enabled: enabled,
      title: title,
      entries: enabled ? entries : []
    };
  }

  function resolveLearningJournalSpec(page, options) {
    var opts = options && typeof options === "object" ? options : {};
    if (Object.prototype.hasOwnProperty.call(opts, "journalSpec")) {
      return normalizeLearningJournalSpec(opts.journalSpec);
    }
    var lj = page && page.learning_journey;
    if (lj && typeof lj === "object" && lj.journal) {
      return normalizeLearningJournalSpec(lj.journal);
    }
    return normalizeLearningJournalSpec(null);
  }

  /**
   * Read-only journal view skeleton. Artefact slots start as missing
   * placeholders; the shell controller populates them on mount via
   * populateLearningJournal → resolveArtefactReference (S97-T-004).
   */
  function buildJournalTemplateHtml(journalSpec) {
    var spec = normalizeLearningJournalSpec(journalSpec);
    var heading = asText(spec.title) || JOURNAL_DEFAULT_TITLE;
    var parts = [];
    parts.push(
      '<article class="lj-shell-journal" data-lj-journal="true" role="region" aria-labelledby="lj-shell-journal-heading">'
    );
    parts.push(
      '<h2 id="lj-shell-journal-heading" class="lj-shell-journal__title" data-lj-resource-title="true" tabindex="-1">' +
        escapeHtml(heading) +
        "</h2>"
    );
    if (!spec.entries.length) {
      parts.push(
        '<p class="lj-shell-journal__empty">No journal entries are available for this journey yet.</p>'
      );
    } else {
      parts.push('<ol class="lj-shell-journal__entries">');
      spec.entries.forEach(function (entry) {
        var entryDomId =
          "lj-journal-entry-" +
          String(entry.entryId)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
        parts.push(
          '<li class="lj-shell-journal__entry" data-lj-journal-entry="' +
            escapeAttr(entry.entryId) +
            '"' +
            (entry.artefactId
              ? ' data-lj-journal-artefact="' + escapeAttr(entry.artefactId) + '"'
              : "") +
            ' aria-labelledby="' +
            escapeAttr(entryDomId) +
            '-title">'
        );
        parts.push(
          '<h3 class="lj-shell-journal__entry-title" id="' +
            escapeAttr(entryDomId) +
            '-title">' +
            escapeHtml(entry.title) +
            "</h3>"
        );
        if (entry.framing) {
          parts.push(
            '<div class="lj-shell-journal__framing">' +
              renderOverviewMarkdown(entry.framing) +
              "</div>"
          );
        }
        parts.push(
          '<div class="lj-shell-journal__artefact lj-shell-journal__artefact--missing" data-lj-journal-artefact-status="missing">' +
            '<p class="lj-shell-journal__artefact-missing">Your work for this entry is not available yet.</p>' +
            "</div>"
        );
        parts.push("</li>");
      });
      parts.push("</ol>");
    }
    parts.push("</article>");
    return parts.join("");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/'/g, "&#39;");
  }

  function escapeScriptContent(source) {
    return String(source || "").replace(/<\/script/gi, "<\\/script");
  }

  function resolveRendererLifecycle() {
    if (typeof require === "function") {
      try {
        return require("./learner-renderer-vnext");
      } catch (_err) {}
    }
    if (root && root.PRISM_LEARNER_RENDERER_VNEXT) {
      return root.PRISM_LEARNER_RENDERER_VNEXT;
    }
    return null;
  }

  function resolveLearnerPackageMod() {
    if (typeof require === "function") {
      try {
        return require("./learning-journey-learner-package.js");
      } catch (_err) {}
    }
    if (root && root.PRISM_LEARNING_JOURNEY_LEARNER_PACKAGE) {
      return root.PRISM_LEARNING_JOURNEY_LEARNER_PACKAGE;
    }
    return null;
  }

  function resolveDesignPageMod() {
    if (typeof require === "function") {
      try {
        return require("./learning-journey-design-page.js");
      } catch (_err) {}
    }
    return root && root.PRISM_LEARNING_JOURNEY_DESIGN_PAGE
      ? root.PRISM_LEARNING_JOURNEY_DESIGN_PAGE
      : null;
  }

  function resolveMathJaxPackageAssetsApi() {
    if (typeof require === "function") {
      try {
        return require("./learner-renderer-vnext/mathjax-package-assets.js");
      } catch (_err) {}
    }
    return root && root.PRISM_MATHJAX_PACKAGE_ASSETS
      ? root.PRISM_MATHJAX_PACKAGE_ASSETS
      : null;
  }

  function resolveMathEntryPackageAssetsApi() {
    if (typeof require === "function") {
      try {
        return require("./learner-renderer-vnext/math-entry-package-assets.js");
      } catch (_err) {}
    }
    return root && root.PRISM_MATH_ENTRY_PACKAGE_ASSETS
      ? root.PRISM_MATH_ENTRY_PACKAGE_ASSETS
      : null;
  }

  function resolveMathEntryRuntimeApi() {
    if (typeof require === "function") {
      try {
        return require("./learner-renderer-vnext/math-entry-runtime.js");
      } catch (_err) {}
    }
    return root && root.PRISM_MATH_ENTRY ? root.PRISM_MATH_ENTRY : null;
  }

  var MATHJAX_PACKAGE_LOADER_PATH = "lib/mathjax/es5/tex-chtml.js";
  var MATHJAX_EXPORT_LOADER_ID = "prism-mathjax-export-loader";
  var MATHJAX_EXPORT_BOOTSTRAP_MARKER = "prism-mathjax-export-bootstrap";
  var MATH_LIB_MEDIA_SKIP_RE = /^lib\/math(live|jax)\//i;

  /**
   * Detect MathJax display and MathLive entry needs across HTML fragments.
   * Prefer standalone package detectors when available (S96-D05).
   */
  function detectUnifiedMathRequirements(htmlParts) {
    var parts = Array.isArray(htmlParts) ? htmlParts : [htmlParts];
    var mathJaxApi = resolveMathJaxPackageAssetsApi();
    var mathLiveApi = resolveMathEntryPackageAssetsApi();
    var needsMathJax = false;
    var needsMathLive = false;
    var i;
    for (i = 0; i < parts.length; i += 1) {
      var html = String(parts[i] == null ? "" : parts[i]);
      if (!html) continue;
      if (!needsMathLive) {
        if (mathLiveApi && typeof mathLiveApi.pageHtmlNeedsMathEntry === "function") {
          needsMathLive = !!mathLiveApi.pageHtmlNeedsMathEntry(html);
        } else {
          needsMathLive =
            html.indexOf('data-input-modality="math"') >= 0 ||
            html.indexOf("lib/mathlive/") >= 0;
        }
      }
      if (!needsMathJax) {
        if (mathJaxApi && typeof mathJaxApi.pageHtmlNeedsMathJaxDisplay === "function") {
          needsMathJax = !!mathJaxApi.pageHtmlNeedsMathJaxDisplay(html);
        } else {
          needsMathJax =
            html.indexOf(MATHJAX_EXPORT_BOOTSTRAP_MARKER) >= 0 ||
            html.indexOf(MATHJAX_PACKAGE_LOADER_PATH) >= 0 ||
            /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/.test(html);
        }
      }
      if (needsMathJax && needsMathLive) break;
    }
    return { needsMathJax: needsMathJax, needsMathLive: needsMathLive };
  }

  /**
   * Local MathJax bootstrap for the unified shell (no CDN).
   * startup.typeset=false avoids typesetting hidden <template> resources on load.
   */
  function buildUnifiedMathJaxHeadMarkup() {
    return [
      "<!-- " + MATHJAX_EXPORT_BOOTSTRAP_MARKER + " -->",
      "<script data-lj-mathjax-config=\"true\">",
      "(function(){",
      "  var cfg = window.MathJax && typeof window.MathJax === 'object' ? window.MathJax : {};",
      "  cfg.tex = Object.assign({}, cfg.tex || {}, {",
      "    inlineMath: [['\\\\(','\\\\)']],",
      "    displayMath: [['\\\\[','\\\\]']]",
      "  });",
      "  cfg.startup = Object.assign({}, cfg.startup || {}, { typeset: false });",
      "  window.MathJax = cfg;",
      "})();",
      "</script>",
      '<script id="' +
        MATHJAX_EXPORT_LOADER_ID +
        '" data-lj-mathjax="true" async src="' +
        MATHJAX_PACKAGE_LOADER_PATH +
        '"></script>'
    ].join("");
  }

  function buildUnifiedMathLiveHeadMarkup() {
    var runtime = resolveMathEntryRuntimeApi();
    if (runtime && typeof runtime.getMathEntryHeadMarkup === "function") {
      return String(runtime.getMathEntryHeadMarkup() || "");
    }
    return (
      '<link rel="stylesheet" href="lib/mathlive/mathlive-fonts.css" data-lj-mathlive="true">' +
      '<script src="lib/mathlive/mathlive.min.js" data-lj-mathlive="true"></script>'
    );
  }

  function getUnifiedMathEntryPresentationCss() {
    var runtime = resolveMathEntryRuntimeApi();
    if (runtime && typeof runtime.getMathEntryPresentationCss === "function") {
      return String(runtime.getMathEntryPresentationCss() || "");
    }
    return "";
  }

  /**
   * Collect need-based MathJax / MathLive assets for the unified ZIP root.
   * Fail closed when a required vendored file is missing.
   */
  function collectUnifiedMathPackageAssets(requirements, options) {
    var needs = requirements && typeof requirements === "object" ? requirements : {};
    var opts = options && typeof options === "object" ? options : {};
    var assets = [];
    var packagedPaths = Object.create(null);

    function pushAssets(list) {
      (Array.isArray(list) ? list : []).forEach(function (asset) {
        if (!asset || !asset.path || packagedPaths[asset.path]) return;
        var bytes = asset.bytes;
        if (bytes && typeof Buffer !== "undefined" && Buffer.isBuffer(bytes)) {
          bytes = new Uint8Array(bytes);
        }
        assets.push({
          path: asset.path,
          bytes: bytes,
          mime: asText(asset.mime) || "application/octet-stream"
        });
        packagedPaths[asset.path] = true;
      });
    }

    if (needs.needsMathLive) {
      var mathLiveFiles = Array.isArray(opts.mathLivePackageAssets)
        ? opts.mathLivePackageAssets
        : null;
      if (!mathLiveFiles && typeof require === "function") {
        var mathLiveApi = resolveMathEntryPackageAssetsApi();
        if (!mathLiveApi || typeof mathLiveApi.collectMathLivePackageAssets !== "function") {
          return {
            ok: false,
            error: {
              code: "mathlive_assets_missing",
              message:
                "MathLive assets are required for maths-entry Learning Journey resources but the package collector is unavailable."
            }
          };
        }
        try {
          mathLiveFiles = mathLiveApi.collectMathLivePackageAssets({
            repoRoot: opts.repoRoot
          });
        } catch (mathLiveErr) {
          return {
            ok: false,
            error: {
              code: "mathlive_assets_missing",
              message:
                (mathLiveErr && mathLiveErr.message) ||
                "MathLive assets are required for maths-entry Learning Journey resources."
            }
          };
        }
      }
      if (!mathLiveFiles || !mathLiveFiles.length) {
        return {
          ok: false,
          error: {
            code: "mathlive_assets_missing",
            message:
              "MathLive assets are required for maths-entry Learning Journey resources but were not supplied for packaging."
          }
        };
      }
      pushAssets(mathLiveFiles);
    }

    if (needs.needsMathJax) {
      var mathJaxFiles = Array.isArray(opts.mathJaxPackageAssets)
        ? opts.mathJaxPackageAssets
        : null;
      if (!mathJaxFiles && typeof require === "function") {
        var mathJaxApi = resolveMathJaxPackageAssetsApi();
        if (!mathJaxApi || typeof mathJaxApi.collectMathJaxPackageAssets !== "function") {
          return {
            ok: false,
            error: {
              code: "mathjax_assets_missing",
              message:
                "MathJax assets are required for display-maths Learning Journey resources but the package collector is unavailable."
            }
          };
        }
        try {
          mathJaxFiles = mathJaxApi.collectMathJaxPackageAssets({
            repoRoot: opts.repoRoot
          });
        } catch (mathJaxErr) {
          return {
            ok: false,
            error: {
              code: "mathjax_assets_missing",
              message:
                (mathJaxErr && mathJaxErr.message) ||
                "MathJax assets are required for display-maths Learning Journey resources."
            }
          };
        }
      }
      if (!mathJaxFiles || !mathJaxFiles.length) {
        return {
          ok: false,
          error: {
            code: "mathjax_assets_missing",
            message:
              "MathJax assets are required for display-maths Learning Journey resources but were not supplied for packaging."
          }
        };
      }
      pushAssets(mathJaxFiles);
    }

    return { ok: true, assets: assets, error: null };
  }

  function isShellOwnedMathAssetPath(assetPath) {
    var p = asText(assetPath).replace(/^\.\//, "");
    return MATH_LIB_MEDIA_SKIP_RE.test(p);
  }

  function sortedSections(sections) {
    var rows = Array.isArray(sections) ? sections.slice() : [];
    rows.sort(function (a, b) {
      var ao = typeof (a && a.order) === "number" ? a.order : Number.POSITIVE_INFINITY;
      var bo = typeof (b && b.order) === "number" ? b.order : Number.POSITIVE_INFINITY;
      if (ao !== bo) return ao - bo;
      return asText(a && a.section_id).localeCompare(asText(b && b.section_id));
    });
    return rows;
  }

  function sortedCommissions(commissions) {
    var rows = Array.isArray(commissions) ? commissions.slice() : [];
    rows.sort(function (a, b) {
      var ao = typeof (a && a.order) === "number" ? a.order : Number.POSITIVE_INFINITY;
      var bo = typeof (b && b.order) === "number" ? b.order : Number.POSITIVE_INFINITY;
      if (ao !== bo) return ao - bo;
      return asText(a && a.commission_id).localeCompare(asText(b && b.commission_id));
    });
    return rows;
  }

  /**
   * Extract [data-renderer=vnext] markup from a standalone HTML document.
   * Strips scripts and rewrites the root landmark to <article> for nesting in journey <main>.
   * Uses depth-aware matching so nested <article> / <main> do not truncate the fragment.
   */
  function extractRendererFragmentFromHtml(html) {
    var source = String(html || "");
    if (!source) {
      return { ok: false, code: "empty_html", html: "", pageKey: "" };
    }
    var openMatch = source.match(
      /<(main|article)\b([^>]*\bdata-renderer\s*=\s*["']vnext["'][^>]*)>/i
    );
    if (!openMatch) {
      return { ok: false, code: "renderer_root_missing", html: "", pageKey: "" };
    }
    var tagName = String(openMatch[1] || "").toLowerCase();
    var attrs = openMatch[2] || "";
    var contentStart = openMatch.index + openMatch[0].length;
    var tokenRe = new RegExp("<(/)?" + tagName + "\\b[^>]*>", "gi");
    tokenRe.lastIndex = openMatch.index;
    var depth = 0;
    var end = -1;
    var tok;
    var seenOpen = false;
    while ((tok = tokenRe.exec(source)) !== null) {
      if (!seenOpen) {
        seenOpen = true;
        depth = 1;
        continue;
      }
      if (tok[1]) {
        depth -= 1;
        if (depth === 0) {
          end = tok.index;
          break;
        }
      } else {
        depth += 1;
      }
    }
    if (end < 0) {
      return { ok: false, code: "renderer_root_unclosed", html: "", pageKey: "" };
    }
    var body = source
      .slice(contentStart, end)
      .replace(/<script\b[\s\S]*?<\/script>/gi, "");
    var pageKeyMatch = attrs.match(/\bdata-persistence-page-key\s*=\s*["']([^"']*)["']/i);
    var pageKey = pageKeyMatch ? pageKeyMatch[1] : "";
    var articleAttrs = attrs
      .replace(/\brole\s*=\s*["'][^"']*["']/gi, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!/\brole\s*=/i.test(articleAttrs)) {
      articleAttrs += ' role="region" aria-label="Learning resource"';
    }
    var fragment =
      "<article " + articleAttrs + ">" + body + "</article>";
    return { ok: true, code: "ok", html: fragment, pageKey: pageKey };
  }

  function demoteLeadingH1(html) {
    var source = String(html || "");
    var openDone = false;
    var closeDone = false;
    return source
      .replace(/<h1(\s[^>]*)?>/i, function (open, attrs) {
        if (openDone) return open;
        openDone = true;
        var rest = attrs || "";
        if (!/\bdata-lj-resource-title\b/i.test(rest)) {
          rest += ' data-lj-resource-title="true"';
        }
        return "<h2" + rest + ">";
      })
      .replace(/<\/h1>/i, function (close) {
        if (!openDone || closeDone) return close;
        closeDone = true;
        return "</h2>";
      });
  }

  function normalizeHeadingText(value) {
    return String(value || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  /**
   * Standalone vNext exports strip util-page-header (title lives in sticky nav).
   * Unified shell has no resource title bar, so restore a visible in-content title
   * when the fragment lacks one. Never duplicates an existing resource heading.
   */
  function ensureResourceTitleHeading(html, title) {
    var source = String(html || "");
    var heading = asText(title);
    if (!source || !heading) return source;
    if (/\bdata-lj-resource-title\b/i.test(source)) {
      return suppressDuplicateResourceTitleHeadings(source, heading);
    }

    var headerMatch = source.match(
      /<header\b[^>]*\butil-page-header\b[^>]*>[\s\S]*?<\/header>/i
    );
    if (headerMatch) {
      var markedHeader = false;
      var updatedHeader = headerMatch[0].replace(
        /<(h[12])(\s[^>]*)?>/i,
        function (open, tag, attrs) {
          if (markedHeader) return open;
          markedHeader = true;
          var rest = attrs || "";
          if (!/\bdata-lj-resource-title\b/i.test(rest)) {
            rest += ' data-lj-resource-title="true"';
          }
          if (!/\btabindex\s*=/i.test(rest)) {
            rest += ' tabindex="-1"';
          }
          return "<" + tag + rest + ">";
        }
      );
      if (markedHeader) {
        return suppressDuplicateResourceTitleHeadings(
          source.slice(0, headerMatch.index) +
            updatedHeader +
            source.slice(headerMatch.index + headerMatch[0].length),
          heading
        );
      }
    }

    var expected = normalizeHeadingText(heading);
    var firstHeading = source.match(/<(h[12])(\s[^>]*)?>([\s\S]*?)<\/\1>/i);
    if (firstHeading && normalizeHeadingText(firstHeading[3]) === expected) {
      var restAttrs = firstHeading[2] || "";
      if (!/\bdata-lj-resource-title\b/i.test(restAttrs)) {
        restAttrs += ' data-lj-resource-title="true"';
      }
      if (!/\btabindex\s*=/i.test(restAttrs)) {
        restAttrs += ' tabindex="-1"';
      }
      var replacement =
        "<" + firstHeading[1] + restAttrs + ">" + firstHeading[3] + "</" + firstHeading[1] + ">";
      return suppressDuplicateResourceTitleHeadings(
        source.slice(0, firstHeading.index) +
          replacement +
          source.slice(firstHeading.index + firstHeading[0].length),
        heading
      );
    }

    var titleBlock =
      '<header class="util-page-header util-learning-header">' +
      '<h2 data-lj-resource-title="true" tabindex="-1">' +
      escapeHtml(heading) +
      "</h2></header>";

    var draftMatch = source.match(
      /<div\b[^>]*\bdata-learner-draft-controls\b[^>]*>[\s\S]*?<\/div>/i
    );
    var withTitle;
    if (draftMatch) {
      var insertAt = draftMatch.index + draftMatch[0].length;
      withTitle = source.slice(0, insertAt) + titleBlock + source.slice(insertAt);
    } else {
      withTitle = source.replace(/^(<(?:article|main)\b[^>]*>)/i, "$1" + titleBlock);
    }
    return suppressDuplicateResourceTitleHeadings(withTitle, heading);
  }

  /**
   * Keep a single opening resource title when shell restore and content both
   * carry the same title (e.g. util-page-header plus practice-109 h1/h2).
   * Distinct introduction and activity headings are preserved.
   */
  function suppressDuplicateResourceTitleHeadings(html, title) {
    var source = String(html || "");
    var expected = normalizeHeadingText(title);
    if (!expected) {
      var marked = source.match(
        /<(h[12])\b[^>]*\bdata-lj-resource-title\b[^>]*>([\s\S]*?)<\/\1>/i
      );
      if (marked) expected = normalizeHeadingText(marked[2]);
    }
    if (!source || !expected) return source;

    var pageHeaderRanges = [];
    var headerRe = /<header\b[^>]*\butil-page-header\b[^>]*>[\s\S]*?<\/header>/gi;
    var headerMatch;
    while ((headerMatch = headerRe.exec(source)) !== null) {
      pageHeaderRanges.push({
        start: headerMatch.index,
        end: headerMatch.index + headerMatch[0].length
      });
    }
    function inPageHeader(offset) {
      return pageHeaderRanges.some(function (range) {
        return offset >= range.start && offset < range.end;
      });
    }

    var kept = false;
    return source.replace(
      /<(h[12])(\s[^>]*)?>([\s\S]*?)<\/\1>/gi,
      function (full, tag, attrs, inner, offset) {
        if (normalizeHeadingText(inner) !== expected) return full;
        var rest = attrs || "";
        var isMarkedResource = /\bdata-lj-resource-title\b/i.test(rest);
        var isPracticeTitle = /\bid\s*=\s*["'][^"']*practice-109-title/i.test(rest);
        var isPageHeaderTitle = inPageHeader(offset);
        var isResourceTitle = isMarkedResource || isPracticeTitle || isPageHeaderTitle;
        if (!isResourceTitle) return full;
        if (!kept) {
          kept = true;
          if (!isMarkedResource) {
            rest += ' data-lj-resource-title="true"';
            if (!/\btabindex\s*=/i.test(rest)) {
              rest += ' tabindex="-1"';
            }
            return "<" + tag + rest + ">" + inner + "</" + tag + ">";
          }
          return full;
        }
        return "";
      }
    );
  }

  function rewriteAssetPaths(html, prefix) {
    var base = asText(prefix);
    if (!base) return String(html || "");
    if (base.charAt(base.length - 1) !== "/") base += "/";
    var out = String(html || "");

    function rewriteUrl(url) {
      var u = String(url == null ? "" : url).trim();
      if (!u) return u;
      if (/^(https?:|data:|blob:|mailto:|\/\/|\/|#)/i.test(u)) return u;
      if (u.indexOf("./") === 0) u = u.slice(2);
      if (u.indexOf(base) === 0) return u;
      if (u.indexOf("assets/") === 0) return base + u.slice("assets/".length);
      if (u.indexOf("media/") === 0) return base + u.slice("media/".length);
      return u;
    }

    function rewriteSrcset(value) {
      return String(value || "")
        .split(",")
        .map(function (part) {
          var trimmed = String(part || "").trim();
          if (!trimmed) return part;
          var bits = trimmed.split(/\s+/);
          bits[0] = rewriteUrl(bits[0]);
          return bits.join(" ");
        })
        .join(", ");
    }

    // Legacy assets/ folder used by older package HTML.
    out = out.split("./assets/").join(base).split("assets/").join(base);

    // Attribute URLs (including content-viewer / visual-asset media paths).
    out = out.replace(
      /\s(src|href|poster|data-src|data-full-src|data-full)\s*=\s*(["'])([\s\S]*?)\2/gi,
      function (_m, name, quote, val) {
        return " " + name + "=" + quote + rewriteUrl(val) + quote;
      }
    );
    out = out.replace(/\ssrcset\s*=\s*(["'])([\s\S]*?)\1/gi, function (_m, quote, val) {
      return " srcset=" + quote + rewriteSrcset(val) + quote;
    });
    return out;
  }

  function bytesToDataUrl(bytes, mime) {
    if (!bytes || !bytes.length) return "";
    var list = bytes;
    if (typeof Buffer !== "undefined" && Buffer.isBuffer(list)) list = new Uint8Array(list);
    var binary = "";
    var step = 0x8000;
    var i;
    for (i = 0; i < list.length; i += step) {
      var slice = list.subarray ? list.subarray(i, i + step) : Array.prototype.slice.call(list, i, i + step);
      binary += String.fromCharCode.apply(null, slice);
    }
    var b64 = "";
    if (typeof btoa === "function") b64 = btoa(binary);
    else if (typeof Buffer !== "undefined") b64 = Buffer.from(list).toString("base64");
    if (!b64) return "";
    return "data:" + (asText(mime) || "application/octet-stream") + ";base64," + b64;
  }

  /**
   * Open writes the shell into a blank document, so relative media/ paths have
   * no files beside them. ZIP delivery keeps those paths and packages the bytes.
   * Inline only the constituent package bytes that the shell HTML already names.
   */
  function inlineConstituentMediaForBlankDocument(html, resources) {
    var out = String(html || "");
    (Array.isArray(resources) ? resources : []).forEach(function (row) {
      var pkg = row && row.learnerPackage;
      var commissionId = asText(row && row.commissionId);
      if (!pkg || !Array.isArray(pkg.assets) || !commissionId) return;
      pkg.assets.forEach(function (asset) {
        if (!asset || !asset.path || !asset.bytes) return;
        var rel = asText(asset.path).replace(/^\.\//, "").replace(/^assets\//, "").replace(/^media\//, "");
        if (!rel || rel.indexOf("..") >= 0) return;
        var mediaPath = "media/" + commissionId + "/" + rel;
        if (out.indexOf(mediaPath) === -1) return;
        var dataUrl = bytesToDataUrl(asset.bytes, asset.mime || asset.mime_type);
        if (!dataUrl) return;
        out = out.split(mediaPath).join(dataUrl);
      });
    });
    return out;
  }

  /**
   * Namespace resource-local element IDs for the unified shell document.
   * Standalone packages are untouched; only the assembled fragment is rewritten.
   * Rewrites id values and matching references (href fragments, for, ARIA lists,
   * table headers, math label/field ids) so runtime contracts stay coherent.
   */
  function resourceIdNamespacePrefix(commissionId) {
    var slug = asText(commissionId)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug) slug = "resource";
    return "lj-" + slug + "--";
  }

  function isAlreadyNamespacedId(id, prefix) {
    return String(id || "").indexOf(prefix) === 0;
  }

  function collectHtmlIds(html) {
    var found = Object.create(null);
    // Match only the id attribute — not data-*-id / aria-*-id endings.
    String(html || "").replace(/(?:^|\s)id\s*=\s*(["'])([^"']*)\1/gi, function (_m, _q, raw) {
      var id = String(raw || "").trim();
      if (id) found[id] = true;
      return _m;
    });
    return found;
  }

  function rewriteIdTokenList(value, idMap) {
    return String(value || "")
      .split(/\s+/)
      .map(function (token) {
        if (!token) return token;
        return Object.prototype.hasOwnProperty.call(idMap, token) ? idMap[token] : token;
      })
      .join(" ");
  }

  /**
   * Strip production-only structured-material chrome labels from already-published
   * learner HTML. Keeps educational prose and comparison content. Complements the
   * XM renderer classification used when materials are re-rendered from JSON.
   */
  function stripPublishedProductionChromeLabels(html) {
    var out = String(html || "");
    if (!out) return out;

    // Format descriptor block: label + production description paragraph.
    out = out.replace(
      /<div>\s*<p>\s*<strong>\s*Format\s*<\/strong>\s*<\/p>\s*<p>[\s\S]*?<\/p>\s*<\/div>/gi,
      ""
    );
    out = out.replace(
      /<p>\s*<strong>\s*Format\s*<\/strong>\s*<\/p>\s*<p>[\s\S]*?<\/p>/gi,
      ""
    );

    // Schema container / prose labels — drop the label, keep following content.
    out = out.replace(
      /<(p|h4|dt|strong)>\s*(?:Representations|Interpretive statement|Representation type|Compact visual label|Comparison focus|Column headers|Data status|Chart type)\s*<\/\1>/gi,
      ""
    );
    out = out.replace(
      /<p>\s*<strong>\s*(?:Representations|Interpretive statement|Representation type|Compact visual label|Comparison focus|Column headers|Data status|Chart type)\s*<\/strong>\s*<\/p>/gi,
      ""
    );

    return out;
  }

  function namespaceResourceIds(html, commissionId) {
    var source = String(html || "");
    var prefix = resourceIdNamespacePrefix(commissionId);
    if (!source || !prefix) return source;

    var collected = collectHtmlIds(source);
    var idMap = Object.create(null);
    Object.keys(collected).forEach(function (id) {
      if (isAlreadyNamespacedId(id, prefix)) {
        idMap[id] = id;
        // Nav chrome may still reference the bare logical id (e.g. href="#journey-orient"
        // while the element is already id="lj-c1--journey-orient"). Alias bare → namespaced
        // when the bare id is not itself present as a distinct element.
        var bare = id.slice(prefix.length);
        if (
          bare &&
          !Object.prototype.hasOwnProperty.call(collected, bare) &&
          !Object.prototype.hasOwnProperty.call(idMap, bare)
        ) {
          idMap[bare] = id;
        }
        return;
      }
      // Preserve shell-owned ids if they ever appear inside a fragment.
      if (/^lj-shell-/.test(id) || /^lj-resource-/.test(id)) {
        idMap[id] = id;
        return;
      }
      idMap[id] = prefix + id;
    });

    var mappedCount = 0;
    Object.keys(idMap).forEach(function (id) {
      if (idMap[id] !== id) mappedCount += 1;
    });
    // Includes bare→namespaced aliases for already-prefixed element ids.
    if (!mappedCount) return source;

    var out = source;

    out = out.replace(/(^|\s)id\s*=\s*(["'])([^"']*)\2/gi, function (match, lead, quote, raw) {
      var id = String(raw || "").trim();
      if (!Object.prototype.hasOwnProperty.call(idMap, id)) return match;
      return lead + "id=" + quote + idMap[id] + quote;
    });

    out = out.replace(/(^|\s)for\s*=\s*(["'])([^"']*)\2/gi, function (match, lead, quote, raw) {
      var id = String(raw || "").trim();
      if (!Object.prototype.hasOwnProperty.call(idMap, id)) return match;
      return lead + "for=" + quote + idMap[id] + quote;
    });

    out = out.replace(/(^|\s)href\s*=\s*(["'])(#[^"']*)\2/gi, function (match, lead, quote, href) {
      var hash = String(href || "");
      if (hash.charAt(0) !== "#") return match;
      var id = hash.slice(1).trim();
      if (!id || !Object.prototype.hasOwnProperty.call(idMap, id)) return match;
      return lead + "href=" + quote + "#" + idMap[id] + quote;
    });

    [
      "aria-controls",
      "aria-labelledby",
      "aria-describedby",
      "aria-owns",
      "aria-activedescendant",
      "headers"
    ].forEach(function (attrName) {
      var pattern = new RegExp(
        "\\b" + attrName + "\\s*=\\s*([\"'])([^\"']*)\\1",
        "gi"
      );
      out = out.replace(pattern, function (match, quote, raw) {
        var rewritten = rewriteIdTokenList(raw, idMap);
        if (rewritten === raw) return match;
        return attrName + "=" + quote + rewritten + quote;
      });
    });

    ["data-math-label-id", "data-math-field-id"].forEach(function (attrName) {
      var pattern = new RegExp(
        "\\b" + attrName + "\\s*=\\s*([\"'])([^\"']*)\\1",
        "gi"
      );
      out = out.replace(pattern, function (match, quote, raw) {
        var id = String(raw || "").trim();
        if (!Object.prototype.hasOwnProperty.call(idMap, id)) return match;
        return attrName + "=" + quote + idMap[id] + quote;
      });
    });

    return out;
  }

  function extractAppFunctionSource(appSource, functionName) {
    var needle = "function " + functionName;
    var start = String(appSource || "").indexOf(needle);
    if (start < 0) return "";
    var i = start;
    var depth = 0;
    var begun = false;
    for (; i < appSource.length; i += 1) {
      var ch = appSource.charAt(i);
      if (ch === "{") {
        depth += 1;
        begun = true;
      } else if (ch === "}") {
        depth -= 1;
        if (begun && depth === 0) {
          i += 1;
          break;
        }
      }
    }
    return begun ? appSource.slice(start, i) : "";
  }

  function resolveLearnerExportCss(options) {
    var opts = options && typeof options === "object" ? options : {};
    if (typeof opts.learnerCss === "string" && opts.learnerCss) {
      return opts.learnerCss;
    }
    // Browser callers must pass learnerCss (typically getUtilityVnextProseMeasureCss()).
    if (typeof require !== "function") return "";
    try {
      var fs = require("fs");
      var path = require("path");
      var vm = require("vm");
      var appPath = path.join(__dirname, "..", "app.js");
      if (!fs.existsSync(appPath)) return "";
      var app = fs.readFileSync(appPath, "utf8");
      var fnProse = extractAppFunctionSource(app, "getUtilityVnextProseMeasureCss");
      if (!fnProse) return "";
      var fnComposition = extractAppFunctionSource(
        app,
        "getUtilityVnextCompositionMomentPresentationCss"
      );
      var fnExpository = extractAppFunctionSource(app, "getUtilityExpositoryPublishingCss");
      var iconCss = "";
      try {
        var lifecycle = resolveRendererLifecycle();
        if (lifecycle && typeof lifecycle.getLearnerIconPresentationCss === "function") {
          iconCss = String(lifecycle.getLearnerIconPresentationCss() || "");
        }
      } catch (_iconErr) {}
      var sandbox = {
        window: {
          PRISM_LEARNER_RENDERER_VNEXT: {
            getLearnerIconPresentationCss: function () {
              return iconCss;
            }
          }
        },
        getTableWorkspacePresentationCss: function () {
          try {
            return require("./learner-renderer-vnext/table-workspace-presentation-css.js").getTableWorkspacePresentationCss();
          } catch (_twErr) {
            return "";
          }
        },
        resolveTableWorkspacePresentationCss: function () {
          try {
            return require("./learner-renderer-vnext/table-workspace-presentation-css.js").getTableWorkspacePresentationCss();
          } catch (_twErr) {
            return "";
          }
        },
        getUtilityLearnerContentViewerCss: function () {
          try {
            var viewer = require("./learner-content-viewer.js");
            if (viewer && typeof viewer.buildCss === "function") {
              return String(viewer.buildCss() || "");
            }
          } catch (_viewerErr) {}
          return "";
        }
      };
      vm.createContext(sandbox);
      vm.runInContext(
        [fnComposition, fnExpository, fnProse].filter(Boolean).join("\n") +
          "; this.__css = getUtilityVnextProseMeasureCss();",
        sandbox
      );
      return String(sandbox.__css || "");
    } catch (_err) {
      return "";
    }
  }

  function resolveCommissionTitle(entryTitle, commissionId, titleByCommission, sectionTitle) {
    var fromEntry = asText(entryTitle);
    var fromMeta = asText(
      titleByCommission && commissionId ? titleByCommission[commissionId] : ""
    );
    var fromSection = asText(sectionTitle);
    // Prefer commission metadata when the caller only echoed the commission id.
    if (fromEntry && fromEntry !== commissionId) return fromEntry;
    if (fromMeta && fromMeta !== commissionId) return fromMeta;
    if (fromSection) return fromSection;
    return fromEntry || fromMeta || commissionId;
  }

  function buildSidebarPanelIconSvg() {
    return (
      '<svg class="lj-shell__icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<rect x="3.25" y="4.25" width="17.5" height="15.5" rx="2.25" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
      '<path d="M9 4.25v15.5" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
      "</svg>"
    );
  }

  function buildUnifiedShellChromeCss() {
    return [
      "html{height:100%}",
      "body.lj-shell-body{margin:0;padding:0;min-height:100%;height:100%;font-family:var(--learner-font-sans,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif);background:#fff;color:#1f2937;--lj-shell-toolbar-height:0px;--lj-shell-rail-width:3.5rem;overflow-x:clip}",
      "body.lj-shell-body.util-page-export--vnext{padding:0;max-width:none}",
      "body.lj-shell-body,body.lj-shell-body *{box-sizing:border-box}",
      ".lj-shell{display:grid;grid-template-columns:minmax(15rem,17.5rem) minmax(0,1fr);gap:0;min-height:100%;height:100%;min-width:0}",
      ".lj-shell--sidebar-collapsed{grid-template-columns:var(--lj-shell-rail-width) minmax(0,1fr)}",
      ".lj-shell__sidebar{display:flex;flex-direction:column;gap:0;min-width:0;height:100%;max-height:100%;overflow:hidden;padding:0;border-right:1px solid #e5e7eb;background:#f8fafc}",
      ".lj-shell--sidebar-collapsed .lj-shell__sidebar{width:var(--lj-shell-rail-width);min-width:var(--lj-shell-rail-width);max-width:var(--lj-shell-rail-width)}",
      ".lj-shell__sidebar-chrome{display:flex;align-items:flex-start;gap:.65rem;flex:0 0 auto;padding:.85rem .85rem .65rem}",
      ".lj-shell--sidebar-collapsed .lj-shell__sidebar-chrome{justify-content:center;padding:.85rem .55rem .65rem}",
      ".lj-shell__brand{margin:0;flex:1 1 auto;min-width:0;padding-top:.2rem}",
      ".lj-shell--sidebar-collapsed .lj-shell__brand{display:none}",
      ".lj-shell__brand h1{margin:0;font-size:1rem;line-height:1.35;font-weight:650;letter-spacing:-.01em;color:#0f172a}",
      ".lj-shell__review-notice{margin:.35rem 0 0;font-size:.75rem;font-weight:500;line-height:1.35;color:var(--learner-nav-muted,#64748b)}",
      ".lj-shell__icon-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:var(--learner-nav-control-size,2.25rem);height:var(--learner-nav-control-size,2.25rem);min-width:var(--learner-nav-control-size,2.25rem);min-height:var(--learner-nav-control-size,2.25rem);padding:0;border:1px solid transparent;border-radius:var(--learner-nav-radius,.55rem);background:transparent;color:#334155;cursor:pointer}",
      ".lj-shell__icon-btn:hover{background:var(--learner-nav-hover-bg,#e2e8f0);color:#0f172a}",
      ".lj-shell__icon-btn:focus-visible{outline:2px solid var(--learner-nav-focus,#2563eb);outline-offset:2px}",
      ".lj-shell__icon{display:block}",
      ".lj-shell__sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}",
      /* Skip link: first focusable; revealed only on keyboard focus. */
      ".lj-shell__skip-link{position:absolute;left:.75rem;top:.75rem;z-index:200;padding:.5rem .75rem;border:1px solid var(--learner-nav-focus,#2563eb);border-radius:var(--learner-nav-radius,.55rem);background:#fff;color:#0f172a;font:inherit;font-size:.875rem;font-weight:600;line-height:1.3;text-decoration:none;transform:translateY(-160%);transition:transform .12s ease}",
      ".lj-shell__skip-link:focus,.lj-shell__skip-link:focus-visible{transform:translateY(0);outline:2px solid var(--learner-nav-focus,#2563eb);outline-offset:2px}",
      ".lj-shell__sidebar-panel{display:flex;flex-direction:column;flex:1 1 auto;min-height:0}",
      ".lj-shell--sidebar-collapsed .lj-shell__sidebar-panel{display:none}",
      /* Reading column: left-aligned in main; main padding centres it on the viewport. */
      ".lj-shell-overview,.lj-shell-journal{width:min(100%,var(--learner-reading-width,70ch));margin:0;padding:0 0 2rem;box-sizing:border-box}",
      ".lj-shell-overview__title{margin:0 0 .75rem;font-size:1.75rem;line-height:1.25;font-weight:700;letter-spacing:-.015em;color:#0f172a}",
      ".lj-shell-overview__timing{margin:0 0 1.25rem;padding:0;border:0;background:transparent}",
      ".lj-shell-overview__duration{margin:0 0 .2rem;font-size:.875rem;font-weight:600;color:#475569}",
      ".lj-shell-overview__timing-note{margin:0;font-size:.8125rem;line-height:1.45;color:#64748b}",
      ".lj-shell-overview__run-summary{display:flex;align-items:flex-start;gap:.45rem;list-style:none;font-size:1.35rem;line-height:1.3;font-weight:700;color:#0f172a}",
      ".lj-shell-overview__run-heading{display:block;min-width:0;flex:1 1 auto}",
      ".lj-shell__phase-summary{display:flex;align-items:flex-start;gap:.35rem;list-style:none}",
      ".lj-shell__phase-summary-text{display:block;min-width:0;flex:1 1 auto}",
      ".lj-shell-overview__run-summary::-webkit-details-marker,.lj-shell__phase-summary::-webkit-details-marker{display:none}",
      ".lj-shell-overview__run-summary::before,.lj-shell__phase-summary::before{content:\"\";flex:0 0 auto;width:.55em;height:.55em;margin-top:calc((1lh - .55em) / 2);background:currentColor;clip-path:polygon(0 15%,100% 50%,0 85%)}",
      ".lj-shell-overview__run[open]>.lj-shell-overview__run-summary::before,.lj-shell__phase-disclosure[open]>.lj-shell__phase-summary::before{clip-path:polygon(15% 0,85% 0,50% 100%)}",
      ".lj-shell-overview .util-editorial-opening{margin:0 0 1.25rem}",
      ".lj-shell-overview .util-visual-asset{margin:0}",
      ".lj-shell-overview .util-visual-asset-media{margin:0}",
      ".lj-shell-overview .util-visual-asset-image{display:block;width:100%;height:auto;border-radius:.35rem}",
      ".lj-shell-overview .util-visual-asset-caption{margin:.65rem 0 0;padding-bottom:1rem;font-size:.95rem;line-height:1.45;color:#334155}",
      /* Resource titles restored for package fragments that omit util-page-header. */
      ".lj-shell__main .util-page-header{margin:0 0 1rem}",
      ".lj-shell__main .util-page-header>h1,.lj-shell__main .util-page-header>h2{margin:0;font-size:1.75rem;line-height:1.25;font-weight:700;letter-spacing:-.015em;color:#0f172a}",
      ".lj-shell-overview__body{font-size:1rem;line-height:1.65;color:#1f2937}",
      ".lj-shell-overview__body>:first-child{margin-top:0}",
      ".lj-shell-overview__body>:last-child{margin-bottom:0}",
      ".lj-shell-overview__body p{margin:0 0 1rem}",
      ".lj-shell-overview__body ul,.lj-shell-overview__body ol{margin:0 0 1rem;padding-left:1.25rem}",
      ".lj-shell-overview__body li{margin:.35rem 0}",
      ".lj-shell-overview__body h3,.lj-shell-overview__body .lj-shell-overview__heading,.lj-shell-overview__body .util-md-heading{margin:1.5rem 0 .75rem;font-size:1.25rem;line-height:1.35;font-weight:700;color:#0f172a}",
      ".lj-shell-overview__body h4,.lj-shell-overview__introduction-body h4{margin:1.25rem 0 .65rem;font-size:1.125rem;line-height:1.35;font-weight:700;color:#0f172a}",
      ".lj-shell-overview__introduction-body{margin-top:.65rem;font-size:1rem;line-height:1.65;color:#1f2937}",
      ".lj-shell-overview__introduction-body>:first-child{margin-top:0}",
      ".lj-shell-overview__introduction-body>:last-child{margin-bottom:0}",
      ".lj-shell-overview__introduction-body p{margin:0 0 1rem}",
      ".lj-shell-overview__introduction-body ul,.lj-shell-overview__introduction-body ol{margin:0 0 1rem;padding-left:1.25rem}",
      ".lj-shell-overview__introduction-body li{margin:.35rem 0}",
      ".lj-shell-overview__introduction-body h3,.lj-shell-overview__introduction-body .lj-shell-overview__heading{margin:1.5rem 0 .75rem;font-size:1.25rem;line-height:1.35;font-weight:700;color:#0f172a}",
      ".lj-shell-overview__run{margin:0;border:0;background:transparent}",
      ".lj-shell-overview__run-summary{cursor:pointer;padding:.1rem 0 .15rem}",
      ".lj-shell-overview__run-summary:focus-visible{outline:2px solid #2563eb;outline-offset:2px;border-radius:.35rem}",
      ".lj-shell-overview__run-summary .lj-shell-overview__phase-title{margin:0}",
      ".lj-shell-overview__run-panel{margin:0;padding:.35rem 0 0}",
      ".lj-shell-overview__components{list-style:none;margin:1rem 0 0;padding:0;display:grid;gap:0}",
      ".lj-shell-overview__component{margin:0;padding:1.15rem 0;border-top:1px solid #e5e7eb}",
      ".lj-shell-overview__component-title{margin:0 0 .35rem;font-size:1.25rem;line-height:1.35;font-weight:700}",
      ".lj-shell-overview__component-link{appearance:none;display:inline;padding:0;border:0;background:transparent;color:#1d4ed8;font:inherit;font-size:1.25rem;font-weight:700;line-height:1.35;text-align:left;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.16em;cursor:pointer}",
      ".lj-shell-overview__component-link:hover{color:#1e3a8a}",
      ".lj-shell-overview__component-link:focus-visible{outline:2px solid #2563eb;outline-offset:3px;border-radius:2px}",
      ".lj-shell-overview__component-duration{margin:.15rem 0 0;font-size:.875rem;font-weight:600;color:#475569}",
      ".lj-shell-overview__phase{margin:1.5rem 0 0;padding:1.1rem 0 0;border-top:1px solid #cbd5e1}",
      ".lj-shell-overview__phase-title{margin:0 0 .35rem;font-size:1.35rem;line-height:1.3;font-weight:700;color:#0f172a;overflow-wrap:anywhere}",
      ".lj-shell-overview__phase-heading{font:inherit;overflow-wrap:anywhere}",
      ".lj-shell-overview__phase-duration{margin:0 0 .25rem;font-size:.875rem;font-weight:600;color:#475569}",
      ".lj-shell-overview__phase-components{list-style:none;margin:.35rem 0 0;padding:0 0 0 .85rem}",
      ".lj-shell-overview__phase .lj-shell-overview__component{padding:.8rem 0;border-top:0}",
      ".lj-shell-overview__phase .lj-shell-overview__component+.lj-shell-overview__component{border-top:1px solid #eef2f7}",
      ".lj-shell-overview__phase .lj-shell-overview__component-title,.lj-shell-overview__phase .lj-shell-overview__component-link{font-size:1.05rem}",
      ".lj-shell__journal-nav-wrap{flex:0 0 auto;padding:.15rem .75rem .65rem;border-bottom:1px solid #e5e7eb;margin-bottom:.35rem}",
      ".lj-shell__toc-wrap{flex:1 1 auto;min-height:0;overflow:auto;padding:.15rem .75rem 1rem}",
      ".lj-shell__sidebar-footer{flex:0 0 auto;padding:.55rem .85rem .7rem;border-top:1px solid #e5e7eb;background:#f8fafc}",
      ".lj-shell__saving-info{margin:0}",
      ".lj-shell__saving-info-summary{display:inline-flex;align-items:center;gap:.4rem;cursor:pointer;list-style:none;font-size:.8125rem;font-weight:500;line-height:1.35;color:#475569;padding:.15rem 0;border-radius:4px}",
      ".lj-shell__saving-info-summary::-webkit-details-marker{display:none}",
      ".lj-shell__saving-info-summary:hover{color:#0f172a}",
      ".lj-shell__saving-info-summary:focus-visible{outline:2px solid #2563eb;outline-offset:2px;color:#0f172a}",
      ".lj-shell__saving-info-icon{flex:0 0 auto;width:14px;height:14px;color:#64748b}",
      ".lj-shell__saving-info-body{margin:.4rem 0 0;font-size:.78rem;line-height:1.45;color:#64748b}",
      ".lj-shell__toc-label{margin:0 .15rem .45rem;font-size:.7rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--learner-nav-muted,#64748b)}",
      ".lj-shell__toc-label--journal{margin-top:0}",
      ".lj-shell__toc{list-style:none;margin:0;padding:0;display:grid;gap:.2rem}",
      ".lj-shell-journal__title{margin:0 0 1rem;font-size:1.75rem;line-height:1.25;font-weight:700;letter-spacing:-.015em;color:#0f172a}",
      ".lj-shell-journal__empty{margin:0;font-size:1rem;line-height:1.65;color:#475569}",
      ".lj-shell-journal__entries{list-style:none;margin:0;padding:0;display:grid;gap:1.75rem}",
      ".lj-shell-journal__entry{margin:0;padding:0}",
      ".lj-shell-journal__entry-title{margin:0 0 .65rem;font-size:1.25rem;line-height:1.35;font-weight:700;color:#0f172a}",
      ".lj-shell-journal__framing{font-size:1rem;line-height:1.65;color:#1f2937}",
      ".lj-shell-journal__framing>:first-child{margin-top:0}",
      ".lj-shell-journal__framing>:last-child{margin-bottom:0}",
      ".lj-shell-journal__framing p{margin:0 0 1rem}",
      ".lj-shell-journal__framing ul,.lj-shell-journal__framing ol{margin:0 0 1rem;padding-left:1.25rem}",
      ".lj-shell-journal__framing li{margin:.35rem 0}",
      ".lj-shell-journal__artefact{margin:.85rem 0 0;padding:1rem 1.1rem;border:1px solid #cbd5e1;border-left:4px solid #94a3b8;border-radius:8px;background:#f1f5f9;max-width:100%;box-sizing:border-box}",
      ".lj-shell-journal__artefact--resolved{border-left-color:#64748b;background:#f8fafc}",
      ".lj-shell-journal__artefact-note,.lj-shell-journal__artefact-missing{margin:0 0 .75rem;font-size:.95rem;line-height:1.5;color:#475569}",
      ".lj-shell-journal__artefact--missing .lj-shell-journal__artefact-missing,.lj-shell-journal__artefact--undeclared .lj-shell-journal__artefact-missing,.lj-shell-journal__artefact--unavailable .lj-shell-journal__artefact-missing{margin:0}",
      ".lj-shell-journal__artefact-body{max-height:min(40vh,22rem);overflow:auto;padding:.75rem .85rem;border-radius:6px;background:#fff;border:1px solid #e2e8f0;max-width:100%;box-sizing:border-box}",
      ".lj-shell-journal__artefact-body:focus-visible{outline:2px solid var(--learner-nav-focus,#2563eb);outline-offset:2px}",
      ".lj-shell-journal__artefact-text{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;font:inherit;font-size:.95rem;line-height:1.55;color:#0f172a}",
      ".lj-shell__toc-link{display:block;width:100%;text-align:left;padding:.5rem .6rem;border:0;border-radius:var(--learner-nav-radius,.55rem);background:transparent;color:var(--learner-nav-text,#0f172a);font:inherit;font-size:var(--learner-nav-font-size,.875rem);line-height:1.35;cursor:pointer}",
      ".lj-shell__toc-link:hover{background:var(--learner-nav-hover-bg,#e2e8f0)}",
      ".lj-shell__toc-link:focus-visible{outline:2px solid var(--learner-nav-focus,#2563eb);outline-offset:2px}",
      ".lj-shell__toc-link[aria-current=\"page\"],.lj-shell__toc-link[aria-current=\"page\"]:hover{background:var(--learner-nav-active-bg,#dbeafe);font-weight:600}",
      ".lj-shell__phase{margin:.45rem 0 .15rem}",
      ".lj-shell__phase-disclosure{border:0;background:transparent}",
      ".lj-shell__phase-summary{cursor:pointer;padding:.4rem .2rem .35rem 0;font-size:.8125rem;font-weight:650;line-height:1.35;color:#0f172a;overflow-wrap:anywhere}",
      ".lj-shell__phase-heading{font:inherit;overflow-wrap:anywhere}",
      ".lj-shell__phase-summary:focus-visible{outline:2px solid var(--learner-nav-focus,#2563eb);outline-offset:2px;border-radius:.35rem}",
      ".lj-shell__phase-disclosure[open]>.lj-shell__phase-items{display:grid;gap:.1rem}",
      ".lj-shell__phase-items{list-style:none;margin:0;padding:0 0 .2rem .7rem}",
      ".lj-shell__toc-pending{display:block;margin:.15rem 0 0;font-size:.75rem;font-weight:500;color:var(--learner-nav-muted,#64748b)}",
      ".lj-shell-overview__pending{margin:.2rem 0 .35rem;font-size:.8rem;font-weight:500;color:var(--learner-nav-muted,#64748b)}",
      ".lj-shell-pending{max-width:42rem;margin:0;padding:0;border:0;background:transparent;color:#1f2933}",
      ".lj-shell-pending__title{margin:0 0 .4rem;font-size:1.55rem;line-height:1.25;overflow-wrap:anywhere}",
      ".lj-shell-pending__duration{margin:0 0 .85rem;color:#475569;font-size:.95rem}",
      ".lj-shell-pending__introduction{margin:0 0 1rem}",
      ".lj-shell-pending__introduction>*:first-child{margin-top:0}",
      ".lj-shell-pending__note{margin:1rem 0 0;padding:0;background:transparent;border:0;color:var(--learner-nav-muted,#64748b)}",
      ".lj-shell__toc-link-count{font-weight:600}",
      ".lj-shell__workspace{position:relative;display:flex;flex-direction:column;min-width:0;min-height:0;height:100%;overflow-x:auto;overflow-y:auto}",
      /* Prose inset: place 70ch at viewport centre when space allows; never under sidebar. */
      ".lj-shell__main{--lj-shell-prose-inset:max(var(--learner-page-gutter,1rem),calc((100vw - var(--learner-reading-width,70ch)) / 2 - var(--lj-shell-sidebar-occupied,0px)));padding:1.25rem var(--learner-page-gutter,1rem) 3rem var(--lj-shell-prose-inset);min-width:0;scroll-margin-top:1rem;container-type:inline-size;container-name:lj-shell-main}",
      ".lj-shell__main:focus{outline:none}",
      ".lj-shell__main:focus-visible{outline:2px solid var(--learner-nav-focus,#2563eb);outline-offset:3px}",
      ".lj-shell__main [data-lj-resource-title]:focus:not(:focus-visible),.lj-shell__main [tabindex=\"-1\"]:focus:not(:focus-visible){outline:none}",
      ".lj-shell__main [data-lj-resource-title]:focus-visible,.lj-shell__main [tabindex=\"-1\"]:focus-visible{outline:2px solid var(--learner-nav-focus,#2563eb);outline-offset:3px}",
      "body.lj-shell-body .util-learner-page{width:min(100%,var(--learner-reading-width,70ch));margin-inline:0}",
      /* Ordinary wide materials stay in the reading measure. Table-entry workspaces default
         to the reading measure; progressive expansion uses the main content box cap. */
      "body.lj-shell-body .util-learner-renderer-vnext .util-learner-table-breakout:not(.util-learner-table-workspace),body.lj-shell-body .util-learner-renderer-vnext .util-material-table-block,body.lj-shell-body .util-learner-renderer-vnext .util-exposition-table-breakout{width:100%;max-width:var(--learner-reading-width,70ch);min-width:0;margin-left:0;margin-right:0;box-sizing:border-box}",
      "body.lj-shell-body .util-learner-renderer-vnext .util-learner-table-workspace.util-learner-table-breakout{width:100%;max-width:var(--learner-reading-width,70ch);min-width:0;margin-left:0;margin-right:0;left:auto;transform:none;box-sizing:border-box}",
      "body.lj-shell-body .util-learner-renderer-vnext .util-learner-table-workspace.util-learner-table-breakout[data-table-workspace-layout=\"expanded\"]{width:min(var(--table-workspace-breakout-width,100cqi),100cqi);max-width:min(var(--table-workspace-breakout-width,100cqi),100cqi);left:auto;transform:none}",
      "body.lj-shell-body .util-learner-renderer-vnext .util-table-scroll,body.lj-shell-body .util-learner-renderer-vnext .util-exposition-table-scroll{display:block;max-width:100%;min-width:0;overflow-x:auto;-webkit-overflow-scrolling:touch}",
      "body.lj-shell-body .util-journey-nav{top:var(--lj-shell-toolbar-height,0px);z-index:35;background:#fff}",
      "body.lj-shell-body [data-journey-section]{scroll-margin-top:calc(var(--learner-sticky-nav-height,7.5rem) + .5rem)}",
      ".lj-shell__live{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}",
      ".lj-shell__templates{display:none}",
      ".lj-artefact-ref-host{margin:0 0 var(--learner-space-4,1.5rem)}",
      ".lj-artefact-signpost{margin:0 0 var(--learner-space-3,1rem);padding:0;border:0;background:transparent}",
      ".lj-artefact-signpost p{margin:0;font-size:.8125rem;line-height:1.45;color:#64748b}",
      ".lj-artefact-signpost__more{margin-top:.25rem;font-size:.8125rem;line-height:1.45;color:#64748b}",
      ".lj-artefact-signpost__more summary{cursor:pointer;color:#475569;font-weight:500}",
      ".lj-artefact-signpost__more p{margin:.25rem 0 0}",
      ".lj-artefact-ref{margin:0 0 var(--learner-space-4,1.5rem);padding:1rem 1.1rem;border:1px solid #cbd5e1;border-left:4px solid #64748b;border-radius:8px;background:#f8fafc}",
      ".lj-artefact-ref--missing{border-left-color:#94a3b8;background:#f1f5f9}",
      ".lj-artefact-ref__label{margin:0 0 .35rem;font-size:1rem;line-height:1.35;font-weight:700;color:#0f172a}",
      ".lj-artefact-ref__note,.lj-artefact-ref__missing,.lj-artefact-ref__fallback{margin:0 0 .75rem;font-size:.9rem;line-height:1.5;color:#475569}",
      ".lj-artefact-ref__body{max-height:min(40vh,22rem);overflow:auto;padding:.75rem .85rem;border-radius:6px;background:#fff;border:1px solid #e2e8f0}",
      ".lj-artefact-ref__body:focus-visible{outline:2px solid var(--learner-nav-focus,#2563eb);outline-offset:2px}",
      ".lj-artefact-ref__text{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:.95rem;line-height:1.55;color:#0f172a}",
      "@media (max-width:860px){.lj-shell{grid-template-columns:1fr;height:auto;min-height:100%}.lj-shell:not(.lj-shell--sidebar-collapsed) .lj-shell__sidebar{height:auto;max-height:min(70vh,24rem);border-right:0;border-bottom:1px solid #e5e7eb}.lj-shell--sidebar-collapsed{grid-template-columns:var(--lj-shell-rail-width) minmax(0,1fr);height:100%;min-height:100%}.lj-shell--sidebar-collapsed .lj-shell__sidebar{height:100%;max-height:none;border-right:1px solid #e5e7eb;border-bottom:0}.lj-shell__workspace{height:auto;min-height:60vh}.lj-shell--sidebar-collapsed .lj-shell__workspace{height:100%;min-height:0}}"
    ].join("");
  }

  function resolveArtefactContractMod() {
    if (typeof require === "function") {
      try {
        return require("./learner-renderer-vnext/learner-artefact-contract.js");
      } catch (_err) {}
    }
    if (root && root.PRISM_LEARNER_RENDERER_VNEXT) {
      return root.PRISM_LEARNER_RENDERER_VNEXT;
    }
    return null;
  }

  function enrichArtefactContract(contract, sequence) {
    var mod = resolveArtefactContractMod();
    var normalized =
      mod && typeof mod.normalizeArtefactContract === "function"
        ? mod.normalizeArtefactContract(contract)
        : { produces: [], references: [] };
    var byCommission = Object.create(null);
    (Array.isArray(sequence) ? sequence : []).forEach(function (row) {
      if (!row) return;
      byCommission[asText(row.commissionId)] = asText(row.pageKey);
    });
    normalized.produces = normalized.produces.map(function (row) {
      var next = Object.assign({}, row);
      if (!next.pageKey && byCommission[next.commissionId]) {
        next.pageKey = byCommission[next.commissionId];
      }
      return next;
    });
    return normalized;
  }

  function decodeBasicHtmlEntities(value) {
    return String(value == null ? "" : value)
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, "&");
  }

  /**
   * Bake unified retention help into static resource HTML.
   * Prefers applyContextualHandoffGuidanceToHtml when available (Node / rebuilt
   * browser API). Falls back to applyContextualHandoffGuidance with a tiny DOM
   * shim so browser exports still bake when the page runtime predates ToHtml.
   */
  function bakeUnifiedRetentionHelpIntoHtml(html, options, artefactApi) {
    var source = String(html == null ? "" : html);
    if (!source) {
      return { ok: false, reason: "missing-html", rewritten: 0, html: source };
    }
    var api = artefactApi || resolveArtefactContractMod();
    var opts = options && typeof options === "object" ? options : {};
    if (api && typeof api.applyContextualHandoffGuidanceToHtml === "function") {
      var guided = api.applyContextualHandoffGuidanceToHtml(source, opts);
      if (guided && guided.html != null) return guided;
    }
    if (!api || typeof api.applyContextualHandoffGuidance !== "function") {
      return { ok: false, reason: "guidance-api-unavailable", rewritten: 0, html: source };
    }

    var nodes = [];
    source.replace(
      /<(p|div|span)\b([^>]*\bdata-assessment-output-help\b[^>]*)>([\s\S]*?)<\/\1>/gi,
      function (_match, tag, attrs, body) {
        nodes.push({
          tag: tag,
          attrs: String(attrs || ""),
          textContent: decodeBasicHtmlEntities(body),
          setAttribute: function (name, value) {
            var key = String(name || "");
            var next = String(value == null ? "" : value);
            if (key === "data-assessment-output-delivery") {
              if (/\bdata-assessment-output-delivery\s*=/.test(this.attrs)) {
                this.attrs = this.attrs.replace(
                  /\bdata-assessment-output-delivery\s*=\s*(["'])[\s\S]*?\1/i,
                  "data-assessment-output-delivery=$1" + next + "$1"
                );
              } else {
                this.attrs += ' data-assessment-output-delivery="' + next + '"';
              }
            }
          }
        });
        return _match;
      }
    );
    if (!nodes.length) {
      return { ok: true, rewritten: 0, html: source, skipped: "no-help-nodes" };
    }

    var root = {
      querySelectorAll: function (selector) {
        return selector === "[data-assessment-output-help]" ? nodes : [];
      }
    };
    var result = api.applyContextualHandoffGuidance(root, opts) || {};
    if (result.skipped) {
      return {
        ok: true,
        rewritten: 0,
        skipped: result.skipped,
        html: source
      };
    }

    var index = 0;
    var out = source.replace(
      /<(p|div|span)\b([^>]*\bdata-assessment-output-help\b[^>]*)>([\s\S]*?)<\/\1>/gi,
      function (_match, tag) {
        var node = nodes[index++];
        if (!node) return _match;
        return (
          "<" +
          tag +
          node.attrs +
          ">" +
          escapeHtml(node.textContent) +
          "</" +
          tag +
          ">"
        );
      }
    );
    return {
      ok: true,
      rewritten: result.rewritten || 0,
      consumer: !!result.consumer,
      producer: !!result.producer,
      journalListed: !!result.journalListed,
      systemOwnedOnly: true,
      html: out,
      via: "applyContextualHandoffGuidance"
    };
  }

  function buildShellControllerScript() {
    return (
      "(function(){" +
      "var api=window.PRISM_LEARNER_RENDERER_VNEXT;" +
      "if(!api||typeof api.mountLearnerResource!=='function'){console.error('PRISM unified shell: mount API missing');return;}" +
      "var manifestEl=document.getElementById('lj-shell-manifest');" +
      "if(!manifestEl)return;" +
      "var resources=[];" +
      "try{resources=JSON.parse(manifestEl.textContent||'[]');}catch(e){return;}" +
      "if(!resources.length)return;" +
      "var artefactContract={produces:[],references:[]};" +
      "var contractEl=document.getElementById('lj-shell-artefact-contract');" +
      "if(contractEl){try{artefactContract=JSON.parse(contractEl.textContent||'{}');}catch(e){}}" +
      "if(typeof api.normalizeArtefactContract==='function'){artefactContract=api.normalizeArtefactContract(artefactContract);}" +
      "var journalSpec=null;" +
      "var journalSpecEl=document.getElementById('lj-shell-journal-spec');" +
      "if(journalSpecEl){try{journalSpec=JSON.parse(journalSpecEl.textContent||'null');}catch(e){journalSpec=null;}}" +
      "var journeyKey='';" +
      "var journeyKeyEl=document.getElementById('lj-shell-journey-key');" +
      "if(journeyKeyEl){try{var jk=JSON.parse(journeyKeyEl.textContent||'{}');journeyKey=String((jk&&jk.journeyKey)||'');}catch(e){}}" +
      "if(!journeyKey&&document.body)journeyKey=document.body.getAttribute('data-lj-journey-key')||'';" +
      "var journalResourceRows=resources.filter(function(row){return row&&row.kind!=='overview'&&row.kind!=='journal'&&row.kind!=='pending';});" +
      "var journalNotifyTimer=0;" +
      "function journalNotifyOpts(){return{contract:artefactContract,journalSpec:journalSpec,resources:journalResourceRows,journeyKey:journeyKey};}" +
      "function syncJournalNotificationBadge(){" +
      "var btn=document.querySelector('[data-lj-journal-nav=\"true\"]');" +
      "if(!btn||!journalSpec||typeof api.evaluateJournalNotifications!=='function')return null;" +
      "var evaluation=api.evaluateJournalNotifications(journalNotifyOpts());" +
      "var count=evaluation&&evaluation.count?evaluation.count:0;" +
      "var title=btn.getAttribute('data-lj-journal-title')||btn.textContent||'Learning Journal';" +
      "var textEl=btn.querySelector('.lj-shell__toc-link-text');" +
      "var countEl=btn.querySelector('[data-lj-journal-count]');" +
      "if(textEl)textEl.textContent=title;" +
      "if(count>0){" +
      "if(countEl){countEl.hidden=false;countEl.textContent=' ('+count+')';countEl.setAttribute('aria-hidden','true');}" +
      "btn.setAttribute('aria-label',title+', '+count+(count===1?' unacknowledged update':' unacknowledged updates'));" +
      "}else{" +
      "if(countEl){countEl.hidden=true;countEl.textContent='';countEl.removeAttribute('aria-hidden');}" +
      "btn.setAttribute('aria-label',title);" +
      "}" +
      "window.__PRISM_LJ_JOURNAL_NOTIFY__=evaluation;" +
      "return evaluation;" +
      "}" +
      "function scheduleJournalNotificationRefresh(){" +
      "if(!journalSpec)return;" +
      "if(journalNotifyTimer)clearTimeout(journalNotifyTimer);" +
      "journalNotifyTimer=setTimeout(function(){journalNotifyTimer=0;syncJournalNotificationBadge();},450);" +
      "}" +
      "var shellRoot=document.querySelector('.lj-shell');" +
      "var sidebar=document.getElementById('lj-shell-sidebar');" +
      "var sidebarPanel=document.getElementById('lj-shell-toc-panel');" +
      "var sidebarToggle=document.getElementById('lj-shell-sidebar-toggle');" +
      "var sidebarBrand=document.querySelector('.lj-shell__brand');" +
      "var main=document.getElementById('lj-shell-main');" +
      "var live=document.getElementById('lj-shell-live');" +
      "var handle=null;" +
      "var currentId=null;" +
      "var mountCount=0;" +
      "var mathTypesetGen=0;" +
      "var SIDEBAR_STORAGE_KEY='prism:lj-shell:sidebar-state';" +
      "var NARROW_MQ=window.matchMedia('(max-width: 860px)');" +
      "var layoutRaf=0;" +
      "function findResource(id){for(var i=0;i<resources.length;i++){if(resources[i].commissionId===id)return resources[i];}return null;}" +
      "function bumpMathTypesetGen(){mathTypesetGen+=1;window.__PRISM_LJ_MATH_TYPESET_GEN__=mathTypesetGen;return mathTypesetGen;}" +
      "function hideMathVirtualKeyboard(){try{if(window.mathVirtualKeyboard&&typeof window.mathVirtualKeyboard.hide==='function')window.mathVirtualKeyboard.hide();}catch(e){}}" +
      "function waitForMathJax(cb,attempt){attempt=attempt||0;if(window.MathJax&&typeof window.MathJax.typesetPromise==='function'){cb();return;}if(attempt>100)return;setTimeout(function(){waitForMathJax(cb,attempt+1);},50);}" +
      "function typesetMountedMath(root){" +
      "if(!root)return;" +
      "if(!document.getElementById('" +
      MATHJAX_EXPORT_LOADER_ID +
      "')&&!document.querySelector('[data-lj-mathjax=\"true\"]'))return;" +
      "var gen=bumpMathTypesetGen();" +
      "waitForMathJax(function(){" +
      "if(gen!==mathTypesetGen)return;" +
      "if(!root.isConnected)return;" +
      "try{if(typeof window.MathJax.typesetClear==='function')window.MathJax.typesetClear([root]);}catch(e){}" +
      "window.MathJax.typesetPromise([root]).then(function(){}).catch(function(){});" +
      "});" +
      "}" +
      "function ensureMathLiveEnhanced(mountHandle){" +
      "if(!mountHandle||!mountHandle.ok||!mountHandle.root)return;" +
      "if(!window.MathLive||!window.MathLive.MathfieldElement)return;" +
      "if(mountHandle.mathEntry&&mountHandle.mathEntry.mode==='enhanced')return;" +
      "if(!mountHandle.root.querySelector||!mountHandle.root.querySelector('[data-input-modality=\"math\"]'))return;" +
      "if(typeof api.disposeMathEntryRuntime==='function')api.disposeMathEntryRuntime(mountHandle.root);" +
      "if(typeof api.installMathEntryRuntime==='function'){" +
      "mountHandle.mathEntry=api.installMathEntryRuntime(mountHandle.root);" +
      "}" +
      "}" +
      "function isOverview(entry){return !!(entry&&(entry.kind==='overview'||entry.commissionId==='" +
      OVERVIEW_NAV_ID +
      "'));}" +
      "function isJournal(entry){return !!(entry&&(entry.kind==='journal'||entry.commissionId==='" +
      JOURNAL_NAV_ID +
      "'));}" +
      "function isPendingExperience(entry){return !!(entry&&entry.kind==='pending');}" +
      "function isShellOwnedView(entry){return isOverview(entry)||isJournal(entry)||isPendingExperience(entry);}" +
      "function templateHtml(id){var tpl=document.getElementById('lj-resource-'+id);return tpl?tpl.innerHTML:'';}" +
      "function readStoredSidebarState(){try{var raw=sessionStorage.getItem(SIDEBAR_STORAGE_KEY);if(raw==='expanded'||raw==='collapsed')return raw;}catch(e){}return null;}" +
      "function writeStoredSidebarState(state){try{sessionStorage.setItem(SIDEBAR_STORAGE_KEY,state);}catch(e){}}" +
      "var disclosurePreferenceKey='';" +
      "try{disclosurePreferenceKey=document.body&&document.body.getAttribute('data-lj-disclosure-preference')||'';}catch(e){}" +
      "var restoringPhaseRuns=false;" +
      "function phaseDisclosureStorageKey(surface){return 'prism:lj-shell:phase-disclosure:'+disclosurePreferenceKey+':'+surface;}" +
      "function readPhaseDisclosure(surface){" +
      "if(!disclosurePreferenceKey)return null;" +
      "try{" +
      "var raw=localStorage.getItem(phaseDisclosureStorageKey(surface));" +
      "if(!raw)return null;" +
      "var parsed=JSON.parse(raw);" +
      "if(!parsed||parsed.v!==1||!parsed.runs||typeof parsed.runs!=='object'||Array.isArray(parsed.runs))return null;" +
      "return parsed.runs;" +
      "}catch(e){return null;}" +
      "}" +
      "function phaseDisclosureNodes(root,surface){" +
      "if(!root||!root.querySelectorAll)return [];" +
      "return root.querySelectorAll(surface==='overview'?'details[data-lj-phase-run]':'details[data-lj-phase-group]');" +
      "}" +
      "function writePhaseDisclosure(surface,root){" +
      "if(!disclosurePreferenceKey||restoringPhaseRuns)return;" +
      "var nodes=phaseDisclosureNodes(root,surface);" +
      "var runs={};" +
      "for(var i=0;i<nodes.length;i++){" +
      "var id=nodes[i].getAttribute(surface==='overview'?'data-lj-phase-run':'data-lj-phase-group');" +
      "if(id)runs[id]=!!nodes[i].open;" +
      "}" +
      "try{localStorage.setItem(phaseDisclosureStorageKey(surface),JSON.stringify({v:1,runs:runs}));}catch(e){}" +
      "}" +
      "function applyPhaseDisclosure(surface,root){" +
      "var stored=readPhaseDisclosure(surface);" +
      "if(!stored)return;" +
      "var nodes=phaseDisclosureNodes(root,surface);" +
      "var attr=surface==='overview'?'data-lj-phase-run':'data-lj-phase-group';" +
      "restoringPhaseRuns=true;" +
      "try{" +
      "for(var i=0;i<nodes.length;i++){" +
      "var id=nodes[i].getAttribute(attr);" +
      "if(!id||!Object.prototype.hasOwnProperty.call(stored,id))continue;" +
      "if(stored[id]===true||stored[id]===false)nodes[i].open=stored[id];" +
      "}" +
      "}finally{restoringPhaseRuns=false;}" +
      "}" +
      "function defaultSidebarCollapsed(){return !!(NARROW_MQ&&NARROW_MQ.matches);}" +
      "function measureSidebarOccupied(){" +
      "if(!sidebar||!main)return 0;" +
      "var s=sidebar.getBoundingClientRect();" +
      "var m=main.getBoundingClientRect();" +
      // Side-by-side only: sidebar ends at/before main left. Stacked (narrow) counts as 0.
      "if(s.width>0&&s.right<=m.left+1)return Math.round(s.width);" +
      "return 0;" +
      "}" +
      "function syncShellLayoutMetrics(){" +
      "document.documentElement.style.setProperty('--lj-shell-toolbar-height','0px');" +
      "var occupied=measureSidebarOccupied();" +
      "var occupiedCss=occupied+'px';" +
      "document.documentElement.style.setProperty('--lj-shell-sidebar-occupied',occupiedCss);" +
      "if(document.body)document.body.style.setProperty('--lj-shell-sidebar-occupied',occupiedCss);" +
      "var contentWidth=main?Math.round(main.clientWidth||0):0;" +
      "window.dispatchEvent(new CustomEvent('prism:lj-shell-layout',{detail:{toolbarHeight:0,contentWidth:contentWidth,sidebarOccupied:occupied}}));" +
      "}" +
      "function scheduleShellLayoutMetrics(){" +
      "if(layoutRaf)return;" +
      "layoutRaf=window.requestAnimationFrame(function(){layoutRaf=0;syncShellLayoutMetrics();});" +
      "}" +
      "function setToggleLabels(collapsed){" +
      "var label=collapsed?'Show journey contents':'Hide journey contents';" +
      "if(!sidebarToggle)return;" +
      "sidebarToggle.setAttribute('aria-expanded',collapsed?'false':'true');" +
      "sidebarToggle.setAttribute('aria-label',label);" +
      "sidebarToggle.setAttribute('title',label);" +
      "var sr=sidebarToggle.querySelector('.lj-shell__sr-only');" +
      "if(sr)sr.textContent=label;" +
      "}" +
      "function applySidebarCollapsed(collapsed,opts){" +
      "opts=opts||{};" +
      "if(!shellRoot)return;" +
      "shellRoot.classList.toggle('lj-shell--sidebar-collapsed',!!collapsed);" +
      "if(sidebar)sidebar.setAttribute('data-lj-sidebar-state',collapsed?'collapsed':'expanded');" +
      "if(sidebarBrand){" +
      "if(collapsed){sidebarBrand.setAttribute('hidden','');sidebarBrand.setAttribute('aria-hidden','true');}" +
      "else{sidebarBrand.removeAttribute('hidden');sidebarBrand.removeAttribute('aria-hidden');}" +
      "}" +
      "if(sidebarPanel){" +
      "if(collapsed){sidebarPanel.setAttribute('hidden','');sidebarPanel.setAttribute('inert','');}" +
      "else{sidebarPanel.removeAttribute('hidden');sidebarPanel.removeAttribute('inert');}" +
      "}" +
      "setToggleLabels(!!collapsed);" +
      "if(opts.persist)writeStoredSidebarState(collapsed?'collapsed':'expanded');" +
      "scheduleShellLayoutMetrics();" +
      "if(opts.focus==='toggle'&&sidebarToggle){try{sidebarToggle.focus();}catch(e){}}" +
      "if(opts.focus==='panel'&&sidebarPanel){" +
      "var first=sidebarPanel.querySelector('[data-lj-nav-id],button,a,[tabindex]:not([tabindex=\"-1\"])');" +
      "if(first){try{first.focus();}catch(e){}}" +
      "}" +
      "}" +
      "function resolveInitialSidebarCollapsed(){" +
      "var stored=readStoredSidebarState();" +
      "if(stored==='collapsed')return true;" +
      "if(stored==='expanded')return false;" +
      "return defaultSidebarCollapsed();" +
      "}" +
      "function setNavState(id){" +
      "var links=document.querySelectorAll('[data-lj-nav-id]');" +
      "for(var i=0;i<links.length;i++){" +
      "var active=links[i].getAttribute('data-lj-nav-id')===id;" +
      "if(active)links[i].setAttribute('aria-current','page');else links[i].removeAttribute('aria-current');" +
      "}" +
      "scheduleShellLayoutMetrics();" +
      "}" +
      "function announce(title){if(!live)return;live.textContent='';setTimeout(function(){live.textContent='Now showing: '+title;},40);}" +
      "function focusResource(opts){" +
      "opts=opts||{};" +
      "if(!main)return;" +
      "var preventScroll=opts.preventScroll!==false;" +
      "var focusOpts={preventScroll:!!preventScroll};" +
      "var heading=main.querySelector('[data-lj-resource-title], h2, h1');" +
      "if(heading){if(!heading.hasAttribute('tabindex'))heading.setAttribute('tabindex','-1');try{heading.focus(focusOpts);}catch(e){try{heading.focus();}catch(e2){}}return;}" +
      "main.setAttribute('tabindex','-1');try{main.focus(focusOpts);}catch(e){try{main.focus();}catch(e2){}}" +
      "}" +
      "function activateSkipToMain(event){" +
      "if(event){event.preventDefault();}" +
      "focusResource({preventScroll:false});" +
      "}" +
      "function expandPhaseGroup(id){" +
      "if(!id||!sidebarPanel)return;" +
      "var links=sidebarPanel.querySelectorAll('[data-lj-nav-id]');" +
      "for(var gi=0;gi<links.length;gi++){" +
      "if(links[gi].getAttribute('data-lj-nav-id')!==id)continue;" +
      "var group=links[gi].closest?links[gi].closest('details[data-lj-phase-group]'):null;" +
      "if(group)group.open=true;" +
      "}" +
      "}" +
      "function showResource(id,opts){" +
      "opts=opts||{};" +
      "expandPhaseGroup(id);" +
      "var entry=findResource(id);if(!entry)return;" +
      "var alreadyShowing=id===currentId&&(isShellOwnedView(entry)||(handle&&handle.ok));" +
      // Remount journal even when already showing so saved-draft changes appear.
      "if(alreadyShowing&&!isJournal(entry)){if(!opts.skipFocus)focusResource();scheduleShellLayoutMetrics();return;}" +
      "if(handle&&typeof handle.unmount==='function'){bumpMathTypesetGen();hideMathVirtualKeyboard();handle.unmount();handle=null;}" +
      "else{bumpMathTypesetGen();}" +
      "var artefactInject=null;" +
      "var journalPopulate=null;" +
      "if(isShellOwnedView(entry)){" +
      "main.innerHTML=templateHtml(id);" +
      "if(isOverview(entry))applyPhaseDisclosure('overview',main);" +
      "if(isJournal(entry)&&typeof api.populateLearningJournal==='function'){" +
      "journalPopulate=api.populateLearningJournal(main,{contract:artefactContract,journalSpec:journalSpec,resources:journalResourceRows});" +
      "if(typeof api.acknowledgeJournalNotifications==='function'){" +
      "api.acknowledgeJournalNotifications(journalNotifyOpts());" +
      "}" +
      "}" +
      "window.__PRISM_LJ_SHELL__={currentId:id,mountCount:mountCount,handle:null,kind:isJournal(entry)?'journal':(isPendingExperience(entry)?'pending':'overview'),artefactInject:null,journalPopulate:journalPopulate};" +
      "typesetMountedMath(main);" +
      "}else{" +
      "var html=templateHtml(id);" +
      "var mountOpts={html:html};" +
      "if(entry.pageKey)mountOpts.pageKey=entry.pageKey;" +
      "handle=api.mountLearnerResource(main,mountOpts);" +
      "mountCount+=1;" +
      "ensureMathLiveEnhanced(handle);" +
      "if(handle&&handle.ok&&handle.root&&typeof api.injectArtefactReferences==='function'){" +
      "artefactInject=api.injectArtefactReferences(handle.root,{contract:artefactContract,commissionId:id,journalSpec:journalSpec,includeProducerSignpost:false,resources:resources.filter(function(row){return row&&row.kind!=='overview'&&row.kind!=='journal';})});" +
      "}" +
      "if(handle&&handle.ok&&handle.root){typesetMountedMath(handle.root);}" +
      "window.__PRISM_LJ_SHELL__={currentId:id,mountCount:mountCount,handle:handle,artefactInject:artefactInject,mathEntryMode:handle&&handle.mathEntry?handle.mathEntry.mode:null};" +
      "}" +
      "currentId=id;" +
      "setNavState(id);" +
      "var hash='#'+encodeURIComponent(id);" +
      "if(location.hash!==hash){try{history.replaceState(null,'',hash);}catch(e){location.hash=hash;}}" +
      "if(!opts.skipAnnounce)announce(entry.title);" +
      "if(!opts.skipFocus)focusResource();" +
      "syncJournalNotificationBadge();" +
      "scheduleShellLayoutMetrics();" +
      "}" +
      "function initialId(){" +
      "var raw=(location.hash||'').replace(/^#/,'');" +
      "if(raw){try{raw=decodeURIComponent(raw);}catch(e){}" +
      "if(findResource(raw))return raw;}" +
      "return resources[0].commissionId;" +
      "}" +
      "function toggleSidebar(forceCollapsed,focusTarget){" +
      "var currentlyCollapsed=shellRoot.classList.contains('lj-shell--sidebar-collapsed');" +
      "var collapsed=typeof forceCollapsed==='boolean'?forceCollapsed:!currentlyCollapsed;" +
      "applySidebarCollapsed(collapsed,{persist:true,focus:focusTarget||(collapsed?'toggle':'panel')});" +
      "}" +
      "document.addEventListener('click',function(event){" +
      "var skip=event.target&&event.target.closest?event.target.closest('[data-lj-skip-main]'):null;" +
      "if(skip){activateSkipToMain(event);return;}" +
      "var btn=event.target&&event.target.closest?event.target.closest('[data-lj-nav-id]'):null;" +
      "if(!btn)return;" +
      "event.preventDefault();" +
      "showResource(btn.getAttribute('data-lj-nav-id'));" +
      "});" +
      "if(sidebarToggle)sidebarToggle.addEventListener('click',function(){" +
      "var collapsed=shellRoot.classList.contains('lj-shell--sidebar-collapsed');" +
      "toggleSidebar(!collapsed,collapsed?'panel':'toggle');" +
      "});" +
      "document.addEventListener('keydown',function(event){" +
      "if(event.key!=='Escape')return;" +
      "if(!shellRoot||shellRoot.classList.contains('lj-shell--sidebar-collapsed'))return;" +
      "if(!sidebar||!sidebar.contains(document.activeElement))return;" +
      "event.preventDefault();" +
      "toggleSidebar(true,'toggle');" +
      "});" +
      "if(NARROW_MQ&&typeof NARROW_MQ.addEventListener==='function'){" +
      "NARROW_MQ.addEventListener('change',function(){" +
      "if(readStoredSidebarState()){scheduleShellLayoutMetrics();return;}" +
      "applySidebarCollapsed(defaultSidebarCollapsed(),{persist:false});" +
      "});" +
      "}else if(NARROW_MQ&&typeof NARROW_MQ.addListener==='function'){" +
      "NARROW_MQ.addListener(function(){" +
      "if(readStoredSidebarState()){scheduleShellLayoutMetrics();return;}" +
      "applySidebarCollapsed(defaultSidebarCollapsed(),{persist:false});" +
      "});" +
      "}" +
      "window.addEventListener('resize',scheduleShellLayoutMetrics);" +
      "window.addEventListener('hashchange',function(){" +
      "var raw=(location.hash||'').replace(/^#/,'');" +
      "try{raw=decodeURIComponent(raw);}catch(e){}" +
      "if(findResource(raw))showResource(raw,{skipAnnounce:false});" +
      "});" +
      "applySidebarCollapsed(resolveInitialSidebarCollapsed(),{persist:false});" +
      "applyPhaseDisclosure('toc',sidebarPanel);" +
      "document.addEventListener('toggle',function(event){" +
      "if(restoringPhaseRuns)return;" +
      "var node=event.target;" +
      "if(!node||!node.getAttribute)return;" +
      "if(node.getAttribute('data-lj-phase-group')&&sidebarPanel&&sidebarPanel.contains(node)){writePhaseDisclosure('toc',sidebarPanel);return;}" +
      "if(node.getAttribute('data-lj-phase-run')&&main&&main.contains(node))writePhaseDisclosure('overview',main);" +
      "},true);" +
      "showResource(initialId(),{skipFocus:true});" +
      "scheduleShellLayoutMetrics();" +
      "syncJournalNotificationBadge();" +
      "document.addEventListener('prism:learner-workspace-change',scheduleJournalNotificationRefresh);" +
      "document.addEventListener('prism:learner-draft-saved',syncJournalNotificationBadge);" +
      "window.addEventListener('storage',function(event){" +
      "if(!event)return;" +
      "var key=String(event.key||'');" +
      "if(key.indexOf('learner-renderer-vnext:draft:')===0||key.indexOf('prism:lj-journal:ack:')===0){" +
      "scheduleJournalNotificationRefresh();" +
      "}" +
      "});" +
      "window.__PRISM_LJ_SHELL_LAYOUT__={sync:syncShellLayoutMetrics,setSidebarCollapsed:function(v){applySidebarCollapsed(!!v,{persist:true});}};" +
      "window.__PRISM_LJ_JOURNAL_NOTIFY_API__={sync:syncJournalNotificationBadge,schedule:scheduleJournalNotificationRefresh};" +
      "})();"
    );
  }

  /**
   * Node-only helper. Browser callers must pass input.runtimeScript
   * (typically fetched from the page's learner-renderer-vnext-browser.js URL).
   */
  function readBrowserRuntimeSource() {
    if (typeof require !== "function") return "";
    try {
      var fs = require("fs");
      var path = require("path");
      var runtimePath = path.join(__dirname, "learner-renderer-vnext-browser.js");
      if (fs.existsSync(runtimePath)) {
        return fs.readFileSync(runtimePath, "utf8");
      }
    } catch (_err) {}
    return "";
  }

  function buildResourceSequence(page, resourceMap, fillUnavailable, readinessByCommissionId) {
    var sections = sortedSections(page && page.sections);
    var commissions = sortedCommissions(page && page.commissions);
    var byId = resourceMap && typeof resourceMap === "object" ? resourceMap : {};
    var readinessMap =
      readinessByCommissionId && typeof readinessByCommissionId === "object"
        ? readinessByCommissionId
        : {};
    var intro = "";
    var sequence = [];
    var titleByCommission = Object.create(null);
    commissions.forEach(function (commission) {
      if (!commission) return;
      titleByCommission[asText(commission.commission_id)] =
        asText(commission.title) || asText(commission.commission_id);
    });

    sections.forEach(function (section) {
      if (!section) return;
      var sectionId = asText(section.section_id);
      if (sectionId === "journey_intro") {
        intro = asText(section.exposition);
        return;
      }
      commissions.forEach(function (commission) {
        if (!commission || asText(commission.section_id) !== sectionId) return;
        var commissionId = asText(commission.commission_id);
        if (!commissionId) return;
        var entry = byId[commissionId];
        if (!entry && !fillUnavailable) return;
        if (!entry) {
          sequence.push({
            commissionId: commissionId,
            sectionId: sectionId,
            sectionTitle: asText(section.title) || sectionId,
            title: resolveCommissionTitle("", commissionId, titleByCommission, section.title),
            introduction: asText(section.exposition),
            html: "",
            pageKey: "",
            productId: asText(commission.product_id),
            unsupportedReason: "",
            unavailable: true,
            readiness: asText(readinessMap[commissionId]) === "not_ready" ? "not_ready" : "not_created"
          });
          return;
        }
        sequence.push({
          commissionId: commissionId,
          sectionId: sectionId,
          sectionTitle: asText(section.title) || sectionId,
          title: resolveCommissionTitle(
            entry.title,
            commissionId,
            titleByCommission,
            section.title
          ),
          introduction: asText(section.exposition),
          html: entry.html,
          pageKey: asText(entry.pageKey),
          productId: asText(entry.productId || commission.product_id),
          unsupportedReason: asText(entry.unsupportedReason),
          unavailable: false,
          readiness: ""
        });
      });
    });

    // Fallback: include mapped resources not attached to a section.
    Object.keys(byId).forEach(function (commissionId) {
      var already = sequence.some(function (row) {
        return row.commissionId === commissionId;
      });
      if (already) return;
      var entry = byId[commissionId];
      sequence.push({
        commissionId: commissionId,
        sectionId: "",
        sectionTitle: "",
        title: resolveCommissionTitle(
          entry.title,
          commissionId,
          titleByCommission,
          ""
        ),
        introduction: "",
        html: entry.html,
        pageKey: asText(entry.pageKey),
        productId: asText(entry.productId),
        unsupportedReason: asText(entry.unsupportedReason),
        unavailable: false,
        readiness: ""
      });
    });

    return { intro: intro, sequence: sequence };
  }

  /**
   * Build a single-document Learning Journey shell.
   *
   * @param {object} page Learning Journey design page
   * @param {Array<{commissionId:string, html:string, title?:string, pageKey?:string, productId?:string}>} resources
   * @param {{ learnerCss?: string, runtimeScript?: string, runtimeSrc?: string, designMod?: object }=} options
   */
  function buildLearningJourneyUnifiedShellHtml(page, resources, options) {
    var opts = options && typeof options === "object" ? options : {};
    var designMod = opts.designMod || resolveDesignPageMod();
    if (!page || typeof page !== "object") {
      return { ok: false, code: "page_required", html: "" };
    }
    if (
      designMod &&
      typeof designMod.isLearningJourneyDesignPage === "function" &&
      !designMod.isLearningJourneyDesignPage(page)
    ) {
      return { ok: false, code: "not_learning_journey_page", html: "" };
    }

    var rows = Array.isArray(resources) ? resources : [];
    var resourceMap = Object.create(null);
    var blockers = [];
    rows.forEach(function (row) {
      if (!row || typeof row !== "object") return;
      var id = asText(row.commissionId);
      if (!id) return;
      var html = String(row.html || "");
      if (!html.trim()) {
        blockers.push({ commissionId: id, reason: "Resource fragment HTML is missing." });
        return;
      }
      var resourceHtml = ensureResourceTitleHeading(
        demoteLeadingH1(html),
        asText(row.title)
      );
      // Idempotent reseat: fixes Interactive nav buried in activity headers when
      // callers pass pre-built package fragments straight into the shell builder.
      var lifecycleForNav = resolveRendererLifecycle();
      if (
        lifecycleForNav &&
        typeof lifecycleForNav.enhanceFragmentWithSectionNavigation === "function"
      ) {
        resourceHtml = lifecycleForNav.enhanceFragmentWithSectionNavigation(
          resourceHtml,
          {}
        );
      }
      resourceMap[id] = {
        html: resourceHtml,
        title: asText(row.title),
        pageKey: asText(row.pageKey),
        productId: asText(row.productId),
        unsupportedReason: asText(row.unsupportedReason)
      };
    });

    var includeUnavailable = opts.includeUnavailablePlaceholders === true;
    var built = buildResourceSequence(
      page,
      resourceMap,
      includeUnavailable,
      opts.readinessByCommissionId
    );
    if (!built.sequence.length) {
      return {
        ok: false,
        code: "resources_required",
        html: "",
        blockers: blockers.length
          ? blockers
          : [{ commissionId: "", reason: "No mountable resources were supplied." }]
      };
    }

    var journeyTitle = asText(page.title) || "Learning Journey";
    var learnerCss = resolveLearnerExportCss(opts);
    var chromeCss = buildUnifiedShellChromeCss();
    var htmlForMathScan = built.sequence.map(function (row) {
      return row && row.html ? row.html : "";
    });
    if (built.intro) htmlForMathScan.push(renderOverviewMarkdown(built.intro));
    built.sequence.forEach(function (row) {
      if (row && asText(row.introduction)) {
        htmlForMathScan.push(renderOverviewMarkdown(row.introduction));
      }
    });
    var mathRequirements =
      opts.mathRequirements && typeof opts.mathRequirements === "object"
        ? {
            needsMathJax: !!opts.mathRequirements.needsMathJax,
            needsMathLive: !!opts.mathRequirements.needsMathLive
          }
        : detectUnifiedMathRequirements(htmlForMathScan);
    var mathEntryCss = mathRequirements.needsMathLive
      ? getUnifiedMathEntryPresentationCss()
      : "";
    var runtimeSource =
      typeof opts.runtimeScript === "string" && opts.runtimeScript
        ? opts.runtimeScript
        : "";
    var runtimeSrc = asText(opts.runtimeSrc);
    var indLib = resolveIndicativeDurationLib();
    var journeyTotalAllocatedMinutes = resolveJourneyTotalAllocatedMinutes(page, opts);
    var overviewTimingMeta = null;
    if (journeyTotalAllocatedMinutes != null && indLib && typeof indLib.formatIndicativeDuration === "function") {
      var journeyIndicativeLabel = indLib.formatIndicativeDuration(journeyTotalAllocatedMinutes);
      if (journeyIndicativeLabel) {
        overviewTimingMeta = {
          allocatedMinutes: journeyTotalAllocatedMinutes,
          indicativeLabel: journeyIndicativeLabel,
          guidanceNote:
            indLib.LEARNER_TIMING_GUIDANCE_NOTE ||
            "The suggested timings are a guide to help you plan your learning. You may need more or less time depending on your prior knowledge and how you approach the activities. Work at a pace that suits you."
        };
      }
    }
    var hasOverview = !!built.intro;
    var overviewTitle = OVERVIEW_NAV_TITLE;
    var overviewComponents = built.sequence.map(function (row) {
      var compMinutes = resolveCommissionAllocatedMinutes(page, row.commissionId, row.html);
      var compIndicative =
        compMinutes != null && indLib && typeof indLib.formatIndicativeDuration === "function"
          ? indLib.formatIndicativeDuration(compMinutes)
          : "";
      return {
        commissionId: row.commissionId,
        title: row.title,
        allocatedMinutes: compMinutes,
        indicativeDurationLabel: compIndicative,
        introduction: asText(row.introduction),
        unavailable: !!row.unavailable,
        readiness: asText(row.readiness)
      };
    });
    built.sequence.forEach(function (row, index) {
      if (!row || !row.unavailable) return;
      var meta = overviewComponents[index] || {};
      row.html = buildPendingExperienceHtml(
        row.title,
        row.introduction,
        meta.indicativeDurationLabel,
        meta.allocatedMinutes,
        row.readiness
      );
    });
    var recordPrefix = previewLearnerRecordPrefix(opts);
    if (recordPrefix) {
      built.sequence.forEach(function (row) {
        if (!row || row.unavailable) return;
        var key = asText(row.pageKey);
        if (!key && row.html) {
          var keyMatch = String(row.html).match(
            /\bdata-persistence-page-key\s*=\s*["']([^"']*)["']/i
          );
          if (keyMatch) key = keyMatch[1];
        }
        var scoped = scopeLearnerRecordKey(key, recordPrefix);
        if (!scoped) return;
        row.pageKey = scoped;
        row.html = rewritePersistencePageKey(row.html, scoped);
      });
    }
    var overviewEditorialHtml = asText(opts.editorialHtml) ? String(opts.editorialHtml) : "";
    if (!overviewEditorialHtml && opts.visualAssets) {
      var ljPkgForBanner = resolveLearnerPackageMod();
      if (
        ljPkgForBanner &&
        typeof ljPkgForBanner.renderLearningJourneyEditorialBannerHtml === "function"
      ) {
        overviewEditorialHtml = String(
          ljPkgForBanner.renderLearningJourneyEditorialBannerHtml(opts.visualAssets, page) || ""
        );
      }
    }
    var phaseView = readGroupedPhaseRealisation(page);
    var overviewHtml = hasOverview
      ? buildOverviewTemplateHtml(
          built.intro,
          overviewTitle,
          overviewEditorialHtml,
          overviewTimingMeta,
          overviewComponents,
          phaseView
        )
      : "";
    var journalSpec = resolveLearningJournalSpec(page, opts);
    var hasJournal = !!journalSpec.enabled;
    var journalTitle = hasJournal
      ? asText(journalSpec.title) || JOURNAL_DEFAULT_TITLE
      : "";
    var journalHtml = hasJournal ? buildJournalTemplateHtml(journalSpec) : "";
    var journeyIdentityKey = asText(opts.journeyKey);
    if (!journeyIdentityKey) {
      var artefactApiForKey =
        typeof require === "function"
          ? (function () {
              try {
                return require("./learner-renderer-vnext/learner-artefact-contract.js");
              } catch (_err) {
                return null;
              }
            })()
          : null;
      journeyIdentityKey =
        (artefactApiForKey &&
        typeof artefactApiForKey.buildLearningJourneyNotificationKey === "function"
          ? artefactApiForKey.buildLearningJourneyNotificationKey(page, opts)
          : "") ||
        "lj:title:" +
          String(asText(page && page.title) || "journey")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 64);
    }
    var storageScope = learnerRecordStorageScope(opts);
    if (recordPrefix && journeyIdentityKey && storageScope) {
      var scopedJourneyMark =
        storageScope + ":" + (asText(opts.learnerRecordScopeId) || "journey") + ":";
      if (journeyIdentityKey.indexOf(scopedJourneyMark) !== 0) {
        journeyIdentityKey = scopedJourneyMark + journeyIdentityKey;
      }
    }
    var journeyNotificationKey = hasJournal ? journeyIdentityKey : "";
    var disclosurePreferenceKey = journeyIdentityKey;
    var contentsEntries = [];
    if (hasOverview) {
      contentsEntries.push({
        commissionId: OVERVIEW_NAV_ID,
        title: overviewTitle,
        kind: "overview",
        pageKey: "",
        productId: ""
      });
    }
    built.sequence.forEach(function (row, index) {
      var overviewRow = overviewComponents[index] || {};
      contentsEntries.push({
        commissionId: row.commissionId,
        title: row.title,
        kind: "resource",
        pageKey: row.pageKey,
        productId: row.productId,
        allocatedMinutes: overviewRow.allocatedMinutes,
        indicativeDurationLabel: overviewRow.indicativeDurationLabel,
        unavailable: !!row.unavailable,
        readiness: asText(row.readiness)
      });
    });
    var navEntries = contentsEntries.slice();
    if (hasJournal) {
      navEntries.push({
        commissionId: JOURNAL_NAV_ID,
        title: journalTitle,
        kind: "journal",
        pageKey: "",
        productId: ""
      });
    }
    var manifest = navEntries.map(function (row) {
      return {
        commissionId: row.commissionId,
        title: row.title,
        kind: row.unavailable ? "pending" : row.kind,
        pageKey: row.pageKey,
        productId: row.productId
      };
    });
    var artefactContract = scopeArtefactContractPageKeys(
      enrichArtefactContract(opts.artefactContract, built.sequence),
      recordPrefix
    );
    // Bake unified retention help into static templates so published HTML matches
    // the declared artefact contract before JS mounts. Runtime rewrite remains
    // the fallback for older packages. Browser exports may only expose
    // applyContextualHandoffGuidance until the vnext browser bundle is rebuilt.
    built.sequence = built.sequence.map(function (row) {
      if (!row || !row.html || row.unavailable) return row;
      // Suppress repeated standalone timing guidance notes inside embedded
      // components when the Learning Journey overview already presents it once.
      var baseHtml = hasOverview && overviewTimingMeta ? stripStandaloneTimingNote(row.html) : row.html;
      var guided = bakeUnifiedRetentionHelpIntoHtml(baseHtml, {
        contract: artefactContract,
        commissionId: row.commissionId,
        journalSpec: journalSpec,
        deliveryContext: "unified"
      });
      var finalHtml = guided && guided.html ? guided.html : baseHtml;
      if (finalHtml === row.html) return row;
      var next = Object.assign({}, row);
      next.html = finalHtml;
      return next;
    });

    var parts = [];
    parts.push("<!DOCTYPE html>");
    parts.push('<html lang="en">');
    parts.push("<head>");
    parts.push('<meta charset="utf-8">');
    parts.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
    parts.push("<title>" + escapeHtml(journeyTitle) + "</title>");
    parts.push(
      "<style>" +
        escapeScriptContent(learnerCss) +
        chromeCss +
        (mathEntryCss ? escapeScriptContent(mathEntryCss) : "") +
        "</style>"
    );
    if (mathRequirements.needsMathLive) {
      parts.push(buildUnifiedMathLiveHeadMarkup());
    }
    if (mathRequirements.needsMathJax) {
      parts.push(buildUnifiedMathJaxHeadMarkup());
    }
    parts.push("</head>");
    parts.push(
      '<body class="lj-shell-body util-page-export util-page-export--vnext" data-lj-shell="unified" data-lj-disclosure-preference="' +
        escapeAttr(disclosurePreferenceKey) +
        '"' +
        (hasJournal && journeyNotificationKey
          ? ' data-lj-journey-key="' + escapeAttr(journeyNotificationKey) + '"'
          : "") +
        ">"
    );
    parts.push(
      '<a class="lj-shell__skip-link" href="#lj-shell-main" data-lj-skip-main="true">Skip to main content</a>'
    );
    parts.push('<div class="lj-shell">');

    var panelIcon = buildSidebarPanelIconSvg();
    parts.push(
      '<aside class="lj-shell__sidebar" id="lj-shell-sidebar" aria-label="Journey navigation" data-lj-sidebar-state="expanded">'
    );
    parts.push('<div class="lj-shell__sidebar-chrome">');
    parts.push(
      '<button type="button" class="lj-shell__icon-btn lj-shell__sidebar-toggle" id="lj-shell-sidebar-toggle" aria-expanded="true" aria-controls="lj-shell-toc-panel" aria-label="Hide journey contents" title="Hide journey contents">' +
        panelIcon +
        '<span class="lj-shell__sr-only">Hide journey contents</span></button>'
    );
    parts.push('<header class="lj-shell__brand">');
    parts.push("<h1>" + escapeHtml(journeyTitle) + "</h1>");
    if (opts.reviewExport === true) {
      parts.push(
        '<p class="lj-shell__review-notice" data-lj-review-export="true">Review copy. Some experiences may not be ready yet.</p>'
      );
    }
    parts.push("</header>");
    parts.push("</div>");
    parts.push('<div class="lj-shell__sidebar-panel" id="lj-shell-toc-panel">');
    if (hasJournal) {
      parts.push('<div class="lj-shell__journal-nav-wrap">');
      parts.push(
        '<p class="lj-shell__toc-label lj-shell__toc-label--journal" id="lj-shell-journal-label">' +
          escapeHtml(JOURNAL_NAV_SECTION_LABEL) +
          "</p>"
      );
      parts.push('<nav aria-labelledby="lj-shell-journal-label">');
      parts.push('<ol class="lj-shell__toc lj-shell__toc--journal">');
      parts.push("<li>");
      parts.push(
        '<button type="button" class="lj-shell__toc-link" data-lj-nav-id="' +
          escapeAttr(JOURNAL_NAV_ID) +
          '" data-lj-journal-nav="true" data-lj-journal-title="' +
          escapeAttr(journalTitle) +
          '" aria-label="' +
          escapeAttr(journalTitle) +
          '">' +
          '<span class="lj-shell__toc-link-text">' +
          escapeHtml(journalTitle) +
          "</span>" +
          '<span class="lj-shell__toc-link-count" data-lj-journal-count hidden></span>' +
          "</button>"
      );
      parts.push("</li>");
      parts.push("</ol></nav></div>");
    }
    parts.push('<div class="lj-shell__toc-wrap">');
    parts.push('<p class="lj-shell__toc-label" id="lj-shell-toc-label">Contents</p>');
    parts.push('<nav aria-labelledby="lj-shell-toc-label">');
    parts.push('<ol class="lj-shell__toc">');
    function tocLinkHtml(row, current) {
      var shownMinutes = parsePositiveMinutes(row.allocatedMinutes);
      var durationAttrs = "";
      if (row.indicativeDurationLabel && shownMinutes != null) {
        durationAttrs =
          ' data-duration-minutes="' +
          escapeAttr(String(shownMinutes)) +
          '" data-indicative-duration="' +
          escapeAttr(row.indicativeDurationLabel) +
          '"';
      }
      var pendingCopy = pendingExperienceCopy(row.readiness);
      return (
        '<button type="button" class="lj-shell__toc-link" data-lj-nav-id="' +
        escapeAttr(row.commissionId) +
        '"' +
        (row.unavailable ? ' data-lj-experience-pending="true"' : "") +
        (row.unavailable && asText(row.readiness) === "not_ready"
          ? ' data-lj-experience-readiness="not_ready"'
          : "") +
        (current ? ' aria-current="page"' : "") +
        durationAttrs +
        ">" +
        '<span class="lj-shell__toc-link-text">' +
        escapeHtml(row.title) +
        "</span>" +
        (row.unavailable
          ? '<span class="lj-shell__toc-pending">' +
            escapeHtml(pendingCopy.status) +
            "</span>"
          : "") +
        "</button>"
      );
    }
    var tocOpenRun = null;
    var tocOpenItems = [];
    var tocRunCount = 0;
    function flushTocPhase() {
      if (!tocOpenRun) return;
      tocRunCount += 1;
      parts.push('<li class="lj-shell__phase">');
      parts.push(
        '<details class="lj-shell__phase-disclosure"' +
          (tocRunCount === 1 ? " open" : "") +
          ' data-lj-phase-group="' +
          escapeAttr(asText(tocOpenRun.run_id)) +
          '" data-lj-phase-ids="' +
          escapeAttr(phaseIdsAttr(tocOpenRun)) +
          '" data-lj-phase-resumed="' +
          (tocOpenRun.resumed === true ? "true" : "false") +
          '">'
      );
      parts.push(
        '<summary class="lj-shell__phase-summary">' +
          '<span class="lj-shell__phase-summary-text">' +
          phaseRunHeadingHtml(tocOpenRun, phaseView.phaseById, "lj-shell__phase-heading") +
          "</span></summary>"
      );
      parts.push('<ol class="lj-shell__phase-items">');
      var itemIndex;
      for (itemIndex = 0; itemIndex < tocOpenItems.length; itemIndex += 1) {
        parts.push("<li>" + tocOpenItems[itemIndex] + "</li>");
      }
      parts.push("</ol></details></li>");
      tocOpenRun = null;
      tocOpenItems = [];
    }
    contentsEntries.forEach(function (row, index) {
      var navId = asText(row && row.commissionId);
      var run =
        row &&
        row.kind === "resource" &&
        phaseView &&
        phaseView.runByCommission
          ? phaseView.runByCommission[navId] || null
          : null;
      var link = tocLinkHtml(row, index === 0);
      if (!run) {
        flushTocPhase();
        parts.push("<li>" + link + "</li>");
        return;
      }
      if (!tocOpenRun || asText(tocOpenRun.run_id) !== asText(run.run_id)) {
        flushTocPhase();
        tocOpenRun = run;
        tocOpenItems = [];
      }
      tocOpenItems.push(link);
    });
    flushTocPhase();
    parts.push("</ol></nav>");
    parts.push("</div>");
    var savingInfoBody = hasJournal
      ? "Your responses are saved in this browser on this device. Saved work can appear in your Learning Journal. Keep your own copy if you need to access your work elsewhere."
      : "Your responses are saved in this browser on this device. Keep your own copy if you need to access your work elsewhere.";
    parts.push('<div class="lj-shell__sidebar-footer">');
    parts.push('<details class="lj-shell__saving-info" data-lj-saving-info="true">');
    parts.push(
      '<summary class="lj-shell__saving-info-summary">' +
        '<svg class="lj-shell__saving-info-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">' +
        '<circle cx="8" cy="8" r="6.75" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="8" cy="4.9" r="0.9" fill="currentColor"/>' +
        '<path d="M8 7.2v4.1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
        "</svg>" +
        "<span>Saving your work</span>" +
        "</summary>"
    );
    parts.push('<p class="lj-shell__saving-info-body">' + escapeHtml(savingInfoBody) + "</p>");
    parts.push("</details>");
    parts.push("</div></div></aside>");

    parts.push('<div class="lj-shell__workspace">');
    parts.push(
      '<div id="lj-shell-live" class="lj-shell__live" aria-live="polite" aria-atomic="true"></div>'
    );
    parts.push(
      '<main id="lj-shell-main" class="lj-shell__main" data-lj-role="active-resource" aria-label="Learning content" tabindex="-1"></main>'
    );
    parts.push("</div></div>");

    parts.push('<div class="lj-shell__templates" hidden aria-hidden="true">');
    if (hasOverview) {
      parts.push('<template id="lj-resource-' + escapeAttr(OVERVIEW_NAV_ID) + '">');
      parts.push(overviewHtml);
      parts.push("</template>");
    }
    built.sequence.forEach(function (row) {
      parts.push(
        '<template id="lj-resource-' + escapeAttr(row.commissionId) + '">'
      );
      parts.push(row.html);
      parts.push("</template>");
    });
    if (hasJournal) {
      parts.push('<template id="lj-resource-' + escapeAttr(JOURNAL_NAV_ID) + '">');
      parts.push(journalHtml);
      parts.push("</template>");
    }
    parts.push("</div>");

    parts.push(
      '<script type="application/json" id="lj-shell-manifest">' +
        escapeScriptContent(JSON.stringify(manifest)) +
        "</script>"
    );
    parts.push(
      '<script type="application/json" id="lj-shell-artefact-contract">' +
        escapeScriptContent(JSON.stringify(artefactContract)) +
        "</script>"
    );
    if (hasJournal) {
      parts.push(
        '<script type="application/json" id="lj-shell-journal-spec">' +
          escapeScriptContent(
            JSON.stringify({
              enabled: true,
              title: journalTitle,
              entries: journalSpec.entries.map(function (entry) {
                return {
                  entry_id: entry.entryId,
                  order: entry.order,
                  title: entry.title,
                  framing: entry.framing,
                  artefact_id: entry.artefactId
                };
              })
            })
          ) +
          "</script>"
      );
      parts.push(
        '<script type="application/json" id="lj-shell-journey-key">' +
          escapeScriptContent(JSON.stringify({ journeyKey: journeyNotificationKey })) +
          "</script>"
      );
    }

    if (runtimeSrc) {
      parts.push(
        '<script src="' + escapeAttr(runtimeSrc) + '" data-lj-shell-runtime="external"></script>'
      );
    } else if (runtimeSource) {
      parts.push(
        '<script data-lj-shell-runtime="inline">' +
          escapeScriptContent(runtimeSource) +
          "</script>"
      );
    }

    parts.push(
      "<script data-lj-shell-controller=\"true\">" +
        escapeScriptContent(buildShellControllerScript()) +
        "</script>"
    );
    parts.push("</body></html>");

    return {
      ok: true,
      code: "ok",
      html: parts.join(""),
      title: journeyTitle,
      resources: built.sequence,
      navEntries: navEntries,
      contentsEntries: contentsEntries,
      hasOverview: hasOverview,
      overviewId: hasOverview ? OVERVIEW_NAV_ID : "",
      hasJournal: hasJournal,
      journalId: hasJournal ? JOURNAL_NAV_ID : "",
      journalSpec: hasJournal ? journalSpec : null,
      journeyKey: hasJournal ? journeyNotificationKey : "",
      artefactContract: artefactContract,
      mathRequirements: mathRequirements,
      blockers: blockers
    };
  }

  /**
   * Prepare mountable resources from constituent packages and/or source pages.
   */
  function prepareUnifiedShellResources(constituents, options) {
    var opts = options && typeof options === "object" ? options : {};
    var lifecycle = opts.lifecycle || resolveRendererLifecycle();
    var rows = Array.isArray(constituents) ? constituents : [];
    var prepared = [];
    var warnings = [];

    rows.forEach(function (row) {
      if (!row || typeof row !== "object") return;
      var commissionId = asText(row.commissionId || row.commission_id);
      if (!commissionId) return;
      var productId = asText(
        row.productId ||
          row.product_id ||
          (row.commission && row.commission.product_id)
      );
      var title = asText(row.title);
      var fragmentHtml = "";
      var pageKey = asText(row.pageKey);
      var unsupportedReason = "";

      // Prefer the published constituent package HTML for fidelity (visuals, table
      // workspaces, media paths). Re-rendering sourcePage without the package's
      // visual/workspace context drops graphics and editable tables.
      if (row.learnerPackage && typeof row.learnerPackage.html === "string") {
        var extracted = extractRendererFragmentFromHtml(row.learnerPackage.html);
        if (extracted.ok) {
          fragmentHtml = extracted.html;
          if (!pageKey) pageKey = extracted.pageKey;
        } else {
          unsupportedReason =
            "Could not extract renderer fragment from constituent HTML (" +
              extracted.code +
              ").";
        }
      }

      if (!fragmentHtml && row.fragmentHtml) {
        fragmentHtml = String(row.fragmentHtml);
      }

      if (
        !fragmentHtml &&
        row.sourcePage &&
        lifecycle &&
        typeof lifecycle.renderLearnerResourceFragment === "function"
      ) {
        var rendered = lifecycle.renderLearnerResourceFragment(row.sourcePage, {
          compositionMode: opts.compositionMode || "beats",
          visualAssets: row.visualAssets || opts.visualAssets || null
        });
        if (rendered && !rendered.error && rendered.html) {
          fragmentHtml = rendered.html;
          var keyMatch = rendered.html.match(
            /\bdata-persistence-page-key\s*=\s*["']([^"']*)["']/i
          );
          if (!pageKey && keyMatch) pageKey = keyMatch[1];
        } else {
          unsupportedReason =
            unsupportedReason ||
            "Fragment render failed" +
              (rendered && rendered.error ? ": " + rendered.error : "");
        }
      }

      // Restore the in-content title before seating section nav so inject can
      // anchor after util-page-header rather than the first activity header.
      if (fragmentHtml) {
        fragmentHtml = ensureResourceTitleHeading(
          demoteLeadingH1(fragmentHtml),
          title
        );
      }

      // Restore constituent section/activity navigation lost when standalone
      // sticky header + boot script sit outside the extracted renderer fragment.
      // Also reseats nav that was previously buried inside activity headers.
      if (
        fragmentHtml &&
        lifecycle &&
        typeof lifecycle.enhanceFragmentWithSectionNavigation === "function"
      ) {
        fragmentHtml = lifecycle.enhanceFragmentWithSectionNavigation(fragmentHtml, {
          sourcePage: row.sourcePage || null
        });
      }

      var knownMountable = {
        assessment_pack: true,
        interactive: true,
        expository: true,
        situated_task: true
      };
      if (productId && !knownMountable[productId] && !row.forceMount) {
        warnings.push({
          commissionId: commissionId,
          productId: productId,
          reason:
            "Unknown product_id for unified shell mount; fragment may mount without product-specific lifecycle guarantees."
        });
      }

      if (!fragmentHtml) {
        warnings.push({
          commissionId: commissionId,
          productId: productId,
          reason: unsupportedReason || "No mountable fragment available."
        });
        return;
      }

      // Remap asset paths to journey-relative media/<commissionId>/
      fragmentHtml = rewriteAssetPaths(fragmentHtml, "media/" + commissionId + "/");

      // Drop production chrome labels that may remain in already-published HTML.
      fragmentHtml = stripPublishedProductionChromeLabels(fragmentHtml);

      // Namespace resource-local IDs so the unified document has unique IDs while
      // preserving matching fragment links, label/ARIA refs and math contracts.
      fragmentHtml = namespaceResourceIds(fragmentHtml, commissionId);

      prepared.push({
        commissionId: commissionId,
        title: title,
        html: fragmentHtml,
        pageKey: pageKey,
        productId: productId,
        learnerPackage: row.learnerPackage || null
      });
    });

    return { ok: prepared.length > 0, resources: prepared, warnings: warnings };
  }

  function resolveFflate(fflateOverride) {
    if (fflateOverride && typeof fflateOverride.zipSync === "function") {
      return fflateOverride;
    }
    if (typeof require === "function") {
      try {
        return require("fflate");
      } catch (_err) {}
    }
    return null;
  }

  function buildLearningJourneyZipBasename(title, options) {
    var raw = asText(title).replace(/^learning\s+journey:\s*/i, "").trim();
    var reviewExport = !!(options && options.reviewExport === true);
    var packageApi =
      (typeof globalThis !== "undefined" && globalThis.PRISM_LEARNER_PACKAGE) ||
      (typeof root !== "undefined" && root.PRISM_LEARNER_PACKAGE) ||
      null;
    if (!packageApi && typeof require === "function") {
      try {
        packageApi = require("./learner-package.js");
      } catch (_err) {}
    }
    var base =
      packageApi && typeof packageApi.sanitizeExportFilenameStem === "function"
        ? packageApi.sanitizeExportFilenameStem(raw, 80)
        : raw
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/-+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 80);
    var stem = base || "learning-journey";
    if (reviewExport) stem += "-review";
    return stem + ".zip";
  }

  /**
   * Assemble an additive unified-shell ZIP (index.html + runtime + media).
   * Does not modify or replace multi-document assembleLearningJourneyLearnerPackage.
   */
  function assembleLearningJourneyUnifiedShellPackage(input) {
    var src = input && typeof input === "object" ? input : {};
    var page = src.page;
    var prepared = prepareUnifiedShellResources(src.constituents, {
      lifecycle: src.lifecycle,
      compositionMode: src.compositionMode,
      visualAssets: src.visualAssets
    });
    var reviewPlaceholders = src.includeUnavailablePlaceholders === true;
    if (!prepared.ok && !reviewPlaceholders) {
      return {
        ok: false,
        error: {
          code: "resources_required",
          message: "Unified shell requires at least one mountable resource fragment.",
          warnings: prepared.warnings
        }
      };
    }

    var runtimeSource = typeof src.runtimeScript === "string" ? src.runtimeScript : "";
    var runtimeSrc = "runtime/learner-renderer-vnext-browser.js";
    if (!runtimeSource) {
      runtimeSource = readBrowserRuntimeSource();
    }
    if (!runtimeSource) {
      return {
        ok: false,
        error: {
          code: "runtime_missing",
          message:
            "learner-renderer-vnext-browser.js source bytes are required for the unified shell package. In Node, run npm run build:learner-renderer-vnext-browser. In the browser, pass runtimeScript (fetch the loaded learner-renderer-vnext-browser.js URL)."
        }
      };
    }

    var mathScanHtml = [];
    if (page && Array.isArray(page.sections)) {
      var introSection = page.sections.find(function (s) {
        return s && asText(s.section_id) === "journey_intro";
      });
      if (introSection && introSection.exposition) {
        mathScanHtml.push(renderOverviewMarkdown(introSection.exposition));
      }
    }
    (prepared.resources || []).forEach(function (row) {
      if (row && row.html) mathScanHtml.push(row.html);
      if (row && row.learnerPackage && typeof row.learnerPackage.html === "string") {
        mathScanHtml.push(row.learnerPackage.html);
      }
    });
    var mathRequirements = detectUnifiedMathRequirements(mathScanHtml);
    var mathAssetsResult = collectUnifiedMathPackageAssets(mathRequirements, {
      repoRoot: src.repoRoot,
      mathLivePackageAssets: src.mathLivePackageAssets,
      mathJaxPackageAssets: src.mathJaxPackageAssets
    });
    if (!mathAssetsResult.ok) {
      return {
        ok: false,
        error: mathAssetsResult.error
      };
    }

    var packagedEditorial = null;
    var overviewEditorialHtml = "";
    var ljPackageMod = resolveLearnerPackageMod();
    if (
      ljPackageMod &&
      typeof ljPackageMod.collectEditorialOpeningAsset === "function" &&
      typeof ljPackageMod.packageHomeEditorialAsset === "function" &&
      typeof ljPackageMod.renderLearningJourneyEditorialBannerHtml === "function"
    ) {
      packagedEditorial = ljPackageMod.packageHomeEditorialAsset(
        ljPackageMod.collectEditorialOpeningAsset(src.visualAssets)
      );
      if (packagedEditorial && packagedEditorial.asset) {
        overviewEditorialHtml = String(
          ljPackageMod.renderLearningJourneyEditorialBannerHtml(packagedEditorial.asset, page) ||
            ""
        );
      }
    }

    var shell = buildLearningJourneyUnifiedShellHtml(page, prepared.resources || [], {
      learnerCss: src.learnerCss,
      runtimeSrc: runtimeSrc,
      designMod: src.designMod,
      artefactContract: src.artefactContract,
      mathRequirements: mathRequirements,
      editorialHtml: overviewEditorialHtml,
      includeUnavailablePlaceholders: reviewPlaceholders,
      reviewExport: src.reviewExport === true,
      learnerRecordScope: src.learnerRecordScope,
      learnerRecordScopeId: src.learnerRecordScopeId,
      readinessByCommissionId: src.readinessByCommissionId,
      journalSpec:
        src.journalSpec != null
          ? src.journalSpec
          : page && page.learning_journey
            ? page.learning_journey.journal
            : null
    });
    if (!shell.ok) {
      return {
        ok: false,
        error: {
          code: shell.code || "shell_build_failed",
          message: "Failed to build unified shell HTML.",
          blockers: shell.blockers
        }
      };
    }

    if (/cdn\.jsdelivr\.net\/npm\/mathjax/i.test(shell.html)) {
      return {
        ok: false,
        error: {
          code: "mathjax_cdn_reference_remaining",
          message:
            "Unified Learning Journey shell HTML still references the MathJax CDN after local packaging."
        }
      };
    }

    var files = Object.create(null);
    var entryPaths = [];
    files["index.html"] = shell.html;
    entryPaths.push("index.html");
    files[runtimeSrc] = runtimeSource;
    entryPaths.push(runtimeSrc);

    if (packagedEditorial && packagedEditorial.path && packagedEditorial.bytes) {
      files[packagedEditorial.path] = packagedEditorial.bytes;
      entryPaths.push(packagedEditorial.path);
    }

    (mathAssetsResult.assets || []).forEach(function (asset) {
      if (!asset || !asset.path || files[asset.path]) return;
      files[asset.path] = asset.bytes;
      entryPaths.push(asset.path);
    });

    prepared.resources.forEach(function (row) {
      var pkg = row.learnerPackage;
      if (!pkg || !Array.isArray(pkg.assets)) return;
      pkg.assets.forEach(function (asset) {
        if (!asset || typeof asset !== "object") return;
        var assetPath = asText(asset.path).replace(/^\.\//, "");
        // Shell-level lib/mathlive|mathjax owns maths assets (S96-D05); do not nest copies.
        if (isShellOwnedMathAssetPath(assetPath)) return;
        var rawPath = assetPath
          .replace(/^assets\//, "")
          .replace(/^media\//, "");
        if (!rawPath || rawPath.indexOf("..") >= 0 || rawPath.charAt(0) === "/") return;
        var outPath = "media/" + row.commissionId + "/" + rawPath;
        files[outPath] = asset.bytes;
        entryPaths.push(outPath);
      });
    });

    var fflate = resolveFflate(src.fflate);
    if (!fflate || typeof fflate.zipSync !== "function" || typeof fflate.strToU8 !== "function") {
      return {
        ok: false,
        error: {
          code: "fflate_unavailable",
          message: "fflate.zipSync and fflate.strToU8 are required."
        }
      };
    }

    try {
      var zipFiles = Object.create(null);
      Object.keys(files).forEach(function (entryPath) {
        var value = files[entryPath];
        zipFiles[entryPath] =
          typeof value === "string" ? fflate.strToU8(value) : value;
      });
      var bytes = fflate.zipSync(zipFiles, { level: 6 });
      return {
        ok: true,
        bytes: bytes,
        entryPaths: entryPaths,
        zipName: buildLearningJourneyZipBasename(shell.title, {
          reviewExport: src.reviewExport === true
        }),
        homeTitle: shell.title,
        warnings: prepared.warnings,
        packageMode: "unified_shell",
        artefactContract: shell.artefactContract || null,
        mathRequirements: mathRequirements,
        resources: prepared.resources.map(function (row) {
          return {
            commissionId: row.commissionId,
            title: row.title,
            pageKey: row.pageKey,
            productId: row.productId
          };
        })
      };
    } catch (err) {
      return {
        ok: false,
        error: {
          code: "zip_failed",
          message: String((err && err.message) || err || "ZIP serialisation failed")
        }
      };
    }
  }

  return {
    OVERVIEW_NAV_ID: OVERVIEW_NAV_ID,
    OVERVIEW_NAV_TITLE: OVERVIEW_NAV_TITLE,
    JOURNAL_NAV_ID: JOURNAL_NAV_ID,
    JOURNAL_NAV_SECTION_LABEL: JOURNAL_NAV_SECTION_LABEL,
    JOURNAL_DEFAULT_TITLE: JOURNAL_DEFAULT_TITLE,
    buildLearningJourneyZipBasename: buildLearningJourneyZipBasename,
    buildLearningJourneyUnifiedShellHtml: buildLearningJourneyUnifiedShellHtml,
    learningJourneyPreviewIncludesConstituent: learningJourneyPreviewIncludesConstituent,
    PENDING_EXPERIENCE_NOTE: PENDING_EXPERIENCE_NOTE,
    PENDING_EXPERIENCE_STATUS: PENDING_EXPERIENCE_STATUS,
    assembleLearningJourneyUnifiedShellPackage: assembleLearningJourneyUnifiedShellPackage,
    bakeUnifiedRetentionHelpIntoHtml: bakeUnifiedRetentionHelpIntoHtml,
    prepareUnifiedShellResources: prepareUnifiedShellResources,
    extractRendererFragmentFromHtml: extractRendererFragmentFromHtml,
    rewriteAssetPaths: rewriteAssetPaths,
    inlineConstituentMediaForBlankDocument: inlineConstituentMediaForBlankDocument,
    namespaceResourceIds: namespaceResourceIds,
    resourceIdNamespacePrefix: resourceIdNamespacePrefix,
    stripPublishedProductionChromeLabels: stripPublishedProductionChromeLabels,
    demoteLeadingH1: demoteLeadingH1,
    ensureResourceTitleHeading: ensureResourceTitleHeading,
    suppressDuplicateResourceTitleHeadings: suppressDuplicateResourceTitleHeadings,
    resolveLearnerExportCss: resolveLearnerExportCss,
    renderOverviewMarkdown: renderOverviewMarkdown,
    normalizeLearningJournalSpec: normalizeLearningJournalSpec,
    buildJournalTemplateHtml: buildJournalTemplateHtml,
    sortedSections: sortedSections,
    sortedCommissions: sortedCommissions,
    detectUnifiedMathRequirements: detectUnifiedMathRequirements,
    collectUnifiedMathPackageAssets: collectUnifiedMathPackageAssets,
    buildUnifiedMathJaxHeadMarkup: buildUnifiedMathJaxHeadMarkup,
    buildUnifiedMathLiveHeadMarkup: buildUnifiedMathLiveHeadMarkup,
    isShellOwnedMathAssetPath: isShellOwnedMathAssetPath
  };
});
