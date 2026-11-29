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
