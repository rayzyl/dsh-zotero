/** Unit tests for src/holiday-decor.js. */
import { test } from 'node:test'
import assert from 'node:assert'
import { loadScriptContext } from './load-script.mjs'

function loadDecor() {
  const { ns } = loadScriptContext('holiday-decor.js', { protocol: false })
  assert.ok(ns.holidayDecor, 'holiday-decor must publish DSHZotero.holidayDecor')
  return ns.holidayDecor
}

test('holidayForDate knows fixed holidays', () => {
  const decor = loadDecor()
  assert.equal(decor.holidayForDate(new Date(2026, 0, 1)).id, 'newyear')
  assert.equal(decor.holidayForDate(new Date(2026, 1, 14)).id, 'valentine')
  assert.equal(decor.holidayForDate(new Date(2026, 4, 1)).id, 'labour')
  assert.equal(decor.holidayForDate(new Date(2026, 9, 1)).id, 'national')
  assert.equal(decor.holidayForDate(new Date(2026, 9, 31)).id, 'halloween')
  assert.equal(decor.holidayForDate(new Date(2026, 11, 25)).id, 'christmas')
  assert.equal(decor.holidayForDate(new Date(2026, 11, 31)).id, 'newyear-eve')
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

test('holiday windows cover adjacent days', () => {
  const decor = loadDecor()
  assert.equal(decor.holidayForDate(new Date(2026, 11, 24)).id, 'christmas')
  assert.equal(decor.holidayForDate(new Date(2026, 11, 26)).id, 'christmas')
  assert.equal(decor.holidayForDate(new Date(2026, 0, 2)).id, 'newyear')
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

test('decorate adds a themed class and an ornament before the close button', () => {
  const decor = loadDecor()
  const document = { createElement: (tag) => fakeNode(tag) }
  const panel = fakeNode('vbox')
  panel.setAttribute('class', 'dsh-zotero-panel')
  const header = fakeNode('hbox')
  const close = fakeNode('toolbarbutton')
  close.setAttribute('class', 'dsh-zotero-panel-close')
  header.appendChild(close)

  const holiday = decor.holidayForDate(new Date(2026, 11, 25))
  const ornament = decor.decorate(panel, header, document, holiday)

  assert.equal(panel.getAttribute('class'), 'dsh-zotero-panel dsh-holiday dsh-holiday-christmas')
  assert.ok(ornament)
  assert.equal(ornament.getAttribute('class'), 'dsh-holiday-ornament')
  assert.equal(ornament.textContent, '❄️')
  assert.equal(header.children[0], ornament, 'ornament sits before close button')
  assert.equal(decor.decorate(panel, header, document, null), null, 'no decoration off-season')
})
