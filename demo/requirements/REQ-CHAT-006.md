---
id: REQ-CHAT-006
title: A corrected age moves the user to the new bracket on the next message
priority: high
area: chat-eligibility
---
## Requirement

When a user's age is corrected (by appeal, ID check, or a parent), chat rules use the new bracket starting with the next message.

## Acceptance criteria

- A conversation that was allowed under the old age is blocked on the next message if the new brackets are not adjacent.
- A conversation that was blocked under the old age is allowed on the next message if the new brackets are adjacent.
- A correction into the under-9 bracket applies the parental-consent rule from REQ-CHAT-002.
