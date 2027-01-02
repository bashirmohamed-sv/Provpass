// Träning utöver dagens pass: blandade frågor så länge man vill, och de frågor man har missat.
import { createRng, dueReviews, groupOf, selectItems, shuffle, type Delprov, type Item, type PlayerState } from '../core';
import { itemsFor } from './content';
import { itemById } from './review';

/** Så många missar tas med i ett pass. Resten kommer i nästa. */
export const MISSES_PER_PASS = 20;

/** Frågor som senast besvarades fel, äldst först. Svarar man rätt försvinner de ur listan. */
export function missedItems(player: PlayerState): Item[] {
  return Object.values(player.reviews)
    .filter((r) => r.stage === 0)
    .sort((a, b) => a.dueAt - b.dueAt)
    .map((r) => itemById(r.itemId))
    .filter((i): i is Item => !!i);
}

/** Ett pass med missar. Frågor om samma text eller diagram hamnar efter varandra, så att man läser texten en gång. */
export function missesPass(player: PlayerState): Item[] {
  const picked = missedItems(player).slice(0, MISSES_PER_PASS);
  const out: Item[] = [];
  for (const item of picked) {
    if (out.includes(item)) continue;
    const g = groupOf(item);
    out.push(...(g ? picked.filter((i) => groupOf(i) === g) : [item]));
  }
  return out;
}

/** Delarna i "Som på provet": långa texter, engelska lucktexter och uppgifter med flera diagram. */
const EXAM_PARTS: readonly Delprov[] = ['LÄS', 'DTK', 'ELF'];
const isExamLike = (i: Item) => i.tags.includes('prov');

/**
 * En uppgift i provets längd och svårighet, med alla sina frågor. Den del man har gjort minst av kommer först,
 * och i den delen det man inte har sett, oavsett spelarens nivå: provet anpassar sig inte heller.
 */
export function examPass(player: PlayerState, now: number): { kind: Delprov; items: Item[] } {
  const rng = createRng(now >>> 0);
  const parts = EXAM_PARTS.map((kind) => {
    const groups = new Map<string, Item[]>();
    for (const i of itemsFor(kind).filter(isExamLike)) groups.set(groupOf(i)!, [...(groups.get(groupOf(i)!) ?? []), i]);
    const list = shuffle([...groups.values()], rng).map((items) => ({ items, seen: Math.max(...items.map((i) => player.lastSeen[i.id] ?? 0)) }));
    return { kind, done: list.filter((g) => g.seen > 0).length / list.length, best: list.sort((a, b) => a.seen - b.seen)[0].items };
  });
  const { kind, best } = parts.reduce((a, b) => (b.done < a.done ? b : a));
  return { kind, items: best };
}

/** En omgång blandade frågor: korta frågor oftast, och en text eller ett diagram i slutet. */
const MIX: ReadonlyArray<readonly [Delprov, number]> = [['ORD', 3], ['MEK', 2], ['KVA', 2], ['XYZ', 1], ['NOG', 1]];
const LONG: readonly Delprov[] = ['LÄS', 'DTK', 'ELF'];
/** Så många gamla missar blandas in i varje omgång när det är dags att repetera dem. */
const MIX_REVIEWS = 2;

/**
 * Nästa omgång i "Blandade frågor". Anropas igen när frågorna tar slut, så att man kan öva hur länge som helst.
 * used = frågor som redan har visats i passet. Svårigheten följer spelarens nivå i varje del.
 */
export function mixBatch(player: PlayerState, now: number, used: readonly string[] = []): Item[] {
  const rng = createRng((now + used.length * 7919) >>> 0);
  const seen = new Set(used);
  const reviews = dueReviews(player.reviews, now)
    .map((r) => itemById(r.itemId))
    .filter((i): i is Item => !!i && !groupOf(i) && !seen.has(i.id))
    .slice(0, MIX_REVIEWS);
  reviews.forEach((i) => seen.add(i.id));
  const short: Item[] = [...reviews];
  for (const [d, n] of MIX) {
    const pool = itemsFor(d).filter((i) => !seen.has(i.id));
    short.push(...selectItems(pool, player, d, now, rng, Math.max(0, n - reviews.filter((i) => i.delprov === d).length)));
  }
  // Den långa delen som har tränats minst kommer först, så att alla tre kommer med.
  const round = Math.floor(used.length / 9);
  const long = [...LONG].sort((a, b) => player.answered[a] - player.answered[b])[round === 0 ? 0 : Math.floor(rng() * LONG.length)];
  // De längsta texterna hör till träningen i en del i taget, inte till blandningen.
  const pool = itemsFor(long).filter((i) => !seen.has(i.id) && !('long' in i && i.long));
  // Två frågor om samma text räcker: sedan är det dags för något annat.
  return [...shuffle(short, rng), ...selectItems(pool, player, long, now, rng, 1).slice(0, 2)];
}
