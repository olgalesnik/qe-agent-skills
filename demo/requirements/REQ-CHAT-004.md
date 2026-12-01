---
id: REQ-CHAT-004
title: A parent turning chat off applies on every device within 60 seconds
priority: high
area: parental-controls
---
## Requirement

When a parent turns chat off for a child account, the change applies to every device and session where the child is signed in, within 60 seconds.

## Acceptance criteria

- After the parent's change, the child cannot send messages from any signed-in device after at most 60 seconds.
- Messages already queued for delivery to the child after that point are not delivered.
