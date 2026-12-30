# Public browser smoke suite (2026-12-30)

Branch `chore/qa-browser-smoke` · Related plan: PR #1 · Agent: ChatGPT

- Added a pinned Playwright Test runner configuration with Chromium desktop and 360 px mobile profiles.
- Added anonymous, read-only checks for the welcome/browse flow, Search, opening a public paper when available, and horizontal overflow at 320, 360, 768 and 1280 px.
- Added an Actions workflow for the first branch proof, relevant PR changes and manual dispatch.
- Configured failure screenshots, traces and videos, plus HTML, JUnit and JSON reports.
- Added a run manifest and job summary; the workflow artifact is retained for 30 days.
- The runner is installed at pinned version `@playwright/test@1.66.1` in CI without changing the lead-owned package manifests or lock files. The same command is documented for local execution.
- The workflow uses `https://pascohub.vercel.app` by default or the Actions variable `E2E_BASE_URL` when set.
- Credential secrets are not passed to this public smoke job. Login, upload submission, votes, reports, deletes and other writes remain out of production testing.

**Safety and scope**

- Every active test is anonymous and read-only.
- If Search explicitly reports no public papers, the paper-opening test is marked skipped rather than falsely passed.
- This is a production smoke test, not a test of an un-deployed PR preview. Branch/PR code correctness remains covered by the existing lint, build and Vitest workflow.
- Authenticated journeys and synthetic successful uploads require an isolated QA/staging database and storage target before implementation.

**Local test**

From the repository root, run:

```sh
cd client
npm ci
npm install --no-save --package-lock=false --no-audit --no-fund @playwright/test@1.66.1
npx playwright install chromium
E2E_BASE_URL=https://pascohub.vercel.app npx playwright test
npx playwright show-report test-results/html-report
```

On PowerShell, set the URL first with `$env:E2E_BASE_URL = "https://pascohub.vercel.app"`.

## Verification (2026-12-30)

- Branch push browser run #2: 8 tests passed on Chromium desktop and mobile; no skips.
- Pull-request browser run #3: 8 tests passed on Chromium desktop and mobile; no skips.
- Pull-request CI run #4: client lint/build passed; 31 Vitest files and 222 tests passed. Server lint/build passed; 8 Vitest files and 147 tests passed.
- The PR-run artifact was uploaded successfully: [download Playwright report](https://github.com/daveahorlu-stem/pascohub/actions/runs/52759332965/artifacts/18243703015).
- Both browser runs were anonymous and read-only. No production records or files were created or changed.

## Expanded production-safe journey verification (2026-12-30)

- Final branch push browser run #8: 10/10 passed across Chromium desktop (1280 × 800) and mobile (360 × 800).
- Added an anonymous guest access check for `/upload`: the app redirects to login and does not render the upload form.
- Extended the public paper journey to verify direct reload and browser Back navigation.
- The [latest report artifact](https://github.com/daveahorlu-stem/pascohub/actions/runs/52760036819/artifacts/18243314560) uploaded successfully and is retained for 30 days.
- All checks remained anonymous and read-only; no production data or storage writes were performed.
