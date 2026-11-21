# color-game-app

iOS and Android apps for [color-game](https://github.com/acrazypie/color-game), built with Capacitor.
The game itself lives in the `web/` submodule and is never edited from here.

## Setup

```bash
git clone --recurse-submodules <this repo>
npm ci
```

## Commands

| Command | What it does |
|---|---|
| `npm run build` | copies the game from `web/` into `www/` (and injects `native/` once it exists) |
| `npm run sync` | build + `cap sync` (copies into the native projects) |
| `npm run android` | sync + open Android Studio |
| `npm run ios` | sync + open Xcode (macOS only) |
| `WEB_DIR=../color-game npm run sync` | build from a local, unpushed web checkout |
| `PREVIEW=ios npm run build` | app UI in a desktop browser with a fake Capacitor (`python3 -m http.server -d www`); run `npm run build` again before syncing |

Update the game: `git submodule update --remote web && git add web && git commit`.

## Layout

- `web/` — the game (submodule, public repo)
- `scripts/build-web.mjs` — the copy step (no bundler); ships `index.html`, `css/`, `js/`, `lang/`, `fonts/`, `icons/` only
- `scripts/preview-stub.js` — fake Capacitor for `PREVIEW` builds
- `android/`, `ios/` — generated native projects (committed)

## Android without Android Studio

```bash
cd android && ./gradlew assembleDebug    # needs ANDROID_HOME or android/local.properties
~/Android/Sdk/emulator/emulator -avd sudoku_api36 -gpu host   # -gpu host: default GPU mode crashes on Wayland
adb install -r app/build/outputs/apk/debug/app-debug.apk
```
