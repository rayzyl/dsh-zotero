/** Unit tests for src/holiday-decor.js. */
import { test } from 'node:test'
import assert from 'node:assert'
import { loadScriptContext } from './load-script.mjs'

function loadDecor() {
  const { ns } = loadScriptContext('holiday-decor.js', { protocol: false })
  assert.ok(ns.holidayDecor, 'holiday-decor must publish DSHZotero.holidayDecor')
  return ns.holidayDecor
}

test('holidayForDate knows fixed holidays and their durations', () => {
  const decor = loadDecor()
  assert.equal(decor.holidayForDate(new Date(2026, 0, 1)).id, 'newyear')
  assert.equal(decor.holidayForDate(new Date(2025, 1, 14)).id, 'valentine')
  assert.equal(decor.holidayForDate(new Date(2026, 4, 1)).id, 'labour')
  assert.equal(decor.holidayForDate(new Date(2026, 9, 1)).id, 'national')
  assert.equal(decor.holidayForDate(new Date(2026, 9, 31)).id, 'halloween')
  assert.equal(decor.holidayForDate(new Date(2026, 11, 25)).id, 'christmas')
  assert.equal(decor.holidayForDate(new Date(2026, 11, 31)).id, 'newyear-eve')
  for (const m of [0, 1, 4, 5, 9, 11]) {
    const h = decor.holidayForDate(new Date(2026, m, 1))
    if (h) assert.ok(h.days >= decor.MIN_HOLIDAY_DAYS, `${h.id} lasts >= 3 days`)
  }
})

test('holidayForDate knows lunar holidays per year', () => {
  const decor = loadDecor()
  assert.equal(decor.holidayForDate(new Date(2026, 1, 17)).id, 'spring')
  assert.equal(decor.holidayForDate(new Date(2026, 5, 19)).id, 'dragonboat')
  assert.equal(decor.holidayForDate(new Date(2026, 8, 25)).id, 'midautumn')
  assert.equal(decor.holidayForDate(new Date(2025, 0, 29)).id, 'spring')
})

test('holidayForDate returns null on ordinary days and invalid input', () => {
  const decor = loadDecor()
  assert.equal(decor.holidayForDate(new Date(2026, 2, 10)), null)
  assert.equal(decor.holidayForDate(new Date(2026, 10, 12)), null)
  assert.equal(decor.holidayForDate(new Date('nope')), null)
})

test('holiday duration scales by importance, minimum 3 days', () => {
  const decor = loadDecor()
  assert.equal(decor.holidayForDate(new Date(2025, 1, 14)).days, 3)
  assert.equal(decor.holidayForDate(new Date(2025, 1, 13)), null, 'before start')
  assert.equal(decor.holidayForDate(new Date(2025, 1, 14)).id, 'valentine', 'start day')
  assert.equal(decor.holidayForDate(new Date(2025, 1, 16)).id, 'valentine', 'third day')
  assert.equal(decor.holidayForDate(new Date(2025, 1, 17)), null, 'outside 3-day window')
  assert.equal(decor.holidayForDate(new Date(2026, 1, 20)).id, 'spring', 'Spring Festival 7 days')
  assert.equal(decor.activeOn(new Date(2026, 4, 2), 5, 1, 1), true, 'clamped to 3 days')
  assert.equal(decor.holidayForDate(new Date(2026, 11, 27)).id, 'christmas',
    'Dec 27 is still within the 5-day Christmas window')
})

test('seasonForDate returns the four seasons on ordinary days', () => {
  const decor = loadDecor()
  assert.equal(decor.seasonForDate(new Date(2026, 2, 10)).id, 'spring')
  assert.equal(decor.seasonForDate(new Date(2026, 6, 10)).id, 'summer')
  assert.equal(decor.seasonForDate(new Date(2026, 10, 12)).id, 'autumn')
  assert.equal(decor.seasonForDate(new Date(2026, 11, 27)).id, 'winter')
})

test('decorationForDate prefers holidays over seasons and always decorates', () => {
  const decor = loadDecor()
  const christmas = decor.decorationForDate(new Date(2026, 11, 25))
  assert.equal(christmas.kind, 'holiday')
  assert.equal(christmas.id, 'christmas')
  const ordinary = decor.decorationForDate(new Date(2026, 10, 12))
  assert.equal(ordinary.kind, 'season')
  assert.equal(ordinary.id, 'autumn')
})

function fakeNode(tag) {
  const node = {
    tagName: tag.toUpperCase(),
    attributes: new Map(),
    children: [],
    parentNode: null,
    textContent: '',
    getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null },
    setAttribute(name, value) { this.attributes.set(name, String(value)) },
    appendChild(child) { child.parentNode = this; this.children.push(child); return child },
    insertBefore(child, ref) {
      const at = this.children.indexOf(ref)
      if (at === -1) return this.appendChild(child)
      child.parentNode = this
      this.children.splice(at, 0, child)
      return child
    },
    querySelector(sel) {
      return this.children.find((c) => c.getAttribute('class') === sel.replace('.', '')) || null
    },
  }
  return node
}

test('decorate adds themed class and ornament for holidays and seasons', () => {
  const decor = loadDecor()
  const document = { createElement: (tag) => fakeNode(tag) }
  function makePanel() {
    const panel = fakeNode('vbox')
    panel.setAttribute('class', 'dsh-zotero-panel')
    const header = fakeNode('hbox')
    const close = fakeNode('toolbarbutton')
    close.setAttribute('class', 'dsh-zotero-panel-close')
    header.appendChild(close)
    return { panel, header }
  }
  const a = makePanel()
  const holidayOrnament = decor.decorate(a.panel, a.header, document, decor.decorationForDate(new Date(2026, 11, 25)))
  assert.equal(a.panel.getAttribute('class'), 'dsh-zotero-panel dsh-holiday dsh-holiday-christmas')
  assert.equal(holidayOrnament.textContent, '❄️')
  assert.equal(a.header.children[0], holidayOrnament, 'ornament sits before close button')

  const b = makePanel()
  const seasonOrnament = decor.decorate(b.panel, b.header, document, decor.decorationForDate(new Date(2026, 10, 12)))
  assert.equal(b.panel.getAttribute('class'), 'dsh-zotero-panel dsh-season dsh-season-autumn')
  assert.equal(seasonOrnament.textContent, '🍂')
  assert.equal(decor.decorate(b.panel, b.header, document, null), null)
})
