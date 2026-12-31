// Genomgången efter ett pass: frågan, spelarens svar och rätt svar som text. Delas av webben och appen.
import { KVA_OPTIONS, NOG_OPTIONS, type Item, type KvaAnswer } from '../core';
import { ALL_ITEMS } from './content';

const BY_ID = new Map<string, Item>(ALL_ITEMS.map((i) => [i.id, i]));
export const itemById = (id: string): Item | undefined => BY_ID.get(id);

/** Svarsalternativen i den ordning de står i innehållet. Ordfrågornas ordning blandas när de visas (presentOrd). */
export function optionsOf(item: Item): readonly string[] {
  if (item.delprov === 'KVA') return [KVA_OPTIONS.A, KVA_OPTIONS.B, KVA_OPTIONS.C, KVA_OPTIONS.D];
  return item.delprov === 'NOG' ? NOG_OPTIONS : item.options;
}

/** Texten i det valda svaret. shown = alternativen så som de visades (ordfrågor). */
export function choiceText(item: Item, choice: number | KvaAnswer, shown?: readonly string[]): string {
  if (typeof choice === 'string') return KVA_OPTIONS[choice];
  return (shown ?? optionsOf(item))[choice] ?? '';
}

export function rightText(item: Item): string {
  return item.delprov === 'KVA' ? KVA_OPTIONS[item.answer] : optionsOf(item)[item.answer];
}

/** Frågan på en rad, till listan i genomgången. */
export function questionText(item: Item): string {
  if (item.delprov === 'ORD') return item.word;
  if (item.delprov === 'KVA') return `${item.premise ? `${item.premise.replaceAll('\n', ' ')} ` : ''}I: ${item.quantityI} · II: ${item.quantityII}`;
  return item.prompt.replaceAll('___', '…').replaceAll('\n', ' ');
}
