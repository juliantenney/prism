/**
 * Sprint 106 M2 — Diagnostic retention and export (PB-FA-048 / S106-D03).
 *
 * Durable ring of the last three distinct rejected submissions per step.
 * Independent of recovery-prompt assembly and of accepted final/raw captures.
 * Storage failure is reported; it does not validate or reject a submission.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof root !== "undefined") {
    root.PRISM_GENERATION_FAILURE_DIAGNOSTICS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var MODULE_VERSION = "s106_m2_v1";
  var RECORD_VERSION = "1.0.0";
  var EXPORT_VERSION = "1.0.0";
  var RING_LIMIT = 3;
  var RING_PREFIX = "run_capture_failed:";
  var SNAPSHOT_PREFIX = "run_capture_prompt:";
  var SUPPORT_NOTICE =
    "This file may contain educational content, generation prompts, and AI responses. It was created on this device and has not been transmitted automatically.";

  var chains = Object.create(null);
  var epochs = Object.create(null);
  var fingerprintImpl = null;

  function asTrimmedString(value) {
    return value == null ? "" : String(value).trim();
  }

  function resourcesApi() {
    if (typeof PRISM_WORKFLOW_RESOURCES !== "undefined" && PRISM_WORKFLOW_RESOURCES) {
      return PRISM_WORKFLOW_RESOURCES;
    }
    return null;
  }

  function defaultFingerprint(text) {
    var s = String(text == null ? "" : text);
    var h1 = 2166136261;
    var h2 = 2166136261 ^ 0x811c9dc5;
    for (var i = 0; i < s.length; i += 1) {
      var c = s.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 16777619);
      h2 ^= c;
      h2 = Math.imul(h2, 2246822519);
    }
    return "fnv:" + (h1 >>> 0).toString(16) + ":" + (h2 >>> 0).toString(16) + ":" + String(s.length);
  }

  function fingerprintExact(text) {
    return fingerprintImpl(text);
  }

  fingerprintImpl = defaultFingerprint;

  function newAttemptId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return "gfd-" + crypto.randomUUID();
    }
    return "gfd-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
  }

  function epochOf(workflowId) {
    return epochs[workflowId] || 0;
  }

  function bumpEpoch(workflowId) {
    epochs[workflowId] = epochOf(workflowId) + 1;
    return epochs[workflowId];
  }

  function enqueue(workflowId, fn) {
    var prev = chains[workflowId] || Promise.resolve();
    var run = prev.then(
      function () {
        return fn();
      },
      function () {
        return fn();
      }
    );
    chains[workflowId] = run.then(
      function () {
        return null;
      },
      function () {
        return null;
      }
    );
    return run;
  }

  function ringSlot(stepId) {
    return RING_PREFIX + stepId + ":ring";
  }

  function promptsSlot(stepId) {
    return RING_PREFIX + stepId + ":prompts";
  }

  function snapshotSlot(stepId) {
    return SNAPSHOT_PREFIX + stepId + ":snapshot";
  }

  function isDiagnosticSlotKey(slot) {
    var key = String(slot || "");
    return key.indexOf(RING_PREFIX) === 0 || key.indexOf(SNAPSHOT_PREFIX) === 0;
  }

  function isAuthoritativeCaptureSlot(slot) {
    return /^run_capture:[^:].+:(final|raw)$/i.test(String(slot || ""));
  }

  function stepIdFromRingSlot(slot) {
    var key = String(slot || "");
    var suffix = ":ring";
    if (key.indexOf(RING_PREFIX) !== 0 || key.slice(-suffix.length) !== suffix) return "";
    return key.slice(RING_PREFIX.length, key.length - suffix.length);
  }

  function cloneJson(value, fallback) {
    try {
      return JSON.parse(JSON.stringify(value));
    } catch (_err) {
      return fallback;
    }
  }

  function uniqueSorted(list) {
    var seen = Object.create(null);
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (item) {
      var text = asTrimmedString(item);
      if (!text || seen[text]) return;
      seen[text] = true;
      out.push(text);
    });
    out.sort();
    return out;
  }

  function humanFindings(input) {
    var src = input && typeof input === "object" ? input : {};
    var lines = [];
    if (Array.isArray(src.human_findings)) {
      src.human_findings.forEach(function (line) {
        var text = line == null ? "" : String(line);
        if (asTrimmedString(text)) lines.push(text);
      });
    } else if (asTrimmedString(src.human_findings)) {
      lines.push(String(src.human_findings));
    } else if (asTrimmedString(src.message)) {
      lines.push(String(src.message));
    }
    return lines;
  }

  function errorCodes(input) {
    var src = input && typeof input === "object" ? input : {};
    var codes = [];
    if (Array.isArray(src.errors)) {
      src.errors.forEach(function (code) {
        var text = asTrimmedString(code);
        if (text) codes.push(text);
      });
    }
    var structured = src.structured_diagnostics;
    if (structured && Array.isArray(structured.errors)) {
      structured.errors.forEach(function (code) {
        var text = asTrimmedString(code);
        if (text && codes.indexOf(text) === -1) codes.push(text);
      });
    }
    var code = asTrimmedString(src.code || (structured && structured.code));
    if (code && codes.indexOf(code) === -1) codes.unshift(code);
    return codes;
  }

  function findingsFingerprint(findings) {
    var lines = humanFindings(findings)
      .map(function (line) {
        return asTrimmedString(line);
      })
      .filter(Boolean)
      .sort();
    return fingerprintExact(
      JSON.stringify({
        code: asTrimmedString(findings && (findings.code || (findings.structured_diagnostics || {}).code)),
        errors: uniqueSorted(errorCodes(findings)),
        human_findings: lines
      })
    );
  }

  function canonicalFindingsKeyFromParts(code, errors, humanLines) {
    return JSON.stringify({
      code: asTrimmedString(code),
      errors: uniqueSorted(errors),
      human_findings: (Array.isArray(humanLines) ? humanLines : [])
        .map(function (line) {
          return asTrimmedString(line);
        })
        .filter(Boolean)
        .sort()
    });
  }

  function canonicalFindingsKey(findings) {
    return canonicalFindingsKeyFromParts(
      findings && (findings.code || (findings.structured_diagnostics || {}).code),
      errorCodes(findings),
      humanFindings(findings)
    );
  }

  function canonicalRecordKey(entry) {
    var structured = entry && entry.structured_diagnostics;
    return canonicalFindingsKeyFromParts(
      structured && structured.code,
      structured && structured.errors,
      entry && entry.human_findings
    );
  }

  function submissionsMatchExactly(entry, submittedResponse, classification, findings) {
    return !!(
      entry &&
      entry.classification === classification &&
      String(entry.submitted_response) === String(submittedResponse) &&
      canonicalRecordKey(entry) === canonicalFindingsKey(findings)
    );
  }

  function allocatePromptStore(promptMap, promptText, assembledAt) {
    var fp = fingerprintExact(promptText);
    var existing = promptMap[fp];
    if (existing && String(existing.prompt_text) === String(promptText)) return fp;
    if (!existing) {
      promptMap[fp] = { prompt_text: String(promptText), assembled_at: assembledAt || "" };
      return fp;
    }
    var n = 2;
    var key = fp + "#" + n;
    while (promptMap[key] && String(promptMap[key].prompt_text) !== String(promptText)) {
      n += 1;
      key = fp + "#" + n;
      if (n > 64) break;
    }
    if (!promptMap[key] || String(promptMap[key].prompt_text) !== String(promptText)) {
      promptMap[key] = { prompt_text: String(promptText), assembled_at: assembledAt || "" };
    }
    return key;
  }

  function submissionIdentity(workflowId, stepId, submittedResponse, classification, findings) {
    return fingerprintExact(
      [
        workflowId,
        stepId,
        classification,
        String(submittedResponse),
        findingsFingerprint(findings)
      ].join("\n")
    );
  }

  function storageUnavailable(code, message) {
    return {
      ok: false,
      retained: false,
      mayClaimRetention: false,
      persistence: "failed",
      affectsValidation: false,
      affectsRecoveryAssembly: false,
      code: code || "storage_unavailable",
      message: message || "Diagnostic storage is unavailable.",
      ringLength: 0
    };
  }

  function listRows(workflowId) {
    var resources = resourcesApi();
    if (!resources || typeof resources.listActiveResources !== "function") {
      return Promise.reject(new Error("storage_unavailable"));
    }
    return resources.listActiveResources(workflowId);
  }

  function rowForSlot(rows, slotKey) {
    var list = Array.isArray(rows) ? rows : [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && String(list[i].slot_key || "") === slotKey) return list[i];
    }
    return null;
  }

  function readJsonSlot(rows, slotKey) {
    var row = rowForSlot(rows, slotKey);
    if (!row || row.text_payload == null || !String(row.text_payload).trim()) return null;
    try {
      return JSON.parse(String(row.text_payload));
    } catch (_err) {
      return null;
    }
  }

  function putJsonSlot(workflowId, slotKey, value) {
    var resources = resourcesApi();
    if (!resources || typeof resources.putTextResource !== "function") {
      return Promise.resolve({ ok: false, code: "storage_unavailable", message: "Diagnostic storage is unavailable." });
    }
    if (!isDiagnosticSlotKey(slotKey) || isAuthoritativeCaptureSlot(slotKey)) {
      return Promise.resolve({
        ok: false,
        code: "refused_authoritative_slot",
        message: "Diagnostic storage cannot write an accepted capture slot."
      });
    }
    return resources.putTextResource({
      workflow_id: workflowId,
      slot_key: slotKey,
      mime_type: "application/json",
      text_payload: JSON.stringify(value)
    });
  }

  function deleteSlots(workflowId, predicate) {
    var resources = resourcesApi();
    if (!resources || typeof resources.getStorageBackend !== "function") {
      return Promise.reject(new Error("storage_unavailable"));
    }
    return resources.getStorageBackend().then(function (backend) {
      return backend.listMetaByWorkflow(workflowId).then(function (rows) {
        var targets = (Array.isArray(rows) ? rows : []).filter(function (row) {
          return row && predicate(row);
        });
        var chain = Promise.resolve();
        var deleted = 0;
        targets.forEach(function (row) {
          chain = chain.then(function () {
            var id = asTrimmedString(row.resource_id);
            if (!id) return null;
            var payload =
              typeof backend.deletePayload === "function"
                ? backend.deletePayload(id).catch(function () {
                    return null;
                  })
                : Promise.resolve();
            return payload.then(function () {
              return backend.deleteMeta(id).then(function () {
                deleted += 1;
              });
            });
          });
        });
        return chain.then(function () {
          return deleted;
        });
      });
    });
  }

  function deleteDiagnosticResources(workflowId) {
    return deleteSlots(workflowId, function (row) {
      return (
        String(row.workflow_id || "") === workflowId &&
        isDiagnosticSlotKey(row.slot_key) &&
        !isAuthoritativeCaptureSlot(row.slot_key)
      );
    });
  }

  function normalizeClassification(value) {
    var text = asTrimmedString(value) || "validation_failure";
    if (text !== "validation_failure" && text !== "inability_report") return "";
    return text;
  }

  function baseOutcome(extra) {
    var out = {
      ok: false,
      retained: false,
      deduplicated: false,
      ignoredSilentIngress: false,
      mayClaimRetention: false,
      persistence: "failed",
      affectsValidation: false,
      affectsRecoveryAssembly: false,
      code: "",
      message: "",
      attemptId: "",
      ringLength: 0,
      droppedAttemptId: null
    };
    if (extra && typeof extra === "object") {
      Object.keys(extra).forEach(function (key) {
        out[key] = extra[key];
      });
    }
    return out;
  }

  function readRing(rows, stepId) {
    var parsed = readJsonSlot(rows, ringSlot(stepId));
    return Array.isArray(parsed) ? parsed : [];
  }

  function readPromptMap(rows, stepId) {
    var parsed = readJsonSlot(rows, promptsSlot(stepId));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  }

  function promptBodyForFingerprint(promptMap, fingerprint) {
    var row = promptMap && fingerprint ? promptMap[fingerprint] : null;
    if (!row || typeof row !== "object") return "";
    return row.prompt_text == null ? "" : String(row.prompt_text);
  }

  /**
   * Save the current assembled prompt for a later failure to bind.
   * Does not rewrite prompts already bound to existing ring entries.
   */
  function saveGenerationPromptSnapshot(input) {
    var opts = input && typeof input === "object" ? input : {};
    var workflowId = asTrimmedString(opts.workflowId || opts.workflow_id);
    var stepId = asTrimmedString(opts.stepId || opts.step_id);
    var promptText = opts.promptText == null && opts.prompt_text == null ? "" : String(opts.promptText != null ? opts.promptText : opts.prompt_text);
    if (!workflowId || !stepId) {
      return Promise.resolve(baseOutcome({ code: "invalid_input", message: "Workflow id and step id are required.", persistence: "failed" }));
    }
    if (!promptText) {
      return Promise.resolve(baseOutcome({ code: "missing_prompt", message: "Prompt snapshot text is required.", persistence: "failed" }));
    }
    var seen = epochOf(workflowId);
    return enqueue(workflowId, function () {
      if (epochOf(workflowId) !== seen) {
        return baseOutcome({
          ok: true,
          code: "superseded_by_cleanup",
          message: "Prompt snapshot was not saved because diagnostics were cleared.",
          persistence: "not_retained"
        });
      }
      var body = {
        prompt_text: promptText,
        prompt_fingerprint: fingerprintExact(promptText),
        assembled_at: asTrimmedString(opts.assembledAt || opts.assembled_at) || new Date().toISOString(),
        step_id: stepId,
        workflow_id: workflowId
      };
      return putJsonSlot(workflowId, snapshotSlot(stepId), body).then(function (wrote) {
        if (!wrote || wrote.ok !== true) {
          return baseOutcome({
            code: (wrote && wrote.code) || "storage_unavailable",
            message: (wrote && wrote.message) || "Prompt snapshot could not be saved.",
            persistence: "failed"
          });
        }
        if (epochOf(workflowId) !== seen) {
          return deleteDiagnosticResources(workflowId).then(function () {
            return baseOutcome({
              ok: true,
              code: "superseded_by_cleanup",
              message: "Prompt snapshot was removed because diagnostics were cleared.",
              persistence: "not_retained"
            });
          });
        }
        return baseOutcome({
          ok: true,
          retained: true,
          mayClaimRetention: true,
          persistence: "retained",
          code: "snapshot_saved",
          message: "Current generation prompt snapshot saved.",
          promptFingerprint: body.prompt_fingerprint
        });
      });
    }).catch(function (err) {
      return storageUnavailable("storage_unavailable", String((err && err.message) || err));
    });
  }

  function recordGenerationDiagnosticAttempt(input) {
    var opts = input && typeof input === "object" ? input : {};
    var workflowId = asTrimmedString(opts.workflowId || opts.workflow_id);
    var stepId = asTrimmedString(opts.stepId || opts.step_id);
    var ingress = asTrimmedString(opts.ingress) || "submission";
    if (!workflowId || !stepId) {
      return Promise.resolve(baseOutcome({ code: "invalid_input", message: "Workflow id and step id are required." }));
    }
    if (ingress === "hydration" || ingress === "revalidation") {
      return Promise.resolve(
        baseOutcome({
          ok: true,
          ignoredSilentIngress: true,
          persistence: "unchanged",
          code: "ignored_silent_ingress",
          message: "Hydration and revalidation do not create diagnostic attempts."
        })
      );
    }
    if (ingress !== "submission") {
      return Promise.resolve(baseOutcome({ code: "invalid_ingress", message: "Unknown diagnostic ingress." }));
    }
    if (typeof opts.submittedResponse !== "string" && typeof opts.submitted_response !== "string") {
      return Promise.resolve(baseOutcome({ code: "invalid_submission", message: "Submitted response must be a string." }));
    }
    var submittedResponse = typeof opts.submittedResponse === "string" ? opts.submittedResponse : String(opts.submitted_response);
    var classification = normalizeClassification(opts.classification);
    if (!classification) {
      return Promise.resolve(baseOutcome({ code: "invalid_classification", message: "Classification must be validation_failure or inability_report." }));
    }
    var findings = opts.findings && typeof opts.findings === "object" ? opts.findings : {};
    var identity = submissionIdentity(workflowId, stepId, submittedResponse, classification, findings);
    var seen = epochOf(workflowId);

    return enqueue(workflowId, function () {
      if (epochOf(workflowId) !== seen) {
        return baseOutcome({
          ok: true,
          code: "superseded_by_cleanup",
          message: "Diagnostic attempt was not kept because diagnostics were cleared.",
          persistence: "not_retained"
        });
      }
      return listRows(workflowId).then(function (rows) {
        var ring = readRing(rows, stepId);
        var existing = null;
        for (var i = 0; i < ring.length; i += 1) {
          if (submissionsMatchExactly(ring[i], submittedResponse, classification, findings)) {
            existing = ring[i];
            break;
          }
        }
        if (existing) {
          return baseOutcome({
            ok: true,
            retained: true,
            deduplicated: true,
            mayClaimRetention: true,
            persistence: "already_retained",
            code: "deduplicated",
            message: "This unsuccessful attempt is already kept for support.",
            attemptId: existing.attempt_id || "",
            ringLength: ring.length
          });
        }

        var promptMap = readPromptMap(rows, stepId);
        var workingPrompts = {};
        Object.keys(promptMap).forEach(function (key) {
          if (promptMap[key] && typeof promptMap[key] === "object") {
            workingPrompts[key] = {
              prompt_text: promptMap[key].prompt_text == null ? "" : String(promptMap[key].prompt_text),
              assembled_at: asTrimmedString(promptMap[key].assembled_at)
            };
          }
        });
        var promptText = null;
        if (typeof opts.promptText === "string" || typeof opts.prompt_text === "string") {
          promptText = typeof opts.promptText === "string" ? opts.promptText : String(opts.prompt_text);
        } else if (opts.useStoredSnapshot === true) {
          var snapshot = readJsonSlot(rows, snapshotSlot(stepId));
          if (snapshot && typeof snapshot.prompt_text === "string" && snapshot.prompt_text) {
            promptText = snapshot.prompt_text;
          }
        }
        var promptStoreKey = "";
        var promptFingerprint = "";
        if (promptText) {
          promptStoreKey = allocatePromptStore(
            workingPrompts,
            promptText,
            asTrimmedString(opts.assembledAt || opts.assembled_at) || new Date().toISOString()
          );
          promptFingerprint = fingerprintExact(promptText);
        }
        var promptSource = asTrimmedString(opts.promptSource || opts.prompt_source);
        if (promptSource === "snapshot") promptSource = "copied_snapshot";
        if (
          promptSource !== "copied_snapshot" &&
          promptSource !== "reconstructed" &&
          promptSource !== "missing"
        ) {
          promptSource = promptText ? "unspecified" : "missing";
        }
        var snapshotPresent = promptSource === "copied_snapshot";
        var structured = findings.structured_diagnostics && typeof findings.structured_diagnostics === "object"
          ? cloneJson(findings.structured_diagnostics, {})
          : {
              code: asTrimmedString(findings.code),
              errors: errorCodes(findings),
              raw_maps: {}
            };
        if (!structured.errors) structured.errors = errorCodes(findings);
        var record = {
          record_version: RECORD_VERSION,
          attempt_id: newAttemptId(),
          submission_identity: identity,
          recorded_at: new Date().toISOString(),
          workflow_id: workflowId,
          workflow_family: asTrimmedString(opts.workflowFamily || opts.workflow_family) || null,
          step_id: stepId,
          stage_id: asTrimmedString(opts.stageId || opts.stage_id) || null,
          validator_id: asTrimmedString(findings.validator_id || opts.validatorId || opts.validator_id) || null,
          validator_version: asTrimmedString(findings.validator_version || opts.validatorVersion || opts.validator_version) || null,
          classification: classification,
          human_findings: humanFindings(findings),
          structured_diagnostics: structured,
          prompt_fingerprint: promptFingerprint,
          prompt_store_key: promptStoreKey,
          prompt_source: promptSource,
          prompt_snapshot_present: snapshotPresent,
          submitted_response: submittedResponse,
          validation_context: cloneJson(opts.validationContext || opts.validation_context || {}, {})
        };
        var nextRing = [record].concat(ring).slice(0, RING_LIMIT);
        var dropped = ring.length >= RING_LIMIT ? ring[ring.length - 1] : null;
        var nextMap = {};
        nextRing.forEach(function (entry) {
          var key = entry && (entry.prompt_store_key || entry.prompt_fingerprint);
          if (key && workingPrompts[key]) nextMap[key] = workingPrompts[key];
        });

        function finishFailure(wrote) {
          return baseOutcome({
            code: (wrote && wrote.code) || "storage_unavailable",
            message: (wrote && wrote.message) || "Diagnostic attempt could not be kept.",
            persistence: "failed",
            ringLength: ring.length
          });
        }

        var promptWrite = putJsonSlot(workflowId, promptsSlot(stepId), nextMap);
        return promptWrite.then(function (promptsWrote) {
          if (!promptsWrote || promptsWrote.ok !== true) return finishFailure(promptsWrote);
          if (epochOf(workflowId) !== seen) {
            return deleteDiagnosticResources(workflowId).then(function () {
              return baseOutcome({
                ok: true,
                code: "superseded_by_cleanup",
                message: "Diagnostic attempt was not kept because diagnostics were cleared.",
                persistence: "not_retained"
              });
            });
          }
          return putJsonSlot(workflowId, ringSlot(stepId), nextRing).then(function (ringWrote) {
            if (!ringWrote || ringWrote.ok !== true) return finishFailure(ringWrote);
            if (epochOf(workflowId) !== seen) {
              return deleteDiagnosticResources(workflowId).then(function () {
                return baseOutcome({
                  ok: true,
                  code: "superseded_by_cleanup",
                  message: "Diagnostic attempt was removed because diagnostics were cleared.",
                  persistence: "not_retained"
                });
              });
            }
            return baseOutcome({
              ok: true,
              retained: true,
              mayClaimRetention: true,
              persistence: "retained",
              code: "retained",
              message: "A copy of this unsuccessful attempt has been kept for support.",
              attemptId: record.attempt_id,
              ringLength: nextRing.length,
              droppedAttemptId: dropped && dropped.attempt_id ? dropped.attempt_id : null,
              classification: classification
            });
          });
        });
      });
    }).catch(function (err) {
      return storageUnavailable("storage_unavailable", String((err && err.message) || err));
    });
  }

  function exportGenerationDiagnostics(input) {
    var opts = input && typeof input === "object" ? input : {};
    var workflowId = asTrimmedString(opts.workflowId || opts.workflow_id);
    var stepId = asTrimmedString(opts.stepId || opts.step_id);
    if (!workflowId) {
      return Promise.resolve({ ok: false, code: "invalid_input", message: "Workflow id is required.", export: null });
    }
    return enqueue(workflowId, function () {
      return listRows(workflowId).then(function (rows) {
        var stepIds = [];
        (Array.isArray(rows) ? rows : []).forEach(function (row) {
          var id = stepIdFromRingSlot(row && row.slot_key);
          if (id && stepIds.indexOf(id) === -1) stepIds.push(id);
        });
        if (stepId) stepIds = stepIds.filter(function (id) { return id === stepId; });
        var steps = stepIds.map(function (id) {
          var ring = readRing(rows, id);
          var promptMap = readPromptMap(rows, id);
          return {
            step_id: id,
            attempts: ring.map(function (entry) {
              var storeKey = entry && (entry.prompt_store_key || entry.prompt_fingerprint);
              var storedPrompt = storeKey && promptMap[storeKey] ? promptMap[storeKey] : null;
              var prompt =
                storedPrompt && storedPrompt.prompt_text != null ? String(storedPrompt.prompt_text) : "";
              var copy = cloneJson(entry, {});
              copy.original_assembled_prompt = prompt || null;
              var source = asTrimmedString(copy.prompt_source);
              if (source === "copied_snapshot") {
                copy.prompt_snapshot_present = true;
              } else if (source === "reconstructed" || source === "missing") {
                copy.prompt_snapshot_present = false;
              } else {
                copy.prompt_source = prompt ? "unspecified" : "missing";
                copy.prompt_snapshot_present = false;
              }
              return copy;
            })
          };
        });
        return {
          ok: true,
          code: "exported",
          export: {
            export_version: EXPORT_VERSION,
            exported_at: new Date().toISOString(),
            workflow_id: workflowId,
            scope: stepId ? "step" : "workflow",
            step_id: stepId || null,
            support_notice: SUPPORT_NOTICE,
            automatic_transmission: false,
            steps: steps
          }
        };
      });
    }).catch(function (err) {
      return {
        ok: false,
        code: "storage_unavailable",
        message: String((err && err.message) || err),
        export: null
      };
    });
  }

  function clearGenerationDiagnosticsForWorkflow(workflowId) {
    var wid = asTrimmedString(workflowId);
    if (!wid) {
      return Promise.resolve({ ok: false, code: "missing_workflow_id", message: "Workflow id is required.", deleted_count: 0 });
    }
    var seen = bumpEpoch(wid);
    return enqueue(wid, function () {
      return deleteDiagnosticResources(wid).then(function (deleted) {
        return {
          ok: true,
          workflow_id: wid,
          deleted_count: deleted,
          cleanup_epoch: seen,
          code: "cleared"
        };
      });
    }).catch(function (err) {
      return {
        ok: false,
        workflow_id: wid,
        deleted_count: 0,
        cleanup_epoch: seen,
        code: "storage_unavailable",
        message: String((err && err.message) || err)
      };
    });
  }

  function listDiagnosticSlotKeys(workflowId) {
    return listRows(asTrimmedString(workflowId)).then(function (rows) {
      return (Array.isArray(rows) ? rows : [])
        .map(function (row) {
          return String((row && row.slot_key) || "");
        })
        .filter(isDiagnosticSlotKey);
    });
  }

  function readGenerationPromptSnapshot(input) {
    var opts = input && typeof input === "object" ? input : {};
    var workflowId = asTrimmedString(opts.workflowId || opts.workflow_id);
    var stepId = asTrimmedString(opts.stepId || opts.step_id);
    if (!workflowId || !stepId) {
      return Promise.resolve({ ok: false, promptText: "", code: "invalid_input" });
    }
    return enqueue(workflowId, function () {
      return listRows(workflowId).then(function (rows) {
        var snapshot = readJsonSlot(rows, snapshotSlot(stepId));
        var text = snapshot && typeof snapshot.prompt_text === "string" ? snapshot.prompt_text : "";
        return { ok: true, promptText: text, promptFingerprint: text ? fingerprintExact(text) : "" };
      });
    }).catch(function () {
      return { ok: false, promptText: "", code: "storage_unavailable" };
    });
  }

  function generationDiagnosticCleanupPolicy() {
    return {
      explicit_clear_run_data: "purge",
      workflow_deletion: "purge",
      capture_state_reset: "retain",
      stage_invalidation: "retain",
      hydration: "retain",
      partial_workflow_deletion_failure:
        "Diagnostic cleanup runs before the full workflow resource delete. If that later delete fails, diagnostic history is already removed and workflow deletion is cancelled. Sprint 106 does not add a transactional deletion refactor."
    };
  }

  function setGenerationDiagnosticFingerprintForTests(fn) {
    fingerprintImpl = typeof fn === "function" ? fn : defaultFingerprint;
  }

  function resetGenerationDiagnosticsForTests() {
    chains = Object.create(null);
    epochs = Object.create(null);
    fingerprintImpl = defaultFingerprint;
  }

  return {
    MODULE_VERSION: MODULE_VERSION,
    RECORD_VERSION: RECORD_VERSION,
    EXPORT_VERSION: EXPORT_VERSION,
    RING_LIMIT: RING_LIMIT,
    SUPPORT_NOTICE: SUPPORT_NOTICE,
    ringSlot: ringSlot,
    promptsSlot: promptsSlot,
    snapshotSlot: snapshotSlot,
    isDiagnosticSlotKey: isDiagnosticSlotKey,
    fingerprintExact: fingerprintExact,
    saveGenerationPromptSnapshot: saveGenerationPromptSnapshot,
    recordGenerationDiagnosticAttempt: recordGenerationDiagnosticAttempt,
    exportGenerationDiagnostics: exportGenerationDiagnostics,
    clearGenerationDiagnosticsForWorkflow: clearGenerationDiagnosticsForWorkflow,
    readGenerationPromptSnapshot: readGenerationPromptSnapshot,
    generationDiagnosticCleanupPolicy: generationDiagnosticCleanupPolicy,
    listDiagnosticSlotKeys: listDiagnosticSlotKeys,
    setGenerationDiagnosticFingerprintForTests: setGenerationDiagnosticFingerprintForTests,
    resetGenerationDiagnosticsForTests: resetGenerationDiagnosticsForTests
  };
});
