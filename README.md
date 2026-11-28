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
| `npm run ios:xtool` | build and install on a USB iPhone from Linux with xtool (`docs/IOS-XTOOL.md`); `ios:xtool:prep` only prepares the files |
| `WEB_DIR=../color-game npm run sync` | build from a local, unpushed web checkout |
| `PREVIEW=ios npm run build` | app UI in a desktop browser with a fake Capacitor (`python3 -m http.server -d www`); run `npm run build` again before syncing |
| `npm run assets` | regenerate all icons and splash screens from the mark drawn in `scripts/make-assets.mjs` |

Update the game: `git submodule update --remote web && git add web && git commit`.

## Layout

- `web/` — the game (submodule, public repo)
- `scripts/build-web.mjs` — the copy step (no bundler); ships `index.html`, `css/`, `js/`, `lang/`, `fonts/`, `icons/` only
- `scripts/make-assets.mjs` — draws the app icon (Slate's icon style: a 3×3 board of hollow grey tiles, one teal tile with a halo) into `assets/` (icon, adaptive layers, light/dark splash) for `capacitor-assets`. The website keeps its own favicon
- `scripts/preview-stub.js` — fake Capacitor for `PREVIEW` builds
- `native/bridge.js` — storage (Preferences, `window.ColorStorage`), haptics (`window.ColorNative`), pause on background, Android back button, status bar, splash
- `native/ui.js` — app-only markup hooks: top/bottom bars, home stats, Level header, hint chip, game-over details, Settings (iOS sheet / Android page) and pickers
- `native/strings.js` — the app-only strings in the game's 6 languages (follows `<html lang>`; the web repo's lang files stay untouched)
- `native/sounds.js` — synthesised sounds (Web Audio, no files), Settings › Sounds
- `native/updates.js` — in-app updates on Android (Settings › Updates), ported from slate-app: checks the latest GitHub release, offers its `colorgame-*.apk` if newer and GitHub published its SHA-256; `npm test` checks the rules (`scripts/test-update.mjs`)
- `android/app/src/main/java/com/egenesio/colorgame/ApkInstallerPlugin.java` — downloads the APK, checks the SHA-256, hands it to the system installer (`REQUEST_INSTALL_PACKAGES`)
- `native/colorblind.js` — Settings › Colorblind mode: recolours each board so the odd tile differs only in lightness (OKLab), same difficulty curve as the game
- `native/app.css` — app-only CSS (Slate's look: its backgrounds, teal accent, radii and glass; iOS + Android patterns, no selection/callout/overscroll, safe areas), scoped to `html[data-platform="ios|android"]`
- `android/app/src/main/java/com/egenesio/colorgame/WindowBackgroundPlugin.java` — paints the window behind the system bars on WebView < 140
- `android/app/src/main/res/drawable*/splash_mark.xml` — Android 12+ system splash icon (vector, light/dark); generated from the same numbers as `make-assets.mjs`; redo it if the mark changes
- `docs/IOS-TODO.md` — what's needed to build and test on iOS
- `docs/IOS-XTOOL.md` — testing on an iPhone from Linux with xtool (setup, plan, risks)
- `ios-xtool/` — SwiftPM wrapper that xtool builds (uses `ios/App/CapApp-SPM`); `scripts/xtool-prep.mjs` fills its git-ignored `Resources/`
- `.github/workflows/` — `build.yml` (debug APK on every push, iOS Simulator build on `main` or by hand), `release.yml` (signed APK/AAB on a `v*` tag)
- `android/`, `ios/` — generated native projects (committed)

## App behaviour

- Saved values (theme, language, best score) live in Preferences, mirrored to localStorage; existing localStorage is migrated on first launch.
- Going to the background pauses a running game through the game's own pause path (tiles hidden, time kept).
- Android back: closes the language menu → pauses a running game → from paused / game over goes to the start screen → exits from the start screen.
- Saved app-only values: `native:stats` (played, total score), `native:sounds`, `native:haptics`, `native:colorblind`, `native:accent` (one of Slate's ten accents, teal by default; 1.1's green/blue/purple/orange/yellow map to sage/periwinkle/violet/apricot/amber), `native:kofiLast` / `native:kofiNever` (Ko-fi pop-up), `native:updateCheck` (last update check; checks at most every 6 h on launch/resume, and when Settings opens after an error); Appearance › System clears the saved `theme`.
- Ko-fi pop-up: on the game-over screen only, from the 3rd game, at least 5 games apart, 1 in 4 chance; "Don't show this again" turns it off for good.
- Share (game over) uses `@capacitor/share`.
- Haptics: light tap on a correct tile, error on a wrong one, ticks in the last 10 s (stronger in the last 3), warning when time runs out, success on a new best.

## Releasing Android

One-time setup (yours, never in the repo): create a **separate** upload key for this app,
e.g. `keytool -genkeypair -keystore ~/keys/colorgame-upload.jks -storetype PKCS12 -alias upload -keyalg RSA -keysize 4096 -validity 10000`,
then add the repo secrets `ANDROID_KEYSTORE_BASE64` (`base64 -w0 ~/keys/colorgame-upload.jks`),
`ANDROID_KEYSTORE_PASSWORD` and `ANDROID_KEY_ALIAS` (`upload`). Play Console: enable Play App Signing.

1. Bump `versionCode` / `versionName` in `android/app/build.gradle`.
2. Commit, then `git tag v1.0 && git push origin main v1.0`.
3. The Release workflow signs with the upload key, checks that `versionName` matches the tag, and publishes `colorgame-v1.0` with the APK, the AAB and checksums. Upload the AAB to Play Console.

Local signed build: copy `android/keystore.properties.example` to `android/keystore.properties` (git-ignored), fill in the password, then `cd android && ./gradlew assembleRelease bundleRelease`.

## Android without Android Studio

```bash
cd android && ./gradlew assembleDebug    # needs ANDROID_HOME or android/local.properties
~/Android/Sdk/emulator/emulator -avd sudoku_api36 -gpu host   # -gpu host: default GPU mode crashes on Wayland
adb install -r app/build/outputs/apk/debug/app-debug.apk
```
