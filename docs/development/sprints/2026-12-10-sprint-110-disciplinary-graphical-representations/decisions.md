# Sprint 110 — Decisions

Architectural decisions ledger (repository convention: `decisions.md`).

---

## S110-D01 — Open Sprint 110 — Disciplinary Graphical Representations

**Date:** 2026-12-10  
**Status:** **Accepted**  
**Baseline:** `c90cc56`

**Decision:**

1. Open **Sprint 110 — Disciplinary Graphical Representations** as the active sprint.
2. Allocate **[PB-FA-018](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-018--shared-data-and-mathematical-visualisation)** and **[PB-FA-035](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-035--shared-structured-representations-and-native-svg-rendering)** as the primary sprint vehicles for the delivery slice defined in the charter.
3. Accept the architectural investigation filed as [INITIAL-INVESTIGATION.md](INITIAL-INVESTIGATION.md). The investigation canvas is not authoritative.
4. Accept the refined architectural decisions **D1–D7** below. They bind M0 design and later implementation.
5. Complete M0 documentation ([HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md), [SPRINT-110-PLAN.md](SPRINT-110-PLAN.md), [IMPLEMENTATION-MAP.md](IMPLEMENTATION-MAP.md), [VALIDATION.md](VALIDATION.md), [EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md)) and present it for **design acceptance**.
6. **Do not implement** prompts, schemas, validators, assembly, or renderers, and **do not start M1**, until a later decision records design acceptance and authorises M1.
7. Treat *Becoming a Political Economist* as the primary educational acceptance context while preserving cross-disciplinary applicability.
8. Leave [PB-FA-020](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-020--precision-graphics-and-structured-visual-specifications), [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration), [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence), [PB-FA-058](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-058--learning-journey-graphics-capability), and [D-016](../../../development/governance/ARCHITECTURAL-DEBT.md#d-016--native-deterministic-number-line-and-quantitative-scale-rendering) outside the mandatory sprint delivery unless a later decision explicitly pulls work in.

### Approved architectural decisions (D1–D7)

| ID | Decision | Ruling |
| -- | -------- | ------ |
| **D1** | Catalogue vs scatter extension | Introduce a **kinded graphical catalogue** (empirical charts, analytical diagrams, interactive models) with shared deterministic SVG infrastructure. Preserve today’s scatterplot capabilities, including `connect_points`. **Do not** extend the scatterplot contract into a general-purpose graphics language. Existing scatter shapes remain a compatibility profile. |
| **D2** | Expression engine | Use a **restricted mathematical AST interpreter** and **PRISM-owned model functions**. Never permit arbitrary AI-generated executable code. |
| **D3** | Histogram binning | When **observations and bin boundaries** are supplied, **calculate frequencies deterministically**. Authored aggregate frequencies remain legitimate source data when observations are not the frequency authority. |
| **D4** | Interactive persistence | Interactive state persistence is **opt-in** and governed by educational purpose. Default for pure inspection is off. |
| **D5** | Native graphics vs Visual Jobs | Analytical and empirical educational graphics are **native deterministic SVG**. Sprint 38 Visual Jobs remain for **illustrative imagery**. Safe general SVG retention on the Visual Jobs path is separate and not required to close this sprint. |
| **D6** | Cross-family unification | Unify graphical capabilities across resource families **without weakening** existing evidence integrity or fail-closed validation. Assessment Pack migration is incremental; hydrate `connect_points` as an integrity fix within empirical-chart work. |
| **D7** | Acceptance context | Use ***Becoming a Political Economist*** as the primary educational acceptance context; keep mathematics, statistics, engineering, and the sciences in architectural scope. Concurrent production may reveal further requirements. |

### Binding refinements (accepted with D1–D7)

1. **Single evaluated model.** Graphical coordinates, derived quantities, numerical readouts, and accessible numerical equivalents come from one authoritative evaluation. Authors must not supply conflicting duplicate numbers for the same derived quantity.
2. **Nonlinear plotting.** Linear, piecewise, and nonlinear relationships are in scope for analytical diagrams and interactive models.
3. **Chart coverage.** Grouped and stacked bars; multiple-series line graphs; multi-panel composition.
4. **Accessibility.** Native semantic controls and accessible figure/readout structures. Do **not** default to ARIA `application` mode.
5. **Educational modes.** Static inspection; exploratory manipulation; task-oriented investigation. Task-oriented use may bind to existing learner response surfaces. Automated judgement of graphical state is out of sprint scope.
6. **Evaluation safety.** Bound expression complexity; reject cyclic dependencies; explicitly handle undefined values, discontinuities, and invalid parameter combinations.
7. **Pipeline alignment.** Commissioning, generation, validation, and operational suitability must share the supported graphical vocabulary.
8. **Publication.** Preserve instructional disclosure, learner independence, accessible equivalents, and standalone / unified publication.

### What remains open for design acceptance (M0 review)

These are **outstanding implementation / design choices**, not reopenings of D1–D7:

| ID | Topic | Notes |
| -- | ----- | ----- |
| **S110-OD-01** | Kind naming and JSON envelope | Exact `kind` tokens and whether Practice uses sibling keys vs nested `representation` objects |
| **S110-OD-02** | Expression grammar v1 surface | Exact operator/function allowlist and numeric limits for M2 |
| **S110-OD-03** | Model-function catalogue v1 | Which economics/maths helpers ship in M2/M3 (e.g. `intersection`, linear demand helpers) |
| **S110-OD-04** | Persistence keying | Page-scoped vs activity-scoped keys; Learning Journey continuity of interactive state |
| **S110-OD-05** | Panel scale policy | When panels must share axes vs may use independent scales |
| **S110-OD-06** | Assessment adapter depth in M1 | Minimal `connect_points` hydration vs wider schema convergence in-sprint |

A later decision (proposed **S110-D02**) will accept the M0 design, resolve or defer the open design items above, and authorise **M1 only**.

---

## S110-D02 — Approve the Sprint 110 design and authorise M1

**Date:** 2026-12-10  
**Status:** **Accepted**  
**Date accepted:** 2026-12-10  
**Depends on:** [S110-D01](#s110-d01--open-sprint-110--disciplinary-graphical-representations) and review of [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md)  
**Baseline:** `c90cc56`

**Decision:**

1. **Approve** the Sprint 110 high-level design, including the OD dispositions and additional requirements below.  
2. Mark **M0** complete and accepted.  
3. Authorise **M1 only**. M2–M4 remain blocked until their gates.  
4. Do **not** implement the expression interpreter, analytical diagrams, or interactive runtime under this decision.

### OD dispositions (accepted)

| ID | Disposition |
| -- | ----------- |
| **S110-OD-01** | Adopt the proposed kind tokens (`chart.scatter`, `chart.line`, `chart.bar`, `chart.histogram`, `figure.panel`, …) and a common **`figure`** representation envelope for new graphics. Preserve legacy scatter contracts through adapters. |
| **S110-OD-02** | Defer detailed expression grammar and computational limits to **M2**. Intended mathematical scope includes trigonometric and exponential functions. |
| **S110-OD-03** | Defer the model-function catalogue to **M2**. Prefer reusable mathematical primitives over discipline-specific helpers wherever practical. |
| **S110-OD-04** | Opt-in persistence scoped to stable **resource and figure identity**. Cross-resource state continuity is deferred. |
| **S110-OD-05** | Panels declare **shared** or **independent** scales explicitly. Require comparable (shared) scales where direct comparison is educationally necessary. |
| **S110-OD-06** | Use **Assessment adapters** to deliver shared graphical capabilities without wholesale Assessment schema redesign. |

### Additional requirements (accepted with S110-D02)

1. Histogram contracts distinguish **frequency** and **frequency density**, with mathematically correct handling of unequal bin widths.  
2. Derive empirical accessible data tables **deterministically from authoritative observations** wherever possible; avoid duplicate authored numerical data.  
3. **M4** must demonstrate authentic generated resources covering **empirical charts, analytical diagrams, and interactive models** (not a single specimen).

---

## S110-D03 — Establish shared graphical accessibility and visual design policy

**Date:** 2026-12-10  
**Status:** **Accepted**  
**Date accepted:** 2026-12-10  
**Depends on:** [S110-D02](#s110-d02--approve-the-sprint-110-design-and-authorise-m1)

**Decision:**

1. Adopt [GRAPHICAL-ACCESSIBILITY.md](GRAPHICAL-ACCESSIBILITY.md) as a **binding architectural invariant** for empirical charts, analytical diagrams, and interactive models.  
2. Accessibility is **intrinsic** to the shared graphical architecture (`graphical-accessibility.js` + shared SVG renderers). Do **not** introduce a separate accessibility subsystem.  
3. Accessibility must **not** depend on AI authoring choices. Authoring may enrich descriptions; the architecture supplies encodings, equivalents, tick/number presentation, and fail-closed limits.  
4. Apply static graphical requirements during **M1**. Carry the same policy into **M2** and **M3** (binding requirements recorded in the policy document).  
5. Acceptance distinguishes automated checks, manual inspection, and outstanding assistive-technology assurance. Do **not** claim WCAG conformance solely from automation.

**M1 refinements accepted under this decision:**

- Shared panel axes harmonise **tick intervals** as well as bounds; sensible automatic ticks prevent overcrowded labels.  
- Unequal-width histograms **require** `frequency_density`; frequency-height with unequal bins is rejected.  
- Presentational number formatting for axes, tooltips, and derived tables (computational precision preserved).  
- Stacked series authoring guidance: genuinely **additive** components.  
- Authored `accessible_description` preserved on SVG `<desc>`; structural fallback when absent.  
- CVD-aware categorical encodings with redundant marker / dash / pattern discrimination; legends reflect encodings; encoding exhaustion fails closed.

---

## S110-D04 — Accept M1 and authorise M2

**Date:** 2026-12-10  
**Status:** **Accepted**  
**Date accepted:** 2026-12-10  
**Depends on:** [S110-D02](#s110-d02--approve-the-sprint-110-design-and-authorise-m1) · [S110-D03](#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy)

**Decision:**

1. **Accept M1** (empirical charts), including cross-family integration, publication evidence, and accessibility architecture under S110-D03.  
2. Authorise **M2 only** — analytical diagrams and the restricted mathematical evaluator.  
3. Retain outstanding **manual accessibility assurance** (greyscale/CVD simulation, contrast, zoom, forced-colours, assistive-technology) as **mandatory M4 acceptance work**. Do not treat those items as optional polish.  
4. Do **not** implement the interactive model runtime (M3) under this decision.

---

## S110-D05 — Accept M2 and authorise M3

**Date:** 2026-12-10  
**Status:** **Accepted**  
**Date accepted:** 2026-12-10  
**Depends on:** [S110-D04](#s110-d04--accept-m1-and-authorise-m2) · [S110-D03](#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy)

**Decision:**

1. **Accept M2** (analytical diagrams + restricted evaluator), including post-gate refinements: plot clipping; discontinuity/pole handling; semantic derived labels/units; explicit intersection statuses; representation-aware legends; piecewise filled/hollow endpoints; meaningful accessible relationships.  
2. Authorise **M3 only** — `model.interactive` parameter-driven models reusing the M2 evaluator and shared renderers.  
3. Retain outstanding **manual accessibility assurance** and authentic generated educational acceptance across empirical, analytical, and interactive layers as **mandatory M4 acceptance work**.  
4. Do **not** begin M4 educational closure under this decision.

---

## S110-D06 — Accept M3 and authorise M4

**Date:** 2026-12-10  
**Status:** **Accepted**  
**Date accepted:** 2026-12-10  
**Depends on:** [S110-D05](#s110-d05--accept-m2-and-authorise-m3) · [S110-D03](#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy)

**Decision:**

1. **Accept M3** (`model.interactive`), including the post-gate gallery correction (script-safe JSON serialization; self-contained embedded export runtime) after successful browser-level regression testing and **manual user acceptance** of the corrected interactive gallery.  
2. Authorise **M4** — authentic educational production and final acceptance.  
3. **M4 scope (explicit):**
   - Authentic commissioning, generation, validation, operational suitability, and publication across all four component families: **Expository**, **Practice**, **Situated Task**, and **Assessment**.  
   - Coverage of **empirical**, **analytical**, and **interactive** representations.  
   - Educationally appropriate **interaction** and **study-flow disclosure**.  
   - **Standalone** and **unified Learner Journey** publication.  
   - Outstanding **manual graphical accessibility assurance** per [GRAPHICAL-ACCESSIBILITY.md](GRAPHICAL-ACCESSIBILITY.md) and [S110-D03](#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy).  
   - **Preservation** of established cross-family capabilities.  
4. **Primary educational acceptance vehicle:** *Becoming a Political Economist*. Supplement only where authentic production leaves meaningful coverage gaps.  
5. **Working method:** Produce and inspect components **individually**, addressing defects as they arise. Do **not** commission synthetic resources, undertake speculative development, or run extensive regression suites at M4 open.
