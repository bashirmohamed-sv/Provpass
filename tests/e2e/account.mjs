// Speltest av konton, kakor och mätning: riktig server (server/worker.mjs) med databas i minnet, låtsas-Google och en inkorg i minnet.
// Bygger en egen kopia av sidan med inloggningen påslagen (dist/konton/). Kör: node tests/e2e/account.mjs
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';
import worker from '../../server/worker.mjs';
import { CLIENT_ID, fakeDb, fakeGoogle } from '../../server/fake.mjs';

const root = join(import.meta.dirname, '..', '..');
const shots = join(root, 'tests', 'e2e', 'screenshots');
execFileSync('node', ['web/build.mjs'], { cwd: root, env: { ...process.env, KLYFTIG_KONTON: '1', KLYFTIG_UT: 'dist/konton' }, stdio: 'ignore' });
const check = (c, m) => { if (!c) throw new Error(m); };

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.xml': 'text/xml' };
const google = await fakeGoogle();
const inbox = [];
const measured = [];
let down = false;
const env = {
  DB: fakeDb(),
  PEPPER: 'test',
  POSTHOG_KEY: 'phc_test',
  GOOGLE_CLIENT_ID: CLIENT_ID,
  EMAIL: { send: async (m) => { inbox.push(m); } },
  ASSETS: { fetch: async (r) => {
    const path = new URL(r.url).pathname;
    try {
      return new Response(await readFile(join(root, 'dist', 'konton', 'site', path)), { headers: { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' } });
    } catch {
      return new Response('', { status: 404 });
    }
  } },
};
const upstream = async (url, init) => {
  if (String(url).includes('certs')) return Response.json({ keys: google.keys });
  if (String(url).includes('posthog')) { measured.push(JSON.parse(init.body).batch[0]); return Response.json({}); }
  throw new Error(`oväntat anrop: ${url}`);
};
const server = createServer(async (req, res) => {
  if (down && req.url.startsWith('/api/')) return req.socket.destroy();
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const r = await worker.fetch(new Request(env.ORIGIN + req.url, { method: req.method, headers: Object.entries(req.headers).filter(([k]) => !k.startsWith(':')), body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), env, { waitUntil: () => {} }, upstream);
  const headers = Object.fromEntries(r.headers);
  delete headers['set-cookie'];
  res.writeHead(r.status, { ...headers, ...(r.headers.getSetCookie().length ? { 'set-cookie': r.headers.getSetCookie() } : {}) });
  res.end(Buffer.from(await r.arrayBuffer()));
});
await new Promise((r) => server.listen(0, r));
env.ORIGIN = `http://localhost:${server.address().port}`;

// Sidan ska inte se att den testas med en robotwebbläsare, annars räknas den inte.
const UA = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const browser = await chromium.launch();
const errors = [];
let googleUser = { sub: '7', email: 'kim@gmail.com' };
async function device(width = 390, height = 844, userAgent = UA) {
  const context = await browser.newContext({ viewport: { width, height }, userAgent, deviceScaleFactor: 2, serviceWorkers: 'block', acceptDownloads: true });
  await context.route('https://accounts.google.com/**', async (route) => route.fulfill({
    contentType: 'text/javascript',
    // En kopia av det Googles skript gör: ritar en knapp som ger sidan ett intyg.
    body: `window.google={accounts:{id:{initialize(o){this.o=o},prompt(){window.__prompted=true},cancel(){},renderButton(el,o){const b=document.createElement('button');b.textContent='Fortsätt med Google';b.style.cssText='height:44px;width:'+o.width+'px;border-radius:22px;border:1px solid #747775;background:#fff;color:#1f1f1f;font:500 15px Roboto,Arial';b.onclick=()=>this.o.callback({credential:${JSON.stringify(await google.credential(googleUser))}});el.replaceChildren(b)}}}}`,
  }));
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  return page;
}
const player = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('provpass.player.v1')));
const saved = () => { const r = env.DB.raw.prepare('SELECT data FROM saves').get(); return r && JSON.parse(r.data); };
const until = async (f, what) => { for (let i = 0; i < 100; i++) { if (await f()) return; await new Promise((r) => setTimeout(r, 100)); } throw new Error(`kom aldrig: ${what}`); };
/** Spelar en hel omgång i en del och svarar alltid med första alternativet. */
async function train(page, part) {
  await page.goto(`${env.ORIGIN}/spela.html#trana-${part}`);
  await page.locator('.option, .lesson').first().waitFor();
  if (await page.getByTestId('lesson-skip').count()) await page.getByTestId('lesson-skip').click();
  for (let i = 0; i < 12 && !(await page.getByTestId('result').count()); i++) {
    await page.locator('.option').first().click();
    await page.getByTestId('next').click();
    await page.waitForTimeout(60);
  }
  await page.getByTestId('result').waitFor();
}
const lastCode = () => inbox.at(-1).subject.slice(0, 7);

// ---------- 1. Gäst: spelar utan att bli störd, får frågan efter passet och sparar med Google ----------
const phone = await device();
await phone.goto(`${env.ORIGIN}/?utm_source=tiktok`);
check(!(await phone.locator('.kakor').count()), 'en ny besökare ska inte mötas av en fråga om kakor');
await until(() => measured.length === 1, 'första besöket räknas');
check(measured[0].event === '$pageview' && measured[0].properties.utm_source === 'tiktok' && !measured[0].properties.kakor, 'besöket ska räknas utan kaka');
check(!(await phone.context().cookies()).length, 'inga kakor före ett ja');
await phone.screenshot({ path: join(shots, '90-konto-hemsida.png') });

await train(phone, 'KVA');
await phone.getByTestId('save-ask').waitFor();
await phone.getByTestId('login-google').getByRole('button').waitFor();
check(await phone.evaluate(() => window.__prompted), 'Googles ruta med ett tryck ska visas');
await phone.getByTestId('save-ask').scrollIntoViewIfNeeded();
await phone.screenshot({ path: join(shots, '91-spara-fraga.png'), fullPage: true });
const before = await player(phone);
await phone.getByTestId('login-google').getByRole('button').click();
await phone.getByTestId('save-done').waitFor();
await until(() => saved()?.xp === before.xp, 'framstegen i kontot');
check((await phone.locator('.site-konto span').textContent()) === 'Mitt konto', 'menyn ska visa Mitt konto');
await phone.screenshot({ path: join(shots, '92-sparat.png') });

// ---------- 2. Frågan om kakor på startsidan ----------
await phone.getByRole('button', { name: /startsidan/i }).first().click();
await phone.locator('.kakor').waitFor();
await phone.waitForTimeout(200);
await phone.screenshot({ path: join(shots, '93-kakor.png') });
const [no, yes] = [await phone.getByRole('button', { name: 'Nej tack' }).boundingBox(), await phone.getByRole('button', { name: 'Ja, det är okej' }).boundingBox()];
check(Math.abs(no.width - yes.width) < 2 && Math.abs(no.height - yes.height) < 2, 'ja och nej ska vara lika stora');
await phone.getByRole('button', { name: 'Ja, det är okej' }).click();
await until(async () => (await phone.context().cookies()).some((c) => c.name === 'klyftig_id'), 'kakan efter ja');
const id = (await phone.context().cookies()).find((c) => c.name === 'klyftig_id').value;
await phone.goto(`${env.ORIGIN}/spela.html`);
await phone.waitForTimeout(300);
check(!(await phone.locator('.kakor').count()), 'frågan ska bara komma en gång');
await until(() => measured.at(-1).distinct_id === id && measured.at(-1).properties.inloggad, 'besöket räknas med kakan');

// ---------- 3. Datorn: samma konto med mejlkod. Framstegen kommer med ----------
const computer = await device(1280, 800);
await computer.goto(`${env.ORIGIN}/`);
await computer.locator('.site-konto').click();
await computer.getByTestId('login-mail').waitFor();
await computer.waitForTimeout(200);
await computer.screenshot({ path: join(shots, '94-logga-in-dator.png') });
await computer.getByTestId('login-mail').click();
await computer.getByTestId('login-email').fill('kim@gmail');
await computer.getByTestId('login-send').click();
check((await computer.getByRole('alert').textContent()).includes('stavningen'), 'en felskriven adress ska förklaras');
await computer.getByTestId('login-email').fill('Kim@gmail.com');
await computer.getByTestId('login-send').click();
await computer.getByTestId('login-code').waitFor();
const wrong = lastCode() === '000 000' ? '111111' : '000000';
await computer.getByTestId('login-code').fill(wrong);
await computer.getByRole('alert').waitFor();
await computer.screenshot({ path: join(shots, '95-kod.png') });
await computer.getByTestId('login-code').fill(lastCode());
await computer.getByTestId('sub').waitFor();
await until(async () => (await player(computer)).xp === before.xp, 'framstegen på datorn');
check(env.DB.raw.prepare('SELECT COUNT(*) n FROM users').get().n === 1, 'Google och mejl med samma adress ska vara samma konto');

// ---------- 4. Båda spelar var för sig, den ena utan nät. Inget försvinner och inget räknas dubbelt ----------
await train(computer, 'ORD');
await until(() => saved().answered.ORD > 0, 'datorns pass i kontot');
check(!(await computer.getByTestId('save-ask').count()), 'den som är inloggad ska inte få frågan');
const onComputer = await player(computer);
down = true;
await train(phone, 'NOG');
const onPhone = await player(phone);
check(onPhone.answered.NOG > 0, 'spelet ska fungera utan nät');
await phone.goto(`${env.ORIGIN}/spela.html#konto`);
await phone.getByText('Inget nät just nu').waitFor();
await phone.getByTestId('logout').click();
await phone.getByRole('alert').waitFor();
check((await player(phone)).answered.NOG > 0, 'den som inte har hunnit spara ska inte kunna logga ut och förlora svar');
down = false;
await phone.reload();
await until(async () => { const s = saved(); return s.answered.NOG > 0 && s.answered.ORD > 0; }, 'båda passen i kontot');
check(saved().xp === before.xp + (onComputer.xp - before.xp) + (onPhone.xp - before.xp), `XP ska räknas rätt: ${saved().xp}`);
await computer.goto(`${env.ORIGIN}/spela.html`);
await until(async () => (await player(computer)).answered.NOG > 0, 'telefonens pass på datorn');

// ---------- 5. Kontosidan: hämta, logga ut och ta bort ----------
await phone.goto(`${env.ORIGIN}/spela.html#konto`);
await phone.getByTestId('account-email').waitFor();
await phone.getByText('Dina framsteg sparas i kontot.').waitFor();
await phone.screenshot({ path: join(shots, '96-mitt-konto.png') });
const [file] = await Promise.all([phone.waitForEvent('download'), phone.getByText('Hämta mina uppgifter').click()]);
check(JSON.parse(await readFile(await file.path(), 'utf8')).mejladress === 'kim@gmail.com', 'filen ska innehålla uppgifterna');
await phone.getByTestId('logout').click();
await phone.getByTestId('login-mail').waitFor();
check((await player(phone)).xp === 0, 'efter utloggning ska framstegen vara borta från enheten');
check(saved().xp > 0, 'och finnas kvar i kontot');

const kept = (await player(computer)).xp;
await computer.goto(`${env.ORIGIN}/spela.html#konto`);
await computer.getByTestId('remove').click();
await computer.screenshot({ path: join(shots, '97-ta-bort.png') });
await computer.getByTestId('remove-yes').click();
await computer.getByText('Kontot är borttaget.').waitFor();
for (const t of ['users', 'sessions', 'saves']) check(env.DB.raw.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n === 0, `${t} ska vara tom`);
check((await player(computer)).xp === kept, 'framstegen på enheten ska finnas kvar');

// ---------- 6. "Senare": passet förblir på enheten och frågan kommer inte igen samma dag ----------
const third = await device(360, 740);
await train(third, 'KVA');
await third.getByTestId('save-later').click();
check(!(await third.getByTestId('save-ask').count()), 'Senare ska stänga frågan');
await train(third, 'ORD');
await third.waitForTimeout(200);
check(!(await third.getByTestId('save-ask').count()), 'frågan ska inte komma igen samma dag');
await third.getByRole('button', { name: /startsidan/i }).first().click();
await third.getByRole('button', { name: 'Nej tack' }).click();
await until(() => measured.at(-1).event === 'kakor', 'valet nej');
check(!(await third.context().cookies()).some((c) => c.name === 'klyftig_id'), 'ingen kaka efter nej');
await third.goto(`${env.ORIGIN}/integritet.html`);
const change = third.locator('[data-kakor]');
check((await change.textContent()).includes('sagt nej'), 'integritetssidan ska visa valet');
await change.scrollIntoViewIfNeeded();
await third.screenshot({ path: join(shots, '98-integritet.png') });
await change.click();
await until(async () => (await third.context().cookies()).some((c) => c.name === 'klyftig_id'), 'valet går att ändra');
for (const [p, w] of [[third, 360], [computer, 1280]]) {
  for (const path of ['/', '/hogskoleprovet', '/spela.html', '/spela.html#konto', '/integritet.html']) {
    await p.goto(env.ORIGIN + path);
    await p.waitForTimeout(150);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    check(wide <= 0, `${path} är ${wide} px för bred på ${w} px`);
  }
}
await third.goto(env.ORIGIN);
await third.screenshot({ path: join(shots, '99-sidhuvud-360.png') });

// ---------- 7. Bara Google, som innan mejlkoderna är påslagna ----------
const mail = env.EMAIL;
delete env.EMAIL;
const fourth = await device();
await train(fourth, 'KVA');
await fourth.getByTestId('login-google').getByRole('button').waitFor();
check(!(await fourth.getByTestId('login-mail').count()) && !(await fourth.getByTestId('login-email').count()), 'mejl ska inte erbjudas när koder inte kan skickas');
await fourth.getByTestId('save-ask').scrollIntoViewIfNeeded();
await fourth.screenshot({ path: join(shots, '100-bara-google.png') });
// Annonsblockerare: Googles skript kommer aldrig fram.
const blocked = await device();
await blocked.route('https://accounts.google.com/**', (route) => route.abort());
await train(blocked, 'KVA');
await until(async () => !(await blocked.getByTestId('save-ask').count()), 'frågan försvinner när ingen inloggning fungerar');
await blocked.goto(`${env.ORIGIN}/spela.html#konto`);
await blocked.getByTestId('login-none').waitFor();
await blocked.screenshot({ path: join(shots, '101-ingen-inloggning.png') });
// Webbläsaren inne i Instagram: Google säger nej där, så vi frågar inte.
const inApp = await device(390, 844, `${UA} Instagram 350.0.0.0`);
await train(inApp, 'KVA');
await until(async () => !(await inApp.getByTestId('save-ask').count()), 'ingen fråga inne i Instagram');
env.EMAIL = mail;

// ---------- 8. Inget hemligt har skickats till statistiken ----------
const sent = JSON.stringify(measured);
for (const secret of ['kim@gmail', '127.0.0.1', '::1', 'correct', 'records']) check(!sent.includes(secret), `statistiken innehåller ${secret}`);
const seen = [...new Set(measured.map((m) => m.event))];
for (const e of ['$pageview', 'pass_start', 'pass_klart', 'spara_visad', 'spara_senare', 'konto_klart', 'kakor']) check(seen.includes(e), `${e} mäts inte`);
check(errors.length === 0, `fel i webbläsaren: ${errors.join('\n')}`);
await browser.close();
server.close();
console.log(`KONTOTEST OK (${measured.length} händelser räknade)`);
