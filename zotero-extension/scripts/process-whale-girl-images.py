"""Post-process reference-matched perched whale-girl illustrations.

Detects the drawn chat box border, removes the white background (soft alpha),
trims to content, and writes transparent WebP assets `perch-<id>.webp`
plus updates catalog.json with `perchImage`.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

asset_dir = Path(__file__).resolve().parent.parent / 'assets' / 'whale-girl'
raw_dir = asset_dir / 'images' / 'raw-ref'
images_dir = asset_dir / 'images'
catalog_path = asset_dir / 'catalog.json'
catalog = json.loads(catalog_path.read_text(encoding='utf-8'))


def content_cutoff(arr):
    """Find the first row (past the character) where the drawn chat box begins."""
    h = arr.shape[0]
    white = (arr.min(axis=2) > 236).mean(axis=1)
    start = int(h * 0.45)
    for y in range(start, h - 4):
        if all(white[y + k] > 0.93 for k in range(4)):
            return max(1, y - 8)
    return int(h * 0.62)


for item in catalog:
    ident = item['id']
    src = raw_dir / f'perch-{ident}.png'
    if not src.exists():
        print(f'missing {src}')
        continue
    im = Image.open(src).convert('RGB')
    arr = np.array(im)
    cut = content_cutoff(arr)
    arr = arr[:cut, :, :].astype(np.float32)
    minc = arr.min(axis=2)
    alpha = np.clip((248.0 - minc) / 18.0 * 255.0, 0, 255).astype(np.uint8)
    alpha[minc > 246] = 0
    rgba = np.dstack([arr.astype(np.uint8), alpha])
    out = Image.fromarray(rgba, 'RGBA')
    bbox = out.getbbox()
    if bbox:
        pad = 10
        x0, y0, x1, y1 = bbox
        out = out.crop((max(0, x0 - pad), max(0, y0 - pad),
                        min(out.width, x1 + pad), min(out.height, y1 + pad)))
    dst = images_dir / f'perch-{ident}.webp'
    # Displayed at ~150x80 CSS px; 1100px keeps crisp HiDPI while staying small.
    out.thumbnail((1100, 700), Image.LANCZOS)
    # Unify every theme to the same transparent canvas, bottom-aligned so her
    # folded arms always rest exactly on the composer's top edge.
    CANVAS_W, CANVAS_H = 1100, 580
    canvas = Image.new('RGBA', (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    canvas.paste(out, ((CANVAS_W - out.width) // 2, CANVAS_H - out.height), out)
    out = canvas
    out.save(dst, 'WEBP', quality=88, method=6)
    item['perchImage'] = f'images/perch-{ident}.webp'
    print(f'{ident}: cut={cut} {out.size} -> {dst.name} ({dst.stat().st_size} bytes)')

catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
