# Sprint 110 — Plan

**Status:** **M0 accepted (`S110-D02`). M1 authorised.** M2–M4 blocked.  
**Depends on:** [S110-D01](decisions.md#s110-d01--open-sprint-110--disciplinary-graphical-representations) · [S110-D02](decisions.md#s110-d02--approve-the-sprint-110-design-and-authorise-m1)  
**Design:** [HIGH-LEVEL-DESIGN.md](HIGH-LEVEL-DESIGN.md)

---

## 1. Intent

Deliver a shared kinded graphical capability — empirical charts, analytical diagrams, and interactive models — with deterministic SVG rendering, restricted mathematics, accessible equivalents, and pipeline vocabulary aligned end-to-end. Preserve today’s scatter / `connect_points` baseline. Prove the architecture on authentic generation for *Becoming a Political Economist* contexts, not only handcrafted fixtures.

---

## 2. Milestones

Each milestone stops for review. Later milestones are blocked until the preceding gate is accepted.

| Milestone | Work | Gate |
| --------- | ---- | ---- |
| **M0** | Architecture, catalogue, contracts, evaluation policy, accessibility, implementation map, acceptance criteria | **Accepted** ([S110-D02](decisions.md#s110-d02--approve-the-sprint-110-design-and-authorise-m1)) |
| **M1** | Empirical charts on shared infrastructure: scatter compatibility, multi-series line, grouped/stacked bar, histogram (frequency / frequency density), panels; Assessment `connect_points` hydration; DLA/GAM/XM empirical vocabulary; deterministic empirical tables | Focused chart regressions + prompt/contract tests; existing scatter suites still pass |
| **M2** | Analytical diagrams: linear/nonlinear/piecewise curves, points, intersections, reference lines, arrows, labels, regions; AST interpreter; single-model derived equivalents | Diagram fixtures (incl. clean supply–demand); expression safety tests |
| **M3** | Interactive models: parameters, dependencies, native controls, bindings, readouts, reset, opt-in persistence; exploratory + task modes | Keyboard/a11y checks; persistence off-by-default; disclosure preserved |
| **M4** | Educational acceptance and integration: authentic generated resources, manual educational QA, standalone + unified publication, cross-family regression, closure | Product-owner educational acceptance + closure decision |

---

## 3. What each milestone must not do

- **M0** does not edit `lib/` or `app.js` for Sprint 110 delivery (documentation only).  
- **M1** does not ship the expression interpreter or interactive runtime; does not weaken Assessment evidence integrity.  
- **M2** does not add free JS evaluation; does not invent statistics verification ([PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence)).  
- **M3** does not automate judgement of graphical state; does not default persistence on; does not default `role="application"`.  
- **M4** does not expand the catalogue beyond kinds accepted through M3 without a decision.

---

## 4. Representative cases

Specified further in [VALIDATION.md](VALIDATION.md) and [EDUCATIONAL-EXEMPLAR.md](EDUCATIONAL-EXEMPLAR.md).

- Empirical: multi-series time path; grouped vs stacked categorical comparison; histogram from observations + bins.  
- Analytical: supply–demand with consistent \(Q^*=50\), \(P^*=20\); comparative statics panel pair; nonlinear curve with domain gap.  
- Interactive: tax parameter exploration; task-oriented investigation beside an existing response surface.  
- Regression: legacy scatter + `connect_points` + reference lines unchanged in behaviour.

---

## 5. Test policy

- Preserve existing scatter / reference-line / Practice publication suites; extend rather than replace.  
- New kinds get focused unit and publication tests.  
- Expression tests cover allowlist rejection, cycles, undefined, and complexity bounds.  
- M4 requires at least one end-to-end generated resource path, not fixtures alone.  
- Avoid full-suite noise until milestone gates call for broader packs.

---

## 6. Rollback

- Empirical kinds remain additive; legacy scatter path stays valid.  
- Interactive runtime is feature-detectable; pages without models keep static rendering.  
- Catalogue versioning (exact field name TBD under **S110-OD-01**) allows freezing unsupported kinds at validation.

---

## 7. Concurrent production

Educational production continues. New requirements are logged in [STATUS.md](STATUS.md) and [ARCHITECTURAL-DEBT.md](ARCHITECTURAL-DEBT.md). They do not silently expand M1–M3 scope; material changes require a decision or explicit plan amendment at a gate.
