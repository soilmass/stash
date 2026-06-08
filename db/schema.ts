// db/schema.ts — Drizzle schema (Postgres).
// Governing doc: 03-design/data-modeling.md (snake_case, UUID surrogate PK,
// created_at/updated_at timestamptz, soft-delete is a per-table explicit decision).

import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

// Auth-owned tables (users/sessions) are managed by Better Auth's own schema in
// a real deployment; `items` is this app's domain table.

export const items = pgTable('items', {
  id: uuid('id').primaryKey().defaultRandom(), // UUIDv4; switch to v7 if time-sortable IDs are needed
  // Every row belongs to one signed-in user (CLAUDE.md non-negotiable 7).
  userId: text('user_id').notNull(),
  url: text('url').notNull(),
  title: text('title').notNull(),
  // Soft-delete: items are HARD-deleted in v1 (a personal list needs no recovery
  // tier yet) — recorded here as the explicit per-table decision data-modeling.md
  // rule 8 requires. `readAt` null = unread, set = read.
  readAt: timestamp('read_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Item = typeof items.$inferSelect;
export type NewItem = typeof items.$inferInsert;
