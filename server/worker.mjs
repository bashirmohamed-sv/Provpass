// Servern för klyftig.app (Cloudflare Worker "klyftig").
// Just nu visar den webbplatsen som publiceras av GitHub Actions, och skickar vidare från de andra adresserna.
// Här läggs senare API:t för påminnelser och procentsiffran (steg 4 i BACKLOG.md).
// Ändras filen måste den också läggas upp i Cloudflare. Det görs i chatten med ägaren, se docs/SERVER.md.

const HOME = 'klyftig.app';
const OLD_ORIGIN = 'https://bashirmohamed-sv.github.io';
const SOURCE = `${OLD_ORIGIN}/Provpass`;

const HEADERS = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'x-frame-options': 'DENY',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};

const page = (status, title, text) => new Response(
  `<!DOCTYPE html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} – Klyftig</title><body style="margin:0;display:grid;place-content:center;gap:12px;min-height:100vh;text-align:center;padding:20px;background:#FFF6E6;color:#2A2320;font:18px/1.5 system-ui,sans-serif"><h1 style="margin:0">${title}</h1><p style="margin:0">${text}</p><p style="margin:0"><a style="color:#A84A00;font-weight:700" href="/">Till Klyftig</a></p>`,
  { status, headers: { ...HEADERS, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
);

export default {
  async fetch(request, env, ctx, upstream = fetch) {
    const url = new URL(request.url);
    // klyftigast.se, www.klyftig.app och liknande går till huvudadressen, med samma sida.
    if (url.hostname !== HOME) return Response.redirect(`https://${HOME}${url.pathname}${url.search}`, 301);
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });

    // Den gamla adressen frågar här om flytten är klar innan den skickar hit spelaren (MOVE_SCRIPT i web/pwa.mjs).
    if (url.pathname === '/flytt.json') {
      return Response.json({ klyftig: true }, { headers: { ...HEADERS, 'access-control-allow-origin': OLD_ORIGIN, 'cache-control': 'no-store' } });
    }

    let res;
    try {
      res = await upstream(SOURCE + url.pathname, { method: request.method, redirect: 'manual', cf: { cacheTtl: 60, cacheEverything: true } });
    } catch {
      return page(502, 'Strax tillbaka', 'Sidan går inte att nå just nu. Prova igen om en stund.');
    }
    if (res.status === 404 || (res.status >= 300 && res.status < 400)) return page(404, 'Sidan finns inte', 'Länken kan vara gammal eller felskriven.');
    if (!res.ok) return page(502, 'Strax tillbaka', 'Sidan går inte att nå just nu. Prova igen om en stund.');
    const headers = new Headers(HEADERS);
    headers.set('content-type', res.headers.get('content-type') ?? 'application/octet-stream');
    // Webbläsaren frågar alltid efter en ny version av service workern, annars dröjer uppdateringar.
    headers.set('cache-control', url.pathname === '/sw.js' ? 'no-cache' : 'public, max-age=300');
    return new Response(res.body, { status: 200, headers });
  },
};
