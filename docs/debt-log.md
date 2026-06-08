# Debt Log — stash

> Dropped at bootstrap as `docs/debt-log.md`. Every shortcut gets a row **in the same PR that takes it** (`08-maintenance/tech-debt-policy.md`). Triggered debt blocks the work that triggers it. Sweep quarterly: close paid rows, escalate grown ones, re-confirm "accepted permanently" rows.
>
> Backtick layer paths in this file (e.g. `08-maintenance/tech-debt-policy.md`) are relative to the standards library root, not to this `docs/` folder. The library's absolute location is the path stamped into this project's `CLAUDE.md` (its standards-path); open the doc there.

| ID | Date | What was shortcut | Why | Cost when it bites | Paydown trigger | Status |
|---|---|---|---|---|---|---|
| D1 | 2026-06-08 | Auth represented as a port (`lib/session.ts` returns null); Better Auth not wired | One-concern-per-PR — "save a link" is the slice; wiring auth + its DB tables is a distinct unit | The save/list/mark-read flow is inert at runtime until auth lands; the page only renders the signed-out state | Before the first deploy, or the moment any feature needs a real signed-in user — next unit `wire-better-auth` | **paid** (wire-better-auth unit: real Better Auth, route handler, session via `auth.api.getSession`) |
| D2 | 2026-06-08 | No live Postgres; `lib/db.ts`/`auth.ts`/`session.ts` unit-coverage excluded, integration/e2e deferred | No DB provisioned in this environment; the testing split routes these to Playwright/integration anyway | Real query/auth bugs uncaught until integration tests exist; coverage denominator is narrower than full app | When a Postgres + `restore:verify` are wired (backup-dr.md), add integration tests for `db.ts`/`auth.ts` and an e2e for the sign-in→save flow | open |
| D3 | 2026-06-08 | `db/auth-schema.ts` is a hand-written copy of Better Auth's expected tables, not generated | Couldn't run `pnpm dlx @better-auth/cli generate` here — it needs to import `lib/auth.ts` (which calls `serverEnv()`) against a real DB/env | Schema drift from Better Auth's actual expectations → auth runtime errors only caught in integration | Before first deploy: run `@better-auth/cli generate` against a live DB and reconcile `db/auth-schema.ts` + a forward migration | open |

## Library flow-back (lessons for ai-dev-standards, via lifecycle §6)

These are not project debt — they are findings to patch the *library* through `00-governance/standards-lifecycle.md` (never edited from inside this project):

1. **Version coherence — zod 4 / Drizzle 0.45:** Better Auth's current line (1.6.x) requires `zod@^4` and `drizzle-orm@^0.45.2`, but `stacks/nextjs-default/project-config/env.schema.example` is written with zod-3 string APIs (`z.string().url()`). A project on the current stack must adapt the env schema to `z.url()`. → Library fix: update `env.schema.example` + ADR-S09/S11 to zod 4 idioms, and the CLAUDE.partial dep list, with a calibration register note.
2. **Coverage `include` vs the testing split:** `project-config/vitest.config.example.ts` includes `app/**` and `db/**` in the unit-coverage denominator, but `04-build/testing-strategy.md` routes Server Components, the live DB client, and the auth seam to Playwright/integration — so the 70% unit gate is unreachable-by-design for a correctly-split project. → Library fix: scope the example's `coverage.include` to unit-testable logic (e.g. `lib/**`) and exclude infra/seam modules, with the rationale inline. _(FB-01/FB-02 — both fixed in library v2026.06.9.)_

**New, from the `wire-better-auth` unit (2026-06-08) — candidates for FB-03/04/05:**

3. **Better Auth needs `serverExternalPackages`:** `next build` fails (kysely/sqlite adapter deps get webpack-bundled) until `next.config.ts` sets `serverExternalPackages: ['better-auth', 'pg']`. The preset ships no `next.config.ts` and the setup section doesn't mention this. → Library fix: have the preset ship/scaffold a `next.config.ts` with `serverExternalPackages` for the Better-Auth + pg stack, or document the step in CLAUDE.partial setup.
4. **Better Auth schema generation + snake_case tension:** the preset's `db/schema.ts` starter shows only the domain table; Better Auth needs four more tables (user/session/account/verification) whose authoritative source is `@better-auth/cli generate`. Its default generated schema uses camelCase columns, which collides with data-modeling.md rule 1 (snake_case). → Library fix: CLAUDE.partial setup should include the `@better-auth/cli generate` step and note the column-naming reconciliation.
5. **`serverEnv()` at module scope throws at build:** a route handler/server module that calls `serverEnv()` (or constructs a DB/auth client) at module top-level fails `next build` (env absent at build). `env.schema.ts` is import-safe (lazy), but consumers must defer the call into the handler/request path. The instrumentation guard covers boot but not this. → Library fix: add a one-line caution to the env-schema header / CLAUDE.partial ("call serverEnv() inside handlers, never at module scope").

Status values: `open` → `triggered` (trigger condition met — now blocking) → `paid` (close with the paying PR link), or `accepted permanently` (+ reason).

Reminder of what does NOT belong here: bugs (fix or ticket them) and missing tests for shipped behavior (definition-of-done violation) — the log tracks *chosen* tradeoffs only.

## Enforcement
- Mechanism: none-possible
- Config: n/a
- Fallback if unenforceable: Every shortcut taken in this diff is recorded in the debt log with a paydown trigger; none are silent.

## Bootstrap
- What new-project.sh injects for this standard: this template as `docs/debt-log.md` — rows accrue from the first shortcut.
