// ui.js — app-only markup hooks for the native look (Phase 5).
// Injected by scripts/build-web.mjs after the game's theme.js (deferred, so it
// runs after js/script.js). Only adds elements and classes; all styling lives
// in native/app.css, scoped to html[data-platform="ios"|"android"]. The game's
// own elements and logic are untouched: this file talks to the game through
// window.ColorGame and the "color:hook" events re-sent by native/bridge.js.
(function () {
    'use strict';

    var root = document.documentElement;
    var platform = root.dataset.platform;
    if (platform !== 'ios' && platform !== 'android') return;
    var isIOS = platform === 'ios';
    // Settings › Updates: only the Android GitHub build updates itself (native/updates.js)
    var hasUpdates = !!window.ColorAppUpdates;
    // Settings › App icon in the accent colour: Android only (AppIconPlugin)
    var C = window.Capacitor || {};
    var hasAppIcon = !isIOS && (typeof C.isPluginAvailable === 'function' ? C.isPluginAvailable('AppIcon') : !!(C.Plugins && C.Plugins.AppIcon));

    var Str = window.ColorAppStrings;
    var t = Str.t;
    var store = window.ColorStorage;
    var P = (window.Capacitor && window.Capacitor.Plugins) || {};
    var body = document.body;

    function $(sel, el) { return (el || document).querySelector(sel); }
    function el(html) {
        var d = document.createElement('div');
        d.innerHTML = html.trim();
        return d.firstElementChild;
    }
    function game() { return window.ColorGame; }

    // ---------------------------------------------------------------
    // Icons (stroke icons, 24px grid, currentColor)
    // ---------------------------------------------------------------
    function svg(paths, extra) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + paths + '</svg>';
    }
    var I = {
        gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'),
        close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
        pause: svg('<path d="M9 5v14M15 5v14"/>'),
        play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="currentColor"/></svg>',
        share: svg('<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5"/><path d="M8 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/>'),
        back: svg('<path d="M20 12H4M10 18l-6-6 6-6"/>'),
        chevron: svg('<path d="m9 6 6 6-6 6"/>'),
        check: svg('<path d="M20 6 9 17l-5-5"/>'),
        trophy: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>'),
        flame: svg('<path d="M12 22c4 0 7-2.7 7-6.6 0-3.4-2.4-5.6-4-7.4-.4 1.8-1.4 3-2.6 3.3C13.1 8.4 12 5 9 2c.2 3.6-4 6.5-4 11.4C5 19.3 8 22 12 22z"/>'),
        pulse: svg('<path d="M3 12h4l2-5 4 10 2-5h6"/>'),
        vibrate: svg('<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4 9v6M20 9v6"/>'),
        moon: svg('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'),
        globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
        eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
        palette: svg('<path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.9 1.8-1.9 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.3-4-7.7-9-7.7z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
        refresh: svg('<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>'),
        grid: svg('<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>'),
        heart: svg('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'),
    };

    // ---------------------------------------------------------------
    // Fixed bars live on <body>: position:fixed inside the animated
    // .screen (transform) would scroll with it.
    // ---------------------------------------------------------------
    var top = el(
        '<header class="app-top">' +
            '<button type="button" class="app-icon-btn app-close" data-app-label="close">' + I.close + '</button>' +
            '<h1 class="app-top__title" id="app-level"></h1>' +
            '<span class="app-top__spacer"></span>' +
            '<button type="button" class="app-icon-btn app-pause" data-app-label="pause">' + I.pause + '</button>' +
            '<button type="button" class="app-icon-btn app-share" data-app-label="share">' + I.share + '</button>' +
            '<button type="button" class="app-icon-btn app-gear" data-app-label="settings">' + I.gear + '</button>' +
        '</header>',
    );
    var bottom = el(
        '<div class="app-bottom">' +
            '<button type="button" class="app-btn app-btn--primary app-start">' + I.play + '<span data-app-i18n="start"></span></button>' +
            '<button type="button" class="app-btn app-btn--tonal app-home" data-app-i18n="home"></button>' +
            '<button type="button" class="app-btn app-btn--primary app-again" data-app-i18n="playAgain"></button>' +
        '</div>',
    );
    body.insertBefore(top, body.firstChild);
    body.appendChild(bottom);

    // ---------------------------------------------------------------
    // Home: decorative grid + stat cards
    // ---------------------------------------------------------------
    var startScreen = document.getElementById('start-screen');
    var PASTELS = ['#f4a7c0', '#f6c9a0', '#f2e09a', '#b9e7a8', '#a2dae6', '#b8b5f0', '#efc5fb', '#f4a7c0',
        '#f6c9a0', '#f2e09a', '#b9e7a8', '#a2dae6', '#b8b5f0', '#dbaeea', '#b9e7a8', '#a2dae6'];
    var deco = el('<div class="app-deco" aria-hidden="true"></div>');
    PASTELS.forEach(function (c, i) {
        var tile = document.createElement('i');
        tile.style.background = c;
        if (i === 6) tile.className = 'is-odd';
        deco.appendChild(tile);
    });
    var stats = el(
        '<div class="app-stats">' +
            '<div class="app-stat app-stat--best">' + '<span class="app-stat__icon">' + I.trophy + '</span>' +
                '<span class="app-stat__label" data-app-i18n="best"></span><span class="app-stat__val" id="app-best">0</span></div>' +
            '<div class="app-stat"><span class="app-stat__label" data-app-i18n="played"></span><span class="app-stat__val" id="app-played">0</span></div>' +
            '<div class="app-stat app-stat--avg"><span class="app-stat__label" data-app-i18n="avg"></span><span class="app-stat__val" id="app-avg">0</span></div>' +
        '</div>',
    );
    var lede = $('.lede', startScreen);
    lede.after(deco, stats);

    // ---------------------------------------------------------------
    // Game: "HURRY" label, Android time ring, hint / away chip
    // ---------------------------------------------------------------
    var timeCell = $('.hud__cell--end');
    var hurry = el('<span class="app-hurry" data-app-i18n="hurry"></span>');
    $('.hud__label', timeCell).after(hurry);
    var R = 18;
    var CIRC = 2 * Math.PI * R;
    var ring = el(
        '<svg class="app-ring" viewBox="0 0 44 44" aria-hidden="true">' +
            '<circle class="app-ring__track" cx="22" cy="22" r="' + R + '"/>' +
            '<circle class="app-ring__bar" cx="22" cy="22" r="' + R + '" stroke-dasharray="' + CIRC.toFixed(2) + '"/>' +
        '</svg>',
    );
    timeCell.appendChild(ring);
    var hint = el('<p class="app-hint"><span class="app-hint__icon">' + I.flame + '</span><span class="app-hint__text"></span></p>');
    $('#game-screen .board').after(hint);

    // ---------------------------------------------------------------
    // Game over: reason tag, new-best pill, rows, "the one you missed"
    // ---------------------------------------------------------------
    var overScreen = document.getElementById('game-over-screen');
    var overTag = el('<p class="tag app-over-tag"><span data-app-i18n="gameOver"></span><span class="app-over-reason"></span></p>');
    overScreen.insertBefore(overTag, overScreen.firstChild);
    var finalScore = document.getElementById('final-score');
    var scoreRow = el('<div class="app-score-row"></div>');
    finalScore.before(scoreRow);
    scoreRow.appendChild(finalScore);
    var pill = el('<span class="app-newbest">' + I.trophy + '<span data-app-i18n="newBest"></span></span>');
    scoreRow.appendChild(pill);
    var rows = el(
        '<ol class="app-rows">' +
            '<li><span class="app-rows__n">01</span><span class="app-rows__label" data-app-i18n="levelReached"></span><span class="app-rows__val" id="app-r-level"></span></li>' +
            '<li><span class="app-rows__n">02</span><span class="app-rows__label" data-app-i18n="hardestGrid"></span><span class="app-rows__val" id="app-r-grid"></span></li>' +
            '<li><span class="app-rows__n">03</span><span class="app-rows__label" data-app-i18n="previousBest"></span><span class="app-rows__val" id="app-r-prev"></span></li>' +
        '</ol>',
    );
    var missed = el(
        '<div class="app-missed">' +
            '<div class="app-missed__board" aria-hidden="true"></div>' +
            '<div class="app-missed__text"><p class="app-missed__label" data-app-i18n="missed"></p><p class="app-missed__note"></p></div>' +
        '</div>',
    );
    scoreRow.after(rows, missed);

    // ---------------------------------------------------------------
    // Settings (iOS sheet / Android full page) and the option picker
    // ---------------------------------------------------------------
    function row(o) {
        var tag = o.href ? 'a' : o.static ? 'div' : 'button';
        var attrs = o.href ? ' href="' + o.href + '" target="_blank" rel="noopener"' : o.static ? '' : ' type="button"';
        if (o.toggle) attrs += ' role="switch" aria-checked="false"';
        return '<' + tag + ' class="app-row" data-row="' + o.id + '"' + attrs + '>' +
            '<span class="app-row__icon app-row__icon--' + o.id + '">' + o.icon + '</span>' +
            '<span class="app-row__text"><span class="app-row__label" data-app-i18n="' + o.label + '"></span>' +
                (o.sub ? '<span class="app-row__sub"></span>' : '') + '</span>' +
            (o.value ? '<span class="app-row__value"></span>' : '') +
            (o.toggle ? '<span class="app-switch" aria-hidden="true"><i>' + I.check + '</i></span>' : '') +
            (o.chevron ? '<span class="app-row__chev">' + I.chevron + '</span>' : '') +
        '</' + tag + '>';
    }
    var settings = el(
        '<div class="app-sheet app-settings" hidden>' +
            '<div class="app-sheet__scrim"></div>' +
            '<section class="app-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="app-settings-title">' +
                '<span class="app-sheet__grabber" aria-hidden="true"></span>' +
                '<header class="app-sheet__head">' +
                    '<button type="button" class="app-icon-btn app-sheet__back" data-app-label="back">' + I.back + '</button>' +
                    '<h2 id="app-settings-title" data-app-i18n="settings"></h2>' +
                    '<button type="button" class="app-icon-btn app-sheet__close" data-app-label="close">' + I.close + '</button>' +
                '</header>' +
                '<div class="app-sheet__body">' +
                    '<h3 class="app-group-label" data-app-i18n="game"></h3>' +
                    '<div class="app-group">' +
                        row({ id: 'sounds', icon: I.pulse, label: 'sounds', toggle: true }) +
                        row({ id: 'haptics', icon: I.vibrate, label: isIOS ? 'haptics' : 'vibration', toggle: true }) +
                        row({ id: 'colorblind', icon: I.eye, label: 'colorblind', toggle: true }) +
                    '</div>' +
                    '<p class="app-group-note" data-app-i18n="colorblindNote"></p>' +
                    '<h3 class="app-group-label" data-app-i18n="look"></h3>' +
                    '<div class="app-group">' +
                        row({ id: 'appearance', icon: I.moon, label: isIOS ? 'appearance' : 'theme', sub: true, value: true, chevron: true }) +
                        row({ id: 'accent', icon: I.palette, label: 'accent', sub: true, value: true, static: true }) +
                        '<div class="app-swatches" role="radiogroup" data-app-label="accent"></div>' +
                        (hasAppIcon ? row({ id: 'appIcon', icon: I.grid, label: 'appIcon', toggle: true }) : '') +
                        row({ id: 'language', icon: I.globe, label: 'language', sub: true, value: true, chevron: true }) +
                    '</div>' +
                    (hasAppIcon ? '<p class="app-group-note" data-app-i18n="appIconNote"></p>' : '') +
                    '<h3 class="app-group-label" data-app-i18n="about"></h3>' +
                    '<div class="app-group">' +
                        (hasUpdates ? row({ id: 'updates', icon: I.refresh, label: 'updates', sub: true }) : '') +
                        row({ id: 'kofi', icon: I.heart, label: 'support', chevron: true, href: 'https://ko-fi.com/egenesio' }) +
                    '</div>' +
                    (hasUpdates ? '<p class="app-group-note" data-app-i18n="updatesNote"></p>' : '') +
                '</div>' +
            '</section>' +
        '</div>',
    );
    var picker = el(
        '<div class="app-sheet app-picker" hidden>' +
            '<div class="app-sheet__scrim"></div>' +
            '<section class="app-sheet__panel" role="dialog" aria-modal="true">' +
                '<h2 class="app-picker__title"></h2>' +
                '<div class="app-picker__list" role="listbox"></div>' +
            '</section>' +
        '</div>',
    );
    var kofi = el(
        '<div class="app-sheet app-kofi" hidden>' +
            '<div class="app-sheet__scrim"></div>' +
            '<section class="app-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="app-kofi-title" aria-describedby="app-kofi-text">' +
                '<span class="app-kofi__icon">' + I.heart + '</span>' +
                '<h2 id="app-kofi-title" data-app-i18n="kofiTitle"></h2>' +
                '<p id="app-kofi-text" data-app-i18n="kofiText"></p>' +
                '<label class="app-kofi__never"><input type="checkbox"><span data-app-i18n="neverAgain"></span></label>' +
                '<div class="app-kofi__actions">' +
                    '<button type="button" class="app-btn app-btn--tonal app-kofi__later" data-app-i18n="notNow"></button>' +
                    '<a class="app-btn app-btn--primary app-kofi__go" href="https://ko-fi.com/egenesio" target="_blank" rel="noopener" data-app-i18n="support"></a>' +
                '</div>' +
            '</section>' +
        '</div>',
    );
    body.appendChild(settings);
    body.appendChild(picker);
    body.appendChild(kofi);

    function openSheet(sheet) {
        sheet.hidden = false;
        // next frame, so the panel animates in from its hidden position
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { sheet.classList.add('is-open'); });
        });
        body.classList.add('app-sheet-open');
    }
    function closeSheet(sheet) {
        if (sheet.hidden) return;
        sheet.classList.remove('is-open');
        setTimeout(function () {
            sheet.hidden = true;
            if (!document.querySelector('.app-sheet:not([hidden])')) body.classList.remove('app-sheet-open');
        }, 280);
    }
    function isOpen(sheet) { return !sheet.hidden && sheet.classList.contains('is-open'); }

    function openPicker(title, options, current, done) {
        $('.app-picker__title', picker).textContent = title;
        var list = $('.app-picker__list', picker);
        list.innerHTML = '';
        options.forEach(function (o) {
            var b = el('<button type="button" class="app-option" role="option"><span></span><i>' + I.check + '</i></button>');
            b.firstChild.textContent = o.label;
            b.setAttribute('aria-selected', String(o.value === current));
            b.addEventListener('click', function () {
                done(o.value);
                closeSheet(picker);
            });
            list.appendChild(b);
        });
        openSheet(picker);
    }

    settings.querySelector('.app-sheet__scrim').addEventListener('click', function () { closeSheet(settings); });
    settings.querySelector('.app-sheet__close').addEventListener('click', function () { closeSheet(settings); });
    settings.querySelector('.app-sheet__back').addEventListener('click', function () { closeSheet(settings); });
    picker.querySelector('.app-sheet__scrim').addEventListener('click', function () { closeSheet(picker); });

    // --- toggles ---
    function setSwitch(id, on) {
        var b = $('[data-row="' + id + '"]', settings);
        b.setAttribute('aria-checked', String(!!on));
    }
    $('[data-row="sounds"]', settings).addEventListener('click', function () {
        var on = !window.ColorAppSounds.enabled();
        window.ColorAppSounds.setEnabled(on);
        setSwitch('sounds', on);
    });
    $('[data-row="haptics"]', settings).addEventListener('click', function () {
        var on = !window.ColorNative.hapticsEnabled();
        window.ColorNative.setHapticsEnabled(on);
        setSwitch('haptics', on);
        if (on && P.Haptics) P.Haptics.impact({ style: 'LIGHT' }).catch(function () {});
    });

    $('[data-row="colorblind"]', settings).addEventListener('click', function () {
        var on = !window.ColorAppColorblind.enabled();
        window.ColorAppColorblind.setEnabled(on);
        setSwitch('colorblind', on);
        renderOver();
    });

    // --- accent colour: Slate's ten accents (slate-app src/app/theme.ts), teal
    // by default (native/app.css). Each has a deeper shade for the light theme
    // (>= 4.5:1 on its background); the rest (tints, Android tonal roles)
    // derives from --accent in native/app.css. ---
    var ACCENT_KEY = 'native:accent';
    var ACCENTS = [
        ['teal', '#6bb6a3', '#2e7266'],
        ['lime', '#d4ee5e', '#5a7000'],
        ['violet', '#bb86fc', '#6a3fb8'],
        ['apricot', '#e49c69', '#8f4e22'],
        ['amber', '#e0b84c', '#7f5d00'],
        ['sage', '#8bc48a', '#2f7a34'],
        ['pink', '#e58fb4', '#a8346a'],
        ['coral', '#f0785a', '#a34a30'],
        ['periwinkle', '#8fa8ff', '#3f55b8'],
        ['chalk', '#f0eee8', '#1b1b1b'],
    ];
    // accents saved by 1.1 → the nearest of the ten (also in native/bridge.js)
    var OLD_ACCENTS = { green: 'sage', blue: 'periwinkle', purple: 'violet', orange: 'apricot', yellow: 'amber' };
    var accentCss = document.createElement('style');
    accentCss.textContent = ACCENTS.slice(1).map(function (a) {
        var sel = 'html[data-platform][data-accent="' + a[0] + '"]';
        return sel + ' { --accent: ' + a[1] + '; }\n' + sel + '[data-theme="light"] { --accent: ' + a[2] + '; }';
    }).join('\n');
    document.head.appendChild(accentCss);

    function accent() {
        var v = store.getItem(ACCENT_KEY);
        v = OLD_ACCENTS[v] || v;
        return ACCENTS.some(function (a) { return a[0] === v; }) ? v : 'teal';
    }
    function applyAccent() {
        var v = accent();
        if (v === 'teal') delete root.dataset.accent;
        else root.dataset.accent = v;
    }
    // swatches right in the list, like Slate (light theme shows the deeper shade)
    var swatches = $('.app-swatches', settings);
    ACCENTS.forEach(function (a) {
        var b = el('<button type="button" class="app-swatch" role="radio" aria-checked="false"></button>');
        b.dataset.accent = a[0];
        b.style.setProperty('--sw', a[1]);
        b.style.setProperty('--sw-light', a[2]);
        b.addEventListener('click', function () {
            store.setItem(ACCENT_KEY, a[0]);
            applyAccent();
            syncAppIcon();
            renderSettings();
        });
        swatches.appendChild(b);
    });

    // --- app icon (Android): off by default; when on, the launcher icon takes
    // the accent (AppIconPlugin switches activity-aliases when the app goes to
    // the background). Off puts the teal icon back. ---
    var APP_ICON_KEY = 'native:appIcon';
    function appIconOn() { return store.getItem(APP_ICON_KEY) === '1'; }
    function syncAppIcon() {
        if (!hasAppIcon || !P.AppIcon) return;
        P.AppIcon.set({ name: appIconOn() ? accent() : 'teal' }).catch(function () {});
    }
    if (hasAppIcon) {
        $('[data-row="appIcon"]', settings).addEventListener('click', function () {
            var on = !appIconOn();
            store.setItem(APP_ICON_KEY, on ? '1' : '0');
            setSwitch('appIcon', on);
            syncAppIcon();
        });
    }

    // --- updates (Android): native/updates.js does the work; this row shows
    // the status. Tap: install when there is an update, else check now. ---
    var Upd = window.ColorAppUpdates;
    var updRow = $('[data-row="updates"]', settings);
    if (updRow && Upd) {
        updRow.appendChild(el('<span class="app-row__action"></span>'));
        updRow.addEventListener('click', function () {
            var k = Upd.status().kind;
            if (k === 'available' || k === 'needsPermission') Upd.install();
            else if (k !== 'checking' && k !== 'installing') Upd.check();
        });
        Upd.onChange(renderUpdates);
    }
    function renderUpdates() {
        if (!updRow || !Upd) return;
        var s = Upd.status();
        var k = s.kind;
        var sub = k === 'upToDate' ? t('upToDate', { version: s.version })
            : k === 'available' ? t('updateAvailable', { version: s.update.version })
            : k === 'needsPermission' ? t('needsPermission')
            : k === 'installing' ? t('downloading', { percent: s.total ? Math.round((s.received / s.total) * 100) : 0 })
            : k === 'error' ? t('updateError', { message: s.message })
            : t('checking');
        $('.app-row__sub', updRow).textContent = sub;
        var action = $('.app-row__action', updRow);
        action.textContent = k === 'available' || k === 'needsPermission' ? t('install')
            : k === 'upToDate' || k === 'error' ? t('checkNow') : '';
        action.classList.toggle('is-primary', k === 'available' || k === 'needsPermission');
        action.hidden = !action.textContent;
        updRow.setAttribute('aria-busy', String(k === 'checking' || k === 'installing'));
        // a dot on the gear while an update waits
        $('.app-gear', top).classList.toggle('has-badge', k === 'available' || k === 'needsPermission');
    }

    // --- appearance: System follows the phone; Light/Dark are saved ---
    var mq = window.matchMedia('(prefers-color-scheme: light)');
    function appearance() {
        var v = store.getItem('theme');
        return v === 'light' || v === 'dark' ? v : 'system';
    }
    function applySystemTheme() {
        root.setAttribute('data-theme', mq.matches ? 'light' : 'dark');
    }
    function setAppearance(v) {
        if (v === 'system') {
            store.removeItem('theme');
            applySystemTheme();
        } else if (typeof window.applyTheme === 'function') {
            window.applyTheme(v); // the game's own: sets data-theme and saves it
        }
        renderSettings();
    }
    var onScheme = function () { if (appearance() === 'system') applySystemTheme(); };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
    else if (mq.addListener) mq.addListener(onScheme);

    $('[data-row="appearance"]', settings).addEventListener('click', function () {
        openPicker(t(isIOS ? 'appearance' : 'theme'), [
            { value: 'system', label: t(isIOS ? 'system' : 'systemDefault') },
            { value: 'light', label: t('light') },
            { value: 'dark', label: t('dark') },
        ], appearance(), setAppearance);
    });

    // --- language: the game's own switch (lang.js setLanguage) ---
    var LANGS = (typeof SUPPORTED_LANGS !== 'undefined' && SUPPORTED_LANGS) || Object.keys(Str.names);
    $('[data-row="language"]', settings).addEventListener('click', function () {
        openPicker(t('language'), LANGS.map(function (l) {
            return { value: l, label: Str.names[l] || l };
        }), Str.lang(), function (l) {
            if (typeof window.setLanguage === 'function') window.setLanguage(l);
        });
    });

    function renderSettings() {
        setSwitch('sounds', window.ColorAppSounds && window.ColorAppSounds.enabled());
        setSwitch('haptics', window.ColorNative && window.ColorNative.hapticsEnabled());
        setSwitch('colorblind', window.ColorAppColorblind && window.ColorAppColorblind.enabled());
        if (hasAppIcon) setSwitch('appIcon', appIconOn());
        var accRow = $('[data-row="accent"]', settings);
        var acc = accent();
        $('.app-row__value', accRow).textContent = t(acc);
        $('.app-row__sub', accRow).textContent = t(acc);
        Array.prototype.forEach.call(swatches.children, function (b) {
            b.setAttribute('aria-checked', String(b.dataset.accent === acc));
            b.setAttribute('aria-label', t(b.dataset.accent));
        });
        var a = appearance();
        var aLabel = a === 'system' ? t(isIOS ? 'system' : 'systemDefault') : t(a);
        var appRow = $('[data-row="appearance"]', settings);
        $('.app-row__value', appRow).textContent = aLabel;
        $('.app-row__sub', appRow).textContent = aLabel;
        var langRow = $('[data-row="language"]', settings);
        var name = Str.names[Str.lang()] || Str.lang();
        $('.app-row__value', langRow).textContent = name;
        $('.app-row__sub', langRow).textContent = name;
        renderUpdates();
    }

    // ---------------------------------------------------------------
    // State: stats, screens, header, hint
    // ---------------------------------------------------------------
    var STATS_KEY = 'native:stats';
    function loadStats() {
        try {
            var s = JSON.parse(store.getItem(STATS_KEY) || '{}');
            return { played: s.played | 0, total: s.total | 0 };
        } catch (e) {
            return { played: 0, total: 0 };
        }
    }
    function renderHome() {
        var s = loadStats();
        var info = game() ? game().info() : { best: 0 };
        document.getElementById('app-best').textContent = info.best;
        document.getElementById('app-played').textContent = s.played;
        document.getElementById('app-avg').textContent = s.played ? Math.round(s.total / s.played) : 0;
    }

    function renderLevel() {
        var info = game() && game().info();
        document.getElementById('app-level').textContent = info ? t('level', { n: info.level }) : '';
    }

    function renderHint() {
        var info = game() && game().info();
        var text = $('.app-hint__text', hint);
        var diff = info ? info.best - info.score : -1;
        var chip = info && info.best > 0 && info.score > 0 && diff >= 0 && diff <= 5;
        hint.classList.toggle('is-chip', !!chip);
        if (!chip) text.textContent = t('hint');
        else if (diff === 0) text.textContent = t('tie');
        else text.textContent = diff === 1 ? t('away1') : t('away', { n: diff });
    }

    var timerEl = document.getElementById('timer');
    function renderRing() {
        var left = parseInt(timerEl.textContent, 10) || 0;
        var frac = Math.max(0, Math.min(1, left / 60));
        $('.app-ring__bar', ring).style.strokeDashoffset = (CIRC * (1 - frac)).toFixed(2);
    }
    new MutationObserver(renderRing).observe(timerEl, { childList: true, characterData: true, subtree: true });

    var lastOver = null;
    function channels(rgb) {
        return (rgb.match(/\d+/g) || []).map(Number);
    }
    function renderOver() {
        if (!lastOver) return;
        var d = lastOver.details || {};
        $('.app-over-reason', overTag).textContent = d.reason ? ' · ' + t(d.reason === 'time' ? 'timesUp' : 'wrongTile') : '';
        pill.hidden = !d.isNewBest;
        document.getElementById('app-r-level').textContent = d.level || 0;
        document.getElementById('app-r-grid').textContent = d.maxGridSize ? d.maxGridSize + ' × ' + d.maxGridSize : '–';
        document.getElementById('app-r-prev').textContent = d.previousBest || 0;

        var b = d.board;
        missed.hidden = !b;
        if (!b) return;
        var board = $('.app-missed__board', missed);
        board.innerHTML = '';
        board.style.setProperty('--n', b.size);
        var cb = window.ColorAppColorblind;
        var colors = cb && cb.enabled() ? cb.pair(b.base, d.level) : b;
        for (var i = 0; i < b.size * b.size; i++) {
            var dot = document.createElement('i');
            dot.style.background = i === b.oddIndex ? colors.odd : colors.base;
            if (i === b.oddIndex) dot.className = 'is-odd';
            else if (i === b.tappedIndex) dot.className = 'is-tapped';
            board.appendChild(dot);
        }
        var base = channels(b.base);
        var odd = channels(b.odd);
        var delta = Math.max.apply(null, odd.map(function (v, k) { return v - base[k]; }));
        $('.app-missed__note', missed).textContent = t('lighter', { d: delta, l: d.level });
    }

    document.addEventListener('color:hook', function (e) {
        var name = e.detail.name;
        var args = e.detail.args;
        if (name === 'start' || name === 'correct') {
            renderLevel();
            renderHint();
        } else if (name === 'gameOver') {
            lastOver = { score: args[0], details: args[1] };
            var s = loadStats();
            s.played += 1;
            s.total += args[0] | 0;
            store.setItem(STATS_KEY, JSON.stringify(s));
            renderOver();
            maybeAskKofi(s.played);
        }
    });

    // ---------------------------------------------------------------
    // Ko-fi pop-up: now and then on the game-over screen, never during a
    // game. Not before the 3rd game, at least 5 games apart, 1 in 4 chance
    // after that; "Don't show this again" turns it off for good.
    // ---------------------------------------------------------------
    var KOFI_NEVER = 'native:kofiNever';
    var KOFI_LAST = 'native:kofiLast'; // games played when it last showed
    var kofiTimer = null;
    var kofiNever = $('.app-kofi__never input', kofi);
    function maybeAskKofi(played) {
        if (store.getItem(KOFI_NEVER) === '1' || played < 3) return;
        var last = parseInt(store.getItem(KOFI_LAST), 10) || 0;
        if (last && played - last < 5) return;
        if (Math.random() >= 0.25) return;
        clearTimeout(kofiTimer);
        // a moment later, so the score lands first
        kofiTimer = setTimeout(function () {
            kofiTimer = null;
            if (body.dataset.screen !== 'over' || !settings.hidden || !picker.hidden) return;
            store.setItem(KOFI_LAST, String(played));
            kofiNever.checked = false;
            openSheet(kofi);
        }, 1200);
    }
    function closeKofi() {
        if (kofiNever.checked) store.setItem(KOFI_NEVER, '1');
        closeSheet(kofi);
    }
    $('.app-sheet__scrim', kofi).addEventListener('click', closeKofi);
    $('.app-kofi__later', kofi).addEventListener('click', closeKofi);
    // the link opens Ko-fi in the browser; close the pop-up behind it
    $('.app-kofi__go', kofi).addEventListener('click', function () { setTimeout(closeKofi, 300); });

    // body[data-screen] = start | game | over, from the game's own .active class
    var screens = { 'start-screen': 'start', 'game-screen': 'game', 'game-over-screen': 'over' };
    function syncScreen() {
        var active = document.querySelector('.screen.active');
        var s = (active && screens[active.id]) || 'start';
        if (body.dataset.screen === s) return;
        body.dataset.screen = s;
        if (s !== 'over') { clearTimeout(kofiTimer); kofiTimer = null; }
        if (s === 'start') renderHome();
        if (s === 'game') { renderLevel(); renderHint(); }
        window.scrollTo(0, 0);
    }
    Object.keys(screens).forEach(function (id) {
        new MutationObserver(syncScreen).observe(document.getElementById(id), { attributes: true, attributeFilter: ['class'] });
    });

    // pause button shows play while paused
    var overlay = document.getElementById('paused-overlay');
    var pauseBtn = $('.app-pause', top);
    function syncPaused() {
        var paused = !overlay.hidden;
        pauseBtn.innerHTML = paused ? I.play : I.pause;
        pauseBtn.classList.toggle('is-paused', paused);
    }
    new MutationObserver(syncPaused).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });

    // ---------------------------------------------------------------
    // Buttons
    // ---------------------------------------------------------------
    $('.app-gear', top).addEventListener('click', function () {
        // Settings shows the update status: check unless it is fresh or busy
        if (Upd && ['idle', 'error'].indexOf(Upd.status().kind) !== -1) Upd.check();
        renderSettings();
        openSheet(settings);
    });
    $('.app-close', top).addEventListener('click', function () { game().quit(); });
    pauseBtn.addEventListener('click', function () {
        if (game().state() === 'paused') game().resume();
        else game().pause();
    });
    $('.app-share', top).addEventListener('click', function () {
        var text = t('shareText', { n: lastOver ? lastOver.score : 0 });
        if (P.Share) P.Share.share({ text: text, dialogTitle: t('share') }).catch(function () {});
        else if (navigator.share) navigator.share({ text: text }).catch(function () {});
    });
    $('.app-start', bottom).addEventListener('click', function () { game().start(); });
    $('.app-again', bottom).addEventListener('click', function () { game().start(); });
    $('.app-home', bottom).addEventListener('click', function () { game().quit(); });

    // ---------------------------------------------------------------
    // Language changes, first render, and the Android back button
    // ---------------------------------------------------------------
    Str.onChange(function () {
        renderLevel();
        renderHint();
        renderOver();
        renderSettings();
    });

    window.ColorAppUI = {
        // returns true if it closed something (bridge.js back button)
        back: function () {
            if (isOpen(kofi)) { closeKofi(); return true; }
            if (isOpen(picker)) { closeSheet(picker); return true; }
            if (isOpen(settings)) { closeSheet(settings); return true; }
            return false;
        },
    };

    Str.apply();
    syncScreen();
    renderRing();
    syncPaused();
    if (store && store.ready) store.ready.then(function () { applyAccent(); syncAppIcon(); renderHome(); renderSettings(); });
    else renderHome();
})();
