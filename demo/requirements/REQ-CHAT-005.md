---
id: REQ-CHAT-005
title: Revoking parental consent stops chat on the next message
priority: critical
area: parental-controls
---
## Requirement

When a parent revokes chat consent for an under-9 user, the next message the child sends or would receive is blocked.

## Acceptance criteria

- After consent is revoked, the child's next outgoing message is blocked.
- After consent is revoked, the next incoming message to the child is blocked.
- Turning consent back on lets chat work again, subject to every other chat rule.
