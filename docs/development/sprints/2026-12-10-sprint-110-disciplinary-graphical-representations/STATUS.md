# Sprint 110 — Status

**Sprint:** 110 — Disciplinary Graphical Representations  
**Updated:** 2026-12-10  
**Status:** **OPEN — M4 authorised** ([S110-D06](decisions.md#s110-d06--accept-m3-and-authorise-m4))  
**Baseline:** `c90cc56`

## 2026-12-10 — M3 accepted; M4 opened

- [S110-D06](decisions.md#s110-d06--accept-m3-and-authorise-m4) accepts M3 after browser-level regression and manual user acceptance of the corrected interactive gallery, and authorises **M4**.
- M4: authentic educational production and final acceptance — Expository / Practice / Situated Task / Assessment; empirical / analytical / interactive; interaction and study-flow disclosure; standalone + unified LJ publication; mandatory manual graphical a11y assurance; preserve established cross-family capabilities.
- Primary vehicle: *Becoming a Political Economist*; supplement only for meaningful coverage gaps.
- Working method: produce and inspect components individually; fix defects as they arise. No synthetic commissions, speculative development, or extensive regression suites at M4 open.

| Milestone | State |
| --------- | ----- |
| M0 Architecture and contracts | **Accepted** (`S110-D02`) |
| M1 Empirical charts | **Accepted** (`S110-D04`) |
| M2 Analytical diagrams | **Accepted** (`S110-D05`) |
| M3 Interactive models | **Accepted** (`S110-D06`) |
| M4 Educational acceptance and integration | **Open** (`S110-D06`) |

## 2026-12-10 — M3 gallery fix; still at acceptance gate

- Acceptance blocker cleared: interactive gallery controls were dead due to (1) `escapeHtml(JSON)` → `&quot;` inside `<script type="application/json">` (script text is not entity-decoded), (2) external `publication/learner-renderer-vnext-export-runtime.js` dependency.
- Correction: `serializeJsonForScript` (`\u003c`/`\u003e` only); parameters as object map for remount; self-contained gallery/standalone/unified HTML with embedded production export runtime (`escapeScriptContent`); browser regression `tests/s110-m3-interactive-gallery-browser.test.js`.
- Evidence: [m3-interactive-gallery.html](exemplars/m3-interactive-gallery.html) opens via `file://`; all seven exemplars verified in Chromium; standalone + unified LJ paths green. M3 unit 6/6 + browser 2/2.

## 2026-12-10 — M2 accepted; M3 ready for acceptance

- [S110-D05](decisions.md#s110-d05--accept-m2-and-authorise-m3) accepts M2 (incl. refinements) and authorises M3.
- M2 refinements: plot-area clipping; inter-sample discontinuity breaks; semantic derived labels/units; intersection statuses (none/multiple/tangent/coincident; false-root rejection); representation-aware legends; piecewise included/excluded endpoints; relationship-oriented accessible equivalents.
- M3: `model.interactive` — parameters, native range/number/select controls, reset, opt-in persistence, exploratory|task modes, single evaluation snapshot, mounted via export/browser runtimes.
- Galleries: [m1-empirical-gallery.html](exemplars/m1-empirical-gallery.html), [m2-analytical-gallery.html](exemplars/m2-analytical-gallery.html), [m3-interactive-gallery.html](exemplars/m3-interactive-gallery.html). Publication: [exemplars/publication/](exemplars/publication/) (`m3-standalone-market.html`, `m3-unified-lj-shell.html` / `.zip`).
- Focused tests: M1 12/12, M2 10/10, M3 6/6 (+ browser regression). Bundles rebuilt.

## 2026-12-10 — M1 accepted; M2 authorised

- [S110-D04](decisions.md#s110-d04--accept-m1-and-authorise-m2) accepts M1 and authorises **M2 only**.
- Outstanding **manual accessibility assurance** retained as **mandatory M4 acceptance work**.
