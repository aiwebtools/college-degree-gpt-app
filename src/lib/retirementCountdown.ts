export const CHATGPT_RETIREMENT_AT = Date.UTC(2026, 11, 10, 23, 59, 59, 999);

export interface RetirementTimeLeft {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getRetirementTimeLeft(now = Date.now()): RetirementTimeLeft {
  const remaining = Math.max(0, CHATGPT_RETIREMENT_AT - now);
  const totalSeconds = Math.floor(remaining / 1000);

  return {
    expired: remaining <= 0,
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}
