// tests/e2e/smoke.spec.ts — E2E smoke (real browser, real app).
// Governing doc: 04-build/testing-strategy.md (E2E tier: revenue-critical paths,
// ~20-30 cap). The signed-out home must load cleanly with no console errors.

import { expect, test } from '@playwright/test';

test('signed-out home loads, shows the sign-in prompt, no console errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  const response = await page.goto('/');
  expect(response?.status()).toBeLessThan(400);

  await expect(page.getByRole('heading', { name: 'stash' })).toBeVisible();
  await expect(page.getByText(/sign in to save links/i)).toBeVisible();

  expect(consoleErrors).toEqual([]);
});
