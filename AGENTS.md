<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Molife development

- Work from the current checkout. Check the existing diff before editing; preserve user changes. Pull only when requested and safe. Never reset or overwrite unrelated work.
- Start at [PROJECT_MAP](docs/ai/PROJECT_MAP.md); open only the applicable linked guide and the relevant functions/files. Do not read every guide or the entire repository. Use at most the relevant project skill(s) under `.agents/skills/molife-*/SKILL.md` (see the map); follow its workflow and load its guide on demand.
- Canonical sources: `src/app`, `src/component`, `src/model`, `src/server`, `src/utils`. Search with `rg -n` (or `git grep -n` / PowerShell `Select-String` when `rg` is unavailable) and bounded output; exclude `src/generated/**`, `.next/**`, `node_modules/**`, and large artifacts unless specifically investigating them. Do not recreate or edit a nested `src/src` tree.
- Reuse existing components, query helpers, date/amount formatting, server parsers and domain utilities. Avoid parallel implementations, broad refactors, new dependencies and schema changes for small fixes.
- For UI, see [UI_GUIDE](docs/ai/UI_GUIDE.md). Preserve the mobile app layout, RTL/LTR, dark/light, privacy masking and design tokens. The separate desktop admin uses [ADMIN](docs/ai/ADMIN.md) and the molife-admin skill. Keep provider requests server-side; never expose secrets.
- Verify with targeted `npm test -- <test-path>`; run `npx tsc --noEmit` for TypeScript changes and `npm run build:check` when checking Next.js prerender/routes safely without migrations. Run broader checks when shared logic is affected. Read failure excerpts, not entire logs. Do not skip needed verification to save tokens.
- Admin changes must preserve server-side role/session checks, same-origin mutations, audit records and catalog IDs. Never cache admin data offline or apply migrations to a live DB for verification.
- For infrastructure or test work see [TESTING](docs/ai/TESTING.md). Use `npm run docs:sync` and `npm run test:tooling` for guide/tooling changes; `npm run test:e2e` creates its own disposable database, never inherit DATABASE_URL for integration tests. Record actual AI usage only when counters are available.
- For market/data changes, verify source schema, units, timestamps and fallback behavior; do not make up missing data. For financial writes, preserve authorization, user scoping and atomic/idempotent balance updates.
- Return only requested changes, exact file paths/diff or changed-file ZIP, and a concise test/limitation summary. Do not send the whole repository. Update the small guide when a relevant path or invariant changes, then run `npm run docs:sync`.
