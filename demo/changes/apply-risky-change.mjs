// Demo helper: makes a code change on the current branch for the release-risk-check skill to review.
// Run on a new branch:  git checkout -b feature/trusted-friends  &&  node demo/changes/apply-risky-change.mjs
// Undo:                 git checkout main  &&  git branch -D feature/trusted-friends
import fs from 'node:fs';

const file = new URL('../src/chat-eligibility.js', import.meta.url);
let src = fs.readFileSync(file, 'utf8');
if (src.includes('trustedFriends')) {
  console.log('Change already applied.');
  process.exit(0);
}

// 1. Risky: a new exception to the age-bracket rule, with no requirement and no test.
src = src.replace(
  "  const gap = Math.abs(bracketIndex(sender.age) - bracketIndex(receiver.age));",
  [
    "  // Trusted friends: users who added each other as trusted can chat across brackets.",
    "  if (sender.trustedFriends?.includes(receiver.id) && receiver.trustedFriends?.includes(sender.id)) {",
    "    return { allowed: true, reason: 'trusted-friend' };",
    "  }",
    "  const gap = Math.abs(bracketIndex(sender.age) - bracketIndex(receiver.age));",
  ].join('\n'),
);

// 2. Low risk: a wording change in a comment.
src = src.replace('(demo only)', '(demo only, not a real product)');

fs.writeFileSync(file, src);
console.log('Applied: trusted-friends exception + a comment change in demo/src/chat-eligibility.js');
console.log('Now ask the agent: "Run release-risk-check on this branch."');
