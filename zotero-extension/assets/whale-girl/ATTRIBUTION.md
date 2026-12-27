# Whale-girl mascot assets — attribution

## Character illustrations (`images/*.webp`)

All 22 WebP illustrations in `images/` come from
[Sutera-Diffusus/dsh-whale-musume](https://github.com/Sutera-Diffusus/dsh-whale-musume)
("元气鲸鱼娘", MIT License). That project credits the original community
whale-girl character design ("大肥鱼" / DeepSeek whale girl) to ZipZipPipe,
上善无形 and 氵六青; the Live2D model with different licensing is **not** used
here — only the MIT-licensed generated WebP illustrations.

## AI-generated perched illustrations (`images/perch-*.webp`)

The 15 lying/perching illustrations (`images/perch-<theme>.webp`) were generated
with **Qwen Image 3.0** via the `dsh-image-gen` plugin's configured
OpenAI-compatible endpoint, using the chibi whale-girl character description
derived from `dsh-whale-musume`, then background-removed and cropped by
`scripts/process-whale-girl-images.py`. Raw generations are kept in
`images/raw/` for provenance; the generator is
`scripts/generate-whale-girl-images.mjs`.

## Vector base and generated SVG outfits (`base.svg`, `*.svg`)

`perch-base.svg` and `base.svg` are derived from
[Linzr-lly/dsh-whale-lap](https://github.com/Linzr-lly/dsh-whale-lap)
`assets/whale-girl.svg` ("趴趴鲸鱼娘", MIT License); `perch-base.svg` is
recoloured and extended to match the dsh-whale-musume character (navy maid
dress, apron emblem, whale-fin ears, ahoge, blue bow). The 15 generated
`perch-*.svg` outfits by this project are MIT.
