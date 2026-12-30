# QA automation plan

**Status:** Proposed implementation plan  
**Repository:** `daveahorlu-stem/pascohub` (project fork)  
**Base branch:** `develop`  
**Plan branch:** `docs/qa-automation-plan`

This document defines the first safe steps for adding browser-based QA to PascoBooks. It complements
[07-testing.md](07-testing.md); it does not replace the existing manual test cases or the current CI checks.

## 1. Goals

- Test the application in real browsers at desktop, tablet and mobile viewport sizes.
- Cover guest and authenticated-user journeys, including the protected Upload page.
- Separate tests of proposed changes from checks of the deployed production site.
- Keep screenshots, traces and reports so a failed run can be investigated after CI finishes.
- Make the report downloadable from the GitHub Actions run, including when tests fail.
- Keep credentials and real user content out of source control and test evidence.

## 2. Pipeline design

The QA layer will be added alongside the existing lint, build and Vitest checks. It must not replace or weaken them.

| Layer | Trigger | Target | Purpose |
| --- | --- | --- | --- |
| Existing CI | Existing pull-request trigger | Checked-out code | Client/server lint, build and unit tests |
| Browser QA on branch/PR | Push to the QA branch initially; later PRs | Matching preview or controlled test deployment | Validate the proposed commit |
| Production smoke | After a confirmed production deployment, or manual dispatch | Live production | Short, read-only checks that users can reach the app and core public pages |
| Scheduled regression | Scheduled and manual dispatch | Dedicated QA environment; production only for read-only checks | Broader browser, responsive and authenticated regression |

**Environment rule:** preview tests must target a preview deployment for the commit being tested. Production tests must target the deployed production version; they cannot prove that an unmerged branch works.

The first implementation should prove the Playwright runner and artifact upload on this fork. The supplied initial target is production, so begin with anonymous public-page checks and the explicitly agreed authentication checks using the one existing QA account. Keep all production interactions non-destructive: do not submit uploads, create or modify records, or perform deletion. A workflow added only on a non-default branch may not be available to GitHub's manual-dispatch UI until it exists on the default branch. Use a branch push trigger for the first proof.

## 3. Test account and secrets

Use the one existing QA test account already created for this project. Do not create another account for the initial test phase. Confirm its actual role and permissions from the application; do not assume it is an ordinary `USER` or an administrator. Use this same account for the agreed authentication checks. The account's credentials must remain in GitHub Actions secrets and must never be copied into this document, a commit, workflow YAML, issue, PR, console output, screenshot, trace or report.

### Secret names

The workflow should read the existing repository secrets through environment variables. The exact secret names have already been confirmed:

| GitHub Actions secret | Runtime environment variable | Purpose |
| --- | --- | --- |
| `E2E_USERNAME` | `E2E_USERNAME` | QA account nickname or email |
| `E2E_PASSWORD` | `E2E_PASSWORD` | QA account password |

The existing GitHub Actions secrets for the one QA account are `Login_Name` and `Login_password`. Map them into the stable runtime environment variables `E2E_USERNAME` and `E2E_PASSWORD` in the workflow. These secrets are already created; do not request or create duplicates and never paste their values into chat.

The base URL is not a credential. The confirmed initial target is `https://pascohub.vercel.app`, the live production site. Set it as `E2E_BASE_URL`. The initial suite may include the agreed authentication checks using the existing QA account, in addition to public-page checks. Keep production interactions read-only and non-destructive: do not submit uploads or perform persistent writes/deletions. A separate preview/staging URL is not a prerequisite for login testing.

### Credential handling requirements

- Pass secrets only to the test process that needs them; never print environment variables or authentication request bodies.
- Do not put credentials in command-line arguments, URLs, test titles, attachments or failure messages.
- Keep traces, videos and screenshots on failure, but configure redaction for password fields and sensitive account details.
- Do not attach browser storage state containing a live authentication token to a public artifact. If storage state is used, keep it temporary and out of uploaded artifacts.
- Rotate any credential that has been exposed in chat, logs or other non-secret locations. Use the replacement only in GitHub's secret settings.
- Keep the QA account's permissions minimal. Admin-only tests, if ever needed, must use a separate account and a separately approved scope.

## 4. Environment and data safety

The deployment documentation identifies the production Cloudinary folder as `prod`. Do not send synthetic files to production storage or create persistent production records as part of routine CI.

| Operation | Dedicated QA/staging environment | Production |
| --- | --- | --- |
| Public page and API smoke checks | Allowed | Allowed, read-only |
| Login, logout, session persistence and authenticated read-only checks | Allowed | Allowed with the one existing QA account; use production-safe configuration |
| Upload form and file validation that does not submit | Allowed | Allowed |
| Successful upload using synthetic, authorised test files | Allowed | Not in the initial production suite |
| Delete/cleanup of test records | Only QA-owned test records, with a verified cleanup path | Never as an automated test in the initial suite |
| Votes, reports, views designed to change user scores, admin actions | Isolated test data only | Excluded |

Before successful-upload automation, deletion or other persistent-write tests are enabled, confirm that the target has an isolated test database and file-storage location, and that cleanup can identify only records created by the QA account and test run. These write tests require isolation; login and authenticated read-only tests do not.

Use small synthetic PDFs or images created for testing, with no real student papers, personal data or copyrighted content. The test must record a run-specific marker in a supported test field or metadata only if the existing contract permits it; do not add hidden production fields just for tests.

## 5. Browser and viewport coverage

Start with Chromium to establish a stable, fast baseline. Add Firefox and WebKit after the core suite is reliable and CI runtime is measured.

| Profile | Viewport | Coverage |
| --- | ---: | --- |
| Small phone | 320 × 800 | Narrow layout and overflow |
| Android-sized phone | 360 × 800 and 390 × 844 | Main mobile journeys |
| Tablet | 768 × 1024 | Responsive transition |
| Desktop | 1280 × 800 | Full layout and navigation |

Browser emulation is not a substitute for physical Android/iPhone acceptance. Keep the manual device checks in [07-testing.md](07-testing.md).

## 6. Core browser test inventory

The first suite is organised around the 31 checks previously planned: Home (5), Search (6), Paper (6), Upload (8) and cross-screen behaviour (6). Exact selectors and fixture data will be chosen after inspecting the current UI and API implementation.

| ID | Area | Automated assertion |
| --- | --- | --- |
| HOME-01 | Home | Home/welcome route renders and primary content becomes visible |
| HOME-02 | Home | Guest can choose browse without signing in |
| HOME-03 | Home | School picker and school shortcuts are usable |
| HOME-04 | Home | Latest-paper content renders or a clear empty state appears |
| HOME-05 | Home | Navigation and direct Home reload work |
| SEARCH-01 | Search | Search results page opens from a school shortcut |
| SEARCH-02 | Search | Course autocomplete filters/selects a course |
| SEARCH-03 | Search | Year filter changes the result set |
| SEARCH-04 | Search | Semester filter changes the result set |
| SEARCH-05 | Search | Sort selection updates result ordering |
| SEARCH-06 | Search | Pagination, reload and empty state behave correctly |
| PAPER-01 | Paper | A known active paper opens from search |
| PAPER-02 | Paper | Paper metadata is visible and coherent |
| PAPER-03 | Paper | Image pages or PDF content can be viewed and scrolled |
| PAPER-04 | Paper | Direct paper URL and browser refresh work |
| PAPER-05 | Paper | Browser back navigation returns to the expected screen |
| PAPER-06 | Paper | Guest view does not expose authenticated-only actions |
| UPLOAD-01 | Upload | Guest is redirected to login when opening Upload |
| UPLOAD-02 | Upload | QA user can log in and open Upload |
| UPLOAD-03 | Upload | Required metadata fields validate correctly |
| UPLOAD-04 | Upload | School/course selection and allowed year/semester values work |
| UPLOAD-05 | Upload | File type, count and size validation show expected errors |
| UPLOAD-06 | Upload | File selection, preview/removal and form recovery work |
| UPLOAD-07 | Upload | Offline/network failure leaves a recoverable form and clear error |
| UPLOAD-08 | Upload | Successful upload, paper visibility and safe cleanup work in isolated QA only |
| CROSS-01 | Cross-screen | Layout has no horizontal overflow at supported viewports |
| CROSS-02 | Cross-screen | Navigation and primary controls work by keyboard |
| CROSS-03 | Cross-screen | Loading, empty and error states are understandable |
| CROSS-04 | Cross-screen | Refresh and back navigation behave consistently |
| CROSS-05 | Cross-screen | Theme and reduced-motion behaviour remain usable |
| CROSS-06 | Cross-screen | Key controls have accessible names and labels |

Classify each failure as **Critical**, **High**, **Medium** or **Low**. Mark tests **PASS**, **FAIL**, **SKIPPED** or **BLOCKED**. A blocked test must state the missing environment or fixture; it must not be reported as a pass.

## 7. Upload test design

Upload tests must follow the existing contract in [04-data-contract.md](04-data-contract.md) and permissions in [03-roles-permissions.md](03-roles-permissions.md).

1. Confirm the QA user can authenticate and read its own account.
2. Confirm a guest cannot use the protected upload action.
3. Exercise required-field validation without submitting a file.
4. Exercise no-file, unsupported-type, mixed-file, over-count and over-size validation using safe fixtures.
5. Verify the documented upload contract: JPEG, PNG, WebP and PDF; maximum 10 MB per file; up to 10 images or one PDF; reject multiple PDFs and mixed image/PDF selections. Treat HEIC as browser-dependent and assert the actual product behaviour rather than assuming universal support.
6. Verify extension/MIME/content mismatch rejection where the form and server expose the validation path. Use harmless synthetic fixtures; do not send malformed or oversized payloads to production endpoints if they could consume significant bandwidth or trigger service strain.
7. Exercise file selection, preview/removal and retry after a simulated network interruption.
8. In the isolated QA environment only, submit a synthetic permitted file.
7. Verify the created paper and file metadata through the UI/API without exposing private account data.
8. Clean up only the record created by that test run, and only through an approved, deterministic cleanup path.
9. If cleanup cannot be proven safe, leave the test blocked rather than risk deleting unrelated data.

Do not test the 20-per-day upload rate limit in a shared environment. Do not test destructive owner/admin actions against production.

## 8. Reports and artifacts

Every Playwright run should produce:

- Playwright HTML report.
- Screenshots on failure.
- Traces retained on failure.
- Video on failure.
- JUnit XML for CI test annotations/integration.
- Machine-readable JSON summary.
- A small run manifest containing repository, branch, commit SHA, run URL, target environment, base URL (without credentials), start time and test totals.
- One downloadable ZIP artifact containing the report and safe evidence.

Upload the artifact with an always-run condition so it is retained on both success and failure. Use a clear name such as `qa-report-<run-number>-<short-sha>`. Start with 30-day retention, subject to repository policy and storage limits.

The report must summarise passed, failed, skipped, blocked and retried tests. Never upload raw environment files, authentication storage state, passwords, access tokens, full request headers or real user documents. Review trace and screenshot redaction before making artifacts available to repository viewers.

## 9. Additional quality gates

Add these only after the core suite is stable:

- Accessibility: accessible names, labels, keyboard operation, focus visibility and selected WCAG checks.
- Performance: baseline page readiness and asset-size measurements at representative mobile/desktop sizes.
- Security: dependency audit and secret scanning, with existing warnings tracked separately from browser QA.
- API health: verify `/api/health` and distinguish a cold-start delay from an application failure.
- Visual regression: only after fonts, data fixtures and viewport rendering are deterministic.
- Flake tracking: record retries and recurring intermittent failures; retries must not hide a consistently failing test.

Do not introduce new packages or change package manifests until the lead approves the exact dependency and ownership path. The first implementation proposal should name the package(s), version strategy and files to be changed.

## 10. Rollout and acceptance gates

### Phase 1 — Runner, downloadable report and existing-account authentication

- [x] Confirm the existing GitHub secret names: `Login_Name` and `Login_password` (values remain private).
- [ ] Confirm the fork's Actions settings permit the workflow and artifact upload.
- [x] Confirm the initial target: `https://pascohub.vercel.app` (production; no staging URL is required for the initial authentication checks).
- [ ] Obtain lead approval for the Playwright package and workflow-file changes.
- [ ] Add a minimal Chromium smoke test on this branch.
- [ ] Upload the HTML report and ZIP artifact even when the smoke test fails.
- [ ] Verify the artifact can be downloaded from the completed Actions run.

**Exit gate:** one successful branch run and one intentionally failing run both produce downloadable, correctly redacted artifacts.

### Phase 2 — Public user journeys

- [ ] Add Home, Search and Paper checks.
- [ ] Add mobile/tablet/desktop viewport coverage.
- [ ] Stabilise selectors and deterministic test data.
- [ ] Verify that tests do not create or mutate production records.

**Exit gate:** repeatable green run against the intended preview target, with useful evidence on a deliberate failure.

### Phase 3 — Authenticated journeys and isolated write regression

**Phase 3A — Use the existing account against the confirmed live URL**
- [x] Map the existing `Login_Name` and `Login_password` secrets into the test process as `E2E_USERNAME` and `E2E_PASSWORD`.
- [x] Establish the first successful login result and record the post-login destination: the retry authenticated and returned to `/upload`.
- [ ] Verify navigation between the authenticated Upload page and the user's own profile; verify direct `/profile` navigation resolves to the profile route.
- [x] Verify session persistence across reloads: the authenticated Upload page remained available after refresh. Cross-page navigation/logout remain pending.
- [ ] Verify logout and that a protected route returns to login afterwards.
- [ ] Verify expected handling of invalid credentials only after the first successful login baseline is established; avoid repeated attempts that could trigger account lockout/rate limits.
- [ ] Verify authenticated pages and account information in read-only mode.
- [ ] Exercise upload form validation, supported file formats, file count and size boundaries, preview/removal and rejection handling without submitting or creating records.

**Phase 3B — Only after discussion and approval**
- [ ] Confirm isolated database/storage and a deterministic cleanup method.
- [ ] Discuss any additional account, role or provider setup required.
- [ ] Enable successful upload, persistent writes and deletion only in the isolated QA environment.

**Exit gate:** Phase 3A passes using the one existing account without production data mutation. The first authentication run must produce a login/navigation result and a downloadable report. File validation tests must not create a paper or upload to production storage. Phase 3B remains blocked until its additional requirements are discussed and approved.

### Phase 4 — Production smoke and broader regression

- [ ] Add short production smoke after a confirmed deployment, including the agreed read-only authenticated checks where appropriate.
- [ ] Discuss and configure manual or scheduled regression against an isolated QA environment only if broader write testing is required.
- [ ] Add accessibility, performance and security checks with agreed baselines.
- [ ] Set artifact retention and review access.

**Exit gate:** production checks remain read-only; full authenticated and upload regression runs in isolation.

## 11. First implementation boundary

This documentation branch changes documentation only. It does not add Playwright, alter `package.json` or lockfiles, modify `.github/workflows/ci.yml`, change production settings, or perform live uploads.

The next implementation task should be a separate branch/PR after the lead approves:
- the Playwright dependency and exact version;
- the workflow file and trigger strategy;
- any additional environment URL, only if isolated write testing is later approved;
- any additional account or role, only if later tests demonstrably require it;
- the isolated test-data cleanup approach before enabling persistent writes.

## 12. Related project documentation

- [07-testing.md](07-testing.md) — existing manual test inventory and demo smoke test.
- [03-roles-permissions.md](03-roles-permissions.md) — route and action permissions.
- [04-data-contract.md](04-data-contract.md) — API and upload contract.
- [05-frontend.md](05-frontend.md) — screens and UI behaviour.
- [DEPLOYMENT.md](DEPLOYMENT.md) — production deployment and service settings.
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) — file ownership and repository structure.
- [AGENTS.md](../AGENTS.md) — repository rules.


## 13. Clarified live upload boundary and first authentication run

The first live authentication run is authorised to sign in with the existing QA account, inspect protected pages, navigate between them, reload, and log out. It must not submit the upload form or create, modify or delete any production record. Authentication and navigation are production-safe checks; they do not require a separate database or storage service.

Upload validation is split into two distinct scopes:

- **Allowed in the initial live suite:** inspect the upload form; validate required metadata; select safe local fixtures; test client-side type, count and size rules; test preview/removal; and verify rejection/recovery paths that do not create a paper or store a file. Do not send deliberately huge or malformed payloads to production if that could impose material load.
- **Separate approval gate:** a successful upload, even of a synthetic paper, creates a persistent production record and may store a file. It is not included in this approval to begin login/navigation testing. No production upload, cleanup or deletion is authorised by this plan update.

The documented upload limits are JPEG, PNG, WebP and PDF; 10 MB maximum per file; up to 10 images or one PDF; no multiple PDFs and no mixing images with a PDF. HEIC support may vary by browser. Keep format/size validation results separate from successful upload-processing results.

For evidence, keep screenshots and failure traces for the public read-only suite. The credential-entry authentication spec must not retain a trace because browser traces can capture form actions and request payloads; keep failure screenshots enabled with the credential fields visually redacted. Never attach authentication storage state or secret values to artifacts.


## 14. First live authentication baseline (30 December 2026)

The first production run reached the login form and, on its retry after the site displayed its server-waking state, successfully authenticated the existing QA account and reached the protected Upload page. The authenticated Upload page remained available after a refresh. The run did not complete the navigation/logout journey: the production account menu snapshot exposed Log out but did not expose the expected My profile menu item. The protected `/profile` route is present in the repository router and redirects to `/u/:nickname`; the next run checks this route directly while separately retaining a soft assertion for the missing menu item.

The first run was interrupted while the suite was being corrected and is not a completed report. Its artifact contains failure evidence from the partial run, not a final HTML report. The authentication failure context serialized entered form values. Treat that artifact as sensitive: delete it from the Actions run, rotate the QA account password, and update the `Login_password` repository secret. Do not share or retain that artifact.

**Authentication is now gated:** the workflow passes repository variable `E2E_AUTH_ENABLED` to the auth spec. Keep it unset/false until the QA password has been rotated, the old run artifact has been deleted, and the `Login_password` secret has been updated. Set `E2E_AUTH_ENABLED=true` only after those steps. The auth test runs once on desktop only, has no automatic retry (to avoid repeated sign-ins), allows for the production cold-start window, disables traces, blurs the username in its manual failure screenshot, and navigates to a blank page before Playwright creates any failure DOM snapshot.

The public smoke suite also exposed separate reliability issues: the paper-list check remained in its loading state, and the global response-redaction route could still be in flight when a test ended. The fixture now tears down routes with `page.unrouteAll({ behavior: 'ignoreErrors' })`; public list/search loading behaviour still needs a separate follow-up diagnosis. Do not interpret these partial-run failures as evidence that the production site is broken without a clean rerun.
