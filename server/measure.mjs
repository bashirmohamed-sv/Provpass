// Mätningen: vad som används på Klyftig och var folk slutar. Skickas vidare till PostHog (lagras i EU).
// Regler (de står på integritetssidan, ändra på båda ställena):
// - Säger besökaren ja till kakor får webbläsaren ett slumpat id (kakan klyftig_id, ett år). Annars räknas besöket med ett avtryck
//   som byts varje dag och inte går att räkna baklänges. Den som ändrar sig till nej blir av med kakan direkt.
// - IP-adress, mejladress, konto, svar på enskilda frågor och provresultat skickas aldrig vidare.
import { allowed, cookies, keyed, randomToken, seconds } from './util.mjs';

/** Det enda som får mätas. Allt annat kastas. */
export const EVENTS = ['$pageview', 'prova_start', 'prova_klar', 'pass_start', 'pass_klart', 'pass_avbrutet', 'miniprov_start', 'miniprov_klart', 'plan_klar', 'spara_visad', 'spara_senare', 'konto_klart', 'dela', 'kakor'];
const PROPS = ['typ', 'antal', 'satt', 'val', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const HOST = 'https://eu.i.posthog.com';
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|monitor|curl|wget|python|axios|node-fetch/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const ID_COOKIE = 'klyftig_id';
const idCookie = (value, maxAge) => `${ID_COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

const day = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Dagens slumptal. Gamla slumptal raderas, och då går gårdagens avtryck inte att koppla till någon. */
async function salt(db, today) {
  const found = await db.prepare('SELECT value FROM salts WHERE day = ?').bind(today).first();
  if (found) return found.value;
  await db.batch([
    db.prepare('DELETE FROM salts WHERE day <> ?').bind(today),
    db.prepare('INSERT INTO salts (day, value) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(today, randomToken()),
  ]);
  return (await db.prepare('SELECT value FROM salts WHERE day = ?').bind(today).first()).value;
}

/** Ett id av typen UUID v7 med dagens början som tid, så att PostHog räknar besökarens dag som ett besök. */
async function daySession(hash, today) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`besok:${today}:${hash}`))).slice(0, 16);
  let t = Date.parse(`${today}T00:00:00Z`);
  for (let i = 5; i >= 0; i--) { bytes[i] = t % 256; t = Math.floor(t / 256); }
  bytes[6] = 0x70 | (bytes[6] & 0x0f);
  bytes[8] = 0x80 | (bytes[8] & 0x3f);
  const h = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function device(ua) {
  const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'Mac OS X' : /Linux|CrOS/.test(ua) ? 'Linux' : 'Annat';
  const browser = /Instagram|FBAN|FBAV|TikTok|musical_ly|Snapchat/.test(ua) ? 'I en app' : /Edg/.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /OPR\//.test(ua) ? 'Opera' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Annan';
  const type = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'Tablet' : /Mobi|iPhone|iPod/.test(ua) ? 'Mobile' : 'Desktop';
  return { $os: os, $browser: browser, $device_type: type };
}

const text = (v, max = 100) => (typeof v === 'string' ? v.slice(0, max) : undefined);

export async function measure(request, env, ctx, upstream, nowMs = Date.now()) {
  let setCookie = null;
  const done = () => new Response(null, { status: 204, headers: { 'cache-control': 'no-store', ...(setCookie ? { 'set-cookie': setCookie } : {}) } });
  const ua = request.headers.get('user-agent') ?? '';
  const raw = await request.text();
  if (raw.length > 4000) return done();
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return done();
  }
  if (!EVENTS.includes(msg?.event)) return done();
  let id = cookies(request)[ID_COOKIE] ?? '';
  if (!UUID.test(id)) id = '';
  if (msg.event === 'kakor' && msg.props?.val === 'ja') {
    id ||= crypto.randomUUID();
    setCookie = idCookie(id, 365 * 86400);
  } else if (msg.event === 'kakor') {
    id = '';
    setCookie = idCookie('', 0);
  }
  const consent = !!id;
  if (!env.POSTHOG_KEY || !env.DB || BOT.test(ua) || !ua) return done();
  // Webbläsaren ber om att inte bli mätt (Global Privacy Control), och besökaren har inte sagt ja här.
  if (!consent && request.headers.get('sec-gpc') === '1') return done();

  const today = day(nowMs);
  const hash = await keyed(await salt(env.DB, today), `${request.headers.get('cf-connecting-ip') ?? ''}|${ua}`);
  if (!(await allowed(env.DB, `matning:${hash}`, 600, 3600, seconds(nowMs)))) return done();

  const path = /^\/[a-z0-9./-]{0,60}$/i.test(msg.path ?? '') ? msg.path : '/';
  const properties = {
    ...device(ua),
    $host: 'klyftig.app',
    $pathname: path,
    $current_url: `https://klyftig.app${path}`,
    $session_id: await daySession(consent ? id : hash, today),
    $geoip_disable: true,
    $process_person_profile: false,
    $geoip_country_code: request.cf?.country,
    kakor: consent,
    inloggad: msg.account === true,
  };
  const from = text(msg.from);
  if (from && /^[a-z0-9.-]+$/i.test(from)) properties.$referring_domain = from;
  for (const k of PROPS) {
    const v = msg.props?.[k];
    if (typeof v === 'number' && Number.isFinite(v)) properties[k] = v;
    else if (text(v)) properties[k] = text(v);
  }
  const body = JSON.stringify({ api_key: env.POSTHOG_KEY, batch: [{ event: msg.event, distinct_id: consent ? id : `dag-${hash.slice(0, 22)}`, timestamp: new Date(nowMs).toISOString(), properties }] });
  ctx.waitUntil(upstream(`${HOST}/batch/`, { method: 'POST', headers: { 'content-type': 'application/json' }, body }).catch(() => {}));
  return done();
}
