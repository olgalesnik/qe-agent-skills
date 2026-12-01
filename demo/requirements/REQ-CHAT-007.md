---
id: REQ-CHAT-007
title: Age-check images are deleted after processing
priority: critical
area: privacy
---
## Requirement

Images and video captured for an age check are deleted as soon as the age estimate is produced. They are never written to logs or analytics.

## Acceptance criteria

- No age-check image or video remains in storage after the estimate is returned.
- Application logs and analytics events contain no image data or image URLs.
- A failed or abandoned age check also deletes any captured media.
