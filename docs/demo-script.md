# 3-minute demo

Open the repo in Cursor (or Claude Code) after running the setup script. Have a terminal and the agent chat side by side. Reset first: `git checkout -- demo && git clean -fd demo`.

## 0:00 - The problem (20 seconds)

> "Requirements on safety-critical products need traceable tests. Doing that by hand is slow and drifts out of date. At my last company we turned it into AI agent skills the whole team used, and traceability work took a third of the time. That code belongs to them, so this is my own rebuild of the approach, on a fictional chat-safety example."

## 0:20 - Find the gaps (40 seconds)

```bash
npm run audit
```

Point at the report: 5 of 7 requirements have a test case, 3 of 7 have automation, 4 gaps. Call out `TC-CHAT-004`:

> "The test plan says this is automated, but no test exists in code. That's the kind of gap that gets past a release review."

Mention the baseline:

> "CI only fails on new gaps, so a team can turn this on today without fixing the backlog first. Coverage can only go up."

## 1:00 - Close one gap with the agent (90 seconds)

In the agent chat:

> Use requirement-to-tests on REQ-CHAT-005.

Show that it:
1. Reads the requirement and the code before proposing anything
2. Proposes cases covering each acceptance criterion: the next outgoing message is blocked, the next incoming message is blocked, and consent turned back on works again
3. **Stops and waits for approval.** Say: *"Nothing is written until a person approves. That guardrail matters most when the output feeds a regulated or safety process."*

Approve. It writes `TC-CHAT-007.md` (and others), adds tests named with the IDs, runs `npm test`, and re-runs the audit.

## 2:30 - Show the result (30 seconds)

```bash
npm run audit
```

REQ-CHAT-005 is gone from the gaps, and the report says to remove it from the baseline.

> "At Roblox scale I'd point this at Trust & Safety policies: each policy rule becomes a requirement with traced, automated tests, and a gate catches a policy change that ships with no test."

## Questions to expect

- **How do you know the generated tests are good?** A person reviews the proposal; each case maps to an acceptance criterion; critical requirements need a negative case; tests must run green in the same session. A next step is mutation testing: break the rule on purpose and check that the tests fail.
- **What if the agent is wrong?** It cannot write without approval. The audit and test suite catch bad links and broken tests. The rule file forbids weakening a failing test.
- **How did you get the team to adopt it?** Read-only skills first, one shared repo, one-command setup, changes through review, and time measured before and after.
