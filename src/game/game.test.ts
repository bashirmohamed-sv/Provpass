import assert from 'node:assert/strict';
import { test } from 'node:test';
import { colorOf, contrast, CONTRAST_PAIRS, DARK, LIGHT } from './theme';

for (const [name, palette] of [['ljust', LIGHT], ['mörkt', DARK]] as const) {
  test(`färgkontrast i ${name} läge uppfyller WCAG 2.2`, () => {
    const failures = CONTRAST_PAIRS.map(([fg, bg, min]) => ({ fg, bg, min, c: contrast(colorOf(palette, fg), colorOf(palette, bg)) }))
      .filter((x) => x.c < x.min)
      .map((x) => `${x.fg} på ${x.bg}: ${x.c.toFixed(2)}:1 (krav ${x.min}:1)`);
    assert.deepEqual(failures, []);
  });
}

test('kontrastformeln stämmer med kända värden', () => {
  assert.equal(contrast('#000000', '#FFFFFF').toFixed(1), '21.0');
  assert.equal(contrast('#FFFFFF', '#FFFFFF').toFixed(1), '1.0');
});

import { dayLabel } from './copy';
test('datum i arkivet skrivs på svenska', () => {
  assert.equal(dayLabel('2026-12-04'), 'fredag 4 december');
  assert.equal(dayLabel('2026-11-29'), 'söndag 29 november');
});

import { mapFills } from './chartLayout';
for (const [name, palette] of [['ljust', LIGHT], ['mörkt', DARK]] as const) {
  test(`kartor (${name} läge): texten syns på alla färgklasser och klasserna går att skilja åt`, () => {
    const fills = mapFills(palette);
    for (const f of fills) assert.ok(contrast(f.text, f.fill) >= 4.5, `text ${f.text} på ${f.fill}: ${contrast(f.text, f.fill).toFixed(2)}`);
    for (let i = 1; i < fills.length; i++) {
      const c = contrast(fills[i - 1].fill, fills[i].fill);
      assert.ok(c >= 1.3, `klass ${i - 1} och ${i} är för lika (${c.toFixed(2)})`);
    }
  });
}

import { mapRegions } from '../core';
import { layoutChart as layoutAny } from './chartLayout';
import charts from '../content/charts.json';
test('kartor: varje kommun har plats för sitt namn och allt ritas inom bilden', () => {
  const maps = (charts as { kind: string }[]).filter((c) => c.kind === 'map') as Parameters<typeof mapRegions>[0][];
  assert.ok(maps.length >= 3);
  for (const m of maps) {
    for (const r of mapRegions(m)) assert.ok(r.label.run >= 2, `${m.id}: ${r.name} har för smal rad för namnet`);
    const l = layoutAny(m);
    for (const s of l.shapes) {
      if (s.t === 'text') assert.ok(s.x > 20 && s.x < l.width - 20 && s.y > 0 && s.y < l.height, `${m.id}: text utanför: ${s.text}`);
    }
    assert.equal(l.shapes.filter((s) => s.t === 'text').length, m.regions.length * 2);
    assert.ok(l.description?.includes('gränsar till'));
  }
});

import { initialState as freshState, parseState as readState, type AnswerRecord as Rec } from '../core';
import { ALL_ITEMS } from './content';
import { applyStrategy, cardFor, STRATEGY_CARDS } from './strategy';
test('strategikort: tre fel av samma typ låser upp kortet en gång', () => {
  const ordItems = ALL_ITEMS.filter((i) => i.delprov === 'ORD').slice(0, 4);
  const rec = (id: string, correct: boolean): Rec => ({ itemId: id, delprov: 'ORD', correct, timeMs: 5000, timedOut: false, at: 0 });
  const a = applyStrategy(freshState(), [rec(ordItems[0].id, false), rec(ordItems[1].id, true), rec(ordItems[2].id, false)]);
  assert.equal(a.unlocked.length, 0);
  assert.equal(a.state.strategy.errors.ord, 2);
  const b = applyStrategy(a.state, [rec(ordItems[3].id, false)]);
  assert.deepEqual(b.unlocked.map((c) => c.id), ['ord']);
  const c = applyStrategy(b.state, [rec(ordItems[0].id, false)]);
  assert.equal(c.unlocked.length, 0);
  assert.deepEqual(c.state.strategy.unlocked, ['ord']);
});
test('strategikort: ämneskort före delprovets kort, och varje del har ett kort', () => {
  const karta = ALL_ITEMS.find((i) => i.tags.includes('karta'))!;
  assert.equal(cardFor(karta)?.id, 'dtk-karta');
  for (const d of ['ORD', 'KVA', 'MEK', 'XYZ', 'LÄS', 'NOG', 'ELF', 'DTK']) {
    assert.ok(STRATEGY_CARDS.some((c) => c.delprov === d && !c.tag), d);
  }
  // Under en minut att läsa: högst cirka 90 ord.
  for (const c of STRATEGY_CARDS) assert.ok(c.text.split(/\s+/).length <= 90, c.id);
  // Varje ämneskort ska ha minst en uppgift.
  for (const c of STRATEGY_CARDS.filter((x) => x.tag)) assert.ok(ALL_ITEMS.some((i) => i.delprov === c.delprov && i.tags.includes(c.tag!)), c.id);
});
test('äldre sparning utan strategikort läses in', () => {
  const s = readState(JSON.stringify({ version: 1 }));
  assert.deepEqual(s.strategy, { errors: {}, unlocked: [] });
});

import { resultHeadline } from './copy';
test('resultatrubriken säger bara fullträff när allt var rätt', () => {
  const base = { stars: 3 as const, total: 10, xp: 0, bestCombo: 0, allWithinPace: true };
  assert.match(resultHeadline({ ...base, correct: 10 } as never), /Fullträff/);
  assert.doesNotMatch(resultHeadline({ ...base, correct: 8 } as never), /Fullträff/);
});
