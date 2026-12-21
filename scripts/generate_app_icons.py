"""
Generate Keepers Adventures launcher icons from assets/brand/app-icon.png.
Produces Android mipmaps + adaptive layers and iOS AppIcon assets.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]

BLACK = (17, 17, 16, 255)  # #111110
TRANSPARENT = (0, 0, 0, 0)
MASTER_PATH = ROOT / "assets" / "brand" / "app-icon.png"
AT = chr(64)  # avoid tooling mangling "@2x" literals in some environments

# Adaptive icons crop an 18dp gutter. The inner 66dp circle is the safe zone.
ADAPTIVE_SAFE_RATIO = 66 / 108
SAFE_MARGIN = 0.96
BG_LUMA_MAX = 28


def icon_file(base: str, scale: str) -> str:
    return f"Icon-App-{base}{AT}{scale}.png"


def load_master() -> Image.Image:
    if not MASTER_PATH.exists():
        raise FileNotFoundError(f"Missing master icon: {MASTER_PATH}")
    return Image.open(MASTER_PATH).convert("RGBA")


def resize_master(size: int) -> Image.Image:
    master = load_master()
    return master.resize((size, size), Image.Resampling.LANCZOS)


def extract_logo(master: Image.Image) -> Image.Image:
    rgba = master.convert("RGBA")
    src = rgba.load()
    width, height = rgba.size
    logo = Image.new("RGBA", (width, height), TRANSPARENT)
    dst = logo.load()
    for y in range(height):
        for x in range(width):
            red, green, blue, _alpha = src[x, y]
            luma = (red + green + blue) / 3
            if luma <= BG_LUMA_MAX:
                continue
            alpha = min(255, int((luma - 17) * 255 / (255 - 17)))
            dst[x, y] = (red, green, blue, alpha)
    bbox = logo.getbbox()
    if bbox is None:
        raise RuntimeError("Could not extract logo artwork from app-icon.png")
    return logo.crop(bbox)


def fit_logo(logo: Image.Image, canvas: int, transparent: bool) -> Image.Image:
    diagonal = (logo.size[0] ** 2 + logo.size[1] ** 2) ** 0.5
    max_diagonal = canvas * ADAPTIVE_SAFE_RATIO * SAFE_MARGIN
    scale = max_diagonal / diagonal
    new_size = (
        max(1, round(logo.size[0] * scale)),
        max(1, round(logo.size[1] * scale)),
    )
    resized = logo.resize(new_size, Image.Resampling.LANCZOS)
    background = TRANSPARENT if transparent else BLACK
    out = Image.new("RGBA", (canvas, canvas), background)
    left = (canvas - new_size[0]) // 2
    top = (canvas - new_size[1]) // 2
    out.paste(resized, (left, top), resized)
    return out


def make_round_mask(size: int) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size - 1, size - 1), fill=255)
    return mask


def to_rgb(img: Image.Image, size: int | None = None) -> Image.Image:
    size = size or img.size[0]
    rgb = Image.new("RGB", (size, size), BLACK[:3])
    rgba = img.convert("RGBA")
    rgb.paste(rgba, mask=rgba.split()[-1])
    return rgb


def save_png(img: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.name == "ic_launcher.png":
        to_rgb(img).save(path, format="PNG", optimize=True)
    else:
        img.save(path, format="PNG", optimize=True)
    print(f"wrote {path.relative_to(ROOT)} ({img.size[0]}x{img.size[1]})")


def generate_android() -> None:
    res = ROOT / "android" / "app" / "src" / "main" / "res"
    logo = extract_logo(load_master())
    densities = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }

    for folder, size in densities.items():
        square = fit_logo(logo, size, transparent=False)
        save_png(square, res / folder / "ic_launcher.png")
        rounded = square.copy()
        rounded.putalpha(make_round_mask(size))
        save_png(rounded, res / folder / "ic_launcher_round.png")

    adaptive_sizes = {
        "mipmap-mdpi": 108,
        "mipmap-hdpi": 162,
        "mipmap-xhdpi": 216,
        "mipmap-xxhdpi": 324,
        "mipmap-xxxhdpi": 432,
    }
    for folder, size in adaptive_sizes.items():
        foreground = fit_logo(logo, size, transparent=True)
        save_png(foreground, res / folder / "ic_launcher_foreground.png")
        save_png(foreground, res / folder / "ic_launcher_monochrome.png")

    values = res / "values"
    values.mkdir(parents=True, exist_ok=True)
    (values / "ic_launcher_background.xml").write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#111110</color>
</resources>
""",
        encoding="utf-8",
    )
    print("wrote values/ic_launcher_background.xml")

    anydpi = res / "mipmap-anydpi-v26"
    anydpi.mkdir(parents=True, exist_ok=True)
    adaptive = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>
</adaptive-icon>
"""
    (anydpi / "ic_launcher.xml").write_text(adaptive, encoding="utf-8")
    (anydpi / "ic_launcher_round.xml").write_text(adaptive, encoding="utf-8")
    print("wrote mipmap-anydpi-v26 adaptive icons")


def generate_ios() -> None:
    appicon = ROOT / "ios" / "keepers" / "Images.xcassets" / "AppIcon.appiconset"
    appicon.mkdir(parents=True, exist_ok=True)

    for existing in list(appicon.iterdir()):
        if existing.name == "Contents.json":
            continue
        if existing.is_file():
            existing.unlink()
            print(f"removed {existing.relative_to(ROOT)}")

    # (filename, pixels, idiom, scale, point_size)
    specs: list[tuple[str, int, str, str, str]] = [
        (icon_file("20x20", "2x"), 40, "iphone", "2x", "20x20"),
        (icon_file("20x20", "3x"), 60, "iphone", "3x", "20x20"),
        (icon_file("29x29", "2x"), 58, "iphone", "2x", "29x29"),
        (icon_file("29x29", "3x"), 87, "iphone", "3x", "29x29"),
        (icon_file("40x40", "2x"), 80, "iphone", "2x", "40x40"),
        (icon_file("40x40", "3x"), 120, "iphone", "3x", "40x40"),
        (icon_file("60x60", "2x"), 120, "iphone", "2x", "60x60"),
        (icon_file("60x60", "3x"), 180, "iphone", "3x", "60x60"),
        (icon_file("20x20", "1x"), 20, "ipad", "1x", "20x20"),
        (icon_file("20x20", "2x"), 40, "ipad", "2x", "20x20"),
        (icon_file("29x29", "1x"), 29, "ipad", "1x", "29x29"),
        (icon_file("29x29", "2x"), 58, "ipad", "2x", "29x29"),
        (icon_file("40x40", "1x"), 40, "ipad", "1x", "40x40"),
        (icon_file("40x40", "2x"), 80, "ipad", "2x", "40x40"),
        (icon_file("76x76", "1x"), 76, "ipad", "1x", "76x76"),
        (icon_file("76x76", "2x"), 152, "ipad", "2x", "76x76"),
        (icon_file("83.5x83.5", "2x"), 167, "ipad", "2x", "83.5x83.5"),
        (icon_file("1024x1024", "1x"), 1024, "ios-marketing", "1x", "1024x1024"),
    ]

    written: set[str] = set()
    images_json: list[dict] = []
    # Match the Android launcher composition (same wordmark + padding).
    logo = extract_logo(load_master())

    for filename, size, idiom, scale, point in specs:
        if filename not in written:
            rgb = to_rgb(fit_logo(logo, size, transparent=False), size)
            out = appicon / filename
            rgb.save(out, format="PNG", optimize=True)
            written.add(filename)
            print(f"wrote {out.relative_to(ROOT)} ({size}x{size})")

        images_json.append(
            {
                "filename": filename,
                "idiom": idiom,
                "scale": scale,
                "size": point,
            }
        )

    (appicon / "Contents.json").write_text(
        json.dumps({"images": images_json, "info": {"author": "xcode", "version": 1}}, indent=2)
        + "\n",
        encoding="utf-8",
    )
    print("updated AppIcon Contents.json")


def generate_foreground_master() -> None:
    """Refresh the adaptive foreground so the full wordmark sits in the safe zone."""
    brand = ROOT / "assets" / "brand"
    brand.mkdir(parents=True, exist_ok=True)
    fg = fit_logo(extract_logo(load_master()), 1024, transparent=True)
    fg_path = brand / "app-icon-foreground.png"
    fg.save(fg_path, format="PNG", optimize=True)
    print(f"wrote {fg_path.relative_to(ROOT)} (safe-zone launcher mark)")


def main() -> None:
    # Do NOT overwrite assets/brand/app-icon.png — that file is the source of truth.
    generate_foreground_master()
    generate_android()
    generate_ios()
    print("done")


if __name__ == "__main__":
    main()
