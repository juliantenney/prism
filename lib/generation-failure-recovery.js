/**
 * Sprint 106 M1 — Shared generation-failure recovery prompt assembly and
 * structured inability-report recognition (PB-FA-048 / S106-D02).
 *
 * Pure helpers only: no storage, no DOM, no LLM call.
 * Rejected / inability payloads must never be treated as accepted captures by callers.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof root !== "undefined") {
    root.PRISM_GENERATION_FAILURE_RECOVERY = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var INABILITY_ARTIFACT_TYPE = "prism_generation_inability_report";
  var INABILITY_SCHEMA_VERSION = "1.0.0";
  var MODULE_VERSION = "s106_m1_v1";
  var RECOVERY_PROMPT_MARKER = "PRISM_GENERATION_RECOVERY_PROMPT_V1";

  var CONSECUTIVE_SOFT_GUIDANCE_THRESHOLD = 3;

  function asTrimmedString(value) {
    return value == null ? "" : String(value).trim();
  }

  function isPlainObject(value) {
    return !!(value && typeof value === "object" && !Array.isArray(value));
  }

  /**
   * Stable non-cryptographic fingerprint for prompt snapshot comparison.
   */
  function fingerprintPromptText(text) {
    var s = String(text == null ? "" : text);
    var hash = 2166136261;
    for (var i = 0; i < s.length; i += 1) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return "fnv1a32:" + (hash >>> 0).toString(16).padStart(8, "0") + ":" + String(s.length);
  }

  /**
   * Extract a single JSON object candidate from raw paste (S106-D02 R1).
   * Standalone JSON, or exactly one whole-paste ```json block using the same
   * shape as extractSingleFencedJsonBody (raw JSON or one fenced ```json block).
   * Prose around a fence is not a structured inability report.
   */
  function extractSingleJsonObjectCandidate(raw) {
    var text = asTrimmedString(raw);
    if (!text) {
      return {
        ok: false,
        code: "empty_capture",
        errors: ["empty_capture"],
        message: "Capture is empty.",
        body: "",
        form: null
      };
    }

    var body = text;
    var form = "raw";
    if (/^```/.test(text)) {
      var jsonOpens = text.match(/```json\b/gi) || [];
      if (jsonOpens.length > 1) {
        return {
          ok: false,
          code: "multiple_fenced_blocks",
          errors: ["multiple_fenced_blocks"],
          message: "Expected exactly one fenced JSON object.",
          body: "",
          form: "fenced"
        };
      }
      var wholeFence = text.match(/^```json\s*\r?\n([\s\S]*?)\r?\n```\s*$/i);
      if (!wholeFence) {
        return {
          ok: false,
          code: "invalid_fenced_block",
          errors: ["invalid_fenced_block"],
          message: "Expected raw JSON or exactly one fenced ```json block.",
          body: "",
          form: "fenced"
        };
      }
      body = String(wholeFence[1] || "").trim();
      form = "fenced";
      if (!body) {
        return {
          ok: false,
          code: "empty_fenced_json",
          errors: ["empty_fenced_json"],
          message: "Fenced JSON block is empty.",
          body: "",
          form: form
        };
      }
    }

    try {
      var parsed = JSON.parse(body);
      if (!isPlainObject(parsed)) {
        return {
          ok: false,
          code: "json_root_must_be_object",
          errors: ["json_root_must_be_object"],
          message: "JSON root must be a single object.",
          body: body,
          form: form
        };
      }
      return {
        ok: true,
        parsed: parsed,
        body: body,
        form: form,
        json: JSON.stringify(parsed, null, 2),
        errors: [],
        message: ""
      };
    } catch (err) {
      return {
        ok: false,
        code: "invalid_json",
        errors: ["invalid_json"],
        message: "Invalid JSON: " + String((err && err.message) || err || "parse error"),
        body: body,
        form: form
      };
    }
  }

  function normalizeUnsatisfiedRequirements(list) {
    if (!Array.isArray(list)) return null;
    var out = [];
    for (var i = 0; i < list.length; i += 1) {
      var row = list[i];
      if (!isPlainObject(row)) return null;
      var requirement = asTrimmedString(row.requirement);
      var reason = asTrimmedString(row.reason);
      if (!requirement || !reason) return null;
      out.push({ requirement: requirement, reason: reason });
    }
    if (!out.length) return null;
    return out;
  }

  /**
   * Recognise a structured inability report (S106-D02 R1).
   * Free-text apologies and ordinary artefacts are not recognised.
   */
  function recognizeGenerationInabilityReport(raw) {
    var extracted = extractSingleJsonObjectCandidate(raw);
    if (!extracted.ok) {
      return {
        ok: false,
        recognized: false,
        classification: "not_inability_report",
        code: extracted.code || "not_json_object",
        errors: extracted.errors || ["not_json_object"],
        message: extracted.message || "Not a structured inability report.",
        form: extracted.form,
        parsed: null
      };
    }

    var parsed = extracted.parsed;
    var artifactType = asTrimmedString(parsed.artifact_type);
    if (artifactType !== INABILITY_ARTIFACT_TYPE) {
      return {
        ok: false,
        recognized: false,
        classification: "not_inability_report",
        code: "wrong_artifact_type",
        errors: ["wrong_artifact_type"],
        message: "Not a prism_generation_inability_report artefact.",
        form: extracted.form,
        parsed: parsed
      };
    }

    var errors = [];
    var schemaVersion = asTrimmedString(parsed.schema_version);
    if (schemaVersion !== INABILITY_SCHEMA_VERSION) {
      errors.push("invalid_schema_version");
    }
    if (parsed.cannot_satisfy !== true) {
      errors.push("cannot_satisfy_must_be_true");
    }
    var requirements = normalizeUnsatisfiedRequirements(parsed.unsatisfied_requirements);
    if (!requirements) {
      errors.push("invalid_unsatisfied_requirements");
    }
    var summary = asTrimmedString(parsed.summary);
    if (!summary) {
      errors.push("missing_summary");
    }

    if (errors.length) {
      return {
        ok: false,
        recognized: false,
        classification: "invalid_inability_report",
        code: errors[0],
        errors: errors,
        message:
          "Inability report was recognised by artifact_type but failed contract validation: " +
          errors.join("; "),
        form: extracted.form,
        parsed: parsed
      };
    }

    var normalized = {
      artifact_type: INABILITY_ARTIFACT_TYPE,
      schema_version: INABILITY_SCHEMA_VERSION,
      cannot_satisfy: true,
      unsatisfied_requirements: requirements,
      summary: summary
    };

    return {
      ok: true,
      recognized: true,
      classification: "inability_report",
      code: "inability_report",
      errors: [],
      message: "",
      form: extracted.form,
      parsed: normalized,
      json: JSON.stringify(normalized, null, 2),
      // Callers must never write this into accepted final/raw slots.
      mustNotAcceptAsCapture: true
    };
  }

  /**
   * Plain-language presentation of an AI inability report (S106-D02 additional #2).
   * Attribution is explicitly to the AI, not PRISM.
   */
  function formatInabilityReportForUser(report) {
    var parsed =
      report && report.parsed && isPlainObject(report.parsed)
        ? report.parsed
        : report && isPlainObject(report)
          ? report
          : null;
    if (!parsed || parsed.cannot_satisfy !== true) {
      return {
        ok: false,
        headline: "",
        body: "",
        attribution: "",
        requirementLines: []
      };
    }
    var lines = [];
    var reqs = Array.isArray(parsed.unsatisfied_requirements)
      ? parsed.unsatisfied_requirements
      : [];
    for (var i = 0; i < reqs.length; i += 1) {
      var row = reqs[i] || {};
      lines.push(
        "• " + asTrimmedString(row.requirement) + " — " + asTrimmedString(row.reason)
      );
    }
    var summary = asTrimmedString(parsed.summary);
    var bodyParts = [];
    bodyParts.push("The AI said it couldn't meet this step.");
    if (summary) bodyParts.push(summary);
    if (lines.length) {
      bodyParts.push("It couldn't meet:");
      bodyParts.push(lines.join("\n"));
    }
    return {
      ok: true,
      headline: "The AI needs your help",
      body: bodyParts.join("\n\n"),
      attribution: "ai_reported",
      requirementLines: lines,
      summary: summary
    };
  }

  function normalizeValidationFindings(input) {
    var src = input && typeof input === "object" ? input : {};
    var human = [];
    if (Array.isArray(src.human_findings)) {
      src.human_findings.forEach(function (line) {
        var t = asTrimmedString(line);
        if (t) human.push(t);
      });
    } else if (asTrimmedString(src.human_findings)) {
      human.push(asTrimmedString(src.human_findings));
    } else if (asTrimmedString(src.message)) {
      human.push(asTrimmedString(src.message));
    }
    var structured = isPlainObject(src.structured_diagnostics)
      ? src.structured_diagnostics
      : {};
    var codes = [];
    if (Array.isArray(src.errors)) {
      src.errors.forEach(function (c) {
        var t = asTrimmedString(c);
        if (t) codes.push(t);
      });
    }
    if (Array.isArray(structured.errors)) {
      structured.errors.forEach(function (c) {
        var t = asTrimmedString(c);
        if (t && codes.indexOf(t) === -1) codes.push(t);
      });
    }
    var code = asTrimmedString(src.code || structured.code);
    if (code && codes.indexOf(code) === -1) codes.unshift(code);
    if (!human.length && codes.length) {
      human.push("Validation failed: " + codes.join("; "));
    }
    if (!human.length) {
      human.push("The previous response did not meet the requirements for this step.");
    }
    return {
      human_findings: human,
      structured_diagnostics: {
        code: code || (codes[0] || ""),
        errors: codes,
        raw_maps: isPlainObject(structured.raw_maps) ? structured.raw_maps : {}
      },
      validator_id: asTrimmedString(src.validator_id) || null,
      validator_version: asTrimmedString(src.validator_version) || null
    };
  }

  /**
   * Resolve which prompt text to use for recovery (S106-D02 R2).
   */
  function resolveRecoveryPromptSource(options) {
    var opts = options && typeof options === "object" ? options : {};
    var snapshotText = String(opts.snapshotPromptText == null ? "" : opts.snapshotPromptText);
    var reconstructedText = String(
      opts.reconstructedPromptText == null ? "" : opts.reconstructedPromptText
    );
    if (!asTrimmedString(snapshotText)) snapshotText = "";
    if (!asTrimmedString(reconstructedText)) reconstructedText = "";
    var snapshotFp =
      asTrimmedString(opts.snapshotFingerprint) ||
      (snapshotText ? fingerprintPromptText(snapshotText) : "");
    var reconstructedFp =
      asTrimmedString(opts.reconstructedFingerprint) ||
      (reconstructedText ? fingerprintPromptText(reconstructedText) : "");
    var upstreamChanged = opts.upstreamChanged === true;

    if (snapshotText && upstreamChanged && reconstructedText && snapshotFp !== reconstructedFp) {
      return {
        ok: true,
        promptText: reconstructedText,
        source: "reconstructed",
        disclosedReconstruction: true,
        staleSnapshotDiscarded: true,
        promptFingerprint: reconstructedFp,
        disclosureMessage:
          "The saved generation prompt was out of date because upstream requirements changed. This revised prompt was rebuilt from the current step requirements."
      };
    }

    if (snapshotText) {
      return {
        ok: true,
        promptText: snapshotText,
        source: "snapshot",
        disclosedReconstruction: false,
        staleSnapshotDiscarded: false,
        promptFingerprint: snapshotFp || fingerprintPromptText(snapshotText),
        disclosureMessage: ""
      };
    }

    if (reconstructedText) {
      return {
        ok: true,
        promptText: reconstructedText,
        source: "reconstructed",
        disclosedReconstruction: true,
        staleSnapshotDiscarded: false,
        promptFingerprint: reconstructedFp || fingerprintPromptText(reconstructedText),
        disclosureMessage:
          "No copied generation prompt was available for this step. This revised prompt was rebuilt from the current step requirements."
      };
    }

    return {
      ok: false,
      promptText: "",
      source: "none",
      disclosedReconstruction: false,
      staleSnapshotDiscarded: false,
      promptFingerprint: "",
      disclosureMessage: "No generation prompt is available to build a recovery prompt.",
      code: "missing_original_prompt"
    };
  }

  function buildInabilityReportInstructionBlock() {
    return [
      "=== PATH B CONTRACT (INABILITY REPORT) ===",
      "Use Path B only when you cannot satisfy the original requirements.",
      "Do not use Path B to avoid a requirement you can meet.",
      "Do not emit a partial, approximate, or invented artefact.",
      "Do not emit a free-text apology in place of either path.",
      "unsatisfied_requirements must contain at least one item.",
      "Each item needs a non-empty requirement and a non-empty reason.",
      "When you choose Path B, return nothing except one of these forms:",
      "1) a single JSON object, or",
      "2) exactly one Markdown fenced ```json block containing that object,",
      "using this exact contract:",
      "{",
      '  "artifact_type": "' + INABILITY_ARTIFACT_TYPE + '",',
      '  "schema_version": "' + INABILITY_SCHEMA_VERSION + '",',
      '  "cannot_satisfy": true,',
      '  "unsatisfied_requirements": [',
      '    { "requirement": "<requirement text>", "reason": "<why it cannot be satisfied>" }',
      "  ],",
      '  "summary": "<short plain-language explanation>"',
      "}",
      "Path B must not also include the original-format artefact.",
      "When you choose Path A, do not use this contract. Follow the original generation prompt's output format exactly."
    ].join("\n");
  }

  function buildExclusiveOutputPathBlock() {
    return [
      "=== EXCLUSIVE OUTPUT PATHS (CHOOSE EXACTLY ONE) ===",
      "Path A — You can satisfy the original requirements:",
      "Return a COMPLETE REPLACEMENT response in the ORIGINAL output format required below.",
      "Do not relax, omit, or reinterpret those requirements.",
      "Do not wrap Path A output inside an inability report.",
      "",
      "Path B — You cannot satisfy the original requirements:",
      "Return ONLY the structured inability report described above.",
      "Do not return the original-format artefact on Path B.",
      "",
      "Never combine Path A and Path B in one response."
    ].join("\n");
  }

  /**
   * Deterministic recovery prompt. Always rooted in the original assembled prompt
   * text passed in — never in a previous recovery prompt.
   */
  function assembleGenerationRecoveryPrompt(input) {
    var opts = input && typeof input === "object" ? input : {};
    var source = resolveRecoveryPromptSource({
      snapshotPromptText: opts.originalAssembledPrompt,
      snapshotFingerprint: opts.originalPromptFingerprint,
      reconstructedPromptText: opts.reconstructedPromptText,
      reconstructedFingerprint: opts.reconstructedFingerprint,
      upstreamChanged: opts.upstreamChanged
    });

    if (!source.ok || !asTrimmedString(source.promptText)) {
      return {
        ok: false,
        code: source.code || "missing_original_prompt",
        errors: [source.code || "missing_original_prompt"],
        message: source.disclosureMessage || "Original assembled prompt is required.",
        recoveryPromptText: "",
        promptSource: source
      };
    }

    var originalPrompt = source.promptText;

    // Guard: never treat a prior recovery prompt as the original base.
    if (originalPrompt.indexOf(RECOVERY_PROMPT_MARKER) !== -1) {
      return {
        ok: false,
        code: "recovery_prompt_must_not_be_rebased",
        errors: ["recovery_prompt_must_not_be_rebased"],
        message:
          "Recovery prompts must be assembled from the original generation prompt, not from a previous recovery prompt.",
        recoveryPromptText: "",
        promptSource: source
      };
    }

    var findings = normalizeValidationFindings(opts.findings || opts.validationFindings || {});
    var findingLines = findings.human_findings.map(function (line, idx) {
      return String(idx + 1) + ". " + line;
    });
    if (findings.structured_diagnostics.errors.length) {
      findingLines.push(
        "Structured codes: " + findings.structured_diagnostics.errors.join("; ")
      );
    }

    var attemptNote = "";
    var attemptIndex =
      typeof opts.attemptIndex === "number" && isFinite(opts.attemptIndex)
        ? Math.max(0, Math.floor(opts.attemptIndex))
        : null;
    if (attemptIndex != null) {
      attemptNote = "Recovery attempt context index: " + String(attemptIndex) + ".";
    }

    var sections = [];
    sections.push(RECOVERY_PROMPT_MARKER);
    sections.push(
      [
        "=== RECOVERY FRAMING ===",
        "Your previous response could not be used by PRISM because it failed required checks.",
        "Undertake the generation task again.",
        "Address the identified problems without relaxing any other requirements.",
        "Choose exactly one path, as specified below.",
        "Path A: if you can satisfy the requirements, provide a complete replacement in the original output format.",
        "Path B: if you cannot, return only the structured inability report. Do not invent a partial artefact.",
        attemptNote
      ]
        .filter(Boolean)
        .join("\n")
    );
    sections.push(
      ["=== VALIDATION FINDINGS FROM THE REJECTED RESPONSE ==="].concat(findingLines).join("\n")
    );
    sections.push(buildInabilityReportInstructionBlock());
    sections.push(buildExclusiveOutputPathBlock());
    if (source.disclosedReconstruction && asTrimmedString(source.disclosureMessage)) {
      sections.push(
        ["=== PROMPT SOURCE NOTE (FOR THE HUMAN OPERATOR; OBEY THE TASK BELOW) ===", source.disclosureMessage].join(
          "\n"
        )
      );
    }
    sections.push(
      [
        "=== ORIGINAL GENERATION PROMPT (AUTHORITATIVE REQUIREMENTS & OUTPUT FORMAT) ===",
        "The following block is the original assembled generation prompt.",
        "Its requirements and output-format instructions remain fully in force for Path A.",
        "----- ORIGINAL PROMPT BEGIN -----",
        originalPrompt,
        "----- ORIGINAL PROMPT END -----"
      ].join("\n")
    );
    sections.push(
      [
        "=== CLOSING RESTATEMENT ===",
        "Choose exactly one exclusive path:",
        "Path A: complete replacement in the original output format above, fixing the listed findings.",
        "Path B: structured inability report only, if you cannot satisfy the requirements.",
        "Do not mix paths. Do not omit required Path A fields to approximate success."
      ].join("\n")
    );

    return {
      ok: true,
      code: "ok",
      errors: [],
      message: "",
      recoveryPromptText: sections.join("\n\n"),
      originalPromptFingerprint: fingerprintPromptText(originalPrompt),
      findings: findings,
      promptSource: source,
      inabilityContract: {
        artifact_type: INABILITY_ARTIFACT_TYPE,
        schema_version: INABILITY_SCHEMA_VERSION
      },
      moduleVersion: MODULE_VERSION,
      marker: RECOVERY_PROMPT_MARKER
    };
  }

  /**
   * Soft guidance after consecutive unsuccessful submissions (no hard limit).
   * consecutiveUnsuccessfulCount is distinct from diagnostic ring length.
   */
  var ORDINARY_RECOVERY_GUIDANCE =
    "PRISM couldn't use this response. Copy the revised prompt into your AI chat, then paste the new response.";
  var INABILITY_RECOVERY_GUIDANCE =
    "Review what the AI couldn't do before you try again. If something is missing, update your brief or earlier steps. Then copy the revised prompt into your AI chat and paste the new response.";
  var REPEATED_FAILURE_GUIDANCE =
    "Still having trouble? Check your brief and earlier steps, or download the support information and seek help.";
  var RECOVERY_HEADING = "Let's try again";
  var INABILITY_HEADING = "The AI needs your help";

  function buildRecoveryUserGuidance(options) {
    var opts = options && typeof options === "object" ? options : {};
    var count =
      typeof opts.consecutiveUnsuccessfulCount === "number" &&
      isFinite(opts.consecutiveUnsuccessfulCount)
        ? Math.max(0, Math.floor(opts.consecutiveUnsuccessfulCount))
        : 0;
    var classification = asTrimmedString(opts.classification) || "validation_failure";
    var elevated = count >= CONSECUTIVE_SOFT_GUIDANCE_THRESHOLD;
    var inability = classification === "inability_report";
    var guidance = inability ? INABILITY_RECOVERY_GUIDANCE : ORDINARY_RECOVERY_GUIDANCE;
    if (elevated) guidance = guidance + "\n\n" + REPEATED_FAILURE_GUIDANCE;

    return {
      tone: inability ? "inability" : elevated ? "elevated" : "standard",
      consecutiveUnsuccessfulCount: count,
      softThresholdReached: elevated,
      hardRetryLimit: false,
      headline: inability ? INABILITY_HEADING : RECOVERY_HEADING,
      guidance: guidance,
      repeatedFailureGuidance: elevated ? REPEATED_FAILURE_GUIDANCE : "",
      recommendSupport: elevated
    };
  }

  /**
   * Work-status copy must reflect actual state flags from the caller (S106-D02 #6).
   * This helper never invents “unchanged” claims.
   */
  function buildWorkStatusMessage(state) {
    var s = state && typeof state === "object" ? state : {};
    var stepComplete = s.stepComplete === true;
    var hasAuthoritativeCapture = s.hasAuthoritativeCapture === true;
    var authoritativeCaptureMatchesSubmission = s.authoritativeCaptureMatchesSubmission === true;
    var downstreamInvalidated = s.downstreamInvalidated === true;
    var laterSteps = downstreamInvalidated
      ? "Later steps that use this one need to be done again."
      : "";

    if (stepComplete && hasAuthoritativeCapture && authoritativeCaptureMatchesSubmission) {
      return {
        text: laterSteps,
        claimsPreviousSavedUnchanged: false
      };
    }

    if (hasAuthoritativeCapture && !authoritativeCaptureMatchesSubmission && s.canClaimPriorAcceptRemains === true) {
      return {
        text: laterSteps
          ? "Your earlier result for this step is still saved. " + laterSteps
          : "Your earlier result for this step is still saved.",
        claimsPreviousSavedUnchanged: true
      };
    }

    return {
      text: laterSteps,
      claimsPreviousSavedUnchanged: false
    };
  }

  function buildSupportDownloadDisclosure() {
    return {
      text: "Support information may contain your content and AI responses.",
      automaticTransmission: false
    };
  }

  function createEmptyConsecutiveFailureState() {
    return { consecutiveUnsuccessfulCount: 0 };
  }

  function recordUnsuccessfulSubmission(state) {
    var prev =
      state && typeof state.consecutiveUnsuccessfulCount === "number"
        ? Math.max(0, Math.floor(state.consecutiveUnsuccessfulCount))
        : 0;
    return { consecutiveUnsuccessfulCount: prev + 1 };
  }

  function resetConsecutiveFailureState() {
    return createEmptyConsecutiveFailureState();
  }

  return {
    MODULE_VERSION: MODULE_VERSION,
    INABILITY_ARTIFACT_TYPE: INABILITY_ARTIFACT_TYPE,
    INABILITY_SCHEMA_VERSION: INABILITY_SCHEMA_VERSION,
    RECOVERY_PROMPT_MARKER: RECOVERY_PROMPT_MARKER,
    CONSECUTIVE_SOFT_GUIDANCE_THRESHOLD: CONSECUTIVE_SOFT_GUIDANCE_THRESHOLD,
    fingerprintPromptText: fingerprintPromptText,
    extractSingleJsonObjectCandidate: extractSingleJsonObjectCandidate,
    recognizeGenerationInabilityReport: recognizeGenerationInabilityReport,
    formatInabilityReportForUser: formatInabilityReportForUser,
    normalizeValidationFindings: normalizeValidationFindings,
    resolveRecoveryPromptSource: resolveRecoveryPromptSource,
    assembleGenerationRecoveryPrompt: assembleGenerationRecoveryPrompt,
    buildInabilityReportInstructionBlock: buildInabilityReportInstructionBlock,
    buildRecoveryUserGuidance: buildRecoveryUserGuidance,
    buildWorkStatusMessage: buildWorkStatusMessage,
    buildSupportDownloadDisclosure: buildSupportDownloadDisclosure,
    createEmptyConsecutiveFailureState: createEmptyConsecutiveFailureState,
    recordUnsuccessfulSubmission: recordUnsuccessfulSubmission,
    resetConsecutiveFailureState: resetConsecutiveFailureState
  };
});
