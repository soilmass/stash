// tests/e2e/save-flow.spec.ts — the revenue-critical path: a signed-in user saves
// a link, sees it in their list, and marks it read. Exercises the real Server
// Components + Server Actions + Better Auth session + Postgres end to end.
//
// Auth is established via the Better Auth API into the browser context's cookie
// jar (standard Playwright pattern: set up state via API, drive the app via UI),
// since stash has no sign-in form page yet — that UI is a later unit.

import { expect, test } from '@playwright/test';

test('a signed-in user saves a link, lists it, and marks it read', async ({ page }) => {
  // Unique account per run so the test is independent of DB state.
  const email = `e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;

  // Sign up via the API — Set-Cookie lands in this page's context cookie jar.
  const res = await page.request.post('/api/auth/sign-up/email', {
    data: { email, password: 'e2e-password-1234', name: 'E2E' },
  });
  expect(res.status()).toBe(200);

  // Now the app sees an authenticated user: the add form renders.
  await page.goto('/');
  const url = page.getByLabel('URL');
  const title = page.getByLabel('Title');
  await expect(url).toBeVisible();

  await url.fill('https://example.com/an-article');
  await title.fill('An Article');
  await page.getByRole('button', { name: 'Save' }).click();

  // The saved item appears in the list as a link with its title.
  const item = page.getByRole('link', { name: 'An Article' });
  await expect(item).toBeVisible();

  // Mark it read — the mark-read control disappears for that item.
  await page.getByRole('button', { name: 'Mark read' }).click();
  await expect(page.getByRole('button', { name: 'Mark read' })).toHaveCount(0);
  await expect(item).toBeVisible(); // still listed, now in read state
});
