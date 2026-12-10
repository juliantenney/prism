# Sprint 110 — Architectural debt ledger

**Status:** Open with sprint. Distinguishes in-sprint follow-ups from items deliberately left outside.  
**Programme debt register:** [docs/development/governance/ARCHITECTURAL-DEBT.md](../../governance/ARCHITECTURAL-DEBT.md)

---

## 1. In-sprint / adjacent

| Item | Notes |
| ---- | ----- |
| Assessment Pack schema fragmentation | Scatter schemas differ by family; M1 hydrates `connect_points` and may stop at adapters (**S110-OD-06**) |
| Catalogue token finalisation | Exact `kind` strings and envelope (**S110-OD-01**) |
| Expression surface v1 | Final allowlist and numeric limits (**S110-OD-02**) |
| Model-function catalogue v1 | Economics helpers beyond `intersection` (**S110-OD-03**) |
| Interactive persistence keying | Page vs activity vs journey continuity (**S110-OD-04**) |
| Panel shared-scale policy | Mandatory vs optional shared axes (**S110-OD-05**) |
| Character / text plots | Still `<pre>`; upgrade only by re-authoring structured specs |

---

## 2. Explicitly outside Sprint 110 (unless a later decision pulls them in)

| Item | Reference |
| ---- | --------- |
| Native number lines / quantitative scales | [D-016](../../governance/ARCHITECTURAL-DEBT.md#d-016--native-deterministic-number-line-and-quantitative-scale-rendering) |
| Computational verification of derived statistics (e.g. Pearson r) | [PB-FA-052](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-052--computational-verification-of-derived-quantitative-evidence) |
| Journey-wide visual identity / recurring assets | [PB-FA-058](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-058--learning-journey-graphics-capability) |
| Precision scientific specification programme | [PB-FA-020](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-020--precision-graphics-and-structured-visual-specifications) |
| Editorial opening-image orchestration | [PB-FA-047](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-047--learning-journey-editorial-image-orchestration) |
| Safe native SVG retention on Visual Jobs (vs PNG rasterisation) | Called out under [PB-FA-035](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-035--shared-structured-representations-and-native-svg-rendering); not required to close Sprint 110 |
| Automated marking of interactive graphical state | Charter non-goal |
| Intra-section material placement | [PB-FA-021](../../../backlog/PRODUCT-BACKLOG.md#pb-fa-021--expository-editorial-integration-and-publication-quality) |

---

## 3. Production feedback log

Concurrent *Becoming a Political Economist* production may add rows here. Material scope changes require a sprint decision or gate amendment — not silent expansion of M1–M3.
