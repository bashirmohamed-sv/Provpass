// Planen för den som ska skriva högskoleprovet: tre val ger en tydlig start, ett mål per dag och ett miniprov i veckan.
// Varje val ändrar något i planen. Ett val som inte gör det ska inte finnas. Delas av webben och appen.
import { DELPROV, puzzleDay, type Delprov, type MiniprovResult, type Plan, type PlayerState } from '../core';
import { DELPROV_INFO } from './copy';
import { nextExam } from './exam';
import { LESSONS, lessonTip } from './lessons';
import { MINIPROV_COUNT, MINIPROV_MINUTES } from './miniprov';

export const PLAN = {
  title: 'Din plan',
  setupTitle: 'Plugga till högskoleprovet',
  welcome: 'Tre snabba val, sedan har du en plan.',
  ready: 'Klart! Börja här.',
  startHere: 'Börja här',
  daily: 'Varje dag',
  weekly: 'En gång i veckan',
  weeklyText: 'Miniprov på tid, så att du ser om det går framåt',
  change: 'Ändra planen',
  remove: 'Ta bort planen',
  skip: 'Hoppa över och börja träna',
  back: 'Tillbaka',
  ask: 'Ska du skriva högskoleprovet?',
  make: 'Gör en plan',
};

type Option<T> = { value: T; label: string; text?: string };

export const GOALS: ReadonlyArray<Option<Plan['goal']>> = [
  { value: 'ny', label: 'Skriva provet för första gången', text: 'Då börjar vi med hur det går till.' },
  { value: 'hoj', label: 'Höja mitt resultat', text: 'Då ser vi först var du står.' },
  { value: 'kolla', label: 'Se om provet är något för mig', text: 'Då provar du tre frågor.' },
];
export const MINUTES: ReadonlyArray<Option<Plan['minutes']>> = [
  { value: 5, label: '5 minuter om dagen' },
  { value: 15, label: '15 minuter om dagen' },
  { value: 30, label: 'En halvtimme eller mer' },
];
const MONTHS = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];

/** Provdatumen man kan välja. Utan känt datum finns bara de två andra svaren. */
export function whenOptions(today: string): Array<Option<Plan['when']>> {
  const exam = nextExam(today);
  const [, m, d] = (exam?.date ?? '0-1-1').split('-').map(Number);
  return [
    ...(exam ? [{ value: 'next' as const, label: `Den ${d} ${MONTHS[m - 1]}` }] : []),
    { value: 'later', label: 'Vid ett senare prov' },
    { value: 'unsure', label: 'Vet inte än' },
  ];
}

export const PLAN_QUESTIONS = ['Vad är ditt mål?', 'När ska du skriva?', 'Hur mycket tid har du?'] as const;

/** Sparar planen. Nedräkningen visas bara för den som siktar på nästa prov. */
export function applyPlan(player: PlayerState, plan: Plan): PlayerState {
  return { ...player, plan, goal: plan.when === 'next' ? 'next' : 'later', trialDone: player.trialDone || plan.goal !== 'kolla' };
}

/** Utan plan är spelet som för alla andra: ingen nedräkning och inget prov på startsidan. */
export function removePlan(player: PlayerState): PlayerState {
  return { ...player, plan: null, goal: 'fun', trialDone: true };
}

// ---------- Rundturen: Lär känna provet ----------

/** Från det man känner igen till det nya. */
export const TOUR_ORDER: readonly Delprov[] = ['ORD', 'MEK', 'LÄS', 'ELF', 'KVA', 'XYZ', 'NOG', 'DTK'];

/** Delar vars lektion spelaren inte har sett, i rundturens ordning. */
export function tourLeft(player: PlayerState): Delprov[] {
  return TOUR_ORDER.filter((d) => (player.tipCounts[lessonTip(d)] ?? 0) === 0);
}
export const TOUR = {
  title: 'Lär känna provet',
  next: 'Nästa del',
  skip: 'Hoppa över',
  last: 'Klar',
  done: 'Nu vet du hur alla åtta delar går till!',
  part: (n: number, total: number) => `Del ${n} av ${total}`,
};
const TOUR_STEPS = DELPROV.reduce((n, d) => n + LESSONS[d].steps.length, 0);
/** Ungefär tjugo sekunder per steg. */
export const TOUR_MINUTES = Math.round((TOUR_STEPS * 20) / 60);

// ---------- Vad planen säger i dag ----------

export type PlanAction = 'tour' | 'miniprov' | 'trial' | 'daily' | 'mix';

export function planStart(plan: Plan): { title: string; text: string; button: string; action: PlanAction } {
  if (plan.goal === 'ny') return { title: TOUR.title, text: `Klyftan visar de åtta delarna, en i taget. Cirka ${TOUR_MINUTES} minuter.`, button: 'Visa mig', action: 'tour' };
  if (plan.goal === 'hoj') return { title: 'Gör ett miniprov', text: `${MINIPROV_COUNT} frågor på ${MINIPROV_MINUTES} minuter. Sedan vet du vad du ska träna mest på.`, button: 'Till miniprovet', action: 'miniprov' };
  return { title: 'Prova tre frågor', text: 'Tar en minut. Ingen klocka.', button: 'Starta', action: 'trial' };
}

export function startDone(player: PlayerState, plan: Plan): boolean {
  if (plan.goal === 'ny') return tourLeft(player).length === 0;
  return plan.goal === 'hoj' ? player.miniprovs.length > 0 : player.trialDone;
}

/** Dagens mål i frågor: ungefär en fråga i minuten. Fem minuter är dagens pass. */
export function dailyTarget(minutes: Plan['minutes'], passLength = 4): number {
  return minutes === 5 ? passLength : Math.max(minutes, passLength);
}

export function dailyText(minutes: Plan['minutes']): string {
  if (minutes === 5) return 'Dagens pass: fyra frågor';
  return minutes === 15 ? 'Dagens pass, sedan 10 minuter blandade frågor' : 'Dagens pass, sedan blandade frågor och dina missar';
}

/** Antal olika frågor som har besvarats i dag. En dag börjar klockan 6, som dagens pass. */
export function answeredToday(player: PlayerState, now: number): number {
  const today = puzzleDay(now);
  return Object.values(player.lastSeen).filter((at) => puzzleDay(at) === today).length;
}

export interface PlanRow {
  key: 'start' | 'today' | 'week';
  title: string;
  text: string;
  button: string;
  action: PlanAction;
  done: boolean;
  /** 0–1, bara för dagens mål. */
  progress?: number;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Raderna i planen på startsidan. Den första som inte är klar lyfts fram. */
export function planRows(player: PlayerState, plan: Plan, now: number, passLength = 4): PlanRow[] {
  const rows: PlanRow[] = [];
  const start = planStart(plan);
  const started = startDone(player, plan);
  if (!started) rows.push({ key: 'start', ...start, done: false });
  const target = dailyTarget(plan.minutes, passLength);
  const count = answeredToday(player, now);
  const played = !!player.daily[puzzleDay(now)];
  const done = played && count >= target;
  rows.push({
    key: 'today',
    title: 'Dagens mål',
    text: done ? `${count} frågor i dag. Målet är klart, fortsätt om du vill.` : `${Math.min(count, target)} av ${target} frågor${played ? '' : '. Börja med dagens pass'}.`,
    button: 'Öva blandat',
    action: played ? 'mix' : 'daily',
    done,
    progress: Math.min(1, count / target),
  });
  if (plan.goal !== 'kolla' && (started || start.action !== 'miniprov')) {
    const last = player.miniprovs[player.miniprovs.length - 1];
    const fresh = !!last && now - last.at < WEEK_MS;
    rows.push({
      key: 'week',
      title: 'Veckans miniprov',
      text: fresh ? `${last.correct} av ${last.total} rätt. Nästa om en vecka.` : last ? `Förra gången: ${last.correct} av ${last.total} rätt.` : `${MINIPROV_COUNT} frågor på ${MINIPROV_MINUTES} minuter.`,
      button: player.miniprov ? 'Fortsätt miniprovet' : 'Till miniprovet',
      action: 'miniprov',
      done: fresh && !player.miniprov,
    });
  }
  return rows;
}

/** Delen som gick sämst i ett miniprov, eller null om allt var rätt. Vid lika: den med lägst nivå. */
export function weakestPart(result: MiniprovResult, player: PlayerState): Delprov | null {
  const per = result.total / DELPROV.length;
  const worst = [...DELPROV].sort((a, b) => (result.parts[a] ?? 0) - (result.parts[b] ?? 0) || player.rating[a] - player.rating[b])[0];
  return (result.parts[worst] ?? 0) < per ? worst : null;
}
/** "Träna läsförståelse", men 'Träna "Räcker informationen?"' eftersom det namnet är en fråga. */
export function trainText(d: Delprov): string {
  const { title } = DELPROV_INFO[d];
  return title.endsWith('?') ? `Träna "${title}"` : `Träna ${title.toLowerCase()}`;
}
