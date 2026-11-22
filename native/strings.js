// strings.js — text for the app-only UI (native/ui.js), in the game's six
// languages. The web repo's lang/*.json stay untouched: the game keeps
// translating its own elements, and this file follows <html lang>, which the
// game's setLanguage() sets.
//
// Elements with data-app-i18n="key" get their text from here; {n}-style
// placeholders are filled by t(key, { n: 3 }).
(function () {
    'use strict';

    var S = {
        en: {
            settings: 'Settings', game: 'Game', look: 'Look', about: 'About',
            sounds: 'Sounds', haptics: 'Haptics', vibration: 'Vibration',
            appearance: 'Appearance', theme: 'Theme', system: 'System', systemDefault: 'System default',
            light: 'Light', dark: 'Dark', language: 'Language',
            support: 'Support on Ko-fi',
            level: 'Level {n}', hurry: 'Hurry', hint: '+1s for every right tap',
            away: '{n} away from your best', away1: '1 away from your best', tie: 'One more to beat your best',
            best: 'Best', played: 'Played', avg: 'Avg', start: 'Start',
            gameOver: 'Game over', timesUp: "Time's up", wrongTile: 'Wrong tile', finalScore: 'Your final score is',
            newBest: 'new best', levelReached: 'Level reached', hardestGrid: 'Hardest grid', previousBest: 'Previous best',
            missed: 'The one you missed', lighter: "Only {d} points lighter — that's level {l} for you.",
            home: 'Home', playAgain: 'Play again', share: 'Share', close: 'Close', pause: 'Pause', back: 'Back',
            shareText: 'I scored {n} in Color Game. Can you find the different color?',
            accent: 'Accent color', green: 'Green', blue: 'Blue', purple: 'Purple', orange: 'Orange', yellow: 'Yellow', teal: 'Teal',
            colorblind: 'Colorblind mode', colorblindNote: 'The odd tile differs only in brightness, never in hue, so you can spot it with any kind of color vision.',
            kofiTitle: 'Enjoying Color Game?', kofiText: "It's free and has no ads. If you like it, you can support it with a coffee on Ko-fi.", notNow: 'Not now', neverAgain: "Don't show this again",
        },
        it: {
            settings: 'Impostazioni', game: 'Gioco', look: 'Stile', about: 'Info',
            sounds: 'Suoni', haptics: 'Feedback aptico', vibration: 'Vibrazione',
            appearance: 'Aspetto', theme: 'Tema', system: 'Sistema', systemDefault: 'Predefinito di sistema',
            light: 'Chiaro', dark: 'Scuro', language: 'Lingua',
            support: 'Sostienimi su Ko-fi',
            level: 'Livello {n}', hurry: 'Presto', hint: '+1s per ogni tocco giusto',
            away: '{n} dal tuo record', away1: '1 dal tuo record', tie: 'Ancora uno per battere il record',
            best: 'Record', played: 'Partite', avg: 'Media', start: 'Inizia',
            gameOver: 'Game over', timesUp: 'Tempo scaduto', wrongTile: 'Casella sbagliata', finalScore: 'Il tuo punteggio finale è',
            newBest: 'nuovo record', levelReached: 'Livello raggiunto', hardestGrid: 'Griglia più difficile', previousBest: 'Record precedente',
            missed: 'Quella che ti è sfuggita', lighter: 'Solo {d} punti più chiara — il tuo livello {l}.',
            home: 'Home', playAgain: 'Gioca ancora', share: 'Condividi', close: 'Chiudi', pause: 'Pausa', back: 'Indietro',
            shareText: 'Ho fatto {n} punti a Color Game. Riesci a trovare il colore diverso?',
            accent: 'Colore principale', green: 'Verde', blue: 'Blu', purple: 'Viola', orange: 'Arancione', yellow: 'Giallo', teal: 'Verde acqua',
            colorblind: 'Modalità daltonici', colorblindNote: 'La casella diversa cambia solo in luminosità, mai in tonalità: la trovi con qualsiasi tipo di visione dei colori.',
            kofiTitle: 'Ti piace Color Game?', kofiText: 'È gratis e senza pubblicità. Se ti piace, puoi sostenerlo offrendomi un caffè su Ko-fi.', notNow: 'Non ora', neverAgain: 'Non mostrare più',
        },
        fr: {
            settings: 'Réglages', game: 'Jeu', look: 'Affichage', about: 'À propos',
            sounds: 'Sons', haptics: 'Retour haptique', vibration: 'Vibration',
            appearance: 'Apparence', theme: 'Thème', system: 'Système', systemDefault: 'Par défaut du système',
            light: 'Clair', dark: 'Sombre', language: 'Langue',
            support: 'Soutenir sur Ko-fi',
            level: 'Niveau {n}', hurry: 'Vite', hint: '+1 s à chaque bonne case',
            away: 'À {n} de votre record', away1: 'À 1 de votre record', tie: 'Encore un pour battre votre record',
            best: 'Record', played: 'Parties', avg: 'Moy.', start: 'Commencer',
            gameOver: 'Partie terminée', timesUp: 'Temps écoulé', wrongTile: 'Mauvaise case', finalScore: 'Votre score final est',
            newBest: 'nouveau record', levelReached: 'Niveau atteint', hardestGrid: 'Grille la plus dure', previousBest: 'Record précédent',
            missed: 'Celle qui vous a échappé', lighter: 'Seulement {d} points plus claire — votre niveau {l}.',
            home: 'Accueil', playAgain: 'Rejouer', share: 'Partager', close: 'Fermer', pause: 'Pause', back: 'Retour',
            shareText: "J'ai fait {n} à Color Game. Saurez-vous trouver la couleur différente ?",
            accent: "Couleur d'accent", green: 'Vert', blue: 'Bleu', purple: 'Violet', orange: 'Orange', yellow: 'Jaune', teal: 'Turquoise',
            colorblind: 'Mode daltonien', colorblindNote: 'La case différente ne change que de luminosité, jamais de teinte : vous la repérez quelle que soit votre vision des couleurs.',
            kofiTitle: 'Vous aimez Color Game ?', kofiText: "Il est gratuit et sans publicité. S'il vous plaît, vous pouvez le soutenir en m'offrant un café sur Ko-fi.", notNow: 'Plus tard', neverAgain: 'Ne plus afficher',
        },
        de: {
            settings: 'Einstellungen', game: 'Spiel', look: 'Darstellung', about: 'Info',
            sounds: 'Töne', haptics: 'Haptik', vibration: 'Vibration',
            appearance: 'Erscheinungsbild', theme: 'Design', system: 'System', systemDefault: 'Systemstandard',
            light: 'Hell', dark: 'Dunkel', language: 'Sprache',
            support: 'Auf Ko-fi unterstützen',
            level: 'Level {n}', hurry: 'Schnell', hint: '+1 s für jeden richtigen Tipp',
            away: '{n} bis zu deinem Rekord', away1: '1 bis zu deinem Rekord', tie: 'Noch einer bis zum neuen Rekord',
            best: 'Rekord', played: 'Gespielt', avg: 'Ø', start: 'Start',
            gameOver: 'Spiel vorbei', timesUp: 'Zeit abgelaufen', wrongTile: 'Falsches Feld', finalScore: 'Dein Endergebnis ist',
            newBest: 'neuer Rekord', levelReached: 'Erreichtes Level', hardestGrid: 'Schwierigstes Raster', previousBest: 'Bisheriger Rekord',
            missed: 'Das hast du verpasst', lighter: 'Nur {d} Punkte heller — dein Level {l}.',
            home: 'Start', playAgain: 'Nochmal', share: 'Teilen', close: 'Schließen', pause: 'Pause', back: 'Zurück',
            shareText: 'Ich habe {n} Punkte in Color Game. Findest du die andere Farbe?',
            accent: 'Akzentfarbe', green: 'Grün', blue: 'Blau', purple: 'Lila', orange: 'Orange', yellow: 'Gelb', teal: 'Türkis',
            colorblind: 'Farbenblind-Modus', colorblindNote: 'Das andere Feld unterscheidet sich nur in der Helligkeit, nie im Farbton – so findest du es mit jeder Art von Farbsehen.',
            kofiTitle: 'Gefällt dir Color Game?', kofiText: 'Es ist kostenlos und werbefrei. Wenn es dir gefällt, kannst du es mit einem Kaffee auf Ko-fi unterstützen.', notNow: 'Nicht jetzt', neverAgain: 'Nicht mehr anzeigen',
        },
        es: {
            settings: 'Ajustes', game: 'Juego', look: 'Aspecto', about: 'Acerca de',
            sounds: 'Sonidos', haptics: 'Respuesta háptica', vibration: 'Vibración',
            appearance: 'Apariencia', theme: 'Tema', system: 'Sistema', systemDefault: 'Predeterminado del sistema',
            light: 'Claro', dark: 'Oscuro', language: 'Idioma',
            support: 'Apóyame en Ko-fi',
            level: 'Nivel {n}', hurry: 'Rápido', hint: '+1 s por cada toque correcto',
            away: 'A {n} de tu récord', away1: 'A 1 de tu récord', tie: 'Uno más para batir tu récord',
            best: 'Récord', played: 'Partidas', avg: 'Media', start: 'Empezar',
            gameOver: 'Fin del juego', timesUp: 'Se acabó el tiempo', wrongTile: 'Casilla equivocada', finalScore: 'Tu puntuación final es',
            newBest: 'nuevo récord', levelReached: 'Nivel alcanzado', hardestGrid: 'Cuadrícula más difícil', previousBest: 'Récord anterior',
            missed: 'La que se te escapó', lighter: 'Solo {d} puntos más clara — tu nivel {l}.',
            home: 'Inicio', playAgain: 'Otra vez', share: 'Compartir', close: 'Cerrar', pause: 'Pausa', back: 'Atrás',
            shareText: 'He hecho {n} en Color Game. ¿Encuentras el color diferente?',
            accent: 'Color de acento', green: 'Verde', blue: 'Azul', purple: 'Morado', orange: 'Naranja', yellow: 'Amarillo', teal: 'Turquesa',
            colorblind: 'Modo daltónico', colorblindNote: 'La casilla distinta solo cambia de brillo, nunca de tono: la encuentras con cualquier tipo de visión del color.',
            kofiTitle: '¿Te gusta Color Game?', kofiText: 'Es gratis y sin anuncios. Si te gusta, puedes apoyarlo invitándome a un café en Ko-fi.', notNow: 'Ahora no', neverAgain: 'No volver a mostrar',
        },
        ja: {
            settings: '設定', game: 'ゲーム', look: '表示', about: '情報',
            sounds: 'サウンド', haptics: '触覚フィードバック', vibration: 'バイブレーション',
            appearance: '外観', theme: 'テーマ', system: 'システム', systemDefault: 'システムのデフォルト',
            light: 'ライト', dark: 'ダーク', language: '言語',
            support: 'Ko-fiで応援',
            level: 'レベル {n}', hurry: '急いで', hint: '正解ごとに +1秒',
            away: 'ベストまであと {n}', away1: 'ベストまであと 1', tie: 'あと1つでベスト更新',
            best: 'ベスト', played: 'プレイ', avg: '平均', start: 'スタート',
            gameOver: 'ゲームオーバー', timesUp: '時間切れ', wrongTile: '不正解', finalScore: '最終スコア',
            newBest: 'ベスト更新', levelReached: '到達レベル', hardestGrid: '最大グリッド', previousBest: '前回のベスト',
            missed: '見逃したタイル', lighter: 'たった {d} ポイント明るいだけ — レベル {l}。',
            home: 'ホーム', playAgain: 'もう一度', share: '共有', close: '閉じる', pause: '一時停止', back: '戻る',
            shareText: 'Color Gameで {n} 点！違う色を見つけられる？',
            accent: 'アクセントカラー', green: 'グリーン', blue: 'ブルー', purple: 'パープル', orange: 'オレンジ', yellow: 'イエロー', teal: 'ティール',
            colorblind: '色覚サポート', colorblindNote: '違うタイルは明るさだけが異なり、色合いは変わりません。どんな色覚でも見つけられます。',
            kofiTitle: 'Color Gameを楽しんでいますか？', kofiText: '無料で広告もありません。気に入ったら、Ko-fiでコーヒーをおごって応援してください。', notNow: '今はしない', neverAgain: '今後表示しない',
        },
    };

    // names shown in the language picker, each in its own language
    var NAMES = { en: 'English', it: 'Italiano', fr: 'Français', de: 'Deutsch', es: 'Español', ja: '日本語' };

    function lang() {
        var l = (document.documentElement.getAttribute('lang') || 'en').split('-')[0];
        return S[l] ? l : 'en';
    }

    function t(key, vars) {
        var s = (S[lang()] && S[lang()][key]) || S.en[key] || key;
        if (vars) {
            Object.keys(vars).forEach(function (k) {
                s = s.split('{' + k + '}').join(String(vars[k]));
            });
        }
        return s;
    }

    function apply(rootEl) {
        (rootEl || document).querySelectorAll('[data-app-i18n]').forEach(function (el) {
            el.textContent = t(el.getAttribute('data-app-i18n'));
        });
        (rootEl || document).querySelectorAll('[data-app-label]').forEach(function (el) {
            el.setAttribute('aria-label', t(el.getAttribute('data-app-label')));
        });
    }

    var listeners = [];
    new MutationObserver(function () {
        apply();
        listeners.forEach(function (fn) { fn(lang()); });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    window.ColorAppStrings = {
        t: t,
        apply: apply,
        lang: lang,
        names: NAMES,
        onChange: function (fn) { listeners.push(fn); },
    };
})();
