// Din utveckling: nivån i varje del över de senaste dagarna.
// Ren logik; skärmarna i webb och app ritar resultatet.
import { addDays } from './daily';
import { localDay, masteryProgress } from './state';
import { DELPROV, type Delprov, type PlayerState } from './types';

/** Antal dagar som visas på skärmen, i dag inräknad. */
export const PROGRESS_DAYS = 30;

export interface ProgressPoint {
  /** Dag (YYYY-MM-DD). */
  day: string;
  /** 0 = första dagen i perioden, PROGRESS_DAYS − 1 = i dag. */
  index: number;
  rating: number;
}

export interface ProgressLine {
  delprov: Delprov;
  /** Punkter i tidsordning. En punkt med index 0 kan vara nivån från före perioden. */
  points: ProgressPoint[];
  /** Har delen någonsin tränats? */
  trained: boolean;
  /** Nivån när perioden började (eller första sparade dagen), och nu. */
  from: string | null;
  to: string | null;
  /** Ändring i förmåga under perioden (0 om det bara finns en punkt). */
  change: number;
}

/**
 * En linje per del. Finns en sparad dag från före perioden används den som startpunkt
 * vid periodens början, så att linjen visar var spelaren stod när perioden började.
 */
export function progressLines(state: PlayerState, now: number, days = PROGRESS_DAYS): ProgressLine[] {
  const today = localDay(now);
  const first = addDays(today, -(days - 1));
  const sortedDays = Object.keys(state.history).filter((d) => d <= today).sort();
  return DELPROV.map((d) => {
    const points: ProgressPoint[] = [];
    let before: number | null = null;
    for (const day of sortedDays) {
      const v = state.history[day]?.[d];
      if (typeof v !== 'number' || !Number.isFinite(v)) continue;
      if (day < first) before = v;
      else points.push({ day, index: dayIndex(first, day), rating: v });
    }
    if (before !== null && (points.length === 0 || points[0].index > 0)) points.unshift({ day: first, index: 0, rating: before });
    const start = points[0]?.rating;
    const end = points[points.length - 1]?.rating;
    return {
      delprov: d,
      points,
      trained: state.answered[d] > 0,
      from: start === undefined ? null : masteryProgress(start).name,
      to: end === undefined ? null : masteryProgress(end).name,
      change: start === undefined || end === undefined ? 0 : end - start,
    };
  });
}

/** Antal dagar från first till day (båda YYYY-MM-DD). */
function dayIndex(first: string, day: string): number {
  let n = 0;
  for (let d = first; d < day && n < 400; d = addDays(d, 1)) n++;
  return n;
}
