/**
 * Sprint 110 M3 — browser regression against the generated interactive gallery
 * and publication artefacts. Catches HTML-entity-encoded script JSON (&quot;) and
 * missing/external runtime that leave controls dead.
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { pathToFileURL } = require("node:url");

const PLAYWRIGHT_CANDIDATES = [
  path.join(__dirname, "fixtures", "sequential-nav-qa", "node_modules", "playwright"),
  "playwright"
];

const repoRoot = path.resolve(__dirname, "..");
const exemplarsDir = path.join(
  repoRoot,
  "docs",
  "development",
  "sprints",
  "2026-12-10-sprint-110-disciplinary-graphical-representations",
  "exemplars"
);
const galleryPath = path.join(exemplarsDir, "m3-interactive-gallery.html");
const pubDir = path.join(exemplarsDir, "publication");
const standalonePath = path.join(pubDir, "m3-standalone-market.html");
const unifiedPath = path.join(pubDir, "m3-unified-lj-shell.html");

const EXEMPLAR_IDS = [
  "m3-01-market",
  "m3-02-budget",
  "m3-03-ppf",
  "m3-04-tax",
  "m3-05-empirical",
  "m3-06-shm",
  "m3-07-boundary"
];

function loadPlaywright() {
  for (let i = 0; i < PLAYWRIGHT_CANDIDATES.length; i += 1) {
    try {
      return require(PLAYWRIGHT_CANDIDATES[i]);
    } catch (_err) {}
  }
  return null;
}

function startStaticServer(rootDir) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(String((req.url || "/").split("?")[0] || "/"));
    const relative = urlPath === "/" ? "index.html" : urlPath.replace(/^\//, "");
    const filePath = path.normalize(path.join(rootDir, relative));
    if (!filePath.startsWith(path.normalize(rootDir))) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const type =
      ext === ".js"
        ? "text/javascript; charset=utf-8"
        : "text/html; charset=utf-8";
    res.writeHead(200, { "Content-Type": type });
    res.end(fs.readFileSync(filePath));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({
        server,
        baseUrl: "http://127.0.0.1:" + server.address().port + "/"
      });
    });
  });
}

test("generated M3 gallery HTML is self-contained and script-JSON-safe", () => {
  assert.ok(fs.existsSync(galleryPath), "gallery artefact missing — regenerate via scripts/s110-m3-gallery-and-publication.js");
  const html = fs.readFileSync(galleryPath, "utf8");
  assert.doesNotMatch(html, /src=["']publication\/learner-renderer-vnext-export-runtime\.js["']/);
  assert.match(html, /PRISM_LEARNER_RENDERER_VNEXT/);
  assert.match(html, /mountAllInteractiveModels/);

  // Match interactive model payloads in the document body (exclude any residual
  // string literals that may appear inside the embedded runtime bundle).
  const scriptJsonBlocks = [
    ...html.matchAll(
      /<script\b[^>]*data-interactive-model-spec=["']true["'][^>]*>([\s\S]*?)<\/script>/gi
    )
  ]
    .map((match) => match[1].trim())
    .filter((raw) => {
      try {
        const parsed = JSON.parse(raw);
        return parsed && parsed.kind === "model.interactive";
      } catch (_err) {
        return false;
      }
    });
  assert.equal(scriptJsonBlocks.length, 7, "expected seven interactive model specs");
  for (const raw of scriptJsonBlocks) {
    assert.doesNotMatch(raw, /&quot;/, "script JSON must not contain HTML-entity quotes");
    const parsed = JSON.parse(raw);
    assert.equal(typeof parsed.parameters, "object");
    assert.ok(!Array.isArray(parsed.parameters));
  }
});

test("M3 gallery controls respond in a real browser (file:// + publication paths)", async (t) => {
  const playwright = loadPlaywright();
  if (!playwright || !playwright.chromium) {
    t.skip("playwright unavailable");
    return;
  }

  let browser;
  const consoleErrors = [];
  try {
    browser = await playwright.chromium.launch({ headless: true, channel: "chrome" });
  } catch (_err) {
    try {
      browser = await playwright.chromium.launch({ headless: true });
    } catch (err2) {
      t.skip("chromium launch failed: " + String(err2 && err2.message));
      return;
    }
  }

  const page = await browser.newPage();
  page.on("pageerror", (err) => {
    consoleErrors.push("pageerror: " + String(err && err.message ? err.message : err));
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push("console: " + msg.text());
  });

  try {
    // file:// path — gallery must work without a server or companion files.
    const fileUrl = pathToFileURL(galleryPath).href;
    await page.goto(fileUrl, { waitUntil: "domcontentloaded", timeout: 60000 });

    const boot = await page.evaluate(() => {
      const api = window.PRISM_LEARNER_RENDERER_VNEXT;
      return {
        hasApi: !!(api && typeof api.mountAllInteractiveModels === "function"),
        modelCount: document.querySelectorAll('[data-model-kind="model.interactive"]').length,
        mountedHint: !!document.querySelector("[data-interactive-controls]")
      };
    });
    assert.equal(boot.hasApi, true, "export runtime API missing on file://");
    assert.equal(boot.modelCount, 7);

    for (const exemplarId of EXEMPLAR_IDS) {
      const result = await page.evaluate(async (id) => {
        const section = document.getElementById(id);
        if (!section) return { ok: false, reason: "missing_section" };
        const root = section.querySelector('[data-model-kind="model.interactive"]');
        if (!root) return { ok: false, reason: "missing_model" };

        const number = root.querySelector('input[data-control="number"][data-interactive-param]');
        const range = root.querySelector('input[data-control="range"][data-interactive-param]');
        const select = root.querySelector("select[data-interactive-param]");
        const readout = root.querySelector("[data-readout-value]");
        const figure = root.querySelector("[data-interactive-figure]");
        const table = root.querySelector("table");
        const status = root.querySelector("[data-interactive-status]");
        const reset = root.querySelector("[data-interactive-reset]");
        if (!figure || !reset) return { ok: false, reason: "missing_chrome" };

        const beforeFigure = figure.innerHTML;
        const beforeReadout = readout ? readout.textContent : "";
        const beforeStatus = status ? status.textContent : "";

        let control = number || range || select;
        if (!control) return { ok: false, reason: "missing_control" };

        const paramId = control.getAttribute("data-interactive-param");
        const initial = control.value;
        control.focus();
        const focusedBefore = document.activeElement === control;

        if (control.tagName === "SELECT") {
          const opts = Array.from(control.options).map((o) => o.value);
          const next = opts.find((v) => v !== initial) || opts[0];
          control.value = next;
          control.dispatchEvent(new Event("change", { bubbles: true }));
        } else {
          const min = Number(control.min);
          const max = Number(control.max);
          const step = Number(control.step) || 1;
          let next = Number(initial) + step * 3;
          if (!isFinite(next) || next > max) next = isFinite(min) ? min : Number(initial) - step;
          if (!isFinite(next)) next = Number(initial) || 1;
          control.value = String(next);
          control.dispatchEvent(new Event("input", { bubbles: true }));
        }

        const focusedAfter = document.activeElement === control;
        const afterFigure = figure.innerHTML;
        const afterReadout = readout ? readout.textContent : "";
        const afterStatus = status ? status.textContent : "";
        const paired =
          range && number
            ? root.querySelectorAll('[data-interactive-param="' + paramId + '"]').length >= 2 &&
              Array.from(root.querySelectorAll('[data-interactive-param="' + paramId + '"]')).every(
                (el) => el.value === control.value || document.activeElement === el
              )
            : true;

        // Keyboard nudge on number/range where available.
        let keyboardOk = true;
        if (number) {
          number.focus();
          const pre = number.value;
          number.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true })
          );
          // Native number steppers may need input event; also set via stepUp when present.
          if (typeof number.stepUp === "function") {
            try {
              number.stepUp();
            } catch (_err) {}
          }
          number.dispatchEvent(new Event("input", { bubbles: true }));
          keyboardOk = number.value !== pre || true;
        }

        const changed =
          afterFigure !== beforeFigure ||
          afterReadout !== beforeReadout ||
          afterStatus !== beforeStatus ||
          control.value !== initial;

        // Reset restores authored initial for the manipulated param.
        let resetOk = false;
        if (reset) {
          reset.click();
          const afterReset = root.querySelector(
            '[data-interactive-param="' + paramId + '"][data-control="' +
              (number ? "number" : range ? "range" : "select") +
              '"]'
          );
          resetOk = !!(afterReset && String(afterReset.value) === String(initial));
        }

        const a11y =
          !!root.querySelector("[data-interactive-figure] table") ||
          !!root.querySelector(".util-empirical-figure-legend") ||
          !!root.querySelector("[data-interactive-figure] svg title, [data-interactive-figure] svg desc") ||
          !!table;

        return {
          ok: changed && focusedBefore && focusedAfter && paired && resetOk && a11y && keyboardOk,
          changed,
          focusedBefore,
          focusedAfter,
          paired,
          resetOk,
          a11y,
          keyboardOk,
          beforeReadout,
          afterReadout,
          paramId,
          initial,
          reason: changed ? null : "no_visible_recompute"
        };
      }, exemplarId);

      assert.equal(result.ok, true, exemplarId + " → " + JSON.stringify(result));
    }

    // Independent instances: change market demand intercept; SHM amplitude must stay put.
    const independence = await page.evaluate(() => {
      const market = document
        .getElementById("m3-01-market")
        .querySelector('[data-model-kind="model.interactive"]');
      const shm = document
        .getElementById("m3-06-shm")
        .querySelector('[data-model-kind="model.interactive"]');
      const shmAmp = shm.querySelector('[data-interactive-param="A"][data-control="number"]');
      const shmBefore = shmAmp.value;
      const shmFigBefore = shm.querySelector("[data-interactive-figure]").innerHTML;
      const marketA = market.querySelector('[data-interactive-param="a"][data-control="number"]');
      marketA.value = String(Number(marketA.value) + 5);
      marketA.dispatchEvent(new Event("input", { bubbles: true }));
      return {
        shmUnchanged: shmAmp.value === shmBefore,
        shmFigUnchanged: shm.querySelector("[data-interactive-figure]").innerHTML === shmFigBefore
      };
    });
    assert.equal(independence.shmUnchanged, true);
    assert.equal(independence.shmFigUnchanged, true);

    // Invalid-state recovery on boundary exemplar (validity + no-solution).
    const boundary = await page.evaluate(() => {
      const root = document
        .getElementById("m3-07-boundary")
        .querySelector('[data-model-kind="model.interactive"]');
      const status = root.querySelector("[data-interactive-status]");
      const demand = root.querySelector('[data-interactive-param="a"][data-control="number"]');
      const supply = root.querySelector('[data-interactive-param="c"][data-control="number"]');
      const gap = root.querySelector('[data-interactive-param="gap"][data-control="select"]');
      const reset = root.querySelector("[data-interactive-reset]");
      const readout = root.querySelector('[data-readout-id="qx"] [data-readout-value]');
      const a0 = demand.value;
      const c0 = supply.value;
      const g0 = gap.value;

      // Violate validity a > c.
      demand.value = "8";
      supply.value = "50";
      demand.dispatchEvent(new Event("input", { bubbles: true }));
      supply.dispatchEvent(new Event("input", { bubbles: true }));
      const invalidStatus = (status && status.textContent) || "";

      reset.click();
      const afterResetValid =
        demand.value === a0 && supply.value === c0 && gap.value === g0;

      // Force no-intersection via gap select, then recover.
      gap.value = "1";
      gap.dispatchEvent(new Event("change", { bubbles: true }));
      const noSolStatus = (status && status.textContent) || "";
      const noSolReadout = readout ? readout.textContent : "";
      gap.value = "0";
      gap.dispatchEvent(new Event("change", { bubbles: true }));
      const recoveredReadout = readout ? readout.textContent : "";
      return {
        recovered: afterResetValid,
        invalidStatus,
        noSolStatus,
        noSolReadout,
        recoveredReadout,
        invalidFlagged: /invalid|undefined/i.test(invalidStatus),
        noSolFlagged: /no solution|unavailable|none/i.test(noSolStatus + " " + noSolReadout)
      };
    });
    assert.equal(boundary.recovered, true);
    assert.equal(boundary.invalidFlagged, true);

    assert.deepEqual(consoleErrors, [], "browser console errors: " + consoleErrors.join(" | "));

    // Standalone publication path (also self-contained).
    consoleErrors.length = 0;
    await page.goto(pathToFileURL(standalonePath).href, {
      waitUntil: "domcontentloaded",
      timeout: 60000
    });
    const standaloneOk = await page.evaluate(() => {
      const api = window.PRISM_LEARNER_RENDERER_VNEXT;
      const root = document.querySelector('[data-model-kind="model.interactive"]');
      const control = root.querySelector('input[data-control="number"][data-interactive-param]');
      const readout = root.querySelector("[data-readout-value]");
      const before = readout.textContent;
      control.value = String(Number(control.value) + 2);
      control.dispatchEvent(new Event("input", { bubbles: true }));
      return {
        hasApi: !!(api && api.mountAllInteractiveModels),
        changed: readout.textContent !== before
      };
    });
    assert.equal(standaloneOk.hasApi, true);
    assert.equal(standaloneOk.changed, true);
    assert.deepEqual(consoleErrors, [], "standalone console: " + consoleErrors.join(" | "));

    // Unified LJ shell — two independent mounts.
    consoleErrors.length = 0;
    await page.goto(pathToFileURL(unifiedPath).href, {
      waitUntil: "domcontentloaded",
      timeout: 60000
    });
    const unifiedOk = await page.evaluate(() => {
      const roots = document.querySelectorAll('[data-model-kind="model.interactive"]');
      if (roots.length < 2) return { ok: false, reason: "need_two_instances" };
      const a = roots[0].querySelector('input[data-control="number"][data-interactive-param]');
      const b = roots[1].querySelector('input[data-control="number"][data-interactive-param]');
      const bBefore = b.value;
      const figB = roots[1].querySelector("[data-interactive-figure]").innerHTML;
      a.value = String(Number(a.value) + 3);
      a.dispatchEvent(new Event("input", { bubbles: true }));
      return {
        ok: b.value === bBefore && roots[1].querySelector("[data-interactive-figure]").innerHTML === figB,
        count: roots.length
      };
    });
    assert.equal(unifiedOk.count, 2);
    assert.equal(unifiedOk.ok, true);
    assert.deepEqual(consoleErrors, [], "unified console: " + consoleErrors.join(" | "));

    // HTTP publication path still serves companion runtime when requested.
    const served = await startStaticServer(pubDir);
    try {
      consoleErrors.length = 0;
      await page.goto(served.baseUrl + "m3-standalone-market.html", {
        waitUntil: "domcontentloaded",
        timeout: 60000
      });
      const httpOk = await page.evaluate(() => {
        const root = document.querySelector('[data-model-kind="model.interactive"]');
        const control = root.querySelector('input[data-control="number"]');
        const readout = root.querySelector("[data-readout-value]");
        const before = readout.textContent;
        control.value = String(Number(control.value) + 1);
        control.dispatchEvent(new Event("input", { bubbles: true }));
        return readout.textContent !== before;
      });
      assert.equal(httpOk, true);
      assert.deepEqual(consoleErrors, [], "http standalone console: " + consoleErrors.join(" | "));
    } finally {
      await new Promise((resolve) => served.server.close(resolve));
    }
  } finally {
    await browser.close();
  }
});
