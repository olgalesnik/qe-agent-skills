// Chat eligibility rules for a fictional all-ages game platform (demo only).
// Each message is checked against the users' current state, so a change
// (consent revoked, age corrected) applies on the very next message.

export const BRACKETS = [
  { id: 'under-9', min: 0, max: 8 },
  { id: '9-12', min: 9, max: 12 },
  { id: '13-15', min: 13, max: 15 },
  { id: '16-17', min: 16, max: 17 },
  { id: '18-20', min: 18, max: 20 },
  { id: '21+', min: 21, max: Infinity },
];

/** Index of the bracket for an age (0 = under-9). Throws on an invalid age. */
export function bracketIndex(age) {
  if (!Number.isInteger(age) || age < 0) throw new RangeError(`invalid age: ${age}`);
  return BRACKETS.findIndex((b) => age >= b.min && age <= b.max);
}

export const bracketFor = (age) => BRACKETS[bracketIndex(age)].id;

/** Plain-language labels for the reason codes `canChat` returns. */
export const REASON_TEXT = {
  ok: 'Chat is allowed',
  'age-check-required': 'An age check is required first',
  'parental-consent-required': 'A parent has to allow chat',
  'age-brackets-not-consecutive': 'These ages are too far apart to chat',
};

/**
 * Can `sender` send a chat message to `receiver` right now?
 * A user is { ageChecked: boolean, age: number, parentalConsent?: boolean }.
 * Returns { allowed: boolean, reason: string }. `REASON_TEXT` has a sentence for each reason.
 */
export function canChat(sender, receiver) {
  for (const user of [sender, receiver]) {
    if (!user.ageChecked) return { allowed: false, reason: 'age-check-required' };
  }
  for (const user of [sender, receiver]) {
    if (bracketIndex(user.age) === 0 && !user.parentalConsent) {
      return { allowed: false, reason: 'parental-consent-required' };
    }
  }
  const gap = Math.abs(bracketIndex(sender.age) - bracketIndex(receiver.age));
  if (gap > 1) return { allowed: false, reason: 'age-brackets-not-consecutive' };
  return { allowed: true, reason: 'ok' };
}
