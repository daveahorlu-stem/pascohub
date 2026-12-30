# Live browser QA

This is a standalone Playwright project. It does not start Vite, connect to a local API, or change the app's
client or server test setup.

## What it checks

- Guest welcome and Home entry.
- Search page, school selection, and the Top sort control.
- Opening a public paper and refreshing its direct URL.
- The sign-in gate in front of Upload.
- Navigation and horizontal overflow at desktop, 360 px, and 390 px viewports.

All projects use Chromium. The default target is the live PascoBooks site:
https://pascohub.vercel.app

Set BASE_URL to test another deployed environment. Do not point this suite at a local server unless you
explicitly want to test a local build.

## Run locally

~~~sh
npm install
npx playwright install chromium
npm test
~~~

For another deployed site:

~~~sh
BASE_URL=https://your-preview.example npm test
~~~

Open the local HTML report with:

~~~sh
npm run report
~~~

## GitHub Actions

Pushing changes to the chore/qa-live-browser-tests branch runs the separate
Live browser QA workflow. The run uploads an artifact named
live-qa-report-RUN_NUMBER. Open the Actions run and download that artifact.
It contains the HTML report and Playwright test-results folder. The artifact
is retained for 14 days.

The workflow does not depend on the repository's normal client/server CI.
It checks the deployed site, not the unmerged source branch.

## Safety and privacy

The suite is read-only. It does not sign up, log in, upload, vote, report, or delete.
The Upload check verifies only that a guest is redirected to Log in.

Screenshots, videos, and traces are disabled. Public paper pages can contain
student information, so the workflow must not persist page captures or browser
recordings in its report artifact.
