import type { ReviewEntry } from './types';

// Spaced repetition. Startintervall enligt designdokumentet: 1, 3, 7, 16, 35 dagar.
// En FSRS-modell kan ersätta detta när det finns data.

export const DAY_MS = 24 * 60 * 60 * 1000;
export const INTERVAL_DAYS = [1, 3, 7, 16, 35];

/** Ett felsvar: uppgiften läggs (eller återförs) först i kön och repeteras i morgon. */
export function onWrong(itemId: string, now: number): ReviewEntry {
  return { itemId, stage: 0, dueAt: now + INTERVAL_DAYS[0] * DAY_MS };
}

/**
 * Ett rätt svar på en uppgift som ligger i kön: nästa steg.
 * Returnerar null när sista steget är klart, då lämnar uppgiften kön.
 */
export function onCorrect(entry: ReviewEntry, now: number): ReviewEntry | null {
  const nextStage = entry.stage + 1;
  if (nextStage >= INTERVAL_DAYS.length) return null;
  return { ...entry, stage: nextStage, dueAt: now + INTERVAL_DAYS[nextStage] * DAY_MS };
}

export function dueReviews(reviews: Record<string, ReviewEntry>, now: number): ReviewEntry[] {
  return Object.values(reviews)
    .filter((r) => r.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt);
}
