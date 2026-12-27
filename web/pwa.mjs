// Gör webbversionen installerbar på hemskärmen och spelbar utan nät (PWA):
// webbappmanifest, ikoner (PNG ritas här utan extra beroenden) och en service worker.
// Används av web/build.mjs, som skriver allt till dist/site/ (det som publiceras på GitHub Pages).
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';

/** Färger från src/game/theme.ts (LIGHT.accent, LIGHT.bg, DARK.bg). */
export const ACCENT = '#2B55E0';
export const BG_LIGHT = '#F6F4EF';
export const BG_DARK = '#141413';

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

// ---------- Ikonen: en vit bock på blå botten ----------

/** Bockens hörn i enhetskoordinater (0–1). Allt ryms i mittersta 60 %, så att ikonen tål runda masker. */
const CHECK = [[0.29, 0.52], [0.43, 0.66], [0.71, 0.37]];
const STROKE = 0.065; // halva linjebredden

function distToSegment(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const onCheck = (u, v) => Math.min(distToSegment(u, v, CHECK[0], CHECK[1]), distToSegment(u, v, CHECK[1], CHECK[2])) <= STROKE;

/** Ligger punkten (u, v) i en rundad kvadrat med sidan `side` och hörnradien `r` (andel av sidan), centrerad i bilden? */
function inRoundedSquare(u, v, side, r) {
  const half = side / 2;
  const rad = r * side;
  const dx = Math.max(Math.abs(u - 0.5) - (half - rad), 0);
  const dy = Math.max(Math.abs(v - 0.5) - (half - rad), 0);
  return Math.abs(u - 0.5) <= half && Math.abs(v - 0.5) <= half && Math.hypot(dx, dy) <= rad;
}

/**
 * Ritar ikonen (vit bock på blå botten) i given storlek. Kanterna jämnas ut med 4 × 4 delpunkter per pixel.
 * - `background`: färg runt omkring, eller null för genomskinlig (då blir bilden RGBA).
 * - `checkScale`: bockens storlek (1 = som webbens ikon). Androids ikon visar bara mitten av bilden och behöver en mindre bock.
 * - `tile`: rita ikonen som en rundad blå ruta med sidan `tile` (andel av bilden), till exempel på startbilden.
 */
export function iconPng(size, { background = ACCENT, checkScale = 1, tile = 0 } = {}) {
  const accent = hex(ACCENT);
  const bg = background === null ? null : hex(background);
  const channels = bg ? 3 : 4;
  const out = Buffer.alloc(size * size * channels);
  const S = 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0];
      let alpha = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const u = (x + (sx + 0.5) / S) / size;
          const v = (y + (sy + 0.5) / S) / size;
          let color;
          if (tile > 0) {
            if (inRoundedSquare(u, v, tile, 0.22)) color = onCheck(0.5 + (u - 0.5) / tile, 0.5 + (v - 0.5) / tile) ? [255, 255, 255] : accent;
            else color = bg;
          } else {
            color = onCheck(0.5 + (u - 0.5) / checkScale, 0.5 + (v - 0.5) / checkScale) ? [255, 255, 255] : bg;
          }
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
 * - adaptive-icon.png: Androids förgrund. Android lägger den på blå botten (app.json) och visar ungefär mittersta två tredjedelarna.
 * - splash-icon.png: startbilden, en rundad ikon i mitten på genomskinlig botten. Bakgrundsfärgen står i app.json.
 */
export const APP_ASSETS = {
  'icon.png': () => iconPng(1024),
  'adaptive-icon.png': () => iconPng(1024, { background: null, checkScale: 2 / 3 }),
  'splash-icon.png': () => iconPng(1024, { background: null, tile: 0.25 }),
};

/** Samma ikon som SVG (flikikon i webbläsaren). */
export function iconSvg() {
  const pts = CHECK.map(([x, y]) => `${x * 100},${y * 100}`).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${ACCENT}"/><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${STROKE * 200}" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`;
}

export const ICON_SIZES = [180, 192, 512];

// ---------- Manifest och service worker ----------

export function manifest() {
  return JSON.stringify({
    name: 'Provpass',
    short_name: 'Provpass',
    description: 'Träna inför högskoleprovet en stund varje dag.',
    lang: 'sv',
    start_url: './spela.html',
    scope: './',
    display: 'standalone',
    orientation: 'portrait',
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
  '<meta name="apple-mobile-web-app-title" content="Provpass">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
].join('\n');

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
const CACHE = 'provpass-${version}';
const URLS = ${JSON.stringify(urls)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(URLS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('provpass-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      // Sidan själv: visa den sparade versionen om nätet saknas.
      return fetch(e.request).catch(() => (e.request.mode === 'navigate' ? c.match('./spela.html') : Response.error()));
    })),
  );
});
`;
}
