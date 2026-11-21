// sounds.js — short synthesised tones for the app (Web Audio, no files).
// Listens to the game's hooks, which native/bridge.js re-dispatches as
// "color:hook" events. Off when Settings › Sounds is off (native:sounds = "0").
(function () {
    'use strict';

    var KEY = 'native:sounds';
    var ctx = null;

    function enabled() {
        return !window.ColorStorage || window.ColorStorage.getItem(KEY) !== '0';
    }

    function audio() {
        if (!ctx) {
            var AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            ctx = new AC();
        }
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
        return ctx;
    }

    // one soft tone: frequency (Hz), start offset and length (s), peak volume
    function tone(freq, at, len, vol, type) {
        var a = audio();
        if (!a) return;
        var t0 = a.currentTime + (at || 0);
        var osc = a.createOscillator();
        var gain = a.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
        osc.connect(gain).connect(a.destination);
        osc.start(t0);
        osc.stop(t0 + len + 0.02);
    }

    var play = {
        correct: function () {
            tone(880, 0, 0.09, 0.08);
            tone(1320, 0.04, 0.1, 0.05);
        },
        wrong: function () {
            tone(196, 0, 0.22, 0.14, 'triangle');
            tone(147, 0.08, 0.28, 0.12, 'triangle');
        },
        tick: function (secondsLeft) {
            tone(secondsLeft <= 3 ? 990 : 660, 0, 0.05, 0.06, 'square');
        },
        timeUp: function () {
            tone(523, 0, 0.18, 0.1);
            tone(392, 0.16, 0.18, 0.1);
            tone(262, 0.32, 0.35, 0.1);
        },
        newBest: function () {
            [523, 659, 784, 1047].forEach(function (f, i) {
                tone(f, i * 0.09, 0.22, 0.09);
            });
        },
    };

    document.addEventListener('color:hook', function (e) {
        if (!enabled()) return;
        var name = e.detail.name;
        var args = e.detail.args;
        try {
            if (name === 'correct') play.correct();
            else if (name === 'wrong') play.wrong();
            else if (name === 'tick') play.tick(args[0]);
            else if (name === 'gameOver') {
                var d = args[1] || {};
                // wrong() already played; a new best gets its own fanfare
                if (d.reason === 'time' && !d.isNewBest) play.timeUp();
            } else if (name === 'newBest') play.newBest();
        } catch (err) {}
    });

    // the audio context can only start after a tap; warm it up on the first one
    document.addEventListener('pointerdown', function warm() {
        if (enabled()) audio();
        document.removeEventListener('pointerdown', warm);
    });

    window.ColorAppSounds = {
        enabled: enabled,
        setEnabled: function (on) {
            if (window.ColorStorage) window.ColorStorage.setItem(KEY, on ? '1' : '0');
        },
    };
})();
