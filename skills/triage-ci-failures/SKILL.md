---
name: triage-ci-failures
description: Group the failures from a test run or CI log by root cause and classify each group as product bug, test bug, flaky test, or environment problem, with evidence and an owner. Use when the user shares a failing CI run, test output or log and asks why it failed, to triage failures, to find flaky tests, or to summarize a red build.
---

# Triage CI failures

Many failures usually come from a few causes. Find those causes, prove each one with evidence, and say who should act. Never recommend "just retry".

## Inputs

A test output file or CI log (node:test / TAP, JUnit XML, Jest, Playwright, pytest, or plain console output), or a command that reproduces the run. Optionally the previous green run for comparison.

## Workflow

### 1. Extract failures

For each failing test, record: test name and file, the error message, the first stack frame in project code, and the duration.

### 2. Group by signature

Normalize each error before comparing: replace numbers, IDs, timestamps, temp paths and memory addresses with placeholders. Failures with the same normalized message and the same first project frame are one group.

### 3. Classify each group

| Class | Typical evidence |
| --- | --- |
| Product bug | A real assertion on behavior fails the same way every run; recent change to the code under test |
| Test bug | Wrong expectation or setup; the test changed recently; it fails before reaching the code under test |
| Flaky | Passes and fails on the same commit; timing words (timeout, race, eventually); depends on order or shared state |
| Environment | Network, DNS, disk, missing secret, service unavailable, version mismatch; many unrelated tests fail at once |

To confirm a suspected flaky test, rerun only that test several times (for example `node --test --test-name-pattern="<name>"` five times) and report the pass rate. Ask first if a rerun is slow or costs money.

### 4. Check the diff

`git log --oneline -10` and `git diff <last green>..HEAD --stat` tell you whether a group lines up with a recent change. Name the commit when it does.

### 5. Report

| Group | Tests | Class | Confidence | Evidence | Suggested owner | Next action |
| --- | --- | --- | --- | --- | --- | --- |

- Lead with the count: "14 failures, 3 causes."
- Confidence is high only when the evidence is direct (reproduced, or a matching recent change).
- For a product bug, offer to draft it with the `write-bug-report` skill.
- For a flaky test, recommend quarantine with an owner and a fix-by date, not deletion and not silent retries.
- Never edit tests or code during triage. Fixes are a separate, confirmed step.
