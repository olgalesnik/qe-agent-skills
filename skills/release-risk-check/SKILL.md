---
name: release-risk-check
description: Review the changes on a branch or in a release, map them to requirements and tests, flag risky changes that no test covers, and give options with trade-offs. Use when the user asks whether a branch or release is safe to ship, for a release risk assessment, a test plan for a change, or what to test before merging.
---

# Release risk check

Turn a diff into a short, evidence-based risk summary that helps the owner decide. You give the options; you do not make the ship decision.

## Gather

```bash
git log --oneline main..HEAD
git diff main...HEAD --stat
git diff main...HEAD
```

Use the release range instead of `main..HEAD` if the user gives one. Also run the test suite and the traceability audit (`npm test`, `npm run audit`) and note the results.

## Map each change

For every changed file or area:
1. **What behavior changed?** Read the diff, not just the file names.
2. **Which requirements does it touch?** Search requirement and test case files for the area and for function names in the diff.
3. **Which tests cover it?** Tests that import or call the changed code, and test cases linked to those requirements.
4. **Is the change covered?** Did a test change or get added alongside it? Does any existing test exercise the new branch of logic?

## Score

| | Low impact | High impact |
| --- | --- | --- |
| **Covered by tests** | Low | Medium |
| **Not covered** | Medium | **High** |

High impact always includes: safety and parental controls, privacy and personal data, authentication and permissions, payments, data migrations, and anything that is hard to roll back. A change in these areas with no covering test is High, whatever its size.

## Report

1. One line: "12 files changed; 2 high-risk changes not covered by tests."
2. A table, highest risk first:

| Change | Risk | Requirements | Covered by | Gap |
| --- | --- | --- | --- | --- |

3. For each high risk, options with trade-offs, for example:
   - add the missing test before merging (cost: time)
   - ship behind a feature flag, off by default, and turn it on for a small group first
   - ship with extra monitoring and an alert, and a rollback plan
   - hold the change for the next release
4. Your recommendation, labeled as a recommendation, with the one fact that would change it.

Read-only: do not edit code, tests or tickets as part of the check.
