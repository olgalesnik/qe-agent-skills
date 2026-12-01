---
name: traceability-audit
description: Read-only audit of how well requirements are covered by test cases and automated tests, with a report and an optional CI gate. Use when the user asks to check coverage, find untested requirements, audit traceability, prepare a release-readiness check, or explain why the traceability gate failed.
---

# Traceability audit

Check every requirement for test cases, every test case for a real requirement, and every "automated" test case for a test in code. Report the gaps, ranked, with the skill or action that closes each one.

This skill is **read-only**. Do not edit requirements, test cases, tests, or the baseline. Offer fixes as next steps.

## Run it

```bash
node <this skill>/scripts/audit.mjs --root <folder> [--out reports] [--baseline <folder>/known-gaps.json] [--gate]
```

In this repo: `npm run audit` (report) or `npm run audit:gate` (exit 1 on new gaps, for CI).

The folder must contain `requirements/*.md`, `test-cases/*.md`, and `test/` with automated tests. Front matter fields are listed at the top of `scripts/audit.mjs`.

## Rules

| Rule | Severity | Means |
| --- | --- | --- |
| `no-test-case` | critical | A requirement no test case verifies |
| `critical-not-automated` | high | A critical requirement with no automated test that exists in code |
| `automation-missing` | high | A test case marked automated, but no test name starts with its ID |
| `unknown-requirement` | high | A test case verifies a requirement ID that has no file (renamed or deleted requirement) |
| `missing-field` | high | Required front matter is missing |
| `no-steps` | medium | A manual test case has no steps table |

## The baseline (ratchet)

`known-gaps.json` lists gaps the team has accepted for now. With `--gate`, only gaps **not** in the baseline fail the build, so coverage can go up but never down. When a baseline gap is fixed, the report says so; remove it from the file in the same change.

## Report back

1. Coverage in one line: "5 of 7 requirements have a test case; 3 of 7 have an automated test."
2. The new gaps first, then the baseline gaps, highest severity first.
3. For each gap, the next action:
   - `no-test-case`, `critical-not-automated` → the `requirement-to-tests` skill
   - `automation-missing` → write the test, or change the test case to `type: manual` if automation is not planned
   - `unknown-requirement` → find the renamed requirement, or retire the test case
4. Do not call a release "ready". Give the facts and the options; the owner decides.
