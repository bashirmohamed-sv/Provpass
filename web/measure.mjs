// Ligger på alla sidor på webbplatsen: mätningen, frågan om kakor och "Logga in" i sidhuvudet.
// Ren JavaScript utan React, så att den fungerar även på förstasidan. Spelet använder den genom web/track.ts.
// Vad som mäts och vad som aldrig skickas står i server/measure.mjs och på integritetssidan.

/** Var valet sparas: { val: 'ja' | 'nej', at: ms }. Efter ett år (ja) eller ett halvår (nej) frågar vi igen. */
export const CONSENT_KEY = 'klyftig.kakor.v1';
/** Den som är inloggad på enheten (web/sync.ts). */
export const ACCOUNT_KEY = 'klyftig.konto.v1';

export const CONSENT = {
  title: 'Får vi använda kakor för att räkna besök?',
  text: 'Då ser vi vad som fungerar och vad vi behöver göra bättre. Dina svar och din mejladress skickas aldrig vidare.',
  more: 'Läs mer',
  yes: 'Ja, det är okej',
  no: 'Nej tack',
};

export const CONSENT_CSS = `
.kakor{position:fixed;z-index:40;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:480px;margin:0 auto;background:var(--surface);color:var(--ink);border:1.5px solid var(--border);border-radius:18px;padding:16px 18px;box-shadow:0 8px 30px rgb(0 0 0/.18);font-size:.9375rem;line-height:1.45}
.kakor h2{font-size:1.0625rem;line-height:1.3;margin:0 0 4px;letter-spacing:0;font-weight:800}
.kakor p{margin:0}
.kakor a{color:var(--accent-text);font-weight:700;display:inline-block;padding:2px 0}
.kakor div{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.kakor button{font:inherit;font-weight:750;color:var(--ink);background:var(--surface);border:1.5px solid var(--border);border-radius:12px;min-height:46px;padding:8px 10px;cursor:pointer}
.kakor button:hover{border-color:var(--accent);background:var(--accent-soft)}
body.focused .kakor{display:none}
@media(min-width:760px){.kakor{left:auto;right:20px;bottom:20px;margin:0}}
@media print{.kakor{display:none}}
`;

/** Körs i webbläsaren. Texten blir en del av sidan, så den får bara använda det som skickas in. */
function client(consentKey, accountKey, t) {
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
  const live = location.hostname === 'klyftig.app' || location.hostname === 'localhost';
  // klyftig.app/#raknas-inte: ägaren och testare kan stänga av räkningen på sin egen enhet.
  if (location.hash === '#raknas-inte') try { localStorage.setItem('klyftig.raknas-inte', '1'); } catch { /* lagring är inte tillgänglig */ }
  const off = () => { try { return !live || !!localStorage.getItem('klyftig.raknas-inte'); } catch { return !live; } };
  const choice = () => {
    const c = get(consentKey);
    return c && Date.now() - c.at < (c.val === 'ja' ? 365 : 182) * 86400000 ? c.val : null;
  };
  const m = (event, props) => {
    if (off()) return;
    const body = JSON.stringify({ event, path: location.pathname, account: !!get(accountKey), props, from: event === '$pageview' && document.referrer && new URL(document.referrer).hostname !== location.hostname ? new URL(document.referrer).hostname : undefined });
    try { fetch('/api/m', { method: 'POST', body, keepalive: true }).catch(() => {}); } catch { /* mätningen får aldrig störa spelet */ }
  };
  const close = () => { const el = document.querySelector('.kakor'); if (el) el.remove(); };
  const choose = (val) => {
    try { localStorage.setItem(consentKey, JSON.stringify({ val, at: Date.now() })); } catch { /* lagring är inte tillgänglig */ }
    close();
    m('kakor', { val });
  };
  /** Frågar bara den som har spelat, och bara om hen inte redan har svarat. */
  const ask = () => {
    const p = get('provpass.player.v1');
    if (off() || choice() || !p || !(p.trialDone || p.xp > 0) || document.querySelector('.kakor')) return;
    const box = document.createElement('section');
    box.className = 'kakor';
    box.setAttribute('aria-label', 'Kakor');
    const h = document.createElement('h2');
    h.textContent = t.title;
    const text = document.createElement('p');
    text.append(t.text + ' ');
    const more = document.createElement('a');
    more.href = 'integritet.html';
    more.textContent = t.more;
    text.append(more);
    const row = document.createElement('div');
    for (const [val, label] of [['nej', t.no], ['ja', t.yes]]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', () => choose(val));
      row.append(b);
    }
    box.append(h, text, row);
    document.body.append(box);
  };
  /** Sidhuvudet visar "Mitt konto" för den som är inloggad. */
  const head = () => {
    const on = !!get(accountKey);
    for (const a of document.querySelectorAll('.site-konto')) {
      a.classList.toggle('on', on);
      a.querySelector('span').textContent = on ? 'Mitt konto' : 'Logga in';
    }
  };
  window.klyftig = { m, ask, close, choice, choose, head };
  const start = () => {
    head();
    const utm = {};
    for (const [k, v] of new URLSearchParams(location.search)) if (k.indexOf('utm_') === 0) utm[k] = v;
    m('$pageview', utm);
    // Spelet frågar själv, när spelaren är på startsidan.
    if (!document.getElementById('root')) ask();
    for (const b of document.querySelectorAll('[data-kakor]')) {
      const show = () => { const c = choice(); b.textContent = c === 'ja' ? 'Du har sagt ja. Ändra till nej' : c === 'nej' ? 'Du har sagt nej. Ändra till ja' : 'Du har inte valt än. Säg ja'; };
      b.hidden = false;
      show();
      b.addEventListener('click', () => { choose(choice() === 'ja' ? 'nej' : 'ja'); show(); });
    }
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start);
  else start();
}

export const SITE_SCRIPT = `(${client})(${JSON.stringify(CONSENT_KEY)},${JSON.stringify(ACCOUNT_KEY)},${JSON.stringify(CONSENT)});`;
