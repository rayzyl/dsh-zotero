"""Post-process generated perched whale-girl illustrations.

Crops off the drawn chat box, removes the white background (soft alpha),
trims to content, and writes transparent WebP assets `perch-<id>.webp`
plus updates catalog.json with `perchImage`.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

asset_dir = Path(__file__).resolve().parent.parent / 'assets' / 'whale-girl'
raw_dir = asset_dir / 'images' / 'raw'
images_dir = asset_dir / 'images'
catalog_path = asset_dir / 'catalog.json'
catalog = json.loads(catalog_path.read_text(encoding='utf-8'))

CROP_Y = 700  # girl's arms end ~y=715; drawn chat box top arc ~y=700+

for item in catalog:
    ident = item['id']
    src = raw_dir / f'perch-{ident}.png'
    if not src.exists():
        print(f'missing {src}')
        continue
    im = Image.open(src).convert('RGB')
    arr = np.array(im)[:CROP_Y, :, :].astype(np.float32)
    # White / near-white background -> transparent with a soft edge.
    minc = arr.min(axis=2)
    alpha = np.clip((248.0 - minc) / 18.0 * 255.0, 0, 255).astype(np.uint8)
    # Suppress faint paper-grey noise across the background.
    alpha[minc > 246] = 0
    rgba = np.dstack([arr.astype(np.uint8), alpha])
    out = Image.fromarray(rgba, 'RGBA')
    bbox = out.getbbox()
    if bbox:
        pad = 12
        x0, y0, x1, y1 = bbox
        out = out.crop((max(0, x0 - pad), max(0, y0 - pad),
                        min(out.width, x1 + pad), min(out.height, y1 + pad)))
    dst = images_dir / f'perch-{ident}.webp'
    out.save(dst, 'WEBP', quality=88, method=6)
    item['perchImage'] = f'images/perch-{ident}.webp'
    print(f'{ident}: {out.size} -> {dst.name} ({dst.stat().st_size} bytes)')

catalog_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
