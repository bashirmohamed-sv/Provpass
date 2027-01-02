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

import mcItems from '../content/mc.json';
/** Omgången på provets nivå (2027-01-03) ligger sist och har egna tester längre ned. Äldre omgångar granskas utan den. */
const EXAM_ROUND = '2027-01-03';
const isOlder = (i: { since?: string }) => (i.since ?? '') < EXAM_ROUND;
test('diagram: etiketterna under staplar och linjer får plats bredvid varandra', () => {
  // Ungefärlig textbredd i px vid 12 px text (ungefär 0,55 × storleken per tecken i ett vanligt typsnitt).
  const width = (text: string) => text.length * 12 * 0.55;
  const xy = (charts as { kind: string }[]).filter((c) => c.kind === 'bar' || c.kind === 'line') as Parameters<typeof layoutAny>[0][];
  for (const c of xy) {
    const l = layoutAny(c);
    const labels = l.shapes.filter((s) => s.t === 'text' && s.y === l.height - 8) as { x: number; text: string }[];
    for (let i = 1; i < labels.length; i++) {
      const gap = labels[i].x - labels[i - 1].x;
      assert.ok(gap >= (width(labels[i].text) + width(labels[i - 1].text)) / 2 + 4, `${c.id}: "${labels[i - 1].text}" och "${labels[i].text}" krockar`);
    }
  }
});

test('diagram: en ensam linje skär inte genom värdena', () => {
  type Shape = ReturnType<typeof layoutAny>['shapes'][number];
  const single = (charts as unknown as { id: string; kind: string; series?: unknown[] }[]).filter((c) => c.kind === 'line' && c.series!.length === 1);
  assert.ok(single.length >= 3);
  for (const c of single) {
    const { shapes } = layoutAny(c as unknown as Parameters<typeof layoutAny>[0]);
    const { points } = shapes.find((s) => s.t === 'path') as Extract<Shape, { t: 'path' }>;
    const labels = shapes.filter((s) => s.t === 'text' && s.bold) as Extract<Shape, { t: 'text' }>[];
    assert.equal(labels.length, points.length);
    // Mitten av varje siffertext ska ligga fri från linjen (ungefärlig teckenbredd 0,55 × storleken).
    for (const l of labels) for (let i = 1; i < points.length; i++) {
      const [[x1, y1], [x2, y2]] = [points[i - 1], points[i]];
      for (let x = Math.max(x1, l.x - l.text.length * 3.3 + 2); x <= Math.min(x2, l.x + l.text.length * 3.3 - 2); x += 0.5) {
        const yy = y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
        assert.ok(yy > l.y - 2 || yy < l.y - 9, `${c.id}: linjen skär genom "${l.text}"`);
      }
    }
  }
});

test('diagram: varje diagram har frågor, och ett diagrams frågor har samma startdatum', () => {
  const dtk = (mcItems as { delprov: string; chartId?: string; since?: string }[]).filter((m) => m.delprov === 'DTK');
  for (const c of charts as { id: string }[]) {
    const qs = dtk.filter((m) => m.chartId === c.id);
    assert.ok(qs.length >= 3, `${c.id} har bara ${qs.length} frågor`);
    assert.equal(new Set(qs.map((q) => q.since ?? '')).size, 1, `${c.id}: frågorna har olika startdatum`);
  }
});

import { initialState, progressLines, type ProgressLine } from '../core';
import { progressSummary } from './copy';
import { layoutProgress, PROGRESS_CHART } from './progressLayout';

test('Din utveckling: meningen beskriver ändringen sakligt', () => {
  const base: ProgressLine = { delprov: 'ORD', points: [], trained: true, from: null, to: null, change: 0 };
  const pts = (n: number) => Array.from({ length: n }, (_, i) => ({ day: '2026-12-01', index: i, rating: 1000 }));
  assert.equal(progressSummary({ ...base, trained: false }), 'Inte tränat än.');
  assert.equal(progressSummary(base), 'Inget sparat de senaste 30 dagarna.');
  assert.equal(progressSummary({ ...base, points: pts(1), from: 'Brons', to: 'Brons' }), 'Brons. Fler punkter kommer när du spelar fler dagar.');
  assert.equal(progressSummary({ ...base, points: pts(2), from: 'Brons', to: 'Silver', change: 60 }), 'Silver, upp från Brons.');
  assert.equal(progressSummary({ ...base, points: pts(2), from: 'Silver', to: 'Brons', change: -40 }), 'Brons, ner från Silver.');
  assert.equal(progressSummary({ ...base, points: pts(2), from: 'Brons', to: 'Brons', change: 20 }), 'Brons, på väg uppåt.');
  assert.equal(progressSummary({ ...base, points: pts(2), from: 'Brons', to: 'Brons', change: 5 }), 'Brons, ungefär som i början.');
});

for (const [name, palette] of [['ljust', LIGHT], ['mörkt', DARK]] as const) {
  test(`Din utveckling (${name} läge): diagrammet håller sig inom ramen och visar nivånamn`, () => {
    const now = new Date('2026-12-01T12:00:00').getTime();
    const s = { ...initialState(), answered: { ...initialState().answered, ORD: 30 }, history: { '2026-11-03': { ORD: 960 }, '2026-11-20': { ORD: 1120 }, '2026-12-01': { ORD: 1290 } } };
    for (const line of [progressLines(s, now)[0], { ...progressLines(s, now)[0], points: [{ day: '2026-12-01', index: 29, rating: 1200 }] }]) {
      const l = layoutProgress(line, palette);
      assert.equal(l.width, PROGRESS_CHART.width);
      for (const sh of l.shapes) {
        if (sh.t === 'circle') assert.ok(sh.cx >= 0 && sh.cx <= l.width && sh.cy >= 0 && sh.cy <= l.height, 'punkt utanför');
        if (sh.t === 'text') {
          assert.ok(sh.size >= 12, 'för liten text');
          assert.ok(sh.y > sh.size - 2 && sh.y <= l.height, `text utanför: ${sh.text} ${sh.y}`);
        }
      }
      const names = l.shapes.filter((sh) => sh.t === 'text').map((sh) => (sh as { text: string }).text);
      assert.ok(names.some((n) => ['Brons', 'Silver', 'Guld', 'Nybörjare'].includes(n)), 'nivånamn saknas: ' + names);
      // Nivånamnen får inte krocka med varandra.
      const ys = l.shapes.filter((sh) => sh.t === 'text' && sh.anchor === 'end' && sh.text !== 'I dag').map((sh) => (sh as { y: number }).y).sort((a, b) => a - b);
      for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= 12, 'nivånamn krockar');
    }
  });
}

test('meningar med luckor: tillräckligt många, med två luckor ibland, utan dubbletter', () => {
  const mek = ALL_ITEMS.filter((i) => i.delprov === 'MEK' && isOlder(i)) as { prompt: string; options: string[]; since?: string }[];
  assert.ok(mek.length >= 198, `bara ${mek.length}`);
  const two = mek.filter((m) => (m.prompt.match(/___/g) ?? []).length === 2);
  assert.ok(two.length >= 54, `bara ${two.length} med två luckor`);
  assert.equal(new Set(mek.map((m) => m.prompt)).size, mek.length);
  // Varje alternativ har lika många delar som meningen har luckor.
  for (const m of mek) {
    const blanks = (m.prompt.match(/___/g) ?? []).length;
    for (const o of m.options) assert.equal(o.split(' – ').length, blanks, m.prompt);
  }
  // Nya meningar (från 2026-12-09) ska inte komma i gamla dagspussel.
  assert.equal(mek.filter((m) => m.since === '2026-12-10').length, 40);
  // Meningarna från 2026-12-16 ligger sist, så att äldre id:n inte flyttas.
  const fresh = mek.filter((m) => m.since === '2026-12-16');
  assert.equal(fresh.length, 40);
  // Omgången ligger i ett sammanhängande block; senare omgångar läggs efter.
  const start = mek.indexOf(fresh[0]);
  assert.deepEqual(mek.slice(start, start + 40), fresh);
  assert.equal(fresh.filter((m) => (m.prompt.match(/___/g) ?? []).length === 2).length, 14);
  // Meningarna från 2026-12-24 ligger sist och efter omgången 2026-12-16.
  const newest = mek.filter((m) => m.since === '2026-12-24');
  assert.equal(newest.length, 40);
  assert.deepEqual(mek.slice(-40), newest);
  assert.ok(mek.indexOf(newest[0]) >= start + 40);
  assert.equal(newest.filter((m) => (m.prompt.match(/___/g) ?? []).length === 2).length, 14);
  // Alla fyra alternativ är olika.
  for (const m of mek) assert.equal(new Set(m.options).size, m.options.length, m.prompt);
});

test('ordfrågor: tillräckligt många, unika ord och fem olika alternativ', () => {
  const ord = ALL_ITEMS.filter((i) => i.delprov === 'ORD') as { id: string; word: string; options: string[]; answer: number; since?: string }[];
  assert.ok(ord.length >= 476, `bara ${ord.length}`);
  assert.equal(new Set(ord.map((o) => o.word)).size, ord.length);
  for (const o of ord) {
    assert.equal(o.options.length, 5, o.word);
    assert.equal(new Set(o.options.map((x) => x.toLowerCase())).size, 5, o.word);
    assert.ok(!o.options.some((x) => x.toLowerCase() === o.word.toLowerCase()), o.word);
  }
  // De 80 nya orden ligger sist, så att äldre id:n (och gamla dagspussel) inte flyttas.
  const fresh = ord.filter((o) => o.since === '2026-12-11');
  assert.equal(fresh.length, 80);
  // Omgången 2026-12-11 ligger direkt före omgången 2026-12-19.
  const start = ord.findIndex((o) => o.since === '2026-12-11');
  assert.deepEqual(fresh.map((o) => o.id), ord.slice(start, start + 80).map((o) => o.id));
});

test('ordfrågor: 80 nya ord från 2026-12-19 ligger sist och har rimliga alternativ', () => {
  const ord = ALL_ITEMS.filter((i) => i.delprov === 'ORD') as { id: string; word: string; options: string[]; answer: number; since?: string }[];
  assert.ok(ord.length >= 476, `bara ${ord.length}`);
  const fresh = ord.filter((o) => o.since === '2026-12-19');
  assert.equal(fresh.length, 80);
  // Omgången 2026-12-19 ligger direkt före omgången 2026-12-27.
  const start = ord.findIndex((o) => o.since === '2026-12-19');
  assert.deepEqual(fresh.map((o) => o.id), ord.slice(start, start + 80).map((o) => o.id));
  for (const o of fresh) {
    assert.equal(o.options.length, 5, o.word);
    assert.ok(o.answer >= 0 && o.answer < 5, o.word);
    assert.ok(o.options.every((x) => x.trim().length > 0), o.word);
  }
});

test('ordfrågor: 80 nya ord från 2026-12-27 ligger sist, med unika ord och fem olika alternativ', () => {
  const ord = ALL_ITEMS.filter((i) => i.delprov === 'ORD' && !i.exam) as { id: string; word: string; options: string[]; answer: number; explanation: string; since?: string }[];
  assert.ok(ord.length >= 556, `bara ${ord.length}`);
  const fresh = ord.filter((o) => o.since === '2026-12-27');
  assert.equal(fresh.length, 80);
  assert.deepEqual(fresh.map((o) => o.id), ord.slice(-80).map((o) => o.id));
  // Inget nytt ord finns sedan tidigare.
  const older = new Set(ord.filter((o) => o.since !== '2026-12-27').map((o) => o.word));
  for (const o of fresh) {
    assert.ok(!older.has(o.word), o.word);
    assert.equal(new Set(o.options.map((x) => x.toLowerCase())).size, 5, o.word);
    assert.ok(o.explanation.includes(o.options[o.answer]), o.word);
  }
});

test('ordfrågor: rätt svar går inte att gissa på längden', () => {
  const ord = ALL_ITEMS.filter((i) => i.delprov === 'ORD') as { options: string[]; answer: number }[];
  // Hur ofta det längsta, näst längsta ... alternativet är rätt. Slumpen ger 20 % på varje plats.
  const share = [0, 0, 0, 0, 0];
  for (const o of ord) {
    const own = o.options[o.answer].length;
    const others = o.options.filter((_, i) => i !== o.answer).map((x) => x.length);
    const longer = others.filter((n) => n > own).length;
    const same = others.filter((n) => n === own).length;
    for (let k = 0; k <= same; k++) share[longer + k] += 1 / (same + 1) / ord.length;
  }
  assert.ok(share[0] <= 0.25, `rätt svar är längst i ${Math.round(share[0] * 100)} %`);
  share.forEach((x, i) => assert.ok(x <= 0.36, `rätt svar är nummer ${i + 1} i längd i ${Math.round(x * 100)} %`));
});

test('svenska lästexter: tillräckligt många, tre frågor per text, nya texter sist', () => {
  const las = ALL_ITEMS.filter((i) => i.delprov === 'LÄS' && isOlder(i)) as { id: string; passageId?: string; options: string[]; answer: number; since?: string }[];
  assert.ok(las.length >= 72, `bara ${las.length}`);
  const perText = new Map<string, number>();
  for (const e of las) perText.set(e.passageId!, (perText.get(e.passageId!) ?? 0) + 1);
  assert.ok(perText.size >= 24, `bara ${perText.size} texter`);
  for (const [id, n] of perText) assert.equal(n, 3, id);
  // De 18 frågorna från 2026-12-13 (6 texter) ligger i följd direkt före omgången 2026-12-18,
  // så att äldre id:n och gamla dagspussel inte flyttas.
  const fresh = las.filter((e) => e.since === '2026-12-13');
  assert.equal(fresh.length, 18);
  const start = las.findIndex((e) => e.since === '2026-12-13');
  assert.deepEqual(fresh.map((e) => e.id), las.slice(start, start + 18).map((e) => e.id));
  assert.equal(las[start + 18]?.since, '2026-12-18');
  // Rätt svar ska inte oftast vara det längsta alternativet.
  const longest = fresh.filter((e) => e.options[e.answer].length >= Math.max(...e.options.map((o) => o.length))).length;
  assert.ok(longest <= 18 * 0.4, `rätt svar längst i ${longest} av 18`);
});

test('svenska lästexter: omgången 2026-12-18 ligger i följd och har 6 texter med 3 frågor', () => {
  const las = ALL_ITEMS.filter((i) => i.delprov === 'LÄS' && isOlder(i)) as { id: string; passageId?: string; options: string[]; answer: number; since?: string }[];
  assert.ok(las.length >= 90, `bara ${las.length}`);
  assert.ok(new Set(las.map((e) => e.passageId)).size >= 30);
  const fresh = las.filter((e) => e.since === '2026-12-18');
  assert.equal(fresh.length, 18);
  assert.equal(new Set(fresh.map((e) => e.passageId)).size, 6);
  // Senare omgångar får läggas efter, men de här 18 ska ligga i följd.
  const start = las.findIndex((e) => e.since === '2026-12-18');
  assert.deepEqual(fresh.map((e) => e.id), las.slice(start, start + 18).map((e) => e.id));
  // Rätt svar får vara det längsta alternativet i högst 4 av 18 frågor, och alla alternativ ska vara olika.
  const longest = fresh.filter((e) => e.options[e.answer].length >= Math.max(...e.options.map((o) => o.length))).length;
  assert.ok(longest <= 4, `rätt svar längst i ${longest} av 18`);
  for (const e of fresh) assert.equal(new Set(e.options).size, 4, e.id);
});

test('svenska lästexter: omgången 2026-12-26 ligger sist och har 6 texter med 3 frågor', () => {
  const las = ALL_ITEMS.filter((i) => i.delprov === 'LÄS' && isOlder(i)) as { id: string; passageId?: string; options: string[]; answer: number; since?: string }[];
  assert.ok(las.length >= 108, `bara ${las.length}`);
  assert.ok(new Set(las.map((e) => e.passageId)).size >= 36);
  const fresh = las.filter((e) => e.since === '2026-12-26');
  assert.equal(fresh.length, 18);
  assert.equal(new Set(fresh.map((e) => e.passageId)).size, 6);
  assert.deepEqual(fresh.map((e) => e.id), las.slice(-18).map((e) => e.id));
  // Rätt svar får vara det längsta alternativet i högst 4 av 18 frågor, och alla alternativ ska vara olika.
  const longest = fresh.filter((e) => e.options[e.answer].length >= Math.max(...e.options.map((o) => o.length))).length;
  assert.ok(longest <= 4, `rätt svar längst i ${longest} av 18`);
  for (const e of fresh) assert.equal(new Set(e.options).size, 4, e.id);
  // Rätt svar ska inte hamna på samma plats i mer än hälften av frågorna.
  const pos = [0, 0, 0, 0];
  for (const e of fresh) pos[e.answer]++;
  assert.ok(Math.max(...pos) <= 9, JSON.stringify(pos));
});

test('engelska lästexter: tillräckligt många, tre frågor per text, nya texter sist', () => {
  const elf = ALL_ITEMS.filter((i) => i.delprov === 'ELF' && isOlder(i)) as { id: string; passageId?: string; options: string[]; answer: number; since?: string }[];
  assert.ok(elf.length >= 72, `bara ${elf.length}`);
  const perText = new Map<string, number>();
  for (const e of elf) perText.set(e.passageId!, (perText.get(e.passageId!) ?? 0) + 1);
  assert.ok(perText.size >= 24, `bara ${perText.size} texter`);
  for (const [id, n] of perText) assert.equal(n, 3, id);
  // De 18 frågorna från 2026-12-12 (6 texter) ligger i följd direkt före den senare omgången (2026-12-17),
  // så att äldre id:n och gamla dagspussel inte flyttas.
  const fresh = elf.filter((e) => e.since === '2026-12-12');
  assert.equal(fresh.length, 18);
  const start = elf.findIndex((e) => e.since === '2026-12-12');
  assert.deepEqual(fresh.map((e) => e.id), elf.slice(start, start + 18).map((e) => e.id));
  assert.equal(elf[start + 18]?.since, '2026-12-17');
  // Rätt svar ska inte oftast vara det längsta alternativet.
  const longest = fresh.filter((e) => e.options[e.answer].length >= Math.max(...e.options.map((o) => o.length))).length;
  assert.ok(longest <= 18 * 0.4, `rätt svar längst i ${longest} av 18`);
});

test('engelska lästexter: omgången 2026-12-17 ligger i följd och har 6 texter med 3 frågor', () => {
  const elf = ALL_ITEMS.filter((i) => i.delprov === 'ELF' && isOlder(i)) as { id: string; passageId?: string; options: string[]; answer: number; since?: string }[];
  assert.ok(elf.length >= 90, `bara ${elf.length}`);
  assert.ok(new Set(elf.map((e) => e.passageId)).size >= 30);
  const fresh = elf.filter((e) => e.since === '2026-12-17');
  assert.equal(fresh.length, 18);
  assert.equal(new Set(fresh.map((e) => e.passageId)).size, 6);
  // Senare omgångar får läggas efter, men de här 18 ska ligga i följd.
  const start = elf.findIndex((e) => e.since === '2026-12-17');
  assert.deepEqual(fresh.map((e) => e.id), elf.slice(start, start + 18).map((e) => e.id));
  // Rätt svar ska inte oftast vara det längsta alternativet, och alla alternativ ska vara olika.
  const longest = fresh.filter((e) => e.options[e.answer].length >= Math.max(...e.options.map((o) => o.length))).length;
  assert.ok(longest <= 18 * 0.25, `rätt svar längst i ${longest} av 18`);
  for (const e of fresh) assert.equal(new Set(e.options).size, 4, e.id);
});

test('engelska lästexter: omgången 2026-12-25 ligger sist och har 6 texter med 3 frågor', () => {
  const elf = ALL_ITEMS.filter((i) => i.delprov === 'ELF' && isOlder(i)) as { id: string; passageId?: string; options: string[]; answer: number; since?: string }[];
  assert.ok(elf.length >= 108, `bara ${elf.length}`);
  assert.ok(new Set(elf.map((e) => e.passageId)).size >= 36);
  const fresh = elf.filter((e) => e.since === '2026-12-25');
  assert.equal(fresh.length, 18);
  assert.equal(new Set(fresh.map((e) => e.passageId)).size, 6);
  assert.deepEqual(fresh.map((e) => e.id), elf.slice(-18).map((e) => e.id));
  // Rätt svar får vara det längsta alternativet i högst 4 av 18 frågor, och alla alternativ ska vara olika.
  const longest = fresh.filter((e) => e.options[e.answer].length >= Math.max(...e.options.map((o) => o.length))).length;
  assert.ok(longest <= 4, `rätt svar längst i ${longest} av 18`);
  for (const e of fresh) assert.equal(new Set(e.options).size, 4, e.id);
  // Rätt svar ska inte hamna på samma plats i mer än hälften av frågorna.
  const pos = [0, 0, 0, 0];
  for (const e of fresh) pos[e.answer]++;
  assert.ok(Math.max(...pos) <= 9, JSON.stringify(pos));
});

test('diagram: tredje omgången (2026-12-14) ligger i ordning och har tydliga skillnader', () => {
  const all = charts as { id: string }[];
  const newIds = ['dtk-glass', 'dtk-simhall', 'dtk-matsal', 'dtk-kajak', 'dtk-sokande', 'dtk-vatten', 'dtk-karta-laddning', 'dtk-karta-solceller'];
  // Senare omgångar får läggas efter, men de här ska ligga i följd i samma ordning.
  const start = all.findIndex((c) => c.id === newIds[0]);
  assert.deepEqual(all.slice(start, start + newIds.length).map((c) => c.id), newIds);
  const dtk = (mcItems as { id: string; delprov: string; since?: string; tags: string[]; options: string[] }[]).filter((m) => m.delprov === 'DTK');
  const fresh = dtk.filter((m) => m.since === '2026-12-14');
  assert.ok(fresh.length >= 35, `bara ${fresh.length} nya frågor`);
  assert.ok(dtk.length >= 115);
  // Frågorna ligger före alla senare omgångar, så att äldre id:n inte flyttas.
  const upTo = dtk.filter((m) => (m.since ?? '') <= '2026-12-14');
  assert.deepEqual(dtk.slice(0, upTo.length).map((m) => m.id), upTo.map((m) => m.id));
  assert.deepEqual(upTo.slice(-fresh.length).map((m) => m.id), fresh.map((m) => m.id));
  // Summor av heltal ska inte ha decimala alternativ.
  for (const m of fresh.filter((x) => x.tags.includes('summa'))) assert.ok(m.options.every((o) => !o.includes(',')), `${m.id}: ${m.options.join(' / ')}`);
});

test('diagram: fjärde omgången (2026-12-22) ligger sist och har de nya frågetyperna', () => {
  const dtkCharts = new Set((mcItems as { chartId?: string; since?: string }[]).filter((m) => m.chartId && isOlder(m)).map((m) => m.chartId!));
  const all = charts as unknown as { id: string; categories?: string[]; series?: { name: string; values: number[] }[] }[];
  const old = all.filter((c) => dtkCharts.has(c.id));
  const newIds = ['dtk-atervinning', 'dtk-tidning', 'dtk-mottagning', 'dtk-byggen', 'dtk-museum', 'dtk-elpris', 'dtk-karta-elever', 'dtk-karta-fiber'];
  assert.deepEqual(old.slice(-newIds.length).map((c) => c.id), newIds);
  const dtk = (mcItems as { id: string; delprov: string; since?: string; chartId?: string; prompt: string; tags: string[]; options: string[]; answer: number }[]).filter((m) => m.delprov === 'DTK' && isOlder(m));
  const fresh = dtk.filter((m) => m.since === '2026-12-22');
  assert.equal(fresh.length, 47);
  assert.ok(dtk.length >= 160);
  assert.deepEqual(dtk.slice(-fresh.length).map((m) => m.id), fresh.map((m) => m.id));
  for (const [tag, n] of [['förändring', 3], ['antal', 6], ['jämförelse', 2]] as const) {
    assert.equal(fresh.filter((m) => m.tags.includes(tag)).length, n, tag);
  }
  for (const m of fresh.filter((x) => x.tags.includes('summa'))) assert.ok(m.options.every((o) => !o.includes(',')), m.id);
  // Räkna om några svar direkt ur diagrammet, utan generatorns hjälp.
  const answer = (chartId: string, tag: string) => {
    const m = fresh.find((x) => x.chartId === chartId && x.tags.includes(tag))!;
    return m.options[m.answer];
  };
  const chart = (id: string) => all.find((c) => c.id === id)!;
  const pris = chart('dtk-elpris');
  const p = pris.series![0].values;
  let drop = 1;
  for (let i = 2; i < p.length; i++) if (p[i - 1] - p[i] > p[drop - 1] - p[drop]) drop = i;
  assert.equal(answer('dtk-elpris', 'förändring'), `${pris.categories![drop - 1]} och ${pris.categories![drop]}`);
  assert.equal(answer('dtk-elpris', 'antal'), String(p.filter((v) => v < 50).length));
  const [papper, digitalt] = chart('dtk-tidning').series!.map((s) => s.values);
  assert.equal(answer('dtk-tidning', 'antal'), String(papper.filter((v, i) => v > digitalt[i]).length));
  // De två grannfrågorna på samma karta gäller olika kommuner, så att den ena förklaringen inte avslöjar nästa svar.
  for (const id of ['dtk-karta-elever', 'dtk-karta-fiber']) {
    const places = fresh.filter((m) => m.chartId === id && m.tags.includes('grannar')).map((m) => m.prompt.match(/till (\S+)\?/)![1]);
    assert.equal(new Set(places).size, 2, `${id}: ${places.join(', ')}`);
  }
});

test('Räcker informationen?: tredje omgången (2026-12-15) ligger sist och har alla fem svar', () => {
  const nog = ALL_ITEMS.filter((i) => i.delprov === 'NOG' && !i.exam) as { id: string; answer: number; tags: string[]; statements?: string[]; since?: string }[];
  const fresh = nog.filter((m) => m.since === '2026-12-15');
  assert.equal(fresh.length, 40);
  assert.ok(nog.length >= 140);
  // De nya uppgifterna ligger efter alla äldre (senare omgångar får läggas efter dem).
  const later = nog.filter((m) => (m.since ?? '') > '2026-12-15').length;
  assert.deepEqual(nog.slice(nog.length - later - fresh.length, nog.length - later).map((m) => m.id), fresh.map((m) => m.id));
  // Varje svar A–E förekommer lika ofta, och alla fyra nya mallar används.
  for (let a = 0; a < 5; a++) assert.equal(fresh.filter((m) => m.answer === a).length, 8, `svar ${'ABCDE'[a]}`);
  for (const name of ['biljetter', 'mynt', 'spara', 'kulor']) assert.ok(fresh.some((m) => m.tags.includes(name)), name);
  // Samma par av påståenden får inte finnas två gånger.
  const keys = nog.map((m) => `${m.tags.join(',')}|${m.statements?.join('|')}`);
  assert.equal(new Set(keys).size, keys.length);
});

test('Räcker informationen?: fjärde omgången (2026-12-23) ligger sist, har alla fem svar och fem nya mallar', () => {
  const nog = ALL_ITEMS.filter((i) => i.delprov === 'NOG' && !i.exam) as { id: string; answer: number; tags: string[]; statements?: string[]; explanation?: string; since?: string }[];
  const fresh = nog.filter((m) => m.since === '2026-12-23');
  assert.equal(fresh.length, 50);
  assert.ok(nog.length >= 190, `bara ${nog.length}`);
  assert.deepEqual(nog.slice(-fresh.length).map((m) => m.id), fresh.map((m) => m.id));
  for (let a = 0; a < 5; a++) assert.equal(fresh.filter((m) => m.answer === a).length, 10, `svar ${'ABCDE'[a]}`);
  // Ingen mall får ta över: varje mall ger mellan 5 och 12 uppgifter.
  for (const name of ['temperatur', 'tåg', 'bok', 'fotboll', 'siffror']) {
    const n = fresh.filter((m) => m.tags.includes(name)).length;
    assert.ok(n >= 5 && n <= 12, `${name}: ${n}`);
  }
  // Inga påståenden med "1 sidor" eller liknande.
  for (const m of fresh) for (const s of m.statements ?? []) assert.ok(!/\b1 (sidor|matcher|gånger)\b/.test(s), s);
  const keys = nog.map((m) => `${m.tags.join(',')}|${m.statements?.join('|')}`);
  assert.equal(new Set(keys).size, keys.length);
});

test('Matteproblem: tredje omgången (2026-12-20) ligger sist, har tio nya mallar och sprider rätt svar', () => {
  const xyz = ALL_ITEMS.filter((i) => i.delprov === 'XYZ' && !i.exam) as { id: string; prompt: string; options: string[]; answer: number; tags: string[]; since?: string }[];
  assert.ok(xyz.length >= 190, `bara ${xyz.length}`);
  const fresh = xyz.filter((m) => m.since === '2026-12-20');
  assert.equal(fresh.length, 56);
  // De nya uppgifterna ligger sist, så att äldre id:n och gamla dagspussel inte flyttas.
  assert.deepEqual(xyz.slice(-fresh.length).map((m) => m.id), fresh.map((m) => m.id));
  const tags = new Set(fresh.flatMap((m) => m.tags));
  for (const t of ['arbete tillsammans', 'blandning', 'ålder', 'kvadreringsregler', 'talföljder', 'andel', 'koordinatsystem', 'räta linjen', 'vinklar', 'volym']) assert.ok(tags.has(t), `mallen ${t} saknas`);
  // Fyra olika alternativ, och rätt svar står inte för ofta på samma plats (alla fyra platser används).
  for (const m of fresh) assert.equal(new Set(m.options).size, 4, m.id);
  const pos = [0, 0, 0, 0];
  for (const m of fresh) pos[m.answer]++;
  assert.ok(Math.max(...pos) <= fresh.length * 0.45, JSON.stringify(pos));
  assert.ok(pos.every((n) => n > 0), JSON.stringify(pos));
  // En talföljd som minskar ska inte beskrivas som att den ökar.
  for (const m of fresh.filter((x) => x.tags.includes('talföljder'))) assert.ok(!m.prompt.includes('ökar'), m.id);
});

test('Jämför storlekar: tredje omgången (2026-12-21) ligger sist, täcker alla mallar och har alla fyra svar', () => {
  const kva = ALL_ITEMS.filter((i) => i.delprov === 'KVA' && !i.exam) as { id: string; premise: string; quantityI: string; quantityII: string; answer: string; tags: string[]; since?: string }[];
  assert.ok(kva.length >= 285, `bara ${kva.length}`);
  const fresh = kva.filter((m) => m.since === '2026-12-21');
  assert.ok(fresh.length >= 75, `bara ${fresh.length} nya`);
  // De nya uppgifterna ligger sist, så att äldre id:n och gamla dagspussel inte flyttas.
  assert.deepEqual(kva.slice(-fresh.length).map((m) => m.id), fresh.map((m) => m.id));
  const tags = new Set(fresh.flatMap((m) => m.tags));
  for (const t of ['kvadreringsregler', 'absolutbelopp', 'hastighet', 'proportionalitet', 'ränta', 'potenser', 'vinklar', 'skala', 'andel', 'heltal', 'sannolikhet', 'funktioner', 'bråk']) assert.ok(tags.has(t), `mallen ${t} saknas`);
  // Alla fyra svar förekommer, och "informationen räcker inte" (D) är inte för ovanligt.
  for (const a of ['A', 'B', 'C', 'D']) assert.ok(fresh.filter((m) => m.answer === a).length >= fresh.length * 0.12, `svar ${a}`);
  // Ingen uppgift finns två gånger, och de två storheterna är aldrig samma text.
  const keys = kva.map((m) => `${m.premise}|${m.quantityI}|${m.quantityII}`);
  assert.equal(new Set(keys).size, keys.length);
  for (const m of fresh) assert.notEqual(m.quantityI, m.quantityII, m.id);
});

// ---------- Rättningar från granskningen 24 december 2026 ----------
import { nextPuzzleText } from './copy';
import { applyProgress, finishPass } from './dailyFlow';
import { parseState, summarize, type ChartSpec } from '../core';

test('svar i träning sparas direkt, och passet räknas inte dubbelt när det avslutas', () => {
  const item = ALL_ITEMS[0];
  const record = { itemId: item.id, delprov: item.delprov, correct: false, timeMs: 1000, timedOut: false, at: Date.now() };
  const start = parseState(null);
  const saved = applyProgress(start, { type: 'answer', item, record });
  assert.equal(saved.answered[item.delprov], 1);
  assert.ok(saved.reviews[item.id]);
  assert.equal(saved.dailyProgress, null);
  // Något annat har hänt under passet (t.ex. en streakfrys): det ska finnas kvar.
  const current = { ...saved, frozenDays: ['2026-12-20'] };
  const outcome = { kind: item.delprov, summary: summarize(item.delprov, [record]), records: [record], playerAfterAnswers: start, ratingBefore: start.rating };
  const result = finishPass(current, outcome);
  assert.equal(result.player.answered[item.delprov], 1);
  assert.deepEqual(result.player.frozenDays, ['2026-12-20']);
  assert.ok(result.player.xp > 0);
});

test('resultatskärmen säger att ett nytt pussel finns när klockan har passerat 06', () => {
  assert.match(nextPuzzleText('2026-12-23', new Date('2026-12-24T05:58:00').getTime()), /^Nytt pass om 2 min/);
  assert.equal(nextPuzzleText('2026-12-23', new Date('2026-12-24T06:03:00').getTime()), 'Ett nytt pass finns nu');
});

test('stapel- och linjediagram har en beskrivning med värden för skärmläsare', () => {
  for (const c of charts as unknown as ChartSpec[]) {
    for (const part of c.kind === 'multi' ? c.parts : [c]) {
      if (part.kind === 'table' || part.kind === 'grid') continue;
      assert.ok((layoutAny(part, LIGHT).description ?? '').length > 20, part.id);
    }
  }
});

test('inga datorutskrifter i texterna: "1x", "2^5", "är 1 miljoner" eller långa decimaler', () => {
  for (const i of ALL_ITEMS) {
    // Själva provfrågan står som på provet, till exempel "4000000 · 0,0000025". Våra egna ord granskas alltid.
    const text = i.exam ? JSON.stringify([i.explanation, i.tags]) : JSON.stringify(i);
    assert.doesNotMatch(text, /\^|\d,\d{5,}|\d antal |(^|[^\d,])1 (miljoner|gröna|fler )|[−+·] −/, i.id);
  }
});

import { clockText, verdictText } from './copy';
test('klockan visar tid kvar och sedan tid över provtakten', () => {
  assert.equal(clockText(18000).time, '0:18');
  assert.equal(clockText(100).time, '0:01');
  assert.equal(clockText(0).time, '+0:00');
  assert.equal(clockText(-65000).time, '+1:05');
  assert.equal(verdictText(true, true), 'Rätt, men långsamt.');
  assert.equal(verdictText(false, true), 'Inte riktigt.');
});

// ---- Appbutiker: ikoner och startbild (assets/, se app.json) ----
import { readFileSync } from 'node:fs';

/** Läser bredd, höjd och färgtyp (2 = RGB, 6 = RGBA) ur en PNG-fil. */
function pngInfo(buf: Buffer) {
  assert.equal(buf.subarray(1, 4).toString('ascii'), 'PNG');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colorType: buf[25] };
}

test('appens ikoner har rätt storlek, och app.json pekar på dem', () => {
  const app = JSON.parse(readFileSync('app.json', 'utf8')).expo;
  const icon = pngInfo(readFileSync(app.icon));
  assert.deepEqual(icon, { width: 1024, height: 1024, colorType: 2 }, 'App Store kräver 1024 px utan genomskinlighet');
  const fg = pngInfo(readFileSync(app.android.adaptiveIcon.foregroundImage));
  assert.deepEqual(fg, { width: 1024, height: 1024, colorType: 6 });
  assert.match(app.android.adaptiveIcon.backgroundColor, /^#[0-9A-F]{6}$/i);
  const splash = pngInfo(readFileSync(app.splash.image));
  assert.deepEqual(splash, { width: 1024, height: 1024, colorType: 6 });
  assert.equal(app.splash.backgroundColor, LIGHT.bg);
});

test('appens ikoner är ritade med samma ritning som webbens ikon (kör npm run icons om testet faller)', async () => {
  const path = '../../web/pwa.mjs'; // variabel, så att typkontrollen inte letar typer för .mjs
  const { APP_ASSETS, ACCENT, BG_LIGHT, BG_DARK, ICON_BG } = await import(path);
  assert.deepEqual([ACCENT, BG_LIGHT, BG_DARK], [LIGHT.accent, LIGHT.bg, DARK.bg]);
  assert.equal(JSON.parse(readFileSync('app.json', 'utf8')).expo.android.adaptiveIcon.backgroundColor, ICON_BG);
  for (const [name, draw] of Object.entries(APP_ASSETS) as [string, () => Buffer][]) {
    assert.ok(readFileSync(`assets/${name}`).equals(draw()), `assets/${name} stämmer inte med web/pwa.mjs`);
  }
});

import { DELPROV_INFO, PRIVACY_URL } from './copy';
test('länken till integritetssidan pekar på den publicerade sidan', () => {
  assert.equal(PRIVACY_URL, 'https://klyftig.app/integritet.html');
});

/** Texten i kodblocket under en rubrik i docs/BUTIK.md. */
function storeText(heading: string): string {
  const doc = readFileSync('docs/BUTIK.md', 'utf8');
  const start = doc.indexOf(`## ${heading}\n`);
  assert.ok(start >= 0, `rubriken "${heading}" saknas i docs/BUTIK.md`);
  const m = doc.slice(start).match(/```text\n([\s\S]*?)\n```/);
  assert.ok(m, `kodblock saknas under "${heading}"`);
  return m[1];
}

test('texterna för appbutikerna håller butikernas längdgränser', () => {
  assert.equal(storeText('Namn'), JSON.parse(readFileSync('app.json', 'utf8')).expo.name);
  assert.ok(storeText('Namn').length <= 30);
  assert.ok(storeText('Undertitel (App Store)').length <= 30);
  assert.ok(storeText('Kort beskrivning (Google Play)').length <= 80);
  const long = storeText('Lång beskrivning');
  assert.ok(long.length <= 4000 && long.length > 500);
  assert.match(long, /inte kopplat till Universitets- och högskolerådet/, 'beskrivningen ska säga att appen inte är kopplad till UHR');
  for (const d of Object.values(DELPROV_INFO)) assert.ok(long.includes(d.title), `beskrivningen ska nämna ${d.title}`);
  const keywords = storeText('Nyckelord (App Store)');
  assert.ok(keywords.length <= 100 && !/\s/.test(keywords), 'nyckelord: högst 100 tecken, inga mellanslag');
  assert.ok(!/uhr/i.test(keywords));
  assert.ok(readFileSync('docs/BUTIK.md', 'utf8').includes(PRIVACY_URL));
});

test('bygginställningarna för appbutikerna finns', () => {
  const eas = JSON.parse(readFileSync('eas.json', 'utf8'));
  assert.ok(eas.build.production && eas.build.preview, 'eas.json ska ha profilerna production och preview');
  assert.equal(eas.build.preview.android.buildType, 'apk');
  const app = JSON.parse(readFileSync('app.json', 'utf8')).expo;
  assert.equal(app.ios.config.usesNonExemptEncryption, false);
  assert.deepEqual(app.android.permissions, [], 'appen ska inte be om behörigheter (svaren om dataskydd bygger på det)');
});

// ---- Den nya starten (28 december 2026) ----
import { orange, mascot, pictureSvg } from './art';
import { orangeText, passBubble, passLengthText, trialHeadline } from './copy';
import { dateText, examText, nextExam, signupText } from './exam';
import { answeredOnSite, applySiteAnswers, finishTrial, trialItems } from './trial';
import { TRIAL_KVA, TRIAL_MEK, TRIAL_WORDS } from './trialPick';

test('prova på: ett ord, en mening med lucka och en jämförelse, alla lätta', () => {
  for (const id of [...TRIAL_WORDS, ...TRIAL_KVA, ...TRIAL_MEK]) {
    const item = ALL_ITEMS.find((i) => i.id === id);
    assert.ok(item, `${id} finns inte`);
    assert.ok(item.difficulty <= 2, `${id} är för svår`);
  }
  for (let k = 0; k < 40; k++) {
    const items = trialItems(new Date(2027, 0, 1 + k, 12).getTime());
    assert.deepEqual(items.map((i) => i.delprov), ['ORD', 'MEK', 'KVA']);
  }
});

test('prova på: svaret från hemsidan följer med, men bara för rätt ord', () => {
  const now = new Date(2027, 0, 5, 12).getTime();
  const items = trialItems(now);
  const saved = answeredOnSite(JSON.stringify({ id: items[0].id, correct: true }), items, now);
  assert.equal(saved.length, 1);
  assert.equal(applySiteAnswers(parseState(null), items, saved).answered.ORD, 1);
  assert.equal(answeredOnSite(JSON.stringify({ id: 'ord-001', correct: true }), items, now).length, 0);
  assert.equal(answeredOnSite('trasigt', items, now).length, 0);
  assert.equal(answeredOnSite(null, items, now).length, 0);
  const done = finishTrial(parseState(null), items.map((i) => ({ itemId: i.id, delprov: i.delprov, correct: true, timeMs: 1, timedOut: false, at: now })));
  assert.equal(done.trialDone, true);
  assert.equal(done.orange.parts.length, 3);
  assert.equal(done.playedDays.length, 0, 'prova på är inte en dag i rad');
});

test('nedräkningen till provet, anmälan och dagen efter', () => {
  assert.equal(examText('next', '2026-12-28'), '103 dagar till högskoleprovet den 10 april. Anmälan öppnar 7 januari.');
  assert.match(examText('next', '2027-01-14')!, /anmäla dig senast 14 januari/);
  assert.equal(examText('next', '2027-04-09'), '1 dag till högskoleprovet den 10 april.');
  assert.match(examText('next', '2027-04-10')!, /i dag/);
  assert.equal(examText('fun', '2027-01-01'), null);
  assert.equal(nextExam('2099-01-01'), null);
  assert.equal(signupText(nextExam('2026-12-28')!), '7–14 januari');
  assert.equal(dateText('2027-04-10', true), '10 april 2027');
});

test('figurens repliker är korta och skuldbelägger aldrig', () => {
  for (let total = 4; total <= 8; total += 4) for (let c = 0; c <= total; c++) {
    const t = passBubble(c, total);
    assert.ok(t.split(' ').length <= 12, t);
    assert.doesNotMatch(t, /dålig|synd|tyvärr|borde/i);
  }
  assert.match(trialHeadline(3, 3), /Klyftigt/);
  assert.match(orangeText(7, 0), /En klyfta kvar/);
  assert.equal(passLengthText([{ delprov: 'ORD' }, { delprov: 'KVA' }, { delprov: 'XYZ' }, { delprov: 'LÄS' }]), '4 frågor · cirka 5 minuter');
});

test('figuren och apelsinen har beskrivningar och åtta klyftor', () => {
  assert.equal(orange(Array(8).fill(true)).shapes.length, 10);
  assert.match(orange([true, false, true]).label, /2 av 8/);
  for (const m of ['glad', 'fundersam', 'oj', 'sover', 'pekar'] as const) assert.match(pictureSvg(mascot(m), { width: 100 }, '#000'), /^<svg .*<\/svg>$/);
});

// ---- Klyftan visar vägen (28 december 2026) ----
import { dailyDifficultyLabel, homeBubble, homeIntro, isFirstDay, partsIntro, reportUrl } from './copy';
import { choiceCount, hintFor, isNewKind, LESSONS, lessonTip, MEK_CLUES } from './lessons';
import { countTip, DELPROV } from '../core';

const words = (t: string) => t.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;

test('lektionerna: alla åtta delar, korta repliker, ett rätt svar och en ledtråd för varje fel', () => {
  for (const d of DELPROV) {
    const lesson = LESSONS[d];
    assert.ok(lesson.steps.length >= 1 && lesson.steps.length <= 4, d);
    assert.ok(words(lesson.coach) <= 12, lesson.coach);
    for (const step of lesson.steps) {
      assert.ok(words(step.say) <= 12, step.say);
      const n = choiceCount(step);
      assert.ok(step.answer >= 0 && step.answer < n, step.say);
      for (let i = 0; i < n; i++) if (i !== step.answer) {
        assert.ok(hintFor(step, i).length > 8, `${d}: ledtråd saknas för svar ${i}`);
        assert.doesNotMatch(hintFor(step, i), /dålig|tyvärr|borde/i);
      }
      if (step.scene.t === 'sentence') assert.ok(step.scene.after.includes(step.scene.clue));
    }
    assert.ok(lesson.steps.at(-1)!.why, `${d}: sista steget behöver en förklaring`);
  }
});

test('lektionerna: talen stämmer', () => {
  const xyz = LESSONS.XYZ.steps[0];
  const values = xyz.options!.map((o) => 3 * Number(o) + 7);
  assert.equal(values[xyz.answer], 22);
  values.forEach((v, i) => { if (i !== xyz.answer) { assert.ok(hintFor(xyz, i).includes(`= ${v}.`)); assert.match(hintFor(xyz, i), v < 22 ? /större/ : /mindre/); } });
  const [, march, diff] = LESSONS.DTK.steps;
  assert.ok(march.scene.t === 'bars' && diff.scene.t === 'bars');
  if (march.scene.t !== 'bars') return;
  const at = (m: string) => (march.scene as { bars: ReadonlyArray<readonly [string, number]> }).bars.find(([n]) => n === m)![1];
  assert.equal(march.scene.bars[march.answer][0], 'mar');
  assert.equal(diff.options![diff.answer], `${at('mar') - at('jun')} 000`);
  const plates = LESSONS.KVA.steps[0];
  assert.ok(plates.scene.t === 'plates' && plates.scene.right > plates.scene.left && plates.answer === 1);
});

test('exemplen i lektionerna finns inte bland de riktiga uppgifterna', () => {
  const text = JSON.stringify(ALL_ITEMS);
  for (const t of ['"belåten"', 'konserten redan hade varit', 'Varför flyter is?', 'desert sand bad for concrete']) assert.ok(!text.includes(`"word":${t}`) && (t.startsWith('"') || !text.includes(t)), t);
});

test('en sorts fråga är ny tills man har svarat på en eller sett lektionen', () => {
  const p = parseState(null);
  assert.ok(isNewKind(p, 'NOG'));
  assert.ok(!isNewKind(countTip(p, lessonTip('NOG')), 'NOG'));
  assert.ok(isNewKind(countTip(p, lessonTip('NOG')), 'KVA'));
  assert.ok(!isNewKind({ ...p, answered: { ...p.answered, NOG: 1 } }, 'NOG'), 'den som redan har spelat ska inte få lektionen');
});

test('ledtrådarna i prova på finns i meningarna', () => {
  for (const id of TRIAL_MEK) {
    const item = ALL_ITEMS.find((i) => i.id === id) as { prompt: string };
    assert.ok(MEK_CLUES[id] && item.prompt.split('___').some((part) => part.includes(MEK_CLUES[id])), id);
  }
});

test('startsidan: första dagen, dag två och sedan ingen replik', () => {
  const p = { ...parseState(null), trialDone: true };
  assert.ok(isFirstDay(p));
  assert.match(homeBubble(p, false)!, /Här börjar du varje dag\. Fyra frågor/);
  assert.equal(homeBubble(p, true), null, 'mitt i ett pass behövs ingen replik');
  assert.match(homeBubble({ ...p, playedDays: ['2027-01-01'] }, false)!, /Hej igen/);
  assert.equal(homeBubble({ ...p, playedDays: ['2027-01-01', '2027-01-02', '2027-01-03'] }, false), null);
  assert.equal(homeBubble(parseState(null), false), null);
  // Den som inte har valt provet möts inte av det.
  for (const g of ['fun', null] as const) assert.doesNotMatch(homeIntro(g) + partsIntro(g), /högskoleprov/i);
  assert.match(homeIntro('later'), /högskoleprovet/);
  assert.equal(homeBubble(applyPlan(p, { goal: 'ny', when: 'next', minutes: 5 }), false), null, 'planen visar vägen i stället');
  assert.equal(dailyDifficultyLabel('2026-12-29'), 'Medelsvårt i dag.');
  assert.equal(reportUrl('ord-059').split('&')[0], 'mailto:hej@klyftig.app?subject=Fel%20i%20fr%C3%A5ga%20ord-059');
});

test('bilden för delade länkar har rätt storlek', () => {
  const { width, height } = pngInfo(readFileSync('assets/dela.png'));
  assert.deepEqual([width, height], [1200, 630]);
});

// ---- Öva så länge du vill, missar och miniprov (28 december 2026) ----
import { freeBubble, handInText, miniprovBubble, sessionTitle } from './copy';
import { answerMiniprov, bestMiniprov, finishMiniprov, MINIPROV_COUNT, MINIPROV_MINUTES, miniprovItems, miniprovOptions, pickMiniprov, startMiniprov } from './miniprov';
import { missedItems, missesPass, mixBatch } from './practice';
import { choiceText, itemById, optionsOf, questionText, rightText } from './review';
import { applyAnswer, groupOf, isMiniprovOver, type Item as GameItem, type PlayerState as Player } from '../core';

const NOW = Date.parse('2027-01-05T12:00:00');
const answerItem = (p: Player, item: GameItem, correct: boolean, at = NOW) => applyAnswer(p, item, { itemId: item.id, delprov: item.delprov, correct, timeMs: 1, timedOut: false, untimed: true, at });

test('blandade frågor: tar aldrig slut, upprepar inget och når alla åtta delar', () => {
  let p = parseState(null);
  const used: string[] = [];
  const kinds = new Set<string>();
  for (let round = 0; round < 12; round++) {
    const batch = mixBatch(p, NOW + round, used);
    assert.ok(batch.length >= 10, `omgång ${round}: ${batch.length}`);
    for (const i of batch) {
      assert.ok(!used.includes(i.id), `${i.id} kom två gånger`);
      used.push(i.id);
      kinds.add(i.delprov);
      p = answerItem(p, i, true, NOW + round);
    }
  }
  assert.equal(kinds.size, 8);
  assert.ok(used.length >= 120);
});

test('blandade frågor: gamla missar blandas in när det är dags', () => {
  const miss = ALL_ITEMS.find((i) => i.delprov === 'ORD')!;
  const p = answerItem(parseState(null), miss, false, NOW - 3 * 864e5);
  assert.ok(mixBatch(p, NOW).some((i) => i.id === miss.id));
  assert.ok(!mixBatch(p, NOW, [miss.id]).some((i) => i.id === miss.id), 'inte två gånger i samma pass');
});

test('missar: ett fel hamnar i listan, ett rätt svar tar bort det', () => {
  const [a, b] = ALL_ITEMS.filter((i) => i.delprov === 'KVA');
  let p = answerItem(answerItem(parseState(null), a, false), b, false, NOW + 1);
  assert.deepEqual(missedItems(p).map((i) => i.id), [a.id, b.id]);
  p = answerItem(p, a, true, NOW + 2);
  assert.deepEqual(missesPass(p).map((i) => i.id), [b.id]);
  // Frågor om samma text hamnar efter varandra.
  const text = ALL_ITEMS.filter((i) => groupOf(i) === groupOf(ALL_ITEMS.find((x) => x.delprov === 'LÄS')!));
  let q = answerItem(parseState(null), text[0], false, NOW);
  q = answerItem(q, a, false, NOW + 1);
  q = answerItem(q, text[1], false, NOW + 2);
  assert.deepEqual(missesPass(q).map((i) => i.id), [text[0].id, text[1].id, a.id]);
  assert.deepEqual(missedItems({ ...p, reviews: { finnsinte: { itemId: 'finnsinte', stage: 0, dueAt: 1 } } }), [], 'borttagna frågor hoppas över');
});

test('miniprov: två frågor per del, en lättare och en svårare, och två om samma text', () => {
  for (let seed = 1; seed < 60; seed++) {
    const items = pickMiniprov(parseState(null), seed);
    assert.equal(items.length, MINIPROV_COUNT);
    assert.equal(new Set(items.map((i) => i.id)).size, MINIPROV_COUNT);
    for (const d of DELPROV) {
      const own = items.filter((i) => i.delprov === d);
      assert.equal(own.length, 2, d);
      if (groupOf(own[0])) assert.equal(groupOf(own[0]), groupOf(own[1]));
      else assert.ok(own[0].difficulty <= 2 && own[1].difficulty >= 3, `${d} ${own.map((i) => i.difficulty)}`);
    }
  }
  assert.equal(MINIPROV_MINUTES, 22);
  // Nästa prov har nya frågor.
  let p = parseState(null);
  const first = pickMiniprov(p, 7);
  for (const i of first) p = answerItem(p, i, true);
  assert.ok(!pickMiniprov(p, 7).some((i) => first.some((f) => f.id === i.id)));
});

test('miniprov: rättar alla sorter, sparar svaren och räknar obesvarade som fel utan att straffa nivån', () => {
  let p = startMiniprov(parseState(null), NOW);
  const items = miniprovItems(p.miniprov!)!;
  assert.equal(p.miniprov!.deadline, NOW + 22 * 60000);
  assert.ok(!isMiniprovOver(p.miniprov!, NOW + 21 * 60000) && isMiniprovOver(p.miniprov!, NOW + 22 * 60000));
  // Alla rätt, via de alternativ som visas.
  const right = (state: Player, upTo: number) => items.slice(0, upTo).reduce((s, item, i) => answerMiniprov(s, item.id, miniprovOptions(s.miniprov!, item, i).indexOf(rightText(item))), state);
  const all = finishMiniprov(right(p, 16), NOW + 1000)!;
  assert.equal(all.result.correct, 16);
  assert.equal(all.player.miniprov, null);
  assert.equal(bestMiniprov(all.player)!.correct, 16);
  assert.equal(all.player.orange.whole, 1, 'alla åtta delar gör apelsinen hel');
  // Tre rätt, ett fel, resten obesvarade.
  p = right(p, 3);
  const fourth = items[3];
  const opts = miniprovOptions(p.miniprov!, fourth, 3);
  const wrong = opts.findIndex((o) => o !== rightText(fourth));
  const some = finishMiniprov(answerMiniprov(p, fourth.id, wrong), NOW + 1000)!;
  assert.deepEqual([some.result.correct, some.result.answered, some.result.total], [3, 4, 16]);
  assert.equal(some.records[3].choice, opts[wrong]);
  assert.equal(some.records[5].choice, undefined);
  assert.deepEqual(missedItems(some.player).map((i) => i.id), [fourth.id], 'obesvarade är inte missar');
  assert.equal(some.player.answered.DTK, 0);
  // Tomt prov sparas inte som resultat.
  assert.equal(finishMiniprov(startMiniprov(parseState(null), NOW), NOW + 1)!.player.miniprovs.length, 0);
  // Sparningen går att läsa in igen, och trasiga värden ger inget prov.
  assert.deepEqual(parseState(JSON.stringify(p)).miniprov, p.miniprov);
  assert.equal(parseState(JSON.stringify({ version: 1, miniprov: { ids: 3 } })).miniprov, null);
  assert.deepEqual(parseState(JSON.stringify({ version: 1 })).miniprovs, []);
  assert.equal(miniprovItems({ ...p.miniprov!, ids: ['finnsinte'] }), null);
});

test('genomgången: rätt svar och frågan finns som text för alla uppgifter', () => {
  for (const i of ALL_ITEMS) {
    assert.ok(rightText(i).length > 0 && questionText(i).length > 0, i.id);
    assert.ok(optionsOf(i).includes(rightText(i)), i.id);
    assert.equal(itemById(i.id), i);
  }
  const kva = ALL_ITEMS.find((i) => i.delprov === 'KVA')!;
  assert.equal(choiceText(kva, 'C'), 'I är lika med II');
});

test('texterna runt fri träning är korta och skuldbelägger aldrig', () => {
  const all = [freeBubble('MIX', 5, 5, 0), freeBubble('MIX', 3, 5, 2), freeBubble('MIX', 1, 9, 8), freeBubble('MISSES', 2, 2, 0), freeBubble('MISSES', 1, 3, 2), freeBubble('MISSES', 0, 3, 3), miniprovBubble(16, 16, null), miniprovBubble(9, 16, 8), miniprovBubble(9, 16, 9), miniprovBubble(2, 16, null)];
  for (const t of all) {
    assert.ok(words(t) <= 12, t);
    assert.doesNotMatch(t, /dålig|synd|tyvärr|borde/i);
  }
  assert.equal(handInText(1), 'Du har 1 obesvarad fråga. Det kostar inget att gissa.');
  for (const k of ['MIX', 'MISSES', 'MINIPROV', 'DAILY', 'NOG'] as const) assert.ok(sessionTitle(k).length > 3);
});

// ---- Två ingångar och planen (28 december 2026) ----
import { answeredToday, applyPlan, dailyTarget, dailyText, GOALS, MINUTES, planRows, planStart, removePlan, startDone, TOUR_MINUTES, TOUR_ORDER, tourLeft, trainText, weakestPart, whenOptions } from './plan';

test('planen: varje val ändrar något', () => {
  assert.equal(new Set(GOALS.map((g) => planStart({ goal: g.value, when: 'next', minutes: 5 }).action)).size, 3, 'målet bestämmer var man börjar');
  assert.equal(new Set(MINUTES.map((m) => dailyText(m.value))).size, 3);
  assert.equal(new Set(MINUTES.map((m) => dailyTarget(m.value))).size, 3);
  const p = parseState(null);
  assert.equal(applyPlan(p, { goal: 'ny', when: 'next', minutes: 5 }).goal, 'next', 'nedräkning till nästa prov');
  assert.equal(applyPlan(p, { goal: 'ny', when: 'unsure', minutes: 5 }).goal, 'later');
  assert.deepEqual(whenOptions('2026-12-28').map((o) => o.label), ['Den 10 april', 'Vid ett senare prov', 'Vet inte än']);
  assert.equal(whenOptions('2099-01-01').length, 2, 'utan känt datum går det inte att välja ett');
  assert.equal(removePlan(applyPlan(p, { goal: 'ny', when: 'next', minutes: 5 })).goal, 'fun');
  // Den som vill se om provet passar får prova på; de andra går förbi det.
  assert.equal(applyPlan(p, { goal: 'kolla', when: 'unsure', minutes: 5 }).trialDone, false);
  assert.equal(applyPlan(p, { goal: 'hoj', when: 'unsure', minutes: 5 }).trialDone, true);
});

test('planen: sparas, och en trasig plan ignoreras', () => {
  const p = applyPlan(parseState(null), { goal: 'hoj', when: 'later', minutes: 30 });
  assert.deepEqual(parseState(JSON.stringify(p)).plan, p.plan);
  for (const plan of [null, 3, {}, { goal: 'x', when: 'next', minutes: 5 }, { goal: 'ny', when: 'next', minutes: 7 }]) assert.equal(parseState(JSON.stringify({ version: 1, plan })).plan, null);
});

test('planen i dag: börja här, dagens mål i frågor och miniprov en gång i veckan', () => {
  let p = applyPlan(parseState(null), { goal: 'hoj', when: 'next', minutes: 15 });
  const rows = () => planRows(p, p.plan!, NOW);
  assert.deepEqual(rows().map((x) => x.key), ['start', 'today'], 'miniprovet ska inte stå två gånger');
  assert.equal(startDone(p, p.plan!), false);
  // Ett miniprov med två svar.
  p = startMiniprov(p, NOW - 1000);
  const [a, b] = miniprovItems(p.miniprov!)!;
  p = finishMiniprov(answerMiniprov(answerMiniprov(p, a.id, 0), b.id, 0), NOW)!.player;
  assert.deepEqual(rows().map((x) => [x.key, x.done]), [['today', false], ['week', true]]);
  assert.equal(answeredToday(p, NOW), 2);
  assert.match(rows()[0].text, /^2 av 15 frågor\./);
  assert.equal(planRows(p, p.plan!, NOW + 8 * 864e5)[1].done, false, 'nästa vecka är det dags igen');
  assert.equal(answeredToday(p, NOW + 864e5), 0, 'målet börjar om nästa dag');
  // Dagens pass och 15 frågor: målet är klart.
  for (const i of ALL_ITEMS.slice(0, 15)) p = answerItem(p, i, true);
  assert.equal(rows()[0].done, false, 'dagens pass ingår i målet');
  p = { ...p, daily: { '2027-01-05': { number: 38, correct: 4, total: 4, timeMs: 1, grid: 'GGGG' } } };
  assert.equal(rows()[0].done, true);
  assert.equal(planRows(applyPlan(p, { goal: 'kolla', when: 'unsure', minutes: 5 }), { goal: 'kolla', when: 'unsure', minutes: 5 }, NOW).some((x) => x.key === 'week'), false);
});

test('rundturen: alla åtta delar en gång, och den går att ta lite i taget', () => {
  assert.deepEqual([...TOUR_ORDER].sort(), [...DELPROV].sort());
  assert.ok(TOUR_MINUTES >= 4 && TOUR_MINUTES <= 8, String(TOUR_MINUTES));
  let p = parseState(null);
  assert.equal(tourLeft(p).length, 8);
  p = countTip(p, lessonTip('ORD'));
  assert.equal(tourLeft(p)[0], 'MEK');
  for (const d of DELPROV) p = countTip(p, lessonTip(d));
  assert.ok(startDone(p, { goal: 'ny', when: 'next', minutes: 5 }));
});

test('miniprovet pekar ut den svagaste delen, men bara om något gick fel', () => {
  const all = Object.fromEntries(DELPROV.map((d) => [d, 2]));
  const base = { at: NOW, correct: 16, total: 16, answered: 16 };
  assert.equal(weakestPart({ ...base, parts: all }, parseState(null)), null);
  assert.equal(weakestPart({ ...base, parts: { ...all, NOG: 0, ORD: 1 } }, parseState(null)), 'NOG');
  assert.equal(trainText('NOG'), 'Träna "Räcker informationen?"');
});

// ---------- Startsidans nästa steg, och förklaringar som lär ut ----------
import { moreRows, nextStep } from './next';
import { startMiniprov as beginExam } from './miniprov';
import { autoNextMs } from './copy';

test('startsidan: ett enda nästa steg, med ett skäl', () => {
  const NOW = new Date('2027-01-12T10:00:00').getTime();
  const day = '2027-01-12';
  const fresh = parseState(null);
  assert.equal(nextStep(fresh, NOW).key, 'trial', 'en ny besökare provar tre frågor');
  assert.deepEqual(moreRows(fresh, nextStep(fresh, NOW), NOW), []);
  const known = { ...fresh, trialDone: true, playedDays: ['2027-01-10', '2027-01-11'] };
  assert.equal(nextStep(known, NOW).key, 'daily');
  assert.equal(nextStep(beginExam(known, NOW), NOW).action, 'miniprov', 'ett påbörjat miniprov går först, för klockan går');
  assert.equal(nextStep(applyPlan(known, { goal: 'ny', when: 'next', minutes: 5 }), NOW).action, 'tour', 'planens första steg går före dagens pass');

  const result = { correct: 3, total: 4, grid: 'GGXG', score: 0 } as unknown as (typeof fresh.daily)[string];
  const played = { ...known, daily: { [day]: result } };
  const answered = Object.fromEntries(DELPROV.map((d) => [d, 9])) as typeof fresh.answered;
  const untried = nextStep({ ...played, answered: { ...answered, DTK: 0 } }, NOW);
  assert.equal(untried.action, 'DTK');
  assert.match(untried.text, /inte provat/);
  const weak = { ...played, answered, rating: { ...played.rating, MEK: 850 } };
  assert.equal(nextStep(weak, NOW).action, 'MEK');
  assert.match(nextStep(weak, NOW).text, /lägst nivå/);
  // Har man redan tränat den delen i dag är det dags för något annat.
  const mek = ALL_ITEMS.filter((i) => i.delprov === 'MEK').slice(0, 4);
  assert.equal(nextStep({ ...weak, lastSeen: Object.fromEntries(mek.map((i) => [i.id, NOW - 1000])) }, NOW).key, 'mix');
  const reviews = Object.fromEntries(mek.map((i) => [i.id, { itemId: i.id, stage: 0, dueAt: NOW }])) as unknown as typeof fresh.reviews;
  const missed = nextStep({ ...weak, reviews }, NOW);
  assert.equal(missed.key, 'misses');
  assert.match(missed.text, /4 frågor/);
  // Det stora steget upprepas inte som rad, och miniprovet finns alltid någonstans.
  for (const p of [known, weak, { ...weak, reviews }, beginExam(weak, NOW), applyPlan(known, { goal: 'hoj', when: 'next', minutes: 15 })]) {
    const step = nextStep(p, NOW);
    const keys = moreRows(p, step, NOW).map((r) => r.key as string);
    assert.ok(!keys.includes(step.action), `${step.key} visas två gånger`);
    assert.ok(step.action === 'miniprov' || keys.includes('miniprov'));
    assert.ok(step.title && step.button && (step.text || step.key === 'daily'));
  }
});

test('ordfrågor: varje förklaring lär ut något, inte bara svaret', () => {
  const words = ALL_ITEMS.filter((i) => i.delprov === 'ORD') as { word: string; explanation: string }[];
  for (const w of words) {
    const lesson = w.explanation.replace(/^[^.]*\.\s*/, '');
    assert.ok(lesson.length >= 20, `${w.word}: "${w.explanation}"`);
    assert.ok(/[.!?"”]$/.test(lesson), `${w.word}: meningen saknar punkt`);
  }
  assert.equal(new Set(words.map((w) => w.explanation)).size, words.length);
  assert.ok(autoNextMs('x'.repeat(120)) > 6000, 'man ska hinna läsa innan nästa fråga kommer');
});

test('Räcker informationen?: uträkningen i förklaringen stämmer', () => {
  const num = (t: string) => Number(t.replace(/\s/g, '').replace('−', '-').replace(',', '.'));
  const N = String.raw`\(?−?\d+(?: \d{3})*(?:,\d+)?\)?`;
  const chain = new RegExp(`(${N}(?: ?[+−·/] ?${N})+) = (−?\\d+(?: \\d{3})*(?:,\\d+)?)`, 'g');
  let sums = 0;
  for (const q of ALL_ITEMS.filter((i) => i.delprov === 'NOG' && !i.exam) as { id: string; answer: number; explanation: string }[]) {
    if (q.answer !== 4) assert.match(q.explanation, /räcker( de)?: .*Svaret blir/, q.id);
    for (const [all, left, right] of q.explanation.matchAll(chain)) {
      const js = left.replace(/(\d) (?=\d{3})/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/−/g, '-');
      assert.ok(Math.abs(Function(`return ${js}`)() - num(right)) < 1e-9, `${q.id}: ${all}`);
      sums++;
    }
  }
  assert.ok(sums > 150, `bara ${sums} uträkningar`);
});

// ---------- Riktiga provfrågor (docs/PROVFRAGOR.md) ----------
import { examLabel, SOURCE_NOTE } from './copy';

test('provfrågor: bara de fyra tillåtna delarna, med prov, startdatum och egen förklaring', () => {
  const real = ALL_ITEMS.filter((i) => i.exam);
  const count = (d: string) => real.filter((i) => i.delprov === d).length;
  assert.deepEqual([count('ORD'), count('KVA'), count('XYZ'), count('NOG')], [497, 390, 412, 285]);
  // MEK, LÄS, ELF och DTK innehåller skyddat material och får aldrig kopieras.
  assert.equal(real.length, 1584, 'provfrågor finns bara i ORD, KVA, XYZ och NOG');
  for (const i of real) {
    assert.match(i.exam!, /^(1[3-9]|2[0-6])[ab][12]?$/, i.id);
    assert.ok(i.id.startsWith(`hp-${i.exam}-`), i.id);
    assert.ok(i.since! >= '2027-01-01', i.id);
    assert.ok(i.explanation.length >= 20 && /[.!?"”)]$/.test(i.explanation), `${i.id}: ${i.explanation}`);
    // Formlerna ska vara omgjorda till vanlig text.
    assert.doesNotMatch(JSON.stringify(i), /frac\{|[_^]\{|\^/, i.id);
  }
  assert.equal(examLabel('13b'), 'Från högskoleprovet hösten 2013');
  assert.equal(examLabel('26b'), 'Från högskoleprovet hösten 2026');
  assert.equal(examLabel('21a2'), 'Från högskoleprovet våren 2021');
  assert.ok(SOURCE_NOTE.includes('inte kopplat till UHR'));
});

test('provfrågor: uträkningarna i förklaringarna stämmer', () => {
  const num = (t: string) => Number(t.replace(/\s/g, '').replace('−', '-').replace(',', '.'));
  const N = String.raw`\(?−?\d+(?: \d{3})*(?:,\d+)?\)?`;
  // Bara rena sifferuttryck: inget bokstavsled, ingen potens och ingen parentes som börjar tidigare.
  const chain = new RegExp(`(?<![\\wåäö²³⁴⁵⁶⁷⁸⁹⁰¹,)/·−+(] ?)(${N}(?: ?[+−·/] ?${N})+) = (−?\\d+(?: \\d{3})*(?:,\\d+)?(?:/\\d+)?)(?![\\d²³⁴⁵⁶⁷⁸⁹⁰¹ˣ]|[a-z(]| ?[·/+−] ?[\\w(])`, 'g');
  let sums = 0;
  for (const q of ALL_ITEMS.filter((i) => i.exam)) {
    for (const [all, left, right] of q.explanation.matchAll(chain)) {
      const js = left.replace(/(\d) (?=\d{3})/g, '$1').replace(/,/g, '.').replace(/·/g, '*').replace(/−/g, '-');
      const [top, bottom] = right.split('/');
      assert.ok(Math.abs(Function(`return ${js}`)() - num(top) / (bottom ? num(bottom) : 1)) < 1e-9, `${q.id}: ${all}`);
      sums++;
    }
  }
  assert.ok(sums > 220, `bara ${sums} uträkningar`);
});

// ---------- Kontot ----------
import { EXAM_MS } from '../core';
import { ACCOUNT, ACCOUNT_ERRORS, accountError, cleanCode, isInAppBrowser, LATER_TIP, shouldAskSave, validEmail } from './account';

test('konto: Klyftan frågar några gånger, aldrig den som är inloggad och aldrig för evigt', () => {
  const p = (days: number, later: number) => ({ ...initialState(), playedDays: Array.from({ length: days }, (_, i) => `d${i}`), tipCounts: { [LATER_TIP]: later } });
  assert.equal(shouldAskSave(initialState(), false), false, 'inte innan första passet');
  assert.equal(shouldAskSave(p(1, 0), false), true);
  assert.equal(shouldAskSave(p(1, 0), true), false);
  assert.equal(shouldAskSave(p(1, 1), false), false, 'inte igen samma dag');
  assert.equal(shouldAskSave(p(3, 1), false), true);
  assert.equal(shouldAskSave(p(7, 2), false), true);
  assert.equal(shouldAskSave(p(20, 3), false), true);
  assert.equal(shouldAskSave(p(200, 4), false), false);
});

test('konto: adresser, koder och felmeddelanden', () => {
  assert.ok(validEmail(' kim@exempel.se ') && !validEmail('kim@exempel') && !validEmail('kim') && !validEmail('a b@c.se'));
  assert.equal(cleanCode('482 913 9'), '482913');
  for (const text of [...Object.values(ACCOUNT_ERRORS), accountError('okänt'), ...Object.values(ACCOUNT).filter((t) => typeof t === 'string')]) assert.doesNotMatch(text as string, /—|server|token|session/i);
  // Alla fel som servern kan ge i inloggningen har en egen text.
  const server = readFileSync('server/account.mjs', 'utf8');
  const codes = [...server.matchAll(/error\('([a-z_]+)'/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(codes)].filter((c) => !ACCOUNT_ERRORS[c]).sort(), ['bad_request', 'google_off', 'login', 'mail_off', 'not_found', 'save', 'server'], 'de här visas som ett allmänt fel');
  assert.equal(EXAM_MS, MINIPROV_MINUTES * 60000);
});

test('webbläsaren inne i andra appar känns igen, men inte vanliga webbläsare', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
  assert.ok(isInAppBrowser(`${iphone} Mobile/15E148 Instagram 350.0.0.0`));
  assert.ok(isInAppBrowser(`${iphone} Mobile/15E148 musical_ly_36.0 BytedanceWebview`));
  assert.ok(isInAppBrowser('Mozilla/5.0 (Linux; Android 15; Pixel 9 Build/AP4A; wv) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36'));
  assert.ok(!isInAppBrowser(`${iphone} Version/18.2 Mobile/15E148 Safari/604.1`));
  assert.ok(!isInAppBrowser('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36'));
});

// ---------- Egna frågor på provets nivå (MEK, LÄS, ELF och DTK, 3 januari 2027) ----------
import passagesJson from '../content/passages.json';
import { PACE_SECONDS as PACE, paceMsOf, selectDaily as dailyOf, withinPace as inPace, type McItem as Mc, type Passage as Text, type SingleChart } from '../core';
import { addDays as plusDays } from '../core/daily';
import { examPass, mixBatch as mixed } from './practice';
import { filledGaps, passageParts } from './passage';

const examMc = (ALL_ITEMS as Mc[]).filter((i) => i.since === EXAM_ROUND && !i.exam && ['MEK', 'LÄS', 'ELF', 'DTK'].includes(i.delprov));
const texts = passagesJson as unknown as Text[];

test('provets nivå: antal, frågor per text och svårighet', () => {
  const by = (d: string) => examMc.filter((i) => i.delprov === d);
  assert.deepEqual(['MEK', 'LÄS', 'ELF', 'DTK'].map((d) => by(d).length), [80, 48, 55, 48]);
  const blanks = [1, 2, 3].map((n) => by('MEK').filter((i) => (i.prompt.match(/___/g) ?? []).length === n).length);
  assert.ok(blanks.every((n) => n >= 20), `luckor: ${blanks}`);
  for (const d of ['LÄS', 'ELF', 'DTK']) {
    const groups = new Map<string, Mc[]>();
    for (const i of by(d)) groups.set(groupOf(i)!, [...(groups.get(groupOf(i)!) ?? []), i]);
    for (const [id, items] of groups) {
      const n = items.length;
      const text = texts.find((t) => t.id === id);
      assert.ok(d === 'DTK' ? n === 4 : text!.gaps ? n === 5 : text!.long ? n === 4 : n <= 2, `${id}: ${n} frågor`);
    }
    assert.ok(by(d).filter((i) => i.difficulty >= 4).length >= by(d).length * 0.2, `${d}: för få svåra`);
  }
  // Rätt svar får inte gå att gissa på längd eller plats.
  for (const d of ['MEK', 'LÄS', 'ELF', 'DTK']) {
    const pos = [0, 0, 0, 0];
    for (const i of by(d)) pos[i.answer]++;
    assert.ok(Math.max(...pos) <= by(d).length * 0.35 && Math.min(...pos) >= by(d).length * 0.15, `${d}: ${pos}`);
    if (d === 'DTK') continue;
    const longest = by(d).filter((i) => i.options.every((o, k) => k === i.answer || o.length <= i.options[i.answer].length)).length;
    assert.ok(longest <= by(d).length * 0.34, `${d}: längst i ${longest} av ${by(d).length}`);
  }
});

test('lucktexter: varje lucka har sin fråga, och besvarade luckor fylls i', () => {
  const clozes = texts.filter((t) => t.gaps);
  assert.equal(clozes.length, 5);
  for (const t of clozes) {
    const items = examMc.filter((i) => i.passageId === t.id);
    assert.deepEqual(items.map((i) => i.gap), [1, 2, 3, 4, 5]);
    assert.deepEqual(items.map((i) => i.options[i.answer]), t.gaps);
    const show = (i: Mc, state: 'open' | 'done' | 'all') => t.text.split('\n\n').flatMap((para) => passageParts(t, para, i, filledGaps(i, state))).filter((p) => 'gap' in p) as { gap: number; word: string | null; current: boolean }[];
    assert.deepEqual(show(items[2], 'open').map((p) => p.word), [t.gaps![0], t.gaps![1], null, null, null], 'svaret på frågan får inte synas');
    assert.deepEqual(show(items[2], 'done').map((p) => p.word !== null), [true, true, true, false, false]);
    assert.ok(show(items[2], 'all').every((p) => p.word !== null));
    assert.equal(show(items[2], 'open').filter((p) => p.current).length, 1);
  }
  // Vanliga texter ändras inte.
  const plain = texts.find((t) => !t.gaps)!;
  const first = (ALL_ITEMS as Mc[]).find((i) => i.passageId === plain.id)!;
  assert.deepEqual(passageParts(plain, plain.text, first, filledGaps(first, 'open')), [{ text: plain.text }]);
});

test('långa texter: egen provtakt, och aldrig i dagens pass, miniprovet eller blandade frågor', () => {
  const long = examMc.filter((i) => i.long);
  assert.equal(new Set(long.map((i) => i.passageId)).size, 18);
  for (const t of texts.filter((x) => x.long)) {
    const items = long.filter((i) => i.passageId === t.id);
    const total = items.reduce((s, i) => s + paceMsOf(i), 0) / 1000;
    assert.ok(Math.abs(total - PACE[items[0].delprov] * items.length) <= 4, `${t.id}: ${total} s`);
    assert.ok(paceMsOf(items[0]) > 2 * paceMsOf(items[1]), 'den första frågan rymmer läsningen');
    assert.ok(items.slice(1).every((i) => paceMsOf(i) >= 60000));
    assert.ok(inPace({ delprov: items[0].delprov, timeMs: 180000, paceMs: paceMsOf(items[0]) }) && !inPace({ delprov: items[0].delprov, timeMs: 180000 }));
  }
  const ids = new Set(long.map((i) => i.id));
  for (let n = 0, day = EXAM_ROUND; n < 120; n++, day = plusDays(day, 1)) assert.ok(!dailyOf(ALL_ITEMS, day).some((i) => ids.has(i.id)), day);
  const NOW = new Date('2027-01-12T10:00:00').getTime();
  for (let seed = 1; seed < 40; seed++) {
    assert.ok(!pickMiniprov(parseState(null), seed).some((i) => ids.has(i.id)));
    assert.ok(!mixed(parseState(null), NOW + seed * 1000).some((i) => ids.has(i.id)));
  }
});

test('som på provet: hela uppgifter, alla tre delarna i tur och ordning, och nytt varje gång', () => {
  const NOW = new Date('2027-01-12T10:00:00').getTime();
  let p = parseState(null);
  const seen: string[] = [];
  const kinds: string[] = [];
  for (let n = 0; n < 15; n++) {
    const { kind, items } = examPass(p, NOW + n * 60000);
    const id = groupOf(items[0])!;
    assert.ok(items.length >= 4 && items.every((i) => i.delprov === kind && groupOf(i) === id));
    assert.equal(items.length, ALL_ITEMS.filter((i) => groupOf(i) === id).length, 'alla frågor till texten ska vara med');
    assert.ok(!seen.includes(id), `${id} kom två gånger`);
    seen.push(id);
    kinds.push(kind);
    for (const i of items) p = answerItem(p, i, true, NOW + n * 60000);
  }
  assert.equal(new Set(kinds.slice(0, 3)).size, 3);
  // Raden finns för den som ska skriva provet, men inte för den som spelar för skoj.
  const fun = { ...parseState(null), trialDone: true, playedDays: ['2027-01-10', '2027-01-11'] };
  const keys = (q: typeof fun) => moreRows(q, nextStep(q, NOW), NOW).map((r) => r.key);
  assert.ok(!keys(fun).includes('exam'));
  assert.ok(keys(applyPlan(fun, { goal: 'hoj', when: 'next', minutes: 15 })).includes('exam'));
});

test('nya diagram: allt ryms i bilden och inga texter krockar', () => {
  const parts = (charts as unknown as ChartSpec[]).flatMap((c): SingleChart[] => (c.kind === 'multi' ? c.parts : [c]));
  const fresh = parts.filter((c) => c.kind === 'stacked' || c.kind === 'range' || c.kind === 'pie' || ((c.kind === 'bar' || c.kind === 'line') && c.labels === false));
  assert.ok(fresh.length >= 6);
  for (const c of fresh) {
    for (const palette of [LIGHT, DARK]) {
      const l = layoutAny(c as Parameters<typeof layoutAny>[0], palette);
      const boxes = l.shapes.filter((s) => s.t === 'text').map((s) => {
        const t = s as { x: number; y: number; text: string; anchor: string; size: number; bold?: boolean };
        const w = t.text.length * t.size * (t.bold ? 0.58 : 0.55);
        const x0 = t.anchor === 'start' ? t.x : t.anchor === 'end' ? t.x - w : t.x - w / 2;
        return { text: t.text, x0, x1: x0 + w, y0: t.y - t.size * 0.75, y1: t.y };
      });
      for (const b of boxes) assert.ok(b.x0 >= -1 && b.x1 <= l.width + 1 && b.y0 >= 0 && b.y1 <= l.height, `${c.id}: "${b.text}" hamnar utanför`);
      for (let i = 0; i < boxes.length; i++) for (let k = i + 1; k < boxes.length; k++) {
        const [a, b] = [boxes[i], boxes[k]];
        assert.ok(a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0, `${c.id}: "${a.text}" och "${b.text}" krockar`);
      }
    }
  }
  // Delarna i ett cirkeldiagram och i staplar i procent blir hundra.
  for (const c of parts) {
    if (c.kind === 'pie') assert.equal(c.slices.reduce((s, x) => s + x.value, 0), 100);
    if (c.kind === 'stacked' && c.unit.startsWith('procent')) c.categories.forEach((_, i) => assert.equal(c.series.reduce((s, x) => s + x.values[i], 0), 100));
  }
});
