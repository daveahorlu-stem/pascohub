# Live browser QA

- **Branch:** chore/qa-live-browser-tests
- **Purpose:** Run isolated Playwright checks against the deployed PascoBooks site without starting the local app or changing its existing Vitest/client/server CI setup.
- **Coverage:** Guest Home, Search and school selection, opening a public paper directly and refreshing it, the guest Upload sign-in gate, and viewport overflow at desktop, 360 px and 390 px.
- **Workflow:** .github/workflows/live-qa.yml runs independently on pushes to this branch and uploads the HTML report, failure screenshots and failure traces as a GitHub Actions artifact for 14 days.
- **Safety:** Tests do not sign in, create accounts, upload, vote, report or delete. Cloudinary media is blocked; paper API responses have uploader nicknames and media URLs redacted; paper images are hidden from evidence.
- **Scope:** Fork-only QA experiment. It does not change client/server source, their manifests, or the existing client/server CI workflow.
