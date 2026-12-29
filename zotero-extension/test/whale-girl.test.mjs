/** Unit tests for src/whale-girl.js and the embedded whale-musume image library. */
import { test } from 'node:test'
import assert from 'node:assert'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { loadScriptContext } from './load-script.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const assetDir = join(here, '..', 'assets', 'whale-girl')
const catalog = JSON.parse(readFileSync(join(assetDir, 'catalog.json'), 'utf8'))
const images = {}
for (const name of readdirSync(join(assetDir, 'images'))) {
  if (!name.endsWith('.webp')) continue
  images[name.replace(/\.webp$/, '')] = 'data:image/webp;base64,'
    + readFileSync(join(assetDir, 'images', name)).toString('base64')
}
const perch = {}
for (const item of catalog) {
  perch[item.id] = 'data:image/webp;base64,'
    + readFileSync(join(assetDir, item.perchImage)).toString('base64')
}
const hero = {}
for (const item of catalog) {
  hero[item.id] = 'data:image/webp;base64,'
    + readFileSync(join(assetDir, item.heroImage)).toString('base64')
}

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
  const { ns } = loadScriptContext('whale-girl.js', { protocol: false })
  ns.whaleGirlImages = images
  ns.whaleGirlCatalog = catalog
  return ns
}

test('embedded image library covers every holiday, season and activity pose', () => {
  const ids = new Set(catalog.map((c) => c.id))
  for (const id of [
    'default', 'spring', 'valentine', 'newyear', 'labour', 'dragonboat',
    'children', 'midautumn', 'national', 'halloween', 'christmas',
    'season-spring', 'season-summer', 'season-autumn', 'season-winter',
  ]) {
    assert.ok(ids.has(id), `missing catalog entry ${id}`)
    assert.ok(images[id], `missing image ${id}`)
    assert.ok(images[id].startsWith('data:image/webp;base64,'))
  }
  for (const pose of ['avatar', 'working', 'thinking', 'happy', 'error', 'sleep', 'greet']) {
    assert.ok(images[pose], `missing pose image ${pose}`)
  }
  for (const item of catalog) {
    assert.equal(item.image, `images/${item.id}.webp`, `${item.id} image path`)
    assert.ok(perch[item.id], `missing lying pose ${item.perchImage}`)
    assert.ok(perch[item.id].startsWith('data:image/webp;base64,'))
    assert.ok(hero[item.id], `missing hero portrait ${item.heroImage}`)
    assert.ok(hero[item.id].startsWith('data:image/webp;base64,'))
    assert.ok(item.avatarImage, `${item.id} must have a small avatar image`)
    assert.ok(item.greeting && item.greeting.zh && item.greeting.en,
      `${item.id} must have a localized welcome greeting`)
  }
  assert.match(readFileSync(join(here, '..', 'src', 'panel-ui.js'), 'utf8'), /themeGreeting/,
    'empty state must render the themed greeting')
  assert.ok(images.avatar, 'avatar image')
})

test('built assets module embeds the WebP illustrations and avatar', () => {
  const src = readFileSync(join(here, '..', 'src', 'whale-girl-assets.js'), 'utf8');
  assert.match(src, /ns\.whaleGirlAvatar = ns\.whaleGirlImages\.avatar/);
  assert.match(src, /"christmas"\s*:\s*"data:image\/webp;base64,/);
  assert.ok(src.length > 3_000_000, 'all 22 WebP illustrations are embedded');
})

test('createWhaleGirl mounts an img, switches outfits and activity poses, perches', () => {
  const ns = loadMascot()
  const document = { createElement: (tag) => fakeNode(tag) }
  const container = fakeNode('div')
  const wg = ns.whaleGirl.createWhaleGirl({ document, container, images, perch })
  assert.ok(wg)
  assert.equal(container.children.length, 1)
  const host = wg.element
  const stage = host.children[0]
  const img = stage.children[0]
  assert.equal(img.tagName, 'IMG')
  assert.equal(img.getAttribute('src'), images.default)

  wg.setTheme('christmas')
  assert.equal(host.getAttribute('data-theme'), 'christmas')
  assert.equal(img.getAttribute('src'), images.christmas)

  wg.setPerched(true)
  assert.equal(host.getAttribute('data-perched'), 'true')
  assert.match(host.getAttribute('class'), /dsh-wg-perched/)
  assert.equal(img.getAttribute('src'), perch.christmas, 'lying pose matching outfit')

  wg.setActivity('working')
  assert.equal(img.getAttribute('src'), perch.christmas, 'stays lying while working')
  assert.match(host.getAttribute('class'), /dsh-wg-perched/, 'perch survives activity change')

  wg.setActivity('idle')
  assert.equal(img.getAttribute('src'), perch.christmas, 'outfit restored on idle')

  wg.setPerched(false)
  assert.equal(img.getAttribute('src'), images.christmas, 'standing WebP when not perched')

  wg.setTheme('unknown-id')
  assert.equal(host.getAttribute('data-theme'), 'default')

  wg.destroy()
  assert.equal(host.removed, true)
})

test('tapping the mascot replays the bounce', () => {
  const ns = loadMascot()
  const document = { createElement: (tag) => fakeNode(tag) }
  const container = fakeNode('div')
  const wg = ns.whaleGirl.createWhaleGirl({ document, container, images })
  const handler = wg.element.listeners.get('click')
  assert.ok(handler)
  handler()
  assert.match(wg.element.getAttribute('class'), /wlg-tap/)
})
