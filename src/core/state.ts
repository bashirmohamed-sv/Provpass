import { itemRating, outcome, START_RATING, updateRating } from './elo';
import { withinPace, type SessionSummary } from './scoring';
import { dailyResult, type DailyResult } from './daily';
import { onCorrect, onWrong } from './srs';
import { perDelprov, type AnswerRecord, type Item, type PlayerState } from './types';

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
  return {
    ...state,
    xp: state.xp + summary.xp,
    playedDays,
    bestCombo: Math.max(state.bestCombo, summary.bestCombo),
  };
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
  const result = existing ?? dailyResult(dayKey, records);
  const base = finishSession(state, summary, now);
  return { state: { ...base, daily: { ...state.daily, [dayKey]: result } }, result };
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

/** Enkel nivåvisning från förmågan, som en föraning om delprovsmästerskapen. */
export function masteryLevel(rating: number): { name: string; next: number | null } {
  const levels: Array<[string, number]> = [
    ['Nybörjare', 0],
    ['Brons', 1050],
    ['Silver', 1150],
    ['Guld', 1250],
    ['Platina', 1350],
    ['Diamant', 1450],
  ];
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
      rating: { ...base.rating, ...(parsed.rating ?? {}) },
      answered: { ...base.answered, ...(parsed.answered ?? {}) },
      daily: { ...base.daily, ...(parsed.daily ?? {}) },
    } as PlayerState;
  } catch {
    return initialState();
  }
}
