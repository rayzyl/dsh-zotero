/**
 * Holiday + seasonal decoration for the docked Zotero assistant panel.
 *
 * Pure module: date -> holiday/season descriptor, plus DOM decoration through
 * the injected document. No Zotero globals, so it can be unit-tested under
 * Node.
 *
 * Holidays take precedence over seasons and last at least three days, scaled
 * by importance (e.g. Spring Festival / National Day 7 days, Christmas 5).
 * On ordinary days a restrained four-season theme is applied instead.
 *
 * Classic script: publishes `DSHZotero.holidayDecor`.
 */
(function attachHolidayDecor(root) {
  'use strict';

  if (!root) return;
  var ns = (root.DSHZotero = root.DSHZotero || {});

  /** Minimum holiday display window in days. */
  var MIN_HOLIDAY_DAYS = 3;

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

  /**
   * Whether `date` falls in a `days`-long window centered on month/day.
   * `days` is clamped to at least {@link MIN_HOLIDAY_DAYS}.
   *
   * @param {Date} date - local date.
   * @param {number} month - 1-based month.
   * @param {number} day - day of month.
   * @param {number} [days] - total window length, default 3.
   * @returns {boolean}
   */
  function activeOn(date, month, day, days) {
    var span = Math.max(MIN_HOLIDAY_DAYS, days || MIN_HOLIDAY_DAYS);
    var before = Math.floor((span - 1) / 2);
    var after = span - 1 - before;
    var start = new Date(date.getFullYear(), month - 1, day - before);
    var end = new Date(date.getFullYear(), month - 1, day + after + 1);
    return date >= start && date < end;
  }

  function lunarActiveOn(date, table, days) {
    var entry = table[date.getFullYear()];
    if (!entry) return false;
    return activeOn(date, entry[0], entry[1], days);
  }

  /**
   * Resolve the holiday active on `date`, or null on ordinary days.
   * Every holiday lasts at least 3 days; major ones last longer.
   *
   * @param {Date} date - local date to check.
   * @returns {{kind: 'holiday', id: string, name: string, emoji: string, days: number}|null}
   */
  function holidayForDate(date) {
    if (Object.prototype.toString.call(date) !== '[object Date]' || isNaN(date.getTime())) return null;
    if (lunarActiveOn(date, LUNAR.spring, 7)) {
      return { kind: 'holiday', id: 'spring', name: '春节', emoji: '🏮', days: 7 };
    }
    if (activeOn(date, 10, 1, 7)) {
      return { kind: 'holiday', id: 'national', name: '国庆节', emoji: '🎊', days: 7 };
    }
    if (activeOn(date, 5, 1, 5)) {
      return { kind: 'holiday', id: 'labour', name: '劳动节', emoji: '🌿', days: 5 };
    }
    if (activeOn(date, 12, 24, 5)) {
      return { kind: 'holiday', id: 'christmas', name: '圣诞节', emoji: '❄️', days: 5 };
    }
    if (activeOn(date, 1, 1, 3)) {
      return { kind: 'holiday', id: 'newyear', name: '元旦', emoji: '🎆', days: 3 };
    }
    if (activeOn(date, 12, 31, 3)) {
      return { kind: 'holiday', id: 'newyear-eve', name: '跨年', emoji: '🎆', days: 3 };
    }
    if (lunarActiveOn(date, LUNAR.midautumn, 3)) {
      return { kind: 'holiday', id: 'midautumn', name: '中秋节', emoji: '🌕', days: 3 };
    }
    if (lunarActiveOn(date, LUNAR.dragonboat, 3)) {
      return { kind: 'holiday', id: 'dragonboat', name: '端午节', emoji: '🎋', days: 3 };
    }
    if (activeOn(date, 2, 14, 3)) {
      return { kind: 'holiday', id: 'valentine', name: '情人节', emoji: '🌸', days: 3 };
    }
    if (activeOn(date, 6, 1, 3)) {
      return { kind: 'holiday', id: 'children', name: '儿童节', emoji: '🎈', days: 3 };
    }
    if (activeOn(date, 10, 31, 3)) {
      return { kind: 'holiday', id: 'halloween', name: '万圣节', emoji: '🎃', days: 3 };
    }
    return null;
  }

  /** Four-season theme for non-holiday days (Northern Hemisphere months). */
  function seasonForDate(date) {
    if (Object.prototype.toString.call(date) !== '[object Date]' || isNaN(date.getTime())) return null;
    var month = date.getMonth() + 1;
    if (month >= 3 && month <= 5) {
      return { kind: 'season', id: 'spring', name: '春季', emoji: '🌸' };
    }
    if (month >= 6 && month <= 8) {
      return { kind: 'season', id: 'summer', name: '夏季', emoji: '☀️' };
    }
    if (month >= 9 && month <= 11) {
      return { kind: 'season', id: 'autumn', name: '秋季', emoji: '🍂' };
    }
    return { kind: 'season', id: 'winter', name: '冬季', emoji: '❄️' };
  }

  /** Holiday first, then season — always returns a decoration descriptor. */
  function decorationForDate(date) {
    return holidayForDate(date) || seasonForDate(date);
  }

  /**
   * Apply the decoration class and ornament to a built panel.
   *
   * @param {object} panel - the `.dsh-zotero-panel` element.
   * @param {object} header - the `.dsh-zotero-panel-header` element.
   * @param {object} document - owning document.
   * @param {object} [decor] - descriptor from `decorationForDate`, or null.
   * @returns {object|null} the ornament element, or null.
   */
  function decorate(panel, header, document, decor) {
    if (!decor || !panel || !header || !document) return null;
    try {
      var prefix = decor.kind === 'season' ? 'dsh-season' : 'dsh-holiday';
      panel.setAttribute('class',
        String(panel.getAttribute('class') || '') + ' ' + prefix + ' ' + prefix + '-' + decor.id);
      var ornament = document.createElement('span');
      ornament.setAttribute('class', 'dsh-holiday-ornament');
      ornament.setAttribute('aria-hidden', 'true');
      ornament.setAttribute('title', decor.name);
      ornament.textContent = decor.emoji;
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
    MIN_HOLIDAY_DAYS: MIN_HOLIDAY_DAYS,
    activeOn: activeOn,
    holidayForDate: holidayForDate,
    seasonForDate: seasonForDate,
    decorationForDate: decorationForDate,
    decorate: decorate,
  };
})(
  typeof this !== 'undefined' && this
    ? this
    : (typeof globalThis !== 'undefined' ? globalThis : undefined),
);
