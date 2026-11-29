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
