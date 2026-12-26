# BEAT RUSH: notes for Claude

The owner is Italian and not a programmer: reply in Italian, in simple steps, and do as much as possible yourself.

## Rules for the game
- `app/beat-rush.html` is the only game source. One file: no external assets, audio files or libraries.
- Mobile first, 9:16. Rounded shapes. Scenery and character follow the genre. Headbang follows the measured volume. Slow coin economy.
- Saves live in localStorage (`beatrush2`, `beatrush2.good`): old saves must keep loading.
- Every visible text goes through `tr()` and needs EN, IT, ES, FR and DE.
- Ads and purchases go only through `MonetizationManager`. `app/native.js` is the Android adapter, `app/web/web.js` the browser one (no ads, no shop).

## Publish the web version
1. Edit `app/beat-rush.html` and test it in a browser (no console errors, phone and desktop size).
2. `cd app && node build-web.mjs`, commit everything, push to `main`. GitHub Pages serves the root of `main`.

## Publish the Android version
- Package `com.hearstudio.beatrush`. Push a tag such as `v1.0.2`: `.github/workflows/android.yml` builds, signs and uploads it. The version code is 100 + run number.
- Needs the secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `PLAY_SERVICE_ACCOUNT` and the variable `PLAY_TRACK`.
- Only release when the owner asks. `"test": true` in `app/ids.json` means test ads; switch to `false` only for the public release.
- Capacitor stays on version 8: the billing plugin does not support 9.
- Never commit the signing key, its password or the Google service account file: this repository is public.

## Google Play listing and tests
- Write a command in `app/play-command.txt` and push: `status` (reads only), `listing` (adds missing screenshots), `promote internal alpha`. Production is always released by hand.

## CrazyGames
- `cd app && node build-crazygames.mjs` writes `app/portal/dist/index.html` for Basic Launch (no ads, as they require). Add `--ads` for Full Launch.
- Full Launch still needs saves through the SDK `data` module and the SDK locale.
