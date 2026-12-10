# Sprint 110 — Implementation map

**Status:** **M3 accepted. M4 open** ([S110-D06](decisions.md#s110-d06--accept-m3-and-authorise-m4)).  
**Charter:** [SPRINT-110-CHARTER.md](SPRINT-110-CHARTER.md)  
**Plan:** [SPRINT-110-PLAN.md](SPRINT-110-PLAN.md)  
**Design:** [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md)

---

## Gated milestones

| Milestone | Intent | Primary surfaces | Depends on | State |
| --------- | ------ | ---------------- | ---------- | ----- |
| **M0** | Architecture and contracts | Sprint docs only | [S110-D01](decisions.md#s110-d01--open-sprint-110--disciplinary-graphical-representations) | **Accepted** |
| **M1** | Empirical charts | Shared empirical figure module + `expository-structured-materials.js` / parse-render hooks; Assessment hydration; DLA/GAM/XM/suitability prompts; validation | [S110-D02](decisions.md#s110-d02--approve-the-sprint-110-design-and-authorise-m1) | **Accepted** (`S110-D04`) |
| **M2** | Analytical diagrams + AST | `expression-ast.js`, `model-functions.js`, `structured-analytical-diagrams.js` on shared catalogue/a11y path; contracts/prompts | M1 / [S110-D04](decisions.md#s110-d04--accept-m1-and-authorise-m2) | **Accepted** (`S110-D05`) |
| **M3** | Interactive models | `structured-interactive-models.js`, `interactive-model-runtime.js`; export/browser mount; prompts/validation | M2 / [S110-D05](decisions.md#s110-d05--accept-m2-and-authorise-m3) | **Accepted** (`S110-D06`) |
| **M4** | Educational acceptance & closure | Authentic Expository/Practice/Situated/Assessment production; empirical/analytical/interactive; disclosure; standalone+unified LJ; **mandatory manual a11y**; preserve cross-family | M3 / [S110-D06](decisions.md#s110-d06--accept-m3-and-authorise-m4) | **Open** |

---

## Dependency notes

1. **Reuse first.** M1 extends the existing scatter SVG path (axes, ticks, a11y, tables). Do not introduce a second charting subsystem.  
2. **Assessment integrity.** M1 includes `connect_points` hydration in `assessment-evidence-hydration.js`. Wider Assessment schema unification may stop at an adapter (**S110-OD-06**).  
3. **Interpreter before interactivity.** M3 consumes the M2 evaluator; do not reimplement maths in the UI layer.  
4. **Bundles.** Browser and export runtimes rebuild when renderer/runtime modules change (`scripts/build-learner-renderer-vnext-browser.js`).  
5. **Visual Jobs.** Remain for illustrations; not a fulfilment path for catalogue kinds.  
6. **Out of map unless pulled in:** native number lines ([D-016](../../../development/governance/ARCHITECTURAL-DEBT.md#d-016--native-deterministic-number-line-and-quantitative-scale-rendering)), Pearson verification ([PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence)), journey graphics continuity ([PB-FA-058](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-058--learning-journey-graphics-capability)).

---

## Suggested module seams (non-normative until M1)

| Concern | Likely home |
| ------- | ----------- |
| Shared axes / panel chrome | Extend `expository-structured-materials.js` or extract a thin `structured-figures` helper used by it |
| Expression AST | New focused `lib/` module with no `eval` |
| Model function catalogue | Data + pure functions beside the AST module |
| Interactive runtime | Learner-renderer browser path + export runtime |
| Persistence | New draft adapter kind, opt-in |
| Contracts / prompts | Existing DLA/GAM/XM/suitability authorities |

Exact file splits are an M1 engineering choice after design acceptance.
