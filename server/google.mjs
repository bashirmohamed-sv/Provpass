// Kontrollerar intyget (ID-token) som Google ger webbläsaren när spelaren loggar in.
// https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
import { fromB64url } from './util.mjs';

const CERTS = 'https://www.googleapis.com/oauth2/v3/certs';
let cache = { keys: [], at: 0 };
/** Bara för testerna. */
export const forgetCerts = () => { cache = { keys: [], at: 0 }; };

async function certFor(kid, fetcher, now) {
  const hit = cache.keys.find((k) => k.kid === kid);
  // Googles nycklar byts ibland. Hämta nya om nyckeln saknas, men högst en gång i minuten.
  if (hit && now - cache.at < 3600) return hit;
  if (now - cache.at >= 60) {
    const res = await fetcher(CERTS);
    if (!res.ok) throw new Error('Googles nycklar gick inte att hämta');
    cache = { keys: (await res.json()).keys ?? [], at: now };
  }
  return cache.keys.find((k) => k.kid === kid);
}

/** Ger { sub, email, owned } eller null om intyget inte är äkta. owned: Google styr själv över adressen (Gmail eller Workspace). */
export async function verifyGoogle(credential, clientId, fetcher, now) {
  try {
    const [head, body, sign] = String(credential).split('.');
    const header = JSON.parse(new TextDecoder().decode(fromB64url(head)));
    if (header.alg !== 'RS256' || !sign) return null;
    const cert = await certFor(header.kid, fetcher, now);
    if (!cert) return null;
    const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: cert.n, e: cert.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, fromB64url(sign), new TextEncoder().encode(`${head}.${body}`)))) return null;
    const c = JSON.parse(new TextDecoder().decode(fromB64url(body)));
    if (c.aud !== clientId || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss)) return null;
    if (!(c.exp > now) || c.iat > now + 300 || !c.sub || !c.email || c.email_verified !== true) return null;
    const email = String(c.email).toLowerCase();
    return { sub: String(c.sub), email, owned: email.endsWith('@gmail.com') || !!c.hd };
  } catch (e) {
    if (String(e?.message).includes('nycklar')) throw e;
    return null;
  }
}
