/**
 * Chibi whale-girl mascot runtime for the Zotero assistant panel.
 *
 * Renders the MIT-licensed dsh-whale-musume WebP illustrations (embedded as
 * data URIs by build.mjs), picks the holiday/season outfit, swaps activity
 * poses (working / thinking / happy / error / sleep), and perches on the
 * composer's top edge while chatting so the transcript stays unobstructed.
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

  /** Activity-specific poses that override the outfit image while active. */
  var ACTIVITY_IMAGES = {
    working: 'working',
    streaming: 'working',
    happy: 'happy',
    error: 'error',
    sleep: 'sleep',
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
    if (!document || !container || typeof document.createElement !== 'function') return null;

    function images() {
      return opts.images || ns.whaleGirlImages || {};
    }

    var host = document.createElement('div');
    host.setAttribute('class', 'dsh-whale-girl wlg-idle');
    host.setAttribute('aria-hidden', 'true');
    var stage = document.createElement('div');
    stage.setAttribute('class', 'dsh-whale-girl-stage');
    var img = document.createElement('img');
    img.setAttribute('class', 'dsh-whale-girl-img');
    img.setAttribute('alt', '');
    stage.appendChild(img);
    host.appendChild(stage);
    try { container.appendChild(host); } catch (_error) { return null; }

    var currentTheme = 'default';
    var currentActivity = 'idle';
    var perchedState = false;
    var disposed = false;

    function perchImages() {
      return opts.perch || ns.whaleGirlPerch || {};
    }

    function syncImage() {
      var map = images();
      var id = currentTheme;
      var src = '';
      if (perchedState) {
        // Lying/perching pose: head on folded arms, resting on the composer's
        // top edge in the matching holiday/season outfit.
        var perch = perchImages();
        src = perch[currentTheme] || perch.default || '';
        host.setAttribute('data-image', 'perch-' + currentTheme);
      } else {
        var override = ACTIVITY_IMAGES[currentActivity];
        id = (override && map[override]) ? override : currentTheme;
        src = map[id] || map.default || '';
        host.setAttribute('data-image', id);
      }
      if (src) img.setAttribute('src', src);
    }

    function syncClass() {
      host.setAttribute('class', 'dsh-whale-girl ' + ACTIVITIES[currentActivity]
        + (perchedState ? ' dsh-wg-perched' : ''));
    }

    function setTheme(themeId) {
      if (disposed) return;
      var map = images();
      currentTheme = Object.prototype.hasOwnProperty.call(map, themeId)
        ? themeId : 'default';
      host.setAttribute('data-theme', currentTheme);
      syncImage();
    }

    function setActivity(state) {
      if (disposed) return;
      currentActivity = Object.prototype.hasOwnProperty.call(ACTIVITIES, state) ? state : 'idle';
      host.setAttribute('data-activity', currentActivity);
      syncClass();
      syncImage();
    }

    function setPerched(perched) {
      if (disposed) return;
      var on = perched === true;
      if (on === perchedState) return;
      perchedState = on;
      host.setAttribute('data-perched', on ? 'true' : 'false');
      syncClass();
      syncImage();
    }

    function onTap() {
      if (disposed) return;
      if (host.classList) {
        host.classList.remove('wlg-tap');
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
