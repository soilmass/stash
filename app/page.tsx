// app/page.tsx — the list page (Server Component).
// force-dynamic: the list is per-user and per-request, never prerendered at build
// (also keeps `next build` from executing the DB query before infra exists).

import type { Item } from '@/db/schema';
import { getItemsRepo } from '@/lib/db';
import { getCurrentUserId } from '@/lib/session';
import { addItemAction, markReadAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const userId = await getCurrentUserId();

  if (!userId) {
    return (
      <>
        <h1>stash</h1>
        <p className="muted">
          Sign in to save links. (Auth wiring is the next unit — see CLAUDE.md.)
        </p>
      </>
    );
  }

  const items = await getItemsRepo().listForUser(userId);

  return (
    <>
      <h1>stash</h1>
      <AddForm />
      {items.length === 0 ? (
        <p className="muted">Nothing saved yet. Add your first link above.</p>
      ) : (
        <ul className="items">
          {items.map((item) => (
            <ItemRow key={item.id} item={item} />
          ))}
        </ul>
      )}
    </>
  );
}

function AddForm() {
  return (
    <form className="add" action={addItemActionForm}>
      <input name="url" type="url" placeholder="https://…" aria-label="URL" required />
      <input name="title" type="text" placeholder="Title" aria-label="Title" required />
      <button type="submit">Save</button>
    </form>
  );
}

// A plain (void) form-action wrapper: the page-level form does not render the
// discriminated result, so adapt the typed action to the form-action signature.
async function addItemActionForm(formData: FormData) {
  'use server';
  await addItemAction(null, formData);
}

function ItemRow({ item }: { item: Item }) {
  const isRead = item.readAt !== null;
  return (
    <li className={isRead ? 'item read' : 'item'}>
      <a href={item.url} target="_blank" rel="noreferrer noopener">
        {item.title}
      </a>
      {!isRead && (
        <form action={markReadAction}>
          <input type="hidden" name="id" value={item.id} />
          <button type="submit">Mark read</button>
        </form>
      )}
    </li>
  );
}
