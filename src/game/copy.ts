import { WEEKDAY_NAMES, weekday, type Delprov, type SessionKind, type SessionSummary } from '../core';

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
  return kind === 'DAILY' ? 'Dagens HP' : DELPROV_INFO[kind].title;
}

export function resultHeadline(s: SessionSummary): string {
  if (s.stars === 3) return 'Fullträff! Rätt och i provtakt.';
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

/** Hur svårt dagens pussel är, utifrån veckodagen. */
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

/** Delprovet där spelaren tappade flest uppgifter i passet, för ett träningsförslag. */
export function weakestDelprov(records: { delprov: Delprov; correct: boolean }[]): Delprov | null {
  const misses = new Map<Delprov, number>();
  for (const r of records) if (!r.correct) misses.set(r.delprov, (misses.get(r.delprov) ?? 0) + 1);
  let best: Delprov | null = null;
  for (const [d, n] of misses) if (best === null || n > misses.get(best)!) best = d;
  return best;
}

export const GRID_LEGEND = 'Grön = rätt i provtakt · Gul = rätt men långsamt · Grå = fel';
