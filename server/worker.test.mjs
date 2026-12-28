import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';

const HOME = 'klyftig.app';
const OLD_ORIGIN = 'https://bashirmohamed-sv.github.io';

const call = (url, init, up) => worker.fetch(new Request(url, init), {}, {}, up ?? (async () => { throw new Error('ska inte hämtas'); }));

test('andra adresser skickas till huvudadressen med samma sida', async () => {
  for (const host of ['klyftigast.se', 'www.klyftigast.se', `www.${HOME}`]) {
    const r = await call(`https://${host}/spela.html?a=1`);
    assert.equal(r.status, 301);
    assert.equal(r.headers.get('location'), `https://${HOME}/spela.html?a=1`);
  }
});

test('sidor hämtas från den publicerade webbplatsen och får rätt huvuden', async () => {
  let asked;
  const r = await call(`https://${HOME}/sw.js?x=1`, {}, async (u) => { asked = u; return new Response('kod', { headers: { 'content-type': 'text/javascript', 'set-cookie': 'a=b' } }); });
  assert.equal(asked, `${OLD_ORIGIN}/Provpass/sw.js`);
  assert.equal(r.headers.get('cache-control'), 'no-cache');
  assert.equal(r.headers.get('content-type'), 'text/javascript');
  assert.equal(r.headers.get('set-cookie'), null);
  assert.equal(await r.text(), 'kod');
});

test('det går inte att lura servern att hämta från en annan plats', async () => {
  for (const path of ['/../../annan/sida', '/%2e%2e/%2e%2e/annan', '//ond.se/x', '/@ond.se/']) {
    let asked = '';
    await call(`https://${HOME}${path}`, {}, async (u) => { asked = u; return new Response('x'); });
    assert.ok(new URL(asked).href.startsWith(`${OLD_ORIGIN}/Provpass/`), `${path} → ${asked}`);
  }
});

test('fel: okänd sida, avbrott och fel metod', async () => {
  assert.equal((await call(`https://${HOME}/finns-inte`, {}, async () => new Response('', { status: 404 }))).status, 404);
  assert.equal((await call(`https://${HOME}/`, {}, async () => new Response('', { status: 500 }))).status, 502);
  assert.equal((await call(`https://${HOME}/`, {}, async () => { throw new Error('nere'); })).status, 502);
  assert.equal((await call(`https://${HOME}/`, { method: 'POST' })).status, 405);
});

test('flytten: bara den gamla adressen får läsa svaret', async () => {
  const r = await call(`https://${HOME}/flytt.json`);
  assert.deepEqual(await r.json(), { klyftig: true });
  assert.equal(r.headers.get('access-control-allow-origin'), OLD_ORIGIN);
});
