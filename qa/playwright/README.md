# Live browser QA

This is an isolated Playwright project. It does not start Vite, connect to a local API, or change the app's
client/server test setup.

## Coverage

- Guest welcome and Home entry.
- Search page, KNUST selection, and the Top sort control.
- Opening a public paper directly and refreshing that URL.
- The guest sign-in gate in front of Upload.
- One authenticated production-safe journey using the existing QA account: login to the originally requested Upload page, reload, navigate to My profile, return to Upload, and log out.
- No successful upload or other persistent production write.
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

The public suite is anonymous and read-only. The authenticated suite signs in with the existing QA account to inspect protected pages and navigation only; it does not sign up, submit an upload, vote, report, create/modify records, or delete.

The workflow maps the existing GitHub Actions secrets `Login_Name` and `Login_password` to `E2E_USERNAME` and `E2E_PASSWORD`. Never print or copy their values. The authentication spec keeps failure screenshots enabled but disables trace retention for that spec because traces can capture form actions and request payloads. Public browser tests continue retaining failure traces.

Failure screenshots and traces are enabled. To keep evidence useful without preserving
students' content or identifying details, the test fixture:
- blocks Cloudinary media requests;
- redacts uploader nicknames in paper API responses;
- removes thumbnail and file URLs from recorded paper API responses; and
- hides the paper-scan area and uploader link from screenshots and trace DOM snapshots.


## Authentication safety gate

The authenticated production test is intentionally skipped unless the repository Actions variable `E2E_AUTH_ENABLED` is set to `true`. Before enabling it, delete the partial run artifact that contains unsafe failure context, rotate the QA account password, and update the `Login_password` Actions secret. Do not paste credentials into issues, commits, logs, or chat.

The auth test runs only in desktop Chromium, with retries disabled, a longer timeout for the production cold start, traces disabled, and a redacted screenshot plus blank-page cleanup on failure. The account menu's expected My profile item is a soft assertion; the test also checks the protected `/profile` redirect directly. No upload or production write is performed.
