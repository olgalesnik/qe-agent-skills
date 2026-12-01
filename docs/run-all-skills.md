# Run all five skills

About 20 minutes the first time. Commands go in the **PowerShell terminal**. Requests in quotes go in **Cursor's agent chat** (Ctrl+L, mode set to **Agent**).

## Once: set up

```powershell
cd C:\Projects\qe-agent-skills
powershell -ExecutionPolicy Bypass -File .\setup.ps1     # installs the skills into Cursor
git init
git add .
git commit -m "Initial commit"
git branch -M main
```

Restart Cursor and open the `C:\Projects\qe-agent-skills` folder. Git lets the release check see changes and lets you reset the demo.

To reset everything after a run: `git checkout main`, then `git checkout -- .` and `git clean -fd demo`.

---

## 1. traceability-audit: find the gaps

Terminal: `npm run audit`

Agent: **"Run the traceability audit and tell me what to fix first."**

Expect: 5 of 7 requirements covered, 3 of 7 automated, 4 gaps. REQ-CHAT-005 and REQ-CHAT-006 come first, and each gap gets a suggested fix. The agent changes nothing.

## 2. requirement-to-tests: close a gap

Agent: **"Use requirement-to-tests on REQ-CHAT-005."**

Expect: it reads the requirement and `demo/src/chat-eligibility.js`, proposes a table of test cases, and **stops for your approval**. Reply "yes" (or ask for changes). It then writes `demo/test-cases/TC-CHAT-007.md` (and more), adds tests to `demo/test/chat-eligibility.test.js`, runs them, and re-runs the audit.

Check in the terminal: `npm test`, then `npm run audit`. REQ-CHAT-005 is gone from the gaps, and the report says to remove it from `demo/known-gaps.json`.

Try next: REQ-CHAT-006, or **"Automate TC-CHAT-004."**

Commit before step 3, so the release check only sees the new change: `git add .` then `git commit -m "Cover REQ-CHAT-005"`.

## 3. release-risk-check: review a risky change

Terminal:

```powershell
git checkout -b feature/trusted-friends
node demo/changes/apply-risky-change.mjs
npm test
```

Note that **all tests still pass**. The change adds a "trusted friends" exception that lets users chat across any age bracket, and no test catches it.

Agent: **"Run release-risk-check on this branch."**

Expect: two changes found. The comment edit is low risk. The trusted-friends exception is **high risk**: it breaks REQ-CHAT-003 (adjacent brackets only), touches child safety, has no requirement, and has no test. You get options (add tests, put it behind a flag that's off, hold it) and a labeled recommendation, not a decision.

Undo: `git checkout -- .`, `git checkout main`, then `git branch -D feature/trusted-friends`.

## 4. triage-ci-failures: make sense of a red build

Agent: **"Triage the failures in demo/inputs/ci-run-failing.txt."**

The log is a sample from a fictional CI run: 7 failures, 3 commits since the last green run. Expect about 3 groups, not 7 separate problems:

| Group | Likely class | Evidence the agent should cite |
| --- | --- | --- |
| TC-CHAT-003, 004, 008: 17/18 boundary | Product bug | All fail at the 17/18 bracket edge; commit `5f20c11` changed max ages to exclusive |
| 3 session-store tests: `ECONNREFUSED 127.0.0.1:6379` | Environment | Redis isn't running in CI; fails in the setup hook before any test logic |
| Second-device sync within 60s | Flaky | Passed in 41.8s and 57.3s on the same commit, then timed out at 60s |

It should recommend quarantining the flaky test with an owner, not retrying it, and offer to draft a bug for the product bug.

## 5. write-bug-report: turn notes into a report

Agent: **"Write a bug report from demo/inputs/bug-notes.md."**

Expect a clean report with:
- A plain title, for example: [Parental controls] Chat stays on in an open browser tab after a parent turns it off
- **S1** severity (a child-safety control fails), linked to **REQ-CHAT-004**
- Numbered steps, expected vs actual, frequency 2 of 2, and environment (Pixel 7 app 2.41.0, Chrome 131)
- **Redacted** email, user ID and auth token, with a note saying so
- A suspected area marked as a guess: the open websocket session isn't re-checked after the setting changes

It shows the draft and does not file it anywhere unless you ask.

You can chain steps 4 and 5: **"Draft a bug report for the product bug you found."**

---

## Five-line summary for interviews

1. **Audit** finds what's untested, read-only, and gates CI with a baseline that only ratchets up.
2. **Requirement-to-tests** closes a gap, but only after a person approves.
3. **Release-risk-check** catches a dangerous change that every test passes.
4. **Triage** turns 7 red tests into 3 causes, each with an owner.
5. **Bug report** turns messy notes into a clear S1 report, with personal data removed.
