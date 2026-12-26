// Writes the public site into the repository root (GitHub Pages serves it from there): the web version of the game, the privacy page and app-ads.txt.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
const ids = JSON.parse(readFileSync('ids.json', 'utf8')), html = readFileSync('beat-rush.html', 'utf8'), js = readFileSync('web/web.js', 'utf8');
const i = html.search(/^<script>/m), head = `<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-512.png"><link rel="apple-touch-icon" href="icon-512.png">
<meta name="description" content="BEAT RUSH: build your track while you run. Free music runner.">
<meta property="og:title" content="BEAT RUSH"><meta property="og:image" content="https://hearstudios.github.io/icon-512.png">
`;
writeFileSync('../index.html', (html.slice(0, i) + '<script>\n' + js + '</script>\n' + html.slice(i)).replace('</title>\n', '</title>\n' + head));
for (const f of ['sw.js', 'manifest.webmanifest', 'icon-512.png']) copyFileSync('web/' + f, '../' + f);
writeFileSync('../app-ads.txt', `google.com, ${ids.admobAppId.match(/pub-\d+/)[0]}, DIRECT, f08c47fec0942fa0\n`);
const privacy = readFileSync('store/privacy.html', 'utf8');
if (/\[[A-Z ]+\]/.test(privacy)) console.log('privacy.html skipped: name, email and date still missing');
else writeFileSync('../privacy.html', privacy);
