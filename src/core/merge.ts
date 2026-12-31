// Slår ihop framsteg från två håll: enheten man spelar på och kontot. Används när man loggar in och när två enheter har spelat var för sig.
// Regeln är att ingen ska förlora något. Summor (XP och hela apelsiner) räknas från senaste sparningen, så att inget räknas dubbelt.
import { DELPROV, type PlayerState } from './types';

/** Det som behövs om senaste gången enheten och kontot var lika. null = enheten har aldrig sparat till kontot. */
export interface SyncBase {
  xp: number;
  whole: number;
  /** Planen och inställningarna som text, för att se vilken sida som har ändrat dem. */
  choices: string;
}

/** Miniprovets längd (samma som MINIPROV_MINUTES i src/game/miniprov.ts, testas). */
export const EXAM_MS = 22 * 60 * 1000;

const choices = (p: PlayerState) => JSON.stringify([p.plan, p.goal, p.timed]);
export const syncBase = (p: PlayerState): SyncBase => ({ xp: p.xp, whole: p.orange.whole, choices: choices(p) });

const union = (a: readonly string[], b: readonly string[]) => [...new Set([...a, ...b])].sort();

function maxima(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
  return out;
}

export function mergePlayers(local: PlayerState, remote: PlayerState, base: SyncBase | null): PlayerState {
  const gained = (now: number, before: number) => Math.max(0, now - before);
  const rating = { ...remote.rating };
  const answered = { ...remote.answered };
  for (const d of DELPROV) {
    // Den sida som har svarat på flest frågor vet mest om nivån.
    if (local.answered[d] > remote.answered[d]) {
      rating[d] = local.rating[d];
      answered[d] = local.answered[d];
    }
  }

  // Den sida som såg frågan sist avgör om den ska repeteras.
  const reviews: PlayerState['reviews'] = {};
  for (const id of union(Object.keys(local.reviews), Object.keys(remote.reviews))) {
    const newest = (local.lastSeen[id] ?? 0) >= (remote.lastSeen[id] ?? 0) ? local : remote;
    if (newest.reviews[id]) reviews[id] = newest.reviews[id];
  }

  const history: PlayerState['history'] = { ...remote.history };
  for (const [day, point] of Object.entries(local.history)) history[day] = { ...remote.history[day], ...point };

  // Dagens pass går bara att göra en gång. Finns det på båda sidor gäller det som sparades i kontot.
  const daily = { ...local.daily, ...remote.daily };
  const open = [local.dailyProgress, remote.dailyProgress].filter((p) => p && !daily[p.dayKey]);
  const dailyProgress = open.sort((a, b) => b!.dayKey.localeCompare(a!.dayKey) || b!.records.length - a!.records.length)[0] ?? null;

  const whole = remote.orange.whole + gained(local.orange.whole, base?.whole ?? 0);
  const parts = DELPROV.filter((d) => local.orange.parts.includes(d) || remote.orange.parts.includes(d));
  const oneFull = local.orange.parts.length === DELPROV.length || remote.orange.parts.length === DELPROV.length;

  // Har enheten ändrat planen sedan sist gäller den, annars kontots. En ny enhet utan plan tar kontots plan.
  const mine = base ? choices(local) !== base.choices : local.plan !== null || local.goal !== null;
  const chosen = mine ? local : remote;

  // Ett miniprov som redan är inlämnat på den andra enheten ska inte börja om.
  const handedIn = (p: PlayerState['miniprov']) => !!p && [...local.miniprovs, ...remote.miniprovs].some((m) => m.at >= p.deadline - EXAM_MS);
  const exams = new Map([...remote.miniprovs, ...local.miniprovs].map((m) => [m.at, m]));
  return {
    ...local,
    rating,
    answered,
    lastSeen: maxima(remote.lastSeen, local.lastSeen),
    reviews,
    xp: remote.xp + gained(local.xp, base?.xp ?? 0),
    playedDays: union(local.playedDays, remote.playedDays),
    bestCombo: Math.max(local.bestCombo, remote.bestCombo),
    daily,
    dailyProgress,
    frozenDays: union(local.frozenDays, remote.frozenDays).filter((d) => !daily[d]),
    tipCounts: maxima(remote.tipCounts, local.tipCounts),
    strategy: { errors: maxima(remote.strategy.errors, local.strategy.errors) as PlayerState['strategy']['errors'], unlocked: union(local.strategy.unlocked, remote.strategy.unlocked) as PlayerState['strategy']['unlocked'] },
    history,
    // Blir apelsinen hel först när sidorna läggs ihop räknas den som en hel apelsin.
    orange: { parts, whole: whole + (parts.length === DELPROV.length && !oneFull ? 1 : 0) },
    trialDone: local.trialDone || remote.trialDone,
    plan: chosen.plan,
    goal: chosen.goal,
    timed: chosen.timed,
    miniprov: [local.miniprov, remote.miniprov].find((p) => p && !handedIn(p)) ?? null,
    miniprovs: [...exams.values()].sort((a, b) => a.at - b.at),
  };
}
