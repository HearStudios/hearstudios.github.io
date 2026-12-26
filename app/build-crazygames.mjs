// Writes portal/dist/index.html for CrazyGames. Add --ads for the Full Launch version.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('beat-rush.html', 'utf8'), i = html.search(/^<script>/m), ads = process.argv.includes('--ads');
const js = readFileSync('portal/crazygames.js', 'utf8').replace('/*ADS*/false', String(ads));
mkdirSync('portal/dist', { recursive: true });
writeFileSync('portal/dist/index.html', html.slice(0, i) + '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>\n<script>\n' + js + '</script>\n' + html.slice(i));
console.log('portal/dist/index.html, ads ' + (ads ? 'on' : 'off'));
