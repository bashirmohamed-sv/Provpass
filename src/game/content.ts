import type { ChartSpec, Delprov, Item, KvaItem, McItem, OrdItem, Passage } from '../core';
import chartsJson from '../content/charts.json';
import kvaJson from '../content/kva.json';
import mcJson from '../content/mc.json';
import ordJson from '../content/ord.json';
import passagesJson from '../content/passages.json';

// Innehållet ligger i separata JSON-filer (byggs av scripts/build-content.ts) så att
// det kan bytas ut eller utökas, t.ex. med licensierat material, utan att koden ändras.

export const ORD_ITEMS = ordJson as unknown as OrdItem[];
export const KVA_ITEMS = kvaJson as unknown as KvaItem[];
export const MC_ITEMS = mcJson as unknown as McItem[];
export const ALL_ITEMS: Item[] = [...ORD_ITEMS, ...KVA_ITEMS, ...MC_ITEMS];

export const PASSAGES = new Map((passagesJson as unknown as Passage[]).map((p) => [p.id, p]));
export const CHARTS = new Map((chartsJson as unknown as ChartSpec[]).map((c) => [c.id, c]));

const byDelprov = new Map<Delprov, Item[]>();
for (const item of ALL_ITEMS) {
  if (!byDelprov.has(item.delprov)) byDelprov.set(item.delprov, []);
  byDelprov.get(item.delprov)!.push(item);
}

export function itemsFor(d: Delprov): Item[] {
  return byDelprov.get(d) ?? [];
}
