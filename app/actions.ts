'use server';

// app/actions.ts — Server Actions: the thin framework wrapper around the pure
// use cases. Resolves the session + real repo, delegates to lib/add-item.
// Stack rule 5: input is parsed by the Zod schema inside addItem; stack rule 3 /
// non-negotiable 7: every call is scoped to the session user id.

import { revalidatePath } from 'next/cache';
import { type AddItemResult, addItem } from '@/lib/add-item';
import { getItemsRepo } from '@/lib/db';
import { getCurrentUserId } from '@/lib/session';

export async function addItemAction(_prev: unknown, formData: FormData): Promise<AddItemResult> {
  const userId = await getCurrentUserId();
  if (!userId) {
    return { ok: false, fieldErrors: { _: ['Sign in to save items.'] } };
  }
  const result = await addItem(getItemsRepo(), userId, {
    url: formData.get('url'),
    title: formData.get('title'),
  });
  if (result.ok) revalidatePath('/');
  return result;
}

export async function markReadAction(formData: FormData): Promise<void> {
  const userId = await getCurrentUserId();
  if (!userId) return;
  const id = formData.get('id');
  if (typeof id !== 'string') return;
  await getItemsRepo().markRead(userId, id);
  revalidatePath('/');
}
