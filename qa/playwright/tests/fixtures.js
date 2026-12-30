import { test as base, expect } from '@playwright/test';

const MEDIA_FIELDS = new Set(['thumbUrl', 'url', 'fileUrl', 'downloadUrl']);

function redactPaperPayload(value, key = '') {
  if (value === null || value === undefined) return value;

  if (typeof value === 'string') {
    if (key === 'nickname') return 'qa-redacted';
    if (MEDIA_FIELDS.has(key) || value.includes('res.cloudinary.com')) return null;
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactPaperPayload(item));
  }

  if (typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        redactPaperPayload(childValue, childKey),
      ]),
    );
  }

  return value;
}

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());

      // Avoid downloading or storing real uploaded paper scans and thumbnails.
      if (url.hostname.includes('cloudinary.com')) {
        await route.abort();
        return;
      }

      const isPaperRead = request.method() === 'GET'
        && /\/papers(?:\/[^/]+)?\/?$/.test(url.pathname);

      if (isPaperRead) {
        const response = await route.fetch();
        const contentType = response.headers()['content-type'] || '';

        if (contentType.includes('application/json')) {
          const payload = await response.json();
          await route.fulfill({
            response,
            json: redactPaperPayload(payload),
          });
          return;
        }

        await route.fulfill({ response });
        return;
      }

      await route.continue();
    });

    // Keep page structure and metadata testable, but omit paper scans and uploader identity from evidence.
    await page.addInitScript(() => {
      const addRedactionStyle = () => {
        if (!document.documentElement || document.getElementById('qa-evidence-redaction')) return;
        const style = document.createElement('style');
        style.id = 'qa-evidence-redaction';
        style.textContent = `
          article > div:nth-child(2) { visibility: hidden !important; }
          a[href^="/u/"] { visibility: hidden !important; }
        `;
        document.documentElement.append(style);
      };

      addRedactionStyle();
      new MutationObserver(addRedactionStyle).observe(document, {
        childList: true,
        subtree: true,
      });
    });

    try {
      await use(page);
    } finally {
      // Drain/ignore any in-flight redaction routes when a test finishes or times out.
      await page.unrouteAll({ behavior: 'ignoreErrors' });
    }
  },
});

export { expect };
