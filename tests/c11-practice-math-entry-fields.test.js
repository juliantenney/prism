/**
 * C11 Practice — mathematical response_fields must use the established
 * MathLive maths editor (markup, publication deps, independent init).
 */
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const http = require("http");

const { renderLearnerPageHtml } = require("../lib/learner-renderer-vnext/render-learner-page.js");
const mathEntryRuntime = require("../lib/learner-renderer-vnext/math-entry-runtime.js");
const learnerPackage = require("../lib/learner-package.js");

const repoRoot = path.resolve(__dirname, "..");

function elasticityPracticePage() {
  return {
    artifact_type: "page",
    schema_version: "2.0.0",
    product_id: "practice",
    page_kind: "practice",
    title: "Measuring responsiveness and evaluating market welfare",
    page_synthesis: { preamble: "Extend earlier market analysis." },
    activities: [
      {
        activity_id: "A1",
        title: "Measuring price elasticity of demand",
        learner_study_flow: [
          {
            step: 1,
            action: "Calculate and interpret the midpoint elasticity.",
            material_ids: ["A1_M4"],
            disclosure: "independent_completion"
          },
          {
            step: 2,
            action: "Compare your attempt with the worked response.",
            material_ids: ["A1_M5"],
            disclosure: "post_attempt_release",
            release_after_step: 1
          }
        ],
        materials: [
          {
            material_id: "A1_M4",
            material_type: "template",
            title: "Your elasticity calculation",
            body:
              "You may round your results where necessary.\n\n" +
              "**Percentage change in quantity demanded:**\n\n\n\n" +
              "**Percentage change in price:**\n\n\n\n" +
              "**Price elasticity of demand:**\n\n\n\n" +
              "**Economic interpretation:**\n",
            response_fields: [
              { label: "Percentage change in quantity demanded", input_modality: "math" },
              { label: "Percentage change in price", input_modality: "math" },
              { label: "Price elasticity of demand", input_modality: "math" },
              { label: "Economic interpretation", input_modality: "text" }
            ],
            response_fulfilment: {
              kind: "learner_text_production",
              response_kind: "text_compose"
            }
          },
          {
            material_id: "A1_M5",
            material_type: "worked_example",
            title: "Worked response",
            body: "Dr Shah's worked response."
          }
        ]
      }
    ],
    learning_sequence: {
      ordered_activity_ids: ["A1"],
      timeline: [
        {
          activity_id: "A1",
          learner_study_flow: [
            {
              step: 1,
              action: "Calculate and interpret the midpoint elasticity.",
              material_ids: ["A1_M4"],
              disclosure: "independent_completion"
            },
            {
              step: 2,
              action: "Compare your attempt with the worked response.",
              material_ids: ["A1_M5"],
              disclosure: "post_attempt_release",
              release_after_step: 1
            }
          ]
        }
      ]
    }
  };
}

function createStubNode(tagName) {
  const node = {
    tagName: String(tagName || "").toUpperCase(),
    className: "",
    attributes: Object.create(null),
    children: [],
    parentNode: null,
    value: "",
    ownerDocument: null,
    innerHTML: "",
    classList: {
      _classes: Object.create(null),
      contains(name) {
        return Boolean(this._classes[name]);
      },
      add(name) {
        this._classes[name] = true;
        node.className = Object.keys(this._classes).join(" ");
      },
      remove(name) {
        delete this._classes[name];
        node.className = Object.keys(this._classes).join(" ");
      }
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name]
        : null;
    },
    setAttribute(name, value) {
      this.attributes[name] = String(value);
      if (name === "class") {
        this.className = String(value);
        this.classList._classes = Object.create(null);
        String(value)
          .split(/\s+/)
          .filter(Boolean)
          .forEach((cls) => {
            this.classList._classes[cls] = true;
          });
      }
    },
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name);
    },
    removeAttribute(name) {
      delete this.attributes[name];
    },
    appendChild(child) {
      child.parentNode = this;
      if (!Array.isArray(child.children)) child.children = [];
      this.children.push(child);
      return child;
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    },
    querySelectorAll(selector) {
      const found = [];
      const walk = (current) => {
        (current.children || []).forEach((child) => {
          if (stubMatches(child, selector)) found.push(child);
          walk(child);
        });
      };
      walk(this);
      return found;
    }
  };
  return node;
}

function stubMatches(node, selector) {
  if (!node || typeof node.getAttribute !== "function") return false;
  const sel = String(selector || "").trim();
  if (sel === "textarea.util-learner-workspace__input") {
    return (
      node.tagName === "TEXTAREA" &&
      String(node.className || "").indexOf("util-learner-workspace__input") >= 0
    );
  }
  if (sel === "[data-math-entry-mount]") {
    return typeof node.hasAttribute === "function" && node.hasAttribute("data-math-entry-mount");
  }
  if (sel === '[data-input-modality="math"]') {
    return node.getAttribute("data-input-modality") === "math";
  }
  if (sel.charAt(0) === "#") {
    return node.getAttribute("id") === sel.slice(1);
  }
  if (sel.indexOf('[id="') === 0) {
    return node.getAttribute("id") === sel.replace(/^\[id="/, "").replace(/"\]$/, "");
  }
  return false;
}

function buildMathRootFromRenderedHtml(html) {
  const documentRef = createStubNode("document");
  documentRef.getElementById = function (id) {
    const found = documentRef.querySelectorAll("#" + id);
    return found[0] || null;
  };
  const root = createStubNode("main");
  root.setAttribute("data-renderer", "vnext");
  root.ownerDocument = documentRef;
  documentRef.ownerDocument = documentRef;
  documentRef.appendChild(root);

  const fieldIds = [...String(html || "").matchAll(/data-math-field-id="([^"]+)"/g)].map(
    (m) => m[1]
  );
  const labelIds = [...String(html || "").matchAll(/data-math-label-id="([^"]+)"/g)].map(
    (m) => m[1]
  );

  fieldIds.forEach((fieldId, index) => {
    const labelId = labelIds[index] || fieldId + "-label";
    const label = createStubNode("label");
    label.setAttribute("id", labelId);
    label.ownerDocument = documentRef;
    root.appendChild(label);

    const ws = createStubNode("div");
    ws.setAttribute("class", "util-learner-workspace util-learner-workspace--math-entry");
    ws.setAttribute("data-workspace-kind", "text_entry");
    ws.setAttribute("data-input-modality", "math");
    ws.setAttribute("data-math-entry", "true");
    ws.setAttribute("data-math-field-id", fieldId);
    ws.setAttribute("data-math-label-id", labelId);
    ws.ownerDocument = documentRef;

    const mount = createStubNode("div");
    mount.setAttribute("data-math-entry-mount", "");
    mount.setAttribute("hidden", "hidden");
    mount.ownerDocument = documentRef;
    ws.appendChild(mount);

    const ta = createStubNode("textarea");
    ta.setAttribute("class", "util-learner-workspace__input util-learner-workspace__input--canonical");
    ta.setAttribute("id", fieldId);
    ta.className = "util-learner-workspace__input util-learner-workspace__input--canonical";
    ta.classList._classes = {
      "util-learner-workspace__input": true,
      "util-learner-workspace__input--canonical": true
    };
    ta.ownerDocument = documentRef;
    ws.appendChild(ta);

    root.appendChild(ws);
  });

  return { documentRef, root, fieldIds };
}

function MockMathfieldElement() {
  this._value = "";
  this.className = "";
  this.id = "";
  this.children = [];
  this.attributes = Object.create(null);
  this.listeners = Object.create(null);
  this.setAttribute = function (name, value) {
    this.attributes[name] = String(value);
  };
  this.addEventListener = function (type, fn) {
    this.listeners[type] = this.listeners[type] || [];
    this.listeners[type].push(fn);
  };
  this.getValue = function () {
    return this._value;
  };
  this.setValue = function (value) {
    this._value = String(value == null ? "" : value);
  };
  this.dispatchInput = function () {
    (this.listeners.input || []).forEach((fn) => fn());
  };
}

function loadPlaywright() {
  const candidates = [
    path.join(repoRoot, "tests", "fixtures", "sequential-nav-qa", "node_modules", "playwright"),
    "playwright"
  ];
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch (_err) {
      // continue
    }
  }
  return null;
}

function withMathEntryGlobals(MathfieldElement, fn) {
  const previous = {
    window: global.window,
    document: global.document,
    Event: global.Event,
    setTimeout: global.setTimeout,
    clearTimeout: global.clearTimeout
  };
  global.window = MathfieldElement
    ? { MathLive: { MathfieldElement: MathfieldElement } }
    : {};
  global.Event = function Event() {};
  global.setTimeout = function (cb) {
    if (typeof cb === "function") cb();
    return 0;
  };
  global.clearTimeout = function () {};
  try {
    return fn();
  } finally {
    if (previous.window === undefined) delete global.window;
    else global.window = previous.window;
    if (previous.document === undefined) delete global.document;
    else global.document = previous.document;
    if (previous.Event === undefined) delete global.Event;
    else global.Event = previous.Event;
    global.setTimeout = previous.setTimeout;
    global.clearTimeout = previous.clearTimeout;
  }
}

test("C11 Practice math fields emit maths-editor markup and publication dependencies", () => {
  const rendered = renderLearnerPageHtml(elasticityPracticePage());
  assert.equal(rendered.error, null, rendered.error);
  const html = String(rendered.html || "");

  // Count field ids (runtime/CSS strings also mention math-entry selectors).
  assert.equal((html.match(/data-math-field-id="/g) || []).length, 3);
  assert.match(html, /data-math-entry="true"/);
  assert.match(html, /data-math-entry-mount/);
  assert.match(html, /lib\/mathlive\/mathlive\.min\.js/);
  assert.match(html, /lib\/mathlive\/mathlive-fonts\.css/);
  assert.match(html, /prism-math-entry-css/);
  assert.match(html, /PRISM_MATH_ENTRY/);
  assert.match(html, /installMathEntryRuntime/);

  assert.equal(
    (html.match(/Enter your mathematical expression\. Use the maths keyboard/g) || []).length,
    1
  );
  assert.equal(
    (html.match(/If the maths editor is unavailable, enter mathematical notation/g) || []).length,
    1
  );

  assert.match(
    html,
    /util-learner-workspace__label[^>]*>Economic interpretation<\/label>\s*<textarea class="util-learner-workspace__input"/
  );
  assert.doesNotMatch(
    html,
    /data-workspace-id="[^"]*economic-interpretation"[^>]*data-input-modality="math"/
  );
});

test("C11 Practice package collects MathLive assets for maths fields", () => {
  const rendered = renderLearnerPageHtml(elasticityPracticePage());
  assert.equal(rendered.error, null, rendered.error);
  const pack = learnerPackage.buildLearnerPackage({
    html: rendered.html,
    title: "Practice maths fields",
    repoRoot: repoRoot
  });
  assert.equal(pack.ok, true, pack.error && pack.error.message);
  const paths = ((pack.package && pack.package.assets) || []).map((asset) => asset.path);
  assert.ok(
    paths.some((p) => /mathlive\.min\.js$/.test(p)),
    "MathLive script packaged"
  );
  assert.ok(
    paths.some((p) => /mathlive-fonts\.css$/.test(p)),
    "MathLive fonts packaged"
  );
});

test("C11 Practice math-entry runtime enhances multiple fields independently", () => {
  const rendered = renderLearnerPageHtml(elasticityPracticePage());
  assert.equal(rendered.error, null, rendered.error);
  const { documentRef, root, fieldIds } = buildMathRootFromRenderedHtml(rendered.html);
  assert.equal(fieldIds.length, 3);

  withMathEntryGlobals(MockMathfieldElement, () => {
    global.document = documentRef;
    const api = mathEntryRuntime.installMathEntryRuntime(root);
    assert.equal(api.ok, true);
    assert.equal(api.mode, "enhanced");

    const workspaces = root.querySelectorAll('[data-input-modality="math"]');
    assert.equal(workspaces.length, 3);
    workspaces.forEach((ws, index) => {
      assert.ok(ws.classList.contains("util-learner-workspace--math-enhanced"));
      assert.ok(ws.__prismMathfield);
      assert.equal(ws.__prismMathfield.id, fieldIds[index]);
      ws.__prismMathfield.setValue("E_" + index);
      ws.__prismMathfield.dispatchInput();
      const ta = ws.querySelector("textarea.util-learner-workspace__input");
      assert.equal(ta.value, "E_" + index);
    });

    assert.equal(workspaces[0].__prismMathfield.getValue(), "E_0");
    assert.equal(workspaces[1].__prismMathfield.getValue(), "E_1");
    assert.equal(workspaces[2].__prismMathfield.getValue(), "E_2");

    api.dispose();
    workspaces.forEach((ws) => {
      assert.ok(ws.classList.contains("util-learner-workspace--math-fallback"));
      assert.equal(ws.__prismMathfield, null);
    });
  });
});

test("C11 Practice math-entry falls back to accessible textareas without MathLive", () => {
  const rendered = renderLearnerPageHtml(elasticityPracticePage());
  const { documentRef, root, fieldIds } = buildMathRootFromRenderedHtml(rendered.html);
  assert.equal(fieldIds.length, 3);

  withMathEntryGlobals(null, () => {
    global.document = documentRef;
    const api = mathEntryRuntime.installMathEntryRuntime(root);
    assert.equal(api.mode, "fallback");
    const workspaces = root.querySelectorAll('[data-input-modality="math"]');
    assert.equal(workspaces.length, 3);
    workspaces.forEach((ws) => {
      assert.ok(ws.classList.contains("util-learner-workspace--math-fallback"));
      const ta = ws.querySelector("textarea.util-learner-workspace__input");
      assert.ok(ta);
      assert.equal(ta.getAttribute("aria-hidden"), null);
    });
    api.dispose();
  });
});

test(
  "C11 Practice published browser resource initialises independent maths editors",
  { timeout: 90000 },
  async (t) => {
    const playwright = loadPlaywright();
    if (!playwright || !playwright.chromium) {
      t.skip("playwright is unavailable");
      return;
    }

    const rendered = renderLearnerPageHtml(elasticityPracticePage());
    assert.equal(rendered.error, null, rendered.error);
    const pack = learnerPackage.buildLearnerPackage({
      html: rendered.html,
      title: "Practice maths fields",
      repoRoot: repoRoot
    });
    assert.equal(pack.ok, true, pack.error && pack.error.message);

    const assetMap = Object.create(null);
    ((pack.package && pack.package.assets) || []).forEach((asset) => {
      assetMap["/" + String(asset.path || "").replace(/^\/+/, "")] = Buffer.from(asset.bytes);
    });
    const pageHtml =
      "<!doctype html><html><head><meta charset=\"utf-8\"><title>Practice maths</title></head><body>" +
      pack.package.html +
      "</body></html>";

    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(String(req.url || "/").split("?")[0]);
      if (urlPath === "/" || urlPath === "/index.html") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(pageHtml);
        return;
      }
      const bytes = assetMap[urlPath];
      if (!bytes) {
        res.writeHead(404);
        res.end("missing " + urlPath);
        return;
      }
      const mime = urlPath.endsWith(".css")
        ? "text/css"
        : urlPath.endsWith(".js")
          ? "text/javascript"
          : urlPath.endsWith(".woff2")
            ? "font/woff2"
            : "application/octet-stream";
      res.writeHead(200, { "Content-Type": mime });
      res.end(bytes);
    });

    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    let browser;
    try {
      browser = await playwright.chromium.launch({ headless: true, channel: "chrome" });
      const page = await browser.newPage();
      page.on("pageerror", (err) => {
        // Surface script errors without failing immediately; waiters assert success.
        console.error("pageerror", err && err.message);
      });
      await page.goto("http://127.0.0.1:" + port + "/", {
        waitUntil: "domcontentloaded",
        timeout: 30000
      });
      await page.waitForFunction(
        () =>
          window.MathLive &&
          window.MathLive.MathfieldElement &&
          window.PRISM_MATH_ENTRY,
        { timeout: 30000 }
      );
      await page.waitForSelector("math-field.util-math-entry__field", { timeout: 30000 });

      const enhanced = await page.locator(".util-learner-workspace--math-enhanced").count();
      assert.equal(enhanced, 3, "all three math fields must enhance");
      assert.equal(await page.locator(".util-learner-workspace--math-fallback").count(), 0);
      assert.equal(await page.locator("math-field.util-math-entry__field").count(), 3);

      await page.evaluate(() => {
        const fields = Array.from(document.querySelectorAll("math-field.util-math-entry__field"));
        fields.forEach((field, index) => {
          field.setValue("x_" + index);
          field.dispatchEvent(new Event("input", { bubbles: true }));
        });
      });
      await page.waitForTimeout(300);

      const values = await page.evaluate(() => {
        return Array.from(
          document.querySelectorAll(
            '[data-input-modality="math"] textarea.util-learner-workspace__input'
          )
        ).map((ta) => ta.value);
      });
      assert.deepEqual(values, ["x_0", "x_1", "x_2"]);

      assert.equal(
        await page.locator(".util-math-entry__hint").filter({ hasText: "maths keyboard" }).count(),
        1
      );
      const fallbackVisible = await page.evaluate(() => {
        const nodes = Array.from(
          document.querySelectorAll(".util-math-entry__hint--fallback-only")
        );
        return nodes.filter((node) => {
          const style = window.getComputedStyle(node);
          return style && style.display !== "none";
        }).length;
      });
      assert.equal(fallbackVisible, 0);
    } finally {
      if (browser) await browser.close();
      await new Promise((resolve) => server.close(resolve));
    }
  }
);
