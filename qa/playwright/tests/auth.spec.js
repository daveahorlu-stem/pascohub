import { test, expect } from './fixtures.js';

// Do not retain a trace for credential entry: traces may include typed values or auth request payloads.
// Failure screenshots remain enabled by the shared Playwright configuration.
test.use({ trace: 'off' });

test('QA account can log in, navigate protected pages, reload, and log out', async ({ page }) => {
  // The same QA account must not be signed in concurrently from multiple device projects.
  test.skip(test.info().project.name !== 'desktop-chromium', 'Run the single-account authentication journey once per CI run.');
  const username = process.env.E2E_USERNAME;
  const password = process.env.E2E_PASSWORD;

  expect(username, 'E2E_USERNAME must be mapped from the existing Login_Name secret').toBeTruthy();
  expect(password, 'E2E_PASSWORD must be mapped from the existing Login_password secret').toBeTruthy();

  // Begin with a protected destination to verify the return-to-page flow after authentication.
  await page.goto('/upload');
  await expect(page).toHaveURL((url) => url.pathname === '/login' && url.searchParams.has('next'));
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();

  // Mask credential fields before typing so failure screenshots cannot expose the account identifier.
  await page.addStyleTag({
    content: 'input[autocomplete="username"] { color: transparent !important; text-shadow: none !important; caret-color: transparent !important; }',
  });
  const usernameField = page.getByLabel('Nickname or email');
  await usernameField.fill(username);
  await page.getByLabel('Password').fill(password);

  await page.getByRole('button', { name: 'Log in', exact: true }).click();

  await expect(page).toHaveURL((url) => url.pathname === '/upload');
  await expect(page.getByRole('heading', { name: 'Upload a paper' })).toBeVisible();

  // Reload must preserve the authenticated session; do not submit the upload form.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Upload a paper' })).toBeVisible();

  // Navigate to the signed-in user's profile through the account menu.
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'My profile' }).click();
  await expect(page).toHaveURL((url) => url.pathname.startsWith('/u/') && url.pathname.split('/').length === 3);

  // Return to Upload directly to confirm the protected route remains accessible.
  await page.goto('/upload');
  await expect(page.getByRole('heading', { name: 'Upload a paper' })).toBeVisible();

  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Log out' }).click();
  await expect(page).toHaveURL((url) => url.pathname === '/');

  // A logged-out browser must be sent back to login when opening a protected page.
  await page.goto('/upload');
  await expect(page).toHaveURL((url) => url.pathname === '/login');
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
});
