/**
 * Whale-girl mascot runtime for the Zotero assistant panel.
 *
 * Renders one of the generated standalone SVG outfits inline (so CSS can
 * animate its internal groups), switches outfits by holiday/season, expresses
 * turn activity, and perches on the composer's top edge while chatting so the
 * transcript stays unobstructed.
 *
 * Pure module: no Zotero globals; assets and document are injected.
 * Classic script: publishes `DSHZotero.whaleGirl`.
 */
(function attachWhaleGirl(root) {
  'use strict';

  if (!root) return;
  var ns = (root.DSHZotero = root.DSHZotero || {});

  var ACTIVITIES = {
    idle: 'wlg-idle',
    listening: 'wlg-listening',
    working: 'wlg-working',
    streaming: 'wlg-working',
    happy: 'wlg-happy',
    error: 'wlg-error',
    sleep: 'wlg-sleep',
  };

  /**
   * Create the mascot host inside `container`.
   *
   * @param {object} options - `{ document, container, assets, log, onTap }`.
   * @returns {object|null} controller with `setTheme`, `setActivity`,
   *   `setPerched`, `destroy`.
   */
  function createWhaleGirl(options) {
    var opts = options || {};
    var document = opts.document;
    var container = opts.container;
    var assets = opts.assets || (ns.whaleGirlAssets || {});
    if (!document || !container || typeof document.createElement !== 'function') return null;

    var host = document.createElement('div');
    host.setAttribute('class', 'dsh-whale-girl wlg-idle');
    host.setAttribute('aria-hidden', 'true');
    var stage = document.createElement('div');
    stage.setAttribute('class', 'dsh-whale-girl-stage');
    host.appendChild(stage);
    try { container.appendChild(host); } catch (_error) { return null; }

    var currentTheme = '';
    var currentActivity = 'idle';
    var perchedState = false;
    var disposed = false;

    function setTheme(themeId) {
      if (disposed) return;
      var id = Object.prototype.hasOwnProperty.call(assets, themeId)
        ? themeId : 'default';
      if (id === currentTheme) return;
      currentTheme = id;
      try { stage.innerHTML = String(assets[id] || ''); } catch (_error) {}
      host.setAttribute('data-theme', id);
    }

    function syncClass() {
      host.setAttribute('class', 'dsh-whale-girl ' + ACTIVITIES[currentActivity]
        + (perchedState ? ' dsh-wg-perched' : ''));
    }

    function setActivity(state) {
      if (disposed) return;
      currentActivity = Object.prototype.hasOwnProperty.call(ACTIVITIES, state) ? state : 'idle';
      host.setAttribute('data-activity', currentActivity);
      syncClass();
    }

    function setPerched(perched) {
      if (disposed) return;
      var on = perched === true;
      if (on === perchedState) return;
      perchedState = on;
      host.setAttribute('data-perched', on ? 'true' : 'false');
      syncClass();
    }

    function onTap() {
      if (disposed) return;
      if (host.classList) {
        host.classList.remove('wlg-tap');
        // Force reflow so repeated taps replay the bounce.
        void host.offsetWidth;
        host.classList.add('wlg-tap');
      } else {
        syncClass();
        host.setAttribute('class', host.getAttribute('class') + ' wlg-tap');
      }
      if (typeof opts.onTap === 'function') opts.onTap(currentTheme);
    }

    if (typeof host.addEventListener === 'function') {
      host.addEventListener('click', onTap);
    }

    setTheme('default');
    return {
      element: host,
      setTheme: setTheme,
      setActivity: setActivity,
      setPerched: setPerched,
      destroy: function () {
        disposed = true;
        if (typeof host.removeEventListener === 'function') {
          host.removeEventListener('click', onTap);
        }
        try { host.remove(); } catch (_error) {}
      },
    };
  }

  ns.whaleGirl = {
    createWhaleGirl: createWhaleGirl,
    activities: ACTIVITIES,
  };
})(
  typeof this !== 'undefined' && this
    ? this
    : (typeof globalThis !== 'undefined' ? globalThis : undefined),
);
