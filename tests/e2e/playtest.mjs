// Automatiskt speltest av webbversionen av Klyftig i en riktig webbläsare (Playwright).
// Kör: npm run e2e   (bygg först med npm run web-prototype)
// Spelar alla åtta delprov och Dagens HP över flera simulerade dagar.
// Avbryter med felkod vid första fel. Skärmdumpar sparas i tests/e2e/screenshots/.
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const shots = join(root, 'tests', 'e2e', 'screenshots');
mkdirSync(shots, { recursive: true });
const J = (f) => JSON.parse(readFileSync(join(root, 'src', 'content', f), 'utf8'));
const ord = J('ord.json');
const kva = J('kva.json');
const mc = J('mc.json');
const ordBy = Object.fromEntries(ord.map((o) => [o.word, o]));
const kvaBy = Object.fromEntries(kva.map((k) => [`${k.premise}|${k.quantityI}|${k.quantityII}`, k]));
const lessonBuild = await build({ entryPoints: [join(root, 'src', 'game', 'lessons.ts')], bundle: true, write: false, format: 'esm' });
const { LESSONS } = await import('data:text/javascript;base64,' + Buffer.from(lessonBuild.outputFiles[0].text).toString('base64'));
const check = (c, m) => { if (!c) throw new Error(m); };
// Texten i ett svarsalternativ utan bokstaven framför. Jämför hela texten: "vanlig" får inte matcha "ovanlig".
const optionText = (t) => t.replace(/^[A-E]\s*/, '').trim();

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, permissions: ['clipboard-read', 'clipboard-write'] });
let page = await context.newPage(); // byts mot en ny sida i avsnitt 7 (skärmbilder för appbutikerna)
await page.clock.install({ time: new Date('2026-11-29T10:00:00') });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const shot = (name, full = false) => page.screenshot({ path: join(shots, `${name}.png`), fullPage: full });

/**
 * Tillgänglighetskontroll av skärmen som visas (WCAG 2.2 AA, det som går att mäta automatiskt):
 * alla knappar och länkar har ett namn, allt man trycker på är minst 24 × 24 px (2.5.8),
 * bilder har en beskrivning och inget hamnar utanför skärmen i sidled (1.4.10).
 */
async function a11y(where) {
  const problems = await page.evaluate(() => {
    const out = [];
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const st = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none';
    };
    const nameOf = (el) => (el.getAttribute('aria-label') || (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.textContent) || el.textContent || '').trim();
    for (const el of document.querySelectorAll('button, a[href], summary, [role=button], textarea, input')) {
      if (!visible(el)) continue;
      const label = nameOf(el) || (el.tagName === 'TEXTAREA' ? 'text' : '');
      if (!label) out.push(`${el.tagName.toLowerCase()} utan namn`);
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24) out.push(`för litet mål (${Math.round(r.width)}×${Math.round(r.height)}): "${label.slice(0, 30)}"`);
    }
    const h1 = [...document.querySelectorAll('h1')].filter(visible).length;
    if (h1 !== 1) out.push(`sidan ska ha en huvudrubrik, har ${h1}`);
    for (const el of document.querySelectorAll('svg[role=img]')) if (!nameOf(el)) out.push('bild utan beskrivning');
    if (document.documentElement.scrollWidth > window.innerWidth + 1) out.push(`sidan är bredare än skärmen (${document.documentElement.scrollWidth} > ${window.innerWidth})`);
    return out;
  });
  check(problems.length === 0, `tillgänglighet (${where}): ${problems.join('; ')}`);
}

await page.goto('file://' + join(root, 'dist', 'provpass.html'));
await shot('01-start', true);
await a11y('startsidan');
{
  // Appbutikerna kräver en länk till integritetssidan, synlig för alla spelare.
  const privacy = page.getByTestId('privacy-link');
  check((await privacy.count()) === 1, 'startsidan ska ha en länk till integritetssidan');
  check((await privacy.getAttribute('href')) === 'https://klyftig.app/integritet.html', 'länken ska gå till integritetssidan');
  await privacy.scrollIntoViewIfNeeded();
  await shot('01b-start-integritet');
  await page.evaluate(() => window.scrollTo(0, 0));
}
check((await page.getByTestId('open-progress').count()) === 0, 'en ny spelare ska inte se Din utveckling');

/** Spelar vi med klocka just nu? Av från början. */
let clockOn = false;
/** Delar vars lektion har visats av sig själv, i ordning. */
const lessonsSeen = [];
/** Hoppar över Klyftans lektion om den visas. */
async function clearOverlays() {
  await page.locator('[data-testid=word], [data-testid=card], [data-testid=mc-prompt], .lesson').first().waitFor();
  if (await page.locator('.lesson').count()) {
    lessonsSeen.push((await page.locator('.lesson').getAttribute('data-testid')).slice(7));
    await page.getByTestId('lesson-skip').click();
    await page.getByTestId('coach').waitFor();
  }
}

/** Spelar igenom lektionen som visas. Första steget svaras fel först: man ska få en ledtråd och ett nytt försök. */
async function playLesson(kind) {
  await page.getByTestId('lesson-' + kind).waitFor();
  const { steps } = LESSONS[kind];
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    check((await page.getByTestId('guide').innerText()) === step.say, `${kind}: fel replik i steg ${i + 1}`);
    await a11y(`lektion ${kind}, steg ${i + 1}`);
    await page.waitForTimeout(550); // Klyftan har hoppat klart
    await shot(`60-lektion-${kind}-${i + 1}`);
    if (step.why) {
      const wrong = step.answer === 0 ? 1 : 0;
      await page.getByTestId('lesson-opt-' + wrong).click();
      check((await page.getByTestId('guide').innerText()) === (typeof step.hint === 'string' ? step.hint : step.hint[wrong]), `${kind}: ledtråden saknas`);
      check((await page.getByTestId('lesson-why').count()) === 0, `${kind}: ett fel svar får inte gå vidare`);
      if (i === 0) await shot(`61-lektion-${kind}-ledtrad`);
    }
    await page.getByTestId('lesson-opt-' + step.answer).click();
    if (!step.why) continue;
    await page.getByTestId('lesson-why').waitFor();
    await page.waitForTimeout(450);
    const next = await page.getByTestId('lesson-next').boundingBox();
    check(next.y >= 0 && next.y + next.height <= page.viewportSize().height + 1, `${kind}: knappen ska synas utan att man scrollar`);
    const right = page.locator('.option.yours-right, .plate.right, .sentence.right, .bar.right').first();
    const [r, why] = [await right.boundingBox(), await page.getByTestId('lesson-why').boundingBox()];
    check(r.y + r.height <= why.y + 2, `${kind}: rätt svar får inte döljas av panelen (steg ${i + 1})`);
    await shot(`62-lektion-${kind}-${i + 1}-ratt`);
    await page.getByTestId('lesson-next').click();
  }
}

/** Svarar på aktuell fråga, rätt eller fel. Returnerar frågans delprov och använda uppgifts-id. */
async function answerCurrent(correct, shotName) {
  await clearOverlays();
  if (clockOn) check(/^\d:\d\d$/.test(await page.getByTestId('clock-seconds').innerText()), 'klockan ska visa minuter och sekunder');
  else check((await page.getByTestId('clock').count()) === 0, 'klockan ska vara av tills spelaren slår på den');
  if (await page.getByTestId('word').count()) {
    const it = ordBy[await page.getByTestId('word').innerText()];
    check(it, 'okänt ORD-ord');
    const right = it.options[it.answer];
    const opts = await page.locator('.option').allInnerTexts();
    const idx = correct ? opts.findIndex((t) => optionText(t) === right) : opts.findIndex((t) => optionText(t) !== right);
    if (shotName) await shot(shotName);
    await page.getByTestId('opt-' + idx).click();
    return { d: 'ORD', id: it.id };
  }
  if (await page.getByTestId('card').count()) {
    const premise = (await page.locator('.premise').count()) ? await page.locator('.premise').innerText() : '';
    const it = kvaBy[`${premise}|${await page.getByTestId('q1').innerText()}|${await page.getByTestId('q2').innerText()}`];
    check(it, 'okänd KVA-uppgift');
    if (shotName) await shot(shotName);
    await page.getByTestId('kva-' + (correct ? it.answer : it.answer === 'A' ? 'B' : 'A')).click();
    return { d: 'KVA', id: it.id };
  }
  const promptText = (await page.getByTestId('mc-prompt').innerText()).replace(/\s+/g, ' ');
  const opts = (await page.locator('.option').allInnerTexts()).map((t) => t.slice(1).trim());
  const candidates = mc.filter((m) => {
    const shown = (m.delprov === 'MEK' ? m.prompt.split('___')[0] : m.prompt).replace(/\s+/g, ' ').trim();
    const flat = (t) => t.replace(/\s+/g, ' ');
    const stmtOk = !m.statements || (promptText.includes(flat(m.statements[0])) && promptText.includes(flat(m.statements[1])));
    const optsOk = m.delprov === 'NOG' || m.options.every((o, i) => o === opts[i]);
    return promptText.includes(shown) && stmtOk && optsOk;
  });
  check(candidates.length >= 1, 'okänd flervalsfråga: ' + promptText.slice(0, 80));
  check(new Set(candidates.map((c) => c.answer)).size === 1, 'tvetydig matchning: ' + promptText.slice(0, 80));
  const it = candidates[0];
  if (shotName) await shot(shotName, true);
  const idx = correct ? it.answer : (it.answer + 1) % (it.delprov === 'NOG' ? 5 : 4);
  await page.getByTestId('opt-' + idx).click();
  return { d: it.delprov, id: it.id };
}

async function advance(correct) {
  await page.getByTestId('feedback').waitFor();
  const text = await page.getByTestId('feedback').innerText();
  check(correct ? text.includes('Rätt!') : !text.includes('Rätt!'), 'fel besked i feedbackpanelen: ' + text.slice(0, 40));
  if (!correct) check((await page.getByText('Ditt svar').count()) > 0 && (await page.getByText('Rätt svar').count()) > 0, 'etiketterna Ditt svar och Rätt svar saknas');
  // Förklaringen och Nästa ska synas utan att man scrollar.
  const vp = page.viewportSize();
  await page.waitForTimeout(250); // panelen glider in
  const box = await page.getByTestId('feedback').boundingBox();
  check(box && box.y >= 0 && box.y + box.height <= vp.height + 1, 'feedbackpanelen får inte hamna utanför skärmen: ' + JSON.stringify(box) + ' ' + vp.height);
  const next = await page.getByTestId('next').boundingBox();
  check(next && next.y + next.height <= vp.height + 1, 'Nästa-knappen ska synas utan scroll');
  await page.getByTestId('next').click();
}

async function playDaily(wrongAt, shotPrefix) {
  await page.getByTestId('daily-play').click();
  const played = [];
  for (let i = 0; i < 8; i++) {
    const r = await answerCurrent(i !== wrongAt, shotPrefix ? `${shotPrefix}-${i + 1}` : null);
    played.push(r);
    await advance(i !== wrongAt);
  }
  await page.getByTestId('result').waitFor();
  check(played.map((p) => p.d).join(',') === 'ORD,KVA,MEK,XYZ,LÄS,NOG,ELF,DTK', 'fel ordning i Dagens HP: ' + played.map((p) => p.d));
  return played;
}

// ---- 0. Första mötet: prova på, varför tränar du, och klockan ----
await page.getByTestId('trial-start').click();
for (let i = 0; i < 3; i++) {
  // Den sista frågan är av en ny sort: då visar Klyftan hur man gör, med apelsiner före tal.
  if (i === 2) await playLesson('KVA');
  check((await page.getByTestId('coach').count()) === 1, 'Klyftan ska stå ovanför varje ny sorts fråga');
  check((await page.getByTestId('how').count()) === 0, 'länken till lektionen behövs inte när Klyftan redan hjälper till');
  const got = await answerCurrent(i !== 1, `00-prova-${i + 1}`);
  check(got.d === ['ORD', 'MEK', 'KVA'][i], 'prova på: fel del ' + got.d);
  if (i === 1) {
    check((await page.locator('.mek mark').count()) === 1, 'ledtråden i meningen ska lysa upp efter svaret');
    await page.waitForTimeout(400);
    await shot('00-prova-2-svar');
  }
  await advance(i !== 1);
}
await page.getByTestId('trial-result').waitFor();
check((await page.getByTestId('score').innerText()) === '2 av 3 rätt!', 'prova på ska visa resultatet');
check((await page.locator('svg[aria-label="Apelsin med 3 av 8 klyftor fyllda"]').count()) === 1, 'tre klyftor ska vara fyllda');
await a11y('prova på, resultat');
await shot('00-prova-resultat', true);
check(await page.getByTestId('trial-daily').isVisible(), 'efter prova på ska dagens pass erbjudas direkt');
check((await page.getByTestId('make-plan').count()) === 1, 'provet ska nämnas på en rad efter prova på');
await page.getByText('Till startsidan').click();
check((await page.getByTestId('trial-card').count()) === 0, 'prova på ska bara visas en gång');
check((await page.getByTestId('sub').innerText()) === 'Fyra kluriga frågor om dagen.', 'den som inte har valt provet ska inte mötas av det');
check((await page.locator('.home .step').count()) === 1 && (await page.locator('.home .step .daily-play').count()) === 1, 'startsidan ska ha ett enda stort steg');
// Första dagen: en replik och en sak att trycka på. Resten kommer senare.
check((await page.getByTestId('guide').innerText()).startsWith('Här börjar du varje dag.'), 'Klyftan ska visa var man börjar');
check((await page.getByTestId('clock-switch').count()) === 0 && (await page.getByTestId('open-progress').count()) === 0, 'klockan och utvecklingen ska vänta första dagen');
await a11y('startsidan första dagen');
await shot('01c-start-efter-prova', true);
// Resten av testet spelas som en van spelare, som ser XP, stjärnor och strategikort.
await page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem('provpass.player.v1'));
  localStorage.setItem('provpass.player.v1', JSON.stringify({ ...p, playedDays: ['2026-11-26', '2026-11-27', '2026-11-28'] }));
});
await page.reload();
check((await page.getByTestId('guide').count()) === 0, 'en van spelare behöver ingen replik på startsidan');
// Planen: tre val, en tydlig start och dagens mål på startsidan.
await page.getByTestId('make-plan').click();
await a11y('planen, fråga 1');
await shot('70-plan-mal');
await page.getByTestId('plan-hoj').click();
await page.getByTestId('plan-next').click();
await a11y('planen, fråga 3');
await page.getByTestId('plan-15').click();
await page.getByTestId('plan-ready').waitFor();
check((await page.getByTestId('plan-ready').innerText()).includes('Gör ett miniprov'), 'den som vill höja sitt resultat ska börja med ett miniprov');
await a11y('planen');
await shot('71-plan-klar', true);
await page.getByText('Till startsidan').click();
check((await page.getByTestId('sub').innerText()).startsWith('132 dagar till högskoleprovet den 10 april'), 'nedräkningen till provet saknas: ' + (await page.getByTestId('sub').innerText()));
check((await page.getByTestId('plan-row-today').innerText()).includes('2 av 15 frågor') || (await page.getByTestId('plan-row-today').innerText()).includes('3 av 15 frågor'), 'dagens mål ska räkna frågorna från prova på');
await a11y('startsidan med plan');
await shot('72-start-med-plan', true);
await page.getByTestId('plan-do-start').click();
await page.getByTestId('miniprov-intro').waitFor();
await page.goBack();
// Första gången: rundturen genom åtta lektioner. Den som avbryter fortsätter där den var.
await page.getByTestId('plan-change').click();
await page.getByTestId('plan-ny').click();
await page.getByTestId('plan-unsure').click();
await page.getByTestId('plan-5').click();
await page.getByTestId('plan-go').click();
await page.getByTestId('tour').waitFor();
await a11y('rundturen');
check((await page.locator('.topbar-title').innerText()) === 'Del 2 av 8', 'delen som visades i prova på ska inte komma igen: ' + (await page.locator('.topbar-title').innerText()));
await shot('73-rundtur');
await page.getByTestId('tour-skip').click();
await page.getByTestId('quit').click();
await page.getByTestId('plan-do-start').click();
check((await page.locator('.topbar-title').innerText()) === 'Del 3 av 8', 'rundturen ska fortsätta där man var');
for (let i = 3; i <= 8; i++) await page.getByTestId('tour-skip').click();
await page.getByTestId('tour-done').waitFor();
await shot('74-rundtur-klar');
await page.getByText('Till startsidan').click();
check((await page.getByTestId('plan-row-start').count()) === 0, 'starten ska försvinna ur planen när den är klar');
await page.getByTestId('plan-change').click();
await page.getByTestId('plan-remove').click();
check((await page.getByTestId('plan-card').count()) === 0 && (await page.getByTestId('make-plan').count()) === 1, 'planen ska gå att ta bort');
// Lektionerna ska kunna visas igen i resten av testet.
await page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem('provpass.player.v1'));
  localStorage.setItem('provpass.player.v1', JSON.stringify({ ...p, tipCounts: { 'lektion-KVA': 1 } }));
});
await page.reload();
await page.getByTestId('clock-switch').click();
check((await page.getByTestId('clock-switch').getAttribute('aria-checked')) === 'true', 'klockan ska gå att slå på');
clockOn = true;
await a11y('startsidan efter prova på');
await shot('01d-start-van', true);

// ---- 1. Träna varje delprov: första svaret fel, resten rätt ----
// Körs på en smal skärm (360 px) för att se att feedbackpanelen får plats.
await page.setViewportSize({ width: 360, height: 740 });
for (const d of ['ORD', 'LÄS', 'MEK', 'ELF', 'XYZ', 'KVA', 'NOG', 'DTK']) {
  await page.getByTestId('practice-' + d).click();
  // Nya sorter börjar med lektionen; ord, meningar och jämförelser mötte spelaren i prova på.
  if (['ORD', 'MEK', 'KVA'].includes(d)) {
    check((await page.locator('.lesson').count()) === 0, `lektionen för ${d} ska inte visas igen`);
    if (d !== 'KVA') {
      await page.getByTestId('how').click();
      await playLesson(d);
    }
  } else await playLesson(d);
  let n = 0;
  while (!(await page.getByTestId('result').count())) {
    const correct = n !== 0;
    if (n === 1) await a11y(`fråga ${d}`);
    const r = await answerCurrent(correct, n === 1 ? `10-traning-${d}` : null);
    check(r.d === d, `fel delprov i ${d}-pass: ${r.d}`);
    if (n === 0) {
      // Skärmdump som spelaren ser den: efter att panelen glidit in och sidan scrollats.
      await page.getByTestId('feedback').waitFor();
      await page.waitForTimeout(400);
      await shot(`11-fel-${d}`);
    }
    await advance(correct);
    n++;
    check(n <= 15, 'för många frågor i ' + d);
  }
  await a11y(`resultat ${d}`);
  const score = await page.getByTestId('score').innerText();
  console.log(`Träning ${d.padEnd(4)} ${score}`);
  check(score === `${n - 1}/${n}`, `${d}: fel resultat ${score}`);
  await page.getByText('Till startsidan').click();
}

await page.setViewportSize({ width: 390, height: 844 });

// ---- 1b. Strategikort: tre fel av samma typ låser upp ett kort ----
check((await page.getByTestId('strategy').count()) === 0, 'inga strategikort ska finnas efter ett fel per del');
await page.getByTestId('practice-ORD').click();
{
  let n = 0;
  while (!(await page.getByTestId('result').count())) {
    const correct = n >= 2; // två fel här + ett från första träningen = tre
    await answerCurrent(correct);
    await advance(correct);
    n++;
  }
}
check((await page.getByTestId('strategy-card').count()) === 1, 'ett strategikort ska låsas upp efter tre fel i ordfrågor');
check((await page.getByTestId('strategy-card').innerText()).includes('Dela upp ordet'), 'fel strategikort');
await page.getByTestId('strategy-card').scrollIntoViewIfNeeded();
await shot('12-strategikort');
await page.getByText('Till startsidan').click();
await page.getByTestId('open-progress').click();
check((await page.locator('.strategy-item').count()) === 1, 'Din utveckling ska visa det upplåsta kortet');
check((await page.getByTestId('extras').innerText()).includes('XP'), 'XP ska synas i Din utveckling');
await page.getByText('Till startsidan').click();

// ---- 2. Dagens HP dag 1: ett fel, delning, låst efter spel ----
const day1 = await playDaily(3, '20-dagens');
check((await page.getByTestId('score').innerText()) === '7 av 8 rätt', 'dag 1 ska vara 7/8');
check((await page.getByTestId('result-streak').innerText()) === '1', 'streak ska vara 1');
await page.getByTestId('share').click();
const clip = await page.evaluate(() => navigator.clipboard.readText());
check(clip.startsWith('Klyftig #1: 7 av 8') && clip.includes('https://'), 'fel delningstext: ' + clip);
check(!day1.some((p) => clip.includes(p.id)), 'delningstexten avslöjar uppgifter');
await shot('21-dagens-resultat');
await a11y('dagens resultat');
// Resultatrutorna ska gå att skilja åt utan färg: jämför de tre rutorna i gråskala.
await page.addStyleTag({ content: 'html { filter: grayscale(1); }' });
await shot('21b-dagens-resultat-graskala');
const legendCells = page.locator('.legend .cell');
const grey = await Promise.all([0, 1, 2].map((i) => legendCells.nth(i).screenshot()));
check(!grey[0].equals(grey[1]) && !grey[1].equals(grey[2]) && !grey[0].equals(grey[2]), 'resultatrutorna går inte att skilja åt i gråskala');
await page.addStyleTag({ content: 'html { filter: none; }' });
await page.getByText('Till startsidan').click();
check((await page.getByTestId('daily-play').count()) === 0, 'Dagens HP ska inte gå att spela två gånger');
await page.reload();
check((await page.getByTestId('daily-play').count()) === 0, 'status försvann vid omladdning');

// ---- 3. Före kl. 06 gäller gårdagens pussel; dag 2 är en lätt måndag ----
await page.clock.setSystemTime(new Date('2026-11-30T05:30:00'));
await page.reload();
check((await page.getByTestId('daily-card').innerText()).includes('#1'), 'före 06 ska pussel #1 gälla');
await page.clock.setSystemTime(new Date('2026-11-30T07:00:00'));
await page.reload();
const card2 = await page.getByTestId('daily-card').innerText();
check(card2.includes('#2') && card2.includes('Lätt i dag.'), 'dag 2 ska vara en lätt måndag');
// Dag 2: svara på två frågor, pausa mitt i den tredje, ladda om sidan och fortsätt.
await page.getByTestId('daily-play').click();
const day2 = [];
for (let i = 0; i < 2; i++) {
  day2.push(await answerCurrent(true));
  await advance(true);
}
await page.getByTestId('quit').click();
await page.getByTestId('pause-dialog').waitFor();
await shot('22-pausa');
await page.getByTestId('confirm-pause').click();
check((await page.getByTestId('daily-paused').innerText()).includes('2 av 8'), 'pausat pussel ska visa 2 av 8');
await shot('23-pausat');
await page.reload();
check((await page.getByTestId('daily-play').innerText()) === 'Fortsätt dagens pass', 'pausat pussel ska gå att fortsätta efter omladdning');
await page.getByTestId('daily-play').click();
const progressText = await page.getByTestId('progress-label').innerText();
check(progressText.startsWith('4 av 8'), 'efter paus ska spelet fortsätta på fråga 4, inte ' + progressText);
for (let i = 3; i < 8; i++) {
  day2.push(await answerCurrent(true));
  await advance(true);
}
await page.getByTestId('result').waitFor();
check(!day2.some((p) => day1.some((q) => q.id === p.id)), 'dag 2 upprepar uppgifter från dag 1');
check((await page.getByTestId('score').innerText()) === '7 av 8 rätt', 'frågan som lämnades vid pausen ska räknas som fel');
check((await page.getByTestId('result-streak').innerText()) === '2', 'streak ska vara 2');

// ---- 4. En missad dag räddas av en streakfrys, fler missade dagar bryter streaken ----
await page.getByText('Till startsidan').click();
await page.clock.setSystemTime(new Date('2026-12-02T08:00:00'));
await page.reload();
check((await page.getByTestId('streak').innerText()).startsWith('2 dagar'), 'streakfrysen ska rädda streaken');
check((await page.getByTestId('freeze-notice').innerText()).includes('1 december'), 'besked om streakfrys saknas');
await shot('24-streakfrys');
await page.getByTestId('freeze-notice').getByText('OK').click();
check((await page.getByTestId('freeze-notice').count()) === 0, 'beskedet ska försvinna');
await page.getByTestId('open-progress').click();
check((await page.getByTestId('freezes').innerText()).endsWith('1'), 'en frys ska finnas kvar i december');
await page.getByText('Till startsidan').click();
await page.clock.setSystemTime(new Date('2026-12-06T08:00:00'));
await page.reload();
check((await page.getByTestId('streak').count()) === 0, 'fyra missade dagar ska bryta streaken, och noll dagar visas inte');

// ---- 4b. Öva så länge man vill: blandade frågor utan slut, genomgång, missar och miniprov ----
check((await page.locator('#tidigare').count()) === 0, 'tidigare pass ska vara borttagna');
await a11y('startsidan med fri träning');
await shot('25-start-fri-traning', true);
await page.getByTestId('start-mix').click();
{
  // Fler än en omgång: det ska alltid komma en ny fråga.
  const seen = new Set();
  for (let i = 0; i < 14; i++) {
    const correct = i !== 1 && i !== 4;
    const got = await answerCurrent(correct, i === 2 ? '26-blandat' : null);
    check(!seen.has(got.id), 'samma fråga kom två gånger i blandade frågor');
    seen.add(got.id);
    await advance(correct);
  }
  check((await page.getByTestId('so-far').innerText()) === '12 rätt av 14', 'blandade frågor ska visa hur det har gått');
  check((await page.locator('.dots').count()) === 0, 'ett pass utan slut ska inte visa hur många frågor som är kvar');
  // Laddas sidan om mitt i träningen ska passet finnas kvar.
  check((await page.title()) === 'Blandade frågor – Klyftig', 'fliken ska säga vad man gör: ' + (await page.title()));
  await page.reload();
  check((await page.getByTestId('progress-label').innerText()).startsWith('Fråga 15'), 'träningen ska fortsätta där man var efter omladdning: ' + (await page.getByTestId('progress-label').innerText()));
  check((await page.getByTestId('so-far').innerText()) === '12 rätt av 14', 'svaren ska finnas kvar efter omladdning');
  await page.getByTestId('quit').click();
}
await page.getByTestId('result').waitFor();
check((await page.getByTestId('score').innerText()) === '12 av 14 rätt', 'blandade frågor ska ge ett resultat när man avslutar');
await a11y('resultat, blandade frågor');
check((await page.getByTestId('review-row').count()) === 14, 'genomgången ska visa alla frågor');
await page.getByTestId('review-row').nth(1).locator('summary').click();
await page.locator('.review-answers').waitFor();
{
  const row = await page.getByTestId('review-row').nth(1).innerText();
  check(row.includes('Ditt svar') && row.includes('Rätt svar') && row.includes('Något fel?'), 'genomgången ska visa båda svaren: ' + row);
}
await a11y('genomgången');
await shot('26b-genomgang', true);
// Missarna: svarar man rätt försvinner de.
await page.getByTestId('result-misses').click();
{
  const n = Number((await page.getByTestId('progress-label').innerText()).match(/av (\d+)/)[1]);
  check(n >= 2, 'minst två missar ska finnas, finns ' + n);
  for (let i = 0; i < n; i++) {
    await answerCurrent(true);
    await advance(true);
  }
  await page.getByTestId('result').waitFor();
  check((await page.getByTestId('score').innerText()) === `${n} av ${n} rätt`, 'fel resultat för missarna');
  await shot('26c-missar-resultat');
  await page.getByText('Till startsidan').click();
  check((await page.getByTestId('start-misses').count()) === 0, 'rätta missar ska försvinna från startsidan');
}
await page.reload();
check((await page.getByTestId('daily-card').count()) === 1, 'ett avslutat pass ska inte komma tillbaka efter omladdning');
check((await page.getByTestId('streak').count()) === 0, 'fri träning ska inte räknas som dagens pass');
check((await page.getByTestId('daily-play').count()) === 1, 'dagens pass ska fortfarande gå att spela');

// Miniprovet: hoppa, ändra sig, ladda om mitt i och lämna in.
const exam = () => page.evaluate(() => JSON.parse(localStorage.getItem('provpass.player.v1')).miniprov);
const itemBy = Object.fromEntries([...ord, ...kva, ...mc].map((i) => [i.id, i]));
const KVA_TEXT = { A: 'I är större än II', B: 'II är större än I', C: 'I är lika med II', D: 'Informationen är otillräcklig' };
const NOG_TEXT = ['i (1) men ej i (2)', 'i (2) men ej i (1)', 'i (1) tillsammans med (2)', 'i (1) och (2) var för sig', 'ej genom de båda påståendena'];
const rightOf = (i) => i.delprov === 'KVA' ? KVA_TEXT[i.answer] : i.delprov === 'NOG' ? NOG_TEXT[i.answer] : i.options[i.answer];
const answerExam = async (n, correct) => {
  await page.getByTestId('q-' + n).click();
  const it = itemBy[(await exam()).ids[n - 1]];
  const texts = await page.locator('.option-text').allInnerTexts();
  const k = correct ? texts.indexOf(rightOf(it)) : texts.findIndex((t) => t !== rightOf(it));
  check(k >= 0, `miniprovet: rätt svar saknas för ${it.id}`);
  await page.getByTestId('opt-' + k).click();
};
await page.getByTestId('open-miniprov').click();
await a11y('miniprovets startsida');
await shot('27a-miniprov-start');
await page.getByTestId('miniprov-start').click();
await page.setViewportSize({ width: 360, height: 740 });
await answerExam(1, false);
await a11y('miniprovet');
await answerExam(1, true); // ändrar sig
await answerExam(16, true);
await shot('27b-miniprov');
await answerExam(6, false);
check((await page.getByTestId('feedback').count()) === 0, 'miniprovet får inte visa facit under provet');
await page.reload();
check((await page.getByTestId('next-step').innerText()).includes('påbörjat prov'), 'ett påbörjat miniprov ska finnas kvar efter omladdning');
await page.getByTestId('open-miniprov').click();
check((await page.locator('.exam-nav .done').count()) === 3, 'svaren i miniprovet ska finnas kvar');
await page.goBack();
await page.getByTestId('open-miniprov').click();
for (const n of [2, 3, 4, 5]) await answerExam(n, true);
await page.getByTestId('hand-in').click();
check((await page.getByTestId('hand-in-dialog').innerText()).includes('9 obesvarade frågor'), 'rutan ska säga hur många som är obesvarade');
await shot('27c-miniprov-lamna-in');
await page.getByTestId('confirm-hand-in').click();
await page.getByTestId('miniprov-result').waitFor();
check((await page.getByTestId('score').innerText()) === '6 av 16 rätt', 'fel resultat på miniprovet: ' + (await page.getByTestId('score').innerText()));
check((await page.getByTestId('review-row').count()) === 16, 'facit ska visa alla 16 frågor');
await a11y('miniprovets resultat');
await shot('27d-miniprov-resultat', true);
await page.setViewportSize({ width: 390, height: 844 });
await page.getByText('Till startsidan').click();
check((await page.getByTestId('open-miniprov').innerText()).includes('Bäst hittills: 6 av 16'), 'startsidan ska visa det bästa miniprovet');
check((await page.getByTestId('start-misses').innerText()).includes('En fråga'), 'bara den besvarade frågan är en miss');
// Tiden tar slut: provet lämnas in av sig självt.
await page.getByTestId('open-miniprov').click();
await page.getByTestId('miniprov-start').click();
await answerExam(1, true);
await page.clock.runFor(23 * 60000);
await page.getByTestId('miniprov-result').waitFor();
check((await page.getByTestId('guide').innerText()).startsWith('Tiden är slut'), 'när tiden är slut ska provet lämnas in');
await page.getByText('Till startsidan').click();
// Riktiga provfrågor: en av varje sort, med flera rader i frågan. Ursprunget står under förklaringen och i genomgången.
{
  const ids = ['hp-15b-4-07', 'hp-18b-4-19', 'hp-16a-5-04', 'hp-14b-5-24'];
  await page.evaluate((list) => window.sessionStorage.setItem('klyftig.pass.v1', JSON.stringify({ kind: 'MIX', ids: list, records: [], seed: 1, at: Date.now() })), ids);
  await page.reload();
  for (const [i, id] of ids.entries()) {
    const got = await answerCurrent(i !== 1);
    check(got.id === id, `provfrågan ${id} ska visas, inte ${got.id}`);
    if (i === 1) check((await page.locator('.premise').innerText()).split('\n').length === 4, 'raderna i en provfråga ska stå under varandra');
    check(/^Från högskoleprovet (våren|hösten) 20\d\d$/.test(await page.getByTestId('origin').innerText()), 'det ska stå vilket prov frågan kommer från');
    if (i === 1) { await page.waitForTimeout(250); await shot('27e-provfraga'); }
    await a11y(`provfråga ${id}`);
    await advance(i !== 1);
  }
  await page.getByTestId('quit').click();
  await page.getByTestId('result').waitFor();
  await page.getByTestId('review-row').nth(2).locator('summary').click();
  check((await page.locator('.review-body .origin').innerText()) === 'Från högskoleprovet våren 2016', 'genomgången ska visa provet');
  await page.getByTestId('review-row').nth(2).scrollIntoViewIfNeeded();
  await shot('27f-provfraga-genomgang');
  await page.getByText('Till startsidan').click();
}
console.log('Fri träning, missar och miniprov OK');

// ---- 4c0. Din utveckling: en punkt per spelad dag (29/11, 30/11 och 6/12) ----
await page.getByTestId('open-progress').click();
await page.getByTestId('progress').waitFor();
for (const d of ['ORD', 'LÄS', 'MEK', 'ELF', 'XYZ', 'KVA', 'NOG', 'DTK']) {
  const item = page.getByTestId('progress-' + d);
  check((await item.locator('svg[role=img]').count()) === 1, `Din utveckling: diagram saknas för ${d}`);
  check((await item.locator('circle').count()) === 3, `Din utveckling: ${d} ska ha 3 punkter, har ${await item.locator('circle').count()}`);
  check((await item.locator('.progress-summary').innerText()).length > 3, `Din utveckling: text saknas för ${d}`);
}
check((await page.getByTestId('progress-empty').count()) === 0, 'Din utveckling ska inte säga att inget är sparat');
await a11y('din utveckling');
await shot('27-utveckling', true);
await shot('27b-utveckling-overst');
await page.getByText('Till startsidan').click();
await page.getByTestId('daily-card').waitFor();

// ---- 4c. Dubbel textstorlek (WCAG 1.4.4): inget ska hamna utanför skärmen ----
const bigText = await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
await a11y('startsidan, dubbel text');
await shot('30-dubbel-text-start');
for (const d of ['KVA', 'DTK', 'LÄS']) {
  await page.getByTestId('practice-' + d).click();
  await answerCurrent(false);
  await page.getByTestId('feedback').waitFor();
  await page.waitForTimeout(400); // panelen glider in
  await a11y(`fråga ${d}, dubbel text`);
  await shot(`31-dubbel-text-${d}`);
  await page.getByTestId('quit').click();
}
await page.getByTestId('open-progress').click();
await a11y('din utveckling, dubbel text');
await shot('32-dubbel-text-utveckling');
await page.getByText('‹ Tillbaka').click();
await bigText.evaluate((el) => el.remove());

// ---- 5. Gammal sparning från första prototypen läses in ----
await page.evaluate(() => localStorage.setItem('provpass.player.v1', JSON.stringify({ version: 1, rating: { ORD: 1100, KVA: 990 }, answered: { ORD: 5, KVA: 3 }, lastSeen: {}, reviews: {}, xp: 57, playedDays: [], bestCombo: 5 })));
await page.reload();
await page.getByTestId('practice-NOG').click();
// Spelaren har aldrig svarat på den här sorten: lektionen visas. Avslutar man den räknas inget svar.
await page.getByTestId('lesson-NOG').waitFor();
await page.getByTestId('quit').click();
// Ordfrågor har spelaren svarat på förut: ingen lektion och ingen Klyfta över frågan.
await page.getByTestId('practice-ORD').click();
await page.getByTestId('word').waitFor();
check((await page.getByTestId('coach').count()) === 0, 'den som har spelat förut ska inte få hjälpen igen');
await page.getByTestId('quit').click();

// ---- 5b. Rättningar från granskningen 24 december: paus, bakåt, tangentbord, svep, flikar ----
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('provpass.player.v1')));
const freshStart = async (time) => {
  await page.evaluate(() => localStorage.setItem('provpass.player.v1', JSON.stringify({ version: 1, tipCounts: { pace: 1, nog: 3 }, trialDone: true, timed: true, playedDays: ['2026-12-01', '2026-12-02', '2026-12-03'] })));
  await page.clock.setSystemTime(new Date(time));
  await page.reload();
};
await freshStart('2026-12-08T10:00:00');
await page.getByTestId('daily-play').click();
await answerCurrent(true); // ordfråga: går annars vidare av sig själv efter 2,5 s
await page.getByTestId('feedback').waitFor();
await page.keyboard.press('Control+c');
await page.goBack(); // bakåtknappen ska fråga om paus, inte lämna spelet
await page.getByTestId('pause-dialog').waitFor();
await page.clock.runFor(4000);
check((await page.getByTestId('progress-label').innerText()).startsWith('1 av 8'), 'spelet får inte gå vidare bakom pausrutan');
await page.keyboard.press('Tab');
await page.keyboard.press('Enter');
await page.getByTestId('daily-paused').waitFor();
check((await saved()).dailyProgress.openItemId === null, 'nästa fråga får inte öppnas när man pausar med Enter');
await page.getByTestId('daily-play').click();
check(await page.locator('.dots .cell').nth(1).evaluate((el) => el.className.includes('current')), 'pausen efter ett svar får inte kosta en fråga');
await page.getByTestId('quit').click();
await page.keyboard.press('Escape');
check((await page.getByTestId('pause-dialog').count()) === 0, 'Escape ska stänga pausrutan');
// Jämför storlekar: lektionen kommer först. Pausar man mitt i den har frågan inte setts och räknas inte som fel.
await page.getByTestId('lesson-KVA').waitFor();
check((await saved()).dailyProgress.openItemId === null, 'frågan får inte räknas som öppnad under lektionen');
await page.getByTestId('quit').click();
check(!(await page.getByTestId('pause-dialog').innerText()).includes('räknas som fel'), 'under lektionen är frågan inte sedd än');
await page.getByTestId('confirm-pause').click();
await page.getByTestId('daily-play').click();
await page.getByTestId('lesson-KVA').waitFor();
check((await page.getByTestId('progress-label').count()) === 0, 'lektionen ska fortsätta efter pausen');
const clockBefore = await page.getByTestId('lesson-skip').count();
check(clockBefore === 1 && (await page.getByTestId('clock').count()) === 0, 'klockan ska inte gå under lektionen');
await page.getByTestId('lesson-skip').click();
check((await page.getByTestId('progress-label').innerText()).startsWith('2 av 8'), 'pausen under lektionen får inte kosta en fråga');
await page.keyboard.press('Alt+a');
check((await page.getByTestId('feedback').count()) === 0, 'kortkommandon får inte räknas som svar');
await page.keyboard.press('b');
await page.getByTestId('feedback').waitFor();
check((await page.getByTestId('report').getAttribute('href')).startsWith('mailto:hej@klyftig.app?subject=Fel%20i%20fr%C3%A5ga%20kva-'), 'det ska gå att rapportera en fråga');
await page.getByTestId('next').click();
// Varje ny fråga ska börja högst upp.
for (let i = 2; i < 8; i++) {
  check((await page.evaluate(() => window.scrollY)) === 0, `fråga ${i + 1} ska börja högst upp`);
  await clearOverlays();
  if (i === 2) {
    // "Hur gör man?" mitt i en fråga: tillbaka till samma fråga, utan att något räknas.
    const same = await page.getByTestId('mc-prompt').innerText();
    if (await page.getByTestId('how').count()) {
      await page.getByTestId('how').click();
      await page.locator('.lesson').waitFor();
      await page.getByTestId('lesson-skip').click();
      check((await page.getByTestId('mc-prompt').innerText()) === same, 'man ska komma tillbaka till samma fråga');
    }
  }
  await answerCurrent(true);
  await advance(true);
}
await page.getByTestId('result').waitFor();
await page.goBack();
await page.getByTestId('daily-card').waitFor();
// Träning: svaren sparas även om man avslutar mitt i passet.
await page.getByTestId('practice-MEK').click();
const mekBefore = (await saved()).answered.MEK;
await answerCurrent(false);
await advance(false);
await page.getByTestId('quit').click();
check((await saved()).answered.MEK === mekBefore + 1, 'svar i ett avbrutet pass ska sparas');
// Tiden tar slut: man får svara ändå, och ett rätt svar blir "rätt men långsamt".
await page.getByTestId('practice-ORD').click();
await page.getByTestId('word').waitFor();
await page.clock.runFor(25000);
check((await page.getByTestId('feedback').count()) === 0, 'frågan får inte räknas som fel när tiden är slut');
check((await page.getByTestId('clock-seconds').innerText()).startsWith('+0:0'), 'klockan ska visa tid över provtakten');
await a11y('över tiden');
await shot('28-over-tiden');
{
  const it = ordBy[await page.getByTestId('word').innerText()];
  const opts = await page.locator('.option').allInnerTexts();
  await page.getByTestId('opt-' + opts.findIndex((t) => optionText(t) === it.options[it.answer])).click();
}
check((await page.getByTestId('feedback').innerText()).includes('Rätt, men långsamt.'), 'ett sent rätt svar ska vara rätt men långsamt');
check((await page.locator('.dots .cell-Y').count()) === 1, 'rutan ska visa rätt men långsamt');
await shot('29-ratt-men-langsamt');
await page.getByTestId('next').click();
for (let n = 1; n < 10; n++) {
  await answerCurrent(true);
  await advance(true);
}
check((await page.locator('.star.on').count()) === 2, 'allt rätt men ett långsamt svar ska ge två stjärnor');
await page.getByText('Till startsidan').click();
// En annan flik har sparat: den här fliken får inte skriva över det.
await page.evaluate(() => {
  const p = JSON.parse(localStorage.getItem('provpass.player.v1'));
  p.xp = 777;
  localStorage.setItem('provpass.player.v1', JSON.stringify(p));
  document.dispatchEvent(new Event('visibilitychange'));
});
await page.getByTestId('practice-ORD').click();
await answerCurrent(true);
await page.getByTestId('quit').click();
check((await saved()).xp === 777, 'framsteg från en annan flik ska finnas kvar');
console.log('Paus, bakåt, tangentbord och flikar OK');

// ---- 5c. Dagens pass från 29 december: fyra frågor, utan klocka, och apelsinen blir hel på fyra pass ----
clockOn = false;
await page.evaluate(() => localStorage.setItem('provpass.player.v1', JSON.stringify({ version: 1, tipCounts: { nog: 3 }, trialDone: true })));
for (let day = 0; day < 4; day++) {
  await page.clock.setSystemTime(new Date(`${day < 3 ? `2026-12-${29 + day}` : '2027-01-01'}T09:00:00`));
  await page.reload();
  if (day === 0) check((await page.getByTestId('daily-card').innerText()).includes('4 frågor'), 'passet ska ha fyra frågor');
  await page.getByTestId('daily-play').click();
  for (let i = 0; i < 4; i++) {
    const got = await answerCurrent(true);
    if (i === 0) check(got.d === 'ORD', 'passet ska börja med dagens ord');
    await advance(true);
  }
  await page.getByTestId('result').waitFor();
  check((await page.getByTestId('score').innerText()) === '4 av 4 rätt', 'fel resultat i passet');
  await a11y(`dagens pass, dag ${day + 1}`);
  if (day === 0) await shot('33-pass-resultat', true);
  if (day === 3) await shot('34-hel-apelsin', true);
  if (day < 3) await page.getByText('Till startsidan').click();
}
check((await page.getByTestId('orange').innerText()).includes('första hela apelsin'), 'fyra pass ska ge en hel apelsin');
check((await page.getByTestId('result-streak').innerText()) === '4', 'fyra dagar i rad');
await page.getByText('Till startsidan').click();
await shot('35-klart-for-idag', true);
// Dagens pass är gjort: spelet skickar inte iväg någon, utan erbjuder mer.
check((await page.getByTestId('next-step').count()) === 1 && (await page.getByTestId('step-text').innerText()).length > 15, 'efter dagens pass ska startsidan föreslå ett nästa steg och säga varför');
await page.getByTestId('start-mix').click();
await answerCurrent(true);
await page.getByTestId('quit').click();
await page.getByTestId('result').waitFor();
await page.getByText('Till startsidan').click();
console.log('Dagens pass och apelsinen OK');

// ---- 6. Hemskärmen och utan nät: den publicerade sidan (dist/site) går att installera och spela offline ----
const siteDir = join(root, 'dist', 'site');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path.endsWith('/')) path += 'index.html';
  // GitHub Pages visar hogskoleprovet.html även utan .html i adressen.
  if (!path.includes('.')) path += '.html';
  try {
    const data = readFileSync(join(siteDir, path.replace(/^\/+/, '').replace(/\.\./g, '')));
    res.writeHead(200, { 'content-type': TYPES[path.slice(path.lastIndexOf('.'))] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const siteUrl = `http://127.0.0.1:${server.address().port}/`;
// ---- 5c. Ny besökare med påbörjat miniprov, och liggande telefon ----
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  await p.goto(siteUrl + 'spela.html');
  await p.locator('.site-nav').getByText('Miniprov').click();
  await p.getByTestId('miniprov-start').click();
  await p.getByTestId('opt-0').click();
  await p.reload();
  await p.getByTestId('trial-card').waitFor();
  check((await p.getByTestId('next-step').innerText()).includes('minuter kvar'), 'ett påbörjat miniprov ska synas även för en ny besökare');
  await p.screenshot({ path: join(shots, '75-miniprov-paborjat.png') });
  await p.getByTestId('open-miniprov').click();
  await p.getByTestId('miniprov').waitFor();
  await p.setViewportSize({ width: 844, height: 390 });
  await p.goto(siteUrl + 'integritet.html');
  await p.goto(siteUrl + 'spela.html#trana-ORD');
  await p.getByTestId('lesson-skip').or(p.getByTestId('opt-0')).first().waitFor();
  if (await p.getByTestId('lesson-skip').count()) await p.getByTestId('lesson-skip').click();
  await p.getByTestId('opt-0').click();
  await p.waitForTimeout(700);
  const box = await p.evaluate(() => {
    const r = document.querySelector('.option.right, .option.yours-right').getBoundingClientRect();
    const sheet = document.querySelector('.sheet').getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, right: r.right, sheet: sheet.left };
  });
  check(box.top >= 0 && box.bottom <= 390 && box.right <= box.sheet, `liggande telefon: rätt svar ska synas bredvid förklaringen ${JSON.stringify(box)}`);
  await p.screenshot({ path: join(shots, '76-liggande.png') });
  await ctx.close();
  console.log('Påbörjat miniprov och liggande telefon OK');
}

const pwaContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const pwa = await pwaContext.newPage();
const pwaErrors = [];
pwa.on('pageerror', (e) => pwaErrors.push(String(e)));
pwa.on('console', (m) => { if (m.type() === 'error') pwaErrors.push(m.text()); });
await pwa.goto(siteUrl);
// Hemsidan: en ny besökare svarar på en fråga direkt, och svaret följer med in i spelet.
const siteFits = async (where) => check(await pwa.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `hemsidan är bredare än skärmen (${where})`);
await siteFits('mobil');
await pwa.screenshot({ path: join(shots, '50-hemsida-mobil.png'), fullPage: true });
check((await pwa.locator('h1').innerText()) === 'Hur klyftig är du?', 'förstasidan ska vara för alla');
check(!(await pwa.locator('.hero').innerText()).includes('högskoleprov'), 'provet ska inte nämnas överst på förstasidan');
const firstOption = await pwa.locator('.opts button').first().boundingBox();
check(firstOption.y + firstOption.height < 844, 'första svaret ska synas utan att man scrollar');
const trialWord = ordBy[await pwa.locator('.try .word').innerText()];
check(trialWord, 'okänt ord på hemsidan');
{
  const texts = await pwa.locator('.opts button').allInnerTexts();
  await pwa.locator('.opts button').nth(texts.findIndex((t) => t !== trialWord.options[trialWord.answer])).click();
}
check((await pwa.locator('.opts .right').innerText()).startsWith(trialWord.options[trialWord.answer]), 'hemsidan ska visa rätt svar');
await pwa.waitForTimeout(500);
await pwa.screenshot({ path: join(shots, '53-hemsida-svar.png') });
await pwa.reload();
check((await pwa.locator('.opts .wrong').count()) === 1, 'svaret ska finnas kvar efter omladdning');
await pwa.getByTestId('trial-next').click();
await pwa.getByTestId('progress-label').waitFor();
check((await pwa.getByTestId('progress-label').innerText()).startsWith('2 av 3'), 'spelet ska fortsätta på fråga två');
await pwa.getByText('Hoppa över').click();
await pwa.getByTestId('daily-play').waitFor();
await pwa.goto(siteUrl);
check(await pwa.getByTestId('welcome-back').isVisible(), 'den som har varit här ska mötas av dagens pass');
check(!(await pwa.locator('.try').isVisible()), 'frågan ska inte visas igen');
check((await pwa.getByTestId('welcome-back').innerText()).includes('Redo för dagens pass?'), 'hemsidan ska bjuda in till dagens pass');
// Är passet redan gjort ska hemsidan säga det.
await pwa.evaluate(() => {
  const t = new Date();
  if (t.getHours() < 6) t.setDate(t.getDate() - 1);
  const key = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, '0'), String(t.getDate()).padStart(2, '0')].join('-');
  const p = JSON.parse(localStorage.getItem('provpass.player.v1'));
  p.daily = { [key]: { number: 30, correct: 3, total: 4, grid: 'GGXG' } };
  localStorage.setItem('provpass.player.v1', JSON.stringify(p));
});
await pwa.reload();
check((await pwa.getByTestId('welcome-back').innerText()).includes('Dagens pass är klart!'), 'hemsidan ska veta att passet är gjort');
await pwa.screenshot({ path: join(shots, '53b-hemsida-klart.png') });
check((await fetch(siteUrl + 'dela.png')).ok, 'delningsbilden ska finnas');
// Integritetssidan finns, ryms på skärmen och nås från hemsidan.
await pwa.getByRole('link', { name: 'Integritet och kakor' }).click();
await pwa.waitForURL(/integritet\.html$/);
check((await pwa.locator('h1').innerText()) === 'Integritet och kakor', 'integritetssidan ska öppnas');
check((await pwa.locator('a[href="mailto:hej@klyftig.app"]').count()) === 1, 'integritetssidan ska ha en kontaktadress');
await siteFits('integritet');
await pwa.screenshot({ path: join(shots, '54-integritet.png'), fullPage: true });
await pwa.evaluate(() => localStorage.clear());
// Provets ingång: dit reklamen leder. Första valet görs på sidan, resten i spelet.
await pwa.goto(siteUrl + 'hogskoleprovet');
check((await pwa.locator('h1').innerText()) === 'Plugga till högskoleprovet', 'provets sida ska säga vad den är');
check(/\d+ dagar? kvar|Nästa prov/.test(await pwa.getByTestId('exam-date').innerText()), 'provets datum saknas');
await siteFits('provets sida, mobil');
const realCount = [...ord, ...kva, ...mc].filter((i) => i.exam).length;
const shownReal = [...(await pwa.content()).matchAll(/[Öö]ver ([\d\u00a0]+|(?:\d|&nbsp;)+) (?:från riktiga|frågor om ord)/g)].map((m) => Number(m[1].replace(/&nbsp;|\u00a0/g, '')));
check(shownReal.length === 2 && shownReal.every((n) => n === Math.floor(realCount / 100) * 100), `antalet riktiga provfrågor stämmer inte på sidan: ${shownReal} mot ${realCount}`);
const lastPick = await pwa.locator('.pick a').nth(2).boundingBox();
check(lastPick.y + lastPick.height < 844, 'alla tre målen ska synas utan att man scrollar, slutar på ' + (lastPick.y + lastPick.height));
await pwa.screenshot({ path: join(shots, '59-provet-mobil.png'), fullPage: true });
await pwa.locator('.pick a').first().click();
await pwa.getByTestId('plan-next').click();
await pwa.getByTestId('plan-5').click();
await pwa.getByTestId('plan-go').click();
await pwa.getByTestId('tour').waitFor();
await pwa.goto(siteUrl + 'hogskoleprovet');
check(await pwa.getByTestId('exam-back').isVisible(), 'den som har en plan ska mötas av den');
await pwa.setViewportSize({ width: 1280, height: 800 });
await siteFits('provets sida, dator');
await pwa.screenshot({ path: join(shots, '59b-provet-dator.png'), fullPage: true });
await pwa.setViewportSize({ width: 320, height: 640 });
await siteFits('provets sida, 320 px');
await pwa.setViewportSize({ width: 390, height: 844 });
await pwa.evaluate(() => localStorage.clear());
await pwa.goto(siteUrl);
check((await (await fetch(siteUrl + 'robots.txt')).text()).includes('sitemap.xml'), 'robots.txt ska peka på sitemap.xml');
await pwa.setViewportSize({ width: 1280, height: 800 });
await siteFits('dator');
await pwa.screenshot({ path: join(shots, '51-hemsida-dator.png') });
await pwa.emulateMedia({ colorScheme: 'dark' });
await pwa.screenshot({ path: join(shots, '52-hemsida-mork.png') });
await pwa.emulateMedia({ colorScheme: 'light' });
// Webbplatsen på dator: menyn finns, hela bredden används, text och fråga ligger bredvid varandra
// och förklaringen visas i sidan i stället för som en panel nedifrån.
await pwa.goto(siteUrl);
check((await pwa.locator('.parts a').count()) === 8, 'hemsidan ska länka till alla åtta delar');
await pwa.locator('.site-nav').getByText('Miniprov').click();
await pwa.getByTestId('miniprov-intro').waitFor();
await siteFits('miniprovet på dator');
await pwa.goBack();
await pwa.getByTestId('daily-card').waitFor();
await siteFits('spelsidan på dator');
check((await pwa.locator('.home-top').boundingBox()).width > 900, 'startsidan ska använda bredden på dator');
check((await pwa.locator('meta[name=description]').getAttribute('content')).length > 60, 'spelsidan ska ha en beskrivning för sökmotorer');
{
  // Sidan får inte hoppa medan den laddas (CLS under 0,1).
  const p = await pwa.context().newPage();
  await p.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
  });
  await p.goto(siteUrl + 'spela.html');
  await p.getByTestId('daily-card').waitFor();
  await p.waitForTimeout(500);
  const cls = await p.evaluate(() => window.__cls);
  check(cls < 0.1, 'spelsidan hoppar när den laddas: ' + cls);
  await p.close();
}
await pwa.screenshot({ path: join(shots, '55-start-dator.png'), fullPage: true });
await pwa.goto(siteUrl);
await pwa.locator('.parts a', { hasText: 'korta och långa' }).click();
await pwa.getByTestId('lesson-LÄS').waitFor();
await pwa.waitForTimeout(600);
await pwa.screenshot({ path: join(shots, '58-lektion-dator.png') });
await pwa.getByTestId('lesson-skip').click();
await pwa.getByTestId('passage').waitFor();
check(!(await pwa.locator('.site-head').isVisible()), 'menyn ska vara dold under ett pass');
const [textBox, askBox] = [await pwa.getByTestId('passage').boundingBox(), await pwa.getByTestId('mc-prompt').boundingBox()];
check(askBox.x >= textBox.x + textBox.width && askBox.y < textBox.y + 80, 'frågan ska ligga bredvid texten på dator');
await pwa.screenshot({ path: join(shots, '56-lasa-dator.png') });
await pwa.getByTestId('opt-0').click();
await pwa.getByTestId('feedback').waitFor();
check((await pwa.getByTestId('feedback').evaluate((el) => getComputedStyle(el).position)) === 'static', 'förklaringen ska ligga i sidan på dator');
await pwa.waitForTimeout(600);
const nextBox = await pwa.getByTestId('next').boundingBox();
check(nextBox.y >= 0 && nextBox.y + nextBox.height <= 800, 'Nästa ska synas på dator utan att man scrollar');
await pwa.screenshot({ path: join(shots, '57-svar-dator.png') });
await pwa.evaluate(() => localStorage.removeItem('provpass.player.v1'));
await pwa.goto(siteUrl);
await pwa.setViewportSize({ width: 320, height: 640 });
await siteFits('320 px');
await pwa.setViewportSize({ width: 390, height: 844 });
await pwa.locator('.site-nav').getByText('Dagens pass').click();
await pwa.waitForURL(/spela\.html#dagens$/);
await pwa.getByTestId('daily-play').waitFor();
const install = await pwa.evaluate(async () => {
  const link = document.querySelector('link[rel=manifest]');
  const m = await (await fetch(link.href)).json();
  const sizes = [];
  for (const icon of m.icons) {
    const img = new Image();
    img.src = new URL(icon.src, link.href).href;
    await img.decode();
    sizes.push({ want: icon.sizes, got: `${img.naturalWidth}x${img.naturalHeight}`, purpose: icon.purpose });
  }
  const touch = document.querySelector('link[rel=apple-touch-icon]');
  const ti = new Image();
  ti.src = touch.href;
  await ti.decode();
  return { m, sizes, touch: ti.naturalWidth };
});
check(install.m.name === 'Klyftig' && install.m.short_name === 'Klyftig', 'manifestet ska ha namn');
check(install.m.display === 'standalone' && install.m.start_url === './spela.html' && install.m.lang === 'sv', 'manifestet ska öppna appen i helskärm på svenska');
check(install.sizes.every((s) => s.want === s.got), 'ikonerna ska ha rätt storlek: ' + JSON.stringify(install.sizes));
check(install.sizes.some((s) => s.want === '192x192') && install.sizes.some((s) => s.want === '512x512' && s.purpose === 'maskable'), 'ikoner 192 och 512 (även maskable) krävs för installation');
check(install.touch === 180, 'ikonen för iPhone ska vara 180 px');
await pwa.waitForFunction(() => navigator.serviceWorker?.controller != null, null, { timeout: 15000 });
const cached = await pwa.evaluate(async () => (await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).length))).reduce((a, b) => a + b, 0));
check(cached >= 7, 'alla filer ska sparas för spel utan nät, sparade ' + cached);
// Stäng av nätet och servern helt, och ladda om.
await pwaContext.setOffline(true);
await new Promise((r) => { server.close(r); server.closeAllConnections(); });
await pwa.reload();
await pwa.getByTestId('daily-play').waitFor();
await pwa.screenshot({ path: join(shots, '40-utan-nat-start.png') });
await pwa.getByTestId('practice-ORD').click();
await pwa.getByTestId('word').waitFor();
await pwa.screenshot({ path: join(shots, '41-utan-nat-spel.png') });
await pwa.getByTestId('opt-0').click();
await pwa.goto(siteUrl + 'spela.html?fran=hemskarm');
await pwa.getByTestId('daily-play').waitFor();
await pwa.goto(siteUrl);
check((await pwa.locator('h1').innerText()) === 'Hur klyftig är du?', 'hemsidan ska fungera utan nät');
await pwa.goto(siteUrl + 'hogskoleprovet');
check((await pwa.locator('h1').innerText()) === 'Plugga till högskoleprovet', 'provets sida ska fungera utan nät och utan .html');
check(pwaErrors.length === 0, 'konsolfel på den installerbara sidan: ' + pwaErrors.join(' | '));
await pwaContext.close();
console.log('Hemskärm och utan nät OK');

// ---- 6b. Flytten till klyftig.app: spelaren skickas vidare och framstegen följer med ----
{
  const move = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  let ready = false;
  const serve = (base) => (route) => {
    const path = new URL(route.request().url()).pathname.slice(base.length) || 'index.html';
    if (path.startsWith('api/')) return route.fulfill({ status: 204 });
    if (path === 'flytt.json') return ready ? route.fulfill({ json: { klyftig: true }, headers: { 'access-control-allow-origin': 'https://bashirmohamed-sv.github.io' } }) : route.abort();
    return route.fulfill({ body: readFileSync(join(siteDir, path)), contentType: TYPES[path.slice(path.lastIndexOf('.'))] });
  };
  await move.route('https://bashirmohamed-sv.github.io/**', serve('/Provpass/'));
  await move.route('https://klyftig.app/**', serve('/'));
  const p = await move.newPage();
  await p.goto('https://bashirmohamed-sv.github.io/Provpass/spela.html');
  await p.getByTestId('daily-play').waitFor();
  await p.waitForTimeout(300);
  check(p.url().includes('github.io'), 'så länge klyftig.app inte svarar ska den gamla adressen fungera som vanligt');
  await p.evaluate(() => localStorage.setItem('provpass.player.v1', JSON.stringify({ version: 1, xp: 321, trialDone: true, playedDays: ['2026-12-01', '2026-12-02', '2026-12-03'], daily: {}, goal: 'next', tipCounts: {}, test: 'åäö' })));
  ready = true;
  await p.goto('about:blank');
  await p.goto('https://bashirmohamed-sv.github.io/Provpass/spela.html#trana');
  await p.waitForURL('https://klyftig.app/spela.html#trana');
  await p.getByTestId('open-progress').click();
  await p.getByTestId('extras').waitFor();
  check((await p.getByTestId('extras').innerText()).includes('321 XP'), 'framstegen ska följa med till klyftig.app');
  // En länk från någon annan får inte skriva in framsteg.
  await p.evaluate(() => localStorage.clear());
  await p.goto('about:blank');
  await p.goto('https://klyftig.app/spela.html#flytt=' + Buffer.from('{"version":1,"xp":999,"trialDone":true}').toString('base64'));
  await p.getByTestId('trial-card').waitFor();
  check(!p.url().includes('flytt'), 'framstegen ska inte ligga kvar i adressen');
  await move.close();
}
console.log('Flytten till klyftig.app OK');

// ---- 7. Skärmbilder för appbutikerna (se docs/BUTIK.md) ----
// iPhone 6,7–6,9 tum: 1290 × 2796 px. Google Play: 1080 × 1920 px (långsidan högst dubbelt så lång).
const storeDir = join(shots, 'butik');
mkdirSync(storeDir, { recursive: true });
const STORE_SIZES = [
  { name: 'iphone', width: 430, height: 932, scale: 3, px: [1290, 2796] },
  { name: 'android', width: 360, height: 640, scale: 3, px: [1080, 1920] },
];
const mainPage = page;
for (const size of STORE_SIZES) {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: size.scale });
  page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.clock.install({ time: new Date('2027-01-13T10:00:00') });
  await page.goto('file://' + join(root, 'dist', 'provpass.html'));
  // Förklaringarna är redan visade, så att bilderna visar själva spelet.
  await page.evaluate(() => localStorage.setItem('provpass.player.v1', JSON.stringify({ version: 1, answered: { ORD: 9, LÄS: 9, MEK: 9, ELF: 9, XYZ: 9, KVA: 9, NOG: 9, DTK: 9 }, trialDone: true, playedDays: ['2027-01-10', '2027-01-11'], goal: 'next', plan: { goal: 'hoj', when: 'next', minutes: 15 }, miniprovs: [{ at: Date.parse('2027-01-12T18:00:00'), correct: 11, total: 16, answered: 16, parts: {} }], orange: { parts: ['ORD', 'MEK', 'KVA', 'XYZ', 'LÄS'], whole: 0 } })));
  await page.reload();
  await page.getByTestId('daily-card').waitFor();
  const storeShot = (n, label) => page.screenshot({ path: join(storeDir, `${size.name}-${n}-${label}.png`) });
  await storeShot(1, 'start');
  await page.getByTestId('daily-play').click();
  for (let i = 0; i < 4; i++) {
    await clearOverlays();
    await page.clock.runFor(7000); // en rimlig svarstid, så att klockan och resultatet ser verkliga ut
    if (i === 0) await storeShot(2, 'ordfraga');
    if (i === 2) await storeShot(3, 'jamfor-storlekar');
    if (i === 3) await storeShot(5, 'diagram');
    await answerCurrent(true);
    await page.getByTestId('feedback').waitFor();
    if (i === 0) {
      await page.waitForTimeout(300); // panelen glider in
      await storeShot(4, 'ratt-svar');
    }
    await page.getByTestId('next').click();
  }
  await page.getByTestId('result').waitFor();
  await page.waitForTimeout(300);
  await storeShot(6, 'resultat');
  await ctx.close();
  const files = readdirSync(storeDir).filter((f) => f.startsWith(size.name + '-'));
  check(files.length === 6, `${size.name}: 6 skärmbilder för butiken ska finnas, finns ${files.length}`);
  for (const f of files) {
    const head = readFileSync(join(storeDir, f)).subarray(16, 24);
    const got = [head.readUInt32BE(0), head.readUInt32BE(4)];
    check(got[0] === size.px[0] && got[1] === size.px[1], `${f} ska vara ${size.px.join(' × ')} px, är ${got.join(' × ')}`);
  }
}
page = mainPage;
console.log('Skärmbilder för appbutikerna OK');

// 8. "Som på provet": en lång text, en uppgift med flera diagram och en lucktext, med alla frågor.
// Mobil i ljust läge och dator i mörkt. Varje uppgift spelas i en ny webbläsare där alla andra redan är sedda.
{
  const exam = mc.filter((i) => i.tags.includes('prov'));
  const groupId = (i) => i.chartId ?? i.passageId;
  const passagesById = Object.fromEntries(J('passages.json').map((p) => [p.id, p]));
  for (const [id, view, scheme] of [['las-tiden', [390, 844], 'light'], ['dtk-pendling', [390, 844], 'light'], ['dtk-stipendier', [390, 844], 'light'], ['elf-whistle', [390, 844], 'light'], ['elf-whistle', [1280, 900], 'dark'], ['dtk-varmeverk', [1280, 900], 'dark']]) {
    const ctx = await browser.newContext({ viewport: { width: view[0], height: view[1] }, deviceScaleFactor: 2, colorScheme: scheme });
    page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(String(e)));
    const seen = Object.fromEntries(exam.filter((i) => groupId(i) !== id).map((i) => [i.id, Date.now() - 1000]));
    await page.addInitScript((lastSeen) => {
      if (localStorage.getItem('provpass.player.v1')) return;
      localStorage.setItem('provpass.player.v1', JSON.stringify({ version: 1, answered: { ORD: 9, LÄS: 9, MEK: 9, ELF: 9, XYZ: 9, KVA: 9, NOG: 9, DTK: 9 }, trialDone: true, goal: 'next', lastSeen, playedDays: ['2026-12-01', '2026-12-02'] }));
    }, seen);
    await page.goto(`file://${join(root, 'dist', 'provpass.html')}`);
    await page.getByTestId('start-exam').click();
    const items = exam.filter((i) => groupId(i) === id);
    const text = passagesById[id];
    for (const [n, item] of items.entries()) {
      await page.getByTestId('mc-prompt').waitFor();
      check((await page.getByTestId('mc-prompt').innerText()).includes(item.prompt.slice(0, 30)), `${id}: fel fråga ${n + 1}`);
      if (n === 0) {
        await a11y(`som på provet, ${id}, ${view[0]} px`);
        await page.screenshot({ path: join(shots, `80-som-pa-provet-${id}-${view[0]}.png`), fullPage: true });
        if (text?.long) check((await page.locator('.passage-note').innerText()).includes('Lång text'), 'den långa texten ska säga att den är lång');
        if (id === 'dtk-pendling') check((await page.getByTestId('chart-part').count()) === 2, 'uppgiften ska ha två diagram');
        if (id === 'dtk-stipendier') check(await page.getByTestId('wide-table').isVisible(), 'en bred tabell ska säga att den går att dra i sidled');
      }
      if (text?.gaps) {
        check((await page.getByTestId(`gap-${n + 1}`).locator('i').count()) === 1, `${id}: svaret på lucka ${n + 1} syns innan man har svarat`);
        if (n > 0) check((await page.getByTestId(`gap-${n}`).innerText()).includes(text.gaps[n - 1]), `${id}: lucka ${n} är inte ifylld`);
      }
      await page.getByTestId(`opt-${item.answer}`).click();
      await page.getByTestId('feedback').waitFor();
      check((await page.getByTestId('feedback').innerText()).includes('Rätt'), `${id}: rätt svar godkändes inte i fråga ${n + 1}`);
      if (n === 2) await page.screenshot({ path: join(shots, `81-som-pa-provet-svar-${id}-${view[0]}.png`) });
      await page.getByTestId('next').click();
    }
    await page.getByTestId('result').waitFor();
    await ctx.close();
  }
  page = mainPage;
  console.log('Som på provet OK');
}

check(lessonsSeen.length > 0, 'lektionerna ska visas av sig själva i dagens pass');
check(errors.length === 0, 'konsolfel: ' + errors.join(' | '));
console.log('SPELTEST OK');
await browser.close();
