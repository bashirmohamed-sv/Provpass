// Små hjälpfunktioner för servern. Bara webbstandard, så att de fungerar både hos Cloudflare och i testerna.

const enc = new TextEncoder();
export const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const fromB64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export const randomToken = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
export const sha256 = async (text) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(text)));

/** Avtryck med serverns hemlighet (env.PEPPER). Utan hemligheten går en sexsiffrig kod inte att räkna ut ur databasen. */
export async function keyed(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}

/** Sex siffror där alla koder är lika sannolika. */
export function randomCode() {
  const box = new Uint32Array(1);
  do crypto.getRandomValues(box); while (box[0] >= 4_294_000_000);
  return String(box[0] % 1_000_000).padStart(6, '0');
}

/** Jämför utan att tiden avslöjar hur många tecken som stämmer. */
export function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function cookies(request) {
  const out = {};
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim();
  }
  return out;
}

export const seconds = (ms) => Math.floor(ms / 1000);

/** Räknar upp en spärr och svarar om det fortfarande är tillåtet. Räknaren börjar om när tiden har gått. */
export async function allowed(db, key, max, windowSeconds, now) {
  const row = await db.prepare(
    `INSERT INTO limits (key, n, until) VALUES (?1, 1, ?2)
     ON CONFLICT (key) DO UPDATE SET n = CASE WHEN until <= ?3 THEN 1 ELSE n + 1 END, until = CASE WHEN until <= ?3 THEN ?2 ELSE until END
     RETURNING n`,
  ).bind(key, now + windowSeconds, now).first();
  return row.n <= max;
}
