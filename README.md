# qe-agent-skills

AI agent skills for quality engineering. They turn requirements into reviewed, traceable tests, audit coverage in CI, write bug reports, triage failing builds, and check release risk. A person approves every write.

The skills are plain `SKILL.md` files, so the same repo works in **Cursor** and **Claude Code**. A one-command setup links them into each tool, and a shared rule file sets the guardrails for every skill.

The `demo/` folder is a small fictional example: chat-safety rules for an all-ages game platform. It ships with four deliberate coverage gaps so you can watch the skills find and close them.

## Skills

| Skill | What it does | Writes? |
| --- | --- | --- |
| [`requirement-to-tests`](skills/requirement-to-tests/SKILL.md) | Reads a requirement, proposes positive, negative, boundary and state-change cases, then writes test case files and automated tests **after you approve** | Yes, after approval |
| [`traceability-audit`](skills/traceability-audit/SKILL.md) | Finds requirements with no tests, critical requirements with no automation, and "automated" test cases with no test in code; gates CI | No |
| [`write-bug-report`](skills/write-bug-report/SKILL.md) | Turns notes, logs or a failing test into a reproducible report, with personal data redacted | Only after approval |
| [`triage-ci-failures`](skills/triage-ci-failures/SKILL.md) | Groups failures by root cause; labels each group product bug, test bug, flaky or environment, with evidence | No |
| [`release-risk-check`](skills/release-risk-check/SKILL.md) | Maps a diff to requirements and tests, flags uncovered high-impact changes, and gives options | No |

Shared rule: [`rules/qe-guardrails.mdc`](rules/qe-guardrails.mdc). Confirm before writes, cite evidence, never weaken a test to go green, protect personal data, leave decisions to people.

## Quick start

Requires Node.js 18.18 or newer. No dependencies to install.

```bash
npm test             # automated tests for the demo and for the audit script
npm run audit        # traceability report -> reports/traceability.md
npm run audit:gate   # same, exits 1 on any gap not in demo/known-gaps.json (what CI runs)
```

Install the skills:

```bash
./setup.sh           # Cursor (macOS, Linux, Git Bash); add --claude for Claude Code, --all for both
.\setup.ps1          # Windows PowerShell; -Claude or -All
```

Then restart Cursor, or start a new Claude Code session.

## The demo

`demo/` holds 7 requirements (`demo/requirements`), 6 test cases (`demo/test-cases`), a small rules engine (`demo/src/chat-eligibility.js`) and its tests (`demo/test`).

Out of the box the audit reports:

| Gap | Why it matters |
| --- | --- |
| REQ-CHAT-005 has no test case | Revoking parental consent is untested |
| REQ-CHAT-006 has no test case | Age corrections are untested |
| TC-CHAT-004 is marked automated, but no test exists | The test plan claims coverage the code does not have |
| REQ-CHAT-007 (critical, privacy) has no automated test | Only a manual check guards media deletion |

Ask the agent: *"Use requirement-to-tests on REQ-CHAT-005."* It proposes cases and waits for approval. Once approved, it writes the test case files and tests, runs them, and re-runs the audit. The gap is gone, and the report tells you to remove it from the baseline. [docs/demo-script.md](docs/demo-script.md) has a 3-minute walkthrough, and [docs/run-all-skills.md](docs/run-all-skills.md) walks through all five skills with sample inputs in `demo/inputs/` and `demo/changes/`.

Reset the demo with `git checkout -- demo && git clean -fd demo`.

## How the traceability works

```
requirements/REQ-CHAT-005.md      id, title, priority, area
        ^ verifies: [REQ-CHAT-005]
test-cases/TC-CHAT-007.md         id, title, verifies, type: automated|manual
        ^ test name starts with the ID
test/chat-eligibility.test.js     test('TC-CHAT-007: ...')
```

No external system is needed. The same model maps onto Jira and Xray, TestRail, or GitHub Issues: the skills read and write through whatever tool the agent has connected (MCP server or CLI), and the confirmation rule still applies.

### The baseline ratchet

`demo/known-gaps.json` lists the gaps the team has accepted for now. CI fails only on gaps **not** in that list. Coverage can go up but never down, and adopting the gate on an existing project does not mean fixing everything on day one.

## Adopt this in your team

1. **Fork the repo and keep it shared.** Put it where the team reviews code, and change skills through pull requests like any other code.
2. **Run setup once per person.** The links point at the repo, so a `git pull` delivers updates.
3. **Start with the read-only skills.** `traceability-audit` and `triage-ci-failures` build trust because they change nothing.
4. **Point the audit at your layout.** Use `--root`, or adapt the front matter fields at the top of `audit.mjs`. Create a baseline from today's gaps, then turn on the gate.
5. **Measure.** Record a baseline before rollout and compare after a few weeks:

| Metric | How to measure |
| --- | --- |
| Time to cover a requirement with linked tests | Minutes per requirement, sampled before and after |
| Requirements with a test case / with automation | From `reports/traceability.json` |
| Proposal acceptance rate | Proposed test cases kept as-is or with small edits, out of all proposed |
| Escaped defects in covered areas | From your bug tracker, per release |
| Weekly active users of the skills | Ask, or count pull requests that mention a skill |

## Layout

```
skills/<name>/SKILL.md     one folder per skill (plus scripts/ when a skill needs code)
rules/qe-guardrails.mdc    shared guardrails, always on
demo/                      fictional requirements, test cases, code and tests
test/                      tests for the audit script
docs/demo-script.md        3-minute demo walkthrough
setup.sh, setup.ps1        link skills and rules into Cursor / Claude Code
.github/workflows/ci.yml   tests + traceability gate on every push and pull request
```

## License

MIT
