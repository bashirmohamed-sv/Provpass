// Gör webbversionen installerbar på hemskärmen och spelbar utan nät (PWA):
// webbappmanifest, ikoner (PNG ritas här utan extra beroenden) och en service worker.
// Används av web/build.mjs, som skriver allt till dist/site/ (det som publiceras på GitHub Pages).
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';

/** Färger från src/game/theme.ts (LIGHT.accent, LIGHT.bg, DARK.bg). */
export const ACCENT = '#B85200';
export const BG_LIGHT = '#FFF6E6';
export const BG_DARK = '#1E1630';
/** Bakgrunden i ikonen: ljus apelsin, så att klyftan syns tydligt. */
export const ICON_BG = '#FFD9A0';

// ---------- PNG ----------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

/** Kodar pixlar rad för rad som PNG: 3 byte per pixel (RGB) eller 4 (RGBA, med genomskinlighet). */
export function encodePng(width, height, pixels, channels = 3) {
  const row = width * channels;
  const raw = Buffer.alloc((row + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (row + 1)] = 0; // filtertyp 0 (ingen) för varje rad
    pixels.copy(raw, y * (row + 1) + 1, y * row, (y + 1) * row);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bitdjup
  ihdr[9] = channels === 4 ? 6 : 2; // 6 = RGBA, 2 = RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- Ikonen: Klyftan (samma figur som i src/game/art.ts) ----------

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const COLORS = { rind: hex('#F28C1B'), pith: hex('#FFF6E6'), flesh: hex('#FFC46B'), face: hex('#2A2320'), white: [255, 255, 255], red: hex('#E5533D'), leaf: hex('#3F9A56'), stem: hex('#5B4A3E') };

/** Punkten på en andragradskurva (Bézier) vid t. */
const quad = (a, b, c, t) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c;
/** Överkanten och underkanten av en klyfta vid x. Samma kurvor som BODY i art.ts: hörn (±w, y0), topp y1, botten y2. */
function insideWedge(x, y, w, y0, y1, side, y2) {
  if (Math.abs(x) > w) return false;
  const top = quad(y0, y1, y0, (x + w) / (2 * w));
  if (y < top) return false;
  // Sidorna: från (w, y0) via (side, y2 - 4) till (0, y2). Lös t för |x| och jämför y.
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (quad(w, side, 0, m) > Math.abs(x)) lo = m; else hi = m; }
  return y <= quad(y0, y2 - 4, y2, lo);
}
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

/** Färgen i figurens koordinater (samma som i art.ts), eller null utanför figuren. */
function wedgeColor(x, y) {
  if (inCircle(x, y, -17, 4, 2.4) || inCircle(x, y, 27, 4, 2.4)) return COLORS.white;
  if (inCircle(x, y, -20, 7, 7.5) || inCircle(x, y, 24, 7, 7.5)) return COLORS.face;
  if (inCircle(x, y, -24, 6, 15) || inCircle(x, y, 20, 6, 15)) return COLORS.white;
  // Munnen: en glad halvmåne under en rät linje.
  if (y >= 30 && x >= -20 && x <= 18 && y <= quad(30, 54, 30, (x + 20) / 38)) return y > 37 && inCircle(x, y, -1, 46, 9) ? COLORS.red : COLORS.face;
  if (insideWedge(x, y, 92, -18, -50, 84, 70)) return COLORS.flesh;
  if (insideWedge(x, y, 102, -26, -62, 95, 80)) return COLORS.pith;
  if (insideWedge(x, y, 118, -34, -78, 112, 96)) return COLORS.rind;
  // Bladet: linsen mellan två cirklar. Skaftet: en kort linje.
  if (inCircle(x, y, 38, -70, 31) && inCircle(x, y, 40, -110, 31)) return COLORS.leaf;
  if (distToSegment(x, y, [3, -58], [14, -92]) <= 3.5) return COLORS.stem;
  return null;
}

function distToSegment(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/** Figuren lutar lite, som i spelet. */
const TILT = (8 * Math.PI) / 180;

/** Ligger punkten (u, v) i en rundad kvadrat med sidan `side` och hörnradien `r` (andel av sidan), centrerad i bilden? */
function inRoundedSquare(u, v, side, r) {
  const half = side / 2;
  const rad = r * side;
  const dx = Math.max(Math.abs(u - 0.5) - (half - rad), 0);
  const dy = Math.max(Math.abs(v - 0.5) - (half - rad), 0);
  return Math.abs(u - 0.5) <= half && Math.abs(v - 0.5) <= half && Math.hypot(dx, dy) <= rad;
}

/**
 * Ritar ikonen i given storlek. Kanterna jämnas ut med 4 × 4 delpunkter per pixel.
 * - `background`: färg runt omkring, eller null för genomskinlig (då blir bilden RGBA).
 * - `scale`: figurens storlek (1 = som webbens ikon). Androids ikon visar bara mitten av bilden och behöver en mindre figur.
 * - `tile`: rita ikonen som en rundad ruta med sidan `tile` (andel av bilden), till exempel på startbilden.
 */
export function iconPng(size, { background = ICON_BG, scale = 1, tile = 0 } = {}) {
  const tileColor = hex(ICON_BG);
  const bg = background === null ? null : hex(background);
  const channels = bg ? 3 : 4;
  const out = Buffer.alloc(size * size * channels);
  const S = 4;
  /** Figuren täcker cirka 72 % av bredden i skala 1. */
  const figure = (u, v) => {
    const k = 328 / (tile > 0 ? tile : scale);
    const X = (u - 0.5) * k;
    const Y = (v - 0.5) * k + 6;
    return wedgeColor(X * Math.cos(TILT) - Y * Math.sin(TILT), X * Math.sin(TILT) + Y * Math.cos(TILT));
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0];
      let alpha = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const u = (x + (sx + 0.5) / S) / size;
          const v = (y + (sy + 0.5) / S) / size;
          const color = tile > 0
            ? (inRoundedSquare(u, v, tile, 0.22) ? figure(u, v) ?? tileColor : bg)
            : figure(u, v) ?? bg;
          if (!color) continue; // genomskinlig delpunkt
          alpha++;
          for (let c = 0; c < 3; c++) sum[c] += color[c];
        }
      }
      const i = (y * size + x) * channels;
      for (let c = 0; c < 3; c++) out[i + c] = alpha ? Math.round(sum[c] / alpha) : 0;
      if (channels === 4) out[i + 3] = Math.round((alpha / (S * S)) * 255);
    }
  }
  return encodePng(size, size, out, channels);
}

/**
 * Bilderna till Expo-appen i assets/ (se app.json). Skapas av `npm run icons` och kontrolleras i game.test.ts.
 * - icon.png: appikonen, 1024 px utan genomskinlighet (krävs av App Store).
 * - adaptive-icon.png: Androids förgrund. Android lägger den på ICON_BG (app.json) och visar ungefär mittersta två tredjedelarna.
 * - splash-icon.png: startbilden, en rundad ikon i mitten på genomskinlig botten. Bakgrundsfärgen står i app.json.
 */
export const APP_ASSETS = {
  'icon.png': () => iconPng(1024),
  'adaptive-icon.png': () => iconPng(1024, { background: null, scale: 2 / 3 }),
  'splash-icon.png': () => iconPng(1024, { background: null, tile: 0.25 }),
};

/** Samma ikon som SVG (flikikon i webbläsaren). headSvg kommer från art.ts via build.mjs. */
export function iconSvg(headSvg) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${ICON_BG}"/><g transform="translate(9 14)">${headSvg}</g></svg>\n`;
}

export const ICON_SIZES = [180, 192, 512];

// ---------- Manifest och service worker ----------

export function manifest() {
  return JSON.stringify({
    name: 'Klyftig',
    short_name: 'Klyftig',
    description: 'Kluriga frågor om ord, siffror och logik. Träna till högskoleprovet eller spela för skoj.',
    lang: 'sv',
    start_url: './spela.html',
    scope: './',
    display: 'standalone',
    orientation: 'any',
    background_color: BG_LIGHT,
    theme_color: BG_LIGHT,
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2) + '\n';
}

/** Det som läggs i HTML-sidans <head> på den publicerade sidan. */
export const PWA_HEAD = [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="icon" href="icon.svg" type="image/svg+xml">',
  '<link rel="apple-touch-icon" href="icon-180.png">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-title" content="Klyftig">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
].join('\n');

/**
 * Flytten till klyftig.app. Läggs först på sidan och gör en av två saker:
 * - På den gamla adressen: är klyftig.app i gång (flytt.json svarar) skickas spelaren dit, med sina framsteg i adressen efter #.
 *   Det som står efter # skickas aldrig till någon server.
 * - På den nya adressen: tar emot framstegen, om spelaren kommer från den gamla adressen och inte redan har några här.
 */
export const MOVE_SCRIPT = `(function(){
var OLD='bashirmohamed-sv.github.io',NEW='https://klyftig.app/',KEY='provpass.player.v1';
try{
if(location.hostname===OLD){
fetch(NEW+'flytt.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
if(!j||j.klyftig!==true||(document.body&&document.body.classList.contains('focused')))return;
var file=location.pathname.split('/').pop(),raw=localStorage.getItem(KEY);
location.replace(NEW+(file==='index.html'?'':file)+(raw?'#flytt='+btoa(unescape(encodeURIComponent(raw)))+'&'+location.hash.slice(1):location.hash));
}).catch(function(){});
}else if(location.hash.indexOf('#flytt=')===0){
var parts=location.hash.slice(7).split('&');
history.replaceState(null,'',location.pathname+location.search+(parts[1]?'#'+parts[1]:''));
if(document.referrer.indexOf('https://'+OLD+'/')===0&&!localStorage.getItem(KEY)){
var data=decodeURIComponent(escape(atob(parts[0])));
if(JSON.parse(data).version===1)localStorage.setItem(KEY,data);
}
}
}catch(e){}
})();`;

/** Registrerar service workern. Bara över http(s); en lokal fil (file://) kan inte ha någon. */
export const PWA_REGISTER = `if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}`;

/**
 * Service worker: sparar alla filer vid installation och visar dem från telefonens minne,
 * så att spelet startar direkt och fungerar utan nät. Versionen är en kontrollsumma av filerna:
 * när en ny version publiceras installeras den i bakgrunden och används från nästa start.
 * Spelarens framsteg ligger i localStorage och påverkas inte.
 */
export function serviceWorker(files) {
  const hash = createHash('sha256');
  for (const [name, data] of Object.entries(files).sort()) hash.update(name).update(data);
  const version = hash.digest('hex').slice(0, 12);
  const urls = ['./', ...Object.keys(files).sort().map((f) => './' + f)];
  return `// Skapas av web/pwa.mjs. Ändra inte för hand.
const CACHE = 'klyftig-${version}';
const URLS = ${JSON.stringify(urls)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(URLS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => /^(klyftig|provpass)-/.test(k) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin || new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(
    // Provets sida har en adress utan .html (klyftig.app/hogskoleprovet), så att den är lätt att skriva i en annons.
    caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => hit || (e.request.mode === 'navigate' ? c.match(new URL(e.request.url).pathname + '.html') : undefined)).then((hit) => {
      if (hit) return hit;
      // Sidan själv: visa den sparade versionen om nätet saknas.
      return fetch(e.request).catch(() => (e.request.mode === 'navigate' ? c.match('./spela.html') : Response.error()));
    })),
  );
});
`;
}
