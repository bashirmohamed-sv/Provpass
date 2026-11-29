import {
  markDailyOpen,
  puzzleDay,
  recordDailyAnswer,
  refreshForDay,
  resumeDaily,
  selectDaily,
  summarize,
  type AnswerRecord,
  type Item,
  type PlayerState,
} from '../core';
import { ALL_ITEMS } from './content';
import type { SessionOutcome, SessionProgress } from './useSession';

// Flödet för Dagens HP som delas av webb och app: starta eller återuppta,
// spara efter varje fråga, och avsluta direkt om alla frågor redan är besvarade.

export interface DailyStart {
  dayKey: string;
  items: Item[];
  /** Spelaren efter att ett eventuellt pausat pussel har återupptagits. Ska sparas. */
  player: PlayerState;
  /** Svar som redan har getts i dag. */
  records: AnswerRecord[];
  /** Satt om alla frågor redan är besvarade: passet ska avslutas direkt med detta utfall. */
  outcome: SessionOutcome | null;
}

/** Uppgifterna i ett tidigare dagars pussel (samma som alla fick den dagen). */
export function archiveItems(dayKey: string): Item[] {
  return selectDaily(ALL_ITEMS, dayKey);
}

export function startDaily(player: PlayerState, now = Date.now()): DailyStart {
  const dayKey = puzzleDay(now);
  const items = selectDaily(ALL_ITEMS, dayKey);
  const resumed = resumeDaily(refreshForDay(player, dayKey), dayKey, items, now);
  const done = resumed.records.length >= items.length;
  return {
    dayKey,
    items,
    player: resumed.state,
    records: resumed.records,
    outcome: done
      ? { kind: 'DAILY', summary: summarize('DAILY', resumed.records), records: resumed.records, playerAfterAnswers: resumed.state, ratingBefore: resumed.state.rating }
      : null,
  };
}

/** Uppdaterar sparat tillstånd när en fråga visas eller besvaras i Dagens HP. */
export function applyDailyProgress(current: PlayerState, dayKey: string, event: SessionProgress): PlayerState {
  if (event.type === 'open') return markDailyOpen(current, dayKey, event.item.id);
  // event.player har svaret inräknat; framstegen hämtas från det senast sparade tillståndet.
  return recordDailyAnswer({ ...event.player, dailyProgress: current.dailyProgress, tipCounts: mergeTips(event.player.tipCounts, current.tipCounts) }, dayKey, event.record);
}

/** Slår ihop två räknare för tips och behåller det högsta värdet för varje tips. */
export function mergeTips(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
}

/** Hur långt spelaren har kommit i dagens pussel, eller null om det inte är påbörjat. */
export function dailyStarted(player: PlayerState, dayKey: string): number | null {
  const p = player.dailyProgress;
  if (!p || p.dayKey !== dayKey || player.daily[dayKey]) return null;
  return p.records.length;
}
