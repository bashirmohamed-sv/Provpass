// Lucktexter (ELF): delar upp texten i vanlig text och luckor. Delas av webben och appen.
import type { Item, Passage } from '../core';

export type PassagePart = { text: string } | { gap: number; word: string | null; current: boolean };

/** Så många luckor är redan besvarade när frågan visas. done = frågan själv är besvarad, all = genomgången efteråt. */
export function filledGaps(item: Item, state: 'open' | 'done' | 'all'): number {
  const gap = ('gap' in item && item.gap) || 0;
  return state === 'all' ? Infinity : state === 'done' ? gap : gap - 1;
}

/** Ett stycke som text och luckor. Besvarade luckor får det rätta ordet, så att texten går att läsa i ett svep. */
export function passageParts(passage: Passage, para: string, item: Item, filled: number): PassagePart[] {
  const current = 'gap' in item ? item.gap : undefined;
  return para.split(/\[\[(\d+)\]\]/).map((s, i): PassagePart => {
    if (i % 2 === 0) return { text: s };
    const gap = Number(s);
    return { gap, word: gap <= filled ? passage.gaps?.[gap - 1] ?? null : null, current: gap === current };
  });
}

/** Visas under en tabell som är bredare än skärmen. */
export const WIDE_TABLE_NOTE = 'Dra tabellen i sidled för att se alla kolumner.';

/** Raden under rubriken på en lång text. */
export const LONG_TEXT_NOTE = 'Lång text, som på provet. Ta den tid du behöver.';
