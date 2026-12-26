// Builds www/, creates the Android project the first time, sets the AdMob app ID and syncs.
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
const run = c => execSync(c, { stdio: 'inherit' });
mkdirSync('www', { recursive: true });
await build({ entryPoints: ['native.js'], bundle: true, minify: true, outfile: 'www/native.js' });
const html = readFileSync('beat-rush.html', 'utf8'), i = html.search(/^<script>/m);
writeFileSync('www/index.html', html.slice(0, i) + '<script src="native.js"></script>\n' + html.slice(i));
if (!existsSync('android')) run('npx cap add android');
const ids = JSON.parse(readFileSync('ids.json', 'utf8')), id = ids.admobAppId, res = 'android/app/src/main/';
let s = readFileSync(res + 'res/values/strings.xml', 'utf8').replace(/\s*<string name="admob_app_id">.*?<\/string>/, '');
writeFileSync(res + 'res/values/strings.xml', s.replace('</resources>', `    <string name="admob_app_id">${id}</string>\n</resources>`));
let m = readFileSync(res + 'AndroidManifest.xml', 'utf8');
if (!m.includes('ads.APPLICATION_ID')) writeFileSync(res + 'AndroidManifest.xml', m.replace('</application>', '    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="@string/admob_app_id"/>\n    </application>'));
m = readFileSync(res + 'AndroidManifest.xml', 'utf8');       // portrait, vibration, no advertising ID (child-directed ads)
if (!m.includes('VIBRATE')) writeFileSync(res + 'AndroidManifest.xml', m
  .replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ')
  .replace('<activity', '<activity\n            android:screenOrientation="portrait"')
  .replace('</manifest>', '    <uses-permission android:name="android.permission.VIBRATE"/>\n' + ['com.google.android.gms.permission.AD_ID', 'android.permission.ACCESS_ADSERVICES_AD_ID', 'android.permission.ACCESS_ADSERVICES_ATTRIBUTION', 'android.permission.ACCESS_ADSERVICES_TOPICS'].map(n => `    <uses-permission android:name="${n}" tools:node="remove"/>\n`).join('') + '</manifest>'));
const g = 'android/app/build.gradle';
writeFileSync(g, readFileSync(g, 'utf8').replace(/versionCode \d+/, 'versionCode ' + ids.versionCode).replace(/versionName ".*?"/, `versionName "${ids.versionName}"`));
const clear = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@mipmap/ic_art"/>\n    <foreground android:drawable="@android:color/transparent"/>\n</adaptive-icon>\n';
for (const d of ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']) {
  const m = res + `res/mipmap-${d}/`;
  for (const f of ['ic_launcher', 'ic_launcher_round']) copyFileSync(`icon/legacy-${d}.png`, m + f + '.png');
  copyFileSync(`icon/adaptive-${d}.png`, m + 'ic_art.png');
}
for (const f of ['ic_launcher', 'ic_launcher_round']) writeFileSync(res + `res/mipmap-anydpi-v26/${f}.xml`, clear);
run('npx cap sync android');
console.log('\nDone. Now run: npm run open');
