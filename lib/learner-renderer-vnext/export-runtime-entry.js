"use strict";

/**
 * Standalone export runtime entry for learner-renderer vNext.
 * Persistence/API surface only — used by portable HTML exports.
 * Bundled by scripts/build-learner-renderer-vnext-browser.js.
 */
var initializeLearnerDraftPersistence =
  require("./learner-draft-persistence").initializeLearnerDraftPersistence;
var disposeLearnerDraftPersistence =
  require("./learner-draft-persistence").disposeLearnerDraftPersistence;
var createLearnerDraftStorage =
  require("./learner-draft-storage").createLearnerDraftStorage;
var learnerDraftConstants = require("./learner-draft-constants");
var learnerDraftAdapters = require("./learner-draft-adapters");
var learnerDraftEnvelope = require("./learner-draft-envelope");
var learnerDraftPageKey = require("./learner-draft-page-key");
var interactiveModels = require("./structured-interactive-models");
var interactiveModelRuntime = require("./interactive-model-runtime");
var expressionAst = require("./expression-ast");
var modelFunctions = require("./model-functions");
var analyticalDiagrams = require("./structured-analytical-diagrams");
var empiricalFigures = require("./structured-empirical-figures");

module.exports = {
  initializeLearnerDraftPersistence: initializeLearnerDraftPersistence,
  disposeLearnerDraftPersistence: disposeLearnerDraftPersistence,
  createLearnerDraftStorage: createLearnerDraftStorage,
  learnerDraftConstants: learnerDraftConstants,
  learnerDraftAdapters: learnerDraftAdapters,
  learnerDraftEnvelope: learnerDraftEnvelope,
  buildLearnerDraftPageIdentity: learnerDraftPageKey.buildLearnerDraftPageIdentity,
  attachLearnerPageIdentityFromWorkflow:
    learnerDraftPageKey.attachLearnerPageIdentityFromWorkflow,
  interactiveModels: interactiveModels,
  mountInteractiveModel: interactiveModelRuntime.mountInteractiveModel,
  mountAllInteractiveModels: interactiveModelRuntime.mountAllInteractiveModels,
  expressionAst: expressionAst,
  modelFunctions: modelFunctions,
  analyticalDiagrams: analyticalDiagrams,
  empiricalFigures: empiricalFigures
};
