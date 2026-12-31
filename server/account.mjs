// Konton för Klyftig: mejlkod, Google, sparade framsteg, hämta och ta bort sina uppgifter.
// Kontot är frivilligt. Vi sparar mejladressen och framstegen, inget annat. Reglerna står i docs/SERVER.md.
import { allowed, cookies, keyed, randomCode, randomToken, same, seconds, sha256 } from './util.mjs';
import { verifyGoogle } from './google.mjs';

const SESSION = '__Host-klyftig';
const CODE = '__Host-klyftig_kod';
const YEAR = 365 * 86400;
export const CODE_MINUTES = 10;
export const MAX_TRIES = 5;
/** Framstegen är omkring 100 kB för den som har svarat på allt. */
const MAX_SAVE = 700_000;

const json = (data, status = 200, headers = {}) => new Response(data === null ? null : JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
/** Felkoder, inte texter. Texterna som spelaren ser finns i src/game/account.ts. */
const error = (code, status, headers) => json({ error: code }, status, headers);
const cookie = (name, value, maxAge) => `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

const cleanEmail = (v) => {
  const e = String(v ?? '').trim().toLowerCase();
  return e.length <= 254 && /^[^\s@<>"',;:()[\]\\]+@[^\s@<>"',;:()[\]\\]+\.[a-z0-9-]{2,}$/.test(e) ? e : null;
};
const publicUser = (u) => ({ email: u.email, google: !!u.google_sub });

async function currentUser(request, env, now) {
  const token = cookies(request)[SESSION];
  if (!token) return null;
  const hash = await sha256(token);
  const row = await env.DB.prepare('SELECT u.id, u.email, u.google_sub, u.created_at, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?').bind(hash, now).first();
  return row ? { ...row, token, hash } : null;
}

async function startSession(env, user, now) {
  const token = randomToken();
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), user.id, now + YEAR).run();
  return json({ user: publicUser(user) }, 200, { 'set-cookie': cookie(SESSION, token, YEAR) });
}

const byEmail = (env, email) => env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
async function createUser(env, email, sub, now) {
  await env.DB.prepare('INSERT INTO users (id, email, google_sub, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING').bind(crypto.randomUUID(), email, sub, now).run();
  return byEmail(env, email);
}

// ---------- Mejlkod ----------

/** Koden står i ämnesraden, så att den syns i telefonens avisering utan att man öppnar mejlet. */
export function codeMail(to, code) {
  const shown = `${code.slice(0, 3)} ${code.slice(3)}`;
  return {
    to,
    from: { email: 'hej@klyftig.app', name: 'Klyftig' },
    subject: `${shown} är din kod till Klyftig`,
    text: `Hej!\n\nDin kod till Klyftig är ${shown}.\n\nSkriv den på sidan där du bad om den. Den fungerar i ${CODE_MINUTES} minuter.\n\nHar du inte bett om någon kod? Då kan du strunta i det här mejlet.\n\nKlyftig\nhttps://klyftig.app`,
    html: `<!DOCTYPE html><html lang="sv"><body style="margin:0;padding:32px 20px;background:#FFF6E6;color:#2A2320;font:17px/1.5 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif"><div style="max-width:440px;margin:0 auto"><p style="margin:0 0 8px">Hej!</p><p style="margin:0 0 16px">Din kod till Klyftig är</p><p style="margin:0 0 16px;font-size:36px;font-weight:800;letter-spacing:4px">${shown}</p><p style="margin:0 0 16px">Skriv den på sidan där du bad om den. Den fungerar i ${CODE_MINUTES} minuter.</p><p style="margin:0;color:#6B5D52;font-size:15px">Har du inte bett om någon kod? Då kan du strunta i det här mejlet.</p></div></body></html>`,
  };
}

async function sendCode(request, env, now) {
  if (!env.EMAIL) return error('mail_off', 503);
  const email = cleanEmail((await request.json()).email);
  if (!email) return error('email', 400);
  const ip = await keyed(env.PEPPER, `ip:${request.headers.get('cf-connecting-ip') ?? ''}`);
  const who = await keyed(env.PEPPER, `mejl:${email}`);
  // En skolklass delar ofta adress ut på nätet, så gränsen per nätverk är hög. Taket per dag skyddar mot att någon kör upp kostnaden.
  if (!(await allowed(env.DB, `kod-adress-timme:${who}`, 5, 3600, now)) || !(await allowed(env.DB, `kod-adress-dygn:${who}`, 12, 86400, now))
    || !(await allowed(env.DB, `kod-natverk:${ip}`, 60, 3600, now)) || !(await allowed(env.DB, 'kod-alla', Number(env.CODES_PER_DAY ?? 300), 86400, now))) return error('too_many', 429);
  const code = randomCode();
  const nonce = randomToken();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM codes WHERE expires_at <= ?').bind(now),
    env.DB.prepare('DELETE FROM limits WHERE until <= ?').bind(now),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now),
    env.DB.prepare('INSERT INTO codes (id, email, code_hash, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256(nonce), email, await keyed(env.PEPPER, `kod:${nonce}:${code}`), now + CODE_MINUTES * 60),
  ]);
  try {
    await env.EMAIL.send(codeMail(email, code));
  } catch (e) {
    console.error('Mejlet gick inte att skicka', e?.code ?? '');
    return error('mail_failed', 502);
  }
  return json({ ok: true }, 200, { 'set-cookie': cookie(CODE, nonce, CODE_MINUTES * 60) });
}

async function verifyCode(request, env, now) {
  const code = String((await request.json()).code ?? '').replace(/\D/g, '');
  const nonce = cookies(request)[CODE];
  if (!nonce || code.length !== 6) return error('code', 400);
  // Räkna försöket först, så att många gissningar samtidigt inte slinker igenom.
  const row = await env.DB.prepare('UPDATE codes SET tries = tries + 1 WHERE id = ? AND tries < ? AND expires_at > ? RETURNING *').bind(await sha256(nonce), MAX_TRIES, now).first();
  if (!row) return error('code_expired', 400);
  if (!same(row.code_hash, await keyed(env.PEPPER, `kod:${nonce}:${code}`))) return error(row.tries >= MAX_TRIES ? 'code_expired' : 'code', 400);
  // Koden går bara att använda en gång.
  if (!(await env.DB.prepare('DELETE FROM codes WHERE id = ? RETURNING id').bind(row.id).first())) return error('code_expired', 400);
  const user = (await byEmail(env, row.email)) ?? (await createUser(env, row.email, null, now));
  const res = await startSession(env, user, now);
  res.headers.append('set-cookie', cookie(CODE, '', 0));
  return res;
}

// ---------- Google ----------

async function googleLogin(request, env, now, upstream) {
  if (!env.GOOGLE_CLIENT_ID) return error('google_off', 503);
  const g = await verifyGoogle((await request.json()).credential, env.GOOGLE_CLIENT_ID, upstream, now);
  if (!g) return error('google', 401);
  let user = await env.DB.prepare('SELECT * FROM users WHERE google_sub = ?').bind(g.sub).first();
  if (!user) {
    const existing = await byEmail(env, g.email);
    if (!existing) user = await createUser(env, g.email, g.sub, now);
    // Adressen har redan ett konto. Koppla ihop dem bara om Google själv äger adressen, annars krävs en mejlkod.
    else if (g.owned && !existing.google_sub) {
      await env.DB.prepare('UPDATE users SET google_sub = ? WHERE id = ?').bind(g.sub, existing.id).run();
      user = { ...existing, google_sub: g.sub };
    } else return error('use_code', 409);
  }
  return startSession(env, user, now);
}

// ---------- Framstegen ----------

async function readSave(env, user) {
  const row = await env.DB.prepare('SELECT data, version, updated_at FROM saves WHERE user_id = ?').bind(user.id).first();
  return row ?? { data: 'null', version: 0, updated_at: null };
}
/** data är redan JSON och läggs in som den är, så att servern slipper tolka den. */
const saveResponse = (row, status = 200) => new Response(`{"version":${row.version},"data":${row.data}}`, { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

/** Sparar bara om ingen annan enhet har sparat sedan sist. Annars får enheten den andra versionen, slår ihop och försöker igen. */
async function writeSave(request, env, user, now) {
  const version = Number(new URL(request.url).searchParams.get('version'));
  const data = await request.text();
  if (!Number.isInteger(version) || version < 0 || data.length > MAX_SAVE) return error('save', data.length > MAX_SAVE ? 413 : 400);
  try {
    if (JSON.parse(data)?.version !== 1) return error('save', 400);
  } catch {
    return error('save', 400);
  }
  const done = version === 0
    ? await env.DB.prepare('INSERT INTO saves (user_id, data, version, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT DO NOTHING RETURNING version').bind(user.id, data, now).first()
    : await env.DB.prepare('UPDATE saves SET data = ?, version = version + 1, updated_at = ? WHERE user_id = ? AND version = ? RETURNING version').bind(data, now, user.id, version).first();
  return done ? json({ version: done.version }) : saveResponse(await readSave(env, user), 409);
}

async function exportAll(env, user) {
  const save = await readSave(env, user);
  const iso = (s) => (s ? new Date(s * 1000).toISOString() : null);
  return new Response(JSON.stringify({ mejladress: user.email, kopplat_till_google: !!user.google_sub, konto_skapat: iso(user.created_at), framsteg_sparade: iso(save.updated_at), framsteg: JSON.parse(save.data) }, null, 2), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'content-disposition': 'attachment; filename="klyftig-mina-uppgifter.json"' },
  });
}

/** Tar bort allt som hör till kontot, på alla enheter. */
async function removeUser(env, user) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM saves WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM codes WHERE email = ?').bind(user.email),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(user.id),
  ]);
}

export async function accountApi(request, env, path, upstream, nowMs = Date.now()) {
  const now = seconds(nowMs);
  const route = `${request.method} ${path}`;
  try {
    if (route === 'POST /api/code') return await sendCode(request, env, now);
    if (route === 'POST /api/code/verify') return await verifyCode(request, env, now);
    if (route === 'POST /api/google') return await googleLogin(request, env, now, upstream);

    const user = await currentUser(request, env, now);
    if (route === 'GET /api/me') {
      const methods = { google: env.GOOGLE_CLIENT_ID || null, mail: !!env.EMAIL };
      const headers = {};
      // Förläng inloggningen för den som fortfarande spelar.
      if (user && user.expires_at < now + YEAR / 2) {
        await env.DB.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ?').bind(now + YEAR, user.hash).run();
        headers['set-cookie'] = cookie(SESSION, user.token, YEAR);
      }
      return json({ user: user && publicUser(user), methods }, 200, headers);
    }
    if (route === 'POST /api/logout') {
      if (user) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(user.hash).run();
      return json({ ok: true }, 200, { 'set-cookie': cookie(SESSION, '', 0) });
    }
    if (!['GET /api/save', 'PUT /api/save', 'GET /api/export', 'DELETE /api/me'].includes(route)) return error('not_found', 404);
    if (!user) return error('login', 401, { 'set-cookie': cookie(SESSION, '', 0) });
    if (route === 'GET /api/save') return saveResponse(await readSave(env, user));
    if (route === 'PUT /api/save') return await writeSave(request, env, user, now);
    if (route === 'GET /api/export') return await exportAll(env, user);
    await removeUser(env, user);
    return json({ ok: true }, 200, { 'set-cookie': cookie(SESSION, '', 0) });
  } catch (e) {
    if (e instanceof SyntaxError) return error('bad_request', 400);
    console.error(path, e?.message);
    return error('server', 500);
  }
}
