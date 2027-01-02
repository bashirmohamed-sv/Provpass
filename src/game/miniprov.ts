// Miniprov på tid: två frågor från varje del. Man kan hoppa mellan frågorna och ändra sig, och får facit efteråt.
// Frågorna väljs lika svåra för alla (inte efter spelarens nivå), så att resultaten går att jämföra över tid.
import {
  applyAnswer, createRng, DELPROV, fillOrange, finishSession, groupOf, KVANT, PACE_SECONDS, presentOrd, shuffle, summarize, VERBAL,
  type AnswerRecord, type Delprov, type Item, type KvaAnswer, type MiniprovProgress, type MiniprovResult, type PlayerState,
} from '../core';
import { itemsFor } from './content';
import { choiceText, itemById, optionsOf } from './review';
import { applyStrategy, type StrategyCard } from './strategy';

export const MINIPROV_PER_PART = 2;
export const MINIPROV_COUNT = DELPROV.length * MINIPROV_PER_PART;
/** Provtakten för alla frågor, avrundad till hela minuter. */
export const MINIPROV_MINUTES = Math.round((DELPROV.reduce((s, d) => s + PACE_SECONDS[d], 0) * MINIPROV_PER_PART) / 60);
/** Så många resultat sparas. */
const KEEP = 20;

const KVA_KEYS: readonly KvaAnswer[] = ['A', 'B', 'C', 'D'];

/** En lättare och en svårare fråga från varje del. För texter och diagram: två frågor om samma. */
export function pickMiniprov(player: PlayerState, seed: number): Item[] {
  const rng = createRng(seed);
  // Frågor man inte har sett kommer först, sedan de som visades för längst sedan.
  const rank = <T,>(list: T[], seen: (x: T) => number) => shuffle(list, rng).sort((a, b) => seen(a) - seen(b));
  const out: Item[] = [];
  for (const d of [...VERBAL, ...KVANT]) {
    // Långa texter och lucktexter ryms inte i provtakten för två frågor.
    const own = itemsFor(d).filter((i) => !('long' in i && i.long));
    if (own.some((i) => groupOf(i))) {
      const groups = new Map<string, Item[]>();
      for (const i of own) groups.set(groupOf(i)!, [...(groups.get(groupOf(i)!) ?? []), i]);
      // Texter med en enda fråga hör till träningen: här ska två frågor handla om samma text.
      const best = rank([...groups.values()].filter((g) => g.length >= MINIPROV_PER_PART), (g) => Math.max(...g.map((i) => player.lastSeen[i.id] ?? 0)))[0];
      out.push(...best.slice(0, MINIPROV_PER_PART));
    } else {
      const ranked = rank([...own], (i) => player.lastSeen[i.id] ?? 0);
      const easy = ranked.find((i) => i.difficulty <= 2)!;
      out.push(easy, ranked.find((i) => i.difficulty >= 3 && i !== easy)!);
    }
  }
  return out;
}

export function startMiniprov(player: PlayerState, now: number): PlayerState {
  const seed = now >>> 0;
  return { ...player, miniprov: { ids: pickMiniprov(player, seed).map((i) => i.id), choices: {}, deadline: now + MINIPROV_MINUTES * 60000, seed } };
}

/** Frågorna i ett påbörjat miniprov, eller null om någon har försvunnit ur innehållet. */
export function miniprovItems(p: MiniprovProgress): Item[] | null {
  const items = p.ids.map(itemById);
  return items.every((i) => !!i) ? (items as Item[]) : null;
}

/** Alternativen så som de visas. Ordfrågornas ordning blandas, men lika varje gång samma prov öppnas. */
export function miniprovOptions(p: MiniprovProgress, item: Item, index: number): readonly string[] {
  return item.delprov === 'ORD' ? presentOrd(item, createRng(p.seed + index)).options : optionsOf(item);
}

/** Sparar eller ändrar svaret på en fråga. */
export function answerMiniprov(player: PlayerState, itemId: string, choice: number): PlayerState {
  if (!player.miniprov) return player;
  return { ...player, miniprov: { ...player.miniprov, choices: { ...player.miniprov.choices, [itemId]: choice } } };
}

export interface MiniprovOutcome {
  player: PlayerState;
  result: MiniprovResult;
  /** En post per fråga, i ordning. Obesvarade har choice = undefined. */
  records: AnswerRecord[];
  newCards: StrategyCard[];
}

/**
 * Rättar provet. Obesvarade frågor räknas som fel i provresultatet, men påverkar inte nivån
 * och hamnar inte bland missarna: spelaren hann kanske aldrig läsa dem.
 */
export function finishMiniprov(player: PlayerState, now: number): MiniprovOutcome | null {
  const p = player.miniprov;
  const items = p && miniprovItems(p);
  if (!p || !items) return null;
  const records = items.map((item, index): AnswerRecord => {
    const choice = p.choices[item.id];
    const answered = choice !== undefined;
    const shown = miniprovOptions(p, item, index);
    const correct = answered && (
      item.delprov === 'ORD' ? shown[choice] === item.options[item.answer]
      : item.delprov === 'KVA' ? KVA_KEYS[choice] === item.answer
      : choice === item.answer
    );
    return {
      itemId: item.id, delprov: item.delprov, correct, timeMs: PACE_SECONDS[item.delprov] * 1000, timedOut: !answered, untimed: true, at: now,
      ...(answered ? { choice: choiceText(item, choice, shown) } : {}),
    };
  });
  const answered = records.filter((r) => !r.timedOut);
  let next: PlayerState = { ...player, miniprov: null };
  for (const r of answered) next = applyAnswer(next, itemById(r.itemId)!, r);
  const parts: Partial<Record<Delprov, number>> = {};
  for (const d of DELPROV) parts[d] = records.filter((r) => r.delprov === d && r.correct).length;
  const result: MiniprovResult = { at: now, correct: records.filter((r) => r.correct).length, total: records.length, answered: answered.length, parts };
  if (answered.length > 0) {
    next = fillOrange(finishSession(next, summarize('MINIPROV', answered), now), answered.map((r) => r.delprov));
    next = { ...next, miniprovs: [...next.miniprovs, result].slice(-KEEP) };
  }
  const s = applyStrategy(next, answered);
  return { player: s.state, result, records, newCards: s.unlocked };
}

/** "Bäst hittills: 12 av 16", eller null före första provet. */
export function bestMiniprov(player: PlayerState): MiniprovResult | null {
  return player.miniprovs.reduce<MiniprovResult | null>((best, r) => (!best || r.correct > best.correct ? r : best), null);
}
