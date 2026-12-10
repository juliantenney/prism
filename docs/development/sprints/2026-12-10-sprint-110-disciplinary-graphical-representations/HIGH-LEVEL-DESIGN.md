# Sprint 110 — High-level design

**Status:** **Accepted** under [S110-D02](decisions.md#s110-d02--approve-the-sprint-110-design-and-authorise-m1) (2026-12-10), including OD dispositions and additional requirements in that decision. Graphical accessibility policy binding under [S110-D03](decisions.md#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy) — see [GRAPHICAL-ACCESSIBILITY.md](GRAPHICAL-ACCESSIBILITY.md). M1–M3 accepted (`S110-D04` / `S110-D05` / `S110-D06`). M4 open (`S110-D06`).  
**Depends on:** [S110-D01](decisions.md#s110-d01--open-sprint-110--disciplinary-graphical-representations)  
**Baseline:** `c90cc56`  
**Charter:** [SPRINT-110-CHARTER.md](SPRINT-110-CHARTER.md)

This document is the design authority for catalogue shape, contracts, mathematical evaluation, accessibility, pipeline integration, and acceptance criteria. Implementation follows milestone gates.

---

## 1. Confirmed decisions

| Decision | Consequence |
| -------- | ----------- |
| Kinded catalogue (D1) | Empirical, analytical, and interactive kinds share SVG chrome; scatterplot is not extended into a DSL |
| Preserve scatter + `connect_points` | Compatibility profile / baseline empirical path |
| Restricted AST + model functions (D2) | No AI-executable code |
| Single evaluated model | One authority for coordinates, derived values, readouts, accessible numbers |
| Histogram policy (D3) | Deterministic frequencies from observations + bins; authored aggregates allowed when they are the source |
| Opt-in persistence (D4) | Educational purpose gates state storage |
| Native vs Visual Jobs (D5) | Educational plots native; illustrations remain jobs |
| Cross-family integrity (D6) | Unify without weakening evidence validation; fix Assessment `connect_points` hydration |
| Acceptance context (D7) | *Becoming a Political Economist* primary; cross-disciplinary architecture |

Open design items **S110-OD-01**–**S110-OD-06** are **disposed** in [S110-D02](decisions.md#s110-d02--approve-the-sprint-110-design-and-authorise-m1). Common envelope for new graphics: sibling **`figure`** with `kind`. Legacy `scatterplot` adapts to `chart.scatter`.

---

## 2. Layered architecture

```
Commission / DLA vocabulary
        ↓
GAM / XM / Situated / Assessment authoring
        ↓
Kind validation (fail-closed)
        ↓
┌─────────────────────────────────────────┐
│  Interactive model (optional Layer C)   │
│  parameters → AST / model functions     │
│  → single evaluation snapshot           │
└───────────────────┬─────────────────────┘
                    ↓
┌─────────────────────────────────────────┐
│  Shared figure model                    │
│  axes · legend · panels · a11y chrome   │
├───────────────────┬─────────────────────┤
│ A Empirical chart │ B Analytical diagram│
└───────────────────┴─────────────────────┘
                    ↓
Deterministic SVG + semantic equivalents
                    ↓
Preview / standalone HTML / unified LJ package
```

**Layer A — Empirical charts.** Authored observations or categories. Drawing does not require expression evaluation (except optional histogram binning).

**Layer B — Analytical diagrams.** Theoretical elements on shared axes. Relationships are expressions or model-function calls evaluated by PRISM.

**Layer C — Interactive models.** Declares parameters, dependencies, controls, and bindings into A/B figures and readouts. Always produces one evaluation snapshot that drives graphics and numerical equivalents.

---

## 3. Graphical catalogue (v1 target)

### 3.1 Empirical kinds (M1)

| Kind (proposed tokens) | Content | Notes |
| ---------------------- | ------- | ----- |
| `chart.scatter` | Points on linear axes | Compatibility with today’s scatterplot; `connect_points` for single-series line presentation |
| `chart.line` | One or more series with `connect_points` | True multi-series polylines, legend |
| `chart.bar` | Categorical values | `grouping`: `grouped` \| `stacked` |
| `chart.histogram` | Continuous variable | Observations + bin edges → deterministic counts; or authored bin frequencies |
| `figure.panel` | Composition | Ordered panels; optional shared-scale declaration |

### 3.2 Analytical kinds (M2)

| Kind | Content |
| ---- | ------- |
| `diagram.axes` | Shared axes plus elements: `curve`, `segment`, `point`, `intersection`, `reference_line`, `arrow`, `label`, `region` |

Curves support **linear**, **piecewise**, and **nonlinear** expressions in a single free variable over an authored domain. Intersections and region bounds resolve through the evaluated model.

### 3.3 Interactive kinds (M3)

| Kind | Content |
| ---- | ------- |
| `model.interactive` | `parameters`, `derived`, `controls`, `figure` (A or B), `readouts`, optional `persistence`, `mode`: `exploratory` \| `task` |

Static inspection uses A/B only (`mode` omitted or figure without model wrapper).

### 3.4 Compatibility

Existing Practice/Expository/Situated scatterplot sibling objects and Assessment scatter representations remain valid. Migration maps them to `chart.scatter` (or keeps the legacy shape as an accepted alias during M1–M4). New unrelated properties are not added to the legacy scatter schema.

---

## 4. Contract principles

1. **Discriminated `kind`.** Every new structured graphic declares a kind from the closed catalogue.  
2. **Fail-closed validation.** Unknown kinds, invalid axes, non-finite required numbers, and illegal expression forms fail capture.  
3. **Empirical vs theoretical separation.** Observation arrays are not inferred from curves; curves are not fitted from observations unless a future commissioned model function explicitly does so (out of v1 unless approved).  
4. **Single evaluation snapshot.** For any interactive or analytical figure with derived quantities, PRISM computes one snapshot `{ parameters, derived, geometry, readouts }`. Accessible tables and visible readouts must reference that snapshot — authors do not paste a second conflicting equilibrium price.  
5. **Accessible equivalent required.** Every published figure carries an authored or deterministically derived semantic table / key-value equivalent plus accessible description.  
6. **No raw executable payloads.** No `script`, no `new Function`, no embedded JS source fields.

### 4.1 Representative shapes (illustrative)

**Multi-series line (empirical):**

```json
{
  "kind": "chart.line",
  "title": "Monthly energy expenditure",
  "x_axis": { "label": "Month", "minimum": 1, "maximum": 12, "tick_interval": 1 },
  "y_axis": { "label": "Expenditure", "unit": "£", "minimum": 0, "maximum": 250 },
  "series": [
    {
      "id": "urban",
      "label": "Urban",
      "connect_points": true,
      "observations": [{ "label": "Jan", "x": 1, "y": 180 }, { "label": "Feb", "x": 2, "y": 165 }]
    },
    {
      "id": "rural",
      "label": "Rural",
      "connect_points": true,
      "observations": [{ "label": "Jan", "x": 1, "y": 140 }, { "label": "Feb", "x": 2, "y": 132 }]
    }
  ],
  "accessible_description": "Two series of monthly expenditure.",
  "table": {
    "columns": ["Month", "Urban", "Rural"],
    "rows": [["Jan", 180, 140], ["Feb", 165, 132]]
  }
}
```

**Supply–demand diagram with consistent derived numbers:**

Demand \(P = 40 - 0.4Q\), supply \(P = 10 + 0.2Q\) → \(Q^* = 50\), \(P^* = 20\).

```json
{
  "kind": "diagram.axes",
  "title": "Market for good X",
  "x_axis": { "label": "Quantity", "minimum": 0, "maximum": 100 },
  "y_axis": { "label": "Price", "unit": "£", "minimum": 0, "maximum": 50 },
  "elements": [
    { "id": "D", "type": "curve", "label": "Demand", "expression": "40 - 0.4*q", "variable": "q", "domain": [0, 100] },
    { "id": "S", "type": "curve", "label": "Supply", "expression": "10 + 0.2*q", "variable": "q", "domain": [0, 100] },
    { "id": "E", "type": "point", "label": "Equilibrium", "from": "intersection(D, S)" }
  ],
  "accessible_description": "Downward demand and upward supply intersecting at equilibrium.",
  "equivalents": {
    "from_model": ["E"],
    "table": {
      "columns": ["Object", "Value"],
      "rows": "derived"
    }
  }
}
```

When `"rows": "derived"`, the renderer fills the table from the evaluation snapshot (for example Equilibrium quantity `50`, Equilibrium price `£20`). Authors must not also hard-code conflicting values for `E`.

**Interactive tax model (sketch):** parameters `t`, `a`; supply shifts by `t`; readouts bind to derived consumer price and quantity; controls are native `input type="range"` / `number` with associated `<label>`; optional `persistence`.

---

## 5. Mathematical evaluation policy

### 5.1 Interpreter

- Parse authored expression strings into a closed AST.  
- Allowlisted operators (proposed v1): `+`, `-`, `*`, `/`, `^` (with bounded exponents), unary minus, parentheses.  
- Allowlisted functions (proposed v1): `min`, `max`, `abs`, `sqrt`, `ln`/`log` (domain-guarded), `piecewise` or explicit piecewise curve segments.  
- Identifiers resolve only to declared parameters, derived ids, or the curve variable.  
- **Reject** unknown identifiers, cycles in `derived` graphs, expressions exceeding a size/depth budget, and non-finite results where a finite value is required for geometry.

### 5.2 Model functions

PRISM-owned helpers (versioned catalogue), for example:

- `intersection(curveA, curveB)` within overlapping domains.  
- Domain clamps; later economics helpers as approved under **S110-OD-03**.

AI may **call** catalogue functions by name with numeric or expression arguments. AI may **not** define new executable function bodies.

### 5.3 Undefined, discontinuities, invalid combinations

| Situation | Behaviour |
| --------- | --------- |
| Division by zero / `sqrt` of negative / `ln` of non-positive | Mark derived value undefined; omit or break curve segments; surface a non-interpretive status in the readout region |
| Discontinuity in domain | Draw separate segments; do not silently connect across the hole |
| No intersection in domain | Point/region depending on intersection fails closed at validation or shows an explicit “no solution in domain” equivalent — choice fixed at M2 gate |
| Parameter combination outside authored validity | Prefer authored `validity` predicates; otherwise undefined handling above |

### 5.4 Histogram evaluation

1. **Observations + bin edges authored** → PRISM counts frequencies deterministically; those counts feed the chart and the accessible table.  
2. **Authored bin frequencies only** → treat as empirical aggregates (legitimate source data); do not invent observations.  
3. Do not silently re-bin observations when frequencies were also authored inconsistently — fail closed or prefer a single declared authority field (fixed at M1).

---

## 6. Accessibility architecture

**Normative policy:** [GRAPHICAL-ACCESSIBILITY.md](GRAPHICAL-ACCESSIBILITY.md) ([S110-D03](decisions.md#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy)). Accessibility is intrinsic to the shared SVG architecture (`graphical-accessibility.js`); not AI-authoring-dependent; not a parallel subsystem.

- Figures use semantic HTML: `<figure>`, SVG with `<title>` / `<desc>` (authored description preserved; structural fallback), and deterministically derived tables.  
- CVD-aware categorical encodings combine colour with markers, dashes, and fill patterns; legends reproduce encodings; encoding exhaustion fails closed.  
- Interactive controls (M3) are **native** form controls with visible labels; logical focus; no default `role="application"`.  
- Readout updates: explicit updated values / polite live region after interaction.  
- Keyboard (M3): all parameters operable without a pointer; reset is a real button.  
- Responsive: SVG `viewBox` with fluid max-width; controls stack on narrow viewports; forced-colours supported where applicable.  
- M2/M3 binding requirements for analytical and interactive accessibility are recorded in the policy document.

---

## 7. Pipeline integration

| Stage | Responsibility |
| ----- | -------------- |
| DLA / educational planning | Closed vocabulary of kinds and modes in purpose/specification; independence and disclosure constraints |
| GAM / XM / Situated / Assessment | Authoring lines and examples per kind; forbid inventing kinds or executable scripts |
| Validation | Per-kind schemas; expression allowlist; single-model consistency; panel rules |
| Operational suitability | Commissioned graphical form must match realised kind (extend Case 1 guidance) |
| Practice study flows | Figures attach to materials; interactive task mode may sit beside existing response surfaces without replacing them |
| Publication | Browser + export bundles include chart/diagram/model runtimes; persistence adapter only when opted in |

**Assessment Pack:** M1 includes hydrating `connect_points` through `assessment-evidence-hydration.js` so Assessment matches the shared scatter/line behaviour. Broader schema convergence may be partial (**S110-OD-06**).

---

## 8. Implementation map summary

| Milestone | Delivers |
| --------- | -------- |
| **M0** | This design + plan + validation criteria — **Accepted** (`S110-D02`) |
| **M1** | Empirical catalogue v1 on shared renderer; panels; Assessment adapters; accessibility policy (`S110-D03`); DLA/GAM/XM vocabulary |
| **M2** | Analytical diagrams; AST interpreter; derived equivalents |
| **M3** | Interactive models; controls; readouts; reset; optional persistence; exploratory + task modes |
| **M4** | Authentic generated resources; educational acceptance; standalone + unified publication; cross-family regression; closure |

Detail: [IMPLEMENTATION-MAP.md](IMPLEMENTATION-MAP.md) · [SPRINT-110-PLAN.md](SPRINT-110-PLAN.md).

---

## 9. Acceptance criteria (design-level)

M0 is accepted when reviewers confirm that:

1. The three-layer catalogue and compatibility stance are clear and sufficient to start M1.  
2. The single evaluated-model rule and corrected supply–demand example are understood.  
3. Expression / security policy is acceptable.  
4. Accessibility stance (no default `application` role) is accepted.  
5. Open items **S110-OD-01**–**S110-OD-06** are either resolved or explicitly deferred with owners.  
6. Non-goals remain outside the sprint.  
7. [VALIDATION.md](VALIDATION.md) is an adequate acceptance skeleton for M1–M4.

Implementation acceptance remains milestone-gated thereafter.
