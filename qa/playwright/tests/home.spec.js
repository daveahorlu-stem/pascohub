import { test, expect } from '@playwright/test';

test('guest can enter Home and see the school search', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/PascoBooks/);
  await expect(page.getByRole('heading', { name: /Welcome to PascoBooks/i })).toBeVisible();

  await page.getByRole('button', { name: 'Browse without signing in' }).click();

  await expect(page.getByRole('combobox', { name: 'Find your school' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
});
