import type { Difficulty } from './types';

// Elo-liknande förmågeskattning (se designdokumentet, "Inlärningsmotorn").
// Används tills uppgifterna har tillräckligt med svar för IRT-kalibrering.

export const START_RATING = 1000;

/** Startvärde för en uppgifts svårighet innan kalibrering: 1 → 700, 5 → 1300. */
export function itemRating(difficulty: Difficulty): number {
  return 550 + difficulty * 150;
}

/** Sannolikhet att spelaren svarar rätt. */
export function expectedScore(playerRating: number, itemRatingValue: number): number {
  return 1 / (1 + Math.pow(10, (itemRatingValue - playerRating) / 400));
}

/** K-faktorn minskar när vi vet mer om spelaren: 64 → 16. */
export function kFactor(answeredCount: number): number {
  return Math.max(16, 64 - 2 * answeredCount);
}

/**
 * Utfall för ett svar. Rätt inom provtakt = 1. Rätt men långsamt = 0,7,
 * eftersom ett så långsamt svar inte hade gått att ge på provet. Fel = 0.
 */
export function outcome(correct: boolean, withinPace: boolean): number {
  if (!correct) return 0;
  return withinPace ? 1 : 0.7;
}

export function updateRating(
  playerRating: number,
  itemRatingValue: number,
  score: number,
  answeredCount: number,
): number {
  const p = expectedScore(playerRating, itemRatingValue);
  return playerRating + kFactor(answeredCount) * (score - p);
}
