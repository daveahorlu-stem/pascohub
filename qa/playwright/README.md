# Live browser QA

This is an isolated Playwright project. It does not start Vite, connect to a local API, or change the app's
client/server test setup.

## Coverage

- Guest welcome and Home entry.
- Search page, KNUST selection, and the Top sort control.
- Opening a public paper directly and refreshing that URL.
- The guest sign-in gate in front of Upload.
- Horizontal overflow at desktop, 360 px, and 390 px.

Chromium is used at 1365x900, 360x800, and 390x844. The default target is:
https://pascohub.vercel.app

Set BASE_URL to test another deployed environment.

## Run locally

~~~sh
npm install
npx playwright install chromium
npm test
npm run report
~~~

## GitHub Actions and reports

Pushing updates to chore/qa-live-browser-tests runs the independent Live browser QA workflow.
It does not wait for or depend on the normal client/server CI.

The workflow uploads live-qa-report-RUN_NUMBER as an artifact, including the HTML report,
failure screenshots, and failure traces. Artifacts are retained for 14 days.
Open the Actions run and download the artifact ZIP.

This suite checks the deployed site, not the unmerged source branch. Use a deploy preview
URL with BASE_URL when testing a specific preview.

## Production safety

The suite is read-only: it does not sign up, log in, upload, vote, report, or delete.

Failure screenshots and traces are enabled. To keep evidence useful without preserving
students' content or identifying details, the test fixture:
- blocks Cloudinary media requests;
- redacts uploader nicknames in paper API responses;
- removes thumbnail and file URLs from recorded paper API responses; and
- hides the paper-scan area and uploader link from screenshots and trace DOM snapshots.
