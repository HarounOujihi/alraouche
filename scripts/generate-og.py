#!/usr/bin/env python3
"""
Builds the social sharing images (Open Graph / Twitter, 1200x630 JPEG) for each
locale: `public/og/og-{fr,en,ar}.jpg`.

    python3 scripts/generate-og.py [fonts-dir]

Needs Pillow with libraqm (Arabic shaping), ImageMagick (`magick`, to rasterize
the emblem) and the TTF fonts from github.com/google/fonts in `fonts-dir`
(default /tmp/ogfonts): Fraunces.ttf, Manrope.ttf, ReemKufi.ttf,
IBMPlexSansArabic-SemiBold.ttf.
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, features

ROOT = Path(__file__).resolve().parent.parent
FONTS = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/ogfonts")
OUT = ROOT / "public" / "og"
W, H = 1200, 630
INK, CREAM, GOLD, GOLD_DEEP = "#3a2426", "#f7f0e3", "#b08a4a", "#7d5f2e"

if not features.check("raqm"):
    sys.exit("Pillow was built without libraqm: Arabic text would not be shaped.")

COPY = {
    "fr": {
        "eyebrow": "RESTAURANT LIBANAIS · SOUSSE",
        "a": "Le goût de Beyrouth,",
        "b": "au cœur de Sousse.",
        "foot": "Livraison à Sousse · Paiement à la livraison",
        "phone": "Tél. 58 046 045",
    },
    "en": {
        "eyebrow": "LEBANESE RESTAURANT · SOUSSE",
        "a": "The taste of Beirut,",
        "b": "in the heart of Sousse.",
        "foot": "Delivery in Sousse · Cash on delivery",
        "phone": "Tel. 58 046 045",
    },
    "ar": {
        "eyebrow": "مطعم لبناني · سوسة",
        "a": "نكهة بيروت",
        "b": "في قلب سوسة.",
        "foot": "توصيل داخل سوسة · الدفع عند الاستلام",
        "phone": "الهاتف:",
    },
}
PHOTOS = [
    "public/images/products/manouche-zaatar.webp",
    "public/images/products/sandwich-raoucha.webp",
    "public/images/products/grillade-mixte-mix-grill.webp",
]


def font(name: str, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(str(FONTS / name), size, layout_engine=ImageFont.Layout.RAQM)
    if weight is not None:
        try:
            axes = f.get_variation_axes()
            f.set_variation_by_axes(
                [weight if a["name"] in (b"Weight", "Weight") else a["default"] for a in axes]
            )
        except OSError:
            pass  # static font
    return f


def arch(img: Image.Image, w: int, h: int) -> Image.Image:
    """Crop to w x h and cut the Beirut arched-window shape."""
    scale = max(w / img.width, h / img.height)
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    left, top = (img.width - w) // 2, (img.height - h) // 2
    img = img.crop((left, top, left + w, top + h)).convert("RGBA")
    mask = Image.new("L", (w * 2, h * 2), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), radius=36, fill=255)
    d.rectangle((0, 0, w * 2, w), fill=0)
    d.pieslice((0, 0, w * 2 - 1, w * 2 - 1), 180, 360, fill=255)
    d.rectangle((0, w, w * 2, h * 2 - 72), fill=255)
    img.putalpha(mask.resize((w, h), Image.LANCZOS))
    return img


def emblem(height: int) -> Image.Image:
    with tempfile.TemporaryDirectory() as tmp:
        png = Path(tmp) / "emblem.png"
        subprocess.run(
            ["magick", "-background", "none", "-density", "300", str(ROOT / "public/brand/emblem.svg"),
             "-resize", f"x{height}", str(png)],
            check=True,
        )
        return Image.open(png).convert("RGBA")


def shadow(canvas: Image.Image, box: tuple[int, int, int, int]) -> None:
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle(box, radius=40, fill=(58, 36, 38, 60))
    from PIL import ImageFilter

    canvas.alpha_composite(layer.filter(ImageFilter.GaussianBlur(18)))


def render(locale: str, mark: Image.Image) -> Image.Image:
    rtl = locale == "ar"
    t = COPY[locale]
    canvas = Image.new("RGBA", (W, H), CREAM)
    d = ImageDraw.Draw(canvas)

    # photos: three arches, middle one taller
    pw, gap = 150, 18
    heights = [330, 400, 350]
    tops = [175, 110, 150]
    x0 = 70 if rtl else W - 70 - (pw * 3 + gap * 2)
    for i, path in enumerate(PHOTOS):
        x = x0 + i * (pw + gap)
        shadow(canvas, (x + 6, tops[i] + 18, x + pw - 6, tops[i] + heights[i] + 14))
        canvas.alpha_composite(arch(Image.open(ROOT / path), pw, heights[i]), (x, tops[i]))

    # text column
    tx = W - 70 if rtl else 70
    anchor = "ra" if rtl else "la"
    direction = "rtl" if rtl else "ltr"
    lang = "ar" if rtl else None
    canvas.alpha_composite(mark, (tx - mark.width if rtl else tx, 70))

    # Largest display size whose two lines fit the text column.
    max_w = W - 140 - (pw * 3 + gap * 2) - 50
    size = 72
    while True:
        display = font("ReemKufi.ttf", size, 700) if rtl else font("Fraunces.ttf", size, 600)
        widths = [d.textlength(s, font=display, direction=direction, language=lang) for s in (t["a"], t["b"])]
        if max(widths) <= max_w or size <= 36:
            break
        size -= 2
    body = font("IBMPlexSansArabic-SemiBold.ttf", 26) if rtl else font("Manrope.ttf", 24, 700)
    small = font("IBMPlexSansArabic-SemiBold.ttf", 22) if rtl else font("Manrope.ttf", 18, 800)

    y = 70 + mark.height + 28
    d.text((tx, y), t["eyebrow"], font=small, fill=GOLD_DEEP, anchor=anchor, direction=direction,
           language=lang, **({} if rtl else {"spacing": 0}))
    line = round(size * (1.25 if rtl else 1.12))
    y += 44
    d.text((tx, y), t["a"], font=display, fill=INK, anchor=anchor, direction=direction, language=lang)
    y += line
    d.text((tx, y), t["b"], font=display, fill=GOLD, anchor=anchor, direction=direction, language=lang)
    y += line + 34
    d.text((tx, y), t["foot"], font=body, fill=INK, anchor=anchor, direction=direction, language=lang)
    y += 46
    if rtl:  # label then number, the number kept left-to-right
        d.text((tx, y), t["phone"], font=body, fill=GOLD_DEEP, anchor=anchor, direction=direction, language=lang)
        label_w = d.textlength(t["phone"], font=body, direction=direction, language=lang)
        d.text((tx - label_w - 10, y), "58 046 045", font=body, fill=GOLD_DEEP, anchor="ra")
    else:
        d.text((tx, y), t["phone"], font=body, fill=GOLD_DEEP, anchor=anchor)

    # bottom band
    d.rectangle((0, H - 14, W, H), fill=INK)
    return canvas.convert("RGB")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    mark = emblem(120)
    for locale in COPY:
        target = OUT / f"og-{locale}.jpg"
        render(locale, mark).save(target, "JPEG", quality=86, optimize=True, progressive=True)
        print(target.relative_to(ROOT), target.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
