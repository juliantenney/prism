# Sprint 110 — Validation

**Status:** Acceptance skeleton for M0–M4. M0 is documentation review only.  
**Design:** [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md)  
**Exemplar:** [EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md)

---

## 1. M0 — Design acceptance

**Accepted** under [S110-D02](decisions.md#s110-d02--approve-the-sprint-110-design-and-authorise-m1) (2026-12-10), including OD dispositions and additional histogram / deterministic-table / M4 multi-kind requirements.

---

## 2. M1 — Empirical charts

**Status:** **Accepted** ([S110-D04](decisions.md#s110-d04--accept-m1-and-authorise-m2), 2026-12-10). Evidence: `tests/s110-m1-empirical-figures.test.js`, scatter compatibility suites, [exemplars/m1-empirical-gallery.html](exemplars/m1-empirical-gallery.html), [exemplars/publication/](exemplars/publication/), rebuilt browser/export bundles. Accessibility policy: [GRAPHICAL-ACCESSIBILITY.md](GRAPHICAL-ACCESSIBILITY.md) · [S110-D03](decisions.md#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy).

**Carry-forward:** Manual greyscale/CVD, contrast, zoom, forced-colours, and AT assurance remain **mandatory M4 acceptance work**.

| Check | Pass criterion | Result | Assurance |
| ----- | -------------- | ------ | --------- |
| Scatter compatibility | Existing scatter / `connect_points` / reference-line suites still pass | **Pass** | Automated |
| Multi-series line | Separate polylines + redundant encodings + legend; authored order preserved | **Pass** | Automated |
| Bar | Grouped and stacked render; stacked uses additive exemplars; encodings + table match | **Pass** | Automated |
| Histogram | Equal-width frequency OK; unequal widths require density and reject frequency height | **Pass** | Automated |
| Deterministic tables / number presentation | Tables from observations; presentational formatting without float artefacts | **Pass** | Automated |
| Panels | Shared scales harmonise bounds **and** tick intervals | **Pass** | Automated |
| Accessible descriptions | Authored descriptions bind to SVG `<desc>`; structural fallback when absent | **Pass** | Automated + manual gallery |
| Assessment hydration | `connect_points` + OD-06 empirical adapter | **Pass** | Automated |
| Prompts / validation | Catalogue + stacked additive + unequal-bin rules; unknown kinds fail closed | **Pass** | Automated |
| Publication | Standalone + unified LJ show figures | **Pass** | Automated packaging + manual |
| Cross-family | Practice / Expository / Situated / Assessment | **Pass** | Automated packaging |
| Colour / non-colour discrimination | CVD catalogue + patterns/markers/dashes; no silent recycle | **Pass (M1 architecture)** | Automated limits; **manual** greyscale/CVD review outstanding |
| Contrast / forced-colours / zoom | WCAG AA targets; readable zoom | **Partial** | Manual inspection outstanding; not claimed as WCAG conformance |
| AT assurance | Screen-reader / AT pass | **Outstanding** | Beyond automated gate |

---

## 3. M2 — Analytical diagrams

**Status:** **Accepted** ([S110-D05](decisions.md#s110-d05--accept-m2-and-authorise-m3), 2026-12-10). Evidence: `tests/s110-m2-analytical-diagrams.test.js` (10/10), [exemplars/m2-analytical-gallery.html](exemplars/m2-analytical-gallery.html). Refinements: clipping, discontinuity breaks, semantic equivalents, intersection statuses, representation-aware legends, piecewise endpoints.

| Check | Pass criterion | Result | Assurance |
| ----- | -------------- | ------ | --------- |
| Linear / piecewise / nonlinear curves | Drawn on authored domains | **Pass** | Automated + gallery |
| Intersection / reference / region / label / arrow | Present when commissioned; geometry from evaluation snapshot | **Pass** | Automated + gallery |
| Single model | Readouts and accessible numbers match geometry (supply–demand \(Q^*=50\), \(P^*=20\) fixture) | **Pass** | Automated |
| Safety / discontinuities / clipping | Undefined intervals break polylines; geometry clipped to plot | **Pass** | Automated + gallery |
| Semantic equivalents | Meaningful labels/units/relationships, not raw keys only | **Pass** | Automated + gallery |
| Legends / endpoints | Representation-aware swatches; filled/hollow piecewise endpoints | **Pass** | Automated + gallery |
| No executable code fields | Validators reject script-like payloads | **Pass** | Automated |
| Colour / non-colour / AT | Shared S110-D03 encodings | **Partial** | **Manual M4** outstanding |

---

## 4. M3 — Interactive models

**Status:** **Accepted** ([S110-D06](decisions.md#s110-d06--accept-m3-and-authorise-m4), 2026-12-10) after browser-level regression and manual user acceptance of the corrected interactive gallery. Evidence: `tests/s110-m3-interactive-models.test.js` (6/6), `tests/s110-m3-interactive-gallery-browser.test.js` (2/2 — real Chromium against generated artefacts; catches `&quot;` script JSON and missing/embedded runtime), self-contained [exemplars/m3-interactive-gallery.html](exemplars/m3-interactive-gallery.html) (`file://`), [exemplars/publication/m3-standalone-market.html](exemplars/publication/m3-standalone-market.html), [exemplars/publication/m3-unified-lj-shell.html](exemplars/publication/m3-unified-lj-shell.html) / `.zip`, rebuilt browser/export bundles. Shared serialization: `serializeJsonForScript` (no HTML entities in script JSON).

| Check | Pass criterion | Result | Assurance |
| ----- | -------------- | ------ | --------- |
| Controls | Native labelled range/number/select; reset | **Pass** | Automated + gallery + browser |
| Binding | Parameter changes update figure and readouts from one snapshot | **Pass** | Automated + browser (all seven exemplars) |
| Modes | `exploratory` \| `task` supported on contract | **Pass** | Automated (contract/render) |
| Persistence | Off by default; opt-in keying when commissioned | **Pass** | Automated (contract) |
| A11y architecture | No default `application` role; number alternatives to sliders; status live region | **Pass** | Automated structure; **manual M4** for AT |
| Invalid / no-solution | Status communicated; recovery by parameter change | **Pass** | Automated + gallery §7 + browser |
| Independent instances | Separate evaluation state per model id | **Pass** | Automated + browser |
| Publication offline | Standalone + unified shell use export runtime; no LLM calls; self-contained HTML | **Pass** | Packaging + browser (`file://` / HTTP) |
| M1/M2 preserved | Empirical + analytical suites green | **Pass** | Automated |
| Gallery correction | Script-safe JSON; embedded runtime; manual user acceptance | **Pass** | Browser regression + user |

---

## 5. M4 — Educational acceptance and integration

**Status:** **Open** ([S110-D06](decisions.md#s110-d06--accept-m3-and-authorise-m4), 2026-12-10). Authentic production and final acceptance. Primary vehicle: *Becoming a Political Economist* ([EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md)); supplement only where authentic production leaves meaningful coverage gaps. Working method: produce and inspect components individually; address defects as they arise. Do **not** commission synthetic resources, undertake speculative development, or run extensive regression suites at M4 open.

| Check | Pass criterion | Result |
| ----- | -------------- | ------ |
| Four families | Authentic commissioning → generation → validation → operational suitability → publication for **Expository**, **Practice**, **Situated Task**, and **Assessment** | **Pending** |
| Representation kinds | Empirical, analytical, and interactive representations present in authentic production (not a single specimen) | **Pending** |
| Interaction / disclosure | Educationally appropriate interaction and study-flow disclosure | **Pending** |
| Publication | Standalone and unified Learner Journey packages accepted | **Pending** |
| **Manual accessibility assurance (mandatory)** | Greyscale and CVD simulation; contrast for text/graphics; narrow viewport and zoom; forced-colours; assistive-technology sample assurance per [GRAPHICAL-ACCESSIBILITY.md](GRAPHICAL-ACCESSIBILITY.md). Do not claim WCAG conformance from automation alone. | **Pending** |
| Cross-family preservation | Established cross-family capabilities preserved | **Pending** |
| Manual educational QA | Accepted against [EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md) intent (*Becoming a Political Economist* primary) | **Pending** |
| Closure | Closure decision and backlog status updates filed | **Pending** |

Automated judgement of graphical interaction state is **not** required.

---

## 6. Regression posture

Prefer focused suites at M1–M3 gates. At M4 open, do **not** run extensive regression suites; address defects against authentic components as they arise. Run broader packs only when a gate or closure requires them. Do not treat full-suite pre-existing failures ([PB-S-008](../../../backlog/PRODUCT-BACKLOG.md#pb-s-008--full-suite-pre-existing-failures-technical-debt)) as Sprint 110 blockers unless newly introduced.
