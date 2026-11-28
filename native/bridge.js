// bridge.js — glue between the web game and the native app (Capacitor).
// Copied into www/ by scripts/build-web.mjs and loaded as a plain script in
// <head>, before the game's own scripts. Only exists in the app, never on
// the website. Uses Capacitor.Plugins directly (no bundler).
//
// The game side (color-game repo) offers:
//   window.ColorStorage  ← read by js/store.js if set before it loads
//   window.ColorNative   ← hooks called by js/script.js: correct, wrong,
//                          tick(secondsLeft), gameOver(score), newBest(score)
//   window.ColorGame     → pause(), resume(), quit(), state()
(function () {
    'use strict';

    var Cap = window.Capacitor;
    if (!Cap || !Cap.isNativePlatform || !Cap.isNativePlatform()) return;

    var P = Cap.Plugins;
    var platform = Cap.getPlatform();
    var root = document.documentElement;

    // Set early so app-only CSS applies before first paint
    // (js/platform.js sets the same value again).
    root.dataset.platform = platform;
    // Settings › Accent colour, from the localStorage mirror so it applies
    // before first paint (native/ui.js applies the saved value again once
    // Preferences has loaded).
    try {
        var accent = window.localStorage.getItem('native:accent');
        // accents saved by 1.1 → the nearest of Slate's ten (as in native/ui.js)
        var old = { green: 'sage', blue: 'periwinkle', purple: 'violet', orange: 'apricot', yellow: 'amber' };
        accent = old[accent] || accent;
        if (accent && accent !== 'teal') root.dataset.accent = accent;
    } catch (e) {}

    // -----------------------------------------------------------------
    // Storage: window.ColorStorage, backed by @capacitor/preferences.
    // The game reads synchronously, so everything is loaded into memory
    // first (`ready`), then every write goes to memory, to Preferences,
    // and to localStorage as a fast mirror (the theme is read from it
    // before first paint). iOS may clear WebView localStorage; Preferences
    // survives that.
    // -----------------------------------------------------------------
    var MIGRATED = '__colorgame_migrated';
    var cache = new Map();

    function mirror(fn) {
        try {
            fn(window.localStorage);
        } catch (e) {}
    }
    function persist(promise) {
        if (promise && promise.catch) promise.catch(function (e) {
            console.error('[bridge] Preferences write failed', e);
        });
    }

    function localEntries() {
        var out = [];
        mirror(function (ls) {
            for (var i = 0; i < ls.length; i++) {
                var k = ls.key(i);
                out.push([k, ls.getItem(k)]);
            }
        });
        return out;
    }

    async function loadStorage() {
        var Prefs = P.Preferences;
        var keys = (await Prefs.keys()).keys;

        if (keys.indexOf(MIGRATED) === -1) {
            // First launch with native storage: copy whatever the WebView
            // already had (e.g. an earlier build) into Preferences.
            var entries = localEntries();
            for (var j = 0; j < entries.length; j++) {
                await Prefs.set({ key: entries[j][0], value: entries[j][1] });
            }
            await Prefs.set({ key: MIGRATED, value: '1' });
            keys = (await Prefs.keys()).keys;
        }

        var values = await Promise.all(
            keys.map(function (k) {
                return Prefs.get({ key: k });
            }),
        );
        keys.forEach(function (k, i) {
            if (k !== MIGRATED && values[i].value != null) cache.set(k, values[i].value);
        });

        // Preferences is the source of truth: refresh the localStorage mirror
        mirror(function (ls) {
            cache.forEach(function (v, k) {
                ls.setItem(k, v);
            });
        });
    }

    var ready = loadStorage().catch(function (e) {
        // Fall back to whatever localStorage has, so the game still starts.
        console.error('[bridge] Preferences load failed, using localStorage', e);
        localEntries().forEach(function (kv) {
            cache.set(kv[0], kv[1]);
        });
    });

    window.ColorStorage = {
        ready: ready,
        getItem: function (k) {
            return cache.has(k) ? cache.get(k) : null;
        },
        setItem: function (k, v) {
            v = String(v);
            cache.set(k, v);
            mirror(function (ls) {
                ls.setItem(k, v);
            });
            persist(P.Preferences.set({ key: k, value: v }));
        },
        removeItem: function (k) {
            cache.delete(k);
            mirror(function (ls) {
                ls.removeItem(k);
            });
            persist(P.Preferences.remove({ key: k }));
        },
    };

    // -----------------------------------------------------------------
    // Haptics: window.ColorNative (called by the game via nativeHook).
    // A wrong tap calls wrong() then gameOver(); a new best calls
    // gameOver() then newBest(). Only one buzz is played for each.
    // -----------------------------------------------------------------
    var HAPTICS_KEY = 'native:haptics';
    function hapticsEnabled() {
        return window.ColorStorage.getItem(HAPTICS_KEY) !== '0';
    }
    function haptic(fn) {
        if (!hapticsEnabled() || !P.Haptics) return;
        try {
            var r = fn(P.Haptics);
            if (r && r.catch) r.catch(function () {});
        } catch (e) {}
    }
    var justWrong = false;
    var pendingOver = null;
    var nativeHooks = {
        start: function () {},
        correct: function () {
            haptic(function (h) { return h.impact({ style: 'LIGHT' }); });
        },
        wrong: function () {
            justWrong = true;
            haptic(function (h) { return h.notification({ type: 'ERROR' }); });
        },
        tick: function (secondsLeft) {
            var style = secondsLeft <= 3 ? 'MEDIUM' : 'LIGHT';
            haptic(function (h) { return h.impact({ style: style }); });
        },
        gameOver: function () {
            if (justWrong) {
                justWrong = false;
                return;
            }
            // time ran out; wait a moment in case newBest() follows
            pendingOver = setTimeout(function () {
                pendingOver = null;
                haptic(function (h) { return h.notification({ type: 'WARNING' }); });
            }, 0);
        },
        newBest: function () {
            clearTimeout(pendingOver);
            pendingOver = null;
            justWrong = false;
            haptic(function (h) { return h.notification({ type: 'SUCCESS' }); });
        },
    };

    // Every hook is also re-sent as a "color:hook" DOM event, so the app-only
    // UI (native/ui.js) and sounds (native/sounds.js) can follow the game.
    window.ColorNative = {
        hapticsEnabled: hapticsEnabled,
        setHapticsEnabled: function (on) {
            window.ColorStorage.setItem(HAPTICS_KEY, on ? '1' : '0');
        },
    };
    Object.keys(nativeHooks).forEach(function (name) {
        window.ColorNative[name] = function () {
            var args = Array.prototype.slice.call(arguments);
            nativeHooks[name].apply(null, args);
            document.dispatchEvent(new CustomEvent('color:hook', { detail: { name: name, args: args } }));
        };
    });

    // -----------------------------------------------------------------
    // Backgrounding: reuse the game's own "tab hidden" path, which pauses
    // the game. The WebView doesn't always report itself as hidden, so we
    // force document.hidden while the app is in the background.
    // -----------------------------------------------------------------
    var backgrounded = false;
    function setBackground(bg) {
        if (bg === backgrounded) return;
        backgrounded = bg;
        if (bg) {
            Object.defineProperty(document, 'hidden', { configurable: true, get: function () { return true; } });
            Object.defineProperty(document, 'visibilityState', { configurable: true, get: function () { return 'hidden'; } });
        } else {
            delete document.hidden; // back to the real getters
            delete document.visibilityState;
        }
        document.dispatchEvent(new Event('visibilitychange'));
        // belt and braces, in case the game's listener isn't there yet
        if (bg && window.ColorGame) window.ColorGame.pause();
    }

    function onApp(event, fn) {
        try {
            P.App.addListener(event, fn);
        } catch (e) {}
    }
    onApp('pause', function () { setBackground(true); });
    onApp('resume', function () { setBackground(false); syncStatusBar(); });
    onApp('appStateChange', function (s) { setBackground(!s.isActive); });

    // -----------------------------------------------------------------
    // Android back button:
    //   Settings or a picker open → close it
    //   language menu open → close it
    //   playing → pause;  paused / game over → start screen
    //   start screen → exit
    // -----------------------------------------------------------------
    onApp('backButton', function () {
        // Settings / pickers from native/ui.js close first
        if (window.ColorAppUI && window.ColorAppUI.back()) return;
        var menu = document.getElementById('lang-menu');
        if (menu && menu.classList.contains('show')) {
            menu.classList.remove('show');
            var toggle = document.getElementById('lang-toggle');
            if (toggle) toggle.setAttribute('aria-expanded', 'false');
            return;
        }
        var game = window.ColorGame;
        var state = game ? game.state() : 'start';
        if (state === 'playing') return game.pause();
        if (state === 'paused' || state === 'over') return game.quit();
        P.App.exitApp();
    });

    // The logo links to "./": on the website that reloads the page, in the
    // app it would reload the whole app. Go to the start screen instead.
    document.addEventListener('click', function (e) {
        var logo = e.target.closest && e.target.closest('.nav__logo');
        if (!logo || !window.ColorGame) return;
        e.preventDefault();
        window.ColorGame.quit();
    });

    // -----------------------------------------------------------------
    // Status bar follows the in-app theme.
    // Style "DARK" = light icons for dark backgrounds.
    // -----------------------------------------------------------------
    function syncStatusBar() {
        var dark = root.getAttribute('data-theme') !== 'light';
        if (P.StatusBar) P.StatusBar.setStyle({ style: dark ? 'DARK' : 'LIGHT' }).catch(function () {});
        // Android only: colour of the strips behind the system bars on older
        // WebViews (same colours as the page background in native/app.css)
        if (P.WindowBackground) {
            P.WindowBackground.setColor({ color: dark ? '#1b1b1b' : '#f0eee8' }).catch(function () {});
        }
    }
    new MutationObserver(syncStatusBar).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    // -----------------------------------------------------------------
    // Splash screen: hide once the game has rendered (with a safety net).
    // -----------------------------------------------------------------
    var splashHidden = false;
    function hideSplash() {
        if (splashHidden || !P.SplashScreen) return;
        splashHidden = true;
        // switching away from the splash theme resets the window background
        // and bar styles, so apply ours again afterwards
        P.SplashScreen.hide({ fadeOutDuration: 200 })
            .catch(function () {})
            .then(function () { setTimeout(syncStatusBar, 250); });
    }
    function domReady() {
        return new Promise(function (resolve) {
            if (document.readyState !== 'loading') resolve();
            else document.addEventListener('DOMContentLoaded', resolve);
        });
    }
    ready
        .then(domReady)
        .then(function () {
            syncStatusBar();
            return document.fonts ? document.fonts.ready : null;
        })
        .then(function () {
            requestAnimationFrame(function () { requestAnimationFrame(hideSplash); });
        });
    setTimeout(hideSplash, 4000);
})();
