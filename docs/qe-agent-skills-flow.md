# How a requirement becomes a traced test

The skills are plain `SKILL.md` files plus one shared rule file, so the same repo works in Cursor and Claude Code. This document follows one path through them. A person asks for tests on a requirement. The agent reads the requirement and the code, proposes cases, and waits. After an explicit yes it writes the test cases and the automated tests, then proves the links by running the tests and the audit. CI keeps those links from slipping: the build fails on a gap the team has not already accepted.

## The coverage chain

The audit needs no external test-management system. It reads three artifacts in the tree and checks two links between them. The same shape maps onto Jira and Xray, TestRail, or GitHub Issues when the agent has that tool connected. The approval rule still applies there.

**Figure 1.** *The three artifacts, shown on the demo's consent requirement after the gap is closed.*

| 1 · Requirement | → | 2 · Test case | → | 3 · Code |
| --- | --- | --- | --- | --- |
| `demo/requirements/REQ-CHAT-005.md` | | `demo/test-cases/TC-CHAT-007.md` | | `demo/test/chat-eligibility.test.js` |
| id, title, priority, area | | `verifies: [REQ-CHAT-005]` | | test name starts with `TC-CHAT-007` |

> **How a link counts.** A requirement is covered when a test case lists its ID in `verifies`. It is automated when that case has `type: automated` and a test under `test/` has a name that starts with the case ID. A manual case is checked for a steps table instead of a code name.

The example above is the chain for REQ-CHAT-005, "Revoking parental consent stops chat on the next message." As the demo ships, that requirement has no test case, so the second and third files do not exist yet. Closing the gap creates them. The next free test-case ID in the demo is TC-CHAT-007.

REQ-CHAT-005 is critical and sits in parental controls. A proposal has to cover its three acceptance criteria:

| Acceptance criterion on REQ-CHAT-005 | The case has to show |
| --- | --- |
| After consent is revoked, the child's next outgoing message is blocked. | The next send is blocked. |
| After consent is revoked, the next incoming message to the child is blocked. | The next message to the child is blocked. |
| Turning consent back on lets chat work again, subject to every other chat rule. | Chat works again, and the other rules still apply. |

When a requirement is unclear, the agent asks, or it records the assumption in the proposal. The requirement file stays as written.

## Closing a gap

This is the `requirement-to-tests` skill, which is the path the audit recommends for a requirement with no test case and for a critical requirement with no automation.

**Figure 2.** *From a named requirement to a CI gate that fails only on new gaps.*

| # | Stage | Who acts | What happens |
| --- | --- | --- | --- |
| 1 | **Ask** | Person | Names one requirement. In the demo: *use requirement-to-tests on REQ-CHAT-005*. |
| 2 | **Read** | Agent | Reads that requirement, every test case that already verifies it, and the code that decides the behavior. |
| 3 | **Design** | Agent | Each acceptance criterion gets a case. A critical requirement also gets a negative case and an automated case. |
| 4 | **Approve** | **Person decides** | The agent shows the proposal and waits. Files are written after an explicit yes, with the person's edits applied first. |
| 5 | **Write** | Agent | One test-case file per approved case. Each automated test name starts with the case ID. Production code is left unchanged. |
| 6 | **Prove** | Agent | Runs the tests it touched, then the traceability audit, and shows both results. |
| 7 | **Baseline** | Person | If that gap is listed in `known-gaps.json`, remove the entry in the same change. The report names the key. |
| 8 | **Gate** | CI | On every push and pull request, CI runs the tests and the gate. A gap absent from the baseline fails the build. |

## How the stages work

### Steps 1–3 · Read and design

The requirement text is the source of truth, and the agent leaves that file unchanged. It searches existing test cases for the requirement ID so a new proposal does not duplicate them. It reads the code that decides the behavior, which in the demo is `demo/src/chat-eligibility.js`, so an automated test calls the real API.

Cases are chosen per acceptance criterion. The kinds are positive, negative, boundary, state change, symmetry and order, and integration. A critical requirement gets at least one negative case and at least one automated case. Safety and privacy requirements get more than a happy path. When the rule is a table, one matrix case is preferred over many near-copies. For REQ-CHAT-005, that work is the three rows in the table above.

### Step 4 · Approval

The proposal is a table: new ID, title, kind, automated or manual, and the acceptance criterion the case covers. Under the table, the agent lists assumptions and open questions. Creating or changing a file waits for an explicit yes. Edits the person makes to that table are applied before anything is written. Audits, triage, and release-risk checks stay read-only and offer a fix as a separate step.

### Step 5 · Write

IDs continue the series already in `test-cases/`. Each case is one markdown file with front matter `id`, `title`, `verifies`, `type`, and `kind`, plus a steps table when the case needs one. An automated case also records the path of the test file. The new test follows the style of the existing test file, and its name starts with the case ID, because that prefix is the link the audit reads.

Production code stays as it is. When a new test fails because the product behavior is wrong, the agent stops and reports a probable defect through `write-bug-report`. The test stays as written, and a green result comes from a product fix or an honest test fix.

### Steps 6–8 · Prove, baseline, and the gate

Prove runs in a fixed order. First the test file that was touched, for example `node --test demo/test/`. Then `npm run audit`. The report should show the requirement's gap gone. The agent reports the files it created, the criterion each case covers, the test and audit results, and any question still open.

The baseline file `demo/known-gaps.json` lists gap keys the team has accepted for now. A key looks like `no-test-case:REQ-CHAT-005`. When a listed gap is fixed, the report says so. Removing that entry in the same change lets a later regression of the same gap fail the build.

## What the audit reports

`traceability-audit` is read-only. It checks every requirement for test cases, every test case for a real requirement, and every automated case for a test in code. It ranks the gaps and names the skill or action that closes each one. The report gives the facts. The owner decides whether a release is ready.

Out of the box the demo has 7 requirements and 6 test cases. The audit reports 5 of 7 requirements with a test case, 3 of 7 with an automated test in code, and 4 gaps. All 4 are in the baseline, so the gate passes on a clean checkout.

| Rule | Severity | What it means | What closes it |
| --- | --- | --- | --- |
| `no-test-case` | **Critical** | No test case verifies the requirement. | `requirement-to-tests` |
| `critical-not-automated` | **High** | A critical requirement has no automated test that exists in code. | `requirement-to-tests` |
| `automation-missing` | **High** | The case says automated, and no test name starts with its ID. | Write the test, or set the case to manual. |
| `unknown-requirement` | **High** | The case verifies an ID with no requirement file. | Retarget the case, or retire it. |
| `missing-field` | **High** | Required front matter is missing. | Add the missing field. |
| `no-steps` | **Medium** | A manual case has no steps table. | Add the steps table. |

The four accepted keys, and why they are gaps:

- `no-test-case:REQ-CHAT-005`: revoking parental consent has no test case.
- `no-test-case:REQ-CHAT-006`: a corrected age has no test case.
- `automation-missing:TC-CHAT-004`: the age-boundary case is marked automated, and no test name starts with TC-CHAT-004. The plan claims coverage the code does not have.
- `critical-not-automated:REQ-CHAT-007`: deleting age-check media is critical and privacy-related, and only a manual check guards it.

## The CI gate

`npm run audit` writes `reports/traceability.md` and a JSON twin. `npm run audit:gate` runs the same check and exits 1 when any current gap is missing from the baseline. Coverage can go up. A new gap fails the build, so a team can turn the gate on before the backlog is cleared.

**Figure 3.** *Three outcomes when the gate compares the audit with `known-gaps.json`.*

| The gap is... | Result |
| --- | --- |
| **In the baseline** | The build passes. The report lists the gap as accepted. |
| **Not in the baseline** | The build fails. `audit:gate` exits 1 and names the new gap. |
| **Listed, and now fixed** | The report names the key and says to remove it from `known-gaps.json`. |

On every push and pull request, `.github/workflows/ci.yml` runs the test suite, then the gate, and uploads the reports folder even when the gate fails. Reset the demo with `git checkout -- demo` and `git clean -fd demo`.

## When the path branches

The main path is covering a requirement. Three other skills sit on the side of that path. Two of them write nothing. The bug report writes only after the same approval the test cases require.

| What you see | Skill | What happens |
| --- | --- | --- |
| A new test fails because the product behavior is wrong. | `write-bug-report` | A reproducible report, written after approval. Personal data is redacted first. |
| A red CI log or a failing test run. | `triage-ci-failures` | Failures grouped by cause: product bug, test bug, flaky, or environment. Read-only. |
| A branch or a release to judge. | `release-risk-check` | The diff mapped to requirements and tests, with options. The owner decides. Read-only. |
| A requirement with no case, or a critical one with no automation. | `requirement-to-tests` | The path in Figure 2. The audit points here for those two rules. |

## Guardrails on every stage

`rules/qe-guardrails.mdc` is always on, for every skill.

- A write waits for an explicit yes. The agent shows the file, ticket, pull request, or page first.
- Every finding cites something checkable: a file and line, a test name, a log line, or a command and its output. A guess is labeled as a guess.
- A test, suite, or gate is reported as passing only after it has been run in that session.
- A failing test stays failing. A mismatch between the requirement and the code is a finding.
- Safety, parental controls, privacy, and security keep their priority unless a named person decides otherwise.
- Secrets and personal data stay out of prompts, reports, and tickets. Tests use synthetic data.
- Ship, no-ship, and priority decisions come with the facts, the options, the trade-offs, and a labeled recommendation. The owner decides.

## Run it on the demo

This is the same path as Figure 2, as commands. Reset first with `git checkout -- demo` and `git clean -fd demo` so the four baseline gaps are back.

| Step | What you run or do | What you should see |
| --- | --- | --- |
| 1 | `npm run audit` | 4 gaps, all marked baseline. The gate would pass. |
| 2 | Ask for requirement-to-tests on REQ-CHAT-005, then say yes | New test-case files from TC-CHAT-007, and tests named with those IDs. |
| 3 | `npm test` | The new tests pass. A failure here is a defect report, and the test stays. |
| 4 | `npm run audit` | REQ-CHAT-005 is gone. The report names the baseline key to remove. |
| 5 | Delete that key from `known-gaps.json` | The baseline matches the tree. |
| 6 | `npm run audit:gate` | Exit 0. A later regression of that gap fails the build. |

## Where to look

| Path | Role in the flow |
| --- | --- |
| `skills/requirement-to-tests/SKILL.md` | Steps 1–6. Propose, wait, write, prove. |
| `skills/traceability-audit/` | Read-only audit. `scripts/audit.mjs` checks the three links. |
| `rules/qe-guardrails.mdc` | Shared rules, always on: approval, evidence, data, the bar. |
| `demo/known-gaps.json` | Accepted gap keys. The gate fails on every other gap. |
| `package.json` | `npm test`, `npm run audit`, `npm run audit:gate`. |
| `.github/workflows/ci.yml` | On push and pull request: tests, then the gate, then the report artifact. |

Install the skills with `setup.ps1` on Windows, or `setup.sh` on macOS, Linux, and Git Bash. The links point at this repo, so a later pull delivers updates. A three-minute walkthrough of the demo is in [demo-script.md](demo-script.md), and all five skills are in [run-all-skills.md](run-all-skills.md).

## Decisions a person keeps

The flow prepares four decisions and stops at each one. The agent brings the evidence. The person chooses.

| Moment | The person decides |
| --- | --- |
| The proposal | Which cases to keep, edit, or drop before any file is written. |
| A new test fails | Whether the product is wrong, or the test is. |
| The baseline | That a gap is truly fixed, by removing its key. |
| A release | Ship, hold, flag the change, or add the missing test. The risk check only lays out the options. |
