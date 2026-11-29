import { mapRegions } from '../src/core/maps';
import type { ChartSpec, Difficulty, MapSpec, McItem } from '../src/core/types';
import { createRng, fmt, shuffle, type Rng } from './gen-helpers';

// DTK – diagram och tabeller. All data är påhittad och märks så i appen.
// Frågorna räknas fram från datan, och alternativen väljs så att bara ett
// är rätt även när man läser av diagrammet ungefärligt.

type Draft = Omit<McItem, 'id' | 'delprov'> & { check: () => boolean };

const SOURCE = 'Fiktiva data';

export const CHARTS: ChartSpec[] = [
  { id: 'dtk-bibliotek', kind: 'bar', title: 'Besök på stadsbiblioteket per månad', unit: 'tusental besök', source: SOURCE,
    categories: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun'], series: [{ name: 'Besök', values: [42, 38, 45, 31, 27, 18] }] },
  { id: 'dtk-cyklar', kind: 'bar', title: 'Sålda cyklar per kvartal i två butiker', unit: 'antal cyklar', source: SOURCE,
    categories: ['Kv 1', 'Kv 2', 'Kv 3', 'Kv 4'], series: [{ name: 'Butik A', values: [120, 340, 280, 90] }, { name: 'Butik B', values: [150, 260, 310, 140] }] },
  { id: 'dtk-temp', kind: 'line', title: 'Medeltemperatur per månad i två städer', unit: '°C', source: SOURCE,
    categories: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug'], series: [{ name: 'Kiruna', values: [-14, -13, -8, -2, 5, 11, 14, 11] }, { name: 'Malmö', values: [1, 1, 3, 8, 12, 16, 18, 18] }] },
  { id: 'dtk-elbil', kind: 'line', title: 'Andel nya bilar som är elbilar', unit: 'procent', source: SOURCE,
    categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025'], series: [{ name: 'Andel elbilar', values: [4, 10, 19, 32, 38, 35, 41] }] },
  { id: 'dtk-elever', kind: 'table', title: 'Antal elever per program och årskurs på en gymnasieskola', unit: 'antal elever', source: SOURCE,
    columns: ['Åk 1', 'Åk 2', 'Åk 3'], rows: [{ label: 'Naturvetenskap', values: [96, 88, 81] }, { label: 'Samhällsvetenskap', values: [120, 112, 105] }, { label: 'Ekonomi', values: [64, 70, 58] }, { label: 'Teknik', values: [48, 45, 44] }] },
  { id: 'dtk-frukt', kind: 'table', title: 'Pris per kilo för några frukter', unit: 'kronor per kg', source: SOURCE,
    columns: ['2023', '2025'], rows: [{ label: 'Äpplen', values: [25, 30] }, { label: 'Bananer', values: [20, 22] }, { label: 'Päron', values: [32, 40] }, { label: 'Apelsiner', values: [24, 27] }, { label: 'Kiwi', values: [50, 45] }] },
  { id: 'dtk-el', kind: 'bar', title: 'Elproduktion i ett land efter kraftslag', unit: 'TWh', source: SOURCE,
    categories: ['Vatten', 'Kärnkraft', 'Vind', 'Sol', 'Övrigt'], series: [{ name: '2024', values: [66, 48, 34, 4, 10] }] },
  { id: 'dtk-kommuner', kind: 'line', title: 'Folkmängd i tre kommuner', unit: 'tusental invånare', source: SOURCE,
    categories: ['2000', '2005', '2010', '2015', '2020', '2025'], series: [{ name: 'Åstad', values: [40, 44, 50, 55, 61, 66] }, { name: 'Bergby', values: [52, 51, 49, 48, 46, 45] }, { name: 'Ckärr', values: [30, 33, 33, 36, 40, 39] }] },
  { id: 'dtk-lopning', kind: 'table', title: 'Tid per varv i ett 4-varvslopp', unit: 'sekunder', source: SOURCE,
    columns: ['Varv 1', 'Varv 2', 'Varv 3', 'Varv 4'], rows: [{ label: 'Lina', values: [72, 75, 78, 70] }, { label: 'Omar', values: [70, 74, 76, 79] }, { label: 'Sanna', values: [75, 74, 73, 71] }] },
  { id: 'dtk-utlan', kind: 'bar', title: 'Utlånade böcker per åldersgrupp och år', unit: 'tusental böcker', source: SOURCE,
    categories: ['0–12 år', '13–19 år', '20–64 år', '65+ år'], series: [{ name: '2020', values: [55, 18, 40, 25] }, { name: '2025', values: [61, 12, 36, 30] }] },
  { id: 'dtk-utslapp', kind: 'table', title: 'Utsläpp av växthusgaser per sektor', unit: 'miljoner ton', source: SOURCE,
    columns: ['2015', '2025'], rows: [{ label: 'Transporter', values: [16, 12] }, { label: 'Industri', values: [17, 15] }, { label: 'Jordbruk', values: [7, 7] }, { label: 'Uppvärmning', values: [3, 2] }] },
  { id: 'dtk-arbete', kind: 'line', title: 'Arbetslöshet bland kvinnor och män', unit: 'procent', source: SOURCE,
    categories: ['2019', '2020', '2021', '2022', '2023', '2024'], series: [{ name: 'Kvinnor', values: [6.8, 8.4, 8.6, 7.4, 7.7, 8.2] }, { name: 'Män', values: [7.0, 8.5, 9.0, 7.6, 8.1, 8.8] }] },
];

/**
 * Extra uppgifter per diagram som styr frågorna: vad kategorierna heter i en
 * mening, och om procentuell förändring är meningsfull (bara över tid, och inte
 * för temperaturer eller andelar i procent, där förändringen anges i procentenheter).
 */
const META: Record<string, { noun: string; pct: 'categories' | 'columns' | 'series' | null }> = {
  'dtk-bibliotek': { noun: 'månad', pct: 'categories' },
  'dtk-cyklar': { noun: 'kvartal', pct: 'categories' },
  'dtk-temp': { noun: 'månad', pct: null },
  'dtk-elbil': { noun: 'år', pct: null },
  'dtk-elever': { noun: 'program', pct: 'columns' },
  'dtk-frukt': { noun: 'frukt', pct: 'columns' },
  'dtk-el': { noun: 'kraftslag', pct: null },
  'dtk-kommuner': { noun: 'år', pct: 'categories' },
  'dtk-lopning': { noun: 'löpare', pct: 'columns' },
  'dtk-utlan': { noun: 'åldersgrupp', pct: 'series' },
  'dtk-utslapp': { noun: 'sektor', pct: 'columns' },
  'dtk-arbete': { noun: 'år', pct: null },
};

/** Alla (kategori, serie)-värden i diagrammet eller tabellen. */
function cells(c: ChartSpec): { cat: string; series: string; v: number }[] {
  if (c.kind === 'table') return c.rows.flatMap((r) => r.values.map((v, i) => ({ cat: r.label, series: c.columns[i], v })));
  return c.series.flatMap((s) => s.values.map((v, i) => ({ cat: c.categories[i], series: s.name, v })));
}

/**
 * Fyra talalternativ som ligger minst minGap från varandra, så att avläsningsfel
 * inte ger två rimliga svar. Det rätta svarets plats i den sorterade listan slumpas,
 * så att man inte kan gissa sig till svaret utifrån placeringen.
 */
function pickSpaced(correct: number, candidates: number[], minGap: number, rng: Rng, show: (v: number) => string, allowNegative: boolean, min = -Infinity) {
  const ok = (c: number, vals: number[]) => vals.every((v) => Math.abs(v - c) >= minGap) && show(c) !== show(correct);
  // Fyll på med jämnt fördelade värden om kandidaterna inte räcker.
  const extra = [1, 2, 3, 4].flatMap((k) => [correct - k * minGap * 1.5, correct + k * minGap * 1.5]);
  const pool = shuffle(candidates, rng).concat(extra).filter((c) => (allowNegative || c >= 0) && c >= min);
  const below = pool.filter((c) => c < correct);
  const above = pool.filter((c) => c > correct);
  const want = Math.floor(rng() * 4); // antal alternativ under det rätta
  const vals = [correct];
  const take = (list: number[], n: number) => {
    for (const c of list) {
      if (n === 0) break;
      if (ok(c, vals)) { vals.push(c); n--; }
    }
    return n;
  };
  let left = take(below, want);
  left = take(above, 3 - want + left);
  take(below, left);
  if (vals.length < 4) throw new Error(`DTK: för få alternativ kring ${correct}`);
  vals.sort((a, b) => a - b);
  return { options: vals.map(show), answer: vals.indexOf(correct) };
}

/** Alternativ för mängder (summa, skillnad): inga negativa tal. */
function spaced(correct: number, candidates: number[], minGap: number, rng: Rng, show: (v: number) => string) {
  return pickSpaced(correct, candidates, minGap, rng, show, false);
}

/** Som spaced, men tillåter negativa alternativ (förändringar och temperaturer). */
function spacedSigned(correct: number, candidates: number[], minGap: number, rng: Rng, show: (v: number) => string, min = -Infinity) {
  return pickSpaced(correct, candidates, minGap, rng, show, true, min);
}

function labelOptions(correct: string, all: string[], rng: Rng) {
  const others = shuffle(all.filter((x) => x !== correct), rng).slice(0, 3);
  if (others.length < 3) throw new Error('DTK: för få kategorier');
  const options = shuffle([correct, ...others], rng);
  return { options, answer: options.indexOf(correct) };
}

export function generateDtk(): Draft[] {
  const rng = createRng(777);
  const out: Draft[] = [];
  const u = (c: ChartSpec) => c.unit;

  for (const c of CHARTS) {
    const meta = META[c.id];
    if (!meta) throw new Error(`DTK: META saknas för ${c.id}`);
    const all = cells(c);
    const seriesNames = c.kind === 'table' ? c.columns : c.series.map((s) => s.name);
    const cats = c.kind === 'table' ? c.rows.map((r) => r.label) : c.categories;
    const get = (cat: string, s: string) => all.find((x) => x.cat === cat && x.series === s)!.v;
    const s0 = seriesNames[0];
    const sLast = seriesNames[seriesNames.length - 1];
    const multi = seriesNames.length > 1;
    const where = (s: string) => (multi ? (c.kind === 'table' ? ` (${s})` : ` för ${s}`) : '');

    // Fråga 1: högsta värdet (unikt) i första serien/kolumnen.
    {
      const vals = cats.map((cat) => ({ cat, v: get(cat, s0) }));
      const max = Math.max(...vals.map((x) => x.v));
      const winners = vals.filter((x) => x.v === max);
      if (winners.length === 1 && cats.length >= 4) {
        out.push({
          prompt: `Vilket ${meta.noun} har det högsta värdet${where(s0)}?`.replace(/^Vilket (månad|frukt|löpare|sektor|åldersgrupp)/, "Vilken $1"),
          ...labelOptions(winners[0].cat, cats, rng),
          difficulty: 1, chartId: c.id, tags: ['dtk', 'avläsning'],
          explanation: `${winners[0].cat} har ${fmt(max)} ${u(c)}${where(s0)}, mer än alla andra.`,
          check: () => vals.filter((x) => x.v >= max).length === 1,
        });
      }
    }

    // Fråga 2: skillnad mellan första och sista serien för en kategori (eller mellan två kategorier).
    {
      // En kategori där skillnaden inte är noll.
      const usable = multi ? cats.filter((x) => get(x, sLast) !== get(x, s0)) : cats;
      const cat = usable[Math.floor(rng() * usable.length)];
      let a: number, b: number, prompt: string, expl: string;
      if (multi) {
        a = get(cat, sLast);
        b = get(cat, s0);
        prompt = `Hur stor är skillnaden mellan ${sLast} och ${s0} för ${cat}?`;
        expl = `${cat}: ${fmt(a)} (${sLast}) och ${fmt(b)} (${s0}). Skillnaden är ${fmt(Math.abs(a - b))} ${u(c)}.`;
      } else {
        const other = cats.find((x) => x !== cat && get(x, s0) !== get(cat, s0))!;
        a = get(cat, s0);
        b = get(other, s0);
        prompt = `Hur stor är skillnaden mellan ${cat} och ${other}?`;
        expl = `${cat}: ${fmt(a)} och ${other}: ${fmt(b)}. Skillnaden är ${fmt(Math.abs(a - b))} ${u(c)}.`;
      }
      const diff = Math.abs(a - b);
      const step = Math.max(1, Math.round(diff * 0.4)) || 1;
      const isDec = !Number.isInteger(diff);
      const gap = isDec ? 0.3 : Math.max(2, Math.round(diff * 0.15));
      out.push({
        prompt: `${prompt} Svara i ${u(c)}.`,
        ...spaced(diff, [diff + step, diff - step, diff + 2 * step, a + b, Math.max(0, diff - 2 * step), diff * 2].filter((x) => x >= 0), gap, rng, (v) => fmt(v, isDec ? 1 : 0)),
        difficulty: 2, chartId: c.id, tags: ['dtk', 'skillnad'], explanation: expl,
        check: () => Math.abs(Math.abs(a - b) - diff) < 1e-9,
      });
    }

    // Fråga 3: procentuell förändring över tid, avrundad. Bara där det är meningsfullt.
    if (meta.pct) {
      let from: number, to: number, prompt: string, expl: string;
      if (meta.pct === 'columns' || meta.pct === 'series') {
        const row = cats[Math.floor(rng() * cats.length)];
        from = get(row, s0);
        to = get(row, sLast);
        prompt = `Med ungefär hur många procent förändrades värdet för ${row} från ${s0} till ${sLast}?`;
        expl = `${row}: från ${fmt(from)} till ${fmt(to)}.`;
      } else {
        const s = seriesNames[Math.floor(rng() * seriesNames.length)];
        const first = cats[0];
        const last = cats[cats.length - 1];
        from = get(first, s);
        to = get(last, s);
        prompt = `Med ungefär hur många procent förändrades värdet${where(s)} från ${first} till ${last}?`;
        expl = `${multi ? s + ': ' : ''}från ${fmt(from)} (${first}) till ${fmt(to)} (${last}).`;
      }
      if (from > 0 && from !== to) {
        const pct = Math.round(((to - from) / from) * 100);
        const showPct = (v: number) => (v > 0 ? `+${v} %` : `${fmt(v)} %`);
        const wrongBase = Math.round(((to - from) / to) * 100);
        out.push({
          prompt,
          ...spacedSigned(pct, [wrongBase, -pct, pct + 10, pct - 10, pct + 20, pct - 20], 5, rng, showPct, -99),
          difficulty: 4, chartId: c.id, tags: ['dtk', 'procent'],
          explanation: `${expl} Förändringen är (${fmt(to)} − ${fmt(from)}) / ${fmt(from)} ≈ ${showPct(pct)}. Räkna alltid på startvärdet.`,
          check: () => Math.abs(((to - from) / from) * 100 - pct) <= 0.5,
        });
      }
    }

    // Fråga 4: summa (tabell och stapeldiagram) eller medelvärde (linjediagram) för en rad/serie.
    {
      if (c.kind === 'table') {
        const row = cats[Math.floor(rng() * cats.length)];
        const vals = seriesNames.map((s) => get(row, s));
        const sum = vals.reduce((x, y) => x + y, 0);
        out.push({
          prompt: `Vad är summan av alla värden för ${row}? Svara i ${u(c)}.`,
          ...spaced(sum, [sum + 10, sum - 10, sum + 20, sum - 20, sum + 30, sum - 5], Math.max(4, Math.round(sum * 0.02)), rng, (v) => fmt(v)),
          difficulty: 2, chartId: c.id, tags: ['dtk', 'summa'],
          explanation: `${row}: ${vals.map((v) => fmt(v)).join(' + ')} = ${fmt(sum)} ${u(c)}.`,
          check: () => vals.reduce((x, y) => x + y, 0) === sum,
        });
      } else {
        const s = seriesNames[0];
        const vals = cats.map((cat) => get(cat, s));
        const isLine = c.kind === 'line';
        const total = vals.reduce((x, y) => x + y, 0);
        const value = isLine ? total / vals.length : total;
        const dec = isLine ? 1 : 0;
        const show = (v: number) => fmt(Math.round(v * 10 ** dec) / 10 ** dec, dec);
        const unitStep = isLine ? Math.max(1, Math.abs(value) * 0.25) : Math.max(5, Math.round(value * 0.12));
        out.push({
          prompt: isLine
            ? `Vad är medelvärdet${where(s)} för alla ${vals.length} ${c.categories[0].length === 4 ? 'åren' : 'månaderna'}? Svara i ${u(c)}.`
            : `Vad är summan av alla staplar${where(s)}? Svara i ${u(c)}.`,
          ...(isLine ? spacedSigned : spaced)(Math.round(value * 10 ** dec) / 10 ** dec, [value + unitStep, value - unitStep, value + 2 * unitStep, value - 2 * unitStep, value * 1.5].map((v) => Math.round(v * 10 ** dec) / 10 ** dec), isLine ? Math.max(0.5, Math.abs(value) * 0.1) : Math.max(4, Math.round(value * 0.06)), rng, show),
          difficulty: isLine ? 3 : 2, chartId: c.id, tags: ['dtk', isLine ? 'medelvärde' : 'summa'],
          explanation: isLine
            ? `Summan är ${vals.map((v) => fmt(v)).join(' + ')} = ${fmt(total)}. Dela med ${vals.length}: ${show(value)} ${u(c)}.`
            : `${vals.map((v) => fmt(v)).join(' + ')} = ${fmt(total)} ${u(c)}.`,
          check: () => Math.abs(vals.reduce((x, y) => x + y, 0) / (isLine ? vals.length : 1) - value) < 1e-9,
        });
      }
    }
  }
  return out;
}

// ---------- Kartor (tillagda 2026-11-29) ----------
// Påhittade län med kommuner som rutor. "Gränsar till" = delar minst en rutkant
// (räknas av mapRegions i src/core/maps.ts, samma som när kartan ritas).

/** Första pusseldag då kartfrågorna får komma i dagens pussel. */
export const MAPS_SINCE = '2026-11-30';

export const MAPS: MapSpec[] = [
  {
    id: 'dtk-karta-folk', kind: 'map', title: 'Invånare per kommun i Sjövik län', unit: 'tusental invånare', source: SOURCE,
    grid: ['..NNNAA', '.NNNAAA', 'VVVDDDA', 'VVVDDDH', '.LLLHHH', '..LLHH.'],
    regions: [
      { key: 'N', name: 'Norrå', value: 12 }, { key: 'A', name: 'Åsen', value: 8 }, { key: 'V', name: 'Viken', value: 31 },
      { key: 'D', name: 'Dalen', value: 17 }, { key: 'H', name: 'Holma', value: 5 }, { key: 'L', name: 'Lunden', value: 22 },
    ],
    classes: [10, 20, 30],
  },
  {
    id: 'dtk-karta-bostader', kind: 'map', title: 'Nybyggda bostäder per kommun under ett år', unit: 'antal bostäder', source: SOURCE,
    grid: ['BBB.KKK', 'BBBKKKK', 'MMMTTKK', 'MMMTTTU', '.MEETTU', '..EEEUU'],
    regions: [
      { key: 'B', name: 'Bergö', value: 140 }, { key: 'K', name: 'Kroka', value: 95 }, { key: 'M', name: 'Mossen', value: 60 },
      { key: 'T', name: 'Torpa', value: 210 }, { key: 'U', name: 'Ulvö', value: 35 }, { key: 'E', name: 'Ekö', value: 80 },
    ],
    classes: [50, 100, 150],
  },
  {
    id: 'dtk-karta-skog', kind: 'map', title: 'Andel av marken som är skog, per kommun', unit: 'procent', source: SOURCE,
    grid: ['FFGGG..', 'FFGGGHH', 'IIIJHHH', 'IIJJJKK', '.IJJKKK', '..LLKK.'],
    regions: [
      { key: 'F', name: 'Forsa', value: 72 }, { key: 'G', name: 'Glimma', value: 64 }, { key: 'H', name: 'Hedby', value: 45 },
      { key: 'I', name: 'Ibro', value: 58 }, { key: 'J', name: 'Järvsta', value: 81 }, { key: 'K', name: 'Kärrby', value: 37 },
      { key: 'L', name: 'Lövsta', value: 52 },
    ],
    classes: [40, 55, 70],
  },
];

const listNames = (names: string[]) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} och ${names[names.length - 1]}`);

/** Tre frågor per karta: avläsning, grannar och en beräkning. */
export function generateMapItems(): Draft[] {
  const rng = createRng(4242);
  const out: Draft[] = [];
  for (const m of MAPS) {
    const regs = mapRegions(m);
    const name = (k: string) => regs.find((r) => r.key === k)!.name;
    const value = (k: string) => regs.find((r) => r.key === k)!.value;
    const names = regs.map((r) => r.name);
    const base = { chartId: m.id, since: MAPS_SINCE };

    // 1. Högsta eller lägsta värdet.
    {
      const lowest = m.id === 'dtk-karta-bostader';
      const target = lowest ? Math.min(...regs.map((r) => r.value)) : Math.max(...regs.map((r) => r.value));
      const winner = regs.find((r) => r.value === target)!;
      out.push({
        ...base,
        prompt: `Vilken kommun har ${lowest ? 'lägst' : 'högst'} värde på kartan?`,
        ...labelOptions(winner.name, names, rng),
        difficulty: 1, tags: ['dtk', 'karta', 'avläsning'],
        explanation: `${winner.name} har ${fmt(target)} (${m.unit}), ${lowest ? 'lägst' : 'högst'} av alla kommuner.`,
        check: () => regs.filter((r) => r.value === target).length === 1,
      });
    }

    // 2. Vilken kommun gränsar inte till X? (X med minst tre grannar.)
    {
      // Minst tre grannar och minst en kommun som inte är granne.
      const x = regs.filter((r) => r.neighbors.length >= 3 && r.neighbors.length <= regs.length - 2).sort((a, b) => b.neighbors.length - a.neighbors.length || a.key.localeCompare(b.key))[0];
      if (!x) throw new Error(`DTK: ${m.id} saknar en kommun med minst tre grannar och en icke-granne`);
      const nonNeighbors = regs.filter((r) => r.key !== x.key && !x.neighbors.includes(r.key));
      const correct = nonNeighbors[Math.floor(rng() * nonNeighbors.length)];
      const others = shuffle(x.neighbors.map(name), rng).slice(0, 3);
      const options = shuffle([correct.name, ...others], rng);
      out.push({
        ...base,
        prompt: `Vilken av kommunerna gränsar inte till ${x.name}?`,
        options, answer: options.indexOf(correct.name),
        difficulty: 2, tags: ['dtk', 'karta', 'grannar'],
        explanation: `${x.name} gränsar till ${listNames(x.neighbors.map(name))}. ${correct.name} har ingen gemensam gräns med ${x.name}.`,
        check: () => !x.neighbors.includes(correct.key) && others.every((o) => x.neighbors.map(name).includes(o)) && new Set(options).size === 4,
      });
    }

    // 3. Beräkning: summa för grannarna (antal) eller skillnad (procent).
    if (m.unit === 'procent') {
      const sorted = [...regs].sort((a, b) => b.value - a.value);
      const hi = sorted[0];
      const lo = sorted[sorted.length - 1];
      const diff = hi.value - lo.value;
      out.push({
        ...base,
        prompt: `Hur många procentenheter större är andelen skog i den kommun som har mest skog än i den som har minst?`,
        ...spaced(diff, [hi.value, lo.value, diff - 10, diff + 10, diff - 5, diff + 5], 4, rng, (v) => fmt(v)),
        difficulty: 2, tags: ['dtk', 'karta', 'beräkning'],
        explanation: `Mest skog har ${hi.name} (${hi.value} procent) och minst har ${lo.name} (${lo.value} procent). ${hi.value} − ${lo.value} = ${diff} procentenheter.`,
        check: () => diff === Math.max(...regs.map((r) => r.value)) - Math.min(...regs.map((r) => r.value)),
      });
    } else {
      const y = regs.filter((r) => r.neighbors.length >= 2).sort((a, b) => a.neighbors.length - b.neighbors.length || a.key.localeCompare(b.key))[0];
      const sum = y.neighbors.reduce((s, k) => s + value(k), 0);
      const withSelf = sum + y.value;
      // Jämnt avstånd så att utfyllnadsalternativen (avstånd × 1,5) blir heltal.
      const gap = 2 * Math.max(1, Math.round(sum * 0.04));
      out.push({
        ...base,
        prompt: `Hur stort är det sammanlagda värdet för de kommuner som gränsar till ${y.name}? (${m.unit})`,
        ...spaced(sum, [withSelf, sum - y.value, sum + value(y.neighbors[0]), sum - value(y.neighbors[0])], gap, rng, (v) => fmt(v)),
        difficulty: 3, tags: ['dtk', 'karta', 'beräkning'],
        explanation: `${y.name} gränsar till ${listNames(y.neighbors.map(name))}: ${y.neighbors.map((k) => fmt(value(k))).join(' + ')} = ${fmt(sum)}. ${y.name} själv räknas inte.`,
        check: () => sum === y.neighbors.map(value).reduce((a, b) => a + b, 0),
      });
    }
  }
  return out;
}
