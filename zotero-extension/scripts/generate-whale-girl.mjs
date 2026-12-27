/**
 * Generate the whale-girl outfit/motion asset library.
 *
 * Reads assets/whale-girl/base.svg (MIT-derived from Linzr-lly/dsh-whale-lap)
 * and emits one standalone SVG per holiday/season/activity theme, plus a
 * catalog.json consumed by src/whale-girl.js. Every generated SVG is a real
 * checked-in asset — no runtime asset fetching or CDN.
 *
 * Usage: node scripts/generate-whale-girl.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const assetDir = join(here, '..', 'assets', 'whale-girl')
const base = readFileSync(join(assetDir, 'base.svg'), 'utf8').trim()
const perchBase = readFileSync(join(assetDir, 'perch-base.svg'), 'utf8').trim()

const BASE_STYLE = `
  #wlgGirl { overflow: visible; }
  #wlgHead { transform-origin: 98px 112px; animation: wl-breathe 3.4s ease-in-out infinite; }
  #wlgTail { transform-origin: 244px 146px; animation: wl-tail 2.8s ease-in-out infinite; }
  #wlgFlukes { transform-origin: 306px 98px; animation: wl-fluke 2.8s ease-in-out infinite; }
  #wlgTwinL { transform-origin: 60px 64px; animation: wl-hair 3.8s ease-in-out infinite; }
  #wlgTwinR { transform-origin: 134px 64px; animation: wl-hair 3.8s ease-in-out infinite reverse; }
  #wlgFinL, #wlgFinR { transform-origin: 158px 136px; animation: wl-fin 2.6s ease-in-out infinite; }
  #wlgFinR { transform-origin: 240px 136px; animation-delay: .3s; }
  #wlgEyesClosed, #wlgMouthHappy, #wlgMouthSad, #wlgMouthO,
  #wlgLaptop, #wlgSweat, #wlgTear, #wlgNote, #wlgZzz { opacity: 0; }
  #wlgEyes { animation: wl-blink 5.6s infinite; transform-origin: 98px 86px; }
  #wlgSpout { transform-origin: 122px 32px; animation: wl-spout 9s ease-in-out infinite; }
  #wlgBubbles { animation: wl-bubbles 7s ease-in-out infinite; }
  #wlgSparkles { animation: wl-sparkle 3s ease-in-out infinite; }
  #wlgBlush { animation: wl-blush 4s ease-in-out infinite; }
  @keyframes wl-breathe { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-1.6px) } }
  @keyframes wl-tail { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(6deg) } }
  @keyframes wl-fluke { 0%,100% { transform: rotate(-6deg) } 50% { transform: rotate(8deg) } }
  @keyframes wl-hair { 0%,100% { transform: rotate(-3deg) } 50% { transform: rotate(4deg) } }
  @keyframes wl-fin { 0%,100% { transform: rotate(-5deg) } 50% { transform: rotate(6deg) } }
  @keyframes wl-blink { 0%,92%,96%,100% { transform: scaleY(1) } 94% { transform: scaleY(.08) } }
  @keyframes wl-spout { 0%,84%,100% { opacity: 0; transform: scale(.5) translateY(4px) } 88%,95% { opacity: 1; transform: scale(1) translateY(0) } }
  @keyframes wl-bubbles { 0%,100% { opacity: .35; transform: translateY(0) } 50% { opacity: .8; transform: translateY(-5px) } }
  @keyframes wl-sparkle { 0%,100% { opacity: .3 } 50% { opacity: 1 } }
  @keyframes wl-blush { 0%,100% { opacity: .55 } 50% { opacity: .9 } }
`

const THEMES = []

function define(theme) {
  THEMES.push({
    outfitHead: '',
    outfitBody: '',
    outfitBack: '',
    accessory: '',
    motion: '',
    ...theme,
  })
}

// ---- Helpers for outfit pieces -------------------------------------------
const santaHat = `<g id="wl-hat">
  <path d="M52 56 C 50 30 76 14 100 16 C 124 18 142 34 142 56 Q 122 44 98 46 Q 72 46 52 56 Z" fill="#e84b5a" stroke="#b83242" stroke-width="2"/>
  <path d="M50 56 Q 98 42 146 56 Q 146 65 98 62 Q 50 65 50 56 Z" fill="#fff8f4" stroke="#d9c9c4" stroke-width="1.5"/>
  <circle cx="146" cy="44" r="9" fill="#fff8f4" stroke="#d9c9c4" stroke-width="1.5"/>
</g>`
const knitHat = (main, stripe) => `<g id="wl-hat">
  <path d="M54 58 C 52 30 74 16 99 16 C 124 16 144 32 142 58 Z" fill="${main}" stroke="#7f9ab3" stroke-width="2"/>
  <path d="M54 50 Q 98 42 142 50 L 142 58 Q 98 66 54 58 Z" fill="${stripe}" opacity=".85"/>
  <rect x="51" y="54" width="94" height="12" rx="6" fill="${stripe}" stroke="#7f9ab3" stroke-width="1.5"/>
  <circle cx="99" cy="14" r="8" fill="#fff9f2" stroke="#7f9ab3" stroke-width="1.5"/>
</g>`
const scarf = (main, stripe) => `<g id="wl-scarf">
  <path d="M60 118 Q 104 134 140 118 Q 148 126 140 134 Q 102 148 62 132 Z" fill="${main}" stroke="#9c6b60" stroke-width="1.5"/>
  <path d="M130 130 L 146 146 L 158 140 L 142 124 Z" fill="${main}" stroke="#9c6b60" stroke-width="1.5"/>
  <path d="M67 125 Q 104 139 137 126" fill="none" stroke="${stripe}" stroke-width="3" stroke-dasharray="6 5"/>
</g>`
const strawHat = `<g id="wl-hat">
  <ellipse cx="98" cy="46" rx="66" ry="14" fill="#f3d78e" stroke="#c9a458" stroke-width="2"/>
  <path d="M62 46 C 64 22 80 14 98 14 C 116 14 132 22 134 46 Z" fill="#f7e2a8" stroke="#c9a458" stroke-width="2"/>
  <path d="M63 39 Q 98 47 133 39" fill="none" stroke="#e06b7a" stroke-width="6"/>
  <circle cx="82" cy="34" r="3" fill="#fff5d8"/><circle cx="114" cy="32" r="3.5" fill="#ff9ecb"/>
</g>`
const witchHat = `<g id="wl-hat">
  <path d="M54 54 Q 98 42 144 54 Q 142 62 98 62 Q 56 62 54 54 Z" fill="#5b3d82" stroke="#3e285c" stroke-width="2"/>
  <path d="M72 52 C 82 28 96 12 130 4 C 116 22 118 40 124 52 Z" fill="#6b4898" stroke="#3e285c" stroke-width="2"/>
  <path d="M74 48 Q 98 42 124 48" fill="none" stroke="#f2b84b" stroke-width="4"/>
  <circle cx="96" cy="29" r="3" fill="#f2b84b"/>
</g>`
const partyHat = `<g id="wl-hat">
  <path d="M84 40 L 104 -4 L 118 42 Z" fill="#ff8fc0" stroke="#d96aa0" stroke-width="2"/>
  <path d="M90 24 L 113 24 M 87 34 L 116 34" stroke="#ffe27a" stroke-width="3"/>
  <circle cx="104" cy="-4" r="5" fill="#ffe27a" stroke="#d96aa0" stroke-width="1.5"/>
</g>`
const sailorCollar = `<g id="wl-collar">
  <path d="M158 110 L 200 126 L 244 110 L 236 130 L 200 138 L 164 130 Z" fill="#f7fbff" stroke="#7fb6e6" stroke-width="2"/>
  <path d="M164 113 L 200 128 L 238 113" fill="none" stroke="#477fd0" stroke-width="3"/>
  <path d="M196 130 L 204 130 L 202 144 L 198 144 Z" fill="#e85d76"/>
</g>`
const cheongsam = `<g id="wl-dress-over">
  <path d="M154 121 Q 200 132 248 121 L 248 150 L 154 150 Z" fill="#d94b5a" stroke="#a52f3d" stroke-width="2" opacity=".95"/>
  <path d="M164 128 Q 200 138 238 128" fill="none" stroke="#ffd87a" stroke-width="2.5"/>
  <circle cx="222" cy="133" r="4" fill="none" stroke="#ffd87a" stroke-width="1.8"/>
</g>`
const apron = `<g id="wl-dress-over">
  <path d="M172 116 L 230 116 L 238 150 L 164 150 Z" fill="#f3f8e8" stroke="#8fb586" stroke-width="2"/>
  <path d="M176 116 Q 200 110 226 116" fill="none" stroke="#6f9a68" stroke-width="4"/>
  <rect x="186" y="132" width="28" height="13" rx="3" fill="#d9ecc9" stroke="#8fb586" stroke-width="1.5"/>
</g>`
const cape = (fill, stroke) => `<g id="wl-cape">
  <path d="M150 108 Q 200 96 252 108 L 264 150 Q 200 140 140 150 Z" fill="${fill}" stroke="${stroke}" stroke-width="2" opacity=".88"/>
</g>`

// ---- Everyday / activity --------------------------------------------------
define({
  id: 'default', label: '日常水手服', emoji: '🐋', outfit: '水手领', motion: '呼吸 · 眨眼 · 摇尾',
  outfitBody: sailorCollar,
  motion: `
  #wlgSparkles { animation-duration: 4s; }
  `,
})

// ---- Holidays (importance-scaled windows in holiday-decor.js) -------------
define({
  id: 'spring', label: '春节唐装', emoji: '🏮', outfit: '红唐装 + 金结', motion: '拜年作揖',
  outfitHead: `<g id="wl-hairpin"><circle cx="70" cy="50" r="8" fill="#e04a58" stroke="#ffd87a" stroke-width="2"/><path d="M70 44 L70 56 M64 50 L76 50" stroke="#ffd87a" stroke-width="2"/></g>`,
  outfitBody: cheongsam,
  accessory: `<g id="wl-lantern" transform="translate(160,96)">
    <path d="M0 -14 L0 -4" stroke="#ffd87a" stroke-width="2"/>
    <ellipse cx="0" cy="10" rx="13" ry="15" fill="#e84b5a" stroke="#ffd87a" stroke-width="2"/>
    <path d="M-6 -3 Q0 10 -6 23 M6 -3 Q0 10 6 23" fill="none" stroke="#ffd87a" stroke-width="1.2"/>
    <rect x="-5" y="-5" width="10" height="3" rx="1" fill="#ffd87a"/>
    <path d="M0 25 L0 32 M-3 29 L3 29" stroke="#ffd87a" stroke-width="2"/>
  </g>`,
  motion: `
  #wlgArms { transform-origin: 104px 128px; animation: wl-bow 2.8s ease-in-out infinite; }
  #wl-lantern { animation: wl-lantern 3.4s ease-in-out infinite; transform-origin: 160px 96px; }
  @keyframes wl-bow { 0%,100% { transform: translateY(0) } 50% { transform: translateY(3px) scale(.98) } }
  @keyframes wl-lantern { 0%,100% { transform: rotate(-5deg) } 50% { transform: rotate(6deg) } }
  `,
})

define({
  id: 'valentine', label: '情人节粉裙', emoji: '💗', outfit: '粉裙 + 爱心发卡', motion: '捧心晃脚',
  outfitHead: `<path d="M126 52 C 122 45 112 47 112 54 C 112 61 122 66 126 70 C 130 66 140 61 140 54 C 140 47 130 45 126 52 Z" fill="#ff7fa8" stroke="#e45c89" stroke-width="1.5"/>`,
  outfitBody: `<g id="wl-dress-over"><path d="M154 122 Q 200 132 248 122 L 252 150 L 150 150 Z" fill="#ffb6d0" stroke="#e887ad" stroke-width="2"/><path d="M168 140 Q 200 148 234 140" fill="none" stroke="#fff4f8" stroke-width="3"/></g>`,
  accessory: `<g id="wl-heart" transform="translate(162,108)">
    <path d="M0 8 C -4 0 -15 1 -15 10 C -15 18 0 27 0 27 C 0 27 15 18 15 10 C 15 1 4 0 0 8 Z" fill="#ff6f9c" stroke="#df4d7c" stroke-width="1.5"/>
    <circle cx="-5" cy="9" r="2.5" fill="#fff" opacity=".7"/>
  </g>`,
  motion: `
  #wl-heart { animation: wl-heartbeat 1.8s ease-in-out infinite; transform-origin: 162px 116px; }
  #wlgTail { animation-duration: 1.8s; }
  @keyframes wl-heartbeat { 0%,100% { transform: scale(1) } 30% { transform: scale(1.14) } 60% { transform: scale(.96) } }
  `,
})

define({
  id: 'newyear', label: '元旦派对', emoji: '🎆', outfit: '派对帽 + 彩带', motion: '举手欢呼',
  outfitHead: partyHat + `<path d="M54 45 Q 62 35 70 44 M138 40 Q 146 30 152 40" fill="none" stroke="#ffd87a" stroke-width="2.5"/>`,
  outfitBody: `<g id="wl-confetti"><circle cx="176" cy="108" r="2.5" fill="#ff8fc0"/><circle cx="214" cy="102" r="2" fill="#ffe27a"/><circle cx="238" cy="114" r="2.5" fill="#8fd0ff"/></g>`,
  accessory: `<g id="wl-popper" transform="translate(162,102)">
    <path d="M0 0 L 18 26 L 4 28 Z" fill="#ffd87a" stroke="#d9a640" stroke-width="1.5"/>
    <path d="M4 2 L -8 -10 M8 0 L 8 -14 M12 4 L 24 -8" stroke="#ff8fc0" stroke-width="2" stroke-linecap="round"/>
  </g>`,
  motion: `
  #wlgHead { animation: wl-cheer 1.6s ease-in-out infinite; }
  @keyframes wl-cheer { 0%,100% { transform: translateY(0) rotate(-2deg) } 50% { transform: translateY(-4px) rotate(2deg) } }
  `,
})

define({
  id: 'labour', label: '劳动节围裙', emoji: '🌿', outfit: '园艺帽 + 围裙', motion: '认真劳作',
  outfitHead: `<path d="M58 46 Q 98 28 140 46 Q 98 54 58 46 Z" fill="#9bd0a4" stroke="#679b72" stroke-width="2"/><path d="M62 41 Q 98 32 136 41" fill="none" stroke="#fff3cf" stroke-width="3"/>`,
  outfitBody: apron,
  accessory: `<g id="wl-trowel" transform="translate(166,112)">
    <path d="M0 0 L 10 26" stroke="#a97a50" stroke-width="4" stroke-linecap="round"/>
    <path d="M8 22 Q 20 22 20 34 Q 14 40 6 34 Z" fill="#cfd8e3" stroke="#8fa0b3" stroke-width="1.5"/>
  </g>`,
  motion: `
  #wlgArms { transform-origin: 104px 128px; animation: wl-work 2.2s ease-in-out infinite; }
  @keyframes wl-work { 0%,100% { transform: rotate(-2deg) } 50% { transform: rotate(3deg) translateY(2px) } }
  `,
})

define({
  id: 'dragonboat', label: '端午香包', emoji: '🎋', outfit: '青绿汉服 + 香包', motion: '划桨',
  outfitHead: `<g id="wl-sachet"><path d="M130 48 L142 48 L138 66 L134 66 Z" fill="#7bc49a" stroke="#4e9b72" stroke-width="1.5"/><path d="M136 48 L136 40" stroke="#ffd87a" stroke-width="2"/></g>`,
  outfitBody: `<g id="wl-dress-over"><path d="M154 120 Q 200 130 248 120 L 248 150 L 154 150 Z" fill="#86cfae" stroke="#5ba585" stroke-width="2"/><path d="M172 128 Q 200 140 230 128" fill="none" stroke="#fff6d8" stroke-width="2.5"/></g>`,
  accessory: `<g id="wl-paddle" transform="translate(160,102)">
    <path d="M0 0 L 22 38" stroke="#b98252" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="24" cy="42" rx="7" ry="12" transform="rotate(-30 24 42)" fill="#d9a770" stroke="#a87647" stroke-width="1.5"/>
  </g>`,
  motion: `
  #wl-paddle { animation: wl-paddle 2.4s ease-in-out infinite; transform-origin: 160px 102px; }
  @keyframes wl-paddle { 0%,100% { transform: rotate(-10deg) } 50% { transform: rotate(12deg) } }
  `,
})

define({
  id: 'children', label: '儿童节气球', emoji: '🎈', outfit: '背带裤 + 气球', motion: '开心蹦跳',
  outfitHead: `<g id="wl-pin"><circle cx="70" cy="52" r="7" fill="#ffd86b" stroke="#e5b23f" stroke-width="1.5"/><circle cx="126" cy="48" r="6" fill="#ff95bb" stroke="#e06a96" stroke-width="1.5"/></g>`,
  outfitBody: `<g id="wl-dress-over"><path d="M170 116 L 170 150 M 230 116 L 230 150" stroke="#f2a65a" stroke-width="6" stroke-linecap="round"/><rect x="172" y="126" width="56" height="24" rx="6" fill="#f8bc70" stroke="#d99143" stroke-width="2"/></g>`,
  accessory: `<g id="wl-balloon" transform="translate(268,70)">
    <path d="M0 10 Q -4 38 4 68" fill="none" stroke="#9aa9bd" stroke-width="1.5"/>
    <ellipse cx="0" cy="0" rx="14" ry="17" fill="#ff95bb" stroke="#e06a96" stroke-width="1.5"/>
    <ellipse cx="-5" cy="-6" rx="3" ry="5" fill="#fff" opacity=".6"/>
  </g>`,
  motion: `
  #wlgHead { animation: wl-hop 1.8s ease-in-out infinite; }
  #wl-balloon { animation: wl-balloon 3.2s ease-in-out infinite; transform-origin: 268px 138px; }
  @keyframes wl-hop { 0%,100% { transform: translateY(0) } 45% { transform: translateY(-5px) } }
  @keyframes wl-balloon { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(6deg) } }
  `,
})

define({
  id: 'midautumn', label: '中秋玉兔', emoji: '🌕', outfit: '汉服 + 兔耳', motion: '抱月饼望月',
  outfitHead: `<g id="wl-bunny-ears">
    <ellipse cx="76" cy="16" rx="7" ry="20" transform="rotate(-14 76 16)" fill="#fff6f0" stroke="#e8c7c0" stroke-width="1.5"/>
    <ellipse cx="76" cy="16" rx="3" ry="13" transform="rotate(-14 76 16)" fill="#ffb6cf"/>
    <ellipse cx="120" cy="14" rx="7" ry="20" transform="rotate(14 120 14)" fill="#fff6f0" stroke="#e8c7c0" stroke-width="1.5"/>
    <ellipse cx="120" cy="14" rx="3" ry="13" transform="rotate(14 120 14)" fill="#ffb6cf"/>
  </g>`,
  outfitBody: `<g id="wl-dress-over"><path d="M154 120 Q 200 130 248 120 L 250 150 L 152 150 Z" fill="#c9b8ee" stroke="#9f89cf" stroke-width="2"/><path d="M168 138 Q 200 146 234 138" fill="none" stroke="#fff3cf" stroke-width="2.5"/></g>`,
  accessory: `<g id="wl-mooncake" transform="translate(164,112)">
    <circle cx="0" cy="0" r="13" fill="#f0c27a" stroke="#c7934b" stroke-width="2"/>
    <circle cx="0" cy="0" r="8" fill="none" stroke="#c7934b" stroke-width="1.5"/>
    <text x="-4" y="4" font-size="9" fill="#a56f34">月</text>
  </g>`,
  motion: `
  #wlgHead { animation: wl-moon 5s ease-in-out infinite; }
  @keyframes wl-moon { 0%,100% { transform: rotate(-2deg) } 50% { transform: rotate(3deg) } }
  `,
})

define({
  id: 'national', label: '国庆领巾', emoji: '🇨🇳', outfit: '红领巾 + 小国旗', motion: '敬礼',
  outfitHead: `<g id="wl-flag" transform="translate(268,62)">
    <path d="M0 0 L 0 40" stroke="#b08b58" stroke-width="2.5"/>
    <rect x="0" y="0" width="28" height="18" rx="1" fill="#e03b3b" stroke="#c02c2c" stroke-width="1"/>
    <circle cx="7" cy="6" r="2.5" fill="#ffde59"/><circle cx="12" cy="4" r="1" fill="#ffde59"/>
    <circle cx="13" cy="9" r="1" fill="#ffde59"/><circle cx="10" cy="12" r="1" fill="#ffde59"/>
  </g>`,
  outfitBody: `<g id="wl-dress-over"><path d="M170 110 L 200 128 L 230 110 L 222 130 L 200 138 L 178 130 Z" fill="#e4454f" stroke="#bd2f38" stroke-width="1.5"/></g>`,
  motion: `
  #wl-flag { animation: wl-flag 3s ease-in-out infinite; transform-origin: 268px 102px; }
  @keyframes wl-flag { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(6deg) } }
  `,
})

define({
  id: 'halloween', label: '万圣女巫', emoji: '🎃', outfit: '女巫帽 + 披风', motion: '南瓜灯漂浮',
  outfitHead: witchHat,
  outfitBack: cape('#6b4898', '#3e285c'),
  accessory: `<g id="wl-pumpkin" transform="translate(162,112)">
    <ellipse cx="0" cy="0" rx="13" ry="11" fill="#f28b3c" stroke="#c9651f" stroke-width="1.5"/>
    <path d="M0 -11 L0 -15" stroke="#5e9b68" stroke-width="2.5"/>
    <path d="M-6 -2 L-3 1 L-6 4 Z M6 -2 L3 1 L6 4 Z" fill="#5d2f14"/>
    <path d="M-4 7 Q0 9 4 7" fill="none" stroke="#5d2f14" stroke-width="1.5"/>
  </g>`,
  motion: `
  #wlgHead { animation: wl-float 3.2s ease-in-out infinite; }
  @keyframes wl-float { 0%,100% { transform: translateY(0) rotate(-2deg) } 50% { transform: translateY(-4px) rotate(2deg) } }
  `,
})

define({
  id: 'christmas', label: '圣诞帽围巾', emoji: '🎄', outfit: '圣诞帽 + 围巾', motion: '递礼物',
  outfitHead: santaHat,
  outfitBody: scarf('#e04b5a', '#fff8f4'),
  accessory: `<g id="wl-gift" transform="translate(164,108)">
    <rect x="-13" y="-8" width="26" height="24" rx="3" fill="#59b88a" stroke="#3d8e66" stroke-width="1.5"/>
    <rect x="-13" y="-2" width="26" height="5" fill="#ffd87a"/>
    <rect x="-3" y="-8" width="6" height="24" fill="#ffd87a"/>
    <path d="M0 -8 C -10 -18 -16 -8 0 -8 C 16 -8 10 -18 0 -8" fill="none" stroke="#ffd87a" stroke-width="2.5"/>
  </g>`,
  motion: `
  #wl-gift { animation: wl-gift 3s ease-in-out infinite; transform-origin: 164px 120px; }
  #wlgSparkles { animation-duration: 2.2s; }
  @keyframes wl-gift { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(5deg) translateY(-2px) } }
  `,
})

// ---- Four seasons ---------------------------------------------------------
define({
  id: 'season-spring', label: '春日樱花', emoji: '🌸', outfit: '樱花发环 + 纱披', motion: '随风轻摆',
  outfitHead: `<g id="wl-sakura">
    <circle cx="62" cy="48" r="5" fill="#ffb3cc"/><circle cx="72" cy="41" r="6" fill="#ff9ec1"/>
    <circle cx="84" cy="38" r="4.5" fill="#ffc7dc"/><circle cx="126" cy="44" r="5" fill="#ffb3cc"/>
    <path d="M126 44 Q 136 36 146 42" fill="none" stroke="#8fbf8a" stroke-width="2"/>
  </g>`,
  outfitBack: cape('#ffd6e4', '#e8a5c0'),
  accessory: `<g id="wl-flower" transform="translate(164,112)">
    <circle cx="0" cy="-6" r="5" fill="#ffb3cc"/><circle cx="6" cy="0" r="5" fill="#ffb3cc"/>
    <circle cx="0" cy="6" r="5" fill="#ffb3cc"/><circle cx="-6" cy="0" r="5" fill="#ffb3cc"/>
    <circle cx="0" cy="0" r="4" fill="#ffe27a"/>
  </g>`,
  motion: `
  #wlgHead { animation-duration: 4.6s; }
  #wl-flower { animation: wl-sway 4s ease-in-out infinite; transform-origin: 164px 112px; }
  @keyframes wl-sway { 0%,100% { transform: rotate(-8deg) } 50% { transform: rotate(8deg) } }
  `,
})

define({
  id: 'season-summer', label: '夏日草帽', emoji: '☀️', outfit: '草帽 + 墨镜', motion: '悠闲扇风',
  outfitHead: strawHat + `<g id="wl-shades"><rect x="66" y="79" width="26" height="13" rx="6" fill="#2c3e54" opacity=".9"/><rect x="104" y="79" width="26" height="13" rx="6" fill="#2c3e54" opacity=".9"/><path d="M92 84 Q98 81 104 84" stroke="#2c3e54" stroke-width="2.5"/></g>`,
  accessory: `<g id="wl-watermelon" transform="translate(166,112)">
    <path d="M-12 6 A 12 12 0 0 0 12 6 Z" fill="#57b877" stroke="#3e9460" stroke-width="1.5"/>
    <path d="M-10 6 A 10 10 0 0 0 10 6 Z" fill="#f26b78"/>
    <circle cx="-4" cy="2" r="1.2" fill="#3a2323"/><circle cx="3" cy="3" r="1.2" fill="#3a2323"/>
  </g>`,
  motion: `
  #wl-watermelon { animation: wl-relax 3.6s ease-in-out infinite; transform-origin: 166px 112px; }
  @keyframes wl-relax { 0%,100% { transform: rotate(-3deg) } 50% { transform: rotate(4deg) } }
  `,
})

define({
  id: 'season-autumn', label: '秋日枫叶', emoji: '🍂', outfit: '枫叶披肩 + 贝雷帽', motion: '捧杯暖手',
  outfitHead: `<g id="wl-beret"><path d="M58 46 C 62 24 92 14 122 24 C 138 30 142 42 136 50 Q 98 44 58 46 Z" fill="#c9754b" stroke="#9c5332" stroke-width="2"/><path d="M98 18 L102 12" stroke="#9c5332" stroke-width="3" stroke-linecap="round"/></g>`,
  outfitBack: cape('#e8a56c', '#c47a47'),
  accessory: `<g id="wl-cocoa" transform="translate(164,110)">
    <path d="M-9 0 L9 0 L7 18 L-7 18 Z" fill="#f7ece0" stroke="#c9ab91" stroke-width="1.5"/>
    <path d="M9 3 Q 16 6 9 12" fill="none" stroke="#c9ab91" stroke-width="2"/>
    <path d="M-4 -4 Q -6 -10 -2 -14 M4 -4 Q 6 -10 2 -14" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>
  </g>`,
  motion: `
  #wl-cocoa { animation: wl-sip 4s ease-in-out infinite; transform-origin: 164px 126px; }
  @keyframes wl-sip { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
  `,
})

define({
  id: 'season-winter', label: '冬日毛线帽', emoji: '❄️', outfit: '毛线帽 + 围巾', motion: '缩手取暖',
  outfitHead: knitHat('#8eb8e0', '#f2f8ff'),
  outfitBody: scarf('#7fb2e0', '#f2f8ff'),
  accessory: `<g id="wl-tea" transform="translate(164,110)">
    <path d="M-9 0 L9 0 L7 19 L-7 19 Z" fill="#f3d3b6" stroke="#c9a07a" stroke-width="1.5"/>
    <ellipse cx="0" cy="0" rx="9" ry="3" fill="#fff8f0" stroke="#c9a07a" stroke-width="1"/>
    <path d="M-3 -4 Q -5 -10 -1 -13 M3 -4 Q 5 -10 1 -13" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
  </g>`,
  motion: `
  #wlgHead { animation-duration: 4.2s; }
  #wl-tea { animation: wl-sip 4.5s ease-in-out infinite; transform-origin: 164px 126px; }
  @keyframes wl-sip { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-3px) } }
  `,
})

// ---- Inject outfit/accessory layers into the base SVG ---------------------
function buildSvg(theme, source) {
  let svg = source || base
  const style = `<style>${BASE_STYLE}\n${theme.motion || ''}</style>\n`
  svg = svg.replace('</defs>', `</defs>\n  ${style}`)
  const back = theme.outfitBack ? `  <g id="wl-outfit-back">\n${theme.outfitBack}\n  </g>\n` : ''
  svg = svg.replace('  <!-- ======== 双马尾', `${back}  <!-- ======== 双马尾`)
  const body = theme.outfitBody ? `  <g id="wl-outfit-body">\n${theme.outfitBody}\n  </g>\n` : ''
  svg = svg.replace('  <!-- 胸鳍', `${body}  <!-- 胸鳍`)
  const head = theme.outfitHead ? `    <g id="wl-outfit-head">\n${theme.outfitHead}\n    </g>\n` : ''
  svg = svg.replace('    <!-- 头顶喷水孔', `${head}    <!-- 头顶喷水孔`)
  const accessory = theme.accessory ? `  <g id="wl-accessory">\n${theme.accessory}\n  </g>\n` : ''
  svg = svg.replace('  <!-- 工作时的小汗滴', `${accessory}  <!-- 工作时的小汗滴`)
  return svg + '\n'
}

// Compact head-only avatar for the panel header and assistant rows.
const AVATAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
  <defs>
    <linearGradient id="avHair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#4f96e8"/>
    </linearGradient>
  </defs>
  <path d="M10 34 C 4 30 4 20 12 20 C 17 20 18 26 16 32 Z" fill="#8ecdf7" stroke="#4a8fd8" stroke-width="1.5"/>
  <path d="M54 34 C 60 30 60 20 52 20 C 47 20 46 26 48 32 Z" fill="#8ecdf7" stroke="#4a8fd8" stroke-width="1.5"/>
  <ellipse cx="32" cy="36" rx="21" ry="20" fill="#ffe9de" stroke="#f6c9b8" stroke-width="1.5"/>
  <path d="M10 36 C 9 18 20 8 32 8 C 45 8 55 18 54 36 Q 49 41 45 36 Q 41 44 36 39 Q 32 47 28 39 Q 23 44 19 37 Q 14 41 10 36 Z" fill="url(#avHair)" stroke="#4a8fd8" stroke-width="1.8"/>
  <path d="M20 20 C 24 15 32 13 39 15 C 33 16 26 18 22 22 Z" fill="#fff" opacity=".4"/>
  <ellipse cx="24" cy="38" rx="4" ry="5" fill="#2d9be6"/><ellipse cx="40" cy="38" rx="4" ry="5" fill="#2d9be6"/>
  <circle cx="22.5" cy="36" r="1.4" fill="#fff"/><circle cx="38.5" cy="36" r="1.4" fill="#fff"/>
  <ellipse cx="17" cy="45" rx="3.5" ry="2" fill="#ffa9c2"/><ellipse cx="47" cy="45" rx="3.5" ry="2" fill="#ffa9c2"/>
  <path d="M29 46 Q 32 50 35 46 Z" fill="#e0607a"/>
  <path d="M21 22 L22.4 25.4 L26 25.6 L23.2 28 L24.2 31.6 L21 29.6 L17.8 31.6 L18.8 28 L16 25.6 L19.6 25.4 Z" fill="#ff9ecb"/>
  <ellipse cx="41" cy="12" rx="3" ry="1.6" fill="#6fafe0"/>
</svg>
`
writeFileSync(join(assetDir, 'avatar.svg'), AVATAR, 'utf8')

const catalog = []
for (const theme of THEMES) {
  const filename = `${theme.id}.svg`
  writeFileSync(join(assetDir, filename), buildSvg(theme, base), 'utf8')
  const perchFilename = `perch-${theme.id}.svg`
  writeFileSync(join(assetDir, perchFilename), buildSvg(theme, perchBase), 'utf8')
  catalog.push({
    id: theme.id,
    file: filename,
    perch: perchFilename,
    image: `images/${theme.id}.webp`,
    label: theme.label,
    emoji: theme.emoji,
    outfit: theme.outfit,
    motion: theme.motion,
  })
}
writeFileSync(join(assetDir, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n', 'utf8')
console.log(`generated ${catalog.length} whale-girl SVGs + catalog.json`)
