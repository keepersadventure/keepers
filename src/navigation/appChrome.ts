export const APP_TAB_BAR_HEIGHT = 68;
export const APP_TAB_BAR_MIN_OFFSET = 10;

export const APP_TAB_ROOTS = [
  'Home',
  'Explore',
  'Create',
  'Community',
  'Profile',
] as const;

/** Full-screen media keeps its own close chrome. */
export const APP_CHROME_HIDDEN_ROUTES = ['GalleryViewer'] as const;

export type AppTabRoot = (typeof APP_TAB_ROOTS)[number];

export function isAppTabRoot(routeName: string | undefined): boolean {
  return (
    routeName === 'Main' ||
    (!!routeName && (APP_TAB_ROOTS as readonly string[]).includes(routeName))
  );
}

export function isAppChromeHidden(routeName: string | undefined): boolean {
  return (
    !!routeName &&
    (APP_CHROME_HIDDEN_ROUTES as readonly string[]).includes(routeName)
  );
}

export function appTabBarOffset(bottomInset: number): number {
  return APP_TAB_BAR_HEIGHT + Math.max(bottomInset, APP_TAB_BAR_MIN_OFFSET);
}
