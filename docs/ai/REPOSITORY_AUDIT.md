# Repository audit — duplicate/large sources

Scope: AI context hygiene for the current checkout. Canonical application source lives under `src/app`, `src/component`, `src/model`, `src/server` and `src/utils`.

## Nested duplicate tree

The unused nested tree `src/src` was removed after tracking, content and reference checks:

- Git tracked five files under `src/src`.
- Canonical files had continued to change after the nested copies; four nested files were stale snapshots and `treasury-yields.ts` was identical to the current file.
- Nested copies contained no unique newer work worth retaining.
- No canonical import, script or route resolved into `src/src`. Nested files themselves imported canonical `@/` modules.

Do not recreate `src/src`. If a nested copy reappears, compare it with the canonical file before any edit and do not copy it over current implementations.

## Other context-heavy files

- Generated `src/generated/prisma` is already ignored by Git; regenerate with Prisma when needed, do not inspect as normal source or edit by hand.
- `node_modules`, `.next`, `coverage`, build output, lockfile, large logos and full logs do not belong in context for ordinary features.
- Large provider, catalog, description and locale modules have been split in the first refactor phase; see [MODULARIZATION](MODULARIZATION.md). Large homogeneous tables and feature views still benefit from bounded symbol search. Avoid unrelated refactors.
- Existing Prisma skills under `.agents/skills` should only be consulted for matching Prisma tasks. Do not load all skill references by default.

No estimated token-savings percentage: actual usage depends on work, model, tools and context already loaded.
