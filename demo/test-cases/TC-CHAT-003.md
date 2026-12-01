---
id: TC-CHAT-003
title: Every bracket pair follows the adjacency rule (full matrix)
verifies: [REQ-CHAT-003]
type: automated
kind: matrix
automation: demo/test/chat-eligibility.test.js
---
## Steps

| # | Action | Expected |
| --- | --- | --- |
| 1 | For all 36 ordered bracket pairs, check whether chat is allowed | Allowed exactly when the brackets are equal or adjacent |
| 2 | For every pair, swap sender and receiver | Same result both ways |
