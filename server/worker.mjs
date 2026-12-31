// Servern för klyftig.app (Cloudflare Worker "klyftig"): webbplatsen, konton (account.mjs) och mätning (measure.mjs).
// Hur den läggs upp och vad som är inställt i Cloudflare står i docs/SERVER.md.
import { accountApi } from './account.mjs';
import { measure } from './measure.mjs';

const HOME = 'klyftig.app';
const OLD_ORIGIN = 'https://bashirmohamed-sv.github.io';
const SOURCE = `${OLD_ORIGIN}/Provpass`;

const HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  // Googles inloggningsruta öppnas i ett eget fönster och måste få svara sidan.
  'cross-origin-opener-policy': 'same-origin-allow-popups',
};

const page = (status, title, text) => new Response(
  `<!DOCTYPE html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} – Klyftig</title><body style="margin:0;display:grid;place-content:center;gap:12px;min-height:100vh;text-align:center;padding:20px;background:#FFF6E6;color:#2A2320;font:18px/1.5 system-ui,sans-serif"><h1 style="margin:0">${title}</h1><p style="margin:0">${text}</p><p style="margin:0"><a style="color:#A84A00;font-weight:700" href="/">Till Klyftig</a></p>`,
  { status, headers: { ...HEADERS, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
);

/** Filen bakom en adress: / är förstasidan, och sidor går att skriva utan .html. */
const fileFor = (path) => (path === '/' ? '/index.html' : /\.[a-z0-9]+$/i.test(path) ? path : `${path}.html`);

/** Webbplatsens filer. De ligger hos Cloudflare (ASSETS). Tills flytten är klar hämtas de från den gamla adressen. */
async function siteFile(request, url, env, upstream) {
  if (env.ASSETS) return env.ASSETS.fetch(new Request(new URL(fileFor(url.pathname), url), { method: request.method, headers: request.headers }));
  return upstream(SOURCE + url.pathname, { method: request.method, redirect: 'manual', cf: { cacheTtl: 60, cacheEverything: true } });
}

async function api(request, url, env, ctx, upstream) {
  // Bara vår egen sida får ändra något. Webbläsaren skickar alltid med varifrån anropet kommer.
  if (request.method !== 'GET' && request.headers.get('origin') !== (env.ORIGIN ?? `https://${HOME}`)) return new Response(null, { status: 403 });
  if (url.pathname === '/api/m') return request.method === 'POST' ? measure(request, env, ctx, upstream) : new Response(null, { status: 405 });
  if (!env.DB || !env.PEPPER) return Response.json({ error: 'off' }, { status: 503 });
  return accountApi(request, env, url.pathname, upstream);
}

export default {
  async fetch(request, env, ctx, upstream = fetch) {
    const url = new URL(request.url);
    // klyftigast.se, www.klyftig.app och liknande går till huvudadressen, med samma sida.
    if (url.hostname !== HOME && !env.ORIGIN) return Response.redirect(`https://${HOME}${url.pathname}${url.search}`, 301);
    if (url.pathname.startsWith('/api/')) {
      const res = await api(request, url, env, ctx, upstream);
      const headers = new Headers(res.headers);
      for (const [k, v] of Object.entries(HEADERS)) headers.set(k, v);
      return new Response(res.body, { status: res.status, headers });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });

    // Den gamla adressen frågar här om flytten är klar innan den skickar hit spelaren (MOVE_SCRIPT i web/pwa.mjs).
    if (url.pathname === '/flytt.json') {
      return Response.json({ klyftig: true }, { headers: { ...HEADERS, 'access-control-allow-origin': OLD_ORIGIN, 'cache-control': 'no-store' } });
    }

    let res;
    try {
      res = await siteFile(request, url, env, upstream);
    } catch {
      return page(502, 'Strax tillbaka', 'Sidan går inte att nå just nu. Prova igen om en stund.');
    }
    if (res.status === 304) return new Response(null, { status: 304, headers: { ...HEADERS, etag: res.headers.get('etag') ?? '' } });
    if (res.status === 404 || (res.status >= 300 && res.status < 400)) return page(404, 'Sidan finns inte', 'Länken kan vara gammal eller felskriven.');
    if (!res.ok) return page(502, 'Strax tillbaka', 'Sidan går inte att nå just nu. Prova igen om en stund.');
    const headers = new Headers(HEADERS);
    headers.set('content-type', res.headers.get('content-type') ?? 'application/octet-stream');
    if (env.ASSETS && res.headers.get('etag')) headers.set('etag', res.headers.get('etag'));
    // Webbläsaren frågar alltid efter en ny version av service workern, annars dröjer uppdateringar.
    headers.set('cache-control', url.pathname === '/sw.js' ? 'no-cache' : 'public, max-age=300');
    return new Response(res.body, { status: 200, headers });
  },
};
