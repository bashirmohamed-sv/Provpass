// Bygger webbprototypen till en enda fristående HTML-fil: dist/provpass.html
// och den publicerade, installerbara sidan med manifest, ikoner och service worker: dist/site/
import { build } from 'esbuild';
import { BG_DARK, BG_LIGHT, ICON_SIZES, iconPng, iconSvg, manifest, PWA_HEAD, PWA_REGISTER, serviceWorker } from './pwa.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { landingPage } from './landing.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const result = await build({
  entryPoints: [join(here, 'main.tsx')],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  jsx: 'automatic',
  target: ['es2020'],
  loader: { '.json': 'json' },
  define: { 'process.env.NODE_ENV': '"production"' },
  // Låter bygget hitta react/react-dom även när de ligger utanför projektet.
  nodePaths: (process.env.NODE_PATH ?? '').split(':').filter(Boolean),
  tsconfigRaw: '{}',
  logLevel: 'warning',
});

const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync(join(here, 'styles.css'), 'utf8');
/** Sidan. Med pwa = true får den manifest, ikoner och service worker (bara för den publicerade sidan). */
const page = (pwa) => `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="${BG_LIGHT}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${BG_DARK}" media="(prefers-color-scheme: dark)">
${pwa ? PWA_HEAD + '\n' : ''}<title>Provpass – spela</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
${pwa ? `<script>${PWA_REGISTER}</script>\n` : ''}</body>
</html>
`;

const dist = join(root, 'dist');
const site = join(dist, 'site');
mkdirSync(site, { recursive: true });
const html = page(false);
writeFileSync(join(dist, 'provpass.html'), html);
console.log(`dist/provpass.html: ${(html.length / 1024).toFixed(0)} kB`);

// Hemsidan får färger och antal uppgifter från samma källor som spelet.
const theme = await build({ entryPoints: [join(root, 'src', 'game', 'theme.ts')], bundle: true, write: false, format: 'esm', tsconfigRaw: '{}' });
const { cssVariables, LIGHT, DARK } = await import('data:text/javascript;base64,' + Buffer.from(theme.outputFiles[0].text).toString('base64'));
const content = (name) => JSON.parse(readFileSync(join(root, 'src', 'content', name), 'utf8'));
const ord = content('ord.json');
const landing = landingPage({
  light: cssVariables(LIGHT),
  dark: cssVariables(DARK),
  count: ord.length + content('kva.json').length + content('mc.json').length,
  sample: ord.find((o) => o.word === 'lakonisk') ?? ord[0],
});

const files = {
  'index.html': landing,
  'spela.html': page(true),
  'manifest.webmanifest': manifest(),
  'icon.svg': iconSvg(),
  ...Object.fromEntries(ICON_SIZES.map((s) => [`icon-${s}.png`, iconPng(s)])),
};
for (const [name, data] of Object.entries(files)) writeFileSync(join(site, name), data);
writeFileSync(join(site, 'sw.js'), serviceWorker(files));
console.log(`dist/site/: ${Object.keys(files).length + 1} filer (installerbar, fungerar utan nät)`);
