// Webbplatsens två ingångar. Förstasidan (index.html): ett ord att svara på direkt, för den som är nyfiken.
// Provets sida (hogskoleprovet.html): tre val och en plan, för den som kommer via reklam eller sökning. Båda leder till samma spel (spela.html).
// Ren HTML utan React, så att den syns direkt och kan läsas av sökmotorer. Regler: docs/DESIGN.md.
import { ACCOUNTS, MAIL_CODES } from './flags.mjs';
import { CONSENT_CSS, SITE_SCRIPT } from './measure.mjs';
import { BG_DARK, BG_LIGHT, MOVE_SCRIPT, PWA_HEAD, PWA_REGISTER } from './pwa.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PARTS = [
  ['Ord och text', [
    ['ORD', 'Ordförståelse', 'Vad betyder ordet?'],
    ['LAS', 'Läsförståelse', 'Texter med frågor, korta och långa.'],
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

/** Provets förkortningar visas bara på provets sida, där besökaren kan ha sett dem förut. */
const EXAM_NAMES = { ORD: 'ORD', LAS: 'LÄS', MEK: 'MEK', ELF: 'ELF', XYZ: 'XYZ', KVA: 'KVA', NOG: 'NOG', DTK: 'DTK' };

/** Svaren ska stämma med hur Klyftig fungerar i dag. Ändras något: ändra här också. */
const ANSWERS = {
  konto: ['Behöver jag skapa ett konto?', ACCOUNTS
    ? `Nej, du kan börja direkt. Vill du fortsätta på en annan mobil eller dator kan du logga in med Google${MAIL_CODES ? ' eller mejl' : ''}. Då sparas det du har gjort. Det är gratis.`
    : 'Nej. Du kan börja direkt. Dina svar och din nivå sparas i den webbläsare du använder, så byter du dator eller webbläsare börjar du om.'],
  kostar: ['Kostar det något?', 'Nej, Klyftig är gratis.'],
  mobil: ['Fungerar det på mobilen?', 'Ja, sidan fungerar på mobil, surfplatta och dator. Du kan också lägga till den på hemskärmen. Har du öppnat den en gång fungerar frågorna även utan nät.'],
};
const FAQ_FUN = [
  ['Vad är Klyftig?', 'Ett spel med kluriga frågor om ord, texter, siffror och logik. Varje dag kommer fyra nya, samma för alla. Sedan kan du fortsätta så länge du vill.'],
  ['Måste jag vara bra på matte?', 'Nej. Klyftan visar hur varje sorts fråga fungerar, och svårigheten anpassas efter dig.'],
  ANSWERS.konto, ANSWERS.kostar, ANSWERS.mobil,
  ['Har det med högskoleprovet att göra?', 'Frågorna är av samma sorter som på provet, och en del har varit med på riktiga prov. Ska du skriva provet kan du göra en plan på sidan Högskoleprovet.'],
];
const FAQ_EXAM = [
  ['Vad är högskoleprovet?', 'Ett prov som du kan skriva på våren och på hösten. Ett bra resultat ger dig en extra chans att komma in på universitet och högskola, vid sidan av betygen. Du måste fortfarande vara behörig till utbildningen.'],
  ['Kommer frågorna från riktiga högskoleprov?', 'Ja, många av dem. Över {riktiga} frågor om ord, matte, jämförelser och Räcker informationen? kommer från proven 2013–2026, med officiellt facit. Förklaringarna är skrivna för Klyftig. Texter, engelska och diagram är skrivna för Klyftig efter provets upplägg, eftersom provets egna texter är skyddade. Hela gamla prov finns gratis på studera.nu, och de är bra att göra inför provdagen.'],
  ['Går det på tid?', 'I miniprovet, ja. Annars bara om du vill: slår du på klockan ser du hur lång tid du har per fråga på det riktiga provet.'],
  ['Hur ofta behöver jag träna?', 'Hellre lite varje dag än mycket på en gång. Du väljer själv hur mycket planen ska innehålla, och du kan ändra den när du vill.'],
  ANSWERS.konto, ANSWERS.mobil,
];

const STEPS_FUN = [
  [3, 'Fyra frågor om dagen', 'Alla får samma frågor. Sedan kan du öva hur länge du vill.'],
  [8, 'Fyll apelsinen', 'Det finns åtta sorters frågor. Varje sort du tränar fyller en klyfta.'],
  [0, 'Lär dig av felen', 'Du får en förklaring efter varje svar. Det du missar samlas, så att du kan ta revansch.'],
];
const STEPS_EXAM = [
  [1, 'Tre val ger dig en plan', 'Mål, provdatum och hur mycket tid du har. Sedan vet du var du ska börja.'],
  [5, 'Träna varje dag', 'Alla åtta delar av provet, på din nivå. Du får en förklaring efter varje svar.'],
  [8, 'Se om det går framåt', 'Gör ett miniprov på tid varje vecka: 16 frågor på 22 minuter.'],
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
.site-konto{display:flex;align-items:center;gap:8px;min-height:44px;color:var(--accent-text);font-weight:700;text-decoration:none}
.site-konto svg{width:24px;height:24px;flex:none}.site-konto.on path,.site-konto.on circle{fill:currentColor}
.site-konto:hover{text-decoration:underline;text-underline-offset:5px}
.site-foot{border-top:1px solid var(--line);padding:28px 0 40px;color:var(--muted);font-size:.875rem;line-height:1.5}
.site-foot .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px 40px}
.site-foot p{margin:0;max-width:42em}
.site-foot nav{display:flex;flex-wrap:wrap;gap:0 20px}
.site-foot a{color:var(--accent-text);font-weight:700;display:inline-block;padding:4px 0}
@media(max-width:560px){.site-head .wrap{gap:0 8px}.site-konto{min-width:32px;justify-content:center}.site-konto span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.site-nav{gap:0 14px}.site-nav .wide{display:none}.site-nav a{font-size:.9375rem}.site-brand{font-size:1.125rem;gap:8px}}
@media(max-width:384px){.site-brand{font-size:0;gap:0}}${ACCOUNTS ? '\n@media(max-width:414px){.site-head .wrap{padding:0 14px}.site-nav{gap:0 11px}.site-nav a{font-size:.875rem}}' : ''}
`;

export const SITE_HEADER = `<header class="site-head"><div class="wrap">
  <a class="site-brand" href="./"><img src="icon.svg" alt="">Klyftig</a>
  <nav class="site-nav" aria-label="Huvudmeny">
    <a href="spela.html#dagens">Dagens pass</a>
    <a href="spela.html#trana">Träna</a>
    <a href="spela.html#miniprov">Miniprov</a>
    <a class="wide" href="hogskoleprovet">Högskoleprovet</a>
  </nav>${ACCOUNTS ? `
  <a class="site-konto" href="spela.html#konto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.6-4 3.7-6 7.5-6s6.9 2 7.5 6z" stroke-linejoin="round"/></svg><span>Logga in</span></a>` : ''}
</div></header>`;

const CSS = `${SITE_CSS}${CONSENT_CSS}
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
.try{background:var(--surface);border:1.5px solid var(--card-line);border-radius:24px;padding:22px}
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
.hp{display:grid;gap:16px;align-items:center;background:var(--surface);border:1.5px solid var(--card-line);border-radius:18px;padding:24px 28px}.hp p{color:var(--muted);max-width:36em}
.try{margin:22px 0 0}.try a{display:inline-block;padding:10px 0;color:var(--accent-text);font-weight:700}.pick{display:grid;gap:10px}.pick h2{font-size:1.375rem;margin:0}.pick a{display:flex;flex-direction:column;gap:2px;padding:14px 18px;background:var(--surface);border:1.5px solid var(--border);border-radius:14px;color:var(--ink);text-decoration:none}.pick a:hover{border-color:var(--accent);background:var(--accent-soft)}.pick a span{color:var(--muted);font-size:.9375rem}.pick .skip{display:inline-block;border:0;background:none;padding:8px 0;color:var(--accent-text);font-weight:700;text-decoration:underline}
.date{margin-top:14px;font-weight:700}.parts em{font-style:normal;font-weight:700;font-size:.8125rem;color:var(--accent-text)}
.end{text-align:center}.end p{margin:0 auto 20px;max-width:32em}
.doc{max-width:40em;padding-top:24px;padding-bottom:64px}.doc h1{font-size:2.25rem}.doc h2{font-size:1.25rem;margin-top:28px}.doc p,.doc li{margin-bottom:10px}.doc a{color:var(--accent-text);font-weight:700}.kakval{font:inherit;font-weight:700;color:var(--accent-text);background:var(--surface);border:1.5px solid var(--accent-text);border-radius:14px;min-height:48px;padding:10px 18px;cursor:pointer}
@media(min-width:760px){.hp{grid-template-columns:1fr auto}.hero{grid-template-columns:1.1fr .9fr;align-items:center;gap:56px;padding-top:48px;padding-bottom:72px}.lead{font-size:1.25rem}.steps{grid-template-columns:repeat(3,1fr);gap:40px}.faq{grid-template-columns:1fr 1fr;gap:36px 56px}}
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
export const FOOTER = `<footer class="site-foot"><div class="wrap"><p>Klyftig är inte kopplat till UHR. Hela gamla prov finns gratis på studera.nu.${ACCOUNTS ? '' : ' Dina framsteg sparas bara i den webbläsare du använder.'}</p><nav aria-label="Sidfot"><a href="hogskoleprovet">Högskoleprovet</a><a href="./#fragor">Frågor och svar</a><a href="integritet.html">Integritet och kakor</a></nav></div></footer>`;

/** Sidans huvud. Samma på förstasidan och provets sida. */
const head = ({ light, dark, title, about, url }) => `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${about}">
<meta property="og:title" content="${title}">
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
</head>`;

/** Bilder ur src/game/art.ts som dekor, utan beskrivning. */
const drawings = (art) => {
  const pic = (p, width) => art.pictureSvg({ ...p, label: '' }, { width }, 'currentColor');
  return { pic, fruit: (n) => art.orange(Array.from({ length: 8 }, (_, i) => i < n)) };
};
const stepsHtml = (steps, art) => {
  const { pic, fruit } = drawings(art);
  return `<div class="steps">
      ${steps.map(([n, t, p]) => `<div>${n === 0 ? pic(art.mascot('fundersam'), 116) : pic(fruit(n), 96)}<h3>${t}</h3><p>${p}</p></div>`).join('\n      ')}
    </div>`;
};
const partsHtml = (names) => PARTS.map(([title, list]) => `<h3 class="group">${title}</h3><ul class="parts">${list.map(([d, n, t]) => `<li><a href="spela.html#trana-${d}">${names ? `<em>${names[d]}</em>` : ''}<strong>${n}</strong><span>${t}</span></a></li>`).join('')}</ul>`).join('\n    ');
const faqHtml = (faq) => `<section class="band" id="fragor"><div class="wrap">
    <h2>Frågor och svar</h2>
    <div class="faq">
      ${faq.map(([q, a]) => `<div><h3>${q}</h3><p>${a}</p></div>`).join('\n      ')}
    </div>
  </div></section>`;
/** Nedåt till hundratal, med hårt mellanslag: 3 100. */
const rounded = (count) => String(Math.floor(count / 100) * 100).replace(/\B(?=(\d{3})+$)/g, '\u00a0');

/**
 * Förstasidan: för den som surfar direkt eller får en länk av en vän. Ett ord att svara på, och provet nämns på en rad längre ned.
 * art: funktionerna i src/game/art.ts. trial: src/game/trialPick.ts. copy: texterna i src/game/copy.ts.
 */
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
  const { pic } = drawings(art);
  return `${head({ light, dark, title: 'Klyftig – hur klyftig är du?', about: `${copy.FUN_LEAD} Gratis, och du behöver inget konto.`, url: URL })}
<body>
${SITE_HEADER}
<main>
  <div class="wrap hero">
    <div>
      <h1>${copy.FUN_TITLE}</h1>
      <p class="lead">${copy.FUN_LEAD}</p>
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
    ${stepsHtml(STEPS_FUN, art)}
  </div></section>
  <section class="band"><div class="wrap">
    <div class="hp" data-testid="hp-band"><div><h2>Ska du skriva högskoleprovet?</h2><p>Klyftig tränar alla åtta delar av provet. Svara på tre snabba frågor, så får du en plan.</p></div><a class="play" href="hogskoleprovet">Gör en plan</a></div>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>Åtta sorters frågor</h2>
    <p class="intro">Över ${rounded(count)} frågor, många från riktiga högskoleprov. Välj en sort och börja direkt.</p>
    ${partsHtml()}
  </div></section>
  ${faqHtml(FAQ_FUN)}
  <section class="band end"><div class="wrap">
    <h2>Hur klyftig är du?</h2>
    <p>Tre snabba frågor. Tar en minut.</p>
    <a class="play" href="spela.html#prova" data-testid="end-play">Prova på</a>
  </div></section>
</main>
${FOOTER}
<script>${script}</script>
<script>${SITE_SCRIPT}</script>
<script>${PWA_REGISTER}</script>
</body>
</html>
`;
}

/**
 * Körs på provets sida. Räknar dagarna till provet och visar anmälan medan den är öppen.
 * Den som redan har en plan möts av den i stället för av valen.
 */
function examClient(exam) {
  const now = new Date();
  const utc = (key) => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((utc(exam.date) - today) / 864e5);
  const el = document.querySelector('.date');
  if (days < 0) el.hidden = true;
  else if (days > 0) el.querySelector('b').textContent = `${days} ${days === 1 ? 'dag' : 'dagar'} kvar.`;
  if (today > utc(exam.signupTo)) el.querySelector('.signup').hidden = true;
  try {
    const player = JSON.parse(localStorage.getItem('provpass.player.v1') || 'null');
    if (!player || !player.plan) return;
    document.querySelector('.pick').hidden = true;
    document.querySelector('.back').hidden = false;
  } catch { /* lagring är inte tillgänglig */ }
}

/** Provets sida (dist/site/hogskoleprovet.html), dit reklam för högskoleprovet leder. exam: nästa prov ur src/game/exam.ts, eller null. */
export function examPage({ light, dark, count, real, art, copy, plan, exam, examDates }) {
  const { pic } = drawings(art);
  return `${head({ light, dark, title: 'Plugga till högskoleprovet gratis – Klyftig', about: 'Träna alla åtta delar av högskoleprovet gratis, med förklaringar, miniprov på tid och en plan som passar dig. Inget konto behövs.', url: `${URL}hogskoleprovet` })}
<body>
${SITE_HEADER}
<main>
  <div class="wrap hero">
    <div>
      <h1>${plan.PLAN.setupTitle}</h1>
      <p class="lead">${copy.WHAT_IS_IT}</p>
      ${exam ? `<p class="date" data-testid="exam-date">Nästa prov är den ${examDates.date}. <b></b> <span class="signup">Anmälan är öppen ${examDates.signup}.</span></p>` : ''}
    </div>
    <div class="pick" data-testid="exam-pick">
      <div class="guide">${pic(art.mascot('glad'), 104)}<p class="bubble">${plan.PLAN.welcome}</p></div>
      <h2>${plan.PLAN_QUESTIONS[0]}</h2>
      ${plan.GOALS.map((g) => `<a href="spela.html#plan-${g.value}"><strong>${g.label}</strong><span>${g.text}</span></a>`).join('\n      ')}
      <a class="skip" href="spela.html#trana">${plan.PLAN.skip}</a>
    </div>
    <div class="back" data-testid="exam-back" hidden>
      <div class="guide">${pic(art.mascot('pekar'), 150)}<p class="bubble">Din plan väntar på dig.</p></div>
      <a class="play" href="spela.html">Till min plan</a>
    </div>
  </div>
  <section class="band"><div class="wrap">
    <h2>Så funkar det</h2>
    ${stepsHtml(STEPS_EXAM, art)}
  </div></section>
  <section class="band"><div class="wrap">
    <h2>Alla åtta delar av provet</h2>
    <p class="intro">Över ${rounded(count)} frågor, varav över ${rounded(real)} från riktiga högskoleprov. Första gången du möter en del visar Klyftan hur man gör.</p>
    ${partsHtml(EXAM_NAMES)}
    <p class="try"><a href="spela.html#provlikt">Prova en uppgift i provets längd</a></p>
  </div></section>
  ${faqHtml(FAQ_EXAM.map(([q, a]) => [q, a.replace('{riktiga}', rounded(real))]))}
  <section class="band end"><div class="wrap">
    <h2>Börja i dag</h2>
    <p>Tre snabba val, sedan vet du var du ska börja.</p>
    <a class="play" href="spela.html#plan">Gör en plan</a>
  </div></section>
</main>
${FOOTER}
${exam ? `<script>(${examClient})(${JSON.stringify(exam)})</script>` : ''}
<script>${SITE_SCRIPT}</script>
<script>${PWA_REGISTER}</script>
</body>
</html>
`;
}

/** Integritetssidan (dist/site/integritet.html). Ska stämma med hur spelet och servern faktiskt fungerar (server/account.mjs och server/measure.mjs). */
export function privacyPage({ light, dark }) {
  return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Integritet och kakor – Klyftig</title>
<meta name="description" content="Så hanterar Klyftig dina uppgifter: vad som sparas, vad vi räknar och hur du ändrar dig.">
<link rel="canonical" href="${URL}integritet.html">
<script>${MOVE_SCRIPT}</script>
${PWA_HEAD}
<style>:root{color-scheme:light dark;${light}}@media(prefers-color-scheme:dark){:root{${dark}}}${CSS}</style>
</head>
<body>
${SITE_HEADER}
<main class="wrap doc">
  <h1>Integritet och kakor</h1>
  <p>Du kan spela Klyftig utan att berätta vem du är. ${ACCOUNTS ? 'Skapar du ett konto sparar vi det som behövs för att du ska kunna fortsätta på en annan enhet. ' : ''}Vi säljer aldrig uppgifter.</p>
  <h2>Det som sparas på din enhet</h2>
  <p>Dina svar, din nivå, dina dagar i rad och dina inställningar sparas i webbläsaren, eller i telefonen om du använder appen. ${ACCOUNTS ? 'Så länge du inte har ett konto' : 'Det skickas inte till oss, och vi'} kan ${ACCOUNTS ? 'vi ' : ''}inte se vad du har svarat. Vill du ta bort det rensar du webbplatsdata för klyftig.app i webbläsaren, eller tar bort appen.</p>
${ACCOUNTS ? `  <h2>Om du skapar ett konto</h2>
  <ul>
    <li><b>Vi sparar</b> din mejladress och dina framsteg: svar, nivåer, speldagar och plan. Loggar du in med Google får vi också ett id-nummer från Google. Namn och bild sparar vi inte.</li>
    <li><b>Varför:</b> för att du ska kunna fortsätta på en annan enhet. Det är det du ber om när du skapar kontot (avtal).</li>
    <li><b>Hur länge:</b> tills du tar bort kontot. Det gör du själv under <a href="spela.html#konto">Mitt konto</a>, och då raderas allt direkt. Säkerhetskopior försvinner inom 30 dagar.</li>
    <li><b>Ålder:</b> du behöver ha fyllt 13 år för att skapa ett konto.</li>
  </ul>
` : ''}  <h2>Så räknar vi besök</h2>
  <p>Vi vill veta vad som används och var folk slutar, så att vi kan göra Klyftig bättre. Därför räknar vi vilka sidor och sorters pass som öppnas, vilken sorts enhet och webbläsare som används, från vilket land och vilken länk eller annons besöket kommer.</p>
  <ul>
    <li><b>Säger du ja till kakor</b> får din webbläsare ett slumpat nummer i kakan klyftig_id. Då ser vi att samma webbläsare kommer tillbaka. Kakan försvinner efter ett år.</li>
    <li><b>Säger du nej, eller svarar du inte,</b> sparar vi ingen kaka för detta. Besöket räknas ändå, med ett avtryck av din IP-adress och webbläsare som byts varje dag och inte går att räkna tillbaka. Det gör vi för att vi behöver veta hur sidan används (berättigat intresse). Har du slagit på Global Privacy Control i webbläsaren räknas du inte alls.</li>
    <li><b>Vi skickar aldrig</b> dina svar, dina resultat, din mejladress eller din IP-adress till statistiktjänsten.</li>
  </ul>
  <p><button type="button" class="kakval" data-kakor hidden></button></p>
  <p>Klyftig har ingen reklam och inga kakor från annonsföretag. Vill vi ändra på det frågar vi dig först.</p>
  <h2>Kakorna</h2>
  <ul>
${ACCOUNTS ? `    <li><b>__Host-klyftig</b> håller dig inloggad i ett år. Behövs för kontot.</li>
${MAIL_CODES ? '    <li><b>__Host-klyftig_kod</b> hör ihop med koden i mejlet. Försvinner efter tio minuter.</li>\n' : ''}    <li><b>Googles kakor</b> kan sättas när inloggningen visas, för att knappen Fortsätt med Google ska fungera.</li>
` : ''}    <li><b>klyftig_id</b> räknar återkommande besök i ett år. Finns bara om du har sagt ja.</li>
  </ul>
  <h2>De som hjälper oss</h2>
  <ul>
    <li><b>Cloudflare</b> visar sidan${ACCOUNTS ? `${MAIL_CODES ? ', räknar besöken,' : ', räknar besöken och'} sparar kontona i en databas i EU${MAIL_CODES ? ' och skickar mejlen med koder' : ''}` : ' och räknar besöken'}. <b>GitHub</b> publicerar sidans filer. Som alla webbhotell kan de tillfälligt spara tekniska uppgifter, till exempel IP-adress, för att skydda tjänsten.</li>
    <li><b>PostHog</b> lagrar statistiken i EU.</li>
${ACCOUNTS ? '    <li><b>Google</b> används bara om du ser eller använder inloggningen med Google.</li>\n' : ''}  </ul>
  <p>Företagen är amerikanska. Hanteras uppgifter utanför EU ska det ske med de skydd som EU kräver.</p>
  <h2>Dina rättigheter</h2>
  <p>Du kan få veta vad vi har om dig, få det rättat, hämtat eller raderat, och säga nej till räkningen. ${ACCOUNTS ? 'Det mesta gör du själv under Mitt konto. Annars mejlar du oss.' : 'Mejla oss.'} Är du inte nöjd kan du klaga hos Integritetsskyddsmyndigheten, <a href="https://www.imy.se">imy.se</a>.</p>
  <h2>Dela</h2>
  <p>När du trycker på Dela öppnas telefonens eller datorns vanliga delningsmeny. Det du delar skickas av den app du väljer, inte av Klyftig.</p>
  <h2>Kontakt</h2>
  <p><b>Prototypfabriken</b> driver Klyftig och ansvarar för uppgifterna. Mejla <a href="mailto:hej@klyftig.app">hej@klyftig.app</a> om du har frågor eller har hittat ett fel. Skriver du till oss använder vi din adress och ditt mejl bara för att svara dig.</p>
  <p class="small">Senast ändrad 2 januari 2027.</p>
</main>
${FOOTER}
<script>${SITE_SCRIPT}</script>
</body>
</html>
`;
}
