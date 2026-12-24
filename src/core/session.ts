import { expectedScore, itemRating } from './elo';
import { shuffle, type Rng } from './random';
import { DAY_MS, dueReviews } from './srs';
import { groupOf, SESSION_LENGTHS, type Delprov, type Item, type OrdItem, type PlayerState } from './types';

// Val av uppgifter till ett pass (se designdokumentet, "Adaptiv svårighet").

/** Högst så stor andel av passet är repetition. */
export const REVIEW_SHARE = 0.3;
/** Målzon i vanlig träning: 70–85 % sannolikhet att lyckas. Mitten = 0,775. */
export const TARGET_P = 0.775;
/** Samma uppgift visas inte igen inom 3 dagar (utom som repetition). */
export const MIN_REPEAT_MS = 3 * DAY_MS;

/**
 * Väljer uppgifter till ett träningspass. Frågor som hör till samma text eller
 * diagram (LÄS, ELF, DTK) väljs som en grupp och visas i följd, som på provet.
 */
export function selectItems<T extends Item>(
  pool: readonly T[],
  state: PlayerState,
  delprov: Delprov,
  now: number,
  rng: Rng,
  count: number = SESSION_LENGTHS[delprov],
): T[] {
  const own = pool.filter((i) => i.delprov === delprov);
  if (own.some((i) => groupOf(i))) return selectGroups(own, state, delprov, now, rng, count);

  const byId = new Map(own.map((i) => [i.id, i]));
  const chosen: T[] = [];
  const chosenIds = new Set<string>();

  // 1. Repetitioner som har förfallit.
  const maxReviews = Math.floor(count * REVIEW_SHARE);
  for (const r of dueReviews(state.reviews, now)) {
    if (chosen.length >= maxReviews) break;
    const item = byId.get(r.itemId);
    if (item) {
      chosen.push(item);
      chosenIds.add(item.id);
    }
  }

  // 2. Nya uppgifter nära målzonen. Uppgifter som setts nyligen undviks
  //    i första hand men används om poolen tar slut.
  const rating = state.rating[delprov];
  const fresh: T[] = [];
  const recent: T[] = [];
  for (const item of own) {
    if (chosenIds.has(item.id)) continue;
    const seen = state.lastSeen[item.id];
    // Fler förfallna repetitioner än taket tillåter väntar till nästa pass.
    const waiting = state.reviews[item.id] !== undefined && state.reviews[item.id].dueAt <= now;
    if (waiting || (seen !== undefined && now - seen < MIN_REPEAT_MS)) recent.push(item);
    else fresh.push(item);
  }

  // Avståndet räknas ut en gång per uppgift: med ny slump i varje jämförelse blir sorteringen fel.
  const rankedFresh = shuffle(fresh, rng)
    .map((item) => ({ item, distance: Math.abs(expectedScore(rating, itemRating(item.difficulty)) - TARGET_P) + rng() * 0.05 }))
    .sort((a, b) => a.distance - b.distance)
    .map((x) => x.item);
  const rankedRecent = recent.slice().sort((a, b) => (state.lastSeen[a.id] ?? 0) - (state.lastSeen[b.id] ?? 0));

  // Ta ett urval bland de bästa kandidaterna för att få variation.
  const need = count - chosen.length;
  const shortlist = rankedFresh.slice(0, Math.max(need * 3, need));
  for (const item of shuffle(shortlist, rng).slice(0, need)) {
    chosen.push(item);
    chosenIds.add(item.id);
  }
  for (const item of rankedRecent) {
    if (chosen.length >= count) break;
    chosen.push(item);
  }

  return shuffle(chosen, rng);
}

function selectGroups<T extends Item>(
  own: readonly T[],
  state: PlayerState,
  delprov: Delprov,
  now: number,
  rng: Rng,
  count: number,
): T[] {
  const groups = new Map<string, T[]>();
  for (const item of own) {
    const g = groupOf(item) ?? item.id;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push(item);
  }
  const rating = state.rating[delprov];
  const scored = shuffle([...groups.values()], rng).map((items) => {
    const lastSeen = Math.max(0, ...items.map((i) => state.lastSeen[i.id] ?? 0));
    const due = items.some((i) => state.reviews[i.id] && state.reviews[i.id].dueAt <= now);
    const avgP = items.reduce((s, i) => s + expectedScore(rating, itemRating(i.difficulty)), 0) / items.length;
    // Lägre poäng = bättre. Förfallna repetitioner först, sedan oläst, sedan närhet till målzonen.
    const recentPenalty = lastSeen && now - lastSeen < MIN_REPEAT_MS ? 10 + (lastSeen / now) : 0;
    const score = (due ? -5 : 0) + recentPenalty + Math.abs(avgP - TARGET_P) + rng() * 0.1;
    return { items, score, lastSeen };
  });
  scored.sort((a, b) => a.score - b.score || a.lastSeen - b.lastSeen);

  const chosen: T[] = [];
  for (const g of scored) {
    if (chosen.length >= count) break;
    // Frågorna om en text behåller sin ordning (de följer texten).
    chosen.push(...g.items);
  }
  return chosen;
}

/** ORD-alternativen blandas vid varje visning, så att spelaren inte lär sig positionen. */
export function presentOrd(item: OrdItem, rng: Rng): { options: string[]; answer: number } {
  const order = shuffle([0, 1, 2, 3, 4], rng);
  return { options: order.map((i) => item.options[i]), answer: order.indexOf(item.answer) };
}
