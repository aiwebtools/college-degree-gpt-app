import { describe, expect, test } from 'bun:test';
import { COURSE_DOWNLOAD_LIMIT, COURSE_DOWNLOAD_WINDOW_MS, getCourseDownloadStatus } from './courseDownloads';

describe('course download pacing', () => {
  test('allows exactly three course downloads in a rolling 24-hour window', () => {
    const now = Date.UTC(2026, 11, 1, 12);
    const times = [now - 3000, now - 2000, now - 1000];
    const status = getCourseDownloadStatus(times, now);
    expect(COURSE_DOWNLOAD_LIMIT).toBe(3);
    expect(status.used).toBe(3);
    expect(status.remaining).toBe(0);
    expect(status.canDownload).toBe(false);
  });

  test('allows a fourth download once the oldest download is 24 hours old', () => {
    const now = Date.UTC(2026, 11, 2, 12);
    const oldest = now - COURSE_DOWNLOAD_WINDOW_MS;
    const status = getCourseDownloadStatus([oldest, now - 2000, now - 1000], now);
    expect(status.used).toBe(2);
    expect(status.remaining).toBe(1);
    expect(status.canDownload).toBe(true);
  });

  test('uses the oldest active download to calculate when the next download unlocks', () => {
    const now = Date.UTC(2026, 11, 1, 12);
    const oldest = now - 60_000;
    const status = getCourseDownloadStatus([now - 1000, oldest, now - 30_000], now);
    expect(status.nextAvailableAt).toBe(oldest + COURSE_DOWNLOAD_WINDOW_MS);
  });
});
