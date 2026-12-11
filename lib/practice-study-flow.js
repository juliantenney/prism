/**
 * Sprint 109 M2 — Practice learner_study_flow validation and deterministic
 * learning-sequence construction.
 *
 * The Episode Plan order, the authored study flow, and the commissioned
 * duration are the sequence. This module does not call a model, does not
 * invent activity timings, and does not write a presentation version.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (typeof root !== "undefined" && root) {
    root.PRISM_PRACTICE_STUDY_FLOW = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var RESPONSE_DISCLOSURES = {
    initial_attempt: true,
    independent_completion: true,
    independent_reflection: true,
    independent_transfer_attempt: true
  };
  var POST_ATTEMPT_DISCLOSURES = {
    post_attempt: true,
    after_commitment: true,
    post_attempt_feedback: true,
    feedback_disclosure: true
  };
  var OTHER_DISCLOSURES = {
    available: true,
    optional_scaffold: true,
    conceptual_scaffold: true,
    reconsideration: true
  };
  var STRIP_KEYS = [
    "overview",
    "learning_purpose",
    "knowledge_summary",
    "study_tips",
    "closing_paragraph"
  ];
  var SEQUENCE_KEYS = {
    ordered_activity_ids: true,
    total_duration_minutes: true,
    timeline: true
  };
  var TIMELINE_KEYS = {
    activity_id: true,
    duration_minutes: true,
    start_minute: true,
    learner_study_flow: true
  };
  var STEP_KEYS = {
    step: true,
    action: true,
    material_ids: true,
    disclosure: true
  };

  function hasOwn(obj, key) {
    return !!obj && Object.prototype.hasOwnProperty.call(obj, key);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function isPositiveInteger(value) {
    return typeof value === "number" && isFinite(value) && Math.floor(value) === value && value > 0;
  }

  function finiteMinutes(value) {
    if (typeof value !== "number" || !isFinite(value) || value <= 0) return null;
    return value;
  }

  function disclosureKind(disclosure) {
    if (RESPONSE_DISCLOSURES[disclosure]) return "response";
    if (POST_ATTEMPT_DISCLOSURES[disclosure]) return "post_attempt";
    if (disclosure === "reconsideration") return "reconsideration";
    if (OTHER_DISCLOSURES[disclosure]) return "other";
    return "";
  }

  function materialIdOf(material) {
    if (!material || typeof material !== "object") return "";
    var id = material.material_id != null ? material.material_id : material.id;
    return String(id == null ? "" : id).trim();
  }

  function materialRecords(activity, materialSource) {
    if (materialSource === "required_materials") {
      return Array.isArray(activity.required_materials) ? activity.required_materials : [];
    }
    if (materialSource === "materials") {
      return Array.isArray(activity.materials) ? activity.materials : [];
    }
    if (hasOwn(activity, "materials") && Array.isArray(activity.materials)) return activity.materials;
    if (Array.isArray(activity.required_materials)) return activity.required_materials;
    return [];
  }

  function activityUsesStudyFlow(activity) {
    return !!(activity && typeof activity === "object" && hasOwn(activity, "learner_study_flow"));
  }

  function pageUsesStudyFlow(page) {
    var activities = page && Array.isArray(page.activities) ? page.activities : [];
    return activities.some(activityUsesStudyFlow);
  }

  function unexpectedKeys(obj, allowed) {
    if (!obj || typeof obj !== "object") return [];
    return Object.keys(obj).filter(function (key) {
      return !allowed[key];
    });
  }

  function canonicalSequence(sequence) {
    if (!sequence || typeof sequence !== "object" || Array.isArray(sequence)) return null;
    if (unexpectedKeys(sequence, SEQUENCE_KEYS).length) return null;
    if (!Array.isArray(sequence.ordered_activity_ids) || !Array.isArray(sequence.timeline)) return null;
    var timeline = [];
    var i;
    for (i = 0; i < sequence.timeline.length; i += 1) {
      var entry = sequence.timeline[i];
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) return null;
      if (unexpectedKeys(entry, TIMELINE_KEYS).length) return null;
      if (!Array.isArray(entry.learner_study_flow)) return null;
      var steps = [];
      var s;
      for (s = 0; s < entry.learner_study_flow.length; s += 1) {
        var step = entry.learner_study_flow[s];
        if (!step || typeof step !== "object" || Array.isArray(step)) return null;
        if (unexpectedKeys(step, STEP_KEYS).length) return null;
        steps.push({
          step: step.step,
          action: step.action == null ? "" : String(step.action),
          material_ids: Array.isArray(step.material_ids) ? step.material_ids.map(function (id) { return String(id); }) : null,
          disclosure: step.disclosure == null ? "" : String(step.disclosure)
        });
        if (!steps[steps.length - 1].material_ids) return null;
      }
      timeline.push({
        activity_id: String(entry.activity_id || ""),
        duration_minutes: hasOwn(entry, "duration_minutes") ? entry.duration_minutes : null,
        start_minute: hasOwn(entry, "start_minute") ? entry.start_minute : null,
        learner_study_flow: steps
      });
    }
    return {
      ordered_activity_ids: sequence.ordered_activity_ids.map(function (id) { return String(id); }),
      total_duration_minutes: hasOwn(sequence, "total_duration_minutes") ? sequence.total_duration_minutes : null,
      timeline: timeline
    };
  }

  function learningSequencesMatch(actual, expected) {
    var left = canonicalSequence(actual);
    var right = canonicalSequence(expected);
    if (!left || !right) return false;
    return JSON.stringify(left) === JSON.stringify(right);
  }

  function describeLearningSequence(sequence) {
    var timeline = sequence && Array.isArray(sequence.timeline) ? sequence.timeline : [];
    if (!timeline.length) return "no timeline";
    return timeline.map(function (entry) {
      var flow = entry && Array.isArray(entry.learner_study_flow) ? entry.learner_study_flow : [];
      var steps = flow.map(function (step) {
        var ids = Array.isArray(step && step.material_ids) ? step.material_ids.join("+") : "";
        return String(step && step.step) + "/" + String(step && step.disclosure) + (ids ? "[" + ids + "]" : "");
      }).join(",");
      return String(entry && entry.activity_id) + ":" + steps;
    }).join(" | ");
  }

  function validateActivity(activity, index, options) {
    var errors = [];
    var prefix = "activities[" + index + "]";
    var activityId = activity && activity.activity_id != null ? String(activity.activity_id).trim() : "";
    if (!activityId) errors.push(prefix + ".activity_id is required");
    var label = activityId || prefix;
    if (!activityUsesStudyFlow(activity)) {
      errors.push(label + " learner_study_flow is required");
      return errors;
    }
    var flow = activity.learner_study_flow;
    if (!Array.isArray(flow) || !flow.length) {
      errors.push(label + " learner_study_flow needs at least one step");
      return errors;
    }
    var records = materialRecords(activity, options && options.materialSource);
    var known = {};
    var recordIds = [];
    records.forEach(function (material) {
      var id = materialIdOf(material);
      if (!id || known[id]) return;
      known[id] = material;
      recordIds.push(id);
    });
    var seenSteps = {};
    var introduced = {};
    var responseSteps = [];
    var postAttemptSteps = [];
    var parsedSteps = [];
    flow.forEach(function (step, stepIndex) {
      var stepLabel = label + " learner_study_flow[" + stepIndex + "]";
      if (!step || typeof step !== "object" || Array.isArray(step)) {
        errors.push(stepLabel + " must be an object");
        return;
      }
      if (!isPositiveInteger(step.step)) {
        errors.push(stepLabel + ".step must be a positive integer");
      } else if (seenSteps[step.step]) {
        errors.push(label + " step " + step.step + " is duplicated");
      } else {
        seenSteps[step.step] = true;
      }
      var kind = disclosureKind(step.disclosure);
      if (!kind) {
        errors.push(stepLabel + ".disclosure \"" + String(step.disclosure == null ? "" : step.disclosure) + "\" is not recognised");
      }
      if (!Array.isArray(step.material_ids)) {
        errors.push(stepLabel + ".material_ids must be an array");
      } else {
        step.material_ids.forEach(function (rawId) {
          var id = String(rawId == null ? "" : rawId).trim();
          if (!id) {
            errors.push(stepLabel + " contains an empty material reference");
            return;
          }
          if (!known[id]) {
            errors.push(label + " material " + id + " is not on this activity");
            return;
          }
          if (introduced[id]) {
            errors.push(label + " material " + id + " is introduced more than once");
            return;
          }
          introduced[id] = { step: step.step, kind: kind };
          var material = known[id];
          if (material && material.response_fulfilment && kind !== "response" && kind !== "reconsideration") {
            errors.push(
              label + " response material " + id + " is introduced on " + String(step.disclosure) +
              ", not on a response or reconsideration step"
            );
          }
        });
      }
      var action = step.action == null ? "" : String(step.action).trim();
      if ((kind === "response" || kind === "reconsideration") && !action) {
        errors.push(label + " step " + step.step + " action is empty");
      }
      if (isPositiveInteger(step.step) && kind) {
        parsedSteps.push({ step: step.step, kind: kind, disclosure: step.disclosure, material_ids: step.material_ids || [] });
        if (kind === "response") responseSteps.push(step.step);
        if (kind === "post_attempt") postAttemptSteps.push(step.step);
      }
    });
    recordIds.forEach(function (id) {
      if (!introduced[id]) errors.push(label + " material " + id + " is not introduced");
    });
    if (!recordIds.length) {
      if (flow.length !== 1) {
        errors.push(label + " has no materials and needs one response step");
      } else {
        var only = flow[0];
        var onlyKind = only && disclosureKind(only.disclosure);
        var onlyIds = only && Array.isArray(only.material_ids) ? only.material_ids : null;
        if (onlyKind !== "response" || !onlyIds || onlyIds.length) {
          errors.push(label + " has no materials and needs one response step with no material references");
        }
      }
    }
    var hasResponseSurface = recordIds.some(function (id) {
      return known[id] && known[id].response_fulfilment;
    }) || responseSteps.length > 0;
    if (hasResponseSurface && !responseSteps.length && recordIds.length) {
      errors.push(label + " has a response surface and no response step");
    }
    parsedSteps.forEach(function (step) {
      if (step.kind === "post_attempt") {
        var earlierResponse = responseSteps.some(function (n) { return n < step.step; });
        if (!earlierResponse) {
          errors.push(label + " post-attempt step " + step.step + " has no earlier response step");
        }
      }
      if (step.kind === "reconsideration") {
        var earlierPost = postAttemptSteps.some(function (n) { return n < step.step; });
        if (!earlierPost) {
          errors.push(label + " reconsideration step " + step.step + " has no earlier post-attempt step");
        }
      }
    });
    return errors;
  }

  function durationErrors(page, options) {
    var errors = [];
    var activities = page && Array.isArray(page.activities) ? page.activities : [];
    var commissioned = options && finiteMinutes(options.commissionedDurationMinutes);
    var explicit = [];
    var missing = [];
    activities.forEach(function (activity) {
      var id = activity && activity.activity_id != null ? String(activity.activity_id).trim() : "";
      if (!activity || !hasOwn(activity, "duration_minutes") || activity.duration_minutes == null || activity.duration_minutes === "") {
        missing.push(id || "activity");
        return;
      }
      var minutes = finiteMinutes(activity.duration_minutes);
      if (minutes == null) {
        errors.push((id || "activity") + " duration_minutes is not a positive number");
        return;
      }
      explicit.push({ id: id, minutes: minutes });
    });
    if (errors.length) return errors;
    if (explicit.length && missing.length) {
      errors.push("activity timings are incomplete; missing duration on " + missing.join(", "));
      return errors;
    }
    if (explicit.length) {
      var sum = explicit.reduce(function (total, row) { return total + row.minutes; }, 0);
      if (commissioned != null && Math.abs(sum - commissioned) > 1e-6) {
        errors.push(
          "authored activity timings (" + sum + ") do not equal the commissioned duration (" + commissioned + ")"
        );
      }
    }
    return errors;
  }

  function validatePracticeStudyFlow(page, options) {
    if (!pageUsesStudyFlow(page)) return { ok: true, applicable: false, errors: [] };
    var errors = [];
    var seenIds = {};
    (page.activities || []).forEach(function (activity, index) {
      var id = activity && activity.activity_id != null ? String(activity.activity_id).trim() : "";
      if (id && seenIds[id]) errors.push("duplicate activity_id " + id);
      if (id) seenIds[id] = true;
      validateActivity(activity, index, options).forEach(function (err) { errors.push(err); });
    });
    durationErrors(page, options).forEach(function (err) { errors.push(err); });
    return { ok: errors.length === 0, applicable: true, errors: errors };
  }

  function buildPracticeLearningSequencePartial(page, options) {
    var check = validatePracticeStudyFlow(page, options);
    if (!check.applicable) return { ok: true, applicable: false, errors: [], partial: null };
    if (!check.ok) return { ok: false, applicable: true, errors: check.errors, partial: null };
    var activities = page.activities;
    var ordered = activities.map(function (activity) { return String(activity.activity_id).trim(); });
    var commissioned = options && finiteMinutes(options.commissionedDurationMinutes);
    var explicit = activities.map(function (activity) { return finiteMinutes(activity.duration_minutes); });
    var allTimed = explicit.every(function (minutes) { return minutes != null; });
    var timeline = [];
    var cursor = 0;
    activities.forEach(function (activity, index) {
      var steps = clone(activity.learner_study_flow).sort(function (a, b) { return a.step - b.step; });
      var entry = {
        activity_id: ordered[index],
        learner_study_flow: steps.map(function (step) {
          return {
            step: step.step,
            action: step.action == null ? "" : String(step.action),
            material_ids: (step.material_ids || []).map(function (id) { return String(id); }),
            disclosure: String(step.disclosure)
          };
        })
      };
      if (allTimed) {
        entry.duration_minutes = explicit[index];
        entry.start_minute = cursor;
        cursor += explicit[index];
      }
      timeline.push(entry);
    });
    var sequence = {
      ordered_activity_ids: ordered,
      timeline: timeline
    };
    if (allTimed) {
      sequence.total_duration_minutes = explicit.reduce(function (total, minutes) { return total + minutes; }, 0);
    } else if (commissioned != null) {
      sequence.total_duration_minutes = commissioned;
    }
    return {
      ok: true,
      applicable: true,
      errors: [],
      partial: {
        artifact_type: "page",
        schema_version: "2.0.0",
        assembly_state: {
          current_stage: "learning_sequence",
          enriched_by: ["learning_sequence"]
        },
        learning_sequence: sequence
      }
    };
  }

  /**
   * Disclosure dependencies are derived for M3 and are not written onto the sequence.
   *
   * Release trigger (`precedingResponseStep`): the nearest preceding response —
   * the surface whose Submit / Review control opens shared feedback.
   *
   * Response dependencies (`precedingResponseSteps`): every response step since
   * the previous post-attempt (or activity start), inclusive of the trigger.
   * Shared feedback that follows several responses without an intervening
   * post-attempt therefore depends on all of them. Local feedback after a
   * single response depends only on that response. This does not require every
   * earlier activity response indiscriminately.
   *
   * Ordinary release still checks completion (not correctness). Intentional
   * early disclosure remains a separate runtime path.
   */
  function resolveStudyFlowDisclosureDependencies(flow) {
    if (!Array.isArray(flow)) return [];
    var ordered = flow.filter(function (step) {
      return step && isPositiveInteger(step.step) && disclosureKind(step.disclosure);
    }).sort(function (a, b) {
      return a.step - b.step;
    });
    var lastResponse = null;
    var lastPostAttempt = null;
    var responsesSincePostAttempt = [];
    var lastPostAttemptResponseSteps = [];
    return ordered.map(function (step) {
      var kind = disclosureKind(step.disclosure);
      var row = {
        step: step.step,
        disclosure: String(step.disclosure),
        material_ids: Array.isArray(step.material_ids)
          ? step.material_ids.map(function (id) { return String(id); })
          : [],
        kind: kind,
        precedingResponseStep: null,
        precedingResponseSteps: [],
        precedingPostAttemptStep: null
      };
      if (kind === "post_attempt") {
        row.precedingResponseStep = lastResponse;
        row.precedingResponseSteps = responsesSincePostAttempt.slice();
        lastPostAttemptResponseSteps = row.precedingResponseSteps.slice();
        lastPostAttempt = step.step;
        responsesSincePostAttempt = [];
      } else if (kind === "reconsideration") {
        row.precedingResponseStep = lastResponse;
        row.precedingPostAttemptStep = lastPostAttempt;
        row.precedingResponseSteps = lastPostAttemptResponseSteps.slice();
      } else if (kind === "response") {
        lastResponse = step.step;
        responsesSincePostAttempt.push(step.step);
      }
      return row;
    });
  }

  function responseCommitmentReleases(dependencies, committedResponseStep, materialId) {
    var id = String(materialId);
    var rows = Array.isArray(dependencies) ? dependencies : [];
    var i;
    for (i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      if (!row || row.kind !== "post_attempt" || !Array.isArray(row.material_ids)) continue;
      if (row.material_ids.indexOf(id) === -1) continue;
      return row.precedingResponseStep === committedResponseStep;
    }
    return false;
  }

  function stripObsoletePracticeSynthesis(page) {
    if (!page || typeof page !== "object") return page;
    STRIP_KEYS.forEach(function (key) {
      if (hasOwn(page, key)) delete page[key];
      if (page.page_synthesis && typeof page.page_synthesis === "object" && hasOwn(page.page_synthesis, key)) {
        delete page.page_synthesis[key];
      }
    });
    if (hasOwn(page, "practice_presentation")) delete page.practice_presentation;
    return page;
  }

  return {
    RESPONSE_DISCLOSURES: Object.keys(RESPONSE_DISCLOSURES),
    POST_ATTEMPT_DISCLOSURES: Object.keys(POST_ATTEMPT_DISCLOSURES),
    validatePracticeStudyFlow: validatePracticeStudyFlow,
    buildPracticeLearningSequencePartial: buildPracticeLearningSequencePartial,
    learningSequencesMatch: learningSequencesMatch,
    describeLearningSequence: describeLearningSequence,
    resolveStudyFlowDisclosureDependencies: resolveStudyFlowDisclosureDependencies,
    responseCommitmentReleases: responseCommitmentReleases,
    stripObsoletePracticeSynthesis: stripObsoletePracticeSynthesis
  };
});
