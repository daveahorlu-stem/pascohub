# QA target configuration recorded (2026-12-30)

Branch `docs/qa-automation-plan` · Issue: PR #1 · Agent: ChatGPT

- Set the initial Playwright target to the user-supplied production URL `https://pascohub.vercel.app`.
- Mapped the existing GitHub Actions secret names `Login_Name` and `Login_password` to runtime variables `E2E_USERNAME` and `E2E_PASSWORD`.
- The first production run is restricted to anonymous, read-only public-page checks. No login, upload, write, or destructive test is enabled against production.
- Secret values were not requested, read, or committed.

**Next gate**
- Add Playwright and the CI workflow only after explicit lead approval for the dependency and `.github/workflows/` changes.
- Enable authenticated tests and successful upload only against an isolated QA/staging environment.
