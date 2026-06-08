import 'server-only';

// lib/session.ts — the authentication seam (server-only).
// v1 first slice: auth is represented as a PORT. The Better-Auth-backed
// implementation (auth.api.getSession in a route handler / server component,
// per CLAUDE.md stack rule 3 — never middleware-only) is the next one-concern
// unit. Until then this returns null and the UI renders a signed-out state.
// The contract every caller relies on: a request either has a user id or it does
// not, and items are always scoped to that id (CLAUDE.md non-negotiable 7).

export async function getCurrentUserId(): Promise<string | null> {
  // TODO(next-unit: wire-better-auth) — resolve from auth.api.getSession.
  // Returning null keeps the page honest: signed-out until auth lands.
  return null;
}
