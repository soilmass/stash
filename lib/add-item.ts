// lib/add-item.ts — the pure add-item use case (no framework imports), so it is
// unit-testable in isolation. The Server Action in app/actions.ts is a thin wrapper
// that resolves the session + the real repo and calls this.

import type { ZodError } from 'zod';
import type { ItemsRepo } from '@/lib/items-repo';
import { newItemSchema } from '@/lib/validation';

export type AddItemResult =
  | { ok: true; id: string }
  | { ok: false; fieldErrors: Record<string, string[]> };

// Validates raw input at the boundary, then persists scoped to the user.
// Returns a discriminated result rather than throwing on user error — the caller
// renders fieldErrors; only infrastructure failures throw.
export async function addItem(
  repo: ItemsRepo,
  userId: string,
  raw: unknown,
): Promise<AddItemResult> {
  const parsed = newItemSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, fieldErrors: flattenIssues(parsed.error) };
  }
  const created = await repo.create({ userId, ...parsed.data });
  return { ok: true, id: created.id };
}

// Local flatten so this module stays decoupled from a specific zod minor's helper shape.
function flattenIssues(error: ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    const bucket = out[key] ?? [];
    bucket.push(issue.message);
    out[key] = bucket;
  }
  return out;
}
