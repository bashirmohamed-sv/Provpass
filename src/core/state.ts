import { itemRating, outcome, START_RATING, updateRating } from './elo';
import { summarize, withinPace, type SessionSummary } from './scoring';
import { addDays, DAILY_ORDER, dailyResult, type DailyResult } from './daily';
import { onCorrect, onWrong } from './srs';
import { DELPROV, PACE_SECONDS, perDelprov, type AnswerRecord, type Delprov, type Item, type MiniprovProgress, type Plan, type PlayerState } from './types';

export function initialState(): PlayerState {
  return {
    version: 1,
    rating: perDelprov(START_RATING),
    answered: perDelprov(0),
    lastSeen: {},
    reviews: {},
    xp: 0,
    playedDays: [],
    bestCombo: 0,
    daily: {},
    dailyProgress: null,
    frozenDays: [],
    freezeNotice: null,
    tipCounts: {},
    strategy: { errors: {}, unlocked: [] },
    history: {},
    orange: { parts: [], whole: 0 },
    trialDone: false,
    goal: null,
    timed: false,
    miniprov: null,
    miniprovs: [],
    plan: null,
  };
}

/** Uppdaterar förmåga, historik och repetitionskö efter ett svar. Muterar inte indata. */
export function applyAnswer(state: PlayerState, item: Item, record: AnswerRecord): PlayerState {
  const d = item.delprov;
  const score = outcome(record.correct, withinPace(record));
  const rating = updateRating(state.rating[d], itemRating(item.difficulty), score, state.answered[d]);

  const reviews = { ...state.reviews };
  const existing = reviews[item.id];
  if (!record.correct) {
    reviews[item.id] = onWrong(item.id, record.at);
  } else if (existing) {
    const next = onCorrect(existing, record.at);
    if (next) reviews[item.id] = next;
    else delete reviews[item.id];
  }

  return {
    ...state,
    rating: { ...state.rating, [d]: rating },
    answered: { ...state.answered, [d]: state.answered[d] + 1 },
    lastSeen: { ...state.lastSeen, [item.id]: record.at },
    reviews,
  };
}

export function localDay(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function finishSession(state: PlayerState, summary: SessionSummary, now: number): PlayerState {
  const today = localDay(now);
  const playedDays = state.playedDays.includes(today) ? state.playedDays : [...state.playedDays, today];
  return recordHistory({
    ...state,
    trialDone: true,
    xp: state.xp + summary.xp,
    playedDays,
    bestCombo: Math.max(state.bestCombo, summary.bestCombo),
  }, now);
}

// ---------- Apelsinen ----------

/**
 * Varje del som tränas fyller en klyfta. När alla åtta är fyllda är apelsinen hel.
 * Den visas hel tills nästa del tränas; då börjar en ny.
 */
export function fillOrange(state: PlayerState, trained: readonly Delprov[]): PlayerState {
  if (trained.length === 0) return state;
  const start = state.orange.parts.length >= DELPROV.length ? [] : state.orange.parts;
  const parts = DELPROV.filter((d) => start.includes(d) || trained.includes(d));
  const whole = state.orange.whole + (parts.length === DELPROV.length ? 1 : 0);
  return { ...state, orange: { parts, whole } };
}

/** Räkning av XP, stjärnor, kombo och strategikort visas först när spelaren har kommit i gång. */
export function showExtras(state: PlayerState): boolean {
  return state.playedDays.length >= 3;
}

// ---------- Din utveckling ----------

/** Hur många dagar bakåt som sparas. Skärmen visar 30, resten är marginal. */
export const HISTORY_KEEP_DAYS = 60;

/**
 * Sparar dagens nivå i varje del som har tränats. Spelas flera pass samma dag
 * skrivs dagens punkt över, så det blir en punkt per dag (nivån vid dagens slut).
 */
export function recordHistory(state: PlayerState, now: number): PlayerState {
  const today = localDay(now);
  const point: Partial<Record<Delprov, number>> = {};
  for (const d of DELPROV) if (state.answered[d] > 0) point[d] = Math.round(state.rating[d]);
  const oldest = addDays(today, -HISTORY_KEEP_DAYS);
  const history: PlayerState['history'] = {};
  for (const [day, p] of Object.entries(state.history)) if (day > oldest && day !== today) history[day] = p;
  history[today] = point;
  return { ...state, history };
}

/** Sparar ett slutfört Dagens HP. Ett pussel kan bara slutföras en gång per dag. */
export function finishDaily(
  state: PlayerState,
  summary: SessionSummary,
  dayKey: string,
  records: AnswerRecord[],
  now: number,
): { state: PlayerState; result: DailyResult } {
  const existing = state.daily[dayKey];
  // Redan avslutat (t.ex. i en annan flik): ge inte XP en gång till.
  if (existing) return { state: { ...state, dailyProgress: null }, result: existing };
  const result = dailyResult(dayKey, records);
  const base = fillOrange(finishSession(state, summary, now), records.map((r) => r.delprov));
  return { state: { ...base, daily: { ...state.daily, [dayKey]: result }, dailyProgress: null }, result };
}

// ---------- Påbörjat Dagens HP ----------
// Framstegen sparas efter varje fråga. Den som avbryter kan fortsätta där hen slutade
// samma pusseldag, men kan inte börja om och få samma uppgifter igen.

/** Markerar att en fråga i Dagens HP visas. */
export function markDailyOpen(state: PlayerState, dayKey: string, itemId: string): PlayerState {
  const prev = state.dailyProgress?.dayKey === dayKey ? state.dailyProgress : { dayKey, records: [], openItemId: null };
  return { ...state, dailyProgress: { ...prev, openItemId: itemId } };
}

/** Sparar ett svar i Dagens HP. state ska redan ha svaret inräknat (applyAnswer). */
export function recordDailyAnswer(state: PlayerState, dayKey: string, record: AnswerRecord): PlayerState {
  const prev = state.dailyProgress?.dayKey === dayKey ? state.dailyProgress.records : [];
  return { ...state, dailyProgress: { dayKey, records: [...prev, record], openItemId: null } };
}

/**
 * Återupptar dagens pussel. En fråga som visades men lämnades obesvarad räknas som fel,
 * så att man inte kan titta på en fråga, avbryta och tänka i lugn och ro.
 */
export function resumeDaily(state: PlayerState, dayKey: string, items: readonly Item[], now: number): { state: PlayerState; records: AnswerRecord[] } {
  const p = state.dailyProgress;
  if (!p || p.dayKey !== dayKey) return { state: { ...state, dailyProgress: null }, records: [] };
  let next = state;
  const records = [...p.records];
  const open = p.openItemId ? items.find((i) => i.id === p.openItemId) : undefined;
  if (open && !records.some((r) => r.itemId === open.id)) {
    const missed: AnswerRecord = { itemId: open.id, delprov: open.delprov, correct: false, timeMs: PACE_SECONDS[open.delprov] * 1000, timedOut: true, at: now };
    next = applyAnswer(next, open, missed);
    records.push(missed);
  }
  return { state: { ...next, dailyProgress: { dayKey, records, openItemId: null } }, records };
}

// ---------- Streakfrysar ----------

export const FREEZES_PER_MONTH = 2;

export function freezesLeft(state: PlayerState, dayKey: string): number {
  const month = dayKey.slice(0, 7);
  return Math.max(0, FREEZES_PER_MONTH - state.frozenDays.filter((d) => d.startsWith(month)).length);
}

/**
 * Körs när en ny pusseldag börjar. Rensar gamla, oavslutade pussel och använder
 * streakfrysar för missade dagar, om det finns en streak att rädda och frysar räcker
 * för alla missade dagar. Annars används inga frysar (de sparas till senare).
 */
export function refreshForDay(state: PlayerState, todayKey: string): PlayerState {
  let next = state;
  // Alla frågor besvarade men "Se resultatet" aldrig tryckt: pusslet är klart och ska räknas.
  const old = next.dailyProgress;
  if (old && old.dayKey !== todayKey && old.records.length >= DAILY_ORDER.length) {
    next = finishDaily(next, summarize('DAILY', old.records), old.dayKey, old.records, old.records[old.records.length - 1].at).state;
  }
  if (next.dailyProgress && next.dailyProgress.dayKey !== todayKey) next = { ...next, dailyProgress: null };

  const covered = new Set([...Object.keys(next.daily), ...next.frozenDays]);
  const yesterday = addDays(todayKey, -1);
  if (covered.has(yesterday)) return next;
  const earlier = [...covered].filter((d) => d < todayKey).sort();
  const last = earlier[earlier.length - 1];
  if (!last || !next.daily[last] && !next.frozenDays.includes(last)) return next;

  const missing: string[] = [];
  for (let d = addDays(last, 1); d < todayKey; d = addDays(d, 1)) missing.push(d);
  const perMonth = new Map<string, number>();
  for (const d of missing) perMonth.set(d.slice(0, 7), (perMonth.get(d.slice(0, 7)) ?? 0) + 1);
  for (const [month, n] of perMonth) {
    const used = next.frozenDays.filter((d) => d.startsWith(month)).length;
    if (used + n > FREEZES_PER_MONTH) return next;
  }
  return { ...next, frozenDays: [...next.frozenDays, ...missing], freezeNotice: [...(next.freezeNotice ?? []), ...missing] };
}

/** Antal dagar i rad, räknat bakåt från i dag eller i går (streaken bryts inte förrän dagen är slut). */
export function streak(playedDays: string[], now: number): number {
  const days = new Set(playedDays);
  const DAY = 24 * 60 * 60 * 1000;
  let cursor = now;
  if (!days.has(localDay(cursor))) cursor -= DAY;
  let count = 0;
  while (days.has(localDay(cursor))) {
    count++;
    cursor -= DAY;
  }
  return count;
}

/** Nivåernas namn och var de börjar (förmåga). */
export const LEVELS: ReadonlyArray<readonly [string, number]> = [
  ['Nybörjare', 0],
  ['Brons', 1050],
  ['Silver', 1150],
  ['Guld', 1250],
  ['Platina', 1350],
  ['Diamant', 1450],
];

/**
 * Nivå och hur långt det är kvar till nästa, för en nivåmätare.
 * progress är 0–1 inom den nuvarande nivån. Nybörjare räknas från 850.
 */
export function masteryProgress(rating: number): { name: string; nextName: string | null; progress: number } {
  let i = 0;
  while (i + 1 < LEVELS.length && rating >= LEVELS[i + 1][1]) i++;
  const from = i === 0 ? 850 : LEVELS[i][1];
  const to = i + 1 < LEVELS.length ? LEVELS[i + 1][1] : null;
  const progress = to === null ? 1 : Math.max(0, Math.min(1, (rating - from) / (to - from)));
  return { name: LEVELS[i][0], nextName: i + 1 < LEVELS.length ? LEVELS[i + 1][0] : null, progress };
}

/**
 * Vilken del som föreslås för träning i dag: först en del som aldrig har tränats,
 * annars den med lägst förmåga. null för en helt ny spelare.
 */
export function suggestDelprov(state: PlayerState): Delprov | null {
  const total = DELPROV.reduce((s, d) => s + state.answered[d], 0);
  if (total === 0) return null;
  const untried = DELPROV.find((d) => state.answered[d] === 0);
  if (untried) return untried;
  return [...DELPROV].sort((a, b) => state.rating[a] - state.rating[b])[0];
}

/** Ökar räknaren för ett tips. Används för förklaringar som bara visas de första gångerna. */
export function countTip(state: PlayerState, tip: string): PlayerState {
  return { ...state, tipCounts: { ...state.tipCounts, [tip]: (state.tipCounts[tip] ?? 0) + 1 } };
}

/** Enkel nivåvisning från förmågan, som en föraning om delprovsmästerskapen. */
export function masteryLevel(rating: number): { name: string; next: number | null } {
  const levels = LEVELS;
  let name = levels[0][0];
  let next: number | null = levels[1][1];
  for (let i = 0; i < levels.length; i++) {
    if (rating >= levels[i][1]) {
      name = levels[i][0];
      next = i + 1 < levels.length ? levels[i + 1][1] : null;
    }
  }
  return { name, next };
}

/** Tiden är slut. */
export const isMiniprovOver = (p: MiniprovProgress, now: number): boolean => now >= p.deadline;

/** Behåller bara riktiga tal; trasiga värden ersätts av startvärdet. */
function numbers<T extends Record<string, number>>(base: T, saved: Partial<T> | undefined): T {
  const out: Record<string, number> = { ...base };
  for (const [k, v] of Object.entries(saved ?? {})) if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
  return out as T;
}

function validPlan(p: Plan | null | undefined): Plan | null {
  const ok = !!p && ['ny', 'hoj', 'kolla'].includes(p.goal) && ['next', 'later', 'unsure'].includes(p.when) && [5, 15, 30].includes(p.minutes);
  return ok ? { goal: p.goal, when: p.when, minutes: p.minutes } : null;
}

/** Säker inläsning av sparat tillstånd; trasig eller gammal data ger ett nytt tillstånd. */
export function parseState(raw: string | null | undefined): PlayerState {
  if (!raw) return initialState();
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    if (parsed.version !== 1) return initialState();
    const base = initialState();
    // Äldre sparningar saknar de nya delproven: fyll på med startvärden.
    return {
      ...base,
      ...parsed,
      rating: numbers(base.rating, parsed.rating),
      answered: numbers(base.answered, parsed.answered),
      daily: { ...base.daily, ...(parsed.daily ?? {}) },
      dailyProgress: parsed.dailyProgress ?? null,
      frozenDays: parsed.frozenDays ?? [],
      freezeNotice: parsed.freezeNotice ?? null,
      tipCounts: { ...(parsed.tipCounts ?? {}) },
      strategy: { errors: { ...(parsed.strategy?.errors ?? {}) }, unlocked: [...(parsed.strategy?.unlocked ?? [])] },
      history: parsed.history && typeof parsed.history === 'object' ? { ...parsed.history } : {},
      orange: { parts: DELPROV.filter((d) => parsed.orange?.parts?.includes(d)), whole: parsed.orange?.whole ?? 0 },
      // Sparningar från före 28 december 2026: den som redan har spelat behöver inte prova på, och behåller klockan.
      trialDone: parsed.trialDone ?? ((parsed.xp ?? 0) > 0 || Object.keys(parsed.daily ?? {}).length > 0),
      goal: parsed.goal ?? null,
      timed: parsed.timed ?? (parsed.tipCounts?.pace ?? 0) > 0,
      miniprov: Array.isArray(parsed.miniprov?.ids) && typeof parsed.miniprov.deadline === 'number' ? { ...parsed.miniprov, choices: { ...(parsed.miniprov.choices ?? {}) } } : null,
      miniprovs: Array.isArray(parsed.miniprovs) ? [...parsed.miniprovs] : [],
      plan: validPlan(parsed.plan),
    } as PlayerState;
  } catch {
    return initialState();
  }
}
