import { expect, test } from '@playwright/test';

test('a guest can open the welcome screen and browse the app', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Welcome to PascoBooks/i);
  await expect(page.getByRole('heading', { name: 'Welcome to PascoBooks!' })).toBeVisible();

  await page.getByRole('button', { name: 'Browse without signing in' }).click();

  await expect(page.getByRole('combobox', { name: 'Find your school' })).toBeVisible({
    timeout: 90_000,
  });
});

test('the public search route renders its heading and results region', async ({ page }) => {
  await page.goto('/search');

  await expect(page).toHaveTitle(/Search \| PascoBooks/i);
  await expect(page.getByRole('heading', { name: 'Search', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Results' })).toBeVisible({
    timeout: 90_000,
  });
});

test('a public paper can be opened from search when one is available', async ({ page }) => {
  await page.goto('/search');
  await expect(page.getByRole('heading', { name: 'Search', exact: true })).toBeVisible();

  const firstPaperLink = page.locator('a[href^="/papers/"]').first();
  const emptyState = page.getByText(/No papers yet/i).first();

  const result = await Promise.any([
    firstPaperLink.waitFor({ state: 'visible', timeout: 90_000 }).then(() => 'paper'),
    emptyState.waitFor({ state: 'visible', timeout: 90_000 }).then(() => 'empty'),
  ]).catch(async () => {
    const visibleText = await page.locator('main').innerText().catch(() => '(main content unavailable)');
    throw new Error(
      `Search showed neither a public paper nor its explicit empty state. Visible content: ${visibleText.slice(0, 1200)}`,
    );
  });

  if (result === 'empty') {
    test.skip(true, 'The live site currently has no public papers to open.');
  }

  await firstPaperLink.click();
  await expect(page.locator('main article')).toBeVisible({ timeout: 90_000 });
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

  const paperUrl = page.url();
  await page.reload();
  await expect(page.locator('main article')).toBeVisible({ timeout: 90_000 });
  await expect(page).toHaveURL(paperUrl);
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Search', exact: true })).toBeVisible();
});

test('the public About page has no horizontal overflow at supported widths', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();

  for (const width of [320, 360, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);
  }
});


test('a guest is redirected from Upload to login without opening the upload form', async ({ page }) => {
  await page.goto('/upload');

  await expect(page).toHaveURL((url) => url.pathname === '/login' && url.searchParams.get('next') === '/upload');
  await expect(page.getByRole('heading', { name: 'Log in', exact: true })).toBeVisible();
  await expect(page.getByLabel('Nickname or email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible();
});
