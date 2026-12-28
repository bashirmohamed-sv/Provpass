// Högskoleprovets datum. Källa: lärosätenas sidor om högskoleprovet (t.ex. uu.se/utbildning/antagning/urval/hogskoleprovet).
// Lägg till nästa prov när datumet är publicerat. När inget kommande prov finns visas ingen nedräkning.
import type { Goal } from '../core';

export interface Exam { date: string; signupFrom: string; signupTo: string }

export const EXAMS: readonly Exam[] = [{ date: '2027-04-10', signupFrom: '2027-01-07', signupTo: '2027-01-14' }];

const MONTHS = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];
const utc = (key: string) => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const short = (key: string) => { const [, m, d] = key.split('-').map(Number); return `${d} ${MONTHS[m - 1]}`; };

/** Nästa högskoleprov, räknat från dagen (YYYY-MM-DD), eller null om inget datum är känt. */
export function nextExam(today: string): Exam | null {
  return EXAMS.find((e) => e.date >= today) ?? null;
}

/** Svaren på "Varför är du här?". 'later' finns kvar för den som valde det tidigare. */
export const GOAL_OPTIONS: ReadonlyArray<{ goal: Goal; label: string }> = [
  { goal: 'next', label: 'Jag ska skriva högskoleprovet' },
  { goal: 'fun', label: 'Bara för skoj' },
];

/** Nedräkningen på startsidan. Visas bara för den som siktar på nästa prov. */
export function examText(goal: Goal | null, today: string): string | null {
  const exam = goal === 'next' ? nextExam(today) : null;
  if (!exam) return null;
  const days = Math.round((utc(exam.date) - utc(today)) / 864e5);
  if (days === 0) return 'Högskoleprovet är i dag. Lycka till!';
  const left = `${days} ${days === 1 ? 'dag' : 'dagar'} till högskoleprovet den ${short(exam.date)}.`;
  if (today < exam.signupFrom) return `${left} Anmälan öppnar ${short(exam.signupFrom)}.`;
  if (today <= exam.signupTo) return `${left} Glöm inte att anmäla dig senast ${short(exam.signupTo)}.`;
  return left;
}
