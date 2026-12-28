import { nextReleaseAt, PACE_SECONDS, puzzleDay, WEEKDAY_NAMES, weekday, type Delprov, type SessionKind, type SessionSummary } from '../core';

// Texter som delas mellan plattformarna. Tonen följer designdokumentet:
// saklig, uppmuntrande, aldrig skuldbeläggande.

/**
 * Namn och beskrivningar per delprov. Testare förstod inte spelnamn som "Vågen"
 * eller förkortningar som "KVA", så det vardagliga namnet visas först och provets
 * officiella namn och förkortning i liten text.
 */
export const DELPROV_INFO: Record<Delprov, { title: string; how: string; official: string; part: 'Verbal del' | 'Kvantitativ del'; length: string }> = {
  ORD: { title: 'Ordförståelse', how: 'Vad betyder ordet?', official: 'Ordförståelse', part: 'Verbal del', length: '10 ord · cirka 3 min' },
  LÄS: { title: 'Läsförståelse', how: 'Läs en kort text och svara på frågor om den.', official: 'Svensk läsförståelse', part: 'Verbal del', length: '1 text · cirka 6 min' },
  MEK: { title: 'Meningar med luckor', how: 'Välj orden som passar bäst i luckorna.', official: 'Meningskomplettering', part: 'Verbal del', length: '8 meningar · cirka 6 min' },
  ELF: { title: 'Engelsk läsförståelse', how: 'Läs en text på engelska och svara på frågor.', official: 'Engelsk läsförståelse', part: 'Verbal del', length: '1 text · cirka 6 min' },
  XYZ: { title: 'Matteproblem', how: 'Räkna ut svaret, utan miniräknare.', official: 'Matematisk problemlösning', part: 'Kvantitativ del', length: '6 tal · cirka 6 min' },
  KVA: { title: 'Jämför storlekar', how: 'Vilket är störst, I eller II? Svep åt rätt håll.', official: 'Kvantitativa jämförelser', part: 'Kvantitativ del', length: '8 jämförelser · cirka 8 min' },
  NOG: { title: 'Räcker informationen?', how: 'Avgör vilka uppgifter som behövs för att kunna svara.', official: 'Kvantitativa resonemang', part: 'Kvantitativ del', length: '4 uppgifter · cirka 7 min' },
  DTK: { title: 'Diagram och tabeller', how: 'Läs av diagram och tabeller och räkna med siffrorna.', official: 'Diagram, tabeller och kartor', part: 'Kvantitativ del', length: '1 diagram · cirka 6 min' },
};

export function sessionTitle(kind: SessionKind): string {
  return kind === 'DAILY' ? 'Dagens pass' : DELPROV_INFO[kind].title;
}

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
  const level = wd === 1 ? 'lätt' : wd === 2 || wd === 3 ? 'medel' : wd === 4 ? 'svår' : wd === 5 ? 'veckans svåraste' : 'blandad';
  const name = WEEKDAY_NAMES[wd];
  return `${name[0].toUpperCase()}${name.slice(1)}: ${level}`;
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
export const PRIVACY_URL = 'https://bashirmohamed-sv.github.io/Provpass/integritet.html';
export const PRIVACY_LINK = 'Integritet: inga uppgifter samlas in';

// ---------- Första mötet ----------

/** Det enda löftet. Samma ord på hemsidan, i spelet och i butikerna. */
export const PROMISE = 'Träna till högskoleprovet, fem minuter om dagen';
/** En mening för den som inte känner till provet. */
export const WHAT_IS_IT = 'Med ett bra resultat på högskoleprovet kan du komma in på universitet och högskola utan toppbetyg.';

/** Prova på: tre lätta frågor utan klocka. */
export const TRIAL = {
  title: 'Prova på',
  bubble: 'Klarar du det här ordet?',
  cardTitle: 'Prova på: tre snabba frågor',
  cardText: 'Tar en minut. Ingen klocka.',
  cardButton: 'Starta',
  skip: 'Hoppa över',
  why: 'Varför tränar du?',
  ready: 'Bra! Då kör vi dagens pass.',
  start: 'Starta dagens pass',
};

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

/** Förklaring av NOG-alternativen med ett löst exempel. Visas automatiskt de tre första gångerna. */
export const NOG_HELP = {
  title: 'Så funkar "Räcker informationen?"',
  intro: 'Du ska inte räkna ut svaret. Du ska avgöra vilken information som behövs för att kunna räkna ut det.',
  example: [
    'Fråga: Hur gammal är Anna?',
    '(1) Anna är 4 år äldre än Bo.',
    '(2) Bo är 30 år.',
  ],
  solution: '(1) ensamt räcker inte: vi vet inte Bos ålder. (2) ensamt räcker inte: det säger inget om Anna. Tillsammans räcker de: Anna är 34. Svaret är alltså C, "i (1) tillsammans med (2)".',
  options: [
    'A – bara (1) behövs',
    'B – bara (2) behövs',
    'C – båda behövs tillsammans',
    'D – vilket som helst av dem räcker ensamt',
    'E – inte ens båda räcker',
  ],
  button: 'Jag förstår',
};
export const NOG_HELP_AUTO_TIMES = 3;

/** Etiketter på svarsalternativ efter svaret, så att rätt och fel inte bara visas med färg. */
export const ANSWER_LABELS = { correct: 'Rätt svar', yours: 'Ditt svar' };

// ---------- Arkiv ----------

export const ARCHIVE_TITLE = 'Tidigare pass';
export const ARCHIVE_INTRO = 'Missade du en dag? Spela den i efterhand. Det räknas inte som en dag i rad.';
export const ARCHIVE_NOTE = 'Spelat i efterhand. Räknas inte som en dag i rad.';

const WEEKDAYS = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];

/** "fredag 4 december" för en pusseldag (YYYY-MM-DD). */
export function dayLabel(dayKey: string): string {
  const [y, m, d] = dayKey.split('-').map(Number);
  const wd = new Date(y, m - 1, d).getDay();
  return `${WEEKDAYS[wd]} ${d} ${MONTHS[m - 1]}`;
}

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

export function verdictText(correct: boolean, slow: boolean): string {
  if (!correct) return 'Inte riktigt.';
  return slow ? 'Rätt, men långsamt.' : 'Rätt!';
}
