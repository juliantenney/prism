"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const recovery = require("../lib/generation-failure-recovery.js");

const ORIGINAL_PROMPT = [
  "Generate the Learning Journey Stage 1 requirements capture.",
  "Return exactly one pretty-printed fenced ```json object with artifact_type \"learning_journey_stage\".",
  "Required keys: stage, journey_allocated_minutes, learning_outcomes."
].join("\n");

function validInabilityObject(overrides) {
  return Object.assign(
    {
      artifact_type: recovery.INABILITY_ARTIFACT_TYPE,
      schema_version: recovery.INABILITY_SCHEMA_VERSION,
      cannot_satisfy: true,
      unsatisfied_requirements: [
        {
          requirement: "Provide journey_allocated_minutes as a positive integer",
          reason: "The brief does not specify a duration the model can honour"
        }
      ],
      summary: "I cannot produce a valid Stage 1 capture without an authoritative duration."
    },
    overrides || {}
  );
}

test("fingerprintPromptText is stable for identical text", () => {
  const a = recovery.fingerprintPromptText(ORIGINAL_PROMPT);
  const b = recovery.fingerprintPromptText(ORIGINAL_PROMPT);
  assert.equal(a, b);
  assert.match(a, /^fnv1a32:[0-9a-f]+:\d+$/);
  assert.notEqual(a, recovery.fingerprintPromptText(ORIGINAL_PROMPT + "\n"));
});

test("recognizeGenerationInabilityReport accepts standalone JSON", () => {
  const raw = JSON.stringify(validInabilityObject(), null, 2);
  const result = recovery.recognizeGenerationInabilityReport(raw);
  assert.equal(result.ok, true);
  assert.equal(result.recognized, true);
  assert.equal(result.classification, "inability_report");
  assert.equal(result.mustNotAcceptAsCapture, true);
  assert.equal(result.form, "raw");
  assert.equal(result.parsed.cannot_satisfy, true);
  assert.equal(result.parsed.unsatisfied_requirements.length, 1);
});

test("recognizeGenerationInabilityReport accepts a single Markdown-fenced JSON object", () => {
  const raw =
    "```json\n" + JSON.stringify(validInabilityObject(), null, 2) + "\n```";
  const result = recovery.recognizeGenerationInabilityReport(raw);
  assert.equal(result.ok, true);
  assert.equal(result.recognized, true);
  assert.equal(result.form, "fenced");
  assert.equal(result.mustNotAcceptAsCapture, true);
});

test("recognizeGenerationInabilityReport rejects free-text apologies", () => {
  const result = recovery.recognizeGenerationInabilityReport(
    "I'm sorry, I cannot satisfy these requirements because the brief is incomplete."
  );
  assert.equal(result.ok, false);
  assert.equal(result.recognized, false);
  assert.notEqual(result.classification, "inability_report");
});

test("recognizeGenerationInabilityReport rejects ordinary stage artefacts", () => {
  const result = recovery.recognizeGenerationInabilityReport(
    JSON.stringify(
      {
        artifact_type: "learning_journey_stage",
        schema_version: "1.0.0",
        stage: "learning_requirements",
        journey_allocated_minutes: 90
      },
      null,
      2
    )
  );
  assert.equal(result.ok, false);
  assert.equal(result.recognized, false);
  assert.equal(result.code, "wrong_artifact_type");
});

test("recognizeGenerationInabilityReport requires valid contract fields and types", () => {
  const missingSummary = recovery.recognizeGenerationInabilityReport(
    JSON.stringify(validInabilityObject({ summary: "   " }))
  );
  assert.equal(missingSummary.ok, false);
  assert.equal(missingSummary.classification, "invalid_inability_report");
  assert.ok(missingSummary.errors.includes("missing_summary"));

  const badFlag = recovery.recognizeGenerationInabilityReport(
    JSON.stringify(validInabilityObject({ cannot_satisfy: false }))
  );
  assert.equal(badFlag.ok, false);
  assert.ok(badFlag.errors.includes("cannot_satisfy_must_be_true"));

  const badReqs = recovery.recognizeGenerationInabilityReport(
    JSON.stringify(
      validInabilityObject({
        unsatisfied_requirements: [{ requirement: "x" }]
      })
    )
  );
  assert.equal(badReqs.ok, false);
  assert.ok(badReqs.errors.includes("invalid_unsatisfied_requirements"));

  const emptyReqs = recovery.recognizeGenerationInabilityReport(
    JSON.stringify(validInabilityObject({ unsatisfied_requirements: [] }))
  );
  assert.equal(emptyReqs.ok, false);
  assert.equal(emptyReqs.recognized, false);
  assert.ok(emptyReqs.errors.includes("invalid_unsatisfied_requirements"));

  const blankReason = recovery.recognizeGenerationInabilityReport(
    JSON.stringify(
      validInabilityObject({
        unsatisfied_requirements: [{ requirement: "Duration", reason: "  " }]
      })
    )
  );
  assert.equal(blankReason.recognized, false);
  assert.ok(blankReason.errors.includes("invalid_unsatisfied_requirements"));

  const multiFence = recovery.recognizeGenerationInabilityReport(
    "```json\n" +
      JSON.stringify(validInabilityObject()) +
      "\n```\n```json\n{\"a\":1}\n```"
  );
  assert.equal(multiFence.ok, false);
  assert.ok(multiFence.errors.includes("multiple_fenced_blocks"));

  const proseAroundFence = recovery.recognizeGenerationInabilityReport(
    "I cannot do this.\n```json\n" +
      JSON.stringify(validInabilityObject(), null, 2) +
      "\n```"
  );
  assert.equal(proseAroundFence.recognized, false);
  assert.notEqual(proseAroundFence.classification, "inability_report");

  const bareFence = recovery.recognizeGenerationInabilityReport(
    "```\n" + JSON.stringify(validInabilityObject(), null, 2) + "\n```"
  );
  assert.equal(bareFence.ok, false);
  assert.equal(bareFence.code, "invalid_fenced_block");
});

test("formatInabilityReportForUser attributes explanation to the AI", () => {
  const recognized = recovery.recognizeGenerationInabilityReport(
    JSON.stringify(validInabilityObject())
  );
  const ui = recovery.formatInabilityReportForUser(recognized);
  assert.equal(ui.ok, true);
  assert.equal(ui.headline, "The AI needs your help");
  assert.equal(ui.attribution, "ai_reported");
  assert.match(ui.body, /The AI said it couldn't meet this step/i);
  assert.match(ui.body, /positive integer/);
  assert.match(ui.body, /authoritative duration/);
  assert.doesNotMatch(ui.body, /PRISM has not independently decided/i);
  assert.doesNotMatch(ui.body, /PRISM has determined that these requirements are impossible/i);
});

test("assembleGenerationRecoveryPrompt roots in the original prompt and does not recurse", () => {
  const first = recovery.assembleGenerationRecoveryPrompt({
    originalAssembledPrompt: ORIGINAL_PROMPT,
    findings: {
      message: "journey_allocated_minutes must be a positive integer",
      errors: ["invalid_journey_allocated_minutes"]
    },
    submittedResponse: "UNIQUE_REJECTED_BODY_7f3a",
    attemptIndex: 0
  });
  assert.equal(first.ok, true);
  assert.match(first.recoveryPromptText, new RegExp(recovery.RECOVERY_PROMPT_MARKER));
  assert.match(first.recoveryPromptText, /ORIGINAL PROMPT BEGIN/);
  assert.ok(first.recoveryPromptText.includes(ORIGINAL_PROMPT));
  assert.match(first.recoveryPromptText, /invalid_journey_allocated_minutes/);
  assert.match(first.recoveryPromptText, /EXCLUSIVE OUTPUT PATHS/);
  assert.match(
    first.recoveryPromptText,
    new RegExp(recovery.INABILITY_ARTIFACT_TYPE)
  );
  assert.match(first.recoveryPromptText, /When you choose Path A, do not use this contract/);
  assert.doesNotMatch(first.recoveryPromptText, /REJECTED RESPONSE BODY|submitted_response/i);
  assert.equal(
    first.recoveryPromptText.includes("UNIQUE_REJECTED_BODY_7f3a"),
    false
  );

  const second = recovery.assembleGenerationRecoveryPrompt({
    originalAssembledPrompt: ORIGINAL_PROMPT,
    findings: {
      message: "learning_outcomes missing",
      errors: ["missing_learning_outcomes"]
    },
    attemptIndex: 1
  });
  assert.equal(second.ok, true);
  // Both recoveries are rooted in the same original — recovery marker appears once as framing,
  // and the original prompt block must not itself be a prior recovery prompt.
  assert.equal(
    second.recoveryPromptText.includes(recovery.RECOVERY_PROMPT_MARKER + "\n\n=== RECOVERY FRAMING"),
    true
  );
  assert.ok(second.recoveryPromptText.includes(ORIGINAL_PROMPT));
  assert.ok(!ORIGINAL_PROMPT.includes(recovery.RECOVERY_PROMPT_MARKER));

  const rebased = recovery.assembleGenerationRecoveryPrompt({
    originalAssembledPrompt: first.recoveryPromptText,
    findings: { message: "again" }
  });
  assert.equal(rebased.ok, false);
  assert.equal(rebased.code, "recovery_prompt_must_not_be_rebased");
});

test("assembleGenerationRecoveryPrompt keeps Path A format and Path B inability unambiguous", () => {
  const assembled = recovery.assembleGenerationRecoveryPrompt({
    originalAssembledPrompt: ORIGINAL_PROMPT,
    findings: { message: "Invalid JSON stage capture." }
  });
  assert.equal(assembled.ok, true);
  const text = assembled.recoveryPromptText;
  assert.match(text, /Path A/);
  assert.match(text, /Path B/);
  assert.match(text, /Never combine Path A and Path B/);
  assert.match(text, /Do not return the original-format artefact on Path B/i);
  assert.match(text, /Its requirements and output-format instructions remain fully in force for Path A/);
});

test("resolveRecoveryPromptSource discloses reconstruction and discards stale snapshots", () => {
  const snapshot = ORIGINAL_PROMPT;
  const reconstructed = ORIGINAL_PROMPT + "\nAdditional upstream constraint: 90 minutes.";
  const stale = recovery.resolveRecoveryPromptSource({
    snapshotPromptText: snapshot,
    reconstructedPromptText: reconstructed,
    upstreamChanged: true
  });
  assert.equal(stale.source, "reconstructed");
  assert.equal(stale.disclosedReconstruction, true);
  assert.equal(stale.staleSnapshotDiscarded, true);
  assert.equal(stale.promptText, reconstructed);
  assert.match(stale.disclosureMessage, /out of date/i);

  const fresh = recovery.resolveRecoveryPromptSource({
    snapshotPromptText: snapshot,
    reconstructedPromptText: reconstructed,
    upstreamChanged: false
  });
  assert.equal(fresh.source, "snapshot");
  assert.equal(fresh.disclosedReconstruction, false);

  const missing = recovery.resolveRecoveryPromptSource({
    reconstructedPromptText: reconstructed
  });
  assert.equal(missing.source, "reconstructed");
  assert.equal(missing.disclosedReconstruction, true);
  assert.match(missing.disclosureMessage, /No copied generation prompt/i);
});

test("assembleGenerationRecoveryPrompt uses the resolved prompt, including a stale-snapshot rebuild", () => {
  const snapshot = ORIGINAL_PROMPT + "\nOLD_UPSTREAM_CONSTRAINT_ALPHA";
  const reconstructed = ORIGINAL_PROMPT + "\nNEW_UPSTREAM_CONSTRAINT_BETA";
  const stale = recovery.assembleGenerationRecoveryPrompt({
    originalAssembledPrompt: snapshot,
    reconstructedPromptText: reconstructed,
    upstreamChanged: true,
    findings: { message: "duration missing" }
  });
  assert.equal(stale.ok, true);
  assert.equal(stale.promptSource.staleSnapshotDiscarded, true);
  assert.equal(stale.promptSource.source, "reconstructed");
  assert.ok(stale.recoveryPromptText.includes("NEW_UPSTREAM_CONSTRAINT_BETA"));
  assert.equal(stale.recoveryPromptText.includes("OLD_UPSTREAM_CONSTRAINT_ALPHA"), false);
  assert.match(stale.recoveryPromptText, /out of date/i);

  const kept = recovery.assembleGenerationRecoveryPrompt({
    originalAssembledPrompt: snapshot,
    reconstructedPromptText: reconstructed,
    upstreamChanged: false,
    findings: { message: "duration missing" }
  });
  assert.equal(kept.ok, true);
  assert.equal(kept.promptSource.source, "snapshot");
  assert.ok(kept.recoveryPromptText.includes("OLD_UPSTREAM_CONSTRAINT_ALPHA"));
  assert.equal(kept.recoveryPromptText.includes("NEW_UPSTREAM_CONSTRAINT_BETA"), false);

  const recoverySnapshot = recovery.assembleGenerationRecoveryPrompt({
    originalAssembledPrompt: ORIGINAL_PROMPT,
    findings: { message: "first failure" }
  });
  const replaced = recovery.assembleGenerationRecoveryPrompt({
    originalAssembledPrompt: recoverySnapshot.recoveryPromptText,
    reconstructedPromptText: ORIGINAL_PROMPT,
    upstreamChanged: true,
    findings: { message: "upstream changed after a recovery copy" }
  });
  assert.equal(replaced.ok, true);
  assert.equal(replaced.promptSource.staleSnapshotDiscarded, true);
  assert.ok(replaced.recoveryPromptText.includes(ORIGINAL_PROMPT));
  assert.equal(
    replaced.recoveryPromptText.split(recovery.RECOVERY_PROMPT_MARKER).length - 1,
    1
  );
});

test("buildRecoveryUserGuidance elevates after three consecutive failures without a hard limit", () => {
  const first = recovery.buildRecoveryUserGuidance({ consecutiveUnsuccessfulCount: 1 });
  assert.equal(first.tone, "standard");
  assert.equal(first.headline, "Let's try again");
  assert.equal(
    first.guidance,
    "PRISM couldn't use this response. Copy the revised prompt into your AI chat, then paste the new response."
  );
  assert.equal(first.hardRetryLimit, false);
  assert.equal(first.softThresholdReached, false);

  const inability = recovery.buildRecoveryUserGuidance({
    consecutiveUnsuccessfulCount: 1,
    classification: "inability_report"
  });
  assert.equal(inability.headline, "The AI needs your help");
  assert.match(inability.guidance, /Review what the AI couldn't do before you try again/);
  assert.match(inability.guidance, /If something is missing/);

  const third = recovery.buildRecoveryUserGuidance({ consecutiveUnsuccessfulCount: 3 });
  assert.equal(third.tone, "elevated");
  assert.equal(third.softThresholdReached, true);
  assert.equal(third.hardRetryLimit, false);
  assert.equal(third.recommendSupport, true);
  assert.equal(third.headline, "Let's try again");
  assert.match(third.guidance, /Still having trouble/);
  assert.doesNotMatch(third.guidance, /hard retry|upstream decisions|diagnostic/i);

  let state = recovery.createEmptyConsecutiveFailureState();
  state = recovery.recordUnsuccessfulSubmission(state);
  state = recovery.recordUnsuccessfulSubmission(state);
  state = recovery.recordUnsuccessfulSubmission(state);
  assert.equal(state.consecutiveUnsuccessfulCount, 3);
  state = recovery.resetConsecutiveFailureState();
  assert.equal(state.consecutiveUnsuccessfulCount, 0);
});

test("buildWorkStatusMessage does not invent unchanged prior-save claims", () => {
  const empty = recovery.buildWorkStatusMessage({});
  assert.equal(empty.text, "");
  assert.equal(empty.claimsPreviousSavedUnchanged, false);

  const downstream = recovery.buildWorkStatusMessage({ downstreamInvalidated: true });
  assert.match(downstream.text, /Later steps that use this one need to be done again/);
  assert.equal(downstream.claimsPreviousSavedUnchanged, false);

  const priorAllowed = recovery.buildWorkStatusMessage({
    hasAuthoritativeCapture: true,
    authoritativeCaptureMatchesSubmission: false,
    canClaimPriorAcceptRemains: true
  });
  assert.equal(priorAllowed.claimsPreviousSavedUnchanged, true);
  assert.match(priorAllowed.text, /earlier result for this step is still saved/i);

  const priorUnknown = recovery.buildWorkStatusMessage({
    hasAuthoritativeCapture: true,
    authoritativeCaptureMatchesSubmission: false,
    canClaimPriorAcceptRemains: false
  });
  assert.equal(priorUnknown.claimsPreviousSavedUnchanged, false);
  assert.doesNotMatch(priorUnknown.text, /unchanged/i);
});

test("buildSupportDownloadDisclosure states no automatic transmission", () => {
  const d = recovery.buildSupportDownloadDisclosure();
  assert.equal(d.automaticTransmission, false);
  assert.equal(d.text, "Support information may contain your content and AI responses.");
  assert.equal(d.automaticTransmission, false);
});

test("module exports remain usable for later API automation without UI", () => {
  assert.equal(typeof recovery.assembleGenerationRecoveryPrompt, "function");
  assert.equal(typeof recovery.recognizeGenerationInabilityReport, "function");
  assert.equal(recovery.MODULE_VERSION, "s106_m1_v1");
});
