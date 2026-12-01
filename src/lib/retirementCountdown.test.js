import { describe, expect, test } from 'bun:test';
import { CHATGPT_RETIREMENT_AT, getRetirementTimeLeft } from './retirementCountdown';

describe('ChatGPT version retirement countdown', () => {
  test('uses December 10, 2026 at 11:59:59.999 PM UTC for everyone', () => {
    expect(CHATGPT_RETIREMENT_AT).toBe(Date.UTC(2026, 11, 10, 23, 59, 59, 999));
  });

  test('shows one exact day remaining at the same time on December 9', () => {
    const status = getRetirementTimeLeft(Date.UTC(2026, 11, 9, 23, 59, 59, 999));
    expect(status).toEqual({ expired: false, days: 1, hours: 0, minutes: 0, seconds: 0 });
  });

  test('marks the ChatGPT version retired after the deadline', () => {
    expect(getRetirementTimeLeft(CHATGPT_RETIREMENT_AT + 1).expired).toBe(true);
  });
});
