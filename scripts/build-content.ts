// Bygger och validerar allt innehåll: npm run content
// Avbryter med felkod om någon uppgift inte klarar kontrollerna.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LAUNCH_DAY, addDays, puzzleDay, selectDaily } from '../src/core/daily';
import { NOG_OPTIONS, PACE_SECONDS, type ChartSpec, type Delprov, type KvaItem, type McDelprov, type McItem, type OrdItem, type Passage } from '../src/core/types';
import { CHARTS, CHARTS_EXTRA, CHARTS_EXTRA2, CHARTS_EXTRA3, generateDtk, generateDtkExtra, generateDtkExtra2, generateDtkExtra3, generateMapItems, generateMapItemsExtra, generateMapItemsExtra2, generateMapItemsExtra3, MAPS, MAPS_EXTRA, MAPS_EXTRA2, MAPS_EXTRA3 } from './gen-dtk';
import { CHARTS_EXAM, generateDtkExam } from './gen-dtk-exam';
import { createRng, shuffle } from './gen-helpers';
import { generateNog, generateNogExtra, generateNogExtra2, generateNogExtra3 } from './gen-nog';
import { generateXyz, generateXyzExtra, generateXyzExtra2 } from './gen-xyz';
import { decide, generateDrafts, generateDraftsExtra, generateDraftsExtra2 } from './kva-templates';
import { MEK_EXAM_ROWS } from './mek-exam';
import { MEK_ROWS } from './mek-source';
import { hpItems } from './hp';
import { ORD_NOTES } from './ord-notes';
import { FULL_MEANING, ORD_ROWS } from './ord-source';
import { ELF_EXAM } from './reading-exam-en';
import { LAS_EXAM } from './reading-exam-sv';
import { PASSAGES } from './reading-source';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors: string[] = [];
const fail = (msg: string) => errors.push(msg);
const pad = (n: number) => String(n).padStart(3, '0');

// ---------- ORD ----------
const ord: OrdItem[] = [];
const seenWords = new Set<string>();
ORD_ROWS.forEach((row, i) => {
  const [word, correct, d1, d2, d3, d4, difficulty, note, since] = row;
  const id = `ord-${pad(i + 1)}`;
  const options: [string, string, string, string, string] = [correct, d1, d2, d3, d4];
  if (seenWords.has(word)) fail(`${id}: ordet "${word}" finns redan`);
  seenWords.add(word);
  if (new Set(options.map((o) => o.toLowerCase())).size !== 5) fail(`${id} (${word}): alternativen är inte unika`);
  if (options.some((o) => o.toLowerCase() === word.toLowerCase())) fail(`${id} (${word}): ett alternativ är samma som ordet`);
  const lesson = note || ORD_NOTES[word];
  if (!lesson) fail(`${id} (${word}): förklaringen upprepar bara svaret. Lägg en exempelmening eller ett ursprung i ord-notes.ts`);
  const explanation = `${word[0].toUpperCase()}${word.slice(1)} betyder ${FULL_MEANING[word] ?? correct}. ${lesson}`;
  ord.push({ id, delprov: 'ORD', word, options, answer: 0, difficulty, explanation, tags: ['ord'], ...(since ? { since } : {}) });
});

for (const word of Object.keys(ORD_NOTES)) if (!seenWords.has(word)) fail(`ord-notes.ts: "${word}" finns inte bland ordfrågorna`);

// ---------- KVA ----------
const kva: KvaItem[] = [];
const seenKva = new Set<string>();
// Nya mallar läggs sist så att äldre id:n inte ändras.
for (const d of [...generateDrafts(), ...generateDraftsExtra(), ...generateDraftsExtra2()]) {
  const key = `${d.premise}|${d.quantityI}|${d.quantityII}`;
  if (seenKva.has(key)) {
    if (d.since) fail(`Ny KVA-uppgift finns redan: "${key}"`);
    continue;
  }
  seenKva.add(key);
  const id = `kva-${pad(kva.length + 1)}`;
  const answer = decide(d.samples);
  if (d.expected && d.expected !== answer) fail(`${id}: mallen förväntar ${d.expected} men uträkningen ger ${answer} för "${key}"`);
  kva.push({ id, delprov: 'KVA', premise: d.premise, quantityI: d.quantityI, quantityII: d.quantityII, answer, difficulty: d.difficulty, explanation: d.explanation, tags: d.tags, ...(d.since ? { since: d.since } : {}) });
}

// ---------- Flervalsdelprov ----------
const mc: McItem[] = [];
function addMc(delprov: McDelprov, item: Omit<McItem, 'id' | 'delprov'>) {
  const n = mc.filter((x) => x.delprov === delprov).length + 1;
  const prefix = delprov === 'LÄS' ? 'las' : delprov.toLowerCase();
  mc.push({ id: `${prefix}-${pad(n)}`, delprov, ...item });
}

// Källrader där rätt svar står först blandas deterministiskt.
function shuffled(correct: string, distractors: string[], seed: number) {
  const options = shuffle([correct, ...distractors], createRng(seed));
  return { options, answer: options.indexOf(correct) };
}

const mekPrompts = new Set<string>();
[...MEK_ROWS, ...MEK_EXAM_ROWS].forEach(([prompt, correct, d1, d2, d3, difficulty, explanation, since], i) => {
  if (mekPrompts.has(prompt)) fail(`MEK ${i + 1}: meningen finns redan`);
  mekPrompts.add(prompt);
  const blanks = (prompt.match(/___/g) ?? []).length;
  for (const o of [correct, d1, d2, d3]) {
    const parts = o.split(' – ').length;
    if (parts !== blanks) fail(`MEK ${i + 1}: alternativet "${o}" har ${parts} delar men meningen har ${blanks} luckor`);
  }
  addMc('MEK', { prompt, ...shuffled(correct, [d1, d2, d3], 1000 + i), difficulty, explanation, tags: ['mek'], ...(since ? { since } : {}) });
});

/** Antal frågor och ord per sorts text. Utan form: texterna som skrevs för mobilen. */
const TEXT_RULES = {
  mobile: { questions: [3, 3], words: [120, 320] },
  long: { questions: [4, 4], words: [480, 1000] },
  short: { questions: [1, 2], words: [95, 340] },
  cloze: { questions: [5, 5], words: [170, 300] },
} as const;

const passages: Passage[] = [];
// Nya texter läggs sist, så att äldre frågors id:n och blandningen av deras svar inte ändras.
[...PASSAGES, ...LAS_EXAM, ...ELF_EXAM].forEach((p, pi) => {
  const cloze = p.form === 'cloze';
  const long = p.form === 'long' || cloze;
  passages.push({ id: p.id, title: p.title, text: p.text, lang: p.lang, ...(cloze ? { gaps: p.questions.map((row) => row[1]) } : {}), ...(p.form === 'long' ? { long: true as const } : {}) });
  const delprov: McDelprov = p.lang === 'sv' ? 'LÄS' : 'ELF';
  if (!p.id.startsWith(p.lang === 'sv' ? 'las-' : 'elf-')) fail(`${p.id}: id ska börja med ${p.lang === 'sv' ? 'las-' : 'elf-'}`);
  if (passages.filter((q) => q.id === p.id).length > 1) fail(`${p.id}: två texter har samma id`);
  const rule = TEXT_RULES[p.form ?? 'mobile'];
  const count = p.questions.length;
  if (count < rule.questions[0] || count > rule.questions[1]) fail(`${p.id}: ${count} frågor, ska vara ${rule.questions.join('–')}`);
  const words = p.text.split(/\s+/).length;
  if (words < rule.words[0] || words > rule.words[1]) fail(`${p.id}: texten har ${words} ord (ska vara ${rule.words.join('–')})`);
  const marks = [...p.text.matchAll(/\[\[(\d+)\]\]/g)].map((m) => Number(m[1]));
  if (marks.join() !== (cloze ? p.questions.map((_, i) => i + 1).join() : '')) fail(`${p.id}: luckorna i texten (${marks.join()}) stämmer inte med frågorna`);
  // Lång text: läsningen (ungefär 200 ord i minuten) ryms i den första frågans tid, och hela texten följer provtakten.
  const read = Math.round(words * 0.3);
  const each = Math.round((PACE_SECONDS[delprov] * count - read) / count);
  p.questions.forEach(([prompt, correct, d1, d2, d3, difficulty, explanation], qi) => {
    addMc(delprov, { prompt, ...shuffled(correct, [d1, d2, d3], 2000 + pi * 10 + qi), difficulty, explanation, tags: [delprov.toLowerCase(), ...(long ? ['prov'] : [])], passageId: p.id,
      ...(long ? { long: true as const } : {}), ...(p.form === 'long' ? { pace: qi === 0 ? read + each : each } : {}), ...(cloze ? { gap: qi + 1 } : {}),
      ...(p.since ? { since: p.since } : {}) });
  });
});

// De nya uppgifterna (med startdatum) läggs sist så att de äldres id:n inte ändras.
for (const d of [...generateXyz(), ...generateXyzExtra(), ...generateXyzExtra2()]) {
  if (!d.check()) fail(`XYZ: kontrollen misslyckades för "${d.prompt}"`);
  const { check: _c, ...item } = d;
  addMc('XYZ', item);
}

// De nya uppgifterna (med startdatum) läggs sist så att de äldres id:n inte ändras.
for (const d of [...generateNog(), ...generateNogExtra(), ...generateNogExtra2(), ...generateNogExtra3()]) {
  if (!d.check()) fail(`NOG: kontrollen misslyckades för "${d.prompt} ${d.statements?.join(' / ')}"`);
  if (d.options.join('|') !== NOG_OPTIONS.join('|')) fail('NOG: fel svarsalternativ');
  const { check: _c, ...item } = d;
  addMc('NOG', item);
}

const charts: ChartSpec[] = [...CHARTS, ...MAPS, ...CHARTS_EXTRA, ...MAPS_EXTRA, ...CHARTS_EXTRA2, ...MAPS_EXTRA2, ...CHARTS_EXTRA3, ...MAPS_EXTRA3, ...CHARTS_EXAM];
if (new Set(charts.map((c) => c.id)).size !== charts.length) fail('DTK: två diagram har samma id');
// Kartorna och de nya diagrammen läggs sist så att de äldre uppgifternas id:n inte ändras.
for (const d of [...generateDtk(), ...generateMapItems(), ...generateDtkExtra(), ...generateMapItemsExtra(), ...generateDtkExtra2(), ...generateMapItemsExtra2(), ...generateDtkExtra3(), ...generateMapItemsExtra3(), ...generateDtkExam()]) {
  if (!d.check()) fail(`DTK: kontrollen misslyckades för "${d.prompt}"`);
  const { check: _c, ...item } = d;
  addMc('DTK', item);
}

// ---------- Riktiga provfrågor, sist i varje del ----------
const hp = hpItems();
hp.errors.forEach(fail);
for (const o of hp.ord) {
  if (seenWords.has(o.word)) fail(`${o.id}: ordet "${o.word}" finns redan`);
  seenWords.add(o.word);
  if (o.options.length !== 5 || new Set(o.options.map((x) => x.toLowerCase())).size !== 5) fail(`${o.id} (${o.word}): alternativen är inte unika`);
  ord.push(o);
}
for (const k of hp.kva) {
  const key = `${k.premise}|${k.quantityI}|${k.quantityII}`;
  if (seenKva.has(key)) fail(`${k.id}: jämförelsen finns redan`);
  seenKva.add(key);
  kva.push(k);
}
mc.push(...hp.mc);

// ---------- Allmänna kontroller för flervalsfrågor ----------
const passageIds = new Set(passages.map((p) => p.id));
const chartIds = new Set(charts.map((c) => c.id));
for (const m of mc) {
  const where = `${m.id} (${m.prompt.slice(0, 50)})`;
  const expectedCount = m.delprov === 'NOG' ? 5 : 4;
  if (m.options.length !== expectedCount) fail(`${where}: ${m.options.length} alternativ, ska vara ${expectedCount}`);
  if (new Set(m.options.map((o) => o.toLowerCase())).size !== m.options.length) fail(`${where}: alternativen är inte unika`);
  if (!(m.answer >= 0 && m.answer < m.options.length)) fail(`${where}: ogiltigt facit`);
  if (!m.prompt.trim() || !m.explanation.trim()) fail(`${where}: fråga eller förklaring saknas`);
  if ((m.delprov === 'LÄS' || m.delprov === 'ELF') && !passageIds.has(m.passageId ?? '')) fail(`${where}: texten saknas`);
  if (m.delprov === 'DTK' && !chartIds.has(m.chartId ?? '')) fail(`${where}: diagrammet saknas`);
  if (m.delprov === 'NOG' && m.statements?.length !== 2) fail(`${where}: påståenden saknas`);
  if (m.delprov === 'MEK' && !m.prompt.includes('___')) fail(`${where}: lucka saknas`);
}

// ---------- Mängdkrav ----------
const MIN: Record<Delprov, number> = { ORD: 980, KVA: 600, MEK: 270, LÄS: 150, ELF: 155, XYZ: 520, NOG: 420, DTK: 210 };
const counts: Record<string, number> = { ORD: ord.length, KVA: kva.length };
for (const m of mc) counts[m.delprov] = (counts[m.delprov] ?? 0) + 1;
for (const [d, min] of Object.entries(MIN)) if ((counts[d] ?? 0) < min) fail(`För få ${d}-uppgifter: ${counts[d] ?? 0} (minst ${min})`);

const kvaAnswers: Record<string, number> = {};
for (const k of kva) kvaAnswers[k.answer] = (kvaAnswers[k.answer] ?? 0) + 1;
for (const a of ['A', 'B', 'C', 'D']) if ((kvaAnswers[a] ?? 0) < kva.length * 0.12) fail(`KVA-svar ${a} är för ovanligt`);
// Rätt svar ska inte hamna på samma plats för ofta (det kan läras in).
for (const d of ['MEK', 'LÄS', 'ELF', 'XYZ', 'DTK'] as McDelprov[]) {
  const items = mc.filter((m) => m.delprov === d);
  const pos = [0, 0, 0, 0];
  for (const m of items) pos[m.answer]++;
  if (Math.max(...pos) > items.length * 0.45) fail(`${d}: rätt svar står för ofta på samma plats ${JSON.stringify(pos)}`);
}

// Rätt svar får inte för ofta vara det längsta alternativet i läsfrågorna (det kan läras in).
// Gäller texter som lagts till från och med 2026-12-06; äldre frågor ändras inte, eftersom de finns i gamla pussel.
for (const d of ['LÄS', 'ELF'] as McDelprov[]) {
  const items = mc.filter((m) => m.delprov === d && (m.since ?? '') >= '2026-12-06');
  const longest = items.filter((m) => m.options[m.answer].length >= Math.max(...m.options.map((o) => o.length))).length;
  if (items.length && longest > items.length * 0.4) fail(`${d}: rätt svar är längst i ${longest} av ${items.length} nya frågor (högst 40 %)`);
}

console.log('Antal uppgifter:', JSON.stringify(counts));
console.log(`Texter: ${passages.length}, diagram: ${charts.length}`);
if (errors.length) {
  console.error(`\n${errors.length} fel:\n- ` + errors.join('\n- '));
  process.exit(1);
}

// ---------- Pussel som redan har funnits får aldrig ändras ----------
// scripts/daily-history.json sparar uppgifterna i varje dagspussel fram till i dag.
// Ändras ett gammalt pussel har nytt innehåll lagts till utan startdatum (since).
const historyFile = join(root, 'scripts', 'daily-history.json');
const history: Record<string, string[]> = existsSync(historyFile) ? JSON.parse(readFileSync(historyFile, 'utf8')) : {};
const allItems = [...ord, ...kva, ...mc];
const today = puzzleDay(Date.now());
for (let day = LAUNCH_DAY; day <= today; day = addDays(day, 1)) {
  const ids = selectDaily(allItems, day).map((i) => i.id);
  const before = history[day];
  if (before && before.join() !== ids.join()) {
    fail(`Dagens pussel ${day} har ändrats (${before.join(' ')} → ${ids.join(' ')}). Nytt innehåll måste ha since = en dag efter ${today}.`);
  }
  history[day] = before ?? ids;
}
if (errors.length) {
  console.error(`\n${errors.length} fel:\n- ` + errors.join('\n- '));
  process.exit(1);
}
writeFileSync(historyFile, JSON.stringify(history, null, 2) + '\n');

const out = join(root, 'src', 'content');
mkdirSync(out, { recursive: true });
const write = (name: string, data: unknown) => writeFileSync(join(out, name), JSON.stringify(data, null, 2) + '\n');
write('ord.json', ord);
write('kva.json', kva);
write('mc.json', mc);
write('passages.json', passages);
write('charts.json', charts);
console.log('Innehållet är validerat och skrivet till src/content/.');
