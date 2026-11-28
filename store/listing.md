# Google Play listing: Color Game

Paste the text blocks as they are (Play shows plain text, so there's no Markdown inside them).

## App name (30 max)

```
Color Game
```

## Short description (80 max, this one is 72)

```
Spot the one tile that's a different color before time runs out. No ads.
```

## Full description (4000 max)

```
How good are your eyes? Every board hides one tile that's slightly lighter than the rest. Find it, tap it, and the next board appears.

QUICK TO LEARN, HARD TO PUT DOWN
• 60 seconds on the clock
• Every right tap adds a second back
• The grid grows from 2 × 2 to 8 × 8
• The difference gets smaller as you go
• One wrong tap and the game is over

SEE WHAT HAPPENED
After each game you can see the level you reached, your hardest grid, your previous best and the exact tile you missed, with how much lighter it was.

COLORBLIND MODE
Turn it on and the odd tile differs only in brightness, never in hue. Anyone can spot it, whatever kind of color vision they have, and the difficulty curve stays the same.

MAKE IT YOURS
• Light and dark themes
• Pick your accent color
• Sounds and vibration, both optional
• English, Italiano, Français, Deutsch, Español and 日本語

TRACK YOUR PROGRESS
Your best score, games played and total score are saved on your device. Beat your best and share your score with friends.

PRIVATE BY DESIGN
No ads, no account, no tracking. Everything is stored on your device and the game works fully offline.

Free to play. If you enjoy it, you can support development on Ko-fi.
```

## Italiano (it-IT)

Play Console → Main store listing → Manage translations → add Italian (it-IT). Graphics: `it/`.

Short description (80 max):

```
Trova la casella di colore diverso prima che scada il tempo. Senza pubblicità.
```

Full description (4000 max):

```
Quanto è buona la tua vista? Ogni griglia nasconde una casella appena più chiara delle altre. Trovala, toccala, e arriva subito la griglia successiva.

FACILE DA IMPARARE, DIFFICILE DA MOLLARE
• 60 secondi sul timer
• Ogni tocco giusto ti restituisce un secondo
• La griglia cresce da 2 × 2 a 8 × 8
• La differenza diventa sempre più piccola
• Basta un tocco sbagliato e la partita finisce

SCOPRI COSA È SUCCESSO
Alla fine di ogni partita vedi il livello raggiunto, la griglia più difficile, il tuo record precedente e la casella esatta che ti è sfuggita, con quanto era più chiara.

MODALITÀ DALTONICI
Attivala e la casella diversa cambia solo in luminosità, mai in tonalità. La trova chiunque, con qualsiasi tipo di visione dei colori, e la difficoltà resta la stessa.

RENDILO TUO
• Tema chiaro e scuro
• Scegli il colore principale
• Suoni e vibrazione, entrambi facoltativi
• Italiano, English, Français, Deutsch, Español e 日本語

SEGUI I TUOI PROGRESSI
Record, partite giocate e punteggio totale sono salvati sul tuo dispositivo. Batti il tuo record e condividi il punteggio con gli amici.

PRIVATO PER SCELTA
Niente pubblicità, niente account, niente tracciamento. Tutto resta sul tuo dispositivo e il gioco funziona completamente offline.

Gratis. Se ti piace, puoi sostenerne lo sviluppo su Ko-fi.
```

## Graphics (in this folder)

| Play Console field | File | Size |
|---|---|---|
| App icon | `icon-512.png` | 512 × 512 |
| Feature graphic | `feature-graphic.png` | 1024 × 500 |
| Phone screenshots | `phone/01…05.png` | 1080 × 1920 (9:16) |
| 7-inch tablet screenshots | `tablet7/01…05.png` | 1152 × 2048 (9:16) |
| 10-inch tablet screenshots | `tablet10/01…05.png` | 1620 × 2880 (9:16) |

Italian (it-IT) versions of the feature graphic and every screenshot are in `it/`, with the same file names and sizes (the app UI and the captions are in Italian). Use them for the Italian translated listing; the icon has no text, so `icon-512.png` works for both.

All graphics are generated: `npm run assets` (icon), `scripts/make-store-graphics.mjs` (feature graphics) and `scripts/make-store-screenshots.mjs` (screenshots, from the real app).

Foldable screenshots are optional, so none are included.

## Other fields

- Category: Games → Casual (or Puzzle). Tags: Color, Reflex, Brain.
- Privacy policy: https://apps.egenesio.com/color/privacy
- Website: https://egenesio.com
