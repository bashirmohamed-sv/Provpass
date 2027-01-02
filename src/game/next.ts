// Startsidans enda stora knapp: vad är bäst att göra nu, och varför? Resten ligger som rader under "Mer träning".
// Delas av webben och appen, så att båda alltid föreslår samma sak.
import { puzzleDay, suggestDelprov, type Delprov, type PlayerState } from '../core';
import { DELPROV_INFO, forExam, FREE, isFirstDay, MINIPROV, miniprovLeft, miniprovLength, missesText, TRIAL } from './copy';
import { bestMiniprov, MINIPROV_COUNT, MINIPROV_MINUTES } from './miniprov';
import { answeredToday, dailyTarget, planRows, trainText, type PlanAction } from './plan';
import { missedItems } from './practice';
import { itemById } from './review';

export type NextAction = PlanAction | 'misses' | 'exam' | Delprov;
export interface NextStep {
  key: 'trial' | 'miniprov' | 'start' | 'daily' | 'misses' | 'part' | 'mix';
  title: string;
  text: string;
  button: string;
  action: NextAction;
}

/** Så många missar behövs innan de föreslås före annan träning. */
const MISSES_FIRST = 3;
/** Efter så många svar i samma del på en dag är det dags för något annat. */
const PART_ENOUGH = 4;

const answeredTodayIn = (player: PlayerState, d: Delprov, now: number) =>
  Object.entries(player.lastSeen).filter(([id, at]) => puzzleDay(at) === puzzleDay(now) && itemById(id)?.delprov === d).length;

/** Det enda som lyfts fram på startsidan. Texten säger alltid varför just det föreslås. */
export function nextStep(player: PlayerState, now: number, passLength = 4): NextStep {
  const open = player.miniprov;
  if (open) return { key: 'miniprov', title: MINIPROV.title, text: miniprovLeft(open.deadline, now), button: MINIPROV.resume, action: 'miniprov' };
  const { plan } = player;
  if (!player.trialDone && !plan) return { key: 'trial', title: TRIAL.cardTitle, text: TRIAL.cardText, button: TRIAL.cardButton, action: 'trial' };
  const rows = plan ? planRows(player, plan, now, passLength) : [];
  const start = rows.find((r) => r.key === 'start');
  if (start) return { key: 'start', title: start.title, text: start.text, button: start.button, action: start.action };
  if (!player.daily[puzzleDay(now)]) return { key: 'daily', title: 'Dagens pass', text: '', button: TRIAL.start, action: 'daily' };

  // Dagens pass är klart. Det finns alltid ett nästa steg, men aldrig något krav.
  const misses = missedItems(player).length;
  if (misses >= MISSES_FIRST) return { key: 'misses', title: 'Ta revansch på dina missar', text: `Du har svarat fel på ${misses} frågor. Gör om dem medan du minns förklaringen.`, button: FREE.misses.button, action: 'misses' };
  const week = rows.find((r) => r.key === 'week' && !r.done);
  if (week) return { key: 'miniprov', title: week.title, text: week.text, button: week.button, action: 'miniprov' };
  const part = suggestDelprov(player);
  if (part && answeredTodayIn(player, part, now) < PART_ENOUGH) {
    const why = player.answered[part] === 0 ? 'Du har inte provat den delen än.' : 'Av de åtta delarna är det den du har lägst nivå i just nu.';
    return { key: 'part', title: trainText(part), text: why, button: 'Börja', action: part };
  }
  const left = plan ? dailyTarget(plan.minutes, passLength) - answeredToday(player, now) : 0;
  return { key: 'mix', title: FREE.mix.title, text: left > 0 ? `${left === 1 ? 'En fråga' : `${left} frågor`} kvar till dagens mål.` : FREE.mix.text, button: FREE.mix.button, action: 'mix' };
}

export interface MoreRow {
  key: 'mix' | 'misses' | 'exam' | 'miniprov';
  title: string;
  text: string;
}

/** Raderna under "Mer träning", utan det som redan är det stora steget. Första dagen räcker de blandade frågorna. */
export function moreRows(player: PlayerState, step: NextStep, now: number): MoreRow[] {
  if (step.key === 'trial' || !player.trialDone && !player.plan) return [];
  const firstDay = isFirstDay(player) && !player.plan;
  const misses = missedItems(player).length;
  const best = bestMiniprov(player);
  const rows: MoreRow[] = [{ key: 'mix', title: FREE.mix.title, text: FREE.mix.text }];
  if (!firstDay && misses > 0) rows.push({ key: 'misses', title: FREE.misses.title, text: missesText(misses) });
  // Långa uppgifter är till för den som ska skriva provet. Den som spelar för skoj når dem i träningen.
  if (!firstDay && (forExam(player.goal) || player.plan)) rows.push({ key: 'exam', title: FREE.exam.title, text: FREE.exam.text });
  if (!firstDay) rows.push({ key: 'miniprov', title: MINIPROV.title, text: `${miniprovLength(MINIPROV_COUNT, MINIPROV_MINUTES)}.${best ? ` Bäst hittills: ${best.correct} av ${best.total}.` : ' Facit när du har lämnat in.'}` });
  return rows.filter((r) => r.key !== step.action);
}

/** Delens namn och nivå används på korten. Beskrivningen behövs bara tills man har provat delen. */
export const partNote = (player: PlayerState, d: Delprov): string | null => (player.answered[d] === 0 ? DELPROV_INFO[d].how : null);
