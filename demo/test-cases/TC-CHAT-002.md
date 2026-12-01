---
id: TC-CHAT-002
title: Under-9 chat follows parental consent
verifies: [REQ-CHAT-002]
type: automated
kind: positive-and-negative
automation: demo/test/chat-eligibility.test.js
---
## Steps

| # | Action | Expected |
| --- | --- | --- |
| 1 | Age 7, no consent, messages another age-7 user | Blocked, reason `parental-consent-required` |
| 2 | Age 7, with consent, messages another age-7 user with consent | Allowed |
| 3 | Age 9, no consent, messages another age-9 user | Allowed |
