/**
 * Central Keepers Adventures brand asset registry.
 * Archive lockup: light = white mark, dark = black mark.
 */

export type BrandVariant = 'complete' | 'emblem' | 'wordmark';
export type BrandTone = 'light' | 'dark';

/** width / height from brand-meta.json (archive artwork). */
export const BRAND_ASPECT: Record<BrandVariant, number> = {
  complete: 4.0115,
  emblem: 1,
  wordmark: 4.0115,
};

export const BRAND_SOURCES = {
  complete: {
    light: require('../../assets/brand/logo-light.png'),
    dark: require('../../assets/brand/logo-dark.png'),
  },
  emblem: {
    light: require('../../assets/brand/app-icon.png'),
    dark: require('../../assets/brand/app-icon.png'),
  },
  wordmark: {
    light: require('../../assets/brand/logo-light.png'),
    dark: require('../../assets/brand/logo-dark.png'),
  },
} as const;

/** Height in px for BrandLogo size tokens, by variant. */
export const BRAND_HEIGHT: Record<
  BrandVariant,
  Record<'sm' | 'md' | 'lg', number>
> = {
  complete: {sm: 32, md: 48, lg: 64},
  emblem: {sm: 28, md: 40, lg: 64},
  wordmark: {sm: 22, md: 28, lg: 36},
};

export const BRAND_ALT = 'Keepers Adventures';
