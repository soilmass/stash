import 'server-only';

// lib/db.ts — Drizzle-backed ItemsRepo (server-only).
// The client is constructed lazily so importing this module never opens a
// connection at build time; pages that use it are force-dynamic, so the query
// only runs per request. env is read through the boot-validated schema
// (CLAUDE.md stack rule 6), never raw process.env in feature code.

import { and, desc, eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { items } from '@/db/schema';
import { serverEnv } from '@/env.schema';
import type { ItemsRepo } from '@/lib/items-repo';

let pool: Pool | undefined;
function getDb() {
  if (!pool) {
    pool = new Pool({ connectionString: serverEnv().DATABASE_URL });
  }
  return drizzle(pool);
}

export function getItemsRepo(): ItemsRepo {
  const db = getDb();
  return {
    listForUser: (userId) =>
      db.select().from(items).where(eq(items.userId, userId)).orderBy(desc(items.createdAt)),
    create: async (input) => {
      const [row] = await db.insert(items).values(input).returning();
      if (!row) throw new Error('insert returned no row');
      return row;
    },
    markRead: async (userId, id) => {
      await db
        .update(items)
        .set({ readAt: new Date() })
        .where(and(eq(items.id, id), eq(items.userId, userId)));
    },
  };
}
