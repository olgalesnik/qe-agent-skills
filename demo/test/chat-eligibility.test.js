// Automated tests for the chat eligibility rules.
// Each test name starts with the test case ID it automates (demo/test-cases/TC-*.md),
// which is how the traceability audit links test cases to code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BRACKETS, canChat } from '../src/chat-eligibility.js';

const user = (age, extra = {}) => ({ ageChecked: true, age, parentalConsent: false, ...extra });

test('TC-CHAT-001: a user without an age check can neither send nor receive', () => {
  const unverified = user(14, { ageChecked: false });
  const verified = user(14);
  assert.deepEqual(canChat(unverified, verified), { allowed: false, reason: 'age-check-required' });
  assert.deepEqual(canChat(verified, unverified), { allowed: false, reason: 'age-check-required' });
});

test('TC-CHAT-002: under-9 chat follows parental consent', () => {
  assert.deepEqual(canChat(user(7), user(7)), { allowed: false, reason: 'parental-consent-required' });
  assert.equal(canChat(user(7, { parentalConsent: true }), user(7, { parentalConsent: true })).allowed, true);
  assert.equal(canChat(user(9), user(9)).allowed, true);
});

test('TC-CHAT-003: every bracket pair follows the adjacency rule (full matrix)', () => {
  // A representative age inside each bracket; under-9 users have consent so only adjacency is tested.
  const ages = BRACKETS.map((b) => b.min);
  for (let i = 0; i < ages.length; i++) {
    for (let j = 0; j < ages.length; j++) {
      const a = user(ages[i], { parentalConsent: true });
      const b = user(ages[j], { parentalConsent: true });
      const expected = Math.abs(i - j) <= 1;
      assert.equal(canChat(a, b).allowed, expected, `${BRACKETS[i].id} -> ${BRACKETS[j].id}`);
      assert.equal(canChat(b, a).allowed, expected, `${BRACKETS[j].id} -> ${BRACKETS[i].id} (swapped)`);
    }
  }
});
