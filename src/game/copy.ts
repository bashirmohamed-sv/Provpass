import { nextReleaseAt, PACE_SECONDS, puzzleDay, weekday, type Delprov, type Goal, type PlayerState, type SessionKind, type SessionSummary } from '../core';

// Texter som delas mellan plattformarna. Tonen följer designdokumentet:
// saklig, uppmuntrande, aldrig skuldbeläggande.

/**
 * Namn och beskrivningar per delprov. Testare förstod inte spelnamn som "Vågen"
 * eller förkortningar som "KVA", så det vardagliga namnet visas först och provets
 * officiella namn och förkortning i liten text.
 */
export const DELPROV_INFO: Record<Delprov, { title: string; how: string; official: string; part: 'Verbal del' | 'Kvantitativ del'; length: string }> = {
  ORD: { title: 'Ordförståelse', how: 'Vad betyder ordet?', official: 'Ordförståelse', part: 'Verbal del', length: '10 ord · cirka 3 min' },
  LÄS: { title: 'Läsförståelse', how: 'Läs en text och svara på frågor om den.', official: 'Svensk läsförståelse', part: 'Verbal del', length: '1 text · cirka 6 min' },
  MEK: { title: 'Meningar med luckor', how: 'Välj orden som passar bäst i luckorna.', official: 'Meningskomplettering', part: 'Verbal del', length: '8 meningar · cirka 6 min' },
  ELF: { title: 'Engelsk läsförståelse', how: 'Läs en text på engelska och svara på frågor.', official: 'Engelsk läsförståelse', part: 'Verbal del', length: '1 text · cirka 6 min' },
  XYZ: { title: 'Matteproblem', how: 'Räkna ut svaret, utan miniräknare.', official: 'Matematisk problemlösning', part: 'Kvantitativ del', length: '6 tal · cirka 6 min' },
  KVA: { title: 'Jämför storlekar', how: 'Vilket är störst, I eller II?', official: 'Kvantitativa jämförelser', part: 'Kvantitativ del', length: '8 jämförelser · cirka 8 min' },
  NOG: { title: 'Räcker informationen?', how: 'Avgör vilka uppgifter som behövs för att kunna svara.', official: 'Kvantitativa resonemang', part: 'Kvantitativ del', length: '4 uppgifter · cirka 7 min' },
  DTK: { title: 'Diagram och tabeller', how: 'Läs av diagram och tabeller och räkna med siffrorna.', official: 'Diagram, tabeller och kartor', part: 'Kvantitativ del', length: '1 diagram · cirka 6 min' },
};

export function sessionTitle(kind: SessionKind): string {
  if (kind === 'DAILY') return 'Dagens pass';
  if (kind === 'MIX') return FREE.mix.title;
  if (kind === 'MISSES') return FREE.misses.title;
  return kind === 'MINIPROV' ? MINIPROV.title : DELPROV_INFO[kind].title;
}

// ---------- Öva så länge du vill ----------

export const FREE = {
  title: 'Mer träning',
  /** Rubriken för en ny besökare, som inte har börjat träna än. */
  other: 'Eller börja här',
  intro: 'Det finns alltid fler frågor. Sluta när du själv vill.',
  after: 'Vill du fortsätta?',
  mix: { title: 'Blandade frågor', text: 'Lite av allt, på din nivå. Avsluta när du är nöjd.', button: 'Öva blandat' },
  misses: { title: 'Öva på dina missar', button: 'Ta revansch' },
  exam: { title: 'Som på provet', text: 'En lång text, en engelsk lucktext eller flera diagram. Ungefär åtta minuter.' },
  more: 'Fortsätt öva',
  home: 'Till startsidan',
};

export function missesText(n: number): string {
  return n === 1 ? 'En fråga som du svarade fel på. Klarar du den nu?' : `${n} frågor som du har svarat fel på. Svarar du rätt försvinner de härifrån.`;
}

/** Rubriken efter fri träning. */
export function freeHeadline(correct: number, total: number): string {
  return `${correct} av ${total} rätt`;
}

/** Klyftans replik efter fri träning. Högst tolv ord, aldrig skuld. */
export function freeBubble(kind: SessionKind, correct: number, total: number, missesLeft: number): string {
  if (kind === 'MISSES') return missesLeft === 0 ? 'Inga missar kvar. Snyggt jobbat!' : correct > 0 ? 'Bra revansch! Resten ligger kvar till nästa gång.' : 'De ligger kvar. Läs förklaringarna, så sitter de snart.';
  if (total >= 5 && correct === total) return 'Alla rätt! Klyftigt.';
  return correct * 2 >= total ? 'Bra jobbat! Vill du fortsätta?' : 'Svåra frågor. Titta gärna på förklaringarna här nedanför.';
}

// ---------- Miniprov ----------

export const MINIPROV = {
  title: 'Miniprov på tid',
  button: 'Till miniprovet',
  resume: 'Fortsätt miniprovet',
  intro: 'Som ett litet högskoleprov: två frågor från varje del.',
  rules: ['Hoppa mellan frågorna som du vill och ändra dina svar.', 'Klockan går hela tiden, även om du lämnar sidan.', 'Du får facit och förklaringar när du har lämnat in.'],
  start: 'Starta klockan',
  handIn: 'Lämna in',
  leave: 'Lämna',
  timeUp: 'Tiden är slut. Här är ditt resultat.',
  note: 'Det här är träning. Antal rätt går inte att räkna om till ett resultat på högskoleprovet.',
  again: 'Gör ett nytt miniprov',
};

/** Ett påbörjat miniprov: klockan går även när man inte är på sidan, så tiden måste synas. */
export function miniprovLeft(deadline: number, now: number): string {
  const minutes = Math.max(0, Math.ceil((deadline - now) / 60000));
  return minutes === 0 ? 'Tiden är slut. Se hur det gick.' : `Du har ett påbörjat prov. ${minutes} ${minutes === 1 ? 'minut' : 'minuter'} kvar.`;
}

export function miniprovLength(count: number, minutes: number): string {
  return `${count} frågor · ${minutes} minuter`;
}

/** Texten i rutan när man vill lämna in. */
export function handInText(unanswered: number): string {
  if (unanswered === 0) return 'Du har svarat på alla frågor.';
  return `Du har ${unanswered} ${unanswered === 1 ? 'obesvarad fråga' : 'obesvarade frågor'}. Det kostar inget att gissa.`;
}

export function miniprovBubble(correct: number, total: number, previousBest: number | null): string {
  if (previousBest !== null && correct > previousBest) return 'Ditt bästa miniprov hittills!';
  if (correct === total) return 'Alla rätt! Klyftigt.';
  return correct * 2 >= total ? 'Starkt! Titta på det du missade här nedanför.' : 'Nu vet du vad du kan träna på.';
}

// ---------- Genomgången ----------

export const REVIEW = { title: 'Gå igenom dina svar', intro: 'Tryck på en fråga för att se förklaringen.', none: 'Inget svar', yours: 'Ditt svar', right: 'Rätt svar' };

export function resultHeadline(s: SessionSummary): string {
  // "Fullträff" bara när allt var rätt; tre stjärnor kan ges även med något fel.
  if (s.stars === 3) return s.correct === s.total ? 'Fullträff! Allt rätt och i provtakt.' : 'Riktigt starkt, och i provtakt.';
  if (s.stars === 2) return 'Starkt pass.';
  if (s.stars === 1) return 'Bra jobbat. Du blir bättre för varje pass.';
  return 'Tufft pass, men det är så man lär sig.';
}

export function ratingDeltaText(before: number, after: number): string {
  const d = Math.round(after - before);
  if (d > 0) return `+${d}`;
  if (d < 0) return `${d}`;
  return '±0';
}

/** Hur svårt dagens pass är, utifrån veckodagen. */
export function dailyDifficultyLabel(dayKey: string): string {
  const wd = weekday(dayKey);
  if (wd === 1) return 'Lätt i dag.';
  if (wd === 2 || wd === 3) return 'Medelsvårt i dag.';
  if (wd === 4) return 'Svårt i dag.';
  if (wd === 5) return 'Veckans svåraste pass.';
  return 'Blandad svårighet i dag.';
}

export function countdownText(ms: number): string {
  const totalMin = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

/** Raden om nästa pass på resultatskärmen. Ett pass som avslutas efter kl. 06 har redan en efterträdare. */
export function nextPuzzleText(playedDay: string, now: number): string {
  return puzzleDay(now) === playedDay ? `Nytt pass om ${countdownText(nextReleaseAt(now) - now)}` : 'Ett nytt pass finns nu';
}

const MONTHS = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];

function dayName(dayKey: string): string {
  const [, m, d] = dayKey.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** Besked när en fridag har räddat dagarna i rad (kallas streakfrys i koden). */
export function freezeNoticeText(days: string[], left: number): string {
  const missed = days.length === 1
    ? `Du missade passet ${dayName(days[0])}, men en fridag räddade dina dagar i rad.`
    : `Du missade passen ${days.slice(0, -1).map(dayName).join(', ')} och ${dayName(days[days.length - 1])}, men ${days.length} fridagar räddade dina dagar i rad.`;
  return `${missed} Fridagar kvar den här månaden: ${left}.`;
}

/** Text på startsidan när dagens pass är pausat. */
/** Ordfrågor går vidare av sig själva efter rätt svar, men först när man har hunnit läsa förklaringen. */
export function autoNextMs(explanation: string): number {
  return Math.max(2500, 1000 + explanation.length * 45);
}

export function pausedText(answered: number, total: number): string {
  return `Pausat: ${answered} av ${total} besvarade. Du kan fortsätta fram till kl. 06.`;
}

/** Text i rutan som visas när man pausar dagens pass. */
export function pauseText(betweenQuestions: boolean): string {
  return betweenQuestions
    ? 'Dina svar är sparade. Du kan fortsätta där du slutade fram till kl. 06.'
    : 'Dina svar är sparade och du kan fortsätta fram till kl. 06. Frågan du är på nu räknas som fel, eftersom du redan har sett den.';
}

// ---------- Förklaringar för nya spelare ----------

/** Klockan är av från början. Spelaren slår på den själv på startsidan. */
export const CLOCK = {
  title: 'Klocka i provtakt',
  off: 'Av. Slå på den när du vill öva i samma takt som på provet.',
  on: 'På. Du ser hur lång tid du har per fråga på provet, till exempel 18 sekunder för ett ord. Du får alltid svara klart.',
};

/** Integritetssidan på den publicerade webbplatsen. Länkas från startsidan i webb och app (krävs av appbutikerna). */
export const PRIVACY_URL = 'https://klyftig.app/integritet.html';
export const PRIVACY_LINK = 'Så hanterar vi dina uppgifter';

// ---------- Första mötet ----------

/** Löftet till den som siktar på provet. Samma ord på provets sida, i spelet och i butikerna. */
export const PROMISE = 'Träna till högskoleprovet, fem minuter om dagen';
/** En mening för den som inte känner till provet. */
export const WHAT_IS_IT = 'Med ett bra resultat på högskoleprovet kan du komma in på universitet och högskola utan toppbetyg.';

/** Prova på: tre lätta frågor utan klocka. */
export const TRIAL = {
  title: 'Prova på',
  bubble: 'Hej! Jag heter Klyftan. Vad betyder det här ordet?',
  cardTitle: 'Prova på: tre snabba frågor',
  cardText: 'Tar en minut. Ingen klocka.',
  cardButton: 'Starta',
  skip: 'Hoppa över',
  parts: 'Du har provat tre av åtta sorters frågor. Varje sort du tränar fyller en klyfta.',
  partsExam: 'Du har provat tre av högskoleprovets åtta delar. Varje del du tränar fyller en klyfta.',
  ready: 'Snyggt! Vill du fortsätta?',
  start: 'Starta dagens pass',
};

/** Knappen under dagens resultat. Heter "Utmana" först när man verkligen kan utmana någon. */
export const SHARE_LABEL = 'Dela resultatet';

/** Länken under förklaringen: mejl till oss om en fråga verkar fel. */
export const REPORT_LABEL = 'Något fel?';
export function reportUrl(itemId: string): string {
  const body = 'Skriv vad som är fel i frågan:\n\n';
  return `mailto:hej@klyftig.app?subject=${encodeURIComponent(`Fel i fråga ${itemId}`)}&body=${encodeURIComponent(body)}`;
}

// ---------- Startsidan ----------

export const FUN_TITLE = 'Hur klyftig är du?';
/** En mening om vad Klyftig är, för den som kommer direkt till sidan. */
export const FUN_LEAD = 'Kluriga frågor om ord, siffror och logik. Fyra nya varje dag, och fler om du vill.';
/** Siktar spelaren på högskoleprovet? Alla andra slipper provet på startsidan. */
export const forExam = (goal: Goal | null): boolean => goal === 'next' || goal === 'later';

/** Raden under rubriken. */
export function homeIntro(goal: Goal | null): string {
  return forExam(goal) ? `${PROMISE}.` : 'Fyra kluriga frågor om dagen.';
}
export function partsIntro(goal: Goal | null): string {
  return forExam(goal) ? 'Högskoleprovet har åtta delar: fyra med ord och text, fyra med siffror.' : 'Åtta sorters frågor: fyra med ord och text, fyra med siffror.';
}

/** Första gången på startsidan efter "prova på": bara en sak att trycka på. */
export function isFirstDay(player: PlayerState): boolean {
  return player.trialDone && player.playedDays.length === 0 && Object.keys(player.daily).length === 0;
}

/** Klyftans replik på startsidan de första dagarna. Sedan hittar man själv. */
export function homeBubble(player: PlayerState, started: boolean, questions = 4): string | null {
  // Har man en plan visar den vägen i stället.
  if (!player.trialDone || started || player.plan) return null;
  if (isFirstDay(player)) return `Här börjar du varje dag. ${questions === 4 ? 'Fyra' : questions} frågor, sedan är du klar.`;
  return player.playedDays.length <= 2 && Object.keys(player.daily).length <= 2 ? `Hej igen! ${questions === 4 ? 'Fyra' : questions} nya frågor väntar.` : null;
}

export function trialHeadline(correct: number, total: number): string {
  if (correct === total) return `${correct} av ${total} rätt! Klyftigt.`;
  if (correct === 0) return 'Nu vet du hur det går till.';
  return `${correct} av ${total} rätt!`;
}

/** Vad figuren säger efter dagens pass. Högst tolv ord, aldrig skuld. */
export function passBubble(correct: number, total: number): string {
  if (correct === total) return 'Alla rätt! Nu är du klyftigast hemma.';
  if (correct === 0) return 'Tufft pass. Det du missade kommer tillbaka när du tränar.';
  if (correct * 2 >= total) return 'Snyggt! Det du missade kommer tillbaka när du tränar.';
  return 'Svåra frågor i dag. De kommer tillbaka när du tränar.';
}

/** Raden vid apelsinen. */
export function orangeText(parts: number, whole: number): string {
  if (parts >= 8) return whole === 1 ? 'Din första hela apelsin! Du har tränat alla åtta delar.' : `Hel apelsin nummer ${whole}! Du har tränat alla åtta delar igen.`;
  if (parts === 0) return 'Varje del du tränar fyller en klyfta.';
  const left = 8 - parts;
  return `${parts} av 8 delar tränade. ${left === 1 ? 'En klyfta' : `${left} klyftor`} kvar till en hel apelsin.`;
}

/** "4 frågor · cirka 4 minuter" */
export function passLengthText(items: readonly { delprov: Delprov }[]): string {
  const min = Math.max(1, Math.round(items.reduce((s, i) => s + PACE_SECONDS[i.delprov], 0) / 60));
  return `${items.length} frågor · cirka ${min} minuter`;
}

/** Etiketter på svarsalternativ efter svaret, så att rätt och fel inte bara visas med färg. */
export const ANSWER_LABELS = { correct: 'Rätt svar', yours: 'Ditt svar' };

// ---------- Din utveckling ----------

export const PROGRESS_TITLE = 'Din utveckling';
export const PROGRESS_OPEN = 'Se din utveckling';
export const PROGRESS_INTRO = 'Så har din nivå i varje del ändrats de senaste 30 dagarna. En punkt för varje dag du har spelat. Nivån bygger på hur svåra frågor du klarar och hur snabbt du svarar.';
export const PROGRESS_EMPTY = 'Utvecklingen sparas från och med nu. Spela ett pass, så syns den första punkten här.';

/** En mening om hur nivån i en del har ändrats. Saklig, utan beröm eller skuld. */
export function progressSummary(line: { trained: boolean; points: unknown[]; from: string | null; to: string | null; change: number }): string {
  if (!line.trained) return 'Inte tränat än.';
  if (line.points.length === 0 || !line.to) return 'Inget sparat de senaste 30 dagarna.';
  if (line.points.length === 1) return `${line.to}. Fler punkter kommer när du spelar fler dagar.`;
  if (line.from && line.from !== line.to) return `${line.to}, ${line.change > 0 ? 'upp' : 'ner'} från ${line.from}.`;
  if (line.change >= 15) return `${line.to}, på väg uppåt.`;
  if (line.change <= -15) return `${line.to}, något lägre än i början.`;
  return `${line.to}, ungefär som i början.`;
}

// ---------- Klockan och beskedet efter svaret ----------

/** Klockans text: tid kvar ("0:18"), eller hur långt över provtakten spelaren är ("+0:05"). */
export function clockText(remainingMs: number): { over: boolean; time: string; label: string; spoken: string } {
  const over = remainingMs <= 0;
  const secs = over ? Math.floor(-remainingMs / 1000) : Math.ceil(remainingMs / 1000);
  const time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  return over
    ? { over, time: `+${time}`, label: 'Över tiden', spoken: `${secs} sekunder över provtakten` }
    : { over, time, label: 'Provtakt', spoken: `Provtakt: ${secs} sekunder kvar` };
}

/** Läses upp av skärmläsare när provtakten tar slut. */
export const OVERTIME_NOTICE = 'Provtakten är slut. Du kan fortfarande svara.';

/** Var frågan kommer ifrån: "13b" blir "Från högskoleprovet hösten 2013". Våren 2021 och 2022 hade två prov (21a1, 21a2). */
export function examLabel(exam: string): string {
  return `Från högskoleprovet ${exam[2] === 'b' ? 'hösten' : 'våren'} 20${exam.slice(0, 2)}`;
}
/** Frågor utan ursprung är skrivna för Klyftig. */
export const SOURCE_NOTE = 'En del av frågorna kommer från högskoleproven 2013–2026. Resten är skrivna för Klyftig, och det är alla förklaringar också. Klyftig är inte kopplat till UHR. Hela gamla prov finns gratis på studera.nu.';

export function verdictText(correct: boolean, slow: boolean): string {
  if (!correct) return 'Inte riktigt.';
  return slow ? 'Rätt, men långsamt.' : 'Rätt!';
}
