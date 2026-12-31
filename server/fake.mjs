// Låtsasversioner av Cloudflares databas och Googles inloggning, för testerna. Används aldrig på riktiga sidan.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { b64url } from './util.mjs';

/** Samma gränssnitt som Cloudflare D1, ovanpå en riktig SQLite-databas i minnet. */
export function fakeDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { db.prepare(sql).run(...args); return { success: true }; },
  });
  return { prepare: (sql) => statement(sql), batch: async (list) => { for (const s of list) await s.run(); }, raw: db };
}

export const CLIENT_ID = 'test.apps.googleusercontent.com';

/** Utfärdar intyg som Google gör, med en egen nyckel. */
export async function fakeGoogle() {
  const make = () => crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const pair = await make();
  const wrong = await make();
  const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' };
  const enc = (o) => b64url(new TextEncoder().encode(JSON.stringify(o)));
  return {
    keys: [jwk],
    async credential(claims, { forged = false, alg = 'RS256' } = {}) {
      const now = Math.floor(Date.now() / 1000);
      const body = `${enc({ alg, kid: 'k1' })}.${enc({ iss: 'https://accounts.google.com', aud: CLIENT_ID, iat: now, exp: now + 3600, email_verified: true, ...claims })}`;
      return `${body}.${b64url(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', (forged ? wrong : pair).privateKey, new TextEncoder().encode(body)))}`;
    },
  };
}
