---
id: TC-CHAT-004
title: Exact age boundaries put users in the right bracket
verifies: [REQ-CHAT-003]
type: automated
kind: boundary
automation: demo/test/chat-eligibility.test.js
---
## Steps

| # | Action | Expected |
| --- | --- | --- |
| 1 | Ages 8 and 9, 12 and 13, 15 and 16, 17 and 18, 20 and 21 | Each pair lands in two adjacent brackets |
| 2 | Age 12 messages age 16 | Blocked, reason `age-brackets-not-consecutive` |
