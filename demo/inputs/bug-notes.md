rough notes from exploratory testing, Fri afternoon - NOT a bug report yet

- test acct: maya.tester+kid7@example.com (user id 88412093), parent acct linked
- phone (Pixel 7, app 2.41.0) + laptop browser (Chrome 131) both signed in as the kid
- parent turned chat OFF from parent dashboard at ~3:14pm
- kid on laptop could still send msgs!! sent 4 more msgs, last one at ~3:16:30
- phone blocked right away tho, says "Chat is turned off by your parent"
- after refreshing laptop tab it was blocked
- tried again: same thing, laptop kept working ~2.5 min until refresh. 2 of 2 tries
- the friend (age 8, other test acct) RECEIVED the msgs from the laptop
- devtools showed websocket still open, request header had auth token eyJhbGciOiJIUzI1NiJ9.fake-demo-token.abc123
- req id for the setting change: 7f3c-91aa-demo
- pretty sure this is the 60 sec thing in the chat requirements
