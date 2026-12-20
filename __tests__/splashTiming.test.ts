import {
  markSplashStarted,
  resetSplashTimingForTests,
  SPLASH_MIN_HOLD_MS,
  splashElapsedMs,
  splashRemainingHoldMs,
} from '../src/screens/auth/splashTiming';

describe('splash timing', () => {
  beforeEach(() => {
    resetSplashTimingForTests();
  });

  it('holds the splash for at least two seconds from first paint', () => {
    const started = markSplashStarted(1_000);
    expect(started).toBe(1_000);
    expect(splashElapsedMs(1_400)).toBe(400);
    expect(splashRemainingHoldMs(1_400)).toBe(SPLASH_MIN_HOLD_MS - 400);
    expect(splashRemainingHoldMs(3_000)).toBe(0);
  });

  it('does not restart the hold if splash remounts', () => {
    markSplashStarted(5_000);
    expect(markSplashStarted(5_800)).toBe(5_000);
    expect(splashRemainingHoldMs(6_200)).toBe(800);
  });
});
