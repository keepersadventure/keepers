export const SPLASH_MIN_HOLD_MS = 2000;
export const SPLASH_EXIT_MS = 420;

let splashStartedAt: number | null = null;

export function markSplashStarted(now = Date.now()): number {
  if (splashStartedAt == null) {
    splashStartedAt = now;
  }
  return splashStartedAt;
}

export function splashElapsedMs(now = Date.now()): number {
  return now - markSplashStarted(now);
}

export function splashRemainingHoldMs(now = Date.now()): number {
  return Math.max(0, SPLASH_MIN_HOLD_MS - splashElapsedMs(now));
}

export function resetSplashTimingForTests(): void {
  splashStartedAt = null;
}
