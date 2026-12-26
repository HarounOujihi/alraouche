#!/usr/bin/env python3
"""
Pre-sized copies of the catalog photos (the static export has no image server):

- public/images/w/{160,320,480}/{products,categories}/<name>.webp — picked by
  src/lib/image-loader.ts from the `sizes` of each <Image>
- public/images/jpg/{products,categories}/<name>.jpg — link-preview images
  (some platforms ignore WebP in og:image)

    python3 scripts/image-variants.py

Run after `node scripts/import-soldx.mjs` whenever photos change.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "public" / "images"
WIDTHS = (160, 320, 480)  # keep in sync with src/lib/image-loader.ts

count = 0
for folder in ("products", "categories"):
    for src in sorted((ROOT / folder).glob("*.webp")):
        img = Image.open(src).convert("RGB")
        for w in WIDTHS:
            out = ROOT / "w" / str(w) / folder / src.name
            out.parent.mkdir(parents=True, exist_ok=True)
            h = round(img.height * w / img.width)
            img.resize((w, h), Image.LANCZOS).save(out, "WEBP", quality=78, method=6)
        jpg = ROOT / "jpg" / folder / f"{src.stem}.jpg"
        jpg.parent.mkdir(parents=True, exist_ok=True)
        img.save(jpg, "JPEG", quality=82, optimize=True, progressive=True)
        count += 1
print(f"{count} images × {len(WIDTHS)} widths + JPEG")
