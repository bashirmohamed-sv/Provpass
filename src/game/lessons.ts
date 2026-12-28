// Klyftans lektioner: så här svarar man på varje sorts fråga. Delas av webben och appen.
// En lektion visas av sig själv första gången spelaren möter en sorts fråga (useSession),
// och finns sedan bakom "Hur gör man?". Exemplen är egna och finns inte bland de riktiga uppgifterna.
import { KVA_OPTIONS, NOG_OPTIONS, type Delprov, type PlayerState } from '../core';

/** Det som ligger på en tallrik i Jämför storlekar: ett antal apelsiner, en stängd låda eller text. */
export type Plate = number | 'låda' | { text: string };

/** Bilden eller texten som övningen handlar om. */
export type Scene =
  | { t: 'word'; text: string; done?: string }
  | { t: 'sentence'; before: string; after: string; fill: string; clue: string }
  | { t: 'plates'; left: Plate; right: Plate; tap?: boolean }
  | { t: 'clues'; question: string; clues: readonly [string, string]; on: readonly [boolean, boolean] }
  | { t: 'text'; question: string; sentences?: readonly string[]; lang?: string }
  | { t: 'bars'; title: string; unit: string; bars: ReadonlyArray<readonly [string, number]>; tap?: boolean; show?: readonly number[] };

export interface LessonStep {
  /** Klyftans replik, högst tolv ord. */
  say: string;
  scene: Scene;
  /** Svaren som knappar. Saknas de trycker man i bilden (scene.tap eller en mening). */
  options?: readonly string[];
  answer: number;
  /** Ledtråd vid fel svar: man får alltid försöka igen. En per svar, eller samma för alla. */
  hint: string | readonly string[];
  /** Förklaringen efter rätt svar. Saknas den går lektionen direkt vidare. */
  why?: string;
}

export interface Lesson {
  /** Visas av sig själv första gången. Ord och meningar förklarar sig själva med en replik ovanför frågan. */
  auto: boolean;
  steps: readonly LessonStep[];
  /** Klyftans replik ovanför den första riktiga frågan. */
  coach: string;
}

const KVA_LIST = [KVA_OPTIONS.A, KVA_OPTIONS.B, KVA_OPTIONS.C, KVA_OPTIONS.D];
const ANNA = { question: 'Hur gammal är Anna?', clues: ['Anna är 4 år äldre än Bo.', 'Bo är 30 år.'] } as const;
const ENOUGH = ['Ja, den räcker', 'Nej, något fattas'];
const VISITS = { title: 'Besök på stadsbiblioteket', unit: 'tusental besök · fiktiva data', bars: [['jan', 42], ['feb', 38], ['mar', 45], ['apr', 31], ['maj', 27], ['jun', 18]] } as const;

export const LESSONS: Record<Delprov, Lesson> = {
  ORD: {
    auto: false,
    coach: 'Välj ordet som betyder nästan samma sak.',
    steps: [
      { say: 'Vilket ord betyder nästan samma sak?', scene: { t: 'word', text: 'belåten' }, options: ['nöjd', 'sen', 'trött', 'försiktig', 'tyst'], answer: 0, hint: 'Testa i en mening: "Hon log och såg belåten ut."', why: 'Belåten betyder nöjd. Sätt in orden i en mening när du är osäker.' },
    ],
  },
  MEK: {
    auto: false,
    coach: 'Här fattas något. Läs hela meningen först.',
    steps: [
      { say: 'Vilket ord fattas? Läs hela meningen först.', scene: { t: 'sentence', before: 'Hon ', after: ' biljetten, eftersom konserten redan hade varit.', fill: 'slängde', clue: 'eftersom konserten redan hade varit' }, options: ['köpte', 'slängde', 'beställde', 'önskade sig'], answer: 1, hint: 'Titta efter kommat. Vad gör man med en gammal biljett?', why: 'Ledtråden stod efter kommat. En gammal biljett kan man slänga.' },
    ],
  },
  KVA: {
    auto: true,
    coach: 'Samma sak på riktigt. Nu kör du själv!',
    steps: [
      { say: 'Vilken sida har flest apelsiner? Tryck på den.', scene: { t: 'plates', left: 3, right: 5, tap: true }, answer: 1, hint: 'Nästan! Räkna en gång till.', why: 'Fem är fler än tre. Svårare än så är det inte.' },
      { say: 'En stängd låda! Vad kan du säga nu?', scene: { t: 'plates', left: 'låda', right: 5 }, options: KVA_LIST, answer: 3, hint: 'Kan du se hur många som är i lådan?', why: 'Lådan kan innehålla två eller tjugo. När det inte går att veta är informationen otillräcklig.' },
    ],
  },
  NOG: {
    auto: true,
    coach: 'Nu kör du själv! Pröva (1), sedan (2), sedan båda.',
    steps: [
      { say: 'Ny sorts fråga! Räkna inte. Räcker ledtråd 1 ensam?', scene: { t: 'clues', ...ANNA, on: [true, false] }, options: ENOUGH, answer: 1, hint: 'Vet du hur gammal Bo är?', why: 'Vi vet inte hur gammal Bo är.' },
      { say: 'Och ledtråd 2? Räcker den ensam?', scene: { t: 'clues', ...ANNA, on: [false, true] }, options: ENOUGH, answer: 1, hint: 'Står det något om Anna där?', why: 'Den säger ingenting om Anna.' },
      { say: 'Och om du får båda?', scene: { t: 'clues', ...ANNA, on: [true, true] }, options: ['Ja, då räcker det', 'Nej, något fattas'], answer: 0, hint: 'Testa: Bo är 30 och Anna är 4 år äldre.', why: '30 + 4 = 34. Tillsammans räcker de.' },
      { say: 'Så här ser svaren ut på provet. Vilket stämmer?', scene: { t: 'clues', ...ANNA, on: [true, true] }, options: NOG_OPTIONS, answer: 2, hint: 'Ingen av dem räckte ensam, men båda räckte ihop.', why: 'Rätt! (1) och (2) behövs tillsammans.' },
    ],
  },
  XYZ: {
    auto: true,
    coach: 'Nu kör du själv! Fastnar du kan du testa svaren.',
    steps: [
      { say: 'Vilket tal passar? Testa svaren ett i taget.', scene: { t: 'word', text: '3 · ? + 7 = 22', done: '3 · 5 + 7 = 22' }, options: ['3', '4', '5', '6'], answer: 2, hint: ['3 · 3 + 7 = 16. För lite, prova ett större tal.', '3 · 4 + 7 = 19. För lite, prova ett större tal.', '', '3 · 6 + 7 = 25. För mycket, prova ett mindre tal.'], why: '3 · 5 + 7 = 22. Så kan du alltid kontrollera ditt svar.' },
    ],
  },
  LÄS: {
    auto: true,
    coach: 'Nu kör du själv! Läs frågan först, sedan texten.',
    steps: [
      { say: 'Läs frågan först. Då vet du vad du letar efter.', scene: { t: 'text', question: 'Varför flyter is?' }, options: ['Visa texten'], answer: 0, hint: '' },
      { say: 'Svaret finns i texten. Tryck på rätt mening.', scene: { t: 'text', question: 'Varför flyter is?', sentences: ['De flesta ämnen tar mindre plats när de blir fasta.', 'Vatten är ett undantag.', 'När vatten fryser till is tar det mer plats, och därför flyter isen.'] }, answer: 2, hint: 'Leta efter ordet flyter.', why: 'Där stod det, nästan ord för ord.' },
    ],
  },
  ELF: {
    auto: true,
    coach: 'Nu kör du själv! Läs frågan först, sedan texten.',
    steps: [
      { say: 'Du behöver inte förstå varje ord. Var står svaret?', scene: { t: 'text', question: 'Why is desert sand bad for concrete?', lang: 'en', sentences: ['Builders need grains with sharp edges that lock together.', 'Desert sand has been blown around by the wind for a long time.', 'Its grains have become smooth and round.'] }, answer: 2, hint: 'Hur är kornen i ökensanden?', why: '"Smooth and round" är motsatsen till vassa kanter.' },
    ],
  },
  DTK: {
    auto: true,
    coach: 'Nu kör du själv! Börja med rubriken och enheten.',
    steps: [
      { say: 'Börja med rubriken. Vad visar diagrammet?', scene: { t: 'bars', ...VISITS }, options: ['Besök på biblioteket', 'Lånade böcker', 'Öppettider'], answer: 0, hint: 'Rubriken står högst upp i diagrammet.', why: 'Och enheten är tusental. 45 betyder alltså 45 000.' },
      { say: 'Tryck på stapeln för mars.', scene: { t: 'bars', ...VISITS, tap: true }, answer: 2, hint: 'Månaderna står under staplarna.', why: 'Mars hade 45 tusen besök.' },
      { say: 'Hur många fler besök hade mars än juni?', scene: { t: 'bars', ...VISITS, show: [2, 5] }, options: ['18 000', '27 000', '45 000'], answer: 1, hint: 'Ta talet för mars minus talet för juni.', why: '45 − 18 = 27, alltså 27 000.' },
    ],
  },
};

/** Texter runt lektionen. */
export const LESSON_TEXT = {
  open: 'Hur gör man?',
  skip: 'Till frågan',
  next: 'Nästa',
  last: 'Nu provar jag',
  right: 'Precis så!',
  again: 'Prova igen',
};

/** Så räknas lektionen i player.tipCounts. */
export const lessonTip = (d: Delprov) => `lektion-${d}`;

/** Har spelaren aldrig svarat på den här sortens fråga eller sett lektionen? */
export function isNewKind(player: PlayerState, d: Delprov): boolean {
  return (player.answered[d] ?? 0) === 0 && (player.tipCounts[lessonTip(d)] ?? 0) === 0;
}

/** Ledtråden för ett felaktigt svar. */
export function hintFor(step: LessonStep, choice: number): string {
  return typeof step.hint === 'string' ? step.hint : step.hint[choice];
}

/** Så många saker går det att trycka på i steget. */
export function choiceCount(step: LessonStep): number {
  if (step.options) return step.options.length;
  const s = step.scene;
  return s.t === 'plates' ? 2 : s.t === 'bars' ? s.bars.length : s.t === 'text' ? (s.sentences?.length ?? 0) : 0;
}

/** Ledtråden i meningarna i "prova på": den lyser upp efter svaret, så att man ser varför. */
export const MEK_CLUES: Record<string, string> = {
  'mek-159': 'bron var stängd',
  'mek-130': 'aldrig tidigare haft så många besökare',
  'mek-045': 'men botar inte',
  'mek-132': 'eftersom bilisterna inte ser en',
  'mek-101': 'på några sekunder utan att tänka efter',
  'mek-028': 'eftersom villkoren var alltför ofördelaktiga',
  'mek-102': 'fler och bredare cykelbanor',
};
