// Hemsidan (dist/site/index.html): berättar vad Provpass är och länkar till pusslet och träningen (spela.html).
// Ren HTML utan React, så att den syns direkt och kan läsas av sökmotorer. Regler: docs/DESIGN.md.
import { BG_DARK, BG_LIGHT, PWA_HEAD, PWA_REGISTER } from './pwa.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PARTS = [
  ['Ord och text', [
    ['ORD', 'Ordförståelse', 'Vad betyder ordet?'],
    ['LAS', 'Läsförståelse', 'Korta texter med frågor.'],
    ['MEK', 'Meningar med luckor', 'Välj orden som passar.'],
    ['ELF', 'Engelsk läsförståelse', 'Texter på engelska med frågor.'],
  ]],
  ['Siffror och logik', [
    ['XYZ', 'Matteproblem', 'Räkna utan miniräknare.'],
    ['KVA', 'Jämför storlekar', 'Vilket är störst, I eller II?'],
    ['NOG', 'Räcker informationen?', 'Vad behövs för att kunna svara?'],
    ['DTK', 'Diagram och tabeller', 'Läs av och räkna med siffrorna.'],
  ]],
];

/** Svaren ska stämma med hur Provpass fungerar i dag. Ändras något: ändra här också. */
const FAQ = [
  ['Behöver jag skapa ett konto?', 'Nej. Du kan börja direkt. Dina svar och din nivå sparas i den webbläsare du använder, så byter du dator eller webbläsare börjar du om.'],
  ['Kommer frågorna från riktiga högskoleprov?', 'Nej, alla frågor är skrivna för Provpass. Riktiga gamla prov finns gratis på studera.nu, och de är bra att göra i sin helhet inför provdagen.'],
  ['Vad är provtakten?', 'Klockan visar ungefär hur lång tid du har per fråga på det riktiga provet. När tiden är slut får du svara klart ändå, men svaret räknas som långsamt.'],
  ['Kan jag träna på mobilen?', 'Ja, sidan fungerar lika bra på mobil, surfplatta och dator. Vill du komma åt den snabbt kan du spara den som bokmärke eller lägga till den på hemskärmen. Har du öppnat sidan en gång fungerar träningen även utan nät.'],
];

/** Sidhuvud och sidfot. Samma på hemsidan, integritetssidan och spelsidan (se build.mjs). */
export const SITE_CSS = `
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
.site-head{background:var(--surface);border-bottom:1px solid var(--line)}
.site-head .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 24px;min-height:64px}
.site-brand{display:flex;align-items:center;gap:10px;font-weight:900;font-size:1.25rem;letter-spacing:-.3px;color:var(--ink);text-decoration:none;min-height:44px}
.site-brand img{width:30px;height:30px;display:block}
.site-nav{display:flex;flex-wrap:wrap;gap:0 24px}
.site-nav a{color:var(--ink);font-weight:650;font-size:1rem;text-decoration:none;display:flex;align-items:center;min-height:44px}
.site-nav a:hover{color:var(--accent-text);text-decoration:underline;text-underline-offset:5px}
.site-foot{border-top:1px solid var(--line);padding:28px 0 40px;color:var(--muted);font-size:.875rem;line-height:1.5}
.site-foot .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 40px}
.site-foot p{margin:0;max-width:42em}
.site-foot nav{display:flex;flex-wrap:wrap;gap:0 20px}
.site-foot a{color:var(--accent-text);font-weight:700;display:inline-block;padding:4px 0}
@media(max-width:560px){.site-nav{gap:0 18px}.site-nav .wide{display:none}}
`;

export const SITE_HEADER = `<header class="site-head"><div class="wrap">
  <a class="site-brand" href="./"><img src="icon.svg" alt="">Provpass</a>
  <nav class="site-nav" aria-label="Huvudmeny">
    <a href="spela.html#dagens">Dagens pussel</a>
    <a href="spela.html#trana">Träna</a>
    <a class="wide" href="spela.html#tidigare">Tidigare pussel</a>
    <a class="wide" href="./#fragor">Frågor och svar</a>
  </nav>
</div></header>`;

const CSS = `${SITE_CSS}
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--ink)}
body{font:1.0625rem/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
:focus-visible{outline:3px solid var(--accent-text);outline-offset:3px}
h1{font-size:clamp(2.125rem,6vw,3.5rem);line-height:1.08;letter-spacing:-.025em;font-weight:900;margin:0 0 16px;text-wrap:balance}
h2{font-size:clamp(1.5rem,3.4vw,2rem);line-height:1.2;letter-spacing:-.015em;font-weight:800;margin:0 0 8px;text-wrap:balance}
h3{font-size:1.0625rem;margin:0 0 4px}
p{margin:0}
.hero{display:grid;gap:36px;padding-top:28px;padding-bottom:64px}
.lead{font-size:1.1875rem;max-width:34em;margin-bottom:24px}
.play{display:inline-flex;align-items:center;justify-content:center;min-height:56px;padding:14px 28px;border-radius:16px;background:var(--accent);color:var(--on-accent);font-weight:800;font-size:1.125rem;text-decoration:none}
.small{color:var(--muted);font-size:.9375rem;margin-top:12px}
.try{background:var(--surface);border:1.5px solid var(--border);border-radius:24px;padding:22px}
.try .ask{color:var(--muted);font-size:.9375rem}
.word{font-size:2rem;font-weight:800;margin:4px 0 14px;overflow-wrap:anywhere}
.opts{display:grid;gap:8px}
.opts button{font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--border);border-radius:14px;padding:11px 14px;min-height:48px;text-align:left;cursor:pointer;display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.opts button:disabled{cursor:default}
.opts button b{font-size:.875rem}
.opts .right{background:var(--good-soft);border-color:var(--good-fill)}.opts .right b{color:var(--good-text)}
.opts .wrong{background:var(--bad-soft);border-color:var(--bad)}.opts .wrong b{color:var(--bad)}
.answer{margin-top:14px;min-height:1.55em}
section.band{padding:56px 0;border-top:1px solid var(--line);scroll-margin-top:0}
.play:hover{filter:brightness(1.08)}
.opts button:not(:disabled):hover{border-color:var(--accent)}
.intro{color:var(--muted);max-width:38em;margin-bottom:24px}
.group{font-weight:800;margin:28px 0 12px}
.parts{list-style:none;margin:0;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}
.parts a{display:flex;flex-direction:column;gap:2px;height:100%;padding:18px 20px;background:var(--surface);border:1.5px solid var(--line);border-radius:14px;color:var(--ink);text-decoration:none}
.parts a:hover{border-color:var(--accent)}
.parts a:hover strong{color:var(--accent-text)}
.parts span{color:var(--muted);font-size:.9375rem}
.faq{display:grid;gap:28px;margin-top:24px}
.faq h3{margin-bottom:6px}
.faq p{color:var(--muted);max-width:36em}
.end{text-align:center}.end p{margin:0 auto 20px;max-width:32em}
.share{margin-top:14px}
.share button{font:inherit;font-weight:800;color:var(--accent-text);background:transparent;border:1.5px solid var(--accent-text);border-radius:14px;padding:10px 18px;min-height:48px;cursor:pointer}
.share-msg{margin-top:8px;color:var(--muted);font-size:.9375rem;overflow-wrap:anywhere}
.try strong{color:var(--ink)}
.doc{max-width:40em;padding-top:24px;padding-bottom:64px}.doc h1{font-size:2.25rem}.doc h2{font-size:1.25rem;margin-top:28px}.doc p,.doc li{margin-bottom:10px}
@media(min-width:760px){.hero{grid-template-columns:1.15fr .85fr;align-items:center;gap:56px;padding-top:48px;padding-bottom:88px}.faq{grid-template-columns:1fr 1fr;gap:36px 56px}}
`;

/** Första dagen med Dagens ord. Dag 0 = detta datum. */
export const DAILY_START = '2026-12-27';

/**
 * Väljer dagens ord. Ren funktion som körs både vid bygget och i webbläsaren.
 * pool: [ord, alternativ (rätt först), förklaring]. Poolen ändras aldrig (bara ord från före DAILY_START),
 * så ett datum ger alltid samma ord. step är relativt primt med poolens storlek, så alla ord kommer innan något upprepas.
 * Alternativen blandas med en enkel slump som bara beror på dagen.
 */
export function dailyWord(pool, step, start, y, m, d) {
  const [sy, sm, sd] = start.split('-').map(Number);
  const day = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(sy, sm - 1, sd)) / 864e5);
  const n = pool.length;
  const [word, options, explanation] = pool[(((day * step) % n) + n) % n];
  let seed = (((day + 1000003) * 2654435761) >>> 0) || 1;
  const rand = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
  const order = options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { day, word, options: order.map((i) => options[i]), answer: order.indexOf(0), explanation };
}

/** Körs på hemsidan: visar dagens ord, rättar, sparar dagens svar och låter spelaren dela resultatet. */
function client(pool, step, start, url, dailyWord) {
  // Ikoner som sparades på hemskärmen innan hemsidan fanns öppnar den här adressen: gå direkt till spelet.
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) location.replace('spela.html');
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* lagring är inte tillgänglig */ } },
  };
  if (store.get('provpass.player.v1')) document.querySelectorAll('.play').forEach((a) => { a.textContent = 'Fortsätt träna'; });

  const now = new Date();
  const today = dailyWord(pool, step, start, now.getFullYear(), now.getMonth() + 1, now.getDate());
  const dateText = now.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long' });
  const box = document.querySelector('.try');
  box.querySelector('.date').textContent = dateText;
  box.querySelector('.word').textContent = today.word;
  const opts = box.querySelector('.opts');
  opts.replaceChildren(...today.options.map((o) => {
    const b = document.createElement('button');
    b.type = 'button';
    const span = document.createElement('span');
    span.textContent = o;
    b.append(span);
    return b;
  }));
  const buttons = [...opts.querySelectorAll('button')];
  const answerText = box.querySelector('.answer');
  const shareRow = box.querySelector('.share');
  const shareBtn = shareRow.querySelector('button');
  const shareMsg = shareRow.querySelector('.share-msg');
  const KEY = 'provpass.dagensord.v1';

  const mark = (b, cls, text) => {
    b.className = cls;
    const label = document.createElement('b');
    label.textContent = text;
    b.append(label);
  };
  const show = (chosen) => {
    const right = chosen === today.answer;
    buttons.forEach((x) => { x.disabled = true; });
    if (right) mark(buttons[chosen], 'right', '✓ Ditt svar');
    else {
      mark(buttons[chosen], 'wrong', '✗ Ditt svar');
      mark(buttons[today.answer], 'right', '✓ Rätt svar');
    }
    answerText.textContent = (right ? 'Rätt! ' : 'Inte riktigt. ') + today.explanation + ' Nytt ord i morgon.';
    shareRow.hidden = false;
    shareBtn.onclick = async () => {
      const text = `Vet du vad ”${today.word}” betyder? ${right ? 'Jag svarade rätt ✓' : 'Jag svarade fel ✗'} på dagens ord i Provpass (${dateText}).`;
      try {
        if (navigator.share) { await navigator.share({ text, url }); return; }
        await navigator.clipboard.writeText(`${text} ${url}`);
        shareMsg.textContent = 'Kopierat. Klistra in där du vill dela.';
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        shareMsg.textContent = `Kopiera och dela: ${text} ${url}`;
      }
    };
  };
  let saved = null;
  try { saved = JSON.parse(store.get(KEY) || 'null'); } catch { saved = null; }
  if (saved && saved.day === today.day && Number.isInteger(saved.chosen) && saved.chosen >= 0 && saved.chosen < buttons.length) show(saved.chosen);
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    store.set(KEY, JSON.stringify({ day: today.day, chosen: i }));
    show(i);
  }));
}

/** Ord till Dagens ord: medelsvåra och svåra ord från före DAILY_START. Ändras aldrig när nya ord läggs till. */
export function dailyPool(ord) {
  return ord
    .filter((o) => o.difficulty >= 3 && (!o.since || o.since < DAILY_START))
    .map((o) => [o.word, [o.options[o.answer], ...o.options.filter((_, i) => i !== o.answer)], o.explanation]);
}

/** Minsta steg från 97 och uppåt som inte delar något med n, så att alla ord hinner komma. */
export function dailyStep(n) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  let s = 97;
  while (gcd(s, n) !== 1) s++;
  return s;
}

const URL = 'https://bashirmohamed-sv.github.io/Provpass/';
export const FOOTER = `<footer class="site-foot"><div class="wrap"><p>Provpass är inte kopplat till UHR. Gamla prov finns gratis på studera.nu. Dina framsteg sparas bara i den webbläsare du använder.</p><nav aria-label="Sidfot"><a href="./#fragor">Frågor och svar</a><a href="integritet.html">Integritet</a></nav></div></footer>`;

export function landingPage({ light, dark, count, ord, buildDate }) {
  const pool = dailyPool(ord);
  const step = dailyStep(pool.length);
  // Ordet för byggdagen skrivs in i sidan, så att något syns även innan skriptet har körts.
  const [y, m, d] = buildDate.split('-').map(Number);
  const first = dailyWord(pool, step, DAILY_START, y, m, d);
  const data = JSON.stringify([pool, step, DAILY_START, URL]).replace(/</g, '\\u003c').slice(1, -1);
  const script = `(${client})(${data},${dailyWord})`;
  const about = 'Träna alla åtta delar av högskoleprovet. Ett nytt pussel varje dag och korta pass. Inget konto behövs.';
  const url = URL;
  return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Provpass – träna inför högskoleprovet</title>
<meta name="description" content="${about}">
<meta property="og:title" content="Provpass – träna inför högskoleprovet">
<meta property="og:description" content="${about}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}icon-512.png">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="${BG_LIGHT}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${BG_DARK}" media="(prefers-color-scheme: dark)">
${PWA_HEAD}
<style>:root{color-scheme:light dark;${light}}@media(prefers-color-scheme:dark){:root{${dark}}}${CSS}</style>
</head>
<body>
${SITE_HEADER}
<main>
  <div class="wrap hero">
    <div>
      <h1>Träna inför högskoleprovet, fem minuter i taget</h1>
      <p class="lead">Ett nytt pussel varje dag med en fråga från varje del av provet. Träna sedan mer på det du tycker är svårast.</p>
      <a class="play" href="spela.html" data-testid="play">Spela dagens pussel</a>
      <p class="small">Åtta frågor, cirka tio minuter. Inget konto behövs.</p>
    </div>
    <div class="try" data-testid="try">
      <p class="ask"><strong>Dagens ord</strong> · <span class="date"></span></p>
      <p class="ask">Vilket alternativ betyder ungefär samma sak? Du har ett försök.</p>
      <h2 class="word">${esc(first.word)}</h2>
      <div class="opts">
        ${first.options.map((o) => `<button type="button"><span>${esc(o)}</span></button>`).join('\n        ')}
      </div>
      <p class="answer" aria-live="polite"></p>
      <div class="share" hidden><button type="button" data-testid="share">Dela dagens ord</button><p class="share-msg" aria-live="polite"></p></div>
    </div>
  </div>
  <section class="band"><div class="wrap">
    <h2>Alla åtta delar av provet</h2>
    <p class="intro">Över ${Math.floor(count / 100) * 100} frågor, alla skrivna för Provpass. Välj en del och börja direkt. Efter varje svar får du en förklaring.</p>
    ${PARTS.map(([title, list]) => `<h3 class="group">${title}</h3><ul class="parts">${list.map(([d, n, t]) => `<li><a href="spela.html#trana-${d}"><strong>${n}</strong><span>${t}</span></a></li>`).join('')}</ul>`).join('\n    ')}
  </div></section>
  <section class="band" id="fragor"><div class="wrap">
    <h2>Frågor och svar</h2>
    <div class="faq">
      ${FAQ.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join('\n      ')}
    </div>
  </div></section>
  <section class="band end"><div class="wrap">
    <h2>Dagens pussel väntar</h2>
    <p>Åtta frågor, cirka tio minuter. Alla får samma pussel.</p>
    <a class="play" href="spela.html">Spela dagens pussel</a>
  </div></section>
</main>
${FOOTER}
<script>${script}</script>
<script>${PWA_REGISTER}</script>
</body>
</html>
`;
}

/** Integritetssidan (dist/site/integritet.html). Ska stämma med hur spelet faktiskt fungerar. */
export function privacyPage({ light, dark }) {
  return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Integritet – Provpass</title>
<meta name="description" content="Så hanterar Provpass dina uppgifter: inget konto, ingen spårning, allt sparas bara på din enhet.">
<link rel="canonical" href="${URL}integritet.html">
${PWA_HEAD}
<style>:root{color-scheme:light dark;${light}}@media(prefers-color-scheme:dark){:root{${dark}}}${CSS}</style>
</head>
<body>
${SITE_HEADER}
<main class="wrap doc">
  <h1>Integritet</h1>
  <p>Provpass ska gå att använda utan att du lämnar ut något om dig själv. Därför samlar vi inte in några uppgifter alls.</p>
  <h2>Vad sparas?</h2>
  <ul>
    <li>Dina svar, din nivå, din streak och dina inställningar sparas bara på din egen enhet: i webbläsarens lagring på webben och i telefonens lagring i appen.</li>
    <li>Ingenting av det skickas till oss eller till någon annan. Vi kan inte se vad du har svarat.</li>
    <li>Det finns inget konto, ingen inloggning och ingen e-postlista.</li>
  </ul>
  <h2>Kakor, spårning och reklam</h2>
  <p>Provpass använder inga kakor för spårning, ingen statistiktjänst och ingen reklam.</p>
  <h2>Webbhotellet</h2>
  <p>Webbversionen ligger hos GitHub Pages. Som alla webbhotell kan GitHub tillfälligt spara tekniska uppgifter om besök, till exempel IP-adress, för att driva och skydda tjänsten. Det styrs av GitHubs egen integritetspolicy.</p>
  <h2>Dela</h2>
  <p>När du trycker på Dela öppnas telefonens eller datorns vanliga delningsmeny. Det du delar skickas av den app du väljer, inte av Provpass.</p>
  <h2>Ta bort dina uppgifter</h2>
  <p>Rensa webbplatsdata för den här sidan i webbläsarens inställningar, eller ta bort appen från telefonen. Då försvinner allt som Provpass har sparat.</p>
  <p class="small">Senast ändrad 26 december 2026.</p>
</main>
${FOOTER}
</body>
</html>
`;
}
