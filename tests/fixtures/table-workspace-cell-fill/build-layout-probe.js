"use strict";

const fs = require("fs");
const path = require("path");
const {
  renderTableWorkspace
} = require("../../../lib/learner-renderer-vnext/render-table-workspace");

const body = [
  "| Label | Observation | Notes |",
  "| --- | --- | --- |",
  "| Short | | |",
  "| Two line label that wraps onto a second line in a narrow column | | |",
  "| Three line label that wraps onto a second line and then a third line when the column is constrained | | |",
  "| Four line label that wraps onto a second line then a third line and finally a fourth line under a narrow column constraint for depth | | |"
].join("\n");

const tableHtml = renderTableWorkspace(
  {
    id: "CELL-FILL-M1",
    type: "decision_table",
    title: "Cell fill probe",
    bodyFormat: "markdown",
    body: body
  },
  "A1"
);

const {
  getTableWorkspacePresentationCss
} = require("../../../lib/learner-renderer-vnext/table-workspace-presentation-css");

const css = [
  ".util-learner-renderer-vnext{font:16px/1.4 system-ui;padding:1rem;max-width:1100px;margin:0 auto}",
  ".util-table-scroll{overflow-x:auto}",
  getTableWorkspacePresentationCss(),
  ".util-learner-table-workspace__table th,.util-learner-table-workspace__table td{border:1px solid #cbd5e1}"
].join("\n");

const script = `
function measure(label) {
  var rows = [].slice.call(document.querySelectorAll("tbody tr"));
  var lines = rows.map(function (tr, i) {
    var td = tr.querySelector("td.util-learner-table-workspace__cell--editable");
    var input = td && td.querySelector(".util-learner-table-workspace__input");
    if (!td || !input) return null;
    var cellH = td.getBoundingClientRect().height;
    var inputH = input.getBoundingClientRect().height;
    var pad = 4;
    return {
      row: i,
      cellH: +cellH.toFixed(1),
      inputH: +inputH.toFixed(1),
      insetDelta: +(cellH - inputH).toFixed(1),
      ok: Math.abs(cellH - inputH - pad) <= 2.5
    };
  }).filter(Boolean);
  document.getElementById("metrics").textContent = label + "\\n" + JSON.stringify(lines, null, 2);
  window.__cellFillMetrics = { label: label, lines: lines };
  return lines;
}
window.__measure = measure;
measure("desktop-" + window.innerWidth);
`.trim();

const out = [
  "<!doctype html>",
  "<html lang=\"en\">",
  "<head>",
  "<meta charset=\"utf-8\">",
  "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">",
  "<title>Table workspace cell fill probe</title>",
  "<style>" + css + "</style>",
  "</head>",
  "<body>",
  "<div class=\"util-learner-renderer-vnext\" id=\"probe\">" + tableHtml + "</div>",
  "<pre id=\"metrics\"></pre>",
  "<script>" + script + "</script>",
  "</body>",
  "</html>"
].join("\n");

const dir = path.join(__dirname);
fs.mkdirSync(dir, { recursive: true });
const filePath = path.join(dir, "layout-probe.html");
fs.writeFileSync(filePath, out);
console.log("wrote", filePath);
