# Repository audit — duplicate/large sources

Scope: workspace source snapshot inspected for AI context optimization. This is not a request to delete or refactor code. No Git metadata available in inspected copy; verify tracking on the real branch before cleanup.

## Nested duplicate tree

Static module resolution (TypeScript preProcessFile + resolveModuleName using root tsconfig) checked 376 canonical TypeScript source/test files, excluding generated client and `src/src`. Found **zero** imports resolving into the nested tree. All five nested files are nevertheless included by the root TypeScript configuration.

| Nested file (avoid) | Canonical file | Byte comparison |
| --- | --- | --- |
| `src/src/component/markets/market-detail-drawer.tsx` | `src/component/markets/market-detail-drawer.tsx` | different |
| `src/src/model/market.ts` | `src/model/market.ts` | different |
| `src/src/server/market-returns.ts` | `src/server/market-returns.ts` | different |
| `src/src/server/markets.ts` | `src/server/markets.ts` | different |
| `src/src/server/treasury-yields.ts` | `src/server/treasury-yields.ts` | identical |

Root `tsconfig.json` maps `@/*` to `./src/*`. Prefer canonical paths and explicitly exclude `src/src/**` from routine AI searches. Avoid editing nested files or copying them over current implementations. Static checks do not prove absence of all dynamic/runtime references.

Recommended safe cleanup, independently approved: in the real checkout run `git status --short`, `git ls-files src/src`; compare each differing file, identify any unique user changes worth retaining, confirm no references (including scripts and generated routes), then remove only confirmed unused duplicates in a separate commit. Run TypeScript and targeted/full tests. Do not hide potential tracked files with .gitignore or change tsconfig in this documentation-only patch.

## Other context-heavy files

- Generated `src/generated/prisma` is already ignored by Git; regenerate with Prisma when needed, do not inspect as normal source or edit by hand.
- `node_modules`, `.next`, `coverage`, build output, lockfile, large logos and full logs do not belong in context for ordinary features.
- Large handwritten areas include `src/server/markets.ts`, `src/server/tsetmc-iran.ts`, `src/utils/market-descriptions.ts`, `src/utils/iran-markets.ts`, `src/utils/i18n.ts`. Use symbol search and read bounded ranges. If a separate refactor is requested later, extract provider modules incrementally with tests; no broad refactor now.
- Existing Prisma skills under `.agents/skills` should only be consulted for matching Prisma tasks. Do not load all skill references by default.

No estimated token-savings percentage: actual usage depends on work, model, tools and context already loaded.
