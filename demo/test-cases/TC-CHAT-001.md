---
id: TC-CHAT-001
title: A user without an age check can neither send nor receive
verifies: [REQ-CHAT-001]
type: automated
kind: negative
automation: demo/test/chat-eligibility.test.js
---
## Steps

| # | Action | Expected |
| --- | --- | --- |
| 1 | Unverified user A messages verified user B (same bracket) | Blocked, reason `age-check-required` |
| 2 | Verified user B messages unverified user A | Blocked, reason `age-check-required` |
