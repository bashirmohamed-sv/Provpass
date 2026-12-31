// Mätningen från spelet. Gör ingenting när sidan öppnas som en fil eller i testerna av spelet. Se web/measure.mjs.
import type { SessionKind } from '../src/core';

declare global {
  interface Window {
    klyftig?: { m: (event: string, props?: Record<string, string | number>) => void; ask: () => void; close: () => void; choice: () => 'ja' | 'nej' | null; choose: (v: 'ja' | 'nej') => void; head: () => void };
  }
}

export const track = (event: string, props?: Record<string, string | number>) => window.klyftig?.m(event, props);

/** Vad passet heter i statistiken, utan å, ä och ö. */
export const passType = (kind: SessionKind) => ({ DAILY: 'dagens', MIX: 'blandat', MISSES: 'missar', MINIPROV: 'miniprov', LÄS: 'LAS' } as Record<string, string>)[kind] ?? kind;
