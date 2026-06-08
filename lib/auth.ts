import 'server-only';

// lib/auth.ts — Better Auth instance (server-only). Lazily built so importing the
// module never opens a DB connection at build time (pages/handlers that use it run
// per request). env via the boot-validated schema (CLAUDE.md stack rule 6).
//
// Defense-in-depth (guardrail 3 / CVE-2025-29927): sessions are verified here in
// route handlers / server components via auth.api.getSession — NEVER in middleware
// alone. Keep Next.js on the React2Shell-patched line (agent-operating-rules §5).

import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '@/db/schema';
import { serverEnv } from '@/env.schema';

// buildAuth's inferred return type keeps Better Auth's precise generic (annotating
// with ReturnType<typeof betterAuth> would widen it to Auth<BetterAuthOptions> and
// break the handler's input type).
function buildAuth() {
  const env = serverEnv();
  const db = drizzle(new Pool({ connectionString: env.DATABASE_URL }), { schema });
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: { enabled: true },
  });
}

let instance: ReturnType<typeof buildAuth> | undefined;

export function getAuth(): ReturnType<typeof buildAuth> {
  instance ??= buildAuth();
  return instance;
}
