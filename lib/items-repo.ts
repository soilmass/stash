// lib/items-repo.ts — data-access boundary for the items table.
// Kept as a thin, injectable interface so server actions and pages depend on the
// contract, not the Drizzle client directly (03-design/architecture-standards.md:
// the domain talks to a port, infrastructure implements it). This is also what
// makes the action unit-testable without a live database.

import type { Item, NewItem } from '@/db/schema';

export interface ItemsRepo {
  listForUser(userId: string): Promise<Item[]>;
  create(input: NewItem): Promise<Item>;
  markRead(userId: string, id: string): Promise<void>;
}

// The Drizzle-backed implementation is constructed in lib/db.ts (server-only).
// Tests pass an in-memory fake implementing this same interface.
