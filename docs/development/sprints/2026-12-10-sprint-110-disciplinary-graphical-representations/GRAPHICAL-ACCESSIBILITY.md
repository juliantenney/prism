# Sprint 110 — Shared graphical accessibility and visual design policy

**Status:** Binding architectural invariant ([S110-D03](decisions.md#s110-d03--establish-shared-graphical-accessibility-and-visual-design-policy)).  
**Applies to:** Empirical charts (M1), analytical diagrams (M2), interactive models (M3).  
**Implementation home:** `lib/learner-renderer-vnext/graphical-accessibility.js` and the shared SVG renderers — **not** a separate accessibility subsystem.

Accessibility is a foundational property of PRISM graphics. It must not depend on AI authoring choices. Authoring may supply richer descriptions; the architecture supplies encodings, equivalents, contrast-capable presentation, and fail-closed limits.

---

## 1. Colour and visual discrimination

- Use the centrally managed, CVD-aware categorical encoding catalogue (`CATEGORICAL_ENCODINGS`).
- Never rely on colour alone. Combine colour with distinct marker shapes, line dash styles, fill patterns, and/or direct labels.
- Legends must reproduce actual encodings (not colour-only swatches).
- Adjacent stacked segments remain distinguishable via pattern + stroke + colour.
- Meet WCAG 2.2 AA contrast where applicable: **4.5:1** normal text, **3:1** large text, **3:1** meaningful graphical objects/boundaries.
- Verify discrimination in greyscale and common CVD simulations (protanopia, deuteranopia, tritanopia) at acceptance gates (manual / tooling-assisted).
- Do **not** silently recycle encodings when the catalogue is exhausted — fail closed (`GRAPH-A11Y-01`).
- Keep patterns and markers restrained so accessibility enhances publication quality.

## 2. Readability and responsive presentation

- Consistent typography; sensible automatic tick intervals; adequate margins and spacing.
- Prevent overlapping axis labels, legends, data labels, and annotations.
- Preserve readability at narrow viewports and browser zoom; do not rely solely on shrinking the entire SVG.
- Support browser `forced-colors` mode where applicable.
- Decorative chrome remains subordinate to meaningful information.
- Prefer established PRISM learner design tokens and shared rendering conventions.

## 3. Semantic and educational accessibility

- Every figure has a meaningful accessible name and description (authored preferred; deterministic structural fallback when absent).
- Semantic numerical equivalents are derived from authoritative observations or the single evaluated model.
- Preserve units, series identities, ordering, categories, and relevant relationships.
- Tables use captions and appropriate row/column headers.
- Accessible equivalents support the same intended intellectual activity as the graphic.
- Distinguish **descriptive** accessibility information from **interpretive** explanation; do not disclose answers or relationships learners must discover.
- Preserve instructional disclosure for graphical and non-graphical equivalents alike.
- Avoid unnecessary duplication and excessive screen-reader verbosity.

## 4. Binding for M2 — Analytical diagrams

- Distinguish curves, reference lines, regions, and intersections without colour alone.
- Provide legible direct labels and meaningful annotations.
- Derive accessible numerical equivalents from the same evaluated model as the geometry.
- Represent domains, intersections, boundaries, and undefined states accessibly.
- Non-visual equivalents support disciplinary reasoning, not mere coordinate lists.

## 5. Binding for M3 — Interactive models

- All meaningful operations are keyboard accessible.
- Native semantic controls with visible labels, accessible values, limits, and units.
- Precise numerical input alternatives to sliders where appropriate.
- Visible focus and logical focus order.
- Communicate derived-quantity changes without excessive announcements.
- Do not require dragging, hovering, or visual inspection as the sole completion path.
- Reset and persistence behave consistently across modalities.
- Graphics, controls, readouts, and accessible equivalents stay synchronised through the single evaluated model.
- Do not default to ARIA `application` mode.

## 6. Assurance posture

| Concern | Automated | Manual inspection | AT / assistive-technology assurance |
| ------- | --------- | ----------------- | --------------------------------------- |
| Mathematical / numerical fidelity | Focused unit/render tests | Exemplar gallery review | Outstanding beyond gate samples |
| Colour contrast & non-colour discrimination | Encoding catalogue + fail-closed limits | Greyscale / CVD simulation review | Outstanding |
| Semantic equivalents & descriptions | Table derivation + `<title>`/`<desc>` checks | Educational disclosure review | Outstanding |
| Responsive readability / zoom | Structural SVG CSS (`max-width`, auto height) | Narrow viewport + zoom check | Outstanding |
| Forced-colours | Partial CSS hooks | Forced-colours mode check | Outstanding |
| Keyboard / live announcements | N/A until M3 | M3 gate | Outstanding at M3 |

Do **not** claim WCAG conformance solely from automated tests.
