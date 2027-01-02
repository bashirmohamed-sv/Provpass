import type { AnswerRecord, Delprov, SessionKind } from './types';
import { PACE_SECONDS } from './types';

// Poäng, kombo och stjärnor för ett pass.

export const BASE_POINTS = 100;
export const MAX_TIME_BONUS = 50;
export const MAX_COMBO_STEPS = 10;

const paceOf = (r: Pick<AnswerRecord, 'delprov' | 'paceMs'>) => r.paceMs ?? PACE_SECONDS[r.delprov] * 1000;

/** Svarade spelaren inom provtakten? Utan klocka räknas inget svar som långsamt. */
export function withinPace(record: Pick<AnswerRecord, 'delprov' | 'timeMs' | 'untimed' | 'paceMs'>): boolean {
  return !!record.untimed || record.timeMs <= paceOf(record);
}

/** Kombomultiplikator för Ordblixt: +10 % per rätt svar i rad, högst 2,0. */
export function comboMultiplier(delprov: Delprov, combo: number): number {
  if (delprov !== 'ORD') return 1;
  return 1 + 0.1 * Math.min(combo, MAX_COMBO_STEPS);
}

/**
 * Poäng för ett svar. combo = antal rätt i rad före detta svar.
 * Tidsbonus i proportion till kvarvarande provtakt.
 */
export function pointsFor(record: AnswerRecord, comboBefore: number): number {
  if (!record.correct) return 0;
  const pace = paceOf(record);
  const left = Math.max(0, pace - record.timeMs);
  const timeBonus = Math.round((left / pace) * MAX_TIME_BONUS);
  return Math.round((BASE_POINTS + timeBonus) * comboMultiplier(record.delprov, comboBefore));
}

export interface SessionSummary {
  kind: SessionKind;
  total: number;
  correct: number;
  points: number;
  bestCombo: number;
  allWithinPace: boolean;
  stars: 0 | 1 | 2 | 3;
  xp: number;
  avgTimeMs: number;
}

/**
 * Stjärnor för ett pass om 10 uppgifter:
 * 1 stjärna = minst 60 % rätt, 2 = minst 80 % rätt,
 * 3 = minst 80 % rätt och alla rätta svar inom provtakt.
 */
export function stars(correct: number, total: number, allWithinPace: boolean): 0 | 1 | 2 | 3 {
  if (total === 0) return 0;
  const share = correct / total;
  if (share >= 0.8 && allWithinPace) return 3;
  if (share >= 0.8) return 2;
  if (share >= 0.6) return 1;
  return 0;
}

export function summarize(kind: SessionKind, records: AnswerRecord[]): SessionSummary {
  let combo = 0;
  let bestCombo = 0;
  let points = 0;
  for (const r of records) {
    points += pointsFor(r, combo);
    combo = r.correct ? combo + 1 : 0;
    bestCombo = Math.max(bestCombo, combo);
  }
  const correct = records.filter((r) => r.correct).length;
  const allWithinPace = records.filter((r) => r.correct).every(withinPace);
  const avgTimeMs = records.length ? records.reduce((s, r) => s + r.timeMs, 0) / records.length : 0;
  return {
    kind,
    total: records.length,
    correct,
    points,
    bestCombo,
    allWithinPace,
    stars: stars(correct, records.length, allWithinPace),
    // XP belönar insats: 2 per uppgift + 1 per rätt svar.
    xp: records.length * 2 + correct,
    avgTimeMs,
  };
}
