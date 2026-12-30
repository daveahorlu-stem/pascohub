import { test, expect } from '@playwright/test';

test('Search opens for a guest and the sort control responds', async ({ page }) => {
  await page.goto('/search');

  await expect(page.getByRole('heading', { name: 'Search' })).toBeVisible();
  await expect(page.getByRole('combobox').first()).toBeVisible();

  const sort = page.getByRole('group', { name: 'Sort by' });
  await expect(sort).toBeVisible();

  const top = sort.getByRole('button', { name: 'Top' });
  await top.click();
  await expect(top).toHaveAttribute('aria-pressed', 'true');
});

test('a school can be selected before searching its papers', async ({ page }) => {
  await page.goto('/search');

  const schoolPicker = page.getByRole('combobox').first();
  await schoolPicker.fill('knust');

  const knust = page.getByRole('option').filter({ hasText: /KNUST/i }).first();
  await expect(knust).toBeVisible();
  await knust.click();

  await expect(page).toHaveURL(/[?&]school=/);
  await expect(page.getByRole('button', { name: 'Change school' })).toBeVisible();
  await expect(page.getByText('Year', { exact: true })).toBeVisible();
  await expect(page.getByText('Semester', { exact: true })).toBeVisible();
});
