import { test, expect } from '@playwright/test';

test('a public paper opens directly and survives a page refresh', async ({ page }) => {
  await page.goto('/');

  const browse = page.getByRole('button', { name: 'Browse without signing in' });
  if (await browse.isVisible().catch(() => false)) {
    await browse.click();
  }

  const paperLinks = page.locator('a[href^="/papers/"]');
  const noPapers = page.getByRole('heading', { name: 'No papers yet', exact: true });

  await expect.poll(async () => {
    if (await paperLinks.count()) return 'paper';
    if (await noPapers.count()) return 'empty';
    return 'loading';
  }, { timeout: 30_000 }).not.toBe('loading');

  if (await paperLinks.count() === 0) {
    test.skip(true, 'The live site currently has no public paper to open.');
  }

  const href = await paperLinks.first().getAttribute('href');
  expect(href).toMatch(/^\/papers\/[^/]+$/);

  await paperLinks.first().click();
  await expect(page).toHaveURL(new URL(href, page.url()).toString());
  await expect(page.locator('article')).toBeVisible();
  await expect(page.locator('dt').filter({ hasText: 'School' })).toBeVisible();
  await expect(page.locator('dt').filter({ hasText: 'Year' })).toBeVisible();

  await page.reload();
  await expect(page.locator('article')).toBeVisible();
  await expect(page.locator('dt').filter({ hasText: 'Uploader' })).toBeVisible();
});
