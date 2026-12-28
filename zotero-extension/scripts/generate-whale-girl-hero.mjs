/**
 * Generate square themed empty-state / avatar portraits conditioned on
 * greet.webp, matching its standing/waving chibi whale-girl composition.
 *
 * Uses dsh-image-gen's configured Qwen OpenAI-compatible endpoint.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const imagesDir = join(here, '..', 'assets', 'whale-girl', 'images')
const rawDir = join(imagesDir, 'raw-hero')
mkdirSync(rawDir, { recursive: true })

const key = readFileSync('C:/Users/xiaozhu/.dsh/.credentials.yaml', 'utf8')
  .match(/^  QWEN_API_KEY: (\S+)$/m)?.[1]
if (!key) throw new Error('QWEN_API_KEY missing')

const refBytes = readFileSync(join(imagesDir, 'greet.webp'))

const BASE = [
  'Keep the exact same character, proportions, pose and art style as the reference image:',
  'deep cobalt blue long hair, white maid headband, blue bow on the right, dark blue whale-fin ears,',
  'navy maid dress with white frilled apron and small blue whale emblem, big blue eyes, blue whale tail,',
  'standing full-body chibi with a simple natural pose: either one hand waving,',
  'or both hands holding a single small prop close to the chest.',
  'CRITICAL: exactly two arms and two hands total, anatomically correct, no extra or floating hands or limbs.',
  'Change ONLY the holiday outfit/accessories and held prop.',
  'Centered full-body composition, clean solid white background, no text, no watermark, square image.',
].join(' ')

const THEMES = [
  ['default', 'no extra holiday accessories, usual maid outfit'],
  ['spring', 'Chinese New Year red tangzhuang jacket with gold buttons, red-and-gold hair knot, small red lantern in hand'],
  ['valentine', 'pink dress accents and heart hairpin, holding a red heart'],
  ['newyear', 'keep her usual navy maid outfit and blue bow; add a small festive party hat and a gold ribbon on the apron, both hands clasped cheerfully in front, no party popper'],
  ['labour', 'keep her usual navy maid outfit and blue bow; add a light green apron ribbon and a small straw hat, both hands clasped gently in front, no tools'],
  ['dragonboat', 'green silk shawl and sachet, holding a dragon boat paddle'],
  ['children', 'keep her usual navy maid outfit and blue bow; add colorful star hair clips and a small rainbow ribbon on the apron, one hand waving, no balloons or extra props'],
  ['midautumn', 'lavender hanfu shawl and white bunny ears, holding a mooncake'],
  ['national', 'keep her usual navy maid outfit and blue bow; add a small gold star hair clip and a red ribbon brooch on the apron, one hand waving, no balloons or large props'],
  ['halloween', 'purple witch hat and small cape, holding a jack-o-lantern pumpkin'],
  ['christmas', 'red Santa hat and blue knit scarf, holding a green gift box with gold ribbon'],
  ['season-spring', 'cherry blossom hair wreath and pink shawl, sakura petals around her'],
  ['season-summer', 'straw hat and blue sunglasses, holding a slice of watermelon'],
  ['season-autumn', 'keep her usual navy maid outfit, white headband and blue bow; add a small maple-leaf beret and a warm orange scarf, both hands clasped gently in front, no cup or extra props'],
  ['season-winter', 'white knit hat and blue scarf, holding a cup of hot milk tea'],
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
    throw new Error(`${id}: HTTP ${response.status}: ${text.slice(0, 250)}`)
  }
  const url = json.data?.[0]?.url
  if (!url) throw new Error(`${id}: ${JSON.stringify(json).slice(0, 250)}`)
  const bytes = Buffer.from(await (await fetch(url)).arrayBuffer())
  writeFileSync(join(rawDir, `hero-${id}.png`), bytes)
  console.log(`${id}: ${bytes.length} bytes`)
}

const only = process.argv.slice(2)
for (const [id, outfit] of THEMES) {
  if (only.length && !only.includes(id)) continue
  await generate(id, outfit)
}
console.log('done')
