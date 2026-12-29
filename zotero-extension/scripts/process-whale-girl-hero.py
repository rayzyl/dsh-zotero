"""Post-process themed hero/avatar whale-girl portraits.

Removes the white background, trims to content, and composites onto a
unified 512x512 transparent canvas centered. Writes `hero-<id>.webp` and
adds `heroImage` to catalog.json.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

asset_dir = Path(__file__).resolve().parent.parent / 'assets' / 'whale-girl'
raw_dir = asset_dir / 'images' / 'raw-hero'
images_dir = asset_dir / 'images'
catalog_path = asset_dir / 'catalog.json'
catalog = json.loads(catalog_path.read_text(encoding='utf-8'))

CANVAS = 512

for item in catalog:
    ident = item['id']
    src = raw_dir / f'hero-{ident}.png'
    if not src.exists():
        print(f'missing {src}')
        continue
    im = Image.open(src).convert('RGB')
    arr = np.array(im).astype(np.float32)
    minc = arr.min(axis=2)
    alpha = np.clip((248.0 - minc) / 18.0 * 255.0, 0, 255).astype(np.uint8)
    alpha[minc > 246] = 0
    out = Image.fromarray(np.dstack([arr.astype(np.uint8), alpha]), 'RGBA')
    bbox = out.getbbox()
    if bbox:
        pad = 8
        x0, y0, x1, y1 = bbox
        out = out.crop((max(0, x0 - pad), max(0, y0 - pad),
                        min(out.width, x1 + pad), min(out.height, y1 + pad)))
    out.thumbnail((CANVAS - 16, CANVAS - 16), Image.LANCZOS)
    canvas = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    canvas.paste(out, ((CANVAS - out.width) // 2, (CANVAS - out.height) // 2), out)
    dst = images_dir / f'hero-{ident}.webp'
    canvas.save(dst, 'WEBP', quality=88, method=6)
    item['heroImage'] = f'images/hero-{ident}.webp'
    # Small 64x64 avatar for assistant rows / header: rebuilding the transcript
    # during a turn must not re-decode a 512x512 WebP for every message.
    thumb = canvas.resize((64, 64), Image.LANCZOS)
    avatar_dst = images_dir / f'avatar-{ident}.webp'
    thumb.save(avatar_dst, 'WEBP', quality=82, method=6)
    item['avatarImage'] = f'images/avatar-{ident}.webp'
    print(f'{ident}: {out.size} -> {dst.name} ({dst.stat().st_size} bytes), avatar {avatar_dst.stat().st_size} bytes')

catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
