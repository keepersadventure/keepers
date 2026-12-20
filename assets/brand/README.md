# Brand assets

Keepers Adventures identity from the archived lockup pack.

## Files

| Location | Contents |
|----------|----------|
| `archive/` | Canonical archive pack |
| `logo.png`, `logo-light.png`, `logo-dark.png` | Production lockup (`KEEPERS ADVENTURES 4x4`) |
| `app-icon.png`, `app-icon-foreground.png`, Play graphics | Launcher / compact icon |

Portal mirrors these under `keepers-admin-portal/frontend/public/brand/`.
Website mirrors these under `keepers-adventure-website/public/brand/`.

## Variants

| File | Use |
|------|-----|
| `logo-light.png` | White lockup for dark / photo surfaces |
| `logo-dark.png` | Black lockup for light surfaces |
| `app-icon.png` | Compact UI / launcher |

`BrandLogo` (`complete` | `emblem` | `wordmark`) via `src/brand/assets.ts` (mobile) and `lib/brand.ts` (portal). Complete and wordmark both render the archive lockup. Emblem renders the archive app icon.

Aspect ratios: see `brand-meta.json`. Do not stretch.
