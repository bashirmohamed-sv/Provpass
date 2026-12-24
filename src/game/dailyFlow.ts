import {
  applyAnswer,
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
import { completeArchive, completeDaily, completePractice, type SessionOutcome, type SessionProgress, type SessionResult } from './useSession';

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

/**
 * Uppdaterar sparat tillstånd när en fråga visas eller besvaras. Svaret räknas in i det senast
 * sparade tillståndet, så att inget som hänt under tiden (t.ex. i en annan flik) skrivs över.
 * dayKey anges bara för dagens pussel; i träning och arkiv sparas svaren men inte platsen i passet.
 */
export function applyProgress(current: PlayerState, event: SessionProgress, dayKey?: string): PlayerState {
  if (event.type === 'open') return dayKey ? markDailyOpen(current, dayKey, event.item.id) : current;
  const next = applyAnswer(current, event.item, event.record);
  return dayKey ? recordDailyAnswer(next, dayKey, event.record) : next;
}

/** Avslutar ett pass. current är det sparade tillståndet, där passets svar redan är inräknade. */
export function finishPass(current: PlayerState, outcome: SessionOutcome, dayKey?: string, archiveDay?: string): SessionResult {
  const o = { ...outcome, playerAfterAnswers: current };
  if (archiveDay) return completeArchive(o, archiveDay);
  if (outcome.kind === 'DAILY' && dayKey) return completeDaily(o, dayKey);
  return completePractice(o);
}

/** Hur långt spelaren har kommit i dagens pussel, eller null om det inte är påbörjat. */
export function dailyStarted(player: PlayerState, dayKey: string): number | null {
  const p = player.dailyProgress;
  if (!p || p.dayKey !== dayKey || player.daily[dayKey]) return null;
  return p.records.length;
}
