# Live browser QA

- **Branch:** chore/qa-live-browser-tests
- **Purpose:** Run isolated Playwright checks against the deployed PascoBooks site without starting the local app or changing its existing Vitest/CI setup.
- **Coverage:** Guest Home, Search and school selection, opening and refreshing a public paper, the guest Upload sign-in gate, and viewport overflow at desktop, 360 px and 390 px.
- **Workflow:** .github/workflows/live-qa.yml runs on pushes to this branch and uploads the HTML report as a GitHub Actions artifact for 14 days.
- **Safety:** Tests do not sign in, create accounts, upload, vote, report or delete. Screenshots, video and traces are disabled to avoid storing students' paper content or personal details.
- **Scope:** Fork-only QA experiment. It does not change client/server source, their manifests, or the existing CI workflow.
