// lib/items-queries.ts — the items data-access queries, parameterized over a
// Drizzle db so they're integration-testable against a real Postgres without the
// server-only prod wiring (lib/db.ts supplies the live db; tests supply one bound
// to a test database). No 'server-only' here precisely so tests can import it.

import { and, desc, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { items } from '@/db/schema';
import type { ItemsRepo } from '@/lib/items-repo';

export function makeItemsRepo(db: NodePgDatabase): ItemsRepo {
  return {
    listForUser: (userId) =>
      db.select().from(items).where(eq(items.userId, userId)).orderBy(desc(items.createdAt)),
    create: async (input) => {
      const [row] = await db.insert(items).values(input).returning();
      if (!row) throw new Error('insert returned no row');
      return row;
    },
    markRead: async (userId, id) => {
      // Scoped to userId so one user can never mark another's item read
      // (CLAUDE.md non-negotiable 7).
      await db
        .update(items)
        .set({ readAt: new Date() })
        .where(and(eq(items.id, id), eq(items.userId, userId)));
    },
  };
}
