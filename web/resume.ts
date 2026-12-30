// Träning som pågår finns kvar om sidan laddas om. Sparas bara för fliken (sessionStorage) och försvinner när den stängs.
// Svaren ligger redan i spelaren; här sparas bara var i passet man var. Dagens pass och miniprovet sparas för sig.
import type { AnswerRecord, Item, SessionKind } from '../src/core';
import { itemById } from '../src/game/review';

const KEY = 'klyftig.pass.v1';
const MAX_AGE_MS = 12 * 60 * 60 * 1000;

export interface OpenPass { kind: SessionKind; items: Item[]; records: AnswerRecord[]; seed: number }

export function savePass(kind: SessionKind, pass: { ids: string[]; records: AnswerRecord[]; seed: number }) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ kind, ...pass, at: Date.now() }));
  } catch {
    /* lagring är inte tillgänglig */
  }
}

export function clearPass() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* lagring är inte tillgänglig */
  }
}

/** Passet som pågick när sidan laddades om, eller null. Något konstigt i det sparade ger också null. */
export function loadPass(now = Date.now()): OpenPass | null {
  try {
    const p = JSON.parse(window.sessionStorage.getItem(KEY) ?? 'null');
    if (!p || !Array.isArray(p.ids) || !Array.isArray(p.records) || typeof p.seed !== 'number' || now - p.at > MAX_AGE_MS) return null;
    const items = p.ids.map((id: string) => itemById(id)).filter(Boolean) as Item[];
    if (items.length !== p.ids.length || p.records.some((r: AnswerRecord, i: number) => r.itemId !== p.ids[i])) return null;
    // Alla frågor är besvarade: då finns inget att fortsätta med.
    return p.records.length < items.length ? { kind: p.kind, items, records: p.records, seed: p.seed } : null;
  } catch {
    return null;
  }
}
