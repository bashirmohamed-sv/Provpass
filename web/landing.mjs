// Hemsidan (dist/site/index.html): säger vad Klyftig är, låter besökaren svara på en fråga direkt och länkar till spelet (spela.html).
// Ren HTML utan React, så att den syns direkt och kan läsas av sökmotorer. Regler: docs/DESIGN.md.
import { BG_DARK, BG_LIGHT, MOVE_SCRIPT, PWA_HEAD, PWA_REGISTER } from './pwa.mjs';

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

/** Svaren ska stämma med hur Klyftig fungerar i dag. Ändras något: ändra här också. */
const FAQ = [
  ['Vad är högskoleprovet?', 'Ett prov som du kan skriva på våren och på hösten. Ett bra resultat ger dig en extra chans att komma in på universitet och högskola, vid sidan av betygen. Du måste fortfarande vara behörig till utbildningen.'],
  ['Kommer frågorna från riktiga högskoleprov?', 'Nej, alla frågor är skrivna för Klyftig. Riktiga gamla prov finns gratis på studera.nu, och de är bra att göra i sin helhet inför provdagen.'],
  ['Behöver jag skapa ett konto?', 'Nej. Du kan börja direkt. Dina svar och din nivå sparas i den webbläsare du använder, så byter du dator eller webbläsare börjar du om.'],
  ['Går det på tid?', 'Bara om du vill. Klockan är av från början. Slår du på den ser du hur lång tid du har per fråga på det riktiga provet.'],
  ['Kan jag träna på mobilen?', 'Ja, sidan fungerar på mobil, surfplatta och dator. Du kan också lägga till den på hemskärmen. Har du öppnat den en gång fungerar träningen även utan nät.'],
  ['Hur ofta behöver jag träna?', 'Ett pass om dagen räcker långt. Det är fyra frågor och tar högst fem minuter. Har du mer tid kan du fortsätta med blandade frågor, en del i taget eller ett miniprov på tid, så länge du vill.'],
];

const STEPS = [
  [3, 'Fem minuter om dagen', 'Varje dag kommer ett nytt pass med fyra frågor. Sedan kan du öva hur länge du vill.'],
  [8, 'Fyll apelsinen', 'Provet har åtta delar. Varje del du tränar fyller en klyfta.'],
  [0, 'Lär dig av felen', 'Du får en förklaring efter varje svar. Det du missar samlas, så att du kan ta revansch.'],
];

/** Sidhuvud och sidfot. Samma på hemsidan, integritetssidan och spelsidan (se build.mjs). */
export const SITE_CSS = `
.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
.site-head{background:var(--surface);border-bottom:1px solid var(--line)}
.site-head .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 24px;min-height:64px}
.site-brand{display:flex;align-items:center;gap:10px;font-weight:900;font-size:1.25rem;letter-spacing:-.3px;color:var(--ink);text-decoration:none;min-height:44px}
.site-brand img{width:36px;height:36px;display:block}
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
  <a class="site-brand" href="./"><img src="icon.svg" alt="">Klyftig</a>
  <nav class="site-nav" aria-label="Huvudmeny">
    <a href="spela.html#dagens">Dagens pass</a>
    <a href="spela.html#trana">Träna</a>
    <a class="wide" href="spela.html#miniprov">Miniprov</a>
    <a class="wide" href="./#fragor">Frågor och svar</a>
  </nav>
</div></header>`;

const CSS = `${SITE_CSS}
*{box-sizing:border-box}
[hidden]{display:none!important}
html,body{margin:0;background:var(--bg);color:var(--ink)}
body{font:1.0625rem/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}
:focus-visible{outline:3px solid var(--accent-text);outline-offset:3px}
h1{font-size:clamp(2.125rem,6vw,3.5rem);line-height:1.08;letter-spacing:-.025em;font-weight:900;margin:0 0 16px;text-wrap:balance}
h2{font-size:clamp(1.5rem,3.4vw,2rem);line-height:1.2;letter-spacing:-.015em;font-weight:800;margin:0 0 8px;text-wrap:balance}
h3{font-size:1.0625rem;margin:0 0 4px}
p{margin:0}
.hero{display:grid;gap:20px;padding-top:24px;padding-bottom:56px}
.lead{font-size:1.125rem;max-width:32em}
.guide{display:flex;align-items:center;gap:12px;margin-bottom:12px;color:var(--ink)}
.guide svg{flex:none}
.bubble{position:relative;background:var(--surface);border:2px solid var(--line);border-radius:18px;padding:12px 16px;font-weight:700;line-height:1.35}
.bubble::before{content:"";position:absolute;left:-8px;top:50%;width:12px;height:12px;margin-top:-7px;background:var(--surface);border:2px solid var(--line);border-width:0 0 2px 2px;transform:rotate(45deg)}
.next{margin-top:14px;width:100%}
.back{display:flex;flex-direction:column;align-items:flex-start;gap:16px}
.steps{display:grid;gap:28px;margin-top:24px}
.steps svg{display:block;margin-bottom:12px}
.steps p{color:var(--muted);max-width:26em}
.play{display:inline-flex;align-items:center;justify-content:center;min-height:56px;padding:14px 28px;border-radius:16px;background:var(--accent);color:var(--on-accent);font-weight:800;font-size:1.125rem;text-decoration:none}
.small{color:var(--muted);font-size:.9375rem;margin-top:12px}
.try{background:var(--surface);border:1.5px solid var(--border);border-radius:24px;padding:22px}
.word{font-size:2.25rem;font-weight:900;margin:0 0 14px;text-align:center;overflow-wrap:anywhere}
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
.doc{max-width:40em;padding-top:24px;padding-bottom:64px}.doc h1{font-size:2.25rem}.doc h2{font-size:1.25rem;margin-top:28px}.doc p,.doc li{margin-bottom:10px}.doc a{color:var(--accent-text);font-weight:700}
@media(min-width:760px){.hero{grid-template-columns:1.1fr .9fr;align-items:center;gap:56px;padding-top:48px;padding-bottom:72px}.lead{font-size:1.25rem}.steps{grid-template-columns:repeat(3,1fr);gap:40px}.faq{grid-template-columns:1fr 1fr;gap:36px 56px}}
`;

/**
 * Körs på hemsidan. En ny besökare svarar på dagens prova-på-ord direkt på sidan och går sedan vidare till fråga två i spelet.
 * Den som redan har spelat möts av dagens pass i stället.
 * words: [id, ord, alternativ (rätt först), förklaring], i samma ordning som TRIAL_WORDS.
 */
function client(words, trialKey, dayIndex) {
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* lagring är inte tillgänglig */ } },
  };
  // Ikoner som sparades på hemskärmen innan hemsidan fanns öppnar den här adressen: gå direkt till spelet.
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) location.replace('spela.html');
  let player = null;
  try { player = JSON.parse(store.get('provpass.player.v1') || 'null'); } catch { player = null; }
  const box = document.querySelector('.try');
  if (player && (player.trialDone || player.xp > 0 || Object.keys(player.daily || {}).length > 0)) {
    box.hidden = true;
    const back = document.querySelector('.back');
    back.hidden = false;
    // Passdagen byts klockan 6 (samma regel som puzzleDay i src/core/daily.ts). Redan spelat: säg det.
    const t = new Date();
    if (t.getHours() < 6) t.setDate(t.getDate() - 1);
    const key = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    if (player.daily && player.daily[key]) {
      back.querySelector('.bubble').textContent = 'Dagens pass är klart! Vill du fortsätta öva?';
      back.querySelector('.play').textContent = 'Fortsätt öva';
      back.querySelector('.play').href = 'spela.html#ova';
      document.querySelectorAll('.end .play').forEach((a) => { a.href = 'spela.html#ova'; a.textContent = 'Fortsätt öva'; });
      return;
    }
    document.querySelectorAll('.end .play').forEach((a) => { a.href = 'spela.html#dagens'; a.textContent = 'Till dagens pass'; });
    return;
  }

  const now = new Date();
  const day = dayIndex(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const [id, word, options, explanation] = words[day % words.length];
  // Alternativen blandas, men lika för alla under dagen.
  let seed = ((day * 2654435761) >>> 0) || 1;
  const rand = () => { seed = (seed * 1103515245 + 12345) >>> 0; return seed / 4294967296; };
  const order = options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  box.querySelector('.word').textContent = word;
  const opts = box.querySelector('.opts');
  const buttons = order.map((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    const span = document.createElement('span');
    span.textContent = options[k];
    b.append(span);
    return b;
  });
  opts.replaceChildren(...buttons);
  const mark = (b, cls, text) => {
    b.className = cls;
    const label = document.createElement('b');
    label.textContent = text;
    b.append(label);
  };
  const show = (k) => {
    const right = k === 0;
    buttons.forEach((x) => { x.disabled = true; });
    if (right) mark(buttons[order.indexOf(0)], 'right', '✓ Ditt svar');
    else {
      mark(buttons[order.indexOf(k)], 'wrong', '✗ Ditt svar');
      mark(buttons[order.indexOf(0)], 'right', '✓ Rätt svar');
    }
    box.querySelector('.bubble').textContent = right ? 'Rätt! Två snabba frågor till?' : 'Klurigt ord! Två snabba frågor till?';
    box.querySelector('.answer').textContent = explanation;
    box.querySelector('.next').hidden = false;
  };
  let saved = null;
  try { saved = JSON.parse(store.get(trialKey) || 'null'); } catch { saved = null; }
  if (saved && saved.id === id && options[saved.chosen]) show(saved.chosen);
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    store.set(trialKey, JSON.stringify({ id, correct: order[i] === 0, chosen: order[i] }));
    show(order[i]);
    box.querySelector('.next').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));
}

const URL = 'https://klyftig.app/';
/** Bilden som visas när någon delar länken i en chatt. Ritas av scripts/gen-share-image.mjs. */
export const shareMeta = () => `<meta property="og:image" content="${URL}dela.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Klyftan, en apelsinklyfta, och texten Hur klyftig är du?">
<meta name="twitter:card" content="summary_large_image">`;
export const FOOTER = `<footer class="site-foot"><div class="wrap"><p>Klyftig är inte kopplat till UHR. Gamla prov finns gratis på studera.nu. Dina framsteg sparas bara i den webbläsare du använder.</p><nav aria-label="Sidfot"><a href="./#fragor">Frågor och svar</a><a href="integritet.html">Integritet</a></nav></div></footer>`;

/** art: funktionerna i src/game/art.ts. trial: src/game/trialPick.ts. copy: texterna i src/game/copy.ts. */
export function landingPage({ light, dark, count, ord, buildDate, art, trial, copy, trialKey }) {
  const words = trial.TRIAL_WORDS.map((id) => {
    const o = ord.find((x) => x.id === id);
    if (!o) throw new Error(`Prova på: ordet ${id} finns inte`);
    return [o.id, o.word, [o.options[o.answer], ...o.options.filter((_, i) => i !== o.answer)], o.explanation];
  });
  // Ordet för byggdagen skrivs in i sidan, så att något syns även innan skriptet har körts.
  const [y, m, d] = buildDate.split('-').map(Number);
  const first = words[trial.dayIndex(y, m, d) % words.length];
  const data = JSON.stringify([words, trialKey]).replace(/</g, '\\u003c').slice(1, -1);
  const script = `(${client})(${data},${trial.dayIndex})`;
  const about = `${copy.PROMISE}. Alla åtta delar av provet, ett nytt pass varje dag och en förklaring till varje svar. Gratis och utan konto.`;
  const url = URL;
  const pic = (p, width) => art.pictureSvg({ ...p, label: '' }, { width }, 'currentColor');
  const fruit = (n) => art.orange(Array.from({ length: 8 }, (_, i) => i < n));
  return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Klyftig – träna till högskoleprovet</title>
<meta name="description" content="${about}">
<meta property="og:title" content="Klyftig – träna till högskoleprovet">
<meta property="og:description" content="${about}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
${shareMeta()}
<link rel="canonical" href="${url}">
<meta name="theme-color" content="${BG_LIGHT}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${BG_DARK}" media="(prefers-color-scheme: dark)">
<script>${MOVE_SCRIPT}</script>
${PWA_HEAD}
<style>:root{color-scheme:light dark;${light}}@media(prefers-color-scheme:dark){:root{${dark}}}${CSS}</style>
</head>
<body>
${SITE_HEADER}
<main>
  <div class="wrap hero">
    <div>
      <h1>${copy.PROMISE}</h1>
      <p class="lead">${copy.WHAT_IS_IT}</p>
    </div>
    <div class="try" data-testid="try">
      <div class="guide">${pic(art.mascot('pekar'), 104)}<p class="bubble" aria-live="polite">${copy.TRIAL.bubble}</p></div>
      <h2 class="word">${esc(first[1])}</h2>
      <div class="opts">
        ${first[2].map((o) => `<button type="button"><span>${esc(o)}</span></button>`).join('\n        ')}
      </div>
      <p class="answer" aria-live="polite"></p>
      <a class="play next" href="spela.html#prova" data-testid="trial-next" hidden>Nästa fråga</a>
      <p class="small">Gratis. Inget konto behövs.</p>
    </div>
    <div class="back" data-testid="welcome-back" hidden>
      <div class="guide">${pic(art.mascot('glad'), 150)}<p class="bubble">Kul att du är tillbaka! Redo för dagens pass?</p></div>
      <a class="play" href="spela.html#dagens" data-testid="play">Till dagens pass</a>
    </div>
  </div>
  <section class="band"><div class="wrap">
    <h2>Så funkar det</h2>
    <div class="steps">
      ${STEPS.map(([n, t, p], i) => `<div>${i === 2 ? pic(art.mascot('fundersam'), 116) : pic(fruit(n), 96)}<h3>${t}</h3><p>${p}</p></div>`).join('\n      ')}
    </div>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>Alla åtta delar av provet</h2>
    <p class="intro">Över ${Math.floor(count / 100) * 100} frågor, alla skrivna för Klyftig. Välj en del och börja direkt. Efter varje svar får du en förklaring.</p>
    ${PARTS.map(([title, list]) => `<h3 class="group">${title}</h3><ul class="parts">${list.map(([d, n, t]) => `<li><a href="spela.html#trana-${d}"><strong>${n}</strong><span>${t}</span></a></li>`).join('')}</ul>`).join('\n    ')}
  </div></section>
  <section class="band" id="fragor"><div class="wrap">
    <h2>Frågor och svar</h2>
    <div class="faq">
      ${FAQ.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join('\n      ')}
    </div>
  </div></section>
  <section class="band end"><div class="wrap">
    <h2>Hur klyftig är du?</h2>
    <p>Tre snabba frågor. Tar en minut.</p>
    <a class="play" href="spela.html#prova" data-testid="end-play">Prova på</a>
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
<title>Integritet – Klyftig</title>
<meta name="description" content="Så hanterar Klyftig dina uppgifter: inget konto, ingen spårning, allt sparas bara på din enhet.">
<link rel="canonical" href="${URL}integritet.html">
<script>${MOVE_SCRIPT}</script>
${PWA_HEAD}
<style>:root{color-scheme:light dark;${light}}@media(prefers-color-scheme:dark){:root{${dark}}}${CSS}</style>
</head>
<body>
${SITE_HEADER}
<main class="wrap doc">
  <h1>Integritet</h1>
  <p>Klyftig ska gå att använda utan att du lämnar ut något om dig själv. Därför samlar vi inte in några uppgifter alls.</p>
  <h2>Vad sparas?</h2>
  <ul>
    <li>Dina svar, din nivå, dina dagar i rad och dina inställningar sparas bara på din egen enhet: i webbläsarens lagring på webben och i telefonens lagring i appen.</li>
    <li>Ingenting av det skickas till oss eller till någon annan. Vi kan inte se vad du har svarat.</li>
    <li>Det finns inget konto, ingen inloggning och ingen e-postlista.</li>
  </ul>
  <h2>Kakor, spårning och reklam</h2>
  <p>Klyftig använder inga kakor för spårning, ingen statistiktjänst och ingen reklam.</p>
  <h2>Webbhotellet</h2>
  <p>Webbversionen ligger hos GitHub Pages och visas på klyftig.app genom Cloudflare. Som alla webbhotell kan de tillfälligt spara tekniska uppgifter om besök, till exempel IP-adress, för att driva och skydda tjänsten. Det styrs av deras egna integritetspolicyer.</p>
  <h2>Dela</h2>
  <p>När du trycker på Dela öppnas telefonens eller datorns vanliga delningsmeny. Det du delar skickas av den app du väljer, inte av Klyftig.</p>
  <h2>Ta bort dina uppgifter</h2>
  <p>Rensa webbplatsdata för den här sidan i webbläsarens inställningar, eller ta bort appen från telefonen. Då försvinner allt som Klyftig har sparat.</p>
  <h2>Kontakt</h2>
  <p>Har du frågor eller har du hittat ett fel? Mejla <a href="mailto:hej@klyftig.app">hej@klyftig.app</a>. Skriver du till oss använder vi din adress och ditt mejl bara för att svara dig.</p>
  <p class="small">Senast ändrad 28 december 2026.</p>
</main>
${FOOTER}
</body>
</html>
`;
}
