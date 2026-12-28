// Prova på: tre lätta frågor utan klocka som är det första en ny spelare möter.
// Samma tre för alla en viss dag. På hemsidan visas ordet direkt (web/landing.mjs); resten spelas i spelet.
import { applyAnswer, fillOrange, PACE_SECONDS, type AnswerRecord, type Item, type PlayerState } from '../core';
import { ALL_ITEMS } from './content';
import { dayIndex, trialIds } from './trialPick';

/** Här sparar hemsidan svaret på första ordet, så att spelet kan fortsätta på fråga två. */
export const TRIAL_KEY = 'klyftig.prova.v1';

export function trialItems(now: number): Item[] {
  const d = new Date(now);
  return trialIds(dayIndex(d.getFullYear(), d.getMonth() + 1, d.getDate())).map((id) => {
    const item = ALL_ITEMS.find((i) => i.id === id);
    if (!item) throw new Error(`Prova på: uppgiften ${id} finns inte`);
    return item;
  });
}

/** Läser svaret från hemsidan. Ger tom lista om det saknas eller gäller ett annat ord. */
export function answeredOnSite(raw: string | null, items: readonly Item[], now: number): AnswerRecord[] {
  try {
    const saved = JSON.parse(raw ?? 'null') as { id?: string; correct?: boolean } | null;
    if (!saved || saved.id !== items[0].id || typeof saved.correct !== 'boolean') return [];
    return [{ itemId: items[0].id, delprov: items[0].delprov, correct: saved.correct, timeMs: PACE_SECONDS[items[0].delprov] * 1000, timedOut: false, untimed: true, at: now }];
  } catch {
    return [];
  }
}

/** Räknar in svaren från hemsidan. Svaren i spelet räknas in fråga för fråga, som i alla pass. */
export function applySiteAnswers(player: PlayerState, items: readonly Item[], records: readonly AnswerRecord[]): PlayerState {
  return records.reduce((p, r) => applyAnswer(p, items.find((i) => i.id === r.itemId)!, r), player);
}

/** Avslutar "prova på": tre klyftor fylls, men det räknas inte som en dag i rad och ger inga poäng. */
export function finishTrial(player: PlayerState, records: readonly AnswerRecord[]): PlayerState {
  return { ...fillOrange(player, records.map((r) => r.delprov)), trialDone: true };
}
