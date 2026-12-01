---
name: requirement-to-tests
description: Turn a requirement into reviewed, traceable test cases and, where it fits, automated tests. Use when the user gives a requirement ID or file and asks to "write tests for", "cover", "create test cases for", or "close the gap on" it, or when a traceability audit reports a requirement with no test case.
---

# Requirement to tests

Read one requirement, propose test cases, wait for the user to approve them, then write the test case files and any automated tests, and prove the result with the test suite and the traceability audit.

The requirement text is the source of truth. Never edit it. If the requirement is unclear, ask, or record the assumption in the proposal.

## Inputs

- A requirement ID (for example `REQ-CHAT-005`) or a path to its file. Requirements live in `requirements/*.md` with front matter `id`, `title`, `priority`, `area`.
- Optional: which kinds of tests the user wants (automated only, manual only, both).

## Workflow

### 1. Read before proposing

- Read the requirement file in full.
- Read the existing test cases that verify it (`grep -l "<REQ-ID>" test-cases/`) so you do not duplicate them.
- Read the code that implements the behavior and its existing tests, so automated tests use the real API. Find the code that decides the behavior, not just the code that passes it along.

### 2. Design the cases

Cover, for each acceptance criterion:

| Kind | Ask yourself |
| --- | --- |
| Positive | Does the allowed path work? |
| Negative | Is the forbidden path blocked, with the right reason? |
| Boundary | What happens exactly at each limit (ages, counts, timeouts)? |
| State change | Does a change (consent revoked, setting updated, age corrected) apply when the requirement says it should? |
| Symmetry and order | Does the rule hold both ways and in any order? |
| Integration | Does it hold across devices, sessions, services, or after a delay? These usually need a manual or integration test. |

Rules:
- A `critical` requirement gets at least one negative case and at least one automated case.
- Safety and privacy requirements are never covered only by happy-path cases.
- Prefer one matrix test over many near-identical cases when the rule is a table.

### 3. Propose and STOP

Show a table and wait for an explicit yes:

| New ID | Title | Kind | Type (automated / manual) | Acceptance criterion it covers |
| --- | --- | --- | --- | --- |

Below it, list open questions and assumptions. Do not create or change any file until the user approves. Apply their edits to the proposal before writing.

### 4. Write (only after approval)

- Pick the next free ID in the same series (`ls test-cases/`).
- One file per test case in `test-cases/`, using this shape:

```markdown
---
id: TC-AREA-NNN
title: <what is checked, in plain words>
verifies: [REQ-ID]
type: automated | manual
kind: positive | negative | boundary | state-change | matrix | integration | privacy
automation: <path to the test file, automated only>
---
## Preconditions        (only when needed)

## Steps

| # | Action | Expected |
| --- | --- | --- |
| 1 | ... | ... |
```

- For each automated case, add a test whose name **starts with the test case ID**, for example `test('TC-CHAT-007: revoked consent blocks the next outgoing message', ...)`. The audit links code to test cases by that prefix.
- Match the style of the existing test file. Do not change production code. If a test fails because the code is wrong, stop and report it as a probable defect (use the `write-bug-report` skill); do not weaken the test.

### 5. Prove it

Run, in this order, and show the output:
1. The test file you touched (for example `node --test demo/test/`).
2. The traceability audit (`npm run audit`). The requirement's gap should be gone.

### 6. Report

- The files created, the cases and the criterion each covers.
- Test results and the audit result before and after.
- Open questions that remain.
- If the requirement's gap was listed in a baseline file (`known-gaps.json`), tell the user to remove that entry.
