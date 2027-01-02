// Bygger webbprototypen till en enda fristående HTML-fil: dist/provpass.html
// och den publicerade, installerbara sidan med manifest, ikoner och service worker: dist/site/
import { build } from 'esbuild';
import { BG_DARK, BG_LIGHT, ICON_SIZES, iconPng, iconSvg, manifest, MOVE_SCRIPT, PWA_HEAD, PWA_REGISTER, serviceWorker } from './pwa.mjs';
import { ACCOUNTS } from './flags.mjs';
import { CONSENT_CSS, SITE_SCRIPT } from './measure.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { examPage, FOOTER, landingPage, privacyPage, shareMeta, SITE_CSS, SITE_HEADER } from './landing.mjs';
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
  define: { 'process.env.NODE_ENV': '"production"', __ACCOUNTS__: String(ACCOUNTS) },
  // Låter bygget hitta react/react-dom även när de ligger utanför projektet.
  nodePaths: (process.env.NODE_PATH ?? '').split(':').filter(Boolean),
  tsconfigRaw: '{}',
  logLevel: 'warning',
});

const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync(join(here, 'styles.css'), 'utf8');
/** Sidan. Med pwa = true blir den en del av webbplatsen: sidhuvud, sidfot, manifest, ikoner och service worker. */
const page = (pwa) => `<!DOCTYPE html>
<html lang="sv"${pwa ? ' class="site"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="${BG_LIGHT}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${BG_DARK}" media="(prefers-color-scheme: dark)">
${pwa ? `<script>${MOVE_SCRIPT}</script>\n${PWA_HEAD}\n<meta property="og:title" content="Hur klyftig är du?">\n<meta property="og:description" content="Fyra kluriga frågor om dagen. Samma för alla.">\n${shareMeta()}\n` : ''}${pwa ? '<meta name="description" content="Träna till högskoleprovet eller bara för skoj. Fyra nya frågor varje dag om ord, texter, siffror och logik, med en förklaring efter varje svar. Gratis, och du behöver inget konto.">\n' : ''}<title>${pwa ? 'Klyftig – spela och träna' : 'Klyftig'}</title>
<style>${pwa ? SITE_CSS + CONSENT_CSS : ''}${css}</style>
</head>
<body>
${pwa ? SITE_HEADER : ''}
<div id="root"></div>
${pwa ? FOOTER : ''}
${pwa ? `<script>${SITE_SCRIPT}</script>\n` : ''}<script>${js}</script>
${pwa ? `<script>${PWA_REGISTER}</script>\n` : ''}</body>
</html>
`;

const dist = process.env.KLYFTIG_UT ? join(root, process.env.KLYFTIG_UT) : join(root, 'dist');
const site = join(dist, 'site');
mkdirSync(site, { recursive: true });
const html = page(false);
writeFileSync(join(dist, 'provpass.html'), html);
console.log(`dist/provpass.html: ${(html.length / 1024).toFixed(0)} kB`);

// Hemsidan får färger och antal uppgifter från samma källor som spelet.
const load = async (name) => {
  const out = await build({ entryPoints: [join(root, 'src', 'game', name)], bundle: true, write: false, format: 'esm', loader: { '.json': 'json' }, tsconfigRaw: '{}' });
  return import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
};
const { cssVariables, LIGHT, DARK } = await load('theme.ts');
const art = await load('art.ts');
const trial = await load('trialPick.ts');
const copy = await load('copy.ts');
const { TRIAL_KEY } = await load('trial.ts');
const plan = await load('plan.ts');
const { nextExam, signupText, dateText } = await load('exam.ts');
const content = (name) => JSON.parse(readFileSync(join(root, 'src', 'content', name), 'utf8'));
const ord = content('ord.json');
// Byggdagen i svensk tid. Ordet för den dagen skrivs in i sidan; webbläsaren byter till rätt dag.
const buildDate = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Stockholm' });
const themeVars = { light: cssVariables(LIGHT), dark: cssVariables(DARK) };
const landing = landingPage({
  ...themeVars,
  count: ord.length + content('kva.json').length + content('mc.json').length,
  ord,
  buildDate,
  art,
  trial,
  copy,
  trialKey: TRIAL_KEY,
});
const SITE_URL = 'https://klyftig.app/';
const exam = nextExam(buildDate);
const all = [...ord, ...content('kva.json'), ...content('mc.json')];
const total = all.length;
// Frågor från riktiga prov (fältet exam). Räknas här så att siffran på sidan alltid stämmer.
const real = all.filter((i) => i.exam).length;

const files = {
  'index.html': landing,
  'hogskoleprovet.html': examPage({ ...themeVars, count: total, real, art, copy, plan, exam, examDates: exam && { date: dateText(exam.date, true), signup: signupText(exam) } }),
  'integritet.html': privacyPage(themeVars),
  'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`,
  'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'hogskoleprovet', 'spela.html', 'integritet.html'].map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}\n</urlset>\n`,
  'spela.html': page(true),
  'manifest.webmanifest': manifest(),
  'icon.svg': iconSvg(art.pictureSvg(art.mascotHead(), { width: 82 }, '#5B4A3E')),
  ...Object.fromEntries(ICON_SIZES.map((s) => [`icon-${s}.png`, iconPng(s)])),
};
for (const [name, data] of Object.entries(files)) writeFileSync(join(site, name), data);
writeFileSync(join(site, 'sw.js'), serviceWorker(files));
// Delningsbilden hämtas av chattappar, inte av spelet, och sparas därför inte för spel utan nät.
writeFileSync(join(site, 'dela.png'), readFileSync(join(root, 'assets', 'dela.png')));
console.log(`dist/site/: ${Object.keys(files).length + 1} filer (installerbar, fungerar utan nät)`);
