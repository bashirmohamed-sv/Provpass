// Bygger webbprototypen till en enda fristående HTML-fil: dist/provpass.html
import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
const html = `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#F6F4EF">
<title>Provpass – prototyp</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`;
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'provpass.html'), html);
console.log(`dist/provpass.html: ${(html.length / 1024).toFixed(0)} kB`);
