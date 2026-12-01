---
id: TC-CHAT-006
title: Age-check media is deleted and never logged
verifies: [REQ-CHAT-007]
type: manual
kind: privacy
---
## Steps

| # | Action | Expected |
| --- | --- | --- |
| 1 | Complete an age check; note the request ID | Estimate returned |
| 2 | Search media storage for the request ID | No image or video found |
| 3 | Search application logs and analytics events for the request ID | No image data or media URLs |
| 4 | Start an age check and close the app before it finishes | No media found for that request |
