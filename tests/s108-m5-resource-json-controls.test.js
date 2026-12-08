"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { loadPrismAppJsTestApi } = require("./prism-vm-lib-bootstrap.js");

const indexHtml = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const appJs = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

function load() {
  return loadPrismAppJsTestApi({
    extraLibs: ["lib/first-class-workflow-family.js"]
  });
}

function ready() {
  const loaded = load();
  return new Promise(function (resolve) {
    setTimeout(function () {
      resolve(loaded);
    }, 0);
  });
}

test("Advanced Resource JSON keeps Preview and Clear, adds Copy JSON, and drops Assemble", () => {
  assert.match(indexHtml, /id="utilitiesCopyJsonBtn"/);
  assert.match(indexHtml, />\s*Copy JSON\s*</);
  assert.match(indexHtml, /id="utilitiesGenerateBtn"/);
  assert.match(indexHtml, />\s*Preview HTML\s*</);
  assert.match(indexHtml, /id="utilitiesClearBtn"/);
  assert.match(indexHtml, />\s*Clear\s*</);
  assert.doesNotMatch(indexHtml, /id="utilitiesAssembleCurrentRunBtn"/);
  assert.doesNotMatch(indexHtml, /Assemble From Current Workflow Run/);

  assert.match(appJs, /function handleUtilitiesCopyJson/);
  assert.match(appJs, /function syncUtilitiesCopyJsonControl/);
  assert.match(appJs, /function handleUtilitiesAssembleFromCurrentWorkflowRun/);
  assert.match(appJs, /automatic:\s*true/);
  assert.doesNotMatch(
    appJs,
    /utilitiesAssembleCurrentRunBtn\.addEventListener/
  );
});

test("Copy JSON is disabled when empty and copies the full textarea with the clipboard helper", async () => {
  const loaded = await ready();
  const api = loaded.api;
  const input = loaded.sandbox.document.getElementById("utilitiesJsonInput");
  const copyBtn = loaded.sandbox.document.getElementById("utilitiesCopyJsonBtn");
  assert.ok(input);
  assert.ok(copyBtn);

  api.syncUtilitiesCopyJsonControlForTest();
  assert.equal(api.getUtilitiesCopyJsonDisabledForTest(), true);

  const payload = JSON.stringify(
    {
      artifact_type: "page",
      title: "Copied resource",
      sections: [{ section_id: "s1", title: "Opening", exposition: "Keep this text." }]
    },
    null,
    2
  );
  input.value = payload;
  api.handleUtilitiesJsonInputForTest({ inputType: "insertText" });
  assert.equal(api.getUtilitiesCopyJsonDisabledForTest(), false);

  const copied = [];
  loaded.sandbox.window.Utils = {
    copyText: function (text) {
      copied.push(String(text));
      return Promise.resolve(true);
    }
  };
  await api.handleUtilitiesCopyJsonForTest();
  assert.equal(copied.length, 1);
  assert.equal(copied[0], payload);

  input.value = "";
  api.handleUtilitiesJsonInputForTest({ inputType: "deleteContentBackward" });
  assert.equal(api.getUtilitiesCopyJsonDisabledForTest(), true);
});

test("automatic assembly remains available after removing the Assemble control", () => {
  assert.match(
    appJs,
    /handleUtilitiesAssembleFromCurrentWorkflowRun\(\{\s*automatic:\s*true/
  );
  assert.match(appJs, /handleUtilitiesAssembleFromCurrentWorkflowRunForTest/);
  assert.match(
    appJs,
    /Discard edits and load the selected workflow to work with/
  );
  assert.doesNotMatch(
    appJs,
    /Assemble From Current Workflow Run uses this workflow's Run captures/
  );
});
