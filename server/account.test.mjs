import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import { CLIENT_ID, fakeDb, fakeGoogle } from './fake.mjs';
import { forgetCerts } from './google.mjs';
import { randomCode } from './util.mjs';

const HOME = 'https://klyftig.app';
const google = await fakeGoogle();

/** En server med egen databas, och en webbläsare som kommer ihåg kakor. */
function setup(extra = {}) {
  const outbox = [];
  const sent = [];
  const waits = [];
  const env = { DB: fakeDb(), PEPPER: 'hemlig', EMAIL: { send: async (m) => { outbox.push(m); } }, GOOGLE_CLIENT_ID: CLIENT_ID, POSTHOG_KEY: 'phc_test', ...extra };
  const upstream = async (url, init) => {
    if (String(url).includes('certs')) return Response.json({ keys: google.keys });
    if (String(url).includes('posthog')) { sent.push(JSON.parse(init.body)); return Response.json({}); }
    throw new Error(`oväntat anrop: ${url}`);
  };
  const browser = (ip = '1.2.3.4') => {
    const jar = {};
    return {
      jar,
      async call(method, path, body, headers = {}) {
        const res = await worker.fetch(new Request(HOME + path, {
          method,
          body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
          headers: { origin: HOME, 'cf-connecting-ip': ip, 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0) Safari/604.1', cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), ...headers },
        }), env, { waitUntil: (p) => waits.push(p) }, upstream);
        for (const c of res.headers.getSetCookie()) {
          const [pair, ...attrs] = c.split('; ');
          const [name, value] = [pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1)];
          assert.deepEqual(attrs.filter((a) => !a.startsWith('Max-Age')), ['Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax'], 'kakan ska vara låst till vår sida');
          if (attrs.includes('Max-Age=0')) delete jar[name];
          else jar[name] = value;
        }
        return { status: res.status, headers: res.headers, data: res.status === 204 ? null : await res.json().catch(() => null) };
      },
    };
  };
  const lastCode = () => outbox.at(-1).subject.slice(0, 7).replace(' ', '');
  const login = async (b, email) => {
    assert.equal((await b.call('POST', '/api/code', { email })).status, 200);
    return b.call('POST', '/api/code/verify', { code: lastCode() });
  };
  return { env, outbox, sent, waits, browser, login, lastCode, db: env.DB?.raw };
}
const count = (db, table) => db.prepare(`SELECT COUNT(*) n FROM ${table}`).get().n;

test('koder: sex siffror, även med nollor först', () => {
  for (let i = 0; i < 500; i++) assert.match(randomCode(), /^\d{6}$/);
});

test('mejlkod: ny spelare får ett konto, och samma adress ger samma konto', async () => {
  const s = setup();
  const phone = s.browser();
  assert.equal((await phone.call('GET', '/api/me')).data.user, null);
  const r = await s.login(phone, '  Spelare@Exempel.se ');
  assert.deepEqual(r.data, { user: { email: 'spelare@exempel.se', google: false } });
  assert.deepEqual((await phone.call('GET', '/api/me')).data, { user: { email: 'spelare@exempel.se', google: false }, methods: { google: CLIENT_ID, mail: true } });
  const mail = s.outbox[0];
  assert.equal(mail.to, 'spelare@exempel.se');
  assert.equal(mail.from.email, 'hej@klyftig.app');
  assert.match(mail.subject, /^\d{3} \d{3} är din kod till Klyftig$/);
  await s.login(s.browser(), 'spelare@exempel.se');
  assert.equal(count(s.db, 'users'), 1);
  assert.equal(count(s.db, 'sessions'), 2);
});

test('mejlkod: varken koden eller inloggningsnyckeln ligger läsbar i databasen', async () => {
  const s = setup();
  const b = s.browser();
  await b.call('POST', '/api/code', { email: 'a@b.se' });
  assert.ok(!JSON.stringify(s.db.prepare('SELECT * FROM codes').all()).includes(s.lastCode()));
  await b.call('POST', '/api/code/verify', { code: s.lastCode() });
  assert.ok(!JSON.stringify(s.db.prepare('SELECT * FROM sessions').all()).includes(b.jar['__Host-klyftig']));
});

test('mejlkod: fel kod, för många försök, gammal kod och kod i fel webbläsare', async () => {
  const s = setup();
  const b = s.browser();
  await b.call('POST', '/api/code', { email: 'a@b.se' });
  const code = s.lastCode();
  const wrong = code === '000000' ? '111111' : '000000';
  assert.equal((await s.browser().call('POST', '/api/code/verify', { code })).data.error, 'code', 'koden fungerar bara i webbläsaren som bad om den');
  for (let i = 0; i < 4; i++) assert.equal((await b.call('POST', '/api/code/verify', { code: wrong })).data.error, 'code');
  assert.equal((await b.call('POST', '/api/code/verify', { code: wrong })).data.error, 'code_expired');
  assert.equal((await b.call('POST', '/api/code/verify', { code })).data.error, 'code_expired', 'rätt kod hjälper inte efter fem fel');
  await b.call('POST', '/api/code', { email: 'a@b.se' });
  s.db.exec('UPDATE codes SET expires_at = 1');
  assert.equal((await b.call('POST', '/api/code/verify', { code: s.lastCode() })).data.error, 'code_expired');
  assert.equal(count(s.db, 'users'), 0);
});

test('mejlkod: koden går bara att använda en gång, även om två försöker samtidigt', async () => {
  const s = setup();
  const b = s.browser();
  await b.call('POST', '/api/code', { email: 'a@b.se' });
  const code = s.lastCode();
  const both = await Promise.all([b.call('POST', '/api/code/verify', { code }), b.call('POST', '/api/code/verify', { code })]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 400]);
});

test('mejlkod: spärrar mot missbruk och felskrivna adresser', async () => {
  const s = setup();
  for (const email of ['', 'a', 'a@b', 'a b@c.se', 'a@b.se, c@d.se', 'a@b.se\nBcc: x@y.se', '<a@b.se>', `${'a'.repeat(250)}@b.se`]) assert.equal((await s.browser().call('POST', '/api/code', { email })).data.error, 'email', email);
  for (let i = 0; i < 5; i++) assert.equal((await s.browser(`10.0.0.${i}`).call('POST', '/api/code', { email: 'a@b.se' })).status, 200);
  assert.equal((await s.browser('10.0.0.9').call('POST', '/api/code', { email: 'a@b.se' })).data.error, 'too_many');
  assert.equal((await s.browser().call('POST', '/api/code', { email: 'annan@b.se' })).status, 200, 'andra adresser påverkas inte');
  const capped = setup({ CODES_PER_DAY: '2' });
  for (const n of [1, 2]) assert.equal((await capped.browser().call('POST', '/api/code', { email: `p${n}@b.se` })).status, 200);
  assert.equal((await capped.browser().call('POST', '/api/code', { email: 'p3@b.se' })).data.error, 'too_many');
});

test('mejlkod: avstängd eller trasig mejltjänst ger ett tydligt fel', async () => {
  assert.equal((await setup({ EMAIL: undefined }).browser().call('POST', '/api/code', { email: 'a@b.se' })).data.error, 'mail_off');
  assert.equal((await setup({ EMAIL: { send: async () => { throw new Error('nej'); } } }).browser().call('POST', '/api/code', { email: 'a@b.se' })).data.error, 'mail_failed');
});

test('Google: nytt konto, samma konto igen, och koppling till ett konto med mejlkod', async () => {
  const s = setup();
  const cred = await google.credential({ sub: '1', email: 'Kim@gmail.com' });
  assert.deepEqual((await s.browser().call('POST', '/api/google', { credential: cred })).data, { user: { email: 'kim@gmail.com', google: true } });
  await s.browser().call('POST', '/api/google', { credential: cred });
  assert.equal(count(s.db, 'users'), 1);
  await s.login(s.browser(), 'kim@gmail.com');
  assert.equal(count(s.db, 'users'), 1, 'mejlkoden leder till samma konto');
  await s.login(s.browser(), 'lo@gmail.com');
  const linked = await s.browser().call('POST', '/api/google', { credential: await google.credential({ sub: '2', email: 'lo@gmail.com' }) });
  assert.equal(linked.data.user.google, true);
  assert.equal(count(s.db, 'users'), 2);
});

test('Google: ett Google-konto med någon annans adress får inte ta över kontot', async () => {
  const s = setup();
  await s.login(s.browser(), 'chef@foretag.se');
  const r = await s.browser().call('POST', '/api/google', { credential: await google.credential({ sub: '3', email: 'chef@foretag.se' }) });
  assert.deepEqual([r.status, r.data.error], [409, 'use_code']);
  const workspace = await s.browser().call('POST', '/api/google', { credential: await google.credential({ sub: '4', email: 'chef@foretag.se', hd: 'foretag.se' }) });
  assert.equal(workspace.status, 200, 'Google Workspace äger adressen');
  assert.equal((await s.browser().call('POST', '/api/google', { credential: await google.credential({ sub: '5', email: 'chef@foretag.se', hd: 'foretag.se' }) })).status, 409, 'kontot har redan ett annat Google-konto');
});

test('Google: falska, gamla och felriktade intyg släpps inte in', async () => {
  const s = setup();
  forgetCerts();
  const who = { sub: '1', email: 'kim@gmail.com' };
  const good = await google.credential(who);
  const [h, , sig] = good.split('.');
  const swapped = `${h}.${Buffer.from(JSON.stringify({ ...who, email: 'offer@gmail.com' })).toString('base64url')}.${sig}`;
  for (const [name, credential] of Object.entries({
    'fel nyckel': await google.credential(who, { forged: true }),
    'annan sajt': await google.credential({ ...who, aud: 'annan' }),
    'annan utfärdare': await google.credential({ ...who, iss: 'https://ond.se' }),
    'för gammalt': await google.credential({ ...who, exp: 1 }),
    'overifierad adress': await google.credential({ ...who, email_verified: false }),
    'utan signatur': await google.credential(who, { alg: 'none' }),
    'ändrat innehåll': swapped,
    skräp: 'abc',
    tomt: undefined,
  })) assert.equal((await s.browser().call('POST', '/api/google', { credential })).data.error, 'google', name);
  assert.equal(count(s.db, 'users'), 0);
  assert.equal((await setup({ GOOGLE_CLIENT_ID: undefined }).browser().call('POST', '/api/google', { credential: good })).data.error, 'google_off');
});

test('framsteg: två enheter skriver aldrig över varandra', async () => {
  const s = setup();
  const [a, b] = [s.browser(), s.browser()];
  await s.login(a, 'a@b.se');
  await s.login(b, 'a@b.se');
  assert.deepEqual((await a.call('GET', '/api/save')).data, { version: 0, data: null });
  assert.deepEqual((await a.call('PUT', '/api/save?version=0', { version: 1, xp: 10 })).data, { version: 1 });
  const clash = await b.call('PUT', '/api/save?version=0', { version: 1, xp: 5 });
  assert.equal(clash.status, 409);
  assert.deepEqual(clash.data, { version: 1, data: { version: 1, xp: 10 } });
  assert.deepEqual((await b.call('PUT', '/api/save?version=1', { version: 1, xp: 15 })).data, { version: 2 });
  assert.equal((await a.call('PUT', '/api/save?version=1', { version: 1, xp: 11 })).status, 409);
  assert.deepEqual((await a.call('GET', '/api/save')).data, { version: 2, data: { version: 1, xp: 15 } });
  for (const bad of ['', '{', '[]', '{"version":2}', 'null']) assert.equal((await a.call('PUT', '/api/save?version=2', bad)).status, 400, bad);
  assert.equal((await a.call('PUT', '/api/save', { version: 1 })).status, 409, 'utan version räknas som ny');
  assert.equal((await a.call('PUT', '/api/save?version=2', { version: 1, x: 'x'.repeat(700_000) })).status, 413);
});

test('bara den inloggade kommer åt sina uppgifter, och bara från vår sida', async () => {
  const s = setup();
  const a = s.browser();
  await s.login(a, 'a@b.se');
  await a.call('PUT', '/api/save?version=0', { version: 1, xp: 10 });
  for (const [m, p] of [['GET', '/api/save'], ['PUT', '/api/save?version=1'], ['GET', '/api/export'], ['DELETE', '/api/me']]) {
    assert.equal((await s.browser().call(m, p, m === 'PUT' ? { version: 1 } : undefined)).status, 401, `${m} ${p}`);
  }
  for (const origin of ['https://ond.se', 'null', '']) assert.equal((await a.call('DELETE', '/api/me', undefined, { origin })).status, 403);
  const c = s.browser();
  await s.login(c, 'c@d.se');
  assert.deepEqual((await c.call('GET', '/api/save')).data, { version: 0, data: null }, 'en annan spelare ser bara sitt eget');
  assert.equal(count(s.db, 'saves'), 1);
});

test('logga ut, hämta uppgifter och ta bort kontot', async () => {
  const s = setup();
  const [a, b] = [s.browser(), s.browser()];
  await s.login(a, 'a@b.se');
  await s.login(b, 'a@b.se');
  await a.call('PUT', '/api/save?version=0', { version: 1, xp: 10 });
  const out = await a.call('GET', '/api/export');
  assert.match(out.headers.get('content-disposition'), /klyftig-mina-uppgifter\.json/);
  assert.equal(out.data.mejladress, 'a@b.se');
  assert.deepEqual(out.data.framsteg, { version: 1, xp: 10 });
  const old = a.jar['__Host-klyftig'];
  await a.call('POST', '/api/logout');
  assert.equal((await a.call('GET', '/api/me', undefined, { cookie: `__Host-klyftig=${old}` })).data.user, null, 'den gamla nyckeln slutar fungera');
  assert.equal((await b.call('GET', '/api/me')).data.user.email, 'a@b.se', 'andra enheter är kvar');
  await b.call('DELETE', '/api/me');
  for (const t of ['users', 'sessions', 'saves', 'codes']) assert.equal(count(s.db, t), 0, t);
  assert.equal((await b.call('GET', '/api/me')).data.user, null);
});

test('inloggningen gäller i ett år och förlängs för den som spelar', async () => {
  const s = setup();
  const a = s.browser();
  await s.login(a, 'a@b.se');
  const soon = Math.floor(Date.now() / 1000) + 30 * 86400;
  s.db.exec(`UPDATE sessions SET expires_at = ${soon}`);
  assert.equal((await a.call('GET', '/api/me')).headers.getSetCookie().length, 1);
  assert.ok(s.db.prepare('SELECT expires_at e FROM sessions').get().e > soon + 200 * 86400);
  s.db.exec('UPDATE sessions SET expires_at = 1');
  assert.equal((await a.call('GET', '/api/me')).data.user, null);
});

test('konton är avstängda tills databasen finns', async () => {
  assert.equal((await setup({ DB: undefined }).browser().call('GET', '/api/me')).status, 503);
});

// ---------- Mätning ----------

test('mätning utan ja: inget id, ingen IP-adress, och ny nyckel varje dag', async () => {
  const s = setup();
  const b = s.browser('5.6.7.8');
  const send = (body, headers) => b.call('POST', '/api/m', body, headers);
  assert.equal((await send({ event: '$pageview', path: '/', from: 'www.google.com', props: { utm_source: 'tiktok', mejl: 'a@b.se', antal: 4 } })).status, 204);
  await send({ event: 'pass_start', path: '/spela.html', props: { typ: 'ORD' } });
  const [one, two] = s.sent.map((x) => x.batch[0]);
  assert.equal(one.distinct_id, two.distinct_id, 'samma besökare samma dag');
  assert.equal(one.properties.$session_id, two.properties.$session_id);
  assert.match(one.properties.$session_id, /^[0-9a-f]{8}-[0-9a-f]{4}-7/);
  assert.equal(one.properties.kakor, false);
  assert.equal(one.properties.utm_source, 'tiktok');
  assert.equal(one.properties.antal, 4);
  assert.equal(one.properties.$device_type, 'Mobile');
  assert.ok(!JSON.stringify(s.sent).includes('5.6.7.8') && !JSON.stringify(s.sent).includes('a@b.se'));
  s.db.exec("UPDATE salts SET day = '2020-01-01'");
  await send({ event: '$pageview', path: '/' });
  assert.notEqual(s.sent[2].batch[0].distinct_id, one.distinct_id, 'går inte att känna igen nästa dag');
  assert.equal(count(s.db, 'salts'), 1);
});

test('mätning med ja: ett slumpat id i en kaka, och ett nej tar bort den', async () => {
  const s = setup();
  const b = s.browser();
  await b.call('POST', '/api/m', { event: '$pageview', path: '/' });
  assert.equal(b.jar.klyftig_id, undefined, 'ingen kaka före ja');
  await b.call('POST', '/api/m', { event: 'kakor', path: '/spela.html', props: { val: 'ja' } });
  const id = b.jar.klyftig_id;
  assert.match(id, /^[0-9a-f-]{36}$/);
  await b.call('POST', '/api/m', { event: 'pass_klart', path: '/spela.html', account: true, props: { typ: 'KVA' } });
  const e = s.sent.at(-1).batch[0];
  assert.equal(e.distinct_id, id);
  assert.deepEqual([e.properties.kakor, e.properties.inloggad, e.properties.$process_person_profile], [true, true, false]);
  await b.call('POST', '/api/m', { event: 'kakor', path: '/', props: { val: 'nej' } });
  assert.equal(b.jar.klyftig_id, undefined);
  assert.notEqual(s.sent.at(-1).batch[0].distinct_id, id);
});

test('mätning: robotar, okända händelser, andra sajter och den som bett att slippa räknas inte', async () => {
  const s = setup();
  const b = s.browser();
  const view = { event: '$pageview', path: '/' };
  await b.call('POST', '/api/m', view, { 'user-agent': 'Googlebot/2.1' });
  await b.call('POST', '/api/m', { event: 'hemligt', path: '/' });
  await b.call('POST', '/api/m', '{trasigt');
  await b.call('POST', '/api/m', view, { 'sec-gpc': '1' });
  assert.equal((await b.call('POST', '/api/m', view, { origin: 'https://ond.se' })).status, 403);
  assert.equal(s.sent.length, 0);
  await b.call('POST', '/api/m', { event: 'kakor', path: '/', props: { val: 'ja' } }, { 'sec-gpc': '1' });
  await b.call('POST', '/api/m', view, { 'sec-gpc': '1' });
  assert.equal(s.sent.length, 2, 'ett uttryckligt ja gäller');
});
