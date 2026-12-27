/** Unit tests for src/whale-girl.js and the generated outfit asset library. */
import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { loadScriptContext } from './load-script.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const assetDir = join(here, '..', 'assets', 'whale-girl')
const catalog = JSON.parse(readFileSync(join(assetDir, 'catalog.json'), 'utf8'))
const assets = {}
for (const item of catalog) assets[item.id] = readFileSync(join(assetDir, item.file), 'utf8')
assets.avatar = readFileSync(join(assetDir, 'avatar.svg'), 'utf8')

function fakeNode(tag) {
  const node = {
    tagName: tag.toUpperCase(),
    children: [],
    attributes: new Map(),
    innerHTML: '',
    listeners: new Map(),
    removed: false,
    setAttribute(k, v) { this.attributes.set(k, String(v)) },
    getAttribute(k) { return this.attributes.has(k) ? this.attributes.get(k) : null },
    appendChild(c) { this.children.push(c); return c },
    addEventListener(k, fn) { this.listeners.set(k, fn) },
    removeEventListener(k) { this.listeners.delete(k) },
    remove() { this.removed = true },
  }
  return node
}

function loadMascot() {
  const { ns, ctx } = loadScriptContext('whale-girl.js', { protocol: false })
  ns.whaleGirlAssets = assets
  ns.whaleGirlCatalog = catalog
  return { ns, ctx }
}

test('generated asset library has an outfit for every holiday and season', () => {
  const ids = new Set(catalog.map((c) => c.id))
  for (const id of [
    'default', 'spring', 'valentine', 'newyear', 'labour', 'dragonboat',
    'children', 'midautumn', 'national', 'halloween', 'christmas',
    'season-spring', 'season-summer', 'season-autumn', 'season-winter',
  ]) assert.ok(ids.has(id), `missing outfit ${id}`)
  assert.ok(assets.avatar.includes('<svg'), 'avatar must be an SVG')
  for (const item of catalog) {
    const svg = assets[item.id]
    assert.ok(svg.trim().startsWith('<svg'), `${item.id} must be a standalone SVG`)
    assert.match(svg, /<style>[\s\S]*@keyframes/, `${item.id} must carry motion keyframes`)
    assert.match(svg, /id="wlgGirl"/, `${item.id} must be based on the chibi whale girl`)
  }
})

test('createWhaleGirl mounts, switches outfits, perches and expresses activity', () => {
  const { ns } = loadMascot()
  const document = { createElement: (tag) => fakeNode(tag) }
  const container = fakeNode('div')
  const wg = ns.whaleGirl.createWhaleGirl({ document, container, assets })
  assert.ok(wg)
  assert.equal(container.children.length, 1)
  const host = wg.element
  assert.equal(host.getAttribute('data-theme'), 'default')
  assert.equal(host.getAttribute('data-perched'), null)

  wg.setTheme('christmas')
  assert.equal(host.getAttribute('data-theme'), 'christmas')
  assert.match(host.children[0].innerHTML, /wl-gift/, 'christmas outfit has a gift')

  wg.setPerched(true)
  assert.equal(host.getAttribute('data-perched'), 'true')
  assert.match(host.getAttribute('class'), /dsh-wg-perched/)

  wg.setActivity('working')
  assert.match(host.getAttribute('class'), /wlg-working/)
  assert.match(host.getAttribute('class'), /dsh-wg-perched/, 'perch survives activity change')

  wg.setTheme('unknown-id')
  assert.equal(host.getAttribute('data-theme'), 'default', 'unknown outfit falls back')

  wg.destroy()
  assert.equal(host.removed, true)
})

test('tapping the mascot replays the bounce', () => {
  const { ns } = loadMascot()
  const document = { createElement: (tag) => fakeNode(tag) }
  const container = fakeNode('div')
  const wg = ns.whaleGirl.createWhaleGirl({ document, container, assets })
  const handler = wg.element.listeners.get('click')
  assert.ok(handler)
  handler()
  assert.match(wg.element.getAttribute('class'), /wlg-tap/)
})
