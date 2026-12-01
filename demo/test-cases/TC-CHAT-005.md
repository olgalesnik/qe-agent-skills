---
id: TC-CHAT-005
title: Parent turns chat off; every signed-in device is blocked within 60 seconds
verifies: [REQ-CHAT-004]
type: manual
kind: integration
---
## Preconditions

Child account signed in on a phone and a PC. Parent account linked.

## Steps

| # | Action | Expected |
| --- | --- | --- |
| 1 | Parent turns chat off in parental controls; start a timer | Change saved |
| 2 | Child sends a message from the PC every 10 seconds | Blocked no later than 60 seconds after step 1 |
| 3 | Child sends a message from the phone | Blocked |
| 4 | A friend sends the child a message | Not delivered |
