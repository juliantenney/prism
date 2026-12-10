# Local temporary workspace

Use this directory for short-lived development diagnostics and scratch artefacts:

- unzipped publication packages under inspection
- one-off diagnostic scripts and inventories
- browser/export smoke outputs that are not sprint evidence
- other non-fixture scratch files

## Rules

1. Put new temporary work under `.tmp/<short-purpose>/` (for example `.tmp/c2-zip-inspect/`).
2. Do **not** create root-level `tmp-*`, `temp/`, or ad-hoc dump directories.
3. Delete the scratch contents when the investigation or verification pass is finished.
4. Do **not** commit generated contents of this directory. Only this README is tracked.
5. Durable evidence belongs in the active sprint folder under `docs/development/sprints/`, or in intentional test fixtures — not here.

Git ignores everything under `.tmp/` except this README.
