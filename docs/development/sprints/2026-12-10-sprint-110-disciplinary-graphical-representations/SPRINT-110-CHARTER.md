# Sprint 110 — Charter

**Sprint:** 110 — Disciplinary Graphical Representations  
**Status:** **OPEN — M0 accepted; M1 at acceptance gate** ([S110-D02](decisions.md#s110-d02--approve-the-sprint-110-design-and-authorise-m1) · [S110-D03](decisions.md#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy)).  
**Opened:** 2026-12-10  
**Baseline:** `c90cc56`  
**Primary backlog:** [PB-FA-018](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-018--shared-data-and-mathematical-visualisation) · [PB-FA-035](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-035--shared-structured-representations-and-native-svg-rendering)  
**Plan:** [SPRINT-110-PLAN.md](SPRINT-110-PLAN.md)

---

## 1. Problem

PRISM’s only mature deterministic chart path is the shared scatter / connected-series SVG renderer. Economics and other disciplines need multi-series lines, bars, histograms, analytical diagrams (curves, regions, intersections), and interactive parametric models. Extending the scatterplot object into a general graphics language would accumulate unrelated optional properties and weaken contracts. Interactive parametric plots and safe expression evaluation do not yet exist.

## 2. Objective

Establish a shared, kinded graphical catalogue with deterministic native SVG rendering across resource families, covering:

1. **Empirical charts** — scatter, multi-series line, grouped and stacked bar, histogram, panels.  
2. **Analytical diagrams** — linear, nonlinear, and piecewise relationships; points; intersections; reference lines; arrows; labels; shaded regions; derived numerical equivalents.  
3. **Interactive models** — declarative parameters, restricted mathematics, accessible controls, dynamic bindings, readouts, reset, optional persistence.

AI authors disciplinary relationships and particulars. PRISM evaluates and renders them deterministically. No arbitrary AI-generated executable code.

Preserve existing scatterplot capabilities, including `connect_points`. Use *Becoming a Political Economist* as the primary educational acceptance context while keeping mathematics, statistics, engineering, and the sciences in scope.

## 3. Hard invariants

- Kinded catalogue (empirical / analytical / interactive). Do not turn the scatterplot contract into a general-purpose graphics language.
- Shared deterministic SVG infrastructure wherever practical; reuse the existing scatter renderer as the empirical baseline.
- One authoritative evaluated model for graphical coordinates, derived quantities, numerical readouts, and accessible numerical equivalents. No independently authored duplicate numerical results for the same derived quantity.
- Restricted mathematical AST interpreter and PRISM-owned model functions only.
- Bound expression complexity; reject cyclic dependencies; handle undefined values, discontinuities, and invalid parameter combinations explicitly.
- Native semantic controls and accessible figure/readout structures. Do not default to ARIA `application` mode.
- **Graphical accessibility is foundational** ([GRAPHICAL-ACCESSIBILITY.md](GRAPHICAL-ACCESSIBILITY.md) · [S110-D03](decisions.md#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy)): CVD-aware encodings with redundant non-colour discrimination; deterministic semantic equivalents; WCAG 2.2 AA contrast targets; fail-closed encoding limits; instructional disclosure preserved. Accessibility is intrinsic to the shared graphical architecture, not AI-authoring-dependent and not a parallel subsystem.
- Interactive state persistence is opt-in and governed by educational purpose.
- Analytical graphics stay native and deterministic. Sprint 38 Visual Jobs remain for illustrative imagery.
- Unify capabilities across families without weakening evidence integrity or fail-closed validation.
- Preserve instructional disclosure, learner independence, accessible equivalents, and standalone / unified Learning Journey publication.
- Align DLA, GAM, XM, validation, and operational suitability with the supported graphical vocabulary.
- Task-oriented manipulation may use existing learner response surfaces. Automated judgement of graphical state is out of sprint scope.
- Address the Assessment Pack `connect_points` hydration gap as part of empirical-chart integrity.

## 4. Acceptance criteria

The sprint is accepted only when [VALIDATION.md](VALIDATION.md) shows that:

- Shared empirical chart kinds render deterministically with accessible equivalents.
- Analytical diagrams draw linear, nonlinear, and piecewise relationships with derived numerical equivalents from the single evaluated model.
- Interactive models support exploratory and task-oriented modes with keyboard-operable controls and optional persistence.
- Commissioning and generation stages can reliably realise the supported vocabulary (end-to-end generation, not only handcrafted fixtures).
- Standalone and unified Learning Journey publication both work.
- Existing scatter / `connect_points` / reference-line behaviour is preserved.
- Cross-family regression protecting evidence integrity still passes.

## 5. Non-goals

- General CAS or arbitrary chart-library embeds.  
- AI-authored JavaScript / `new Function` / unrestricted `eval`.  
- Merging [PB-FA-020](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-020--precision-graphics-and-structured-visual-specifications) into this sprint.  
- Closing [D-016](../../../development/governance/ARCHITECTURAL-DEBT.md#d-016--native-deterministic-number-line-and-quantitative-scale-rendering) (native number lines) unless explicitly pulled in by a later decision.  
- Journey-wide visual identity / recurring characters ([PB-FA-058](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-058--learning-journey-graphics-capability)).  
- Computational verification of authored statistics such as Pearson r ([PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence)).  
- Editorial opening-image orchestration ([PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration)).  
- Automated marking of interactive graphical state.  
- Redesigning Expository, Practice, Situated Task, Assessment Pack, or Interactive pedagogy beyond the graphical contracts required here.
