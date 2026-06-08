import 'server-only';

// lib/session.ts — the authentication seam (server-only), now backed by Better Auth.
// Session is verified at the resource (server component / route handler) per
// guardrail 3 (never middleware-only). The contract is unchanged from the port it
// replaces: a request either has a user id or it does not, and items are always
// scoped to that id (CLAUDE.md non-negotiable 7).

import { headers } from 'next/headers';
import { getAuth } from '@/lib/auth';

export async function getCurrentUserId(): Promise<string | null> {
  const result = await getAuth().api.getSession({ headers: await headers() });
  return result?.user?.id ?? null;
}
