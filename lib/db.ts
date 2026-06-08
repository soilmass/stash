import 'server-only';

// lib/db.ts — the live Drizzle/pg client + prod ItemsRepo (server-only).
// The pool is constructed lazily so importing this module never opens a connection
// at build time; pages that use it are force-dynamic, so the query only runs per
// request. env is read through the boot-validated schema (CLAUDE.md stack rule 6).
// Query logic lives in lib/items-queries.ts (integration-tested); this file only
// binds it to the real database.

import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { serverEnv } from '@/env.schema';
import { makeItemsRepo } from '@/lib/items-queries';
import type { ItemsRepo } from '@/lib/items-repo';

let pool: Pool | undefined;
function getDb() {
  if (!pool) {
    pool = new Pool({ connectionString: serverEnv().DATABASE_URL });
  }
  return drizzle(pool);
}

export function getItemsRepo(): ItemsRepo {
  return makeItemsRepo(getDb());
}
