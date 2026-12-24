// Hemsidan (dist/site/index.html): berättar vad Provpass är och öppnar spelet i webbläsaren (spela.html).
// Ren HTML utan React, så att den syns direkt och kan läsas av sökmotorer. Regler: docs/DESIGN.md.
import { BG_DARK, BG_LIGHT, PWA_HEAD, PWA_REGISTER } from './pwa.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PARTS = [
  ['Ord och text', [
    ['Ordförståelse', 'Vad betyder ordet?'],
    ['Läsförståelse', 'Korta texter med frågor.'],
    ['Meningar med luckor', 'Välj orden som passar.'],
    ['Engelsk läsförståelse', 'Texter på engelska med frågor.'],
  ]],
  ['Siffror och logik', [
    ['Matteproblem', 'Räkna utan miniräknare.'],
    ['Jämför storlekar', 'Vilket är störst, I eller II?'],
    ['Räcker informationen?', 'Vad behövs för att kunna svara?'],
    ['Diagram och tabeller', 'Läs av och räkna med siffrorna.'],
  ]],
];

const CSS = `
*{box-sizing:border-box}
html,body{margin:0;background:var(--bg);color:var(--ink)}
body{font:1.0625rem/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
:focus-visible{outline:3px solid var(--accent-text);outline-offset:3px}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
header .wrap{display:flex;align-items:center;justify-content:space-between;padding-top:18px;padding-bottom:18px}
.brand{display:flex;align-items:center;gap:10px;font-weight:900;font-size:1.25rem;letter-spacing:-.3px}
.brand img{width:32px;height:32px;display:block}
.top-link{color:var(--accent-text);font-weight:700;padding:10px 0;min-height:44px}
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
section.band{padding:56px 0;border-top:1px solid var(--line)}
.intro{color:var(--muted);max-width:38em;margin-bottom:24px}
.two{display:grid;gap:28px}
.parts{list-style:none;margin:0;padding:0}
.parts li{padding:12px 0;border-top:1px solid var(--line)}
.parts strong{display:block}
.parts span{color:var(--muted);font-size:.9375rem}
.group{font-weight:800;margin-bottom:8px}
.end{text-align:center}.end p{margin:0 auto 20px;max-width:32em}
footer{border-top:1px solid var(--line);padding:24px 0 40px;color:var(--muted);font-size:.875rem}
@media(min-width:760px){.hero{grid-template-columns:1.15fr .85fr;align-items:center;gap:56px;padding-top:48px;padding-bottom:88px}.two{grid-template-columns:1fr 1fr;gap:48px}}
`;

/** Körs på hemsidan. Provfrågan rättas här, och den som har spelat förut får rätt text på knappen. */
function client(answer, explanation) {
  // Ikoner som sparades på hemskärmen innan hemsidan fanns öppnar den här adressen: gå direkt till spelet.
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) location.replace('spela.html');
  try {
    if (localStorage.getItem('provpass.player.v1')) document.querySelectorAll('.play').forEach((a) => { a.textContent = 'Fortsätt spela'; });
  } catch { /* lagring är inte tillgänglig */ }
  const buttons = [...document.querySelectorAll('.opts button')];
  const mark = (b, cls, text) => {
    b.className = cls;
    const label = document.createElement('b');
    label.textContent = text;
    b.append(label);
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    buttons.forEach((x) => { x.disabled = true; });
    if (i === answer) mark(b, 'right', '✓ Ditt svar');
    else {
      mark(b, 'wrong', '✗ Ditt svar');
      mark(buttons[answer], 'right', '✓ Rätt svar');
    }
    document.querySelector('.answer').textContent = (i === answer ? 'Rätt! ' : 'Inte riktigt. ') + explanation;
  }));
}

export function landingPage({ light, dark, count, sample: item }) {
  // I källan står rätt svar först. Här läggs det som tredje alternativ.
  const wrong = item.options.filter((_, i) => i !== item.answer);
  const sample = { ...item, options: [...wrong.slice(0, 2), item.options[item.answer], ...wrong.slice(2)], answer: 2 };
  const script = `(${client})(${sample.answer},${JSON.stringify(sample.explanation).replace(/</g, '\\u003c')})`;
  const about = 'Träna alla åtta delar av högskoleprovet direkt i webbläsaren. Ett nytt pussel varje dag och korta pass. Inget konto behövs.';
  const url = 'https://bashirmohamed-sv.github.io/Provpass/';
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
<meta name="theme-color" content="${BG_LIGHT}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${BG_DARK}" media="(prefers-color-scheme: dark)">
${PWA_HEAD}
<style>:root{color-scheme:light dark;${light}}@media(prefers-color-scheme:dark){:root{${dark}}}${CSS}</style>
</head>
<body>
<header><div class="wrap">
  <span class="brand"><img src="icon.svg" alt="">Provpass</span>
  <a class="top-link" href="spela.html">Öppna spelet</a>
</div></header>
<main>
  <div class="wrap hero">
    <div>
      <h1>Träna inför högskoleprovet, fem minuter i taget</h1>
      <p class="lead">Ett nytt pussel varje dag med en fråga från varje del av provet. Träna sedan mer på det du tycker är svårast.</p>
      <a class="play" href="spela.html" data-testid="play">Spela i webbläsaren</a>
      <p class="small">Fungerar på mobil, surfplatta och dator. Inget konto och ingen installation.</p>
    </div>
    <div class="try" data-testid="try">
      <p class="ask">Prova en fråga: vilket alternativ betyder ungefär samma sak?</p>
      <h2 class="word">${esc(sample.word)}</h2>
      <div class="opts">
        ${sample.options.map((o) => `<button type="button"><span>${esc(o)}</span></button>`).join('\n        ')}
      </div>
      <p class="answer" aria-live="polite"></p>
    </div>
  </div>
  <section class="band"><div class="wrap">
    <h2>Alla åtta delar av provet</h2>
    <p class="intro">Över ${Math.floor(count / 100) * 100} frågor, alla skrivna för Provpass. Klockan visar samma takt som på det riktiga provet, och efter varje svar får du en förklaring.</p>
    <div class="two">
      ${PARTS.map(([title, list]) => `<div><h3 class="group">${title}</h3><ul class="parts">${list.map(([n, t]) => `<li><strong>${n}</strong><span>${t}</span></li>`).join('')}</ul></div>`).join('\n      ')}
    </div>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>Spara på hemskärmen</h2>
    <p class="intro">Då öppnas Provpass som en app och fungerar även utan nät.</p>
    <div class="two">
      <div><h3>iPhone</h3><p>Öppna spelet i Safari, tryck på dela-knappen och välj Lägg till på hemskärmen.</p></div>
      <div><h3>Android</h3><p>Öppna spelet i Chrome, tryck på menyn med tre prickar och välj Lägg till på startskärmen.</p></div>
    </div>
  </div></section>
  <section class="band end"><div class="wrap">
    <h2>Dagens pussel väntar</h2>
    <p>Åtta frågor, cirka tio minuter. Alla får samma pussel.</p>
    <a class="play" href="spela.html">Spela i webbläsaren</a>
  </div></section>
</main>
<footer><div class="wrap">Provpass är inte kopplat till UHR. Gamla prov finns gratis på studera.nu. Dina framsteg sparas bara i den webbläsare du spelar i.</div></footer>
<script>${script}</script>
<script>${PWA_REGISTER}</script>
</body>
</html>
`;
}
