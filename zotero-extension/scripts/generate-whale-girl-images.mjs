/**
 * Generate perched chibi whale-girl illustrations via dsh-image-gen's
 * configured Qwen OpenAI-compatible image endpoint.
 *
 * Usage: node scripts/generate-whale-girl-images.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, '..')
const assetDir = join(root, 'assets', 'whale-girl', 'images')
const rawDir = join(assetDir, 'raw')
mkdirSync(rawDir, { recursive: true })

const credentials = readFileSync('C:/Users/xiaozhu/.dsh/.credentials.yaml', 'utf8')
const key = credentials.match(/^  QWEN_API_KEY: (\S+)$/m)?.[1]
if (!key) throw new Error('QWEN_API_KEY missing')

const CHAR = [
  'Q版二次元鲸鱼娘，DeepSeek大肥鱼娘化风格：',
  '浅蓝色长发、两侧深蓝色鲸鱼鳍状耳朵、头顶弯环呆毛、蓝色鲸鱼尾巴、',
  '深蓝色女仆连衣裙配白色荷叶围裙（围裙上有小蓝鲸图案），大蓝色眼睛，微笑，脸颊微红。',
  '可爱的趴趴姿势：双手枕着下巴、趴在一条白色圆角聊天输入框的上沿，',
  '只露出上半身和头部，身体自然伏在边框上，不遮挡下方文字。',
  '高清动漫立绘，柔和干净的线条，纯白纯色背景，无文字，无水印，横向构图。',
].join('')

const THEMES = [
  ['default', '日常装扮，不加节日配饰，乖乖趴着'],
  ['spring', '春节红色唐装、金色盘扣，发间红金中国结，身旁挂着小红灯笼'],
  ['valentine', '粉色裙装点缀，粉红爱心发卡，双手捧着一颗红心'],
  ['newyear', '彩色派对帽、彩色纸带，手持金色礼花筒'],
  ['labour', '绿色园艺围裙、浅色草帽，手持小铲子'],
  ['dragonboat', '青绿色披肩、端午香包，手持龙舟桨'],
  ['children', '彩色背带裤，手持一束彩色气球'],
  ['midautumn', '淡紫汉服披肩、白色玉兔耳发饰，双手捧着月饼'],
  ['national', '红色蝴蝶结发饰、金色小星星挂饰，手持一束红金气球'],
  ['halloween', '紫色女巫尖帽、小披风，抱着南瓜灯'],
  ['christmas', '红色圣诞帽、蓝色围巾，双手抱着系金丝带的绿色礼物盒'],
  ['season-spring', '樱花发环、粉色薄披肩，周围飘着樱花花瓣'],
  ['season-summer', '草帽、蓝色墨镜，抱着一片西瓜'],
  ['season-autumn', '枫叶贝雷帽、橙棕披肩，捧着一杯热可可'],
  ['season-winter', '白色毛线帽、蓝色围巾，捧着一杯热奶茶'],
]

const URL = 'https://maas.qianwenaiapi.com/compatible-mode/v1/images/generations'
async function generate(id, outfit) {
  const body = JSON.stringify({
    model: 'qwen-image-3.0',
    prompt: CHAR + ' 装扮：' + outfit,
    size: '1536x1024',
    n: 1,
  })
  const response = await fetch(URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body,
  })
  const json = await response.json()
  const url = json.data?.[0]?.url
  if (!url) throw new Error(`${id}: ${JSON.stringify(json).slice(0, 300)}`)
  const image = await fetch(url)
  const bytes = Buffer.from(await image.arrayBuffer())
  const out = join(rawDir, `perch-${id}.png`)
  writeFileSync(out, bytes)
  console.log(`${id}: ${bytes.length} bytes`)
}

const only = process.argv.slice(2)
for (const [id, outfit] of THEMES) {
  if (only.length && !only.includes(id)) continue
  await generate(id, outfit)
}
console.log('done')
