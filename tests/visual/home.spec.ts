// tests/visual/home.spec.ts — visual regression for the signed-out home.
// Governing doc: 04-build/testing-strategy.md (visual tier). Baseline is created
// LOCALLY (--update-snapshots), reviewed, and committed; CI only compares.

import { expect, test } from '@playwright/test';

test('signed-out home matches visual baseline', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'stash' })).toBeVisible();
  await expect(page).toHaveScreenshot('home-signed-out.png', { fullPage: true });
});
