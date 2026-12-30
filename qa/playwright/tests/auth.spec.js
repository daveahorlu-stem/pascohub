import { test, expect } from './fixtures.js';

// Credentials must never be included in traces or Playwright's failure DOM snapshot.
test.use({ trace: 'off' });
test.describe.configure({ retries: 0 });

test('QA account can log in, navigate protected pages, reload, and log out', async ({ page }, testInfo) => {
  // Run only once: this is one shared QA account, not three concurrent device sessions.
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Run the single-account authentication journey once per CI run.');
  test.skip(process.env.E2E_AUTH_ENABLED !== 'true', 'Enable only after the QA password has been rotated and the Actions secret updated.');
  test.setTimeout(120_000);

  const username = process.env.E2E_USERNAME;
  const password = process.env.E2E_PASSWORD;

  expect(username, 'E2E_USERNAME must be mapped from the existing Login_Name secret').toBeTruthy();
  expect(password, 'E2E_PASSWORD must be mapped from the existing Login_password secret').toBeTruthy();

  try {
    // Start with a protected destination to verify the login return path.
    await page.goto('/upload');
    await expect(page).toHaveURL((url) => url.pathname === '/login' && url.searchParams.has('next'));
    await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();

    // Blur the account identifier before typing. Never retain a trace for this test.
    await page.addStyleTag({
      content: 'input[autocomplete="username"] { filter: blur(12px) !important; }',
    });
    await page.getByLabel('Nickname or email').fill(username);
    await page.getByLabel('Password').fill(password);

    const loginButton = page.getByRole('button', { name: 'Log in', exact: true });
    // Production may cold-start; the UI explicitly reports that the server is waking.
    await expect(loginButton).toBeEnabled({ timeout: 90_000 });
    await loginButton.click();

    await expect(page).toHaveURL((url) => url.pathname === '/upload');
    await expect(page.getByRole('heading', { name: 'Upload a paper' })).toBeVisible();

    // Refresh must preserve the authenticated session. Do not submit the upload form.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Upload a paper' })).toBeVisible();

    // Record whether the account menu exposes My profile. The current production menu
    // did not show this item in the first baseline; keep the finding visible in CI.
    await page.getByRole('button', { name: 'Account menu' }).click();
    await expect.soft(page.getByRole('menuitem', { name: 'My profile' })).toBeVisible();

    // The protected /profile route should redirect to this account's /u/:nickname page.
    await page.goto('/profile');
    await expect(page).toHaveURL((url) => url.pathname.startsWith('/u/') && url.pathname.split('/').length === 3);
    await expect(page.locator('h1')).toBeVisible();

    // Return to Upload and verify logout terminates the session.
    await page.goto('/upload');
    await expect(page.getByRole('heading', { name: 'Upload a paper' })).toBeVisible();
    await page.getByRole('button', { name: 'Account menu' }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await expect(page).toHaveURL((url) => url.pathname === '/');

    await page.goto('/upload');
    await expect(page).toHaveURL((url) => url.pathname === '/login');
    await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  } catch (error) {
    // Save a screenshot (credential field is blurred), then blank the page before Playwright
    // generates error-context.md. That DOM snapshot otherwise serializes input values.
    await page.screenshot({
      path: testInfo.outputPath('auth-failure-redacted.png'),
      fullPage: true,
    }).catch(() => {});
    await page.goto('about:blank').catch(() => {});
    throw error;
  }
});
