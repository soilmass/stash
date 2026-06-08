# CLAUDE.md — stash

> Assembled from `ai-dev-standards` on 2026-06-08 with stack preset `nextjs-default`. This file is an **index, not a manual**: non-negotiable rules are inline; everything else is a link. Keep it lean.

## Project identity

- **Name:** stash
- **One-liner:** A personal save-for-later list — sign in, save a link with a title, see your list, mark items read.
- **Primary users:** A single signed-in person managing their own saved links (no sharing, no multi-tenant in v1).
- **Repository layout:** Single Next.js App Router package. Key dirs: `app/` (routes + server actions), `db/` (Drizzle schema + client), `lib/` (validation, auth, data access), `tests/` (unit/e2e/visual).
- **Architecture map:** see `docs/architecture-map.md`
- **Glossary:** see `docs/glossary.md` — use these names consistently

## Non-negotiable rules (inline)

1. Follow the agent operating rules: `/home/edo/Public/claude/web/2/ai-dev-standards/00-governance/agent-operating-rules.md` — autonomy boundaries, ask-vs-proceed triggers, the never-touch list, and the governance guardrails. Read it before your first change.
2. Never commit secrets. Env vars go through the boot-validated schema (`env.schema`); `.env*` files with real values are untouchable.
3. All work lands via PR with green CI. Never weaken a gate (lint config, CI job, hook) to make it pass.
4. Database changes are forward-only, via generated + reviewed migration files. Never push schema changes directly to production.
5. One concern per PR. Oversized work gets split before it gets built.
6. Before declaring done: self-review your diff against `/home/edo/Public/claude/web/2/ai-dev-standards/05-verification/code-review-standard.md` and the definition of done.
7. A saved item always belongs to the authenticated user; every read/write of `items` filters by the session user id — never return another user’s rows.

## Active stack preset

This project uses **`nextjs-default`** — see the merged stack rules below (appended from the preset's `CLAUDE.partial.md`) for tool names, commands, and stack-specific rules. Stack decisions and their rationale: `/home/edo/Public/claude/web/2/ai-dev-standards/stacks/nextjs-default/stack-decisions.md`.

## Standards by topic (links)

| Topic | Doc |
|---|---|
| Spec & scoping | `/home/edo/Public/claude/web/2/ai-dev-standards/02-product/spec.template.md`, `task-decomposition.md`, `acceptance-criteria.md` |
| Architecture & boundaries | `/home/edo/Public/claude/web/2/ai-dev-standards/03-design/architecture-standards.md` |
| Data modeling | `/home/edo/Public/claude/web/2/ai-dev-standards/03-design/data-modeling.md` |
| API contracts | `/home/edo/Public/claude/web/2/ai-dev-standards/03-design/api-contract-design.md` |
| UI & design system | `/home/edo/Public/claude/web/2/ai-dev-standards/03-design/ui-design-system.md` |
| Threat modeling | `/home/edo/Public/claude/web/2/ai-dev-standards/03-design/threat-model.template.md` |
| Coding standards | `/home/edo/Public/claude/web/2/ai-dev-standards/04-build/coding-standards.md` |
| Git & commits | `/home/edo/Public/claude/web/2/ai-dev-standards/04-build/git-standards.md` |
| Testing strategy | `/home/edo/Public/claude/web/2/ai-dev-standards/04-build/testing-strategy.md` |
| Dependencies | `/home/edo/Public/claude/web/2/ai-dev-standards/04-build/dependency-policy.md` |
| Secrets & config | `/home/edo/Public/claude/web/2/ai-dev-standards/04-build/secrets-config.md` |
| Definition of done | `/home/edo/Public/claude/web/2/ai-dev-standards/05-verification/definition-of-done.md` |
| Self-review checklist | `/home/edo/Public/claude/web/2/ai-dev-standards/05-verification/code-review-standard.md` |
| CI pipeline | `/home/edo/Public/claude/web/2/ai-dev-standards/05-verification/ci-pipeline.md` |
| A11y & performance gates | `/home/edo/Public/claude/web/2/ai-dev-standards/05-verification/a11y-perf-gates.md` |
| Deploy & release | `/home/edo/Public/claude/web/2/ai-dev-standards/06-delivery/` |
| Operations | `/home/edo/Public/claude/web/2/ai-dev-standards/07-operations/` |
| Maintenance | `/home/edo/Public/claude/web/2/ai-dev-standards/08-maintenance/` |
| Security spine | `/home/edo/Public/claude/web/2/ai-dev-standards/_spines/security-privacy.md` |
| Documentation spine | `/home/edo/Public/claude/web/2/ai-dev-standards/_spines/documentation.md` |

## Project-specific notes

- Bootstrapped from ai-dev-standards v2026.06.8 on 2026-06-08.
- **Deviation from the preset, recorded:** Better Auth’s current line (1.6.x) requires `zod@^4` and `drizzle-orm@^0.45.2`; the preset’s `env.schema.example` is written against zod 3. This project runs zod 4 + drizzle 0.45 — see `docs/debt-log.md` D1 and the flow-back note for the library.
- No live database is provisioned yet: unit tests cover the Zod schemas and server-action validation paths with the data layer mocked; full auth+DB flows are deferred to Playwright once a Postgres is wired (per testing-strategy.md).

<!-- stacks/nextjs-default/CLAUDE.partial.md — appended to the project CLAUDE.md by new-project.sh -->

## Stack rules — nextjs-default

This project runs the **nextjs-default** preset: Next.js (App Router) + TypeScript strict + Biome + Vitest/Testing Library/MSW + Playwright + Zod + Drizzle + Better Auth + pnpm, deployed on Vercel. Rationale per tool: `stack-decisions.md` in the preset directory.

### Commands

| Action | Command |
|---|---|
| Install | `pnpm install` |
| Dev server | `pnpm dev` |
| Lint + format (check) | `pnpm exec biome ci .` |
| Lint + format (fix) | `pnpm exec biome check --write .` |
| Type check | `pnpm exec tsc --noEmit` |
| Unit/component tests | `pnpm exec vitest run` |
| E2E tests | `pnpm exec playwright test` |
| Build | `pnpm build` |
| New DB migration | `pnpm exec drizzle-kit generate` |
| Apply migrations | `pnpm exec drizzle-kit migrate` |

### Project setup after bootstrap

One-time wiring, in order (the bootstrap copies configs; this makes them executable):

1. **Scaffold the app** (if not already): `pnpm create next-app@latest . --typescript --app --no-eslint` (Biome replaces ESLint here; remove any generated ESLint config). In `tsconfig.json` ensure `"strict": true` and add `"noUncheckedIndexedAccess": true` (ADR-S03).
2. **Runtime deps:** `pnpm add zod drizzle-orm better-auth`
3. **Dev deps:** `pnpm add -D @biomejs/biome typescript@^5 tsx vitest @vitejs/plugin-react vite-tsconfig-paths @vitest/coverage-v8 jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event msw @playwright/test drizzle-kit husky lint-staged @commitlint/cli @commitlint/config-conventional` (TS pinned to 5.x — several toolchain peers don't accept 6 yet)
4. **gitleaks binary** (not an npm package): `brew install gitleaks` or download from `github.com/gitleaks/gitleaks/releases` — the pre-commit hook fails closed without it.
5. **Hooks:** `pnpm exec husky init` (the bootstrap already placed `pre-commit` and `commit-msg` in `.husky/`); verify with a test commit on a branch.
6. **Visual baselines:** the test scaffolding is already injected — `tests/setup.ts` (jest-dom matchers + MSW server lifecycle), `tests/msw/` (server + contract-mirroring handlers), and example `tests/unit/`, `tests/e2e/`, `tests/visual/` tests. Adapt the examples to your app, then generate visual baselines locally (`pnpm exec playwright test --project=visual --update-snapshots`), review the PNGs, and commit them. CI never regenerates baselines.
7. **Database:** `db/schema.ts` is already injected as a `users` starter (snake_case, UUID PK, `created_at`/`updated_at`, soft-delete noted as a per-table decision). Adapt it, set `DATABASE_URL` in `.env.local`, then `pnpm exec drizzle-kit generate` for the first migration. `drizzle.config.ts` (already injected) pins migrations to `./drizzle` — the CI guard watches that path.
8. **Env validation at boot:** `instrumentation.ts` is already injected and calls `serverEnv()` (guarded on `NEXT_RUNTIME === 'nodejs'`) so startup fails on bad config. If your own scaffold created an `instrumentation.ts`, merge the `serverEnv()` call into it. Client code imports `clientEnv` only.
9. **After first push:** set branch protection per `05-verification/ci-pipeline.md` (Bootstrap section) — all PR jobs as required checks.

### Stack-specific rules

1. **pnpm only.** Never npm/yarn; never edit `pnpm-lock.yaml` by hand.
2. **TypeScript strict stays strict.** No `any` (Biome errors), no `!` non-null assertions, no loosening `tsconfig.json` to make an error go away.
3. **Auth is Better Auth, with defense-in-depth.** Session checks happen in the route handler / server component (`auth.api.getSession(...)`) — **never in middleware alone** (CVE-2025-29927; see agent-operating-rules guardrail 3). Keep Next.js on a patched version.
4. **Database via Drizzle.** Schema lives in `db/schema.ts`; every change ships as a generated migration (`drizzle-kit generate`) that is reviewed in the PR. **Never `drizzle-kit push` against production** — prototyping only.
5. **Validation at the boundary with Zod.** Every Server Action, route handler, and form parses its input with a Zod schema; types are inferred from the schema (`z.infer`), shared front↔back — never duplicated by hand.
6. **Env vars only through `env.schema.ts`** (boot-validated). `process.env` reads anywhere else are a review violation. Server code calls `serverEnv()`; client code imports `clientEnv` (NEXT_PUBLIC_ only, read as literal property accesses — never loop over them). Importing `serverEnv` from a client component is a review violation: the values are undefined in the browser by design.
7. **Server Components by default; `'use client'` only when needed** (state, effects, browser APIs). Keep data fetching on the server.
8. **Testing split (Vitest cannot render async Server Components):** unit-test Server Actions, Zod schemas, hooks, and synchronous components with Vitest + Testing Library (MSW for network); cover async Server Components and full user flows with Playwright.
9. **Hooks are sacred:** pre-commit (lint-staged + gitleaks) and commit-msg (commitlint) run on every commit; do not bypass with `--no-verify`.
10. **Deployment is Vercel**, preview deploy per PR. If a feature needs WebSockets, cron, or long-running jobs, raise the three-box question (see `pinned-decisions.md`) rather than contorting it into serverless.
