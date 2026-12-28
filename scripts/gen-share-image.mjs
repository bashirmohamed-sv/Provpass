// Ritar bilden som visas när någon delar länken till klyftig.app i en chatt: assets/dela.png (1200 × 630).
// Kör `node scripts/gen-share-image.mjs` om Klyftan eller texten ändras. Filen sparas i arkivet.
import { build } from 'esbuild';
import { chromium } from 'playwright';

const out = await build({ entryPoints: ['src/game/art.ts'], bundle: true, write: false, format: 'esm' });
const art = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<!DOCTYPE html><style>
body{margin:0;width:1200px;height:630px;background:#FFF6E6;color:#2A2320;font-family:Inter,'Helvetica Neue',Arial,sans-serif;display:flex;align-items:center;gap:40px;padding:0 70px;box-sizing:border-box}
svg{flex:none}h1{font-size:104px;line-height:1;margin:0 0 26px;font-weight:900;letter-spacing:-.03em}p{font-size:36px;line-height:1.3;margin:0;color:#6B5D50}b{display:block;margin-top:30px;font-size:38px;color:#A84A00}
</style>${art.pictureSvg({ ...art.mascot('glad'), label: '' }, { width: 470 }, '#2A2320')}<div><h1>Hur klyftig är du?</h1><p>Fyra kluriga frågor om dagen. Träna till högskoleprovet eller spela för skoj.</p><b>klyftig.app</b></div>`);
await page.screenshot({ path: 'assets/dela.png' });
await browser.close();
console.log('assets/dela.png');
