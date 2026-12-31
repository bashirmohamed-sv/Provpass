import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyAnswer,
  comboMultiplier,
  createRng,
  DAY_MS,
  expectedScore,
  finishSession,
  initialState,
  itemRating,
  masteryLevel,
  mergePlayers,
  onCorrect,
  onWrong,
  parseState,
  pointsFor,
  presentOrd,
  selectItems,
  stars,
  streak,
  summarize,
  syncBase,
  type AnswerRecord,
  type KvaItem,
  type OrdItem,
  type PlayerState,
} from './index';

const NOW = new Date('2026-12-01T12:00:00').getTime();

function ord(id: string, difficulty: 1 | 2 | 3 | 4 | 5 = 3): OrdItem {
  return {
    id,
    delprov: 'ORD',
    word: id,
    options: ['a', 'b', 'c', 'd', 'e'],
    answer: 0,
    difficulty,
    explanation: '',
    tags: [],
  };
}

function rec(itemId: string, correct: boolean, timeMs = 5000, delprov: 'ORD' | 'KVA' = 'ORD'): AnswerRecord {
  return { itemId, delprov, correct, timeMs, timedOut: false, at: NOW };
}

test('expectedScore är 0,5 vid lika rating och stiger med spelarens rating', () => {
  assert.equal(expectedScore(1000, 1000), 0.5);
  assert.ok(expectedScore(1200, 1000) > 0.75);
  assert.ok(expectedScore(800, 1000) < 0.25);
});

test('itemRating mappar 1–5 till 700–1300', () => {
  assert.equal(itemRating(1), 700);
  assert.equal(itemRating(3), 1000);
  assert.equal(itemRating(5), 1300);
});

test('rätt svar höjer och fel svar sänker förmågan', () => {
  const s0 = initialState();
  const up = applyAnswer(s0, ord('x'), rec('x', true));
  const down = applyAnswer(s0, ord('x'), rec('x', false));
  assert.ok(up.rating.ORD > 1000);
  assert.ok(down.rating.ORD < 1000);
  assert.equal(up.answered.ORD, 1);
  assert.equal(s0.answered.ORD, 0, 'indata muteras inte');
});

test('långsamt rätt svar ger mindre höjning än snabbt', () => {
  const s0 = initialState();
  const fast = applyAnswer(s0, ord('x'), rec('x', true, 5000));
  const slow = applyAnswer(s0, ord('x'), rec('x', true, 30000));
  assert.ok(fast.rating.ORD > slow.rating.ORD);
});

test('fel svar lägger uppgiften i repetitionskön; rätt svar flyttar fram den', () => {
  let s = applyAnswer(initialState(), ord('x'), rec('x', false));
  assert.equal(s.reviews.x.stage, 0);
  assert.equal(s.reviews.x.dueAt, NOW + DAY_MS);
  s = applyAnswer(s, ord('x'), rec('x', true));
  assert.equal(s.reviews.x.stage, 1);
  assert.equal(s.reviews.x.dueAt, NOW + 3 * DAY_MS);
});

test('uppgiften lämnar kön efter sista steget', () => {
  let entry: ReturnType<typeof onCorrect> = onWrong('x', NOW);
  for (let i = 0; i < 4; i++) entry = onCorrect(entry!, NOW);
  assert.equal(entry!.stage, 4);
  assert.equal(onCorrect(entry!, NOW), null);
});

test('selectItems ger 10 unika uppgifter av rätt delprov', () => {
  const pool = Array.from({ length: 50 }, (_, i) => ord(`o${i}`, ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5));
  const items = selectItems(pool, initialState(), 'ORD', NOW, createRng(1));
  assert.equal(items.length, 10);
  assert.equal(new Set(items.map((i) => i.id)).size, 10);
});

test('selectItems föredrar uppgifter nära målzonen', () => {
  // Spelare på 1000: svårighet 1–2 ligger närmast 77,5 %.
  const pool = Array.from({ length: 100 }, (_, i) => ord(`o${i}`, ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5));
  const items = selectItems(pool, initialState(), 'ORD', NOW, createRng(2));
  const hard = items.filter((i) => i.difficulty >= 4).length;
  assert.ok(hard <= 2, `för många svåra uppgifter: ${hard}`);
});

test('selectItems tar med förfallna repetitioner, högst 30 %', () => {
  const pool = Array.from({ length: 50 }, (_, i) => ord(`o${i}`));
  const s = initialState();
  for (let i = 0; i < 6; i++) s.reviews[`o${i}`] = { itemId: `o${i}`, stage: 0, dueAt: NOW - 1 };
  const items = selectItems(pool, s, 'ORD', NOW, createRng(3));
  const reviewed = items.filter((i) => Number(i.id.slice(1)) < 6).length;
  assert.equal(reviewed, 3);
});

test('selectItems undviker uppgifter som setts de senaste 3 dagarna', () => {
  const pool = Array.from({ length: 30 }, (_, i) => ord(`o${i}`));
  const s = initialState();
  for (let i = 0; i < 20; i++) s.lastSeen[`o${i}`] = NOW - DAY_MS;
  const items = selectItems(pool, s, 'ORD', NOW, createRng(4));
  assert.ok(items.every((i) => Number(i.id.slice(1)) >= 20));
});

test('presentOrd behåller rätt svar när alternativen blandas', () => {
  const item: OrdItem = { ...ord('x'), options: ['rätt', 'b', 'c', 'd', 'e'], answer: 0 };
  for (let seed = 0; seed < 20; seed++) {
    const p = presentOrd(item, createRng(seed));
    assert.equal(p.options[p.answer], 'rätt');
    assert.equal(new Set(p.options).size, 5);
  }
});

test('poäng: tidsbonus och kombo', () => {
  assert.equal(pointsFor(rec('x', false), 0), 0);
  assert.equal(pointsFor(rec('x', true, 18000), 0), 100);
  assert.equal(pointsFor(rec('x', true, 0), 0), 150);
  assert.equal(comboMultiplier('ORD', 5), 1.5);
  assert.equal(comboMultiplier('ORD', 50), 2);
  assert.equal(comboMultiplier('KVA', 5), 1);
});

test('stjärnor', () => {
  assert.equal(stars(5, 10, true), 0);
  assert.equal(stars(6, 10, true), 1);
  assert.equal(stars(8, 10, false), 2);
  assert.equal(stars(8, 10, true), 3);
});

test('summarize räknar kombo och XP', () => {
  const records = [true, true, true, false, true].map((c, i) => rec(`o${i}`, c));
  const s = summarize('ORD', records);
  assert.equal(s.correct, 4);
  assert.equal(s.bestCombo, 3);
  assert.equal(s.xp, 5 * 2 + 4);
});

test('streak räknar dagar i rad och bryts inte förrän dagen är slut', () => {
  const day = (offset: number) => {
    const d = new Date(NOW - offset * DAY_MS);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  assert.equal(streak([day(0), day(1), day(2)], NOW), 3);
  assert.equal(streak([day(1), day(2)], NOW), 2, 'i går räknas fortfarande');
  assert.equal(streak([day(2), day(3)], NOW), 0);
  assert.equal(streak([], NOW), 0);
});

test('finishSession lägger till dagen en gång', () => {
  const summary = summarize('KVA', [rec('k', true, 1000, 'KVA')]);
  let s = finishSession(initialState(), summary, NOW);
  s = finishSession(s, summary, NOW);
  assert.equal(s.playedDays.length, 1);
  assert.equal(s.xp, summary.xp * 2);
});

test('parseState tål trasig data', () => {
  assert.deepEqual(parseState('inte json'), initialState());
  assert.deepEqual(parseState(null), initialState());
  assert.deepEqual(parseState('{"version":99}'), initialState());
});

test('masteryLevel', () => {
  assert.equal(masteryLevel(900).name, 'Nybörjare');
  assert.equal(masteryLevel(1000).name, 'Nybörjare', 'en ny spelare börjar som nybörjare');
  assert.equal(masteryLevel(1060).name, 'Brons');
  assert.equal(masteryLevel(1500).next, null);
});

// Typkontroll att KvaItem används korrekt i poolen.
test('selectItems filtrerar på delprov', () => {
  const kva: KvaItem = {
    id: 'k1', delprov: 'KVA', premise: '', quantityI: '1', quantityII: '2', answer: 'B',
    difficulty: 1, explanation: '', tags: [],
  };
  const items = selectItems([kva, ord('o1')], initialState(), 'KVA', NOW, createRng(5));
  assert.deepEqual(items.map((i) => i.id), ['k1']);
});

// ---------- Dagens HP ----------
import {
  addDays,
  dailyResult,
  dailyStreak,
  finishDaily,
  formatDuration,
  nextReleaseAt,
  puzzleDay,
  puzzleNumber,
  selectDaily,
  shareText,
  weekday,
  DAILY_ORDER,
  DELPROV,
  groupOf,
  type Item,
  type McItem,
} from './index';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Läser en genererad innehållsfil (sökväg relativt den här filen). */
const readContent = (name: string) => readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'content', name), 'utf8');

const ORD_POOL = JSON.parse(readContent('ord.json')) as OrdItem[];
const KVA_POOL = JSON.parse(readContent('kva.json')) as KvaItem[];

test('pusseldagen byts kl. 06:00 lokal tid', () => {
  assert.equal(puzzleDay(new Date('2026-12-03T05:59:00').getTime()), '2026-12-02');
  assert.equal(puzzleDay(new Date('2026-12-03T06:00:00').getTime()), '2026-12-03');
  assert.equal(puzzleDay(new Date('2026-12-03T23:30:00').getTime()), '2026-12-03');
});

test('nästa släpp är nästa kl. 06:00', () => {
  assert.equal(nextReleaseAt(new Date('2026-12-03T05:00:00').getTime()), new Date('2026-12-03T06:00:00').getTime());
  assert.equal(nextReleaseAt(new Date('2026-12-03T06:00:00').getTime()), new Date('2026-12-04T06:00:00').getTime());
});

test('pusselnummer räknas från lanseringsdagen', () => {
  assert.equal(puzzleNumber('2026-11-29'), 1);
  assert.equal(puzzleNumber('2026-12-01'), 3);
  assert.equal(puzzleNumber('2027-03-01'), 93);
});

test('datumhjälpare klarar månads- och årsskiften', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
  assert.equal(weekday('2026-11-30'), 1, '30 november 2026 är en måndag');
});

const MC_POOL = JSON.parse(readContent('mc.json')) as McItem[];
const ALL: Item[] = [...ORD_POOL, ...KVA_POOL, ...MC_POOL];

test('Dagens HP: samma uppgifter varje gång, en per delprov i bestämd ordning', () => {
  const a = selectDaily(ALL, '2026-12-01');
  const b = selectDaily([...ALL].reverse(), '2026-12-01');
  assert.deepEqual(a.map((i) => i.id), b.map((i) => i.id), 'ordningen i poolen spelar ingen roll');
  assert.deepEqual(a.map((i) => i.delprov), [...DAILY_ORDER]);
});

test('Dagens HP: måndag lätt, fredag svår', () => {
  const monday = selectDaily(ALL, '2026-11-30');
  const friday = selectDaily(ALL, '2026-12-04');
  const avg = (xs: Item[]) => xs.reduce((s, i) => s + i.difficulty, 0) / xs.length;
  assert.ok(avg(monday) <= 2.2, `måndag: ${avg(monday)}`);
  assert.ok(avg(friday) >= 3.5, `fredag: ${avg(friday)}`);
});

test('Dagens HP: inga upprepningar så länge poolen räcker, under ett helt år', () => {
  // Spärren gäller uppgiften, eller hela texten/diagrammet för LÄS, ELF och DTK.
  const unitOf = (i: Item) => groupOf(i) ?? i.id;
  const unitsPer = new Map<string, number>();
  for (const i of ALL) unitsPer.set(i.delprov, new Set(ALL.filter((x) => x.delprov === i.delprov).map(unitOf)).size);
  const lastDay = new Map<string, number>();
  let day = '2026-11-29';
  for (let n = 1; n <= 365; n++) {
    for (const item of selectDaily(ALL, day)) {
      const u = unitOf(item);
      const prev = lastDay.get(u);
      const minGap = Math.min(28, unitsPer.get(item.delprov)!);
      assert.ok(prev === undefined || n - prev >= minGap, `${u} kom dag ${prev} och dag ${n} (minsta avstånd ${minGap})`);
      lastDay.set(u, n);
    }
    day = addDays(day, 1);
  }
});

test('träningspass i LÄS håller ihop frågorna om samma text', () => {
  const items = selectItems(MC_POOL, initialState(), 'LÄS', NOW, createRng(9));
  assert.ok(items.length >= 3);
  const groups = items.map((i) => groupOf(i));
  // Varje text förekommer i ett sammanhängande block.
  const seen = new Set<string | null>();
  for (let k = 0; k < groups.length; k++) {
    if (k > 0 && groups[k] !== groups[k - 1]) assert.ok(!seen.has(groups[k]), 'en text återkommer efter en annan');
    seen.add(groups[k]);
  }
});

test('alla delprov har innehåll och träningspass', () => {
  for (const d of DELPROV) {
    const items = selectItems(ALL, initialState(), d, NOW, createRng(3));
    assert.ok(items.length > 0, `inga uppgifter för ${d}`);
    assert.ok(items.every((i) => i.delprov === d));
  }
});

test('gammal sparning med bara ORD och KVA får startvärden för nya delprov', () => {
  const old = JSON.stringify({ ...initialState(), rating: { ORD: 1100, KVA: 990 }, answered: { ORD: 5, KVA: 3 } });
  const s = parseState(old);
  assert.equal(s.rating.ORD, 1100);
  assert.equal(s.rating.NOG, 1000);
  assert.equal(s.answered.DTK, 0);
});

test('resultat och delningstext visar inga uppgifter', () => {
  const recs: AnswerRecord[] = [
    { itemId: 'a', delprov: 'ORD', correct: true, timeMs: 5000, timedOut: false, at: NOW },
    { itemId: 'b', delprov: 'KVA', correct: true, timeMs: 70000, timedOut: false, at: NOW },
    { itemId: 'c', delprov: 'ORD', correct: false, timeMs: 18000, timedOut: true, at: NOW },
  ];
  const r = dailyResult('2026-12-01', recs);
  assert.equal(r.grid, 'GYX');
  assert.equal(r.correct, 2);
  const text = shareText(r);
  assert.equal(text.split('\n')[0], 'Klyftig #3: 2 av 3');
  assert.ok(text.includes('🍊🍊⬜'));
  assert.match(text, /https:\/\//, 'den som får resultatet ska kunna klicka sig in');
  assert.ok(!text.includes('a') || !text.includes('itemId'));
  assert.equal(formatDuration(65000), '1:05');
});

test('streak för Dagens HP', () => {
  assert.equal(dailyStreak(['2026-12-01', '2026-12-02', '2026-12-03'], '2026-12-03'), 3);
  assert.equal(dailyStreak(['2026-12-01', '2026-12-02'], '2026-12-03'), 2, 'dagens pussel kan fortfarande göras');
  assert.equal(dailyStreak(['2026-12-01'], '2026-12-03'), 0);
  assert.equal(dailyStreak(['2026-12-31', '2027-01-01'], '2027-01-01'), 2);
});

test('Dagens HP sparas bara en gång per dag', () => {
  const recs: AnswerRecord[] = [{ itemId: 'a', delprov: 'ORD', correct: true, timeMs: 5000, timedOut: false, at: NOW }];
  const worse: AnswerRecord[] = [{ itemId: 'a', delprov: 'ORD', correct: false, timeMs: 5000, timedOut: false, at: NOW }];
  const first = finishDaily(initialState(), summarize('DAILY', recs), '2026-12-01', recs, NOW);
  const second = finishDaily(first.state, summarize('DAILY', worse), '2026-12-01', worse, NOW);
  assert.equal(second.result.correct, 1, 'första resultatet gäller');
  assert.equal(Object.keys(second.state.daily).length, 1);
});

test('gammalt sparat tillstånd utan daily läses in', () => {
  const old = JSON.stringify({ ...initialState(), daily: undefined, xp: 42 });
  const s = parseState(old);
  assert.equal(s.xp, 42);
  assert.deepEqual(s.daily, {});
});

// ---------- Påbörjat Dagens HP och streakfrysar ----------
import { freezesLeft, markDailyOpen, recordDailyAnswer, refreshForDay, resumeDaily } from './index';

const dayItems = (): Item[] => selectDaily(ALL, '2026-12-01');
const rec2 = (item: Item, correct: boolean): AnswerRecord => ({ itemId: item.id, delprov: item.delprov, correct, timeMs: 4000, timedOut: false, at: NOW });

test('påbörjat Dagens HP: svar sparas och man fortsätter där man slutade', () => {
  const items = dayItems();
  let s = markDailyOpen(initialState(), '2026-12-01', items[0].id);
  s = recordDailyAnswer(applyAnswer(s, items[0], rec2(items[0], true)), '2026-12-01', rec2(items[0], true));
  s = markDailyOpen(s, '2026-12-01', items[1].id);
  s = recordDailyAnswer(applyAnswer(s, items[1], rec2(items[1], true)), '2026-12-01', rec2(items[1], true));
  const r = resumeDaily(parseState(JSON.stringify(s)), '2026-12-01', items, NOW);
  assert.equal(r.records.length, 2);
  assert.ok(r.records.every((x) => x.correct));
});

test('påbörjat Dagens HP: en obesvarad, visad fråga räknas som fel', () => {
  const items = dayItems();
  let s = markDailyOpen(initialState(), '2026-12-01', items[0].id);
  s = recordDailyAnswer(applyAnswer(s, items[0], rec2(items[0], true)), '2026-12-01', rec2(items[0], true));
  s = markDailyOpen(s, '2026-12-01', items[1].id);
  const r = resumeDaily(s, '2026-12-01', items, NOW);
  assert.equal(r.records.length, 2);
  assert.equal(r.records[1].itemId, items[1].id);
  assert.equal(r.records[1].correct, false);
  // Att återuppta igen ska inte lägga till fler fel.
  const again = resumeDaily(r.state, '2026-12-01', items, NOW);
  assert.equal(again.records.length, 2);
});

test('påbörjat Dagens HP från en tidigare dag rensas', () => {
  const items = dayItems();
  const s = markDailyOpen(initialState(), '2026-12-01', items[0].id);
  assert.equal(refreshForDay(s, '2026-12-02').dailyProgress, null);
  assert.deepEqual(resumeDaily(s, '2026-12-02', items, NOW).records, []);
});

test('finishDaily rensar påbörjat pussel', () => {
  const items = dayItems();
  const s = markDailyOpen(initialState(), '2026-12-01', items[0].id);
  const recs = [rec2(items[0], true)];
  assert.equal(finishDaily(s, summarize('DAILY', recs), '2026-12-01', recs, NOW).state.dailyProgress, null);
});

const withDays = (days: string[], frozen: string[] = []) => {
  const s = initialState();
  for (const d of days) s.daily[d] = { number: 1, correct: 8, total: 8, timeMs: 1000, grid: 'GGGGGGGG' };
  s.frozenDays = frozen;
  return s;
};

test('streakfrys räddar en missad dag och visar besked', () => {
  const s = refreshForDay(withDays(['2026-12-01', '2026-12-02']), '2026-12-04');
  assert.deepEqual(s.frozenDays, ['2026-12-03']);
  assert.deepEqual(s.freezeNotice, ['2026-12-03']);
  assert.equal(dailyStreak(Object.keys(s.daily), '2026-12-04', s.frozenDays), 2);
  assert.equal(freezesLeft(s, '2026-12-04'), 1);
  // Körs igen samma dag: ingen ny frys.
  assert.deepEqual(refreshForDay(s, '2026-12-04').frozenDays, ['2026-12-03']);
});

test('streakfrys: två missade dagar går, tre gör det inte (och då sparas frysarna)', () => {
  assert.equal(refreshForDay(withDays(['2026-12-01']), '2026-12-04').frozenDays.length, 2);
  const broken = refreshForDay(withDays(['2026-12-01']), '2026-12-05');
  assert.equal(broken.frozenDays.length, 0);
  assert.equal(dailyStreak(Object.keys(broken.daily), '2026-12-05', broken.frozenDays), 0);
});

test('streakfrys: högst två per kalendermånad, nya frysar nästa månad', () => {
  const s = refreshForDay(withDays(['2026-12-10'], ['2026-12-03', '2026-12-05']), '2026-12-12');
  assert.equal(s.frozenDays.length, 2, 'decembers frysar är slut');
  const jan = refreshForDay(withDays(['2026-12-31']), '2027-01-02');
  assert.deepEqual(jan.frozenDays, ['2027-01-01']);
});

test('streakfrys används inte när man inte har någon streak', () => {
  assert.equal(refreshForDay(initialState(), '2026-12-04').frozenDays.length, 0);
});

test('gammal sparning utan frysar och påbörjat pussel läses in', () => {
  const old = JSON.stringify({ version: 1, rating: { ORD: 1000 }, answered: {}, lastSeen: {}, reviews: {}, xp: 3, playedDays: [], bestCombo: 0, daily: {} });
  const s = parseState(old);
  assert.equal(s.dailyProgress, null);
  assert.deepEqual(s.frozenDays, []);
  assert.equal(s.freezeNotice, null);
});

// ---------- Nivåmätare, förslag och tips ----------
import { countTip, masteryProgress, suggestDelprov } from './index';

test('nivåmätaren går från 0 till 1 inom en nivå', () => {
  assert.deepEqual(masteryProgress(850), { name: 'Nybörjare', nextName: 'Brons', progress: 0 });
  assert.equal(masteryProgress(1100).name, 'Brons');
  assert.equal(masteryProgress(1100).progress, 0.5);
  assert.equal(masteryProgress(2000).nextName, null);
  assert.equal(masteryProgress(500).progress, 0);
});

test('föreslagen del: inget för ny spelare, sedan otränad del, sedan svagaste', () => {
  const s = initialState();
  assert.equal(suggestDelprov(s), null);
  s.answered.ORD = 10;
  assert.equal(suggestDelprov(s), 'LÄS');
  for (const d of DELPROV) s.answered[d] = 5;
  s.rating.NOG = 900;
  assert.equal(suggestDelprov(s), 'NOG');
});

test('tips räknas och sparas', () => {
  let s = countTip(initialState(), 'nog');
  s = countTip(s, 'nog');
  assert.equal(parseState(JSON.stringify(s)).tipCounts.nog, 2);
  assert.deepEqual(parseState(JSON.stringify({ ...initialState(), tipCounts: undefined })).tipCounts, {});
});

test('nytt innehåll med startdatum ändrar inte pussel som redan har funnits', () => {
  const extra: Item[] = ALL.filter((i) => i.delprov === 'LÄS' || i.delprov === 'ORD').map((i) => ({
    ...i,
    id: `${i.id}-ny`,
    ...(i.delprov === 'LÄS' ? { passageId: `${(i as McItem).passageId}-ny` } : {}),
    since: '2026-12-10',
  })) as Item[];
  const bigger = [...ALL, ...extra];
  for (const day of ['2026-11-29', '2026-12-03', '2026-12-09']) {
    assert.deepEqual(selectDaily(bigger, day).map((i) => i.id), selectDaily(ALL, day).map((i) => i.id), day);
  }
  // Från startdatumet får det nya innehållet väljas.
  const later = Array.from({ length: 30 }, (_, k) => selectDaily(bigger, addDays('2026-12-10', k))).flat();
  assert.ok(later.some((i) => i.id.endsWith('-ny')));
});

test('ordfrågor: minst 300 unika ord, och nya ord kommer inte med i pussel före sitt startdatum', () => {
  assert.ok(ORD_POOL.length >= 300, `bara ${ORD_POOL.length} ord`);
  assert.equal(new Set(ORD_POOL.map((o) => o.word)).size, ORD_POOL.length);
  const late = ORD_POOL.filter((o) => o.since);
  assert.ok(late.length >= 100);
  const lateIds = new Set(late.map((o) => o.id));
  const first = late.map((o) => o.since!).sort()[0];
  for (let day = '2026-11-01'; day < first; day = addDays(day, 1)) {
    const ids = selectDaily(ORD_POOL, day).map((i) => i.id);
    assert.ok(!ids.some((id) => lateIds.has(id)), `nytt ord i pusslet ${day}`);
  }
});

test('Räcker informationen?: minst 100 uppgifter, och de nya har startdatum och blandade svar', () => {
  const nog = MC_POOL.filter((m) => m.delprov === 'NOG');
  assert.ok(nog.length >= 100, `bara ${nog.length} uppgifter`);
  const late = nog.filter((m) => m.since);
  assert.ok(late.length >= 30, `bara ${late.length} nya uppgifter`);
  // Minst tre nya sorters uppgifter (mallar), och alla fem svaren förekommer.
  const kinds = new Set(late.map((m) => m.tags[1]));
  for (const k of ['rea', 'andel', 'medelvärde', 'vinklar']) assert.ok(kinds.has(k), `mallen ${k} saknas`);
  for (let a = 0; a < 5; a++) assert.ok(late.some((m) => m.answer === a), `svar ${a} saknas`);
  // Påståendena i en uppgift är aldrig samma text, och samma par förekommer bara en gång.
  const pairs = new Set<string>();
  for (const m of nog) {
    assert.notEqual(m.statements![0], m.statements![1], m.id);
    const key = `${m.prompt}|${m.statements!.join('|')}`;
    assert.ok(!pairs.has(key), `${m.id} finns redan`);
    pairs.add(key);
  }
  // De nya uppgifterna kommer inte med i pussel före sitt startdatum.
  const lateIds = new Set(late.map((m) => m.id));
  const first = late.map((m) => m.since!).sort()[0];
  for (let day = '2026-11-01'; day < first; day = addDays(day, 1)) {
    assert.ok(!selectDaily(ALL, day).some((i) => lateIds.has(i.id)), `ny uppgift i pusslet ${day}`);
  }
});

test('Matteproblem: minst 130 uppgifter, och de nya har startdatum, nya mallar och unika alternativ', () => {
  const xyz = MC_POOL.filter((m) => m.delprov === 'XYZ');
  assert.ok(xyz.length >= 130, `bara ${xyz.length} uppgifter`);
  const late = xyz.filter((m) => m.since);
  assert.ok(late.length >= 40, `bara ${late.length} nya uppgifter`);
  // Minst tre nya sorters uppgifter (mallar).
  const tags = new Set(late.flatMap((m) => m.tags));
  for (const t of ['ekvationssystem', 'viktat medelvärde', 'skala', 'kombinatorik', 'olikheter', 'procentenheter']) assert.ok(tags.has(t), `mallen ${t} saknas`);
  // Varje fråga finns en gång och har fyra olika alternativ.
  const prompts = new Set<string>();
  for (const m of xyz) {
    // Provfrågor kan ha samma inledning ("Vilket svarsalternativ är korrekt?") men andra alternativ.
    const key = m.exam ? `${m.prompt}|${m.options.join('|')}` : m.prompt;
    assert.ok(!prompts.has(key), `${m.id} finns redan`);
    prompts.add(key);
    assert.equal(new Set(m.options).size, 4, m.id);
  }
  // De nya uppgifterna kommer inte med i pussel före sitt startdatum.
  const lateIds = new Set(late.map((m) => m.id));
  const first = late.map((m) => m.since!).sort()[0];
  for (let day = '2026-11-01'; day < first; day = addDays(day, 1)) {
    assert.ok(!selectDaily(ALL, day).some((i) => lateIds.has(i.id)), `ny uppgift i pusslet ${day}`);
  }
});

test('Jämför storlekar: minst 200 uppgifter, och de nya har startdatum, nya mallar och blandade svar', () => {
  assert.ok(KVA_POOL.length >= 200, `bara ${KVA_POOL.length} uppgifter`);
  const late = KVA_POOL.filter((k) => k.since);
  assert.ok(late.length >= 40, `bara ${late.length} nya uppgifter`);
  // Minst tre nya sorters uppgifter (mallar), och alla fyra svaren förekommer.
  const tags = new Set(late.flatMap((k) => k.tags));
  for (const t of ['jämförelse', 'pythagoras', 'median', 'delbarhet', 'enheter', 'kombinatorik']) assert.ok(tags.has(t), `mallen ${t} saknas`);
  for (const a of ['A', 'B', 'C', 'D']) assert.ok(late.some((k) => k.answer === a), `svar ${a} saknas`);
  // Samma jämförelse förekommer bara en gång, och de nya ligger sist.
  const keys = new Set(KVA_POOL.map((k) => `${k.premise}|${k.quantityI}|${k.quantityII}`));
  assert.equal(keys.size, KVA_POOL.length);
  const firstLate = KVA_POOL.findIndex((k) => k.since);
  assert.ok(KVA_POOL.slice(firstLate).every((k) => k.since), 'nya uppgifter ska ligga sist');
  // De nya uppgifterna kommer inte med i pussel före sitt startdatum.
  const lateIds = new Set(late.map((k) => k.id));
  const first = late.map((k) => k.since!).sort()[0];
  for (let day = '2026-11-01'; day < first; day = addDays(day, 1)) {
    assert.ok(!selectDaily(ALL, day).some((i) => lateIds.has(i.id)), `ny uppgift i pusslet ${day}`);
  }
});

// ---------- Din utveckling ----------
import { HISTORY_KEEP_DAYS, progressLines, PROGRESS_DAYS, recordHistory } from './index';

test('ett avslutat pass sparar en punkt per dag, bara för tränade delar', () => {
  const summary = summarize('KVA', [rec('k', true, 1000, 'KVA')]);
  let s: ReturnType<typeof initialState> = { ...initialState(), answered: { ...initialState().answered, KVA: 3 }, rating: { ...initialState().rating, KVA: 1062.4 } };
  s = finishSession(s, summary, NOW);
  assert.deepEqual(s.history, { '2026-12-01': { KVA: 1062 } });
  // Ett andra pass samma dag skriver över dagens punkt.
  s = finishSession({ ...s, rating: { ...s.rating, KVA: 1080 } }, summary, NOW + 3600_000);
  assert.deepEqual(s.history, { '2026-12-01': { KVA: 1080 } });
});

test('gamla punkter rensas efter HISTORY_KEEP_DAYS dagar', () => {
  const s = { ...initialState(), answered: { ...initialState().answered, ORD: 1 }, history: { '2026-09-01': { ORD: 900 }, '2026-11-20': { ORD: 950 } } };
  const next = recordHistory(s, NOW);
  assert.ok(HISTORY_KEEP_DAYS >= PROGRESS_DAYS);
  assert.deepEqual(Object.keys(next.history).sort(), ['2026-11-20', '2026-12-01']);
});

test('gammal sparning utan utveckling läses in med tom historik', () => {
  const old = JSON.stringify({ version: 1, rating: { ORD: 1000 }, answered: {}, lastSeen: {}, reviews: {}, xp: 3, playedDays: [], bestCombo: 0, daily: {} });
  assert.deepEqual(parseState(old).history, {});
  assert.deepEqual(parseState(JSON.stringify({ version: 1, history: 'trasig' })).history, {});
});

test('utvecklingen visar 30 dagar och börjar från nivån före perioden', () => {
  const s = {
    ...initialState(),
    answered: { ...initialState().answered, ORD: 40, KVA: 5 },
    history: {
      '2026-10-20': { ORD: 1040 }, // före perioden: blir startpunkt
      '2026-11-10': { ORD: 1060, KVA: 990 },
      '2026-12-01': { ORD: 1160, KVA: 1000 },
      '2026-12-05': { ORD: 2000 }, // efter "i dag": räknas inte
    },
  };
  const lines = progressLines(s, NOW);
  const ordLine = lines.find((l) => l.delprov === 'ORD')!;
  assert.deepEqual(ordLine.points.map((p) => [p.index, p.rating]), [[0, 1040], [8, 1060], [29, 1160]]);
  assert.equal(ordLine.points[0].day, '2026-11-02');
  assert.equal(ordLine.from, 'Nybörjare');
  assert.equal(ordLine.to, 'Silver');
  assert.equal(ordLine.change, 120);
  const kva = lines.find((l) => l.delprov === 'KVA')!;
  assert.deepEqual(kva.points.map((p) => p.index), [8, 29]);
  const nog = lines.find((l) => l.delprov === 'NOG')!;
  assert.equal(nog.trained, false);
  assert.equal(nog.points.length, 0);
  assert.equal(lines.length, 8);
});

// ---------- Rättningar från granskningen 24 december 2026 ----------

test('pusseldagen byts kl. 06 även när klockan ställs om (svensk tid)', () => {
  const tz = process.env.TZ;
  process.env.TZ = 'Europe/Stockholm';
  try {
    assert.equal(puzzleDay(new Date('2027-03-28T05:59:00').getTime()), '2027-03-27');
    assert.equal(puzzleDay(new Date('2027-03-28T06:00:00').getTime()), '2027-03-28');
    assert.equal(puzzleDay(new Date('2027-10-31T05:59:00').getTime()), '2027-10-30');
    assert.equal(puzzleDay(new Date('2027-10-31T06:00:00').getTime()), '2027-10-31');
  } finally {
    if (tz === undefined) delete process.env.TZ;
    else process.env.TZ = tz;
  }
});

const eightRecords = (): AnswerRecord[] =>
  DAILY_ORDER.map((d, i) => ({ itemId: `i${i}`, delprov: d, correct: i > 0, timeMs: 1000, timedOut: false, at: NOW }));

test('ett färdigspelat pussel räknas även om resultatet aldrig öppnades', () => {
  const s = { ...initialState(), dailyProgress: { dayKey: '2026-12-01', records: eightRecords(), openItemId: null } };
  const next = refreshForDay(s, '2026-12-02');
  assert.equal(next.daily['2026-12-01'].correct, 7);
  assert.equal(next.dailyProgress, null);
  assert.equal(next.frozenDays.length, 0);
  assert.ok(next.xp > 0);
});

test('ett halvspelat pussel räknas inte när dagen är slut', () => {
  const s = { ...initialState(), dailyProgress: { dayKey: '2026-12-01', records: eightRecords().slice(0, 7), openItemId: null } };
  assert.deepEqual(refreshForDay(s, '2026-12-02').daily, {});
});

test('samma dagspussel ger inte XP två gånger', () => {
  const recs = eightRecords();
  const first = finishDaily(initialState(), summarize('DAILY', recs), '2026-12-01', recs, NOW).state;
  assert.equal(finishDaily(first, summarize('DAILY', recs), '2026-12-01', recs, NOW).state.xp, first.xp);
});

test('parseState ersätter trasiga nivåer med startvärdet', () => {
  const s = parseState(JSON.stringify({ version: 1, rating: { ORD: null, KVA: 1200 }, answered: { ORD: 'x' } }));
  assert.equal(s.rating.ORD, 1000);
  assert.equal(s.rating.KVA, 1200);
  assert.equal(s.answered.ORD, 0);
});

// ---------- Dagens pass med fyra frågor, apelsinen och valfri klocka (28 december 2026) ----------
import { fillOrange, passParts, SHORT_PASS_START, showExtras, withinPace, PACE_SECONDS } from './index';

test('dagens pass: fyra frågor, ordet först, och högst fem minuter i provtakt', () => {
  assert.deepEqual(passParts('2026-12-28'), DAILY_ORDER, 'äldre dagar behåller sina åtta frågor');
  for (let k = 0; k < 120; k++) {
    const day = addDays(SHORT_PASS_START, k);
    const parts = selectDaily(ALL, day).map((i) => i.delprov);
    assert.deepEqual(parts, [...passParts(day)], day);
    assert.equal(parts.length, 4);
    assert.equal(parts[0], 'ORD');
    assert.equal(new Set(parts).size, 4, `${day}: samma del två gånger`);
    const seconds = parts.reduce((sum, d) => sum + PACE_SECONDS[d], 0);
    assert.ok(seconds <= 300, `${day}: ${seconds} sekunder`);
  }
});

test('fyra pass i rad täcker alla åtta delar, oavsett vilken dag man börjar', () => {
  for (let k = 0; k < 24; k++) {
    const seen = new Set<string>();
    for (let i = 0; i < 4; i++) for (const d of passParts(addDays(SHORT_PASS_START, k + i))) seen.add(d);
    assert.equal(seen.size, 8, `från dag ${k}`);
  }
});

test('apelsinen: fylls, blir hel och börjar om först när nästa del tränas', () => {
  let s = fillOrange(initialState(), ['ORD', 'KVA', 'ORD']);
  assert.deepEqual(s.orange, { parts: ['ORD', 'KVA'].sort((a, b) => DELPROV.indexOf(a as never) - DELPROV.indexOf(b as never)), whole: 0 });
  s = fillOrange(s, ['LÄS', 'MEK', 'ELF', 'XYZ', 'NOG', 'DTK']);
  assert.equal(s.orange.parts.length, 8);
  assert.equal(s.orange.whole, 1);
  s = fillOrange(s, ['MEK']);
  assert.deepEqual(s.orange, { parts: ['MEK'], whole: 1 });
});

test('utan klocka räknas inget svar som långsamt', () => {
  assert.equal(withinPace({ delprov: 'ORD', timeMs: 60000 }), false);
  assert.equal(withinPace({ delprov: 'ORD', timeMs: 60000, untimed: true }), true);
});

test('äldre sparningar: den som har spelat slipper prova på och behåller klockan', () => {
  const old = parseState(JSON.stringify({ version: 1, xp: 40, tipCounts: { pace: 1 } }));
  assert.equal(old.trialDone, true);
  assert.equal(old.timed, true);
  assert.deepEqual(old.orange, { parts: [], whole: 0 });
  const fresh = parseState(null);
  assert.equal(fresh.trialDone, false);
  assert.equal(fresh.timed, false);
  assert.equal(parseState(JSON.stringify({ ...old, timed: false })).timed, false, 'den som stänger av klockan får ha den avstängd');
  assert.equal(showExtras(fresh), false);
});

// ---------- Slå ihop framsteg från två enheter (merge.ts) ----------

/** En spelare som har svarat på några frågor. */
function played(start: PlayerState, answers: Array<[string, boolean, number]>): PlayerState {
  let p = start;
  for (const [id, correct, at] of answers) p = applyAnswer(p, ord(id), { ...rec(id, correct), at });
  const records = answers.map(([id, correct]) => rec(id, correct));
  return finishSession(p, summarize('ORD', records), answers[answers.length - 1][2]);
}

test('sammanslagning: en gäst som loggar in på ett konto med framsteg förlorar inget', () => {
  const account = played(initialState(), [['a', true, NOW - 5 * DAY_MS], ['b', false, NOW - 5 * DAY_MS], ['c', true, NOW - 5 * DAY_MS]]);
  const guest = played(initialState(), [['b', true, NOW], ['d', false, NOW]]);
  const m = mergePlayers(guest, account, null);
  assert.equal(m.xp, account.xp + guest.xp);
  assert.deepEqual(Object.keys(m.lastSeen).sort(), ['a', 'b', 'c', 'd']);
  assert.equal(m.answered.ORD, 3);
  assert.equal(m.rating.ORD, account.rating.ORD, 'nivån kommer från den sida som har svarat på mest');
  assert.equal(m.playedDays.length, 2);
  assert.deepEqual(Object.keys(m.reviews), ['d'], 'gästen klarade b senast, så b ska inte repeteras. d missades nyss');
  assert.ok(m.trialDone);
});

test('sammanslagning: samma framsteg två gånger räknas en gång', () => {
  const p = played(initialState(), [['a', true, NOW], ['b', false, NOW]]);
  assert.deepEqual(mergePlayers(p, p, syncBase(p)), p);
  // Två enheter som spelar var för sig från samma sparning.
  const phone = played(p, [['c', true, NOW + 1000]]);
  const computer = played(p, [['d', true, NOW + 2000]]);
  const m = mergePlayers(phone, computer, syncBase(p));
  assert.equal(m.xp, p.xp + (phone.xp - p.xp) + (computer.xp - p.xp));
  // Sparas resultatet och slås ihop en gång till ändras inget.
  assert.deepEqual(mergePlayers(m, m, syncBase(m)), m);
  assert.deepEqual(parseState(JSON.stringify(m)), m, 'går att spara och läsa in');
});

test('sammanslagning: planen kommer från den sida som ändrade den', () => {
  const a = { ...initialState(), plan: { goal: 'ny', when: 'next', minutes: 5 } as const };
  const b = { ...initialState(), plan: { goal: 'hoj', when: 'next', minutes: 30 } as const, timed: true };
  assert.deepEqual(mergePlayers(a, b, syncBase(a)).plan, b.plan, 'bara kontot har ändrats');
  assert.equal(mergePlayers(a, b, syncBase(a)).timed, true);
  assert.deepEqual(mergePlayers(a, b, syncBase(b)).plan, a.plan, 'enheten har ändrat planen');
  assert.deepEqual(mergePlayers(initialState(), b, null).plan, b.plan, 'en ny enhet tar kontots plan');
  assert.deepEqual(mergePlayers(a, b, null).plan, a.plan, 'den som nyss gjorde en plan behåller den');
});

test('sammanslagning: dagens pass, apelsinen och miniprovet', () => {
  const result = { number: 1, correct: 3, total: 4, grid: 'GGGX' } as unknown as PlayerState['daily'][string];
  const progress = { dayKey: '2026-12-01', records: [rec('a', true)], openItemId: null };
  const done = { ...initialState(), daily: { '2026-12-01': result } };
  const half = { ...initialState(), dailyProgress: progress };
  assert.equal(mergePlayers(half, done, null).dailyProgress, null, 'redan klart på den andra enheten');
  assert.deepEqual(mergePlayers(initialState(), half, null).dailyProgress, progress);
  const orangeA = { ...initialState(), orange: { parts: ['ORD', 'LÄS', 'MEK', 'ELF'] as PlayerState['orange']['parts'], whole: 2 } };
  const orangeB = { ...initialState(), orange: { parts: ['XYZ', 'KVA', 'NOG', 'DTK'] as PlayerState['orange']['parts'], whole: 1 } };
  assert.deepEqual([mergePlayers(orangeA, orangeB, null).orange.whole, mergePlayers(orangeA, orangeB, null).orange.parts.length], [4, 8], '2 + 1 och den som blev hel av båda');
  const exam = { ids: ['a'], choices: {}, deadline: NOW + 22 * 60000, seed: 1 };
  const handedIn = { ...initialState(), miniprovs: [{ at: NOW + 60000, correct: 1, total: 16, answered: 2, parts: {} }] };
  assert.equal(mergePlayers(handedIn, { ...initialState(), miniprov: exam }, null).miniprov, null, 'ett inlämnat prov börjar inte om');
  assert.deepEqual(mergePlayers(initialState(), { ...initialState(), miniprov: exam }, null).miniprov, exam);
});
