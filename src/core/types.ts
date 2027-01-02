// Kärntyper för Provpass. Ren TypeScript utan beroenden till React Native,
// så att samma logik kan köras i appen, på webben och i tester.

import type { DailyResult } from './daily';

/** Högskoleprovets åtta delprov, i provets ordning. */
export const DELPROV = ['ORD', 'LÄS', 'MEK', 'ELF', 'XYZ', 'KVA', 'NOG', 'DTK'] as const;
export type Delprov = (typeof DELPROV)[number];
export const VERBAL: readonly Delprov[] = ['ORD', 'LÄS', 'MEK', 'ELF'];
export const KVANT: readonly Delprov[] = ['XYZ', 'KVA', 'NOG', 'DTK'];

/** Skapar ett objekt med ett värde per delprov. */
export function perDelprov<T>(value: T): Record<Delprov, T> {
  return Object.fromEntries(DELPROV.map((d) => [d, value])) as Record<Delprov, T>;
}

/** Ett pass är antingen träning i ett delprov eller Dagens HP. */
/** Ett pass: en del, dagens pass, blandade frågor, missade frågor eller ett miniprov. */
export type SessionKind = Delprov | 'DAILY' | 'MIX' | 'MISSES' | 'MINIPROV';

/** Svårighet 1 (lätt) – 5 (svår). Startvärde innan uppgiften har kalibrerats. */
export type Difficulty = 1 | 2 | 3 | 4 | 5;

export interface OrdItem {
  id: string;
  /**
   * Första pusseldag (YYYY-MM-DD) då uppgiften får väljas till dagens pussel. Sätts på nytt
   * innehåll så att pussel som redan har spelats inte ändras. Saknas = med från början.
   */
  since?: string;
  /** Provet frågan kommer från, till exempel 13b (hösten 2013). Saknas för frågor skrivna för Klyftig. */
  exam?: string;
  delprov: 'ORD';
  /** Ordet som ska förklaras, t.ex. "flegmatisk". */
  word: string;
  /** Fem svarsalternativ (A–E), som på provet. */
  options: [string, string, string, string, string];
  /** Index 0–4 för rätt alternativ. */
  answer: number;
  difficulty: Difficulty;
  /** Kort förklaring som visas efter svaret. */
  explanation: string;
  tags: string[];
}

/** KVA-svar, samma fyra alternativ som på provet. */
export type KvaAnswer = 'A' | 'B' | 'C' | 'D';

export const KVA_OPTIONS: Record<KvaAnswer, string> = {
  A: 'I är större än II',
  B: 'II är större än I',
  C: 'I är lika med II',
  D: 'Informationen är otillräcklig',
};

export interface KvaItem {
  id: string;
  /**
   * Första pusseldag (YYYY-MM-DD) då uppgiften får väljas till dagens pussel. Sätts på nytt
   * innehåll så att pussel som redan har spelats inte ändras. Saknas = med från början.
   */
  since?: string;
  /** Provet frågan kommer från, till exempel 13b (hösten 2013). Saknas för frågor skrivna för Klyftig. */
  exam?: string;
  delprov: 'KVA';
  /** Given information, t.ex. "x > 0". Kan vara tom. */
  premise: string;
  quantityI: string;
  quantityII: string;
  answer: KvaAnswer;
  difficulty: Difficulty;
  explanation: string;
  tags: string[];
}

/** Delprov som besvaras som vanliga flervalsfrågor. */
export type McDelprov = 'LÄS' | 'MEK' | 'ELF' | 'XYZ' | 'NOG' | 'DTK';

/** En läsförståelsetext (LÄS eller ELF). Flera frågor kan höra till samma text. */
export interface Passage {
  id: string;
  title: string;
  /** Stycken åtskilda av tom rad. Luckor i lucktexter skrivs [[1]], [[2]] … */
  text: string;
  lang: 'sv' | 'en';
  /** Rätt ord i lucktextens luckor, i ordning. Saknas i vanliga texter. */
  gaps?: string[];
  /** Lång text, som på provet. */
  long?: true;
}

/** Diagram och tabeller för DTK. Ritas av plattformens egen kod från datan. */
export type ChartSpec = SingleChart | {
  id: string;
  /** Flera diagram som ska vägas ihop i samma fråga, som på provet. */
  kind: 'multi';
  title: string;
  unit: string;
  source?: string;
  parts: SingleChart[];
};

export type SingleChart =
  | XyChart
  | { id: string; kind: 'table'; title: string; unit: string; source?: string; columns: string[]; rows: { label: string; values: number[] }[] }
  /** Tabell där rutor kan vara tomma (null visas som –) eller innehålla text, till exempel klockslag. */
  | { id: string; kind: 'grid'; title: string; unit: string; source?: string; columns: string[]; rows: { label: string; values: (number | string | null)[] }[]; note?: string }
  /** Lägsta värdet, medelvärdet och högsta värdet på en rad per plats. */
  | { id: string; kind: 'range'; title: string; unit: string; source?: string; step: number; names: [string, string, string]; rows: { label: string; low: number; mid: number; high: number }[] }
  | { id: string; kind: 'pie'; title: string; unit: string; source?: string; slices: { name: string; value: number }[] }
  | MapSpec;

export interface XyChart {
  id: string;
  /** stacked = staplar där serierna ligger ovanpå varandra, den första nederst. */
  kind: 'bar' | 'line' | 'stacked';
  title: string;
  unit: string;
  source?: string;
  categories: string[];
  series: { name: string; values: number[] }[];
  /** false = inga siffror vid staplarna och punkterna: värdena läses av mot linjerna, som på provet. */
  labels?: false;
  /** Avstånd mellan linjerna med siffror. Räknas ut om det saknas. */
  step?: number;
  /** Avstånd mellan de tunna linjerna utan siffror. */
  minor?: number;
}

/**
 * Påhittad karta. grid är rader med en bokstav per ruta (regionens nyckel), '.' = utanför (hav).
 * classes är gränserna för färgklasserna, t.ex. [10, 20, 30] ger "under 10", "10–19", "20–29", "30 eller mer".
 */
export interface MapSpec {
  id: string;
  kind: 'map';
  title: string;
  unit: string;
  source?: string;
  grid: string[];
  regions: { key: string; name: string; value: number }[];
  classes: number[];
}

export interface McItem {
  id: string;
  /**
   * Första pusseldag (YYYY-MM-DD) då uppgiften får väljas till dagens pussel. Sätts på nytt
   * innehåll så att pussel som redan har spelats inte ändras. Saknas = med från början.
   */
  since?: string;
  /** Provet frågan kommer från, till exempel 13b (hösten 2013). Saknas för frågor skrivna för Klyftig. */
  exam?: string;
  delprov: McDelprov;
  /** Själva frågan. I MEK markeras luckor med ___. */
  prompt: string;
  options: string[];
  /** Index för rätt alternativ. */
  answer: number;
  difficulty: Difficulty;
  explanation: string;
  tags: string[];
  /** LÄS/ELF: texten frågan gäller. */
  passageId?: string;
  /** LÄS/ELF: textens längd gör att frågan inte ryms i dagens pass och miniprovet. */
  long?: true;
  /** ELF: vilken lucka i texten frågan gäller (1, 2 …). */
  gap?: number;
  /** Provtakten i sekunder när den skiljer sig från delens (den första frågan till en lång text rymmer läsningen). */
  pace?: number;
  /** DTK: diagrammet frågan gäller. */
  chartId?: string;
  /** NOG: påståendena (1) och (2). */
  statements?: [string, string];
}

export type Item = OrdItem | KvaItem | McItem;

/** Frågor om samma text eller diagram hör ihop och visas i följd. */
export function groupOf(item: Item): string | null {
  if (item.delprov === 'ORD' || item.delprov === 'KVA') return null;
  return item.passageId ?? item.chartId ?? null;
}

/** NOG har alltid samma fem svarsalternativ, som på provet. */
export const NOG_OPTIONS = [
  'i (1) men ej i (2)',
  'i (2) men ej i (1)',
  'i (1) tillsammans med (2)',
  'i (1) och (2) var för sig',
  'ej genom de båda påståendena',
];

/** Provtakt per uppgift i sekunder, härledd från UHR:s rekommenderade provtid per delprov. */
export const PACE_SECONDS: Record<Delprov, number> = {
  ORD: 18, // 10 uppgifter på 3 min
  LÄS: 132, // 10 uppgifter på 22 min
  MEK: 48, // 10 uppgifter på 8 min
  ELF: 132, // 10 uppgifter på 22 min
  XYZ: 60, // 12 uppgifter på 12 min
  KVA: 60, // 10 uppgifter på 10 min
  NOG: 100, // 6 uppgifter på 10 min
  DTK: 115, // 12 uppgifter på 23 min
};

/** Provtakten för en fråga i millisekunder. Första frågan till en lång text rymmer också läsningen. */
export function paceMsOf(item: Item): number {
  return (('pace' in item && item.pace) || PACE_SECONDS[item.delprov]) * 1000;
}

/** Antal uppgifter i ett träningspass (ungefär 5 minuter). */
export const SESSION_LENGTHS: Record<Delprov, number> = {
  ORD: 10, LÄS: 3, MEK: 8, ELF: 3, XYZ: 6, KVA: 8, NOG: 4, DTK: 3,
};

export interface AnswerRecord {
  itemId: string;
  delprov: Delprov;
  correct: boolean;
  /** Svarstid i millisekunder. Vid tidsgräns = hela tiden. */
  timeMs: number;
  timedOut: boolean;
  /** Provtakten i millisekunder när den skiljer sig från delens (Item.pace). */
  paceMs?: number;
  /** Satt när spelaren tränade utan klocka: svaret räknas då aldrig som långsamt. */
  untimed?: boolean;
  /** Texten i det valda svaret, till genomgången efter passet. Saknas i äldre sparningar. */
  choice?: string;
  /** Tidpunkt (ms sedan epoch). */
  at: number;
}

export interface ReviewEntry {
  itemId: string;
  /** Steg i repetitionsschemat (0 = nyss fel). */
  stage: number;
  /** När uppgiften ska repeteras (ms sedan epoch). */
  dueAt: number;
}

export interface PlayerState {
  version: 1;
  /** Elo-liknande förmågeskattning per delprov. */
  rating: Record<Delprov, number>;
  /** Antal besvarade uppgifter per delprov (styr K-faktorn). */
  answered: Record<Delprov, number>;
  /** Senast visade tidpunkt per uppgift, för att undvika upprepning. */
  lastSeen: Record<string, number>;
  reviews: Record<string, ReviewEntry>;
  xp: number;
  /** Datum (YYYY-MM-DD, lokal tid) då spelaren slutförde minst ett pass. */
  playedDays: string[];
  bestCombo: number;
  /** Slutförda Dagens HP, nyckel = pusseldag (YYYY-MM-DD). */
  daily: Record<string, DailyResult>;
  /** Påbörjat men inte avslutat Dagens HP. Sparas efter varje fråga så att det inte går att börja om. */
  dailyProgress: DailyProgress | null;
  /** Pusseldagar som räddats av en streakfrys. */
  frozenDays: string[];
  /** Dagar som just räddats av en frys och som spelaren inte har fått besked om än. */
  freezeNotice: string[] | null;
  /** Hur många gånger varje förklaring/tips har visats, t.ex. { pace: 1, nog: 2 }. */
  tipCounts: Record<string, number>;
  /** Strategikort: antal fel per kort och vilka kort som har låsts upp (i ordning). */
  strategy: { errors: Record<string, number>; unlocked: string[] };
  /**
   * Nivån (avrundad förmåga) per del vid slutet av varje dag med ett avslutat pass,
   * nyckel = dag (YYYY-MM-DD, lokal tid). Bara delar som har tränats finns med.
   * Används av skärmen "Din utveckling". Äldre dagar än HISTORY_KEEP_DAYS rensas.
   */
  history: Record<string, Partial<Record<Delprov, number>>>;
  /** Apelsinen: delar som har tränats sedan den förra blev hel, och antal hela apelsiner. */
  orange: { parts: Delprov[]; whole: number };
  /** Har spelat eller hoppat över "prova på" (tre lätta frågor). */
  trialDone: boolean;
  /** Varför spelaren tränar: nästa högskoleprov, ett senare prov eller bara för skoj. */
  goal: Goal | null;
  /** Klockan i provtakt. Av tills spelaren slår på den. */
  timed: boolean;
  /** Påbörjat miniprov. Klockan går även om man lämnar sidan. */
  miniprov: MiniprovProgress | null;
  /** De senaste miniprovens resultat, äldst först. */
  miniprovs: MiniprovResult[];
  /** Planen för den som ska skriva högskoleprovet (src/game/plan.ts). null = ingen plan. */
  plan: Plan | null;
}

export interface Plan {
  /** Skriva för första gången, höja sitt resultat eller se om provet passar. Styr var man börjar. */
  goal: 'ny' | 'hoj' | 'kolla';
  when: 'next' | 'later' | 'unsure';
  /** Minuter om dagen. */
  minutes: 5 | 15 | 30;
}

export interface MiniprovProgress {
  ids: string[];
  /** Valt alternativ per fråga (index i den visade ordningen). */
  choices: Record<string, number>;
  /** När tiden är slut (ms sedan epoch). */
  deadline: number;
  seed: number;
}

export interface MiniprovResult {
  at: number;
  correct: number;
  total: number;
  answered: number;
  /** Antal rätt per del. */
  parts: Partial<Record<Delprov, number>>;
}

export type Goal = 'next' | 'later' | 'fun';

export interface DailyProgress {
  dayKey: string;
  /** Svar hittills, i ordning. */
  records: AnswerRecord[];
  /** Frågan som visas just nu. Om spelaren lämnar den obesvarad räknas den som fel. */
  openItemId: string | null;
}
