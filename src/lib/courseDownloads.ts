export const COURSE_DOWNLOAD_LIMIT = 3;
export const COURSE_DOWNLOAD_WINDOW_MS = 24 * 60 * 60 * 1000;
export const COURSE_AGREEMENT_KEY = 'college-degree-gpt-course-agreement-v1';
export const COURSE_DOWNLOADS_KEY = 'college-degree-gpt-course-downloads-v1';

export interface CourseDownloadStatus {
  timestamps: number[];
  used: number;
  remaining: number;
  canDownload: boolean;
  nextAvailableAt: number | null;
}

let fallbackTimes: number[] = [];
let fallbackAgreement = false;

export function getCourseDownloadStatus(times: number[], now = Date.now()): CourseDownloadStatus {
  const timestamps = times
    .filter((time) => Number.isFinite(time) && time <= now && now - time < COURSE_DOWNLOAD_WINDOW_MS)
    .sort((a, b) => a - b);
  const used = timestamps.length;

  return {
    timestamps,
    used,
    remaining: Math.max(0, COURSE_DOWNLOAD_LIMIT - used),
    canDownload: used < COURSE_DOWNLOAD_LIMIT,
    nextAvailableAt: used >= COURSE_DOWNLOAD_LIMIT ? timestamps[0] + COURSE_DOWNLOAD_WINDOW_MS : null,
  };
}

export function readCourseDownloadTimes(now = Date.now()): number[] {
  try {
    const stored = JSON.parse(window.localStorage.getItem(COURSE_DOWNLOADS_KEY) || '[]');
    const times = Array.isArray(stored) ? stored.filter((time) => typeof time === 'number') : [];
    fallbackTimes = getCourseDownloadStatus(times, now).timestamps;
  } catch {
    // Storage can be unavailable in private or embedded browsers; keep a session-only fallback.
  }
  return [...fallbackTimes];
}

export function hasAcceptedCourseAgreement(): boolean {
  try {
    return window.localStorage.getItem(COURSE_AGREEMENT_KEY) === 'accepted';
  } catch {
    return fallbackAgreement;
  }
}

export function acceptCourseAgreement(): void {
  fallbackAgreement = true;
  try {
    window.localStorage.setItem(COURSE_AGREEMENT_KEY, 'accepted');
  } catch {
    // The session fallback still avoids repeatedly blocking the learner.
  }
}

export function recordCourseDownload(now = Date.now()): CourseDownloadStatus {
  const status = getCourseDownloadStatus([...readCourseDownloadTimes(now), now], now);
  fallbackTimes = status.timestamps;
  try {
    window.localStorage.setItem(COURSE_DOWNLOADS_KEY, JSON.stringify(status.timestamps));
  } catch {
    // Keep the in-memory record when persistent storage is unavailable.
  }
  return status;
}
