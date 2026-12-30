# QA automation plan documented (2026-12-30)

Branch `docs/qa-automation-plan` · Issue: None · Agent: ChatGPT

- Added `docs/09-qa-automation.md` with the staged browser QA and reporting plan.
- Defined secret handling, authenticated upload boundaries, test inventory and rollout gates.
- No application code, dependencies, workflow files or production data were changed.

**Gotchas**
- Upload submission is reserved for an isolated QA environment; production checks remain read-only.
- Workflow secret names must be matched to the existing GitHub secrets without exposing values.
