# Sprint 110 — Initial investigation

**Status:** **Accepted** under [S110-D01](decisions.md#s110-d01--open-sprint-110--disciplinary-graphical-representations).  
**Date:** 2026-12-10  
**Authority:** This file is the repository record of the investigation. The Cursor canvas `s110-disciplinary-graphical-representations` was a working artefact only.

---

## 1. Scope

Investigate existing PRISM graphical architecture and propose a coherent extension for static and interactive disciplinary representations, using economics Learning Journey needs (*Becoming a Political Economist*) as a primary driver while remaining cross-disciplinary.

## 2. Existing reusable infrastructure

| Capability | Location | Note |
| ---------- | -------- | ---- |
| Scatter / connected series SVG | `lib/learner-renderer-vnext/expository-structured-materials.js` | Shared across Practice, Expository, Situated Task, Assessment Pack; includes `connect_points`, `reference_lines`, multi-figure via `scatterplots[]` / Assessment `panels[]` |
| Capture validation | `page-gam-enrich.js`, `expository-contracts.js`, `situated-task-evidence.js`, `assessment-pack-canonical.js` | Fail-closed numeric fidelity |
| Commission / author prompts | DLA / GAM contracts, practice & expository sibling prompts, operational suitability | Document structured scatter + `connect_points` |
| Legacy horizontal bar SVG | `assessment-pack-publish.js` `realiseDataFigure` | Categorical bars; not shared |
| SVG allowlisting | `svg-stimulus-security.js`, `prism-visual-assets.js` | Visual Jobs still rasterise to PNG |
| Sprint 38 visual affordances | Image pipeline / Visual Jobs | Conceptual / illustrative figures |
| Learner draft persistence | `learner-draft-persistence.js`, export runtime | No figure-parameter workspace kind |
| Math display / entry | MathJax, MathLive | Presentational / entry only — not a plot engine |

## 3. Capability gaps (at investigation)

- True multi-series lines (today `series[]` flattens).  
- Grouped / stacked bars; histograms.  
- Analytical diagrams (curves, regions, arrows, intersections).  
- Interactive parametric models and safe expression evaluation.  
- Assessment Pack does not hydrate `connect_points`.  
- Native number lines remain [D-016](../../../development/governance/ARCHITECTURAL-DEBT.md#d-016--native-deterministic-number-line-and-quantitative-scale-rendering).  
- Character / text plots still render as `<pre>` and must not be heuristically upgraded.

## 4. Recommended architecture (accepted direction)

Three layers on shared SVG chrome:

1. **Empirical charts** — authored observations / categories.  
2. **Analytical diagrams** — theoretical geometry and relationships.  
3. **Interactive models** — parameters + restricted expressions binding into layers 1–2.

Separate empirical observations from theoretical relationships. Keep Sprint 38 for illustrations. Prefer a kinded catalogue over scatterplot property accumulation.

## 5. Expression evaluation (accepted direction)

Restricted AST interpreter plus PRISM-owned model functions. Forbid AI-authored JavaScript. Bound complexity; reject cycles; handle undefined / discontinuous / invalid combinations explicitly.

## 6. Corrections after investigation review

- Establish a **single authoritative evaluated model** for coordinates, derived quantities, readouts, and accessible numerical equivalents (no duplicate authored numbers for the same derived quantity).  
- Correct illustrative supply–demand arithmetic: prefer pedagogically clean parameters (for example demand `40 − 0.4q`, supply `10 + 0.2q` → equilibrium quantity `50`, price `20`). Earlier investigation sketch numbers were inconsistent.  
- Histogram policy: when observations and bin boundaries are supplied, compute frequencies deterministically; authored aggregate frequencies remain legitimate source data.  
- Accessibility: native semantic controls; do not default to ARIA `application` mode.  
- Assessment `connect_points` hydration is an explicit integrity gap for M1.

## 7. Backlog anchors

- [PB-FA-018](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-018--shared-data-and-mathematical-visualisation) — shared deterministic and learner-responsive visualisation.  
- [PB-FA-035](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-035--shared-structured-representations-and-native-svg-rendering) — structured representations and native SVG.  
- Related but outside first delivery unless pulled in: [D-016](../../../development/governance/ARCHITECTURAL-DEBT.md#d-016--native-deterministic-number-line-and-quantitative-scale-rendering), [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence), [PB-FA-058](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-058--learning-journey-graphics-capability), [PB-FA-020](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-020--precision-graphics-and-structured-visual-specifications), [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration).
