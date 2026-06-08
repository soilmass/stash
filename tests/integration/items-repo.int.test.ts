// @vitest-environment node
//
// Integration test: the items data layer against a REAL Postgres (04-build/
// testing-strategy.md integration tier). Proves what unit tests with a fake repo
// can't — the actual Drizzle SQL, the user→items FK, and user-scoping against a
// live database. Runs only when DATABASE_URL is set (a CI postgres service or the
// local docker container); skips otherwise so the suite stays green without infra.

import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { items, user } from '@/db/schema';
import { makeItemsRepo } from '@/lib/items-queries';

const DB_URL = process.env.DATABASE_URL;

describe.runIf(DB_URL)('items repo (integration, real Postgres)', () => {
  let pool: Pool;
  let db: NodePgDatabase;
  const userA = `ua-${randomUUID()}`;
  const userB = `ub-${randomUUID()}`;

  beforeAll(async () => {
    pool = new Pool({ connectionString: DB_URL });
    db = drizzle(pool);
    // Seed two users so items' FK to user.id is satisfiable.
    for (const id of [userA, userB]) {
      await db
        .insert(user)
        .values({ id, name: 'T', email: `${id}@example.com` })
        .onConflictDoNothing();
    }
  });

  afterAll(async () => {
    await db.delete(user).where(sql`${user.id} in (${userA}, ${userB})`);
    await pool.end();
  });

  beforeEach(async () => {
    await db.delete(items).where(sql`${items.userId} in (${userA}, ${userB})`);
  });

  it('round-trips create → list scoped to the user', async () => {
    const repo = makeItemsRepo(db);
    const created = await repo.create({ userId: userA, url: 'https://a.com', title: 'A' });
    expect(created.id).toBeTruthy();
    const mine = await repo.listForUser(userA);
    expect(mine).toHaveLength(1);
    expect(mine[0]?.title).toBe('A');
    expect(mine[0]?.readAt).toBeNull();
  });

  it("never returns another user's items", async () => {
    const repo = makeItemsRepo(db);
    await repo.create({ userId: userA, url: 'https://a.com', title: 'A' });
    await repo.create({ userId: userB, url: 'https://b.com', title: 'B' });
    expect(await repo.listForUser(userA)).toHaveLength(1);
    expect((await repo.listForUser(userA))[0]?.title).toBe('A');
  });

  it('markRead only affects the owner’s item', async () => {
    const repo = makeItemsRepo(db);
    const a = await repo.create({ userId: userA, url: 'https://a.com', title: 'A' });
    // userB cannot mark userA's item read (scoping)
    await repo.markRead(userB, a.id);
    expect((await repo.listForUser(userA))[0]?.readAt).toBeNull();
    // owner can
    await repo.markRead(userA, a.id);
    expect((await repo.listForUser(userA))[0]?.readAt).not.toBeNull();
  });

  it('enforces the user FK (rejects an item for a nonexistent user)', async () => {
    const repo = makeItemsRepo(db);
    await expect(
      repo.create({ userId: `ghost-${randomUUID()}`, url: 'https://x.com', title: 'X' }),
    ).rejects.toThrow();
  });
});
