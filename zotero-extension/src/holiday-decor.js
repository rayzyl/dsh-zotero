/**
 * Holiday decoration for the docked Zotero assistant panel.
 *
 * Pure module: date -> holiday descriptor, plus DOM decoration through the
 * injected document. No Zotero globals, so it can be unit-tested under Node.
 *
 * The decoration is deliberately restrained: a themed header tint, a small
 * ornament beside the title, and a few slow background particles behind the
 * transcript (pointer-events:none, low opacity) so reading is never disturbed.
 *
 * Classic script: publishes `DSHZotero.holidayDecor`.
 */
(function attachHolidayDecor(root) {
  'use strict';

  if (!root) return;
  var ns = (root.DSHZotero = root.DSHZotero || {});

  // Lunar holiday dates (Gregorian month/day) for the years a user is likely
  // to run this extension. Add a year when the next one is published.
  var LUNAR = {
    spring: { // 农历正月初一
      2024: [2, 10], 2025: [1, 29], 2026: [2, 17], 2027: [2, 6],
      2028: [1, 26], 2029: [2, 13], 2030: [2, 3],
    },
    dragonboat: { // 农历五月初五
      2024: [6, 10], 2025: [5, 31], 2026: [6, 19], 2027: [6, 9],
      2028: [5, 28], 2029: [6, 16], 2030: [6, 5],
    },
    midautumn: { // 农历八月十五
      2024: [9, 17], 2025: [10, 6], 2026: [9, 25], 2027: [9, 15],
      2028: [10, 3], 2029: [9, 22], 2030: [9, 12],
    },
  };

  function sameDay(date, month, day, windowDays) {
    var m = date.getMonth() + 1;
    var d = date.getDate();
    var span = windowDays || 0;
    var start = new Date(date.getFullYear(), month - 1, day - span);
    var end = new Date(date.getFullYear(), month - 1, day + span + 1);
    return date >= start && date < end;
  }

  function lunarDay(date, table, windowDays) {
    var entry = table[date.getFullYear()];
    if (!entry) return false;
    return sameDay(date, entry[0], entry[1], windowDays || 0);
  }

  /**
   * Resolve the holiday active on `date`, or null on ordinary days.
   *
   * @param {Date} date - local date to check.
   * @returns {{id: string, name: string, emoji: string, particle: string}|null}
   */
  function holidayForDate(date) {
    if (Object.prototype.toString.call(date) !== '[object Date]' || isNaN(date.getTime())) return null;
    if (sameDay(date, 1, 1, 1)) {
      return { id: 'newyear', name: '元旦', emoji: '🎆', particle: '✦' };
    }
    if (lunarDay(date, LUNAR.spring, 1)) {
      return { id: 'spring', name: '春节', emoji: '🏮', particle: '✿' };
    }
    if (sameDay(date, 2, 14)) {
      return { id: 'valentine', name: '情人节', emoji: '🌸', particle: '♥' };
    }
    if (sameDay(date, 5, 1, 1)) {
      return { id: 'labour', name: '劳动节', emoji: '🌿', particle: '✦' };
    }
    if (lunarDay(date, LUNAR.dragonboat)) {
      return { id: 'dragonboat', name: '端午节', emoji: '🎋', particle: '✦' };
    }
    if (sameDay(date, 6, 1)) {
      return { id: 'children', name: '儿童节', emoji: '🎈', particle: '★' };
    }
    if (lunarDay(date, LUNAR.midautumn)) {
      return { id: 'midautumn', name: '中秋节', emoji: '🌕', particle: '✦' };
    }
    if (sameDay(date, 10, 1, 3)) {
      return { id: 'national', name: '国庆节', emoji: '🎊', particle: '★' };
    }
    if (sameDay(date, 10, 31)) {
      return { id: 'halloween', name: '万圣节', emoji: '🎃', particle: '✦' };
    }
    if (sameDay(date, 12, 24, 2)) {
      return { id: 'christmas', name: '圣诞节', emoji: '❄️', particle: '❄' };
    }
    if (sameDay(date, 12, 31)) {
      return { id: 'newyear-eve', name: '跨年', emoji: '🎆', particle: '✦' };
    }
    return null;
  }

  /**
   * Apply the holiday class and ornament to a built panel.
   *
   * @param {object} panel - the `.dsh-zotero-panel` element.
   * @param {object} header - the `.dsh-zotero-panel-header` element.
   * @param {object} document - owning document.
   * @param {object} [holiday] - descriptor from `holidayForDate`, or null.
   * @returns {object|null} the ornament element, or null.
   */
  function decorate(panel, header, document, holiday) {
    if (!holiday || !panel || !header || !document) return null;
    try {
      panel.setAttribute('class',
        String(panel.getAttribute('class') || '') + ' dsh-holiday dsh-holiday-' + holiday.id);
      var ornament = document.createElement('span');
      ornament.setAttribute('class', 'dsh-holiday-ornament');
      ornament.setAttribute('aria-hidden', 'true');
      ornament.setAttribute('title', holiday.name);
      ornament.textContent = holiday.emoji;
      // Insert before the close button so the title keeps its usual position.
      var close = header.querySelector ? header.querySelector('.dsh-zotero-panel-close') : null;
      if (close && close.parentNode === header) header.insertBefore(ornament, close);
      else header.appendChild(ornament);
      return ornament;
    } catch (_error) {
      return null;
    }
  }

  ns.holidayDecor = {
    holidayForDate: holidayForDate,
    decorate: decorate,
  };
})(
  typeof this !== 'undefined' && this
    ? this
    : (typeof globalThis !== 'undefined' ? globalThis : undefined),
);
