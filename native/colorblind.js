// colorblind.js — Settings › Colorblind mode (app only).
//
// The game makes the odd tile lighter by adding the same amount to R, G and B.
// Channels near 255 clip, so on many boards the odd tile ends up differing in
// only one or two channels — a change of hue, which colour-blind players may
// not see at all. Here each board is recoloured so both colours share hue and
// chroma and differ only in lightness (OKLab L). Lightness is seen with every
// kind of colour vision, including none, and the difference keeps the game's
// own difficulty curve (bigger gaps early, smaller later).
//
// The game's tiles and logic are untouched: only their background colours are
// swapped after the game draws a board (the original colour is kept in
// data-orig, so switching the mode off mid-game restores it).
(function () {
    'use strict';

    var root = document.documentElement;
    var platform = root.dataset.platform;
    if (platform !== 'ios' && platform !== 'android') return;

    var KEY = 'native:colorblind';
    var store = window.ColorStorage;

    // ---------------------------------------------------------------
    // sRGB ↔ OKLab (Björn Ottosson's reference matrices)
    // ---------------------------------------------------------------
    function toLinear(c) {
        c /= 255;
        return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }
    function toSrgb(c) {
        c = Math.max(0, Math.min(1, c));
        return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
    }
    function rgbToLab(rgb) {
        var r = toLinear(rgb[0]), g = toLinear(rgb[1]), b = toLinear(rgb[2]);
        var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
        var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
        var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
        return [
            0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
        ];
    }
    // OKLab → linear sRGB (may be outside 0..1 when out of gamut)
    function labToLinear(L, a, b) {
        var l = L + 0.3963377774 * a + 0.2158037573 * b;
        var m = L - 0.1055613458 * a - 0.0638541728 * b;
        var s = L - 0.0894841775 * a - 1.291485548 * b;
        l = l * l * l; m = m * m * m; s = s * s * s;
        return [
            4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
        ];
    }
    function inGamut(lin) {
        return lin.every(function (v) { return v >= -1e-4 && v <= 1 + 1e-4; });
    }
    function css(lin) {
        return 'rgb(' + lin.map(toSrgb).join(', ') + ')';
    }
    function channels(rgb) {
        return (String(rgb).match(/\d+/g) || []).slice(0, 3).map(Number);
    }

    // The game's colour gap for a level (js/script.js generateLevel:
    // max(10, min(40, 50 - level)) points per channel). About 0.003 of OKLab
    // lightness per point matches what that gap looks like on unclipped pastels.
    function gapFor(level) {
        return Math.max(10, Math.min(40, 50 - (level | 0)));
    }
    var L_PER_POINT = 0.003;

    /**
     * A base / odd pair that differs only in lightness.
     * @param {string} base The game's base colour, "rgb(r, g, b)"
     * @param {number} level The level the board belongs to
     * @returns {{ base: string, odd: string }}
     */
    function pair(base, level) {
        var dL = gapFor(level) * L_PER_POINT;
        var lab = rgbToLab(channels(base));
        // keep the tiles light (as in the game) with room for the odd one above
        var L = Math.max(0.6, Math.min(lab[0], 0.97 - dL));
        // same hue; reduce chroma only as far as needed to fit both in sRGB
        for (var i = 20; i >= 0; i--) {
            var k = i / 20;
            var lo = labToLinear(L, lab[1] * k, lab[2] * k);
            var hi = labToLinear(L + dL, lab[1] * k, lab[2] * k);
            if (inGamut(lo) && inGamut(hi)) return { base: css(lo), odd: css(hi) };
        }
        var g = labToLinear(L, 0, 0);
        return { base: css(g), odd: css(labToLinear(L + dL, 0, 0)) };
    }

    function enabled() {
        return !!store && store.getItem(KEY) === '1';
    }

    // ---------------------------------------------------------------
    // Recolour the board whenever the game draws one
    // ---------------------------------------------------------------
    var grid = document.getElementById('grid-container');
    function recolor() {
        var tiles = grid.children;
        if (!tiles.length) return;
        var baseOrig = null;
        for (var i = 0; i < tiles.length; i++) {
            var tile = tiles[i];
            if (!tile.dataset.orig) tile.dataset.orig = tile.style.backgroundColor;
            if (!baseOrig && tile.dataset.correct !== 'true') baseOrig = tile.dataset.orig;
        }
        var on = enabled() && baseOrig;
        var level = window.ColorGame ? window.ColorGame.info().level : 1;
        var p = on ? pair(baseOrig, level) : null;
        for (var j = 0; j < tiles.length; j++) {
            var t = tiles[j];
            t.style.backgroundColor = !p ? t.dataset.orig : t.dataset.correct === 'true' ? p.odd : p.base;
        }
    }
    if (grid) new MutationObserver(recolor).observe(grid, { childList: true });

    function setEnabled(on) {
        store.setItem(KEY, on ? '1' : '0');
        root.toggleAttribute('data-colorblind', !!on);
        if (grid) recolor();
    }

    if (store && store.ready) store.ready.then(function () { root.toggleAttribute('data-colorblind', enabled()); });

    window.ColorAppColorblind = {
        enabled: enabled,
        setEnabled: setEnabled,
        pair: pair,
    };
})();
