/**
 * Optional exact-data evidence for progressive Situated Task Design Pages.
 *
 * Observations, and any authored reference-line endpoints, are the stored
 * numbers. The accessible table is derived from the observations and handed
 * to the existing Expository scatterplot normaliser. This module does not
 * draw a figure and does not calculate a statistic.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PRISM_SITUATED_TASK_EVIDENCE = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var EVIDENCE_KEYS = keySet([
    "title",
    "accessible_description",
    "show_point_labels",
    "connect_points",
    "observation_label",
    "source_note",
    "x_axis",
    "y_axis",
    "observations",
    "reference_lines",
    "figure"
  ]);

  var EMPIRICAL_FIGURE_KINDS = keySet([
    "chart.scatter",
    "chart.line",
    "chart.bar",
    "chart.histogram",
    "figure.panel"
  ]);

  function loadEmpiricalApi() {
    if (typeof require !== "function") return null;
    try {
      return require("./learner-renderer-vnext/structured-empirical-figures.js");
    } catch (_err) {
      return null;
    }
  }

  function evidenceHasEmpiricalFigure(evidence) {
    return isPlainObject(evidence) && isPlainObject(evidence.figure) && !!EMPIRICAL_FIGURE_KINDS[asText(evidence.figure.kind)];
  }

  var REFERENCE_LINE_KEYS = keySet([
    "label",
    "accessible_description",
    "line_style",
    "from",
    "to"
  ]);

  var REFERENCE_POINT_KEYS = keySet(["x", "y"]);

  var AXIS_KEYS = keySet(["label", "unit", "minimum", "maximum", "tick_interval"]);

  var OBSERVATION_KEYS = keySet(["label", "x", "y"]);

  function keySet(keys) {
    var map = Object.create(null);
    var i;
    for (i = 0; i < keys.length; i += 1) map[keys[i]] = true;
    return map;
  }

  function asText(value) {
    return String(value == null ? "" : value).trim();
  }

  function isPlainObject(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
  }

  function isFiniteNumber(value) {
    return typeof value === "number" && isFinite(value);
  }

  function collectDisallowedKeys(obj, allowed, prefix, errors) {
    if (!isPlainObject(obj)) return;
    var keys = Object.keys(obj);
    var i;
    for (i = 0; i < keys.length; i += 1) {
      if (!allowed[keys[i]]) errors.push(prefix + ".disallowed_field:" + keys[i]);
    }
  }

  function requireText(obj, key, prefix, errors) {
    if (!obj || typeof obj[key] !== "string" || !asText(obj[key])) {
      errors.push(prefix + "." + key + " required");
    }
  }

  function rejectEmptyOptionalString(obj, key, prefix, errors) {
    if (!obj || !Object.prototype.hasOwnProperty.call(obj, key)) return;
    if (typeof obj[key] !== "string" || !asText(obj[key])) {
      errors.push(prefix + "." + key + " must be omitted when empty");
    }
  }

  function validateReferencePoint(point, prefix, errors) {
    if (!isPlainObject(point)) {
      errors.push(prefix + " required");
      return false;
    }
    collectDisallowedKeys(point, REFERENCE_POINT_KEYS, prefix, errors);
    var ok = true;
    if (!isFiniteNumber(point.x)) {
      errors.push(prefix + ".x must be a finite number");
      ok = false;
    }
    if (!isFiniteNumber(point.y)) {
      errors.push(prefix + ".y must be a finite number");
      ok = false;
    }
    return ok;
  }

  function validateReferenceLines(lines, prefix, errors) {
    if (lines == null) return;
    if (!Array.isArray(lines)) {
      errors.push(prefix + " must be an array");
      return;
    }
    var i;
    for (i = 0; i < lines.length; i += 1) {
      var line = lines[i];
      var linePrefix = prefix + "[" + i + "]";
      if (!isPlainObject(line)) {
        errors.push(linePrefix + " invalid");
        continue;
      }
      collectDisallowedKeys(line, REFERENCE_LINE_KEYS, linePrefix, errors);
      requireText(line, "label", linePrefix, errors);
      requireText(line, "accessible_description", linePrefix, errors);
      if (Object.prototype.hasOwnProperty.call(line, "line_style")) {
        var style = asText(line.line_style);
        if (style !== "solid" && style !== "dashed") {
          errors.push(linePrefix + ".line_style must be solid or dashed");
        }
      }
      var fromOk = validateReferencePoint(line.from, linePrefix + ".from", errors);
      var toOk = validateReferencePoint(line.to, linePrefix + ".to", errors);
      if (
        fromOk &&
        toOk &&
        line.from.x === line.to.x &&
        line.from.y === line.to.y
      ) {
        errors.push(linePrefix + " requires two distinct endpoints");
      }
    }
  }

  function validateAxis(axis, prefix, errors) {
    if (!isPlainObject(axis)) {
      errors.push(prefix + " required");
      return;
    }
    collectDisallowedKeys(axis, AXIS_KEYS, prefix, errors);
    requireText(axis, "label", prefix, errors);
    rejectEmptyOptionalString(axis, "unit", prefix, errors);
    ["minimum", "maximum", "tick_interval"].forEach(function (key) {
      if (!Object.prototype.hasOwnProperty.call(axis, key)) return;
      if (!isFiniteNumber(axis[key])) errors.push(prefix + "." + key + " must be a finite number");
    });
    if (isFiniteNumber(axis.minimum) && isFiniteNumber(axis.maximum) && !(axis.maximum > axis.minimum)) {
      errors.push(prefix + ".maximum must be greater than minimum");
    }
    if (isFiniteNumber(axis.tick_interval) && !(axis.tick_interval > 0)) {
      errors.push(prefix + ".tick_interval must be greater than 0");
    }
  }

  function validateSituatedTaskEvidence(evidence, pathPrefix) {
    var prefix = pathPrefix || "evidence";
    var errors = [];
    if (!isPlainObject(evidence)) {
      return { ok: false, errors: [prefix + " must be an object"] };
    }
    collectDisallowedKeys(evidence, EVIDENCE_KEYS, prefix, errors);

    // Sprint 110 M1: empirical catalogue figure envelope on Situated evidence.
    if (evidenceHasEmpiricalFigure(evidence)) {
      rejectEmptyOptionalString(evidence, "source_note", prefix, errors);
      if (Object.prototype.hasOwnProperty.call(evidence, "title") && typeof evidence.title !== "string") {
        errors.push(prefix + ".title must be a string when present");
      }
      var api = loadEmpiricalApi();
      if (!api || typeof api.validateEmpiricalFigureSpec !== "function") {
        errors.push(prefix + ".figure empirical validator unavailable");
      } else {
        api.validateEmpiricalFigureSpec(evidence.figure, prefix + ".figure", errors);
      }
      // Legacy scatter fields must not accompany a figure envelope.
      ["x_axis", "y_axis", "observations", "reference_lines", "connect_points", "show_point_labels", "observation_label"].forEach(
        function (key) {
          if (Object.prototype.hasOwnProperty.call(evidence, key)) {
            errors.push(prefix + "." + key + " must be omitted when figure is authored");
          }
        }
      );
      return { ok: errors.length === 0, errors: errors };
    }

    requireText(evidence, "title", prefix, errors);
    requireText(evidence, "accessible_description", prefix, errors);
    rejectEmptyOptionalString(evidence, "observation_label", prefix, errors);
    rejectEmptyOptionalString(evidence, "source_note", prefix, errors);
    if (Object.prototype.hasOwnProperty.call(evidence, "show_point_labels") && typeof evidence.show_point_labels !== "boolean") {
      errors.push(prefix + ".show_point_labels must be boolean");
    }
    if (Object.prototype.hasOwnProperty.call(evidence, "connect_points") && typeof evidence.connect_points !== "boolean") {
      errors.push(prefix + ".connect_points must be boolean");
    }
    validateReferenceLines(evidence.reference_lines, prefix + ".reference_lines", errors);
    validateAxis(evidence.x_axis, prefix + ".x_axis", errors);
    validateAxis(evidence.y_axis, prefix + ".y_axis", errors);
    if (!Array.isArray(evidence.observations)) {
      errors.push(prefix + ".observations must be an array");
    } else if (evidence.observations.length < 2) {
      errors.push(prefix + ".observations must contain at least two observations");
    } else {
      var labelled = 0;
      var i;
      for (i = 0; i < evidence.observations.length; i += 1) {
        var item = evidence.observations[i];
        var itemPrefix = prefix + ".observations[" + i + "]";
        if (!isPlainObject(item)) {
          errors.push(itemPrefix + " invalid");
          continue;
        }
        collectDisallowedKeys(item, OBSERVATION_KEYS, itemPrefix, errors);
        if (!isFiniteNumber(item.x)) errors.push(itemPrefix + ".x must be a finite number");
        if (!isFiniteNumber(item.y)) errors.push(itemPrefix + ".y must be a finite number");
        if (Object.prototype.hasOwnProperty.call(item, "label")) {
          if (typeof item.label !== "string" || !asText(item.label)) {
            errors.push(itemPrefix + ".label must be omitted when empty");
          } else {
            labelled += 1;
          }
        }
      }
      if (labelled && labelled !== evidence.observations.length) {
        errors.push(prefix + ".observation labels must be present on every observation or on none");
      }
    }
    return { ok: errors.length === 0, errors: errors };
  }

  function copyAxis(axis) {
    var out = { label: asText(axis.label) };
    if (typeof axis.unit === "string" && asText(axis.unit)) out.unit = asText(axis.unit);
    ["minimum", "maximum", "tick_interval"].forEach(function (key) {
      if (isFiniteNumber(axis[key])) out[key] = axis[key];
    });
    return out;
  }

  function copySituatedTaskEvidence(evidence) {
    var gate = validateSituatedTaskEvidence(evidence, "evidence");
    if (!gate.ok) return null;
    if (evidenceHasEmpiricalFigure(evidence)) {
      var figureOut = {
        figure: JSON.parse(JSON.stringify(evidence.figure))
      };
      if (typeof evidence.title === "string" && asText(evidence.title)) {
        figureOut.title = asText(evidence.title);
      }
      if (typeof evidence.source_note === "string" && asText(evidence.source_note)) {
        figureOut.source_note = asText(evidence.source_note);
      }
      return figureOut;
    }
    var observations = [];
    var i;
    for (i = 0; i < evidence.observations.length; i += 1) {
      var item = evidence.observations[i];
      var copied = { x: item.x, y: item.y };
      if (typeof item.label === "string" && asText(item.label)) copied.label = asText(item.label);
      observations.push(copied);
    }
    var out = {
      title: asText(evidence.title),
      accessible_description: asText(evidence.accessible_description),
      x_axis: copyAxis(evidence.x_axis),
      y_axis: copyAxis(evidence.y_axis),
      observations: observations
    };
    if (evidence.show_point_labels === true || evidence.show_point_labels === false) {
      out.show_point_labels = evidence.show_point_labels;
    }
    if (evidence.connect_points === true || evidence.connect_points === false) {
      out.connect_points = evidence.connect_points;
    }
    if (typeof evidence.observation_label === "string" && asText(evidence.observation_label)) {
      out.observation_label = asText(evidence.observation_label);
    }
    if (typeof evidence.source_note === "string" && asText(evidence.source_note)) {
      out.source_note = asText(evidence.source_note);
    }
    if (Array.isArray(evidence.reference_lines) && evidence.reference_lines.length) {
      out.reference_lines = evidence.reference_lines.map(function (line) {
        var copiedLine = {
          label: asText(line.label),
          accessible_description: asText(line.accessible_description),
          from: { x: line.from.x, y: line.from.y },
          to: { x: line.to.x, y: line.to.y }
        };
        if (line.line_style === "solid" || line.line_style === "dashed") {
          copiedLine.line_style = line.line_style;
        }
        return copiedLine;
      });
    }
    return out;
  }

  function axisHeading(axis) {
    var label = asText(axis && axis.label);
    var unit = asText(axis && axis.unit);
    if (unit && label.indexOf(unit) === -1) return label + " (" + unit + ")";
    return label;
  }

  function deriveEmpiricalFigureMaterialBody(evidence) {
    var copied = copySituatedTaskEvidence(evidence);
    if (!copied || !isPlainObject(copied.figure)) return null;
    var body = { figure: copied.figure };
    if (copied.title) body.title = copied.title;
    if (copied.source_note) body.source_note = copied.source_note;
    return body;
  }

  function deriveSituatedEvidenceMaterialBody(evidence) {
    if (evidenceHasEmpiricalFigure(evidence)) {
      return deriveEmpiricalFigureMaterialBody(evidence);
    }
    return deriveScatterplotMaterialBody(evidence);
  }

  function deriveScatterplotMaterialBody(evidence) {
    if (evidenceHasEmpiricalFigure(evidence)) return null;
    var copied = copySituatedTaskEvidence(evidence);
    if (!copied || !Array.isArray(copied.observations)) return null;
    var hasLabels = copied.observations.some(function (item) {
      return !!item.label;
    });
    var xHeading = axisHeading(copied.x_axis);
    var yHeading = axisHeading(copied.y_axis);
    var labelHeading = copied.observation_label || "Observation";
    var columns = hasLabels ? [labelHeading, xHeading, yHeading] : [xHeading, yHeading];
    var rows = copied.observations.map(function (item) {
      return hasLabels ? [item.label, item.x, item.y] : [item.x, item.y];
    });
    var table = { columns: columns, rows: rows };
    if (hasLabels) table.row_header_column = 0;
    var scatterplot = {
      title: copied.title,
      x_axis: copied.x_axis,
      y_axis: copied.y_axis,
      observations: copied.observations,
      accessible_description: copied.accessible_description
    };
    if (copied.show_point_labels === true) scatterplot.show_point_labels = true;
    if (copied.connect_points === true) scatterplot.connect_points = true;
    if (Array.isArray(copied.reference_lines) && copied.reference_lines.length) {
      scatterplot.reference_lines = copied.reference_lines;
    }
    var body = {
      title: copied.title,
      scatterplot: scatterplot,
      table: table
    };
    if (copied.source_note) body.source_note = copied.source_note;
    return body;
  }

  function sectionDeclaresExactDataEvidence(section) {
    if (!isPlainObject(section) || !isPlainObject(section.evidence)) return false;
    var evidence = section.evidence;
    if (evidenceHasEmpiricalFigure(evidence)) return true;
    return isPlainObject(evidence.x_axis) && isPlainObject(evidence.y_axis) && Array.isArray(evidence.observations);
  }

  function affordanceTargetsExactDataEvidence(page, affordance) {
    if (!isPlainObject(page) || !isPlainObject(affordance)) return false;
    if (asText(affordance.visual_decision).toLowerCase() !== "generate") return false;
    var sectionId = asText(affordance.section_id);
    if (!sectionId || !Array.isArray(page.sections)) return false;
    var i;
    for (i = 0; i < page.sections.length; i += 1) {
      var section = page.sections[i];
      if (!sectionDeclaresExactDataEvidence(section)) continue;
      if (asText(section.section_id) === sectionId) return true;
    }
    return false;
  }

  function collectGenerateAffordanceConflicts(page) {
    var errors = [];
    if (!isPlainObject(page) || !Array.isArray(page.visual_affordances)) return errors;
    var i;
    for (i = 0; i < page.visual_affordances.length; i += 1) {
      if (!affordanceTargetsExactDataEvidence(page, page.visual_affordances[i])) continue;
      errors.push(
        "visual_affordances[" +
          i +
          "].section_id " +
          asText(page.visual_affordances[i].section_id) +
          " has deterministic evidence and must not use visual_decision generate"
      );
    }
    return errors;
  }

  return {
    validateSituatedTaskEvidence: validateSituatedTaskEvidence,
    copySituatedTaskEvidence: copySituatedTaskEvidence,
    deriveScatterplotMaterialBody: deriveScatterplotMaterialBody,
    deriveEmpiricalFigureMaterialBody: deriveEmpiricalFigureMaterialBody,
    deriveSituatedEvidenceMaterialBody: deriveSituatedEvidenceMaterialBody,
    evidenceHasEmpiricalFigure: evidenceHasEmpiricalFigure,
    sectionDeclaresExactDataEvidence: sectionDeclaresExactDataEvidence,
    affordanceTargetsExactDataEvidence: affordanceTargetsExactDataEvidence,
    collectGenerateAffordanceConflicts: collectGenerateAffordanceConflicts
  };
});
