# Safe verification / AI usage

Use this guide for testing, safe database verification, guide maintenance and AI benchmark tasks. Do not read the rest of the project indiscriminately.

## Quick checks

| Command | Purpose |
| --- | --- |
| `npm run docs:check` | Validate first-party guides' code paths/local links and both copies of every Molife skill; generated/forbidden paths are explicitly excluded. |
| `npm run docs:sync` | Copy canonical `.agents/skills/molife-*` into `.claude/skills`, then run the same documentation check. |
| `npm run test:tooling` | Tests documentation checks, skill sync, invalid references, usage counters and comparison rules. |
| `npm test -- <feature-test-path>` | Focused Vitest regression tests. |
| `npm run typecheck` | TypeScript, no database writes. |
| `npm run build:check` | Production build without migration deploy (use dummy/test DB config). |
| `npm run test:e2e` | Real local HTTP API scenarios with test-only DB, migrations and Next server. |
| `npm run test:e2e -- --postgres` | Same scenarios with the dedicated Docker PostgreSQL instead of embedded PostgreSQL. |

Do not use `npm run dev` or `npm run build` for safe validation against an unknown connection: both deploy migrations. Before a change, record any pre-existing test failure; never skip or loosen an assertion just to report green CI. Validate the actual feature as well as its tooling.

## Guide maintenance

When a change moves a path or alters a documented invariant, update only the relevant guide (`docs/ai/*.md`, `AGENTS.md`, `README.md` or `docs/APP.md`). Then run `npm run docs:sync`. That command refreshes the Claude skill copies from `.agents/skills` and checks that guide paths and links still exist. It does not rewrite feature guides from source; those stay hand-maintained and short.

## Independent database, no production credentials

**Recommended local:** after `npm ci`, run `npm run test:e2e` (Node 22+). The runner in `scripts/e2e/run.mjs` creates fresh in-memory PostgreSQL (PGlite; exact versions already present in the Prisma dependency lock), bound to an ephemeral loopback port. It creates a disposable project staging directory under ignored `.test-work`, copies source/config/migrations only, skips generated Prisma files, shares installed dependencies, and does not copy .env, Git history, current .next, or financial data. It creates fresh fake admin/user fixtures, runs migrations only against its own socket, starts Next in development mode, then stops it and removes its staged tree/embedded DB. Both direct and pooled DB URLs and session secrets are replaced inside the child processes. No cloud DB credentials are accepted. Production builds remain checked separately using build:check.

**Optional native database (Docker Desktop / Docker Compose):**

```bash
docker compose -f compose.test.yml up -d --wait
npm run test:e2e -- --postgres
docker compose -f compose.test.yml down
```

Compose starts project `molife-test`, a PostgreSQL 16 service bound only to 127.0.0.1:55432, with test-only credentials and a tmpfs data directory. The runner refuses native migrations unless the fixed test database name/user and initialization marker from `scripts/e2e/init-test-db.sql` match. Runs use unique fake accounts/categories; the container is disposable and its data is cleared when stopped. Do not expose the service or reuse the example credentials for real data. No production backups are imported. If port 55432 is occupied, stop the unrelated test service or use the embedded mode; do not substitute production addresses.

PGlite exercises PostgreSQL SQL through the Prisma adapter, but is not identical to native PostgreSQL under concurrency/load. Native E2E CI uses Compose separately from the usual verify job in `.github/workflows/ci.yml`. Preview/staging on Vercel still requires its own separate DATABASE_URL and DATABASE_URL_POOLED; this local tool does not provision or alter any Vercel database.

## E2E scope

The runner exercises actual HTTP routes and cookie sessions, not mocks:

- Registration/login, duplicate registration, admin role enforcement.
- Bank account, expense, Jalali report and cross-user modification isolation.
- Offline idempotent replay, conflicting operation ID, edit/delete balance reversal and receipt persistence.
- Admin-created category propagated to public choices; archive preserves historical metadata.
- Password reset, previous session revocation, last activity, audit and logout.

See `scripts/e2e/scenarios.mjs`. Do not add actual bank/provider/push requests or user data. Each request verifies a private per-run marker so it cannot silently hit a different local application.

Optional browser smoke checks (real mobile login, normal-user admin rejection, desktop admin login and user-list navigation):
```bash
npm install --no-save --package-lock=false --ignore-scripts playwright@1.62.1
npx playwright install chromium
npm run test:e2e -- --browser
```
The optional package is not needed for the standard API suite; you can also set MOLIFE_TEST_CHROMIUM to your installed Chromium executable. The browser smoke only covers those flows, not all visual/mobile/offline behavior. It blocks unrelated browser provider calls. See `scripts/e2e/browser.mjs`.

## Actual AI token benchmark

Use `npm run ai:usage -- --help` for commands. The tool stores only numeric usage counters + short run/task/model/outcome identifiers in ignored `.ai-metrics`. No prompts, API keys, messages, automatic session discovery, or uploads. Use provider-reported counters; do not infer true tokens from file sizes.

Example (illustrative numbers, not measured Molife usage):
```bash
npm run ai:usage -- record --run baseline --task report-filter --model model-id --input 10000 --cached 2000 --output 1000 --outcome passed
npm run ai:usage -- record --run optimized --task report-filter --model model-id --input 7500 --cached 1500 --output 900 --outcome passed
npm run ai:usage -- compare --baseline baseline --candidate optimized
```

- OpenAI-style input includes cached tokens; output includes any reasoning count already included by the provider. Don't add reasoning again. For Anthropic-style usage, total input = fresh input + cache read + cache creation. Pass total input via --input, read via --cached, creation via --cache-write, and reported output via --output.
- Alternatively pass --codex-log with an explicitly exported JSONL for a single complete task session, instead of manual counters; the last cumulative token_count event is used. Do not sum cumulative events or mix multiple sessions. The export file itself is not retained by the tool.
- Compare the same task, model/settings, scope and successfully verified results; use fresh sessions and equivalent fixture conditions. Compare multiple repeated runs if possible. Positive reduction means fewer tokens; negative means more. No claim of savings without actual comparable runs. A failed/partial run is recorded but cannot be compared as equally successful.
- Keep benchmarks local and use synthetic fixture data; never save logs in Git. See `scripts/ai/usage.mjs`.
