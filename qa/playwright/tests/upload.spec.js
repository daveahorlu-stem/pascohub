import { test, expect } from '@playwright/test';

test('a guest is asked to log in before opening the upload form', async ({ page }) => {
  await page.goto('/upload');

  await expect(page).toHaveURL(/\/login(?:\?|$)/);
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  await expect(page.getByLabel('Nickname or email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
});
