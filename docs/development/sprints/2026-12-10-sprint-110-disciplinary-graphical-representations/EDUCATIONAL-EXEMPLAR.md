# Sprint 110 — Educational exemplar

**Status:** Acceptance context for Sprint 110 (quality reference, not a fixed template for every resource).  
**Primary production context:** *Becoming a Political Economist* Learning Journey (flagship production; see [HANDOVER-2026-12-09.md](../../../sprints/HANDOVER-2026-12-09.md)).  
**Cross-disciplinary check:** Mathematics, statistics, engineering, and sciences must remain expressible in the same catalogue.

---

## 1. Role

This exemplar defines the **kinds of educational work** Sprint 110 graphics must support. It does not freeze journey structure, week order, or every diagram that production will eventually need. Concurrent production may add specimens; material new kinds still require a catalogue decision.

---

## 2. Political economy / economics specimens

| Educational need | Catalogue layer | Example |
| ---------------- | --------------- | ------- |
| Empirical time path or cross-section | A — `chart.line` / `chart.scatter` | Price or quantity series; household scatter with optional `connect_points` |
| Categorical comparison | A — `chart.bar` grouped or stacked | Composition of expenditure; policy-group comparison |
| Distribution of a continuous variable | A — `chart.histogram` | Income or productivity distribution from observations + bins |
| Supply and demand, equilibrium | B — `diagram.axes` | Demand `40 − 0.4Q`, supply `10 + 0.2Q` → \(Q^*=50\), \(P^*=20\) from the single evaluated model |
| Comparative statics | B panels or C interactive | Shift supply/demand; dual panel before/after |
| Tax / subsidy incidence | C — `model.interactive` | Slider on unit tax; readouts for consumer price and quantity |
| Budget constraint / PPF | B | Intercepts and feasible set; optional interactive endowment |

All derived prices and quantities shown to the learner must match the evaluation snapshot (no conflicting hand-authored “equilibrium = 20” beside a different geometric intersection).

---

## 3. Cross-disciplinary smoke specimens

| Domain | Specimen |
| ------ | -------- |
| Statistics | Multi-series residual plot; histogram of sample values |
| Mathematics | Family of curves \(y = a\sin(bx)\) with parameter `a` (interactive) |
| Engineering / science | Simple response curve with domain restriction and undefined region handling |

---

## 4. Modes

1. **Static inspection** — read the figure and its accessible table.  
2. **Exploratory manipulation** — change parameters; observe consequences; no automated scoring of the figure state.  
3. **Task-oriented investigation** — manipulate within an authored activity; learner response may sit on an existing template/selection/table surface. Graphical state is not auto-marked in this sprint.

---

## 5. Acceptance use

- **M1–M3** may use fixtures that encode the specimens above.  
- **M4** requires authentic **generated** resources in the political-economy context (and at least one cross-family publication check), reviewed against educational suitability — not merely rendering of handcrafted JSON.
