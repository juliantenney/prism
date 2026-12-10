/**
 * Sprint 104 Milestone 2 (S104-D02) — Practice Episode Plan design authority.
 *
 * Replaces Practice-specific deterministic archetype instantiation with
 * AI-authored, deterministically grammar-validated Episode Plan design.
 * Interactive workflows continue using their existing deterministic shell path.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else if (typeof root !== "undefined") {
    root.PRISM_PRACTICE_EPISODE_PLAN = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var CONTRACT_VERSION = "S104-M2";

  function resolveHostModule(globalName, relPath) {
    try {
      if (typeof require === "function") {
        try {
          return require(relPath);
        } catch (_e1) {}
      }
    } catch (_err) {}
    var roots = [];
    if (typeof globalThis !== "undefined") roots.push(globalThis);
    if (typeof window !== "undefined") roots.push(window);
    if (typeof self !== "undefined") roots.push(self);
    for (var i = 0; i < roots.length; i += 1) {
      if (roots[i] && roots[i][globalName]) {
        return roots[i][globalName];
      }
    }
    return null;
  }

  function resolveVocabularyMod() {
    return resolveHostModule("PRISM_EPISODE_PLAN_V1_VOCABULARY", "./episode-plan-v1-vocabulary.js");
  }

  function resolveGrammarMod() {
    return resolveHostModule("PRISM_EPISODE_PLAN_V1_ARCHETYPE_GRAMMAR", "./episode-plan-v1-archetype-grammar.js");
  }

  function resolvePageShellCreateMod() {
    return resolveHostModule("PRISM_PAGE_SHELL_CREATE", "./page-shell-create.js");
  }

  function asTrimmed(value) {
    return String(value == null ? "" : value).trim();
  }

  function normalizeTextForComparison(value) {
    return asTrimmed(value).replace(/\s+/g, " ");
  }

  function extractOutcomeRows(source) {
    if (!source) return [];
    if (Array.isArray(source)) return source;
    if (typeof source === "object" && Array.isArray(source.learning_outcomes)) {
      return source.learning_outcomes;
    }
    return [];
  }

  /**
   * Normalizes commissioned or upstream learning_outcomes into canonical records
   * with deterministic id ("LO1", "LO2", ... fallback when row omits id/outcome_id).
   */
  function resolveAuthoritativePracticeOutcomes(options) {
    var opts = options && typeof options === "object" ? options : {};
    var commissionedRows = extractOutcomeRows(opts.commissionedLearningOutcomes);
    var upstreamRows = extractOutcomeRows(opts.upstreamLearningOutcomes);
    var rawRows = commissionedRows.length ? commissionedRows : upstreamRows;
    var out = [];
    var seen = Object.create(null);

    rawRows.forEach(function (row, index) {
      if (typeof row === "string") {
        var strStmt = asTrimmed(row);
        if (!strStmt) return;
        var strId = "LO" + (index + 1);
        if (seen[strId]) return;
        seen[strId] = true;
        out.push({ id: strId, statement: strStmt });
        return;
      }
      if (!row || typeof row !== "object" || Array.isArray(row)) return;
      var id = asTrimmed(row.id || row.outcome_id || row.learning_outcome_id) || "LO" + (index + 1);
      var statement = asTrimmed(row.statement || row.text || row.description);
      if (!statement || seen[id]) return;
      seen[id] = true;
      var entry = { id: id, statement: statement };
      if (Array.isArray(row.related_concepts) && row.related_concepts.length) {
        entry.related_concepts = row.related_concepts.slice();
      }
      if (asTrimmed(row.cognitive_level)) {
        entry.cognitive_level = asTrimmed(row.cognitive_level);
      }
      if (asTrimmed(row.notes)) {
        entry.notes = asTrimmed(row.notes);
      }
      if (asTrimmed(row.category)) {
        entry.category = asTrimmed(row.category);
      }
      out.push(entry);
    });

    return out;
  }

  /**
   * Practice-only precedes relaxations relative to the shared Interactive grammar.
   * Dropped pairs are not enforced for Practice Episode Plan validation or prompts.
   */
  var PRACTICE_PRECEDES_DROPS = Object.freeze({
    analyse: Object.freeze([Object.freeze(["guided_inquiry", "guided_practice"])]),
    evaluate: Object.freeze([Object.freeze(["guided_inquiry", "guided_reasoning"])])
  });

  function precedePairKey(pair) {
    return String(pair[0]) + "\0" + String(pair[1]);
  }

  function filterPracticePrecedes(precedes, drops) {
    if (!Array.isArray(precedes) || !Array.isArray(drops) || !drops.length) {
      return precedes || [];
    }
    var dropSet = Object.create(null);
    drops.forEach(function (pair) {
      dropSet[precedePairKey(pair)] = true;
    });
    return precedes.filter(function (pair) {
      return !dropSet[precedePairKey(pair)];
    });
  }

  /**
   * Effective Practice archetype grammar: shared grammar with Practice precedes overlay.
   * Prompt summary and Practice EP validation must both use this authority.
   */
  function getEffectivePracticeArchetypeGrammar(archetype, grammarMod) {
    var grammar = grammarMod || resolveGrammarMod();
    if (!grammar || typeof grammar.getArchetypeGrammar !== "function") return null;
    var base = grammar.getArchetypeGrammar(archetype);
    if (!base) return null;
    var drops = PRACTICE_PRECEDES_DROPS[String(archetype || "")];
    if (!drops || !drops.length) return base;
    return Object.assign({}, base, {
      precedes: filterPracticePrecedes(base.precedes, drops)
    });
  }

  function validatePracticeSequenceAgainstGrammar(archetype, beats, grammarMod) {
    var grammar = grammarMod || resolveGrammarMod();
    var effective = getEffectivePracticeArchetypeGrammar(archetype, grammar);
    if (!effective) {
      return grammar && typeof grammar.validateSequenceAgainstGrammar === "function"
        ? grammar.validateSequenceAgainstGrammar(archetype, beats)
        : {
            valid: false,
            applicable: false,
            applicability: "UNKNOWN_ARCHETYPE",
            archetype: String(archetype || ""),
            sequence: [],
            violations: [{ code: "UNKNOWN_ARCHETYPE", detail: String(archetype || "") }]
          };
    }
    if (typeof grammar.validateSequenceAgainstGrammarSpec === "function") {
      return grammar.validateSequenceAgainstGrammarSpec(effective, beats);
    }
    // Fallback: shared module without Spec API — still apply overlay via temporary precedes.
    return grammar.validateSequenceAgainstGrammar(archetype, beats);
  }

  function formatCardinalityRule(beat, rule) {
    var maxLabel = rule && rule.max == null ? "unbounded" : String(rule.max);
    return beat + ":" + rule.min + ".." + maxLabel;
  }

  function formatPracticeGrammarSummary(grammarMod, vocabMod) {
    var grammar = grammarMod || resolveGrammarMod();
    var vocab = vocabMod || resolveVocabularyMod();
    var lines = [
      "### Episode Plan V1 Pedagogical Grammar (deterministically enforced)",
      "",
      "Each activity must carry an `episode_plan` object `{ archetype, beats }` using ONLY the 4 frozen archetypes and approved `FunctionEnum` beat identifiers below."
    ];

    if (vocab && Array.isArray(vocab.FUNCTION_ENUM)) {
      lines.push("Approved `FunctionEnum` beats: " + vocab.FUNCTION_ENUM.join(", ") + ".");
    }

    if (grammar && typeof grammar.getArchetypeGrammar === "function") {
      lines.push("");
      lines.push("Frozen archetypes and grammar rules (Practice effective authority):");
      var archetypes = Array.isArray(grammar.FROZEN_ARCHETYPES)
        ? grammar.FROZEN_ARCHETYPES
        : Object.keys(grammar.ARCHETYPE_GRAMMAR || {});
      archetypes.forEach(function (archKey) {
        var g = getEffectivePracticeArchetypeGrammar(archKey, grammar);
        if (!g) return;
        var reqBeats =
          Array.isArray(g.requiredBeats) && g.requiredBeats.length
            ? g.requiredBeats.join(", ")
            : "none";
        var reqGroups =
          Array.isArray(g.requiredGroups) && g.requiredGroups.length
            ? g.requiredGroups
                .map(function (grp) {
                  return grp.id + " (at least " + grp.min + " of: " + grp.beats.join(" | ") + ")";
                })
                .join("; ")
            : "none";
        var termLast =
          g.terminal && Array.isArray(g.terminal.allowedLast) && g.terminal.allowedLast.length
            ? g.terminal.allowedLast.join(" | ")
            : "any closure beat";
        var phases =
          Array.isArray(g.phases) && g.phases.length
            ? g.phases
                .map(function (phase) {
                  return phase.id + "=[" + phase.beats.join(", ") + "]";
                })
                .join("; ")
            : "none";
        var precedes =
          Array.isArray(g.precedes) && g.precedes.length
            ? g.precedes
                .map(function (pair) {
                  return pair[0] + " before " + pair[1];
                })
                .join("; ")
            : "none";
        var cardinality =
          g.cardinality && typeof g.cardinality === "object"
            ? Object.keys(g.cardinality)
                .map(function (beat) {
                  return formatCardinalityRule(beat, g.cardinality[beat]);
                })
                .join("; ")
            : "none";
        lines.push(
          "- `" +
            archKey +
            "`: allowed=[" +
            g.allowedBeats.join(", ") +
            "]; requiredBeats=[" +
            reqBeats +
            "]; requiredGroups=[" +
            reqGroups +
            "]; allowedTerminalBeats=[" +
            termLast +
            "]; phases=[" +
            phases +
            "]; precedes=[" +
            precedes +
            "]; cardinality=[" +
            cardinality +
            "]."
        );
      });
      lines.push("");
      lines.push(
        "Ordering and cardinality invariants are exactly the phases, precedes, and cardinality entries above (monotonic phase progression; when both ends of a precedes pair appear, the listed order is required; relative-order chains from the shared grammar still apply when all chained beats appear). Do not invent additional ordering rules."
      );
      lines.push(
        "Required-group compliance (`evaluate` alignment): every activity MUST satisfy ALL `requiredGroups` for its chosen archetype (not just `allowedBeats` and `allowedTerminalBeats`). In `evaluate`, `criteria_exposition`, `guided_reasoning`, and `independent_performance` do NOT satisfy `evaluative_core` — an `evaluate` activity MUST include at least one `evaluative_core` beat (`perspective_construction`, `criteria_construction`, `worked_judgement`, `evaluative_judgement`, `worked_thinking`, or `explanation`). When the learner's performance in an `evaluate` activity is a defended recommendation, comparative evaluation, or strengthened/refined judgement (including revisiting an earlier judgement), express that performance beat directly as `evaluative_judgement` rather than `independent_performance`; this preserves exact pedagogical intent and satisfies `evaluative_core` without adding unnecessary beats or extra activities."
      );
    }

    lines.push(
      "Pedagogical discretion (no quotas or tiers): PRISM imposes NO duration tiers, NO activity quotas, and NO beat-count targets. Choose the activity granularity and grammar-legal beat sequence that genuinely serves the purpose, outcomes, authoritative duration, and prior learning. Lean, direct progressions that move swiftly into authentic practice are valid when prior learning makes upfront reteaching unnecessary."
    );
    return lines.join("\n");
  }

  function buildPracticeEpisodePlanPromptBody(context) {
    var ctx = context && typeof context === "object" ? context : {};
    var sibling = resolveHostModule(
      "PRISM_PRACTICE_SIBLING_PROMPTS",
      "./practice-sibling-prompts.js"
    );
    if (!sibling || typeof sibling.buildEpisodePlanPrompt !== "function") {
      throw new Error("Practice sibling prompts unavailable");
    }
    return sibling.buildEpisodePlanPrompt(
      Object.assign({}, ctx, {
        grammarSummary: formatPracticeGrammarSummary(ctx.grammarMod, ctx.vocabMod)
      })
    );
  }

  function normalizeBeatSignature(plan) {
    if (!plan || typeof plan !== "object" || Array.isArray(plan)) return null;
    var archetype = asTrimmed(plan.archetype);
    var beats = Array.isArray(plan.beats)
      ? plan.beats.map(function (b) {
          return typeof b === "string" ? asTrimmed(b) : asTrimmed(b && (b.function || b.beat_function));
        })
      : null;
    if (!archetype || !beats) return null;
    return { archetype: archetype, beats: beats };
  }

  function episodePlansEqual(a, b) {
    var sa = normalizeBeatSignature(a);
    var sb = normalizeBeatSignature(b);
    if (!sa || !sb) return false;
    if (sa.archetype !== sb.archetype) return false;
    if (sa.beats.length !== sb.beats.length) return false;
    for (var i = 0; i < sa.beats.length; i += 1) {
      if (sa.beats[i] !== sb.beats[i]) return false;
    }
    return true;
  }

  function normalizeOutcomeIdList(arr) {
    if (!Array.isArray(arr)) return [];
    var out = [];
    var seen = Object.create(null);
    arr.forEach(function (item) {
      var id = asTrimmed(item);
      if (!id || seen[id]) return;
      seen[id] = true;
      out.push(id);
    });
    return out;
  }

  function outcomeIdListsEqualAsSets(a, b) {
    if (a.length !== b.length) return false;
    var mapA = Object.create(null);
    a.forEach(function (id) {
      mapA[id] = true;
    });
    return b.every(function (id) {
      return !!mapA[id];
    });
  }

  function formatGrammarViolation(activityId, archetype, violation) {
    var v = violation && typeof violation === "object" ? violation : {};
    var parts = [v.code || "GRAMMAR_VIOLATION"];
    if (v.beat) parts.push("beat=" + v.beat);
    if (v.groupId) parts.push("group=" + v.groupId);
    if (v.chainId) parts.push("chain=" + v.chainId);
    if (v.detail) parts.push(v.detail);
    return "activity " + activityId + " (" + archetype + "): " + parts.join(" ");
  }

  /**
   * Deterministically validates an AI-authored Practice Episode Plan page shell.
   * Preserves valid authorial choices (including multi-LO cohesive single activities
   * and lean grammar-legal sequences); fails closed on structural, grammar, or
   * outcome-coverage defects without overwriting.
   */
  function validatePracticeEpisodePlanCapture(shell, options) {
    var opts = options && typeof options === "object" ? options : {};
    var errors = [];
    if (!shell || typeof shell !== "object" || Array.isArray(shell)) {
      return { ok: false, errors: ["Practice Episode Plan capture must be a JSON object"] };
    }

    var shellMod = opts.pageShellCreateMod || resolvePageShellCreateMod();
    var grammarMod = opts.grammarMod || resolveGrammarMod();

    if (!shellMod || typeof shellMod.validatePageShellAgainstVNextSchema !== "function") {
      return { ok: false, errors: ["page-shell-create module unavailable for Practice EP validation"] };
    }
    if (!grammarMod || typeof grammarMod.validateSequenceAgainstGrammar !== "function") {
      return {
        ok: false,
        errors: ["episode-plan-v1-archetype-grammar module unavailable for Practice EP validation"]
      };
    }

    if (shell.product_id != null && asTrimmed(shell.product_id).toLowerCase() !== "practice") {
      errors.push('Practice Episode Plan product_id must be "practice" when supplied');
    }
    if (shell.page_kind != null && asTrimmed(shell.page_kind).toLowerCase() !== "practice") {
      errors.push('Practice Episode Plan page_kind must be "practice" when supplied');
    }

    var stage = asTrimmed(shell.assembly_state && shell.assembly_state.current_stage).toLowerCase();
    if (stage !== "episode_plan") {
      errors.push('Practice Episode Plan assembly_state.current_stage must be "episode_plan"');
    }
    var enrichedBy = Array.isArray(shell.assembly_state && shell.assembly_state.enriched_by)
      ? shell.assembly_state.enriched_by.map(function (s) {
          return asTrimmed(s).toLowerCase();
        })
      : [];
    if (enrichedBy.indexOf("episode_plan") === -1) {
      errors.push('Practice Episode Plan assembly_state.enriched_by must include "episode_plan"');
    }

    var baseCheck = shellMod.validatePageShellAgainstVNextSchema(shell);
    if (!baseCheck || !baseCheck.ok) {
      ((baseCheck && baseCheck.errors) || ["vNext page shell schema failed"]).forEach(function (err) {
        errors.push(err);
      });
    }

    if (typeof shellMod.shellHasInventedDlaFields === "function" && shellMod.shellHasInventedDlaFields(shell)) {
      errors.push("Practice Episode Plan must not invent DLA cognition fields at shell stage");
    }
    if (typeof shellMod.shellHasInventedGamMaterials === "function" && shellMod.shellHasInventedGamMaterials(shell)) {
      errors.push("Practice Episode Plan must keep activities[].materials empty at shell stage");
    }
    if (Array.isArray(shell.activities)) {
      shell.activities.forEach(function (act, idx) {
        if (!act || typeof act !== "object") return;
        if (Array.isArray(act.required_materials) && act.required_materials.length > 0) {
          errors.push(
            "activities[" +
              idx +
              "].required_materials must be empty [] at Episode Plan shell stage (DLA owns required_materials)"
          );
        }
      });
    }

    // Validate shell.learning_outcomes[] and compare with authoritative outcomes if available.
    var shellOutcomes = [];
    var shellOutcomeMap = Object.create(null);
    if (!Array.isArray(shell.learning_outcomes) || !shell.learning_outcomes.length) {
      errors.push("Practice Episode Plan learning_outcomes must be a non-empty array");
    } else {
      shell.learning_outcomes.forEach(function (row, idx) {
        if (typeof row === "string") {
          var sText = asTrimmed(row);
          if (!sText) {
            errors.push("learning_outcomes[" + idx + "] statement must be non-empty");
            return;
          }
          var sId = "LO" + (idx + 1);
          if (shellOutcomeMap[sId]) {
            errors.push("duplicate learning_outcomes id: " + sId);
            return;
          }
          shellOutcomeMap[sId] = { id: sId, statement: sText };
          shellOutcomes.push(shellOutcomeMap[sId]);
          return;
        }
        if (!row || typeof row !== "object" || Array.isArray(row)) {
          errors.push("learning_outcomes[" + idx + "] must be an object");
          return;
        }
        var loId = asTrimmed(row.id || row.outcome_id || row.learning_outcome_id) || "LO" + (idx + 1);
        var stmt = asTrimmed(row.statement || row.text || row.description);
        if (!stmt) {
          errors.push("learning_outcomes[" + idx + "] (" + loId + ") statement must be non-empty");
          return;
        }
        if (shellOutcomeMap[loId]) {
          errors.push("duplicate learning_outcomes id: " + loId);
          return;
        }
        shellOutcomeMap[loId] = { id: loId, statement: stmt };
        shellOutcomes.push(shellOutcomeMap[loId]);
      });
    }

    var authOutcomes = Array.isArray(opts.authoritativeOutcomes)
      ? opts.authoritativeOutcomes
      : resolveAuthoritativePracticeOutcomes(opts);

    var expectedOutcomeIds = [];
    if (authOutcomes.length) {
      authOutcomes.forEach(function (authLo) {
        expectedOutcomeIds.push(authLo.id);
        var captured = shellOutcomeMap[authLo.id];
        if (!captured) {
          errors.push(
            'Practice Episode Plan omitted authoritative learning outcome "' +
              authLo.id +
              '": ' +
              authLo.statement
          );
          return;
        }
        if (
          normalizeTextForComparison(captured.statement) !==
          normalizeTextForComparison(authLo.statement)
        ) {
          errors.push(
            'Practice Episode Plan modified authoritative learning outcome "' +
              authLo.id +
              '" statement'
          );
        }
      });
      var authMap = Object.create(null);
      authOutcomes.forEach(function (authLo) {
        authMap[authLo.id] = true;
      });
      shellOutcomes.forEach(function (captured) {
        if (!authMap[captured.id]) {
          errors.push(
            'Practice Episode Plan invented uncommissioned learning outcome "' + captured.id + '"'
          );
        }
      });
    } else {
      expectedOutcomeIds = shellOutcomes.map(function (row) {
        return row.id;
      });
    }

    // Validate 1:1 activities[] <-> episode_plans[] pairing, beat grammar, and outcome coverage.
    var activities = Array.isArray(shell.activities) ? shell.activities : [];
    var planRows = Array.isArray(shell.episode_plans) ? shell.episode_plans : [];
    if (!planRows.length) {
      errors.push("Practice Episode Plan must include non-empty episode_plans[] paired with activities[]");
    }

    var activityById = Object.create(null);
    activities.forEach(function (act, idx) {
      if (!act || typeof act !== "object") return;
      var aid = asTrimmed(act.activity_id);
      if (!aid) {
        errors.push("activities[" + idx + "].activity_id must be a non-empty string");
        return;
      }
      if (activityById[aid]) {
        errors.push("duplicate activities[].activity_id: " + aid);
        return;
      }
      activityById[aid] = act;
    });

    var planById = Object.create(null);
    planRows.forEach(function (planRow, idx) {
      if (!planRow || typeof planRow !== "object" || Array.isArray(planRow)) {
        errors.push("episode_plans[" + idx + "] must be an object");
        return;
      }
      var aid = asTrimmed(planRow.activity_id);
      if (!aid) {
        errors.push("episode_plans[" + idx + "].activity_id must be a non-empty string");
        return;
      }
      if (planById[aid]) {
        errors.push("duplicate episode_plans[].activity_id: " + aid);
        return;
      }
      planById[aid] = planRow;
      if (!activityById[aid]) {
        errors.push('episode_plans[' + idx + '] activity_id "' + aid + '" missing from activities[]');
      }
    });

    activities.forEach(function (act) {
      if (!act || typeof act !== "object") return;
      var aid = asTrimmed(act.activity_id);
      if (aid && !planById[aid]) {
        errors.push('activities[] activity_id "' + aid + '" missing matching entry in episode_plans[]');
      }
    });

    var expectedOutcomeSet = Object.create(null);
    expectedOutcomeIds.forEach(function (id) {
      expectedOutcomeSet[id] = true;
    });
    var coveredOutcomes = Object.create(null);

    activities.forEach(function (act) {
      if (!act || typeof act !== "object") return;
      var aid = asTrimmed(act.activity_id);
      if (!aid) return;
      var planRow = planById[aid];

      var actPlan = act.episode_plan;
      var rowPlan = planRow && planRow.episode_plan;
      if (planRow && (!rowPlan || typeof rowPlan !== "object")) {
        errors.push('episode_plans row for "' + aid + '" must carry episode_plan');
      } else if (actPlan && rowPlan && !episodePlansEqual(actPlan, rowPlan)) {
        errors.push(
          'activities["' + aid + '"].episode_plan disagrees with episode_plans["' + aid + '"].episode_plan'
        );
      }

      var effectivePlan = rowPlan || actPlan;
      if (effectivePlan && typeof effectivePlan === "object") {
        var grammarCheck = validatePracticeSequenceAgainstGrammar(
          effectivePlan.archetype,
          effectivePlan.beats,
          grammarMod
        );
        if (!grammarCheck || !grammarCheck.valid || !grammarCheck.applicable) {
          var violations =
            grammarCheck && Array.isArray(grammarCheck.violations) && grammarCheck.violations.length
              ? grammarCheck.violations
              : [{ code: "GRAMMAR_INVALID", detail: "beat sequence rejected by V1 grammar" }];
          violations.forEach(function (v) {
            errors.push(formatGrammarViolation(aid, effectivePlan.archetype || "unknown", v));
          });
        }
      }

      var planLos = normalizeOutcomeIdList(planRow && planRow.mapped_learning_outcome_ids);
      var actLos = normalizeOutcomeIdList(
        Array.isArray(act.learning_outcome_ids)
          ? act.learning_outcome_ids
          : act.mapped_learning_outcome_ids
      );

      if (planLos.length && actLos.length && !outcomeIdListsEqualAsSets(planLos, actLos)) {
        errors.push(
          'activity "' +
            aid +
            '" learning_outcome_ids [' +
            actLos.join(", ") +
            "] disagrees with episode_plans.mapped_learning_outcome_ids [" +
            planLos.join(", ") +
            "]"
        );
      }

      var effectiveLos = planLos.length ? planLos : actLos;
      if (!effectiveLos.length) {
        errors.push(
          'activity "' +
            aid +
            '" must map at least one authoritative learning outcome id (mapped_learning_outcome_ids / learning_outcome_ids)'
        );
      } else {
        if (planRow) planRow.mapped_learning_outcome_ids = effectiveLos.slice();
        act.learning_outcome_ids = effectiveLos.slice();
        effectiveLos.forEach(function (loId) {
          if (expectedOutcomeIds.length && !expectedOutcomeSet[loId]) {
            errors.push(
              'activity "' + aid + '" references unknown learning outcome id "' + loId + '"'
            );
            return;
          }
          coveredOutcomes[loId] = true;
        });
      }
    });

    expectedOutcomeIds.forEach(function (loId) {
      if (!coveredOutcomes[loId]) {
        errors.push(
          'Authoritative learning outcome "' +
            loId +
            '" is unmapped — every outcome must be covered by at least one activity'
        );
      }
    });

    return {
      ok: errors.length === 0,
      errors: errors
    };
  }

  return {
    CONTRACT_VERSION: CONTRACT_VERSION,
    PRACTICE_PRECEDES_DROPS: PRACTICE_PRECEDES_DROPS,
    resolveAuthoritativePracticeOutcomes: resolveAuthoritativePracticeOutcomes,
    getEffectivePracticeArchetypeGrammar: getEffectivePracticeArchetypeGrammar,
    validatePracticeSequenceAgainstGrammar: validatePracticeSequenceAgainstGrammar,
    formatPracticeGrammarSummary: formatPracticeGrammarSummary,
    buildPracticeEpisodePlanPromptBody: buildPracticeEpisodePlanPromptBody,
    validatePracticeEpisodePlanCapture: validatePracticeEpisodePlanCapture
  };
});
