import { createRng, shuffle } from './random';
import { withinPace } from './scoring';
import { groupOf, type AnswerRecord, type Delprov, type Difficulty, type Item } from './types';

// Dagens pass (hette tidigare Dagens HP och Dagens pussel). Alla spelare får samma uppgifter samma dag.
// Ett nytt pussel släpps kl. 06:00 lokal tid. Svårigheten växer under veckan:
// måndag lätt, fredag svår.

export const RELEASE_HOUR = 6;
/** Pussel nummer 1. */
export const LAUNCH_DAY = '2026-11-29';
/** Dagens HP: en uppgift per delprov, i den här ordningen (designdokumentet, "Dagens HP"). */
export const DAILY_ORDER: readonly Delprov[] = ['ORD', 'KVA', 'MEK', 'XYZ', 'LÄS', 'NOG', 'ELF', 'DTK'];

/**
 * Från och med den här dagen har passet fyra frågor i stället för åtta, så att det tar högst fem minuter:
 * dagens ord, två snabba frågor och en längre. Äldre dagar behåller sina åtta frågor.
 */
export const SHORT_PASS_START = '2026-12-29';
const QUICK_PAIRS: ReadonlyArray<readonly [Delprov, Delprov]> = [['MEK', 'KVA'], ['XYZ', 'MEK'], ['KVA', 'XYZ']];
const LONG_PARTS: readonly Delprov[] = ['LÄS', 'NOG', 'ELF', 'DTK'];

/** Vilka delar som ingår i en dags pass, i ordning. Fyra pass i rad täcker alla åtta delar. */
export function passParts(dayKey: string): readonly Delprov[] {
  if (dayKey < SHORT_PASS_START) return DAILY_ORDER;
  const n = Math.round((keyToUtc(dayKey) - keyToUtc(SHORT_PASS_START)) / (24 * HOUR_MS));
  return ['ORD', ...QUICK_PAIRS[n % QUICK_PAIRS.length], LONG_PARTS[n % LONG_PARTS.length]];
}

const HOUR_MS = 60 * 60 * 1000;

/** Svårighetsintervall per veckodag (0 = söndag). */
export const WEEKDAY_BANDS: Record<number, [Difficulty, Difficulty]> = {
  1: [1, 2],
  2: [2, 3],
  3: [2, 3],
  4: [3, 4],
  5: [4, 5],
  6: [2, 4],
  0: [2, 4],
};

export const WEEKDAY_NAMES = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];

const pad = (n: number) => String(n).padStart(2, '0');

function keyFromLocal(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function keyToUtc(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const d = new Date(keyToUtc(key) + days * 24 * HOUR_MS);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function weekday(key: string): number {
  return new Date(keyToUtc(key)).getUTCDay();
}

/** Vilket pussel som gäller vid en viss tidpunkt. Före kl. 06 gäller gårdagens. */
export function puzzleDay(now: number): string {
  // Räknas på klockslaget, inte på 6 timmar bakåt, så att det stämmer även när klockan ställs om.
  const d = new Date(now);
  const key = keyFromLocal(d);
  return d.getHours() < RELEASE_HOUR ? addDays(key, -1) : key;
}

/** Pusslets nummer, 1 för lanseringsdagen. */
export function puzzleNumber(dayKey: string): number {
  return Math.round((keyToUtc(dayKey) - keyToUtc(LAUNCH_DAY)) / (24 * HOUR_MS)) + 1;
}

/** Tidpunkt då nästa pussel släpps. */
export function nextReleaseAt(now: number): number {
  const d = new Date(now);
  d.setHours(RELEASE_HOUR, 0, 0, 0);
  if (d.getTime() <= now) d.setDate(d.getDate() + 1);
  return d.getTime();
}

/** En uppgift (eller text/diagram) i Dagens HP återkommer tidigast efter så här många dagar. */
export const DAILY_COOLDOWN_DAYS = 28;

const dailyCache = new Map<string, Item[]>();

/**
 * Plockar dagens uppgifter: en per del som ingår i dagens pass (passParts). Urvalet räknas fram dag för dag från
 * lanseringen, så att alla spelare får samma uppgifter. En uppgift återkommer inte
 * inom DAILY_COOLDOWN_DAYS dagar så länge poolen räcker; för texter och diagram
 * gäller spärren hela texten/diagrammet. Räcker poolen inte tas det som använts
 * längst tillbaka. Räcker svårighetsbandet inte tas närmaste svårighet.
 */
export function selectDaily(items: readonly Item[], dayKey: string): Item[] {
  const target = Math.max(1, puzzleNumber(dayKey));
  const cacheKey = `${items.length}:${items[0]?.id}:${items[items.length - 1]?.id}:${target}`;
  const cached = dailyCache.get(cacheKey);
  if (cached) return cached;

  // Enheter per delprov: en enskild uppgift, eller en text/ett diagram med sina frågor.
  type Unit = { key: string; items: Item[]; since: string };
  const units = new Map<Delprov, Unit[]>();
  for (const d of DAILY_ORDER) units.set(d, []);
  const unitIndex = new Map<string, Unit>();
  for (const item of [...items].sort((a, b) => a.id.localeCompare(b.id))) {
    if (!units.has(item.delprov)) continue;
    const key = groupOf(item) ?? item.id;
    let unit = unitIndex.get(key);
    if (!unit) {
      unit = { key, items: [], since: '' };
      unitIndex.set(key, unit);
      units.get(item.delprov)!.push(unit);
    }
    unit.items.push(item);
    // En text/ett diagram får användas först när alla dess frågor får det.
    if (item.since && item.since > unit.since) unit.since = item.since;
  }

  const lastUsed = new Map<string, number>();
  let result: Item[] = [];

  for (let n = 1; n <= target; n++) {
    const key = addDays(LAUNCH_DAY, n - 1);
    const [lo, hi] = WEEKDAY_BANDS[weekday(key)];
    const mid = (lo + hi) / 2;
    const rng = createRng(n * 7919);
    const inBand = (i: Item) => i.difficulty >= lo && i.difficulty <= hi;
    result = [];
    for (const d of passParts(key)) {
      // Innehåll som lagts till senare finns inte med för dagar före sitt startdatum.
      const list = units.get(d)!.filter((u) => u.since <= key);
      if (list.length === 0) continue;
      const fresh = list.filter((u) => {
        const used = lastUsed.get(u.key);
        return used === undefined || n - used >= DAILY_COOLDOWN_DAYS;
      });
      let unit: Unit | undefined;
      const bandFresh = shuffle(fresh.filter((u) => u.items.some(inBand)), rng);
      if (bandFresh.length) unit = bandFresh[0];
      else if (fresh.length) {
        unit = shuffle(fresh, rng).sort((a, b) => dist(a.items, mid) - dist(b.items, mid))[0];
      } else {
        unit = list.slice().sort((a, b) => (lastUsed.get(a.key) ?? 0) - (lastUsed.get(b.key) ?? 0))[0];
      }
      lastUsed.set(unit.key, n);
      const candidates = unit.items.filter(inBand);
      const pickFrom = candidates.length ? candidates : unit.items;
      result.push(pickFrom[Math.floor(rng() * pickFrom.length)]);
    }
  }

  dailyCache.set(cacheKey, result);
  return result;
}

function dist(items: Item[], mid: number): number {
  return Math.min(...items.map((i) => Math.abs(i.difficulty - mid)));
}

export type GridCell = 'G' | 'Y' | 'X';

/** G = rätt i provtakt, Y = rätt men långsamt, X = fel eller tiden slut. */
export function gridFor(records: readonly AnswerRecord[]): GridCell[] {
  return records.map((r) => (r.correct ? (withinPace(r) ? 'G' : 'Y') : 'X'));
}

const EMOJI: Record<GridCell, string> = { G: '🍊', Y: '🍊', X: '⬜' };
/** Adressen som följer med när ett resultat delas. */
export const SITE_URL = 'https://bashirmohamed-sv.github.io/Provpass/';

export function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${pad(total % 60)}`;
}

export interface DailyResult {
  number: number;
  correct: number;
  total: number;
  timeMs: number;
  grid: string;
}

export function dailyResult(dayKey: string, records: readonly AnswerRecord[]): DailyResult {
  return {
    number: puzzleNumber(dayKey),
    correct: records.filter((r) => r.correct).length,
    total: records.length,
    timeMs: records.reduce((s, r) => s + r.timeMs, 0),
    grid: gridFor(records).join(''),
  };
}

/** Så många tidigare dagars pussel går att spela i efterhand. */
export const ARCHIVE_DAYS = 7;

/** Tidigare pusseldagar som finns i arkivet, nyast först. Inga dagar före lanseringen. */
export function archiveDays(todayKey: string): string[] {
  const days: string[] = [];
  for (let i = 1; i <= ARCHIVE_DAYS; i++) {
    const d = addDays(todayKey, -i);
    if (d >= LAUNCH_DAY) days.push(d);
  }
  return days;
}

/** Text att dela. Visar aldrig uppgifterna, så att ingen får facit. */
export function shareText(r: DailyResult): string {
  const squares = r.grid.split('').map((c) => EMOJI[c as GridCell] ?? '⬜').join('');
  return `Klyftig #${r.number}: ${r.correct} av ${r.total}\n${squares}\nKlarar du dagens pass? ${SITE_URL}`;
}

/**
 * Dagar i rad med slutfört Dagens HP. Streaken bryts inte förrän dagens pussel har gått ut.
 * Dagar som räddats av en streakfrys håller streaken vid liv men räknas inte som spelade.
 */
export function dailyStreak(completedDays: readonly string[], todayKey: string, frozenDays: readonly string[] = []): number {
  const days = new Set(completedDays);
  const frozen = new Set(frozenDays);
  let cursor = days.has(todayKey) ? todayKey : addDays(todayKey, -1);
  let count = 0;
  while (days.has(cursor) || frozen.has(cursor)) {
    if (days.has(cursor)) count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}
