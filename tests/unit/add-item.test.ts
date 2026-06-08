// Unit tests for the add-item use case (lib/add-item.ts) with an in-memory repo
// — proves the validation + scoping behavior without a live database
// (04-build/testing-strategy.md: unit-test Server Action logic, mock the boundary).

import { describe, expect, it } from 'vitest';
import type { Item, NewItem } from '@/db/schema';
import { addItem } from '@/lib/add-item';
import type { ItemsRepo } from '@/lib/items-repo';

function fakeRepo(): { repo: ItemsRepo; rows: Item[] } {
  const rows: Item[] = [];
  let n = 0;
  const repo: ItemsRepo = {
    listForUser: async (userId) => rows.filter((r) => r.userId === userId),
    create: async (input: NewItem) => {
      const row: Item = {
        id: `id-${++n}`,
        userId: input.userId,
        url: input.url,
        title: input.title,
        readAt: input.readAt ?? null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      rows.push(row);
      return row;
    },
    markRead: async (userId, id) => {
      const row = rows.find((r) => r.id === id && r.userId === userId);
      if (row) row.readAt = new Date();
    },
  };
  return { repo, rows };
}

describe('addItem', () => {
  it('persists a valid item scoped to the user', async () => {
    const { repo, rows } = fakeRepo();
    const result = await addItem(repo, 'user-1', {
      url: 'https://example.com',
      title: 'Example',
    });
    expect(result.ok).toBe(true);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.userId).toBe('user-1');
  });

  it('returns field errors and persists nothing on invalid input', async () => {
    const { repo, rows } = fakeRepo();
    const result = await addItem(repo, 'user-1', { url: 'nope', title: '' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.fieldErrors)).toContain('url');
      expect(Object.keys(result.fieldErrors)).toContain('title');
    }
    expect(rows).toHaveLength(0);
  });

  it("never leaks another user's items", async () => {
    const { repo } = fakeRepo();
    await addItem(repo, 'user-1', { url: 'https://a.com', title: 'A' });
    await addItem(repo, 'user-2', { url: 'https://b.com', title: 'B' });
    const mine = await repo.listForUser('user-1');
    expect(mine).toHaveLength(1);
    expect(mine[0]?.title).toBe('A');
  });
});
