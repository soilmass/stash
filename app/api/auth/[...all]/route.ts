// Better Auth's catch-all route handler — mounts sign-in/up/session/etc. under
// /api/auth/*. Session verification happens here and in server components
// (lib/session.ts), never in middleware alone (guardrail 3).
//
// getAuth() is called per-request, NOT at module scope: constructing it runs
// serverEnv(), which would throw at BUILD time (env absent) if evaluated on import.
// getAuth() memoizes, so this builds the instance once on first request.

import { toNextJsHandler } from 'better-auth/next-js';
import { getAuth } from '@/lib/auth';

export function GET(request: Request) {
  return toNextJsHandler(getAuth()).GET(request);
}

export function POST(request: Request) {
  return toNextJsHandler(getAuth()).POST(request);
}
