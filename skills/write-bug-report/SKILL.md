---
name: write-bug-report
description: Turn rough notes, logs, screenshots or a failing test into a clear, reproducible bug report that a developer who was not in the conversation can act on. Use for "log this bug", "turn these notes into a ticket", "clean up this defect", a failing test that looks like a product problem, or when another skill finds a probable defect.
---

# Write a bug report

Write for a reader who has none of the context in this chat. They should be able to reproduce the problem, judge its impact, and know where to start, from the report alone.

## Gather

Collect from the user's notes, logs, failing test output, or the code:
- What happened, and what should have happened (name the requirement ID if there is one)
- The smallest set of steps that reproduces it
- Environment: build or commit, platform and device, account type or role, feature flags
- How often it happens (always, 3 of 10 runs, once)
- Evidence: the failing test name and assertion, log lines, request IDs

If a must-have is missing (steps, expected vs actual, environment), ask for it once, in one message. Do not invent steps you have not seen work.

## Protect data

Before writing anything, remove secrets and personal data: tokens, passwords, API keys, emails, real names, user IDs, IP addresses, and any image or media from age checks. Replace each with a placeholder such as `<user-id>` and say that you redacted it.

## Write

```markdown
**Title:** [Area] <what goes wrong> when <trigger>

**Severity:** S1 safety, privacy or data loss · S2 core feature broken, no workaround · S3 broken with workaround · S4 cosmetic
**Requirement:** REQ-... (or "none found")
**Environment:** build/commit, platform, device, account type, flags
**Frequency:** always | N of M runs | once

### Steps to reproduce
1. ...

### Expected
...

### Actual
...

### Evidence
- failing test, log excerpt (trimmed to the relevant lines), request IDs

### Notes
- suspected area (file or service), with the evidence for it, marked as a guess
- workaround, if any
```

Rules:
- One problem per report. Split reports that describe two.
- Title in plain words; no "doesn't work" or "broken".
- A safety or privacy issue affecting minors is S1 unless the user decides otherwise; say why.

## File (only after confirmation)

Show the draft first. Only when the user says to file it, create it with the tool they use (for example `gh issue create --title ... --body-file ...`, or a connected Jira tool). Report the link.
