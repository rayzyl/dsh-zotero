/**
 * Regenerate perched whale-girl illustrations conditioned on greet.webp
 * (the canonical dsh-whale-musume character: deep cobalt blue hair, navy
 * maid dress, white apron with whale emblem, whale-fin ears and tail).
 *
 * Uses dsh-image-gen's configured Qwen OpenAI-compatible /images/edits endpoint.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const imagesDir = join(here, '..', 'assets', 'whale-girl', 'images')
const rawDir = join(imagesDir, 'raw-ref')
mkdirSync(rawDir, { recursive: true })

const key = readFileSync('C:/Users/xiaozhu/.dsh/.credentials.yaml', 'utf8')
  .match(/^  QWEN_API_KEY: (\S+)$/m)?.[1]
if (!key) throw new Error('QWEN_API_KEY missing')

const refBytes = readFileSync(join(imagesDir, 'greet.webp'))

const BASE = [
  'Keep the exact same character from the reference image: deep cobalt blue long hair,',
  'dark navy blue maid dress with white frilled apron and small blue whale emblem,',
  'white maid headband, blue bow on the right, dark blue whale-fin ears, blue whale tail,',
  'big blue eyes, same face and art style.',
  'Change ONLY the pose and holiday outfit: she is now lying prone horizontally flat',
  'on the top edge of a white rounded chat input box, with both arms folded neatly',
  'in front and her chin resting on her arms, only upper body and head visible,',
  'looking cute and relaxed. Her legs and shoes are completely hidden below the box;',
  'do NOT show raised feet, kicked-up legs, or any standing posture.',
  'Clean solid white background, no text, no watermark, horizontal composition.',
].join(' ')

const THEMES = [
  ['default', 'no extra holiday accessories, just her usual maid outfit'],
  ['spring', 'Chinese New Year red tangzhuang accents with gold buttons, red-and-gold hair knot, small red lantern beside her'],
  ['valentine', 'pink dress accents and pink heart hairpin, holding a red heart'],
  ['newyear', 'colorful party hat and streamers, holding a gold party popper'],
  ['labour', 'green gardening apron over her maid dress, straw hat, holding a small trowel'],
  ['dragonboat', 'green silk shawl and sachet, holding a dragon boat paddle'],
  ['children', 'colorful overalls accents, holding a bunch of colorful balloons'],
  ['midautumn', 'lavender hanfu shawl and white bunny ears, holding a mooncake'],
  ['national', 'keep her usual navy maid outfit and blue bow; add only a small red ribbon brooch on the apron and a tiny gold star hair clip, both arms folded neatly under her chin, no balloons or large props'],
  ['halloween', 'purple witch hat and small cape, holding a jack-o-lantern pumpkin'],
  ['christmas', 'red Santa hat and blue knit scarf, hugging a green gift box with gold ribbon'],
  ['season-spring', 'cherry blossom hair wreath, pink shawl, falling sakura petals'],
  ['season-summer', 'keep her usual navy maid outfit, white headband and blue bow; add a small straw hat tilted on top and a single small slice of watermelon resting beside her folded hands, no sunglasses, no extra props'],
  ['season-autumn', 'maple leaf beret, orange-brown shawl, holding a cup of hot cocoa'],
  ['season-winter', 'white knit hat, blue scarf, holding a cup of hot milk tea'],
]

async function generate(id, outfit) {
  const body = JSON.stringify({
    model: 'qwen-image-3.0',
    prompt: BASE + ' Holiday outfit: ' + outfit,
    image: 'data:image/webp;base64,' + refBytes.toString('base64'),
  })
  const response = await fetch('https://maas.qianwenaiapi.com/compatible-mode/v1/images/generations', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body,
  })
  const text = await response.text()
  let json
  try { json = JSON.parse(text) } catch {
    throw new Error(`${id}: HTTP ${response.status} ${response.headers.get('content-type')}: ${text.slice(0, 300)}`)
  }
  const url = json.data?.[0]?.url
  if (!url) throw new Error(`${id}: ${JSON.stringify(json).slice(0, 300)}`)
  const image = await fetch(url)
  const bytes = Buffer.from(await image.arrayBuffer())
  writeFileSync(join(rawDir, `perch-${id}.png`), bytes)
  console.log(`${id}: ${bytes.length} bytes`)
}

const only = process.argv.slice(2)
for (const [id, outfit] of THEMES) {
  if (only.length && !only.includes(id)) continue
  await generate(id, outfit)
}
console.log('done')
