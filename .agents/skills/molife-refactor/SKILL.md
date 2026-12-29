---
name: molife-refactor
description: Reduce AI context and safely modularize Molife's large TypeScript modules, data tables, shared utilities or complex components without changing behavior. Use for source organization and duplicate audits.
---

# Incremental refactor

Read `docs/ai/PROJECT_MAP.md` and `docs/ai/MODULARIZATION.md`. Consult `docs/ai/REPOSITORY_AUDIT.md` only for duplicates or generated sources.

1. Identify a coherent boundary with bounded symbol searches. Capture baseline tests and note pre-existing failures. Keep the refactor focused on one responsibility or tightly related groups.
2. Extract existing code without changing business rules. Maintain old public import paths/exports (re-export if needed), catalog IDs/order, cache lifetimes, fetch behavior and data values. Prevent circular dependencies and avoid new dependencies.
3. Use type checking and focused regression tests; run the full suite for shared logic. Compare moved declarations/data to originals. Keep UI/persistence behavior unchanged unless separately requested.
4. Update the small guide with new paths. Do not recreate a nested `src/src` tree or manually edit generated code. Do not delete remaining duplicates until tracking and references are verified.
5. Return only changed files and exact verification results; distinguish known pre-existing failures and untested behavior.

For large homogeneous data tables, split by meaningful data type or category rather than an arbitrary line limit.
