import { mapRegions } from '../src/core/maps';
import type { ChartSpec, Difficulty, MapSpec, McItem } from '../src/core/types';
import { createRng, fmt, par, shuffle, type Rng } from './gen-helpers';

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
interface ChartMeta {
  noun: string;
  pct: 'categories' | 'columns' | 'series' | null;
  /**
   * Andelsfråga (bara nya diagram): hur stor del av en helhet som ett värde utgör.
   * whole = 'series' betyder alla kategorier i serien/kolumnen, 'category' alla serier för kategorin/raden.
   */
  share?: { cat: string; series: string; whole: 'series' | 'category'; prompt: string };
  /** Fråga om var skillnaden mellan de två serierna är störst (bara nya diagram med två serier). */
  gap?: boolean;
}

/** Substantiv som tar "vilken" i stället för "vilket". */
const EN_NOUNS = new Set(['månad', 'frukt', 'löpare', 'sektor', 'åldersgrupp', 'dag', 'veckodag', 'årstid', 'avdelning', 'utbildning', 'mottagning']);
const which = (noun: string) => `${EN_NOUNS.has(noun) ? 'Vilken' : 'Vilket'} ${noun}`;
const duringWhich = (noun: string) => `Under ${which(noun).toLowerCase()}`;

const META: Record<string, ChartMeta> = {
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
function pickSpaced(correct: number, candidates: number[], minGap: number, rng: Rng, show: (v: number) => string, allowNegative: boolean, min = -Infinity, wholeFill = false) {
  const ok = (c: number, vals: number[]) => vals.every((v) => Math.abs(v - c) >= minGap) && show(c) !== show(correct);
  // Fyll på med jämnt fördelade värden om kandidaterna inte räcker. wholeFill (bara nya diagram):
  // avrunda utfyllnaden till heltal när det rätta svaret är ett heltal, så att en summa inte får decimala alternativ.
  const fill = (v: number) => (wholeFill && Number.isInteger(correct) ? Math.round(v) : v);
  const extra = [1, 2, 3, 4].flatMap((k) => [fill(correct - k * minGap * 1.5), fill(correct + k * minGap * 1.5)]);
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
function spaced(correct: number, candidates: number[], minGap: number, rng: Rng, show: (v: number) => string, wholeFill = false) {
  return pickSpaced(correct, candidates, minGap, rng, show, false, -Infinity, wholeFill);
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
  for (const c of CHARTS) out.push(...chartQuestions(c, META[c.id], rng));
  return out;
}

/** Avrundar halvor bort från noll (−12,5 blir −13), som man gör för hand. */
const roundPct = (v: number) => Math.sign(v) * Math.round(Math.abs(v));

/** Frågorna till ett diagram eller en tabell. Samma slumpkälla används i tur och ordning. */
/**
 * strict (bara diagram från 2026-12-13): skillnadsfrågan väljer bara skillnader som är minst en tiondel
 * av diagrammets största värde, så att svaret inte hänger på en exakt avläsning, och alternativen till
 * summor blir heltal. Äldre diagram använder strict = false så att deras uppgifter inte ändras.
 */
function chartQuestions(c: Exclude<ChartSpec, MapSpec>, meta: ChartMeta | undefined, rng: Rng, strict = false): Draft[] {
  const out: Draft[] = [];
  // I förklaringar står enheten efter ett tal: "80 cyklar", inte "80 antal cyklar".
  const u = (c: ChartSpec) => c.unit.replace(/^antal /, '');
  {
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
          prompt: `${which(meta.noun)} har det högsta värdet${where(s0)}?`,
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
      const minDiff = strict ? Math.max(...all.map((x) => Math.abs(x.v))) / 10 : 0;
      const clear = (x: number, y: number) => x !== y && Math.abs(x - y) >= minDiff;
      const usable = multi
        ? cats.filter((x) => clear(get(x, sLast), get(x, s0)))
        : cats.filter((x) => !strict || cats.some((y) => clear(get(x, s0), get(y, s0))));
      if (!usable.length) throw new Error(`DTK: ${c.id} saknar en tydlig skillnad`);
      const cat = usable[Math.floor(rng() * usable.length)];
      let a: number, b: number, prompt: string, expl: string;
      if (multi) {
        a = get(cat, sLast);
        b = get(cat, s0);
        prompt = `Hur stor är skillnaden mellan ${sLast} och ${s0} för ${cat}?`;
        expl = `${cat}: ${fmt(a)} (${sLast}) och ${fmt(b)} (${s0}).`;
      } else {
        const other = cats.find((x) => x !== cat && clear(get(x, s0), get(cat, s0)))!;
        a = get(cat, s0);
        b = get(other, s0);
        prompt = `Hur stor är skillnaden mellan ${cat} och ${other}?`;
        expl = `${cat}: ${fmt(a)} och ${other}: ${fmt(b)}.`;
      }
      const diff = Math.abs(a - b);
      // Skillnaden mellan två procenttal är procentenheter, och 1 miljon står i singular.
      const du = c.unit === 'procent' ? 'procentenheter' : c.unit;
      expl = `${expl} Skillnaden är ${fmt(diff)} ${diff === 1 ? du.replace('miljoner', 'miljon') : du.replace(/^antal /, '')}.`;
      const step = Math.max(1, Math.round(diff * 0.4)) || 1;
      const isDec = !Number.isInteger(diff);
      const gap = isDec ? 0.3 : Math.max(2, Math.round(diff * 0.15));
      out.push({
        prompt: `${prompt} Svara i ${du}.`,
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
        const pct = roundPct(((to - from) / from) * 100);
        const showPct = (v: number) => (v > 0 ? `+${v} %` : `${fmt(v)} %`);
        const wrongBase = roundPct(((to - from) / to) * 100);
        out.push({
          prompt,
          ...spacedSigned(pct, [wrongBase, -pct, pct + 10, pct - 10, pct + 20, pct - 20], 5, rng, showPct, -99),
          difficulty: 4, chartId: c.id, tags: ['dtk', 'procent'],
          explanation: `${expl} Förändringen är (${fmt(to)} − ${fmt(from)}) / ${fmt(from)} ${Math.abs(((to - from) / from) * 100 - pct) < 1e-9 ? '=' : '≈'} ${showPct(pct)}. Räkna alltid på startvärdet.`,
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
          prompt: `Vad är summan av alla värden för ${row}? Svara i ${c.unit}.`,
          ...spaced(sum, [sum + 10, sum - 10, sum + 20, sum - 20, sum + 30, sum - 5], Math.max(4, Math.round(sum * 0.02)), rng, (v) => fmt(v), strict),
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
            ? `Vad är medelvärdet${where(s)} för alla ${vals.length} ${c.categories[0].length === 4 ? 'åren' : 'månaderna'}? Svara i ${c.unit}.`
            : `Vad är summan av alla staplar${where(s)}? Svara i ${c.unit}.`,
          ...(isLine ? spacedSigned : (v: number, cs: number[], g: number, r: Rng, sh: (v: number) => string) => spaced(v, cs, g, r, sh, strict))(Math.round(value * 10 ** dec) / 10 ** dec, [value + unitStep, value - unitStep, value + 2 * unitStep, value - 2 * unitStep, value * 1.5].map((v) => Math.round(v * 10 ** dec) / 10 ** dec), isLine ? Math.max(0.5, Math.abs(value) * 0.1) : Math.max(4, Math.round(value * 0.06)), rng, show),
          difficulty: isLine ? 3 : 2, chartId: c.id, tags: ['dtk', isLine ? 'medelvärde' : 'summa'],
          explanation: isLine
            ? `Summan är ${vals.map((v, i) => (i ? par(v) : fmt(v))).join(' + ')} = ${fmt(total)}. Dela med ${vals.length}: ${show(value)} ${u(c)}.`
            : `${vals.map((v) => fmt(v)).join(' + ')} = ${fmt(total)} ${u(c)}.`,
          check: () => Math.abs(vals.reduce((x, y) => x + y, 0) / (isLine ? vals.length : 1) - value) < 1e-9,
        });
      }
    }

    // Fråga 5 (nya diagram): hur stor andel av helheten ett värde utgör, i hela procent.
    if (meta.share) {
      const { cat, series, whole, prompt } = meta.share;
      const part = get(cat, series);
      const parts = whole === 'series' ? cats.map((x) => ({ name: x, v: get(x, series) })) : seriesNames.map((x) => ({ name: x, v: get(cat, x) }));
      const total = parts.reduce((s, p) => s + p.v, 0);
      const exact = (part / total) * 100;
      const pct = Math.round(exact);
      // Vanliga fel: dela med helheten utan det egna värdet, eller med fel helhet (den andra riktningen i tabellen).
      const rest = total - part;
      const other = whole === 'series' ? seriesNames.reduce((s, x) => s + get(cat, x), 0) : cats.reduce((s, x) => s + get(x, series), 0);
      const wrong = [Math.round((part / rest) * 100), Math.round((part / other) * 100), pct + 10, pct - 10, pct + 5, pct - 5].filter((v) => v > 0 && v < 100);
      out.push({
        prompt: `${prompt} Avrunda till hela procent.`,
        ...spaced(pct, wrong, 4, rng, (v) => `${fmt(v)} %`),
        difficulty: 3, chartId: c.id, tags: ['dtk', 'procent', 'andel'],
        explanation: `Helheten är ${parts.map((p) => fmt(p.v)).join(' + ')} = ${fmt(total)}. Andelen är ${fmt(part)} / ${fmt(total)} ${Math.abs(exact - pct) < 0.05 ? `≈ ${pct} %.` : `≈ ${fmt(exact, 1)} %, alltså ${pct} %.`}`,
        // Rätt avrundat, och inte så nära en halv procent att avläsningen avgör svaret.
        check: () => Math.abs(exact - pct) <= 0.5 && Math.abs(Math.abs(exact - Math.trunc(exact)) - 0.5) > 0.1,
      });
    }

    // Fråga 6 (nya diagram): var skillnaden mellan de två serierna är störst.
    if (meta.gap) {
      if (seriesNames.length !== 2) throw new Error(`DTK: ${c.id} måste ha två serier för skillnadsfrågan`);
      const diffs = cats.map((cat) => ({ cat, d: Math.abs(get(cat, s0) - get(cat, sLast)) }));
      const max = Math.max(...diffs.map((x) => x.d));
      const winner = diffs.find((x) => x.d === max)!;
      const second = Math.max(...diffs.filter((x) => x !== winner).map((x) => x.d));
      out.push({
        prompt: `${duringWhich(meta.noun)} var skillnaden mellan ${s0} och ${sLast} störst?`,
        ...labelOptions(winner.cat, cats, rng),
        difficulty: 3, chartId: c.id, tags: ['dtk', 'skillnad'],
        explanation: `${winner.cat}: ${fmt(get(winner.cat, s0))} och ${fmt(get(winner.cat, sLast))}, skillnad ${fmt(max)} ${u(c)}. Ingen annan skillnad är större än ${fmt(second)}.`,
        // Exakt en största skillnad, och tydligt större än näst största.
        check: () => diffs.filter((x) => x.d === max).length === 1 && max - second >= 5,
      });
    }
  }
  return out;
}

// ---------- Fler diagram (tillagda 2026-12-04) ----------
// Egna startdatum och egen slumpkälla, så att äldre uppgifter och dagspussel inte ändras.

/** Första pusseldag då de nya diagrammen och kartorna får komma i dagens pussel. */
export const EXTRA_SINCE = '2026-12-05';

export const CHARTS_EXTRA: Exclude<ChartSpec, MapSpec>[] = [
  { id: 'dtk-buss', kind: 'bar', title: 'Resenärer per veckodag på en busslinje', unit: 'hundratal resenärer', source: SOURCE,
    categories: ['mån', 'tis', 'ons', 'tor', 'fre', 'lör', 'sön'], series: [{ name: 'Resenärer', values: [34, 36, 35, 38, 42, 21, 15] }] },
  { id: 'dtk-foreningar', kind: 'line', title: 'Antal medlemmar i två idrottsföreningar', unit: 'antal medlemmar', source: SOURCE,
    categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025'], series: [{ name: 'Eken', values: [210, 180, 150, 175, 205, 230, 260] }, { name: 'Linden', values: [240, 230, 215, 220, 225, 228, 235] }] },
  { id: 'dtk-biljetter', kind: 'table', title: 'Sålda biljetter till en teater per dag och biljettyp', unit: 'antal biljetter', source: SOURCE,
    columns: ['Vuxen', 'Student', 'Barn'], rows: [{ label: 'Torsdag', values: [140, 60, 20] }, { label: 'Fredag', values: [210, 85, 15] }, { label: 'Lördag', values: [260, 70, 90] }, { label: 'Söndag', values: [120, 25, 150] }] },
  { id: 'dtk-nederbord', kind: 'bar', title: 'Nederbörd per årstid på två orter', unit: 'mm', source: SOURCE,
    categories: ['Vinter', 'Vår', 'Sommar', 'Höst'], series: [{ name: 'Strandby', values: [180, 120, 160, 240] }, { name: 'Fjällsta', values: [150, 90, 210, 170] }] },
  { id: 'dtk-anstallda', kind: 'table', title: 'Anställda per avdelning i ett företag', unit: 'antal anställda', source: SOURCE,
    columns: ['2021', '2023', '2025'], rows: [{ label: 'Försäljning', values: [42, 48, 55] }, { label: 'Produktion', values: [120, 110, 96] }, { label: 'Ekonomi', values: [15, 16, 16] }, { label: 'IT', values: [18, 24, 33] }, { label: 'Kundtjänst', values: [30, 36, 30] }] },
];

const META_EXTRA: Record<string, ChartMeta> = {
  'dtk-buss': { noun: 'veckodag', pct: null,
    share: { cat: 'fre', series: 'Resenärer', whole: 'series', prompt: 'Hur stor andel av veckans resenärer reste på fredagen?' } },
  'dtk-foreningar': { noun: 'år', pct: 'categories', gap: true },
  'dtk-biljetter': { noun: 'dag', pct: null,
    share: { cat: 'Söndag', series: 'Barn', whole: 'category', prompt: 'Hur stor andel av biljetterna på söndagen var barnbiljetter?' } },
  'dtk-nederbord': { noun: 'årstid', pct: null, gap: true,
    share: { cat: 'Höst', series: 'Strandby', whole: 'series', prompt: 'Hur stor andel av årets nederbörd i Strandby kom på hösten?' } },
  'dtk-anstallda': { noun: 'avdelning', pct: 'columns',
    share: { cat: 'IT', series: '2025', whole: 'series', prompt: 'Hur stor andel av de anställda arbetade på IT år 2025?' } },
};

export function generateDtkExtra(): Draft[] {
  const rng = createRng(1204);
  return CHARTS_EXTRA.flatMap((c) => chartQuestions(c, META_EXTRA[c.id], rng)).map((d) => ({ ...d, since: EXTRA_SINCE }));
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

/** Vad frågorna om en karta ska handla om. */
interface MapMeta {
  /** Fråga efter lägsta i stället för högsta värdet. */
  lowest?: boolean;
  /** För kartor i procent: vad andelen gäller (fråga om skillnad i procentenheter). */
  pctWhat?: { prompt: string; most: string; least: string };
  /** Fråga om hur många kommuner som gränsar till en kommun (bara nya kartor). */
  countNeighbors?: boolean;
  /** Vilken kommun antalsfrågan gäller (nyckel). Utan värde väljs den med flest grannar, som kan vara samma som i fråga 2. */
  countFor?: string;
}

const MAP_META: Record<string, MapMeta> = {
  'dtk-karta-folk': {},
  'dtk-karta-bostader': { lowest: true },
  'dtk-karta-skog': { pctWhat: { prompt: 'Hur många procentenheter större är andelen skog i den kommun som har mest skog än i den som har minst?', most: 'Mest skog', least: 'minst' } },
};

/** Tre frågor per karta: avläsning, grannar och en beräkning. */
export function generateMapItems(): Draft[] {
  const rng = createRng(4242);
  return MAPS.flatMap((m) => mapQuestions(m, MAP_META[m.id], MAPS_SINCE, rng));
}

function mapQuestions(m: MapSpec, meta: MapMeta | undefined, since: string, rng: Rng): Draft[] {
  if (!meta) throw new Error(`DTK: MAP_META saknas för ${m.id}`);
  const out: Draft[] = [];
  {
    const regs = mapRegions(m);
    const name = (k: string) => regs.find((r) => r.key === k)!.name;
    const value = (k: string) => regs.find((r) => r.key === k)!.value;
    const names = regs.map((r) => r.name);
    const base = { chartId: m.id, since };

    // 1. Högsta eller lägsta värdet.
    {
      const lowest = !!meta.lowest;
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
      if (!meta.pctWhat) throw new Error(`DTK: ${m.id} är i procent men saknar pctWhat`);
      const sorted = [...regs].sort((a, b) => b.value - a.value);
      const hi = sorted[0];
      const lo = sorted[sorted.length - 1];
      const diff = hi.value - lo.value;
      out.push({
        ...base,
        prompt: meta.pctWhat.prompt,
        ...spaced(diff, [hi.value, lo.value, diff - 10, diff + 10, diff - 5, diff + 5], 4, rng, (v) => fmt(v)),
        difficulty: 2, tags: ['dtk', 'karta', 'beräkning'],
        explanation: `${meta.pctWhat.most} har ${hi.name} (${hi.value} procent) och ${meta.pctWhat.least} har ${lo.name} (${lo.value} procent). ${hi.value} − ${lo.value} = ${diff} procentenheter.`,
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

    // 4. (Nya kartor) Hur många kommuner gränsar till en kommun? Välj en kommun som har minst tre
    // grannar men inte gränsar till alla, så att svaret inte alltid blir "alla andra".
    if (meta.countNeighbors) {
      const z = regs.filter((r) => (!meta.countFor || r.key === meta.countFor) && r.neighbors.length >= 3 && r.neighbors.length <= regs.length - 2).sort((a, b) => b.neighbors.length - a.neighbors.length || b.key.localeCompare(a.key))[0];
      if (!z) throw new Error(`DTK: ${m.id} saknar en kommun för grannfrågan`);
      const n = z.neighbors.length;
      // Fyra heltal i följd som innehåller rätt svar, utan noll och utan fler än det finns andra kommuner.
      const lowStart = Math.max(1, Math.min(n - Math.floor(rng() * 4), regs.length - 4));
      const nums = [0, 1, 2, 3].map((i) => lowStart + i);
      out.push({
        ...base,
        prompt: `Hur många kommuner gränsar till ${z.name}?`,
        options: nums.map((v) => fmt(v)), answer: nums.indexOf(n),
        difficulty: 2, tags: ['dtk', 'karta', 'grannar'],
        explanation: `${z.name} gränsar till ${listNames(z.neighbors.map(name))}, alltså ${n} kommuner. Kommuner som bara möts i ett hörn räknas inte.`,
        check: () => nums.includes(n) && nums.every((v) => v >= 1 && v <= regs.length - 1),
      });
    }
  }
  return out;
}

// ---------- Fler kartor (tillagda 2026-12-04) ----------

export const MAPS_EXTRA: MapSpec[] = [
  {
    id: 'dtk-karta-turism', kind: 'map', title: 'Övernattningar på hotell och camping under en sommar', unit: 'tusental övernattningar', source: SOURCE,
    grid: ['RRRSS..', 'RRRSSSS', 'TTOOOSS', 'TTOOOPP', '.TTQQPP', '..QQQP.'],
    regions: [
      { key: 'R', name: 'Rödby', value: 48 }, { key: 'S', name: 'Sälby', value: 72 }, { key: 'T', name: 'Tallås', value: 15 },
      { key: 'O', name: 'Orrvik', value: 33 }, { key: 'P', name: 'Piltorp', value: 61 }, { key: 'Q', name: 'Kvarnby', value: 26 },
    ],
    classes: [20, 40, 60],
  },
  {
    id: 'dtk-karta-pendling', kind: 'map', title: 'Andel av de förvärvsarbetande som pendlar med buss eller tåg', unit: 'procent', source: SOURCE,
    grid: ['WWWXXX.', 'WWWXXYY', 'ZZEEEYY', 'ZZEEFFY', '.ZGGFFF', '.GGGFF.'],
    regions: [
      { key: 'W', name: 'Vallby', value: 18 }, { key: 'X', name: 'Åkra', value: 34 }, { key: 'Y', name: 'Ymsen', value: 12 },
      { key: 'Z', name: 'Brunna', value: 27 }, { key: 'E', name: 'Edsta', value: 41 }, { key: 'F', name: 'Furuby', value: 22 },
      { key: 'G', name: 'Gärdet', value: 30 },
    ],
    classes: [15, 25, 35],
  },
];

const MAP_META_EXTRA: Record<string, MapMeta> = {
  'dtk-karta-turism': { countNeighbors: true },
  'dtk-karta-pendling': { lowest: true, countNeighbors: true,
    pctWhat: { prompt: 'Hur många procentenheter större är andelen som pendlar med buss eller tåg i den kommun där andelen är störst än i den där den är minst?', most: 'Störst andel', least: 'minst' } },
};

/**
 * Kommuner som bara möts i ett hörn räknas inte som grannar. På de nya kartorna får det inte
 * förekomma alls, så att ingen kan tolka grannfrågorna på två sätt.
 */
function cornerOnlyContacts(m: MapSpec): string[] {
  const at = (c: number, r: number) => m.grid[r]?.[c] ?? '.';
  const regs = mapRegions(m);
  const bad: string[] = [];
  m.grid.forEach((row, r) => [...row].forEach((k, c) => {
    if (k === '.') return;
    for (const [dc, dr] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const o = at(c + dc, r + dr);
      if (o !== '.' && o !== k && !regs.find((x) => x.key === k)!.neighbors.includes(o)) bad.push(`${k}/${o}`);
    }
  }));
  return bad;
}

export function generateMapItemsExtra(): Draft[] {
  for (const m of MAPS_EXTRA) {
    const bad = cornerOnlyContacts(m);
    if (bad.length) throw new Error(`DTK: ${m.id} har kommuner som bara möts i ett hörn: ${bad.join(', ')}`);
  }
  const rng = createRng(1205);
  return MAPS_EXTRA.flatMap((m) => mapQuestions(m, MAP_META_EXTRA[m.id], EXTRA_SINCE, rng));
}

// ---------- Fler diagram och kartor (tillagda 2026-12-13) ----------
// Egna startdatum och egna slumpkällor, så att äldre uppgifter och dagspussel inte ändras.

/** Första pusseldag då den tredje omgången diagram och kartor får komma i dagens pussel. */
export const EXTRA2_SINCE = '2026-12-14';

export const CHARTS_EXTRA2: Exclude<ChartSpec, MapSpec>[] = [
  { id: 'dtk-glass', kind: 'bar', title: 'Glassförsäljning per månad i en kiosk', unit: 'tusental kronor', source: SOURCE,
    categories: ['maj', 'jun', 'jul', 'aug', 'sep'], series: [{ name: 'Försäljning', values: [120, 260, 410, 330, 90] }] },
  { id: 'dtk-simhall', kind: 'line', title: 'Besök i två simhallar per år', unit: 'tusental besök', source: SOURCE,
    categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025'], series: [{ name: 'Norrbadet', values: [85, 40, 52, 78, 90, 94, 104] }, { name: 'Söderbadet', values: [70, 35, 60, 72, 74, 80, 79] }] },
  { id: 'dtk-matsal', kind: 'table', title: 'Serverade portioner i en skolmatsal per dag och rätt', unit: 'antal portioner', source: SOURCE,
    columns: ['Kött', 'Fisk', 'Vegetariskt'], rows: [{ label: 'Måndag', values: [180, 60, 110] }, { label: 'Tisdag', values: [150, 90, 130] }, { label: 'Onsdag', values: [210, 40, 80] }, { label: 'Torsdag', values: [120, 140, 125] }, { label: 'Fredag', values: [160, 75, 150] }] },
  { id: 'dtk-kajak', kind: 'bar', title: 'Uthyrda kajaker per månad vid två sjöar', unit: 'antal uthyrningar', source: SOURCE,
    categories: ['maj', 'jun', 'jul', 'aug', 'sep'], series: [{ name: 'Storsjön', values: [40, 95, 160, 120, 30] }, { name: 'Lillsjön', values: [25, 70, 105, 95, 15] }] },
  { id: 'dtk-sokande', kind: 'table', title: 'Antal sökande till fyra utbildningar', unit: 'antal sökande', source: SOURCE,
    columns: ['2021', '2023', '2025'], rows: [{ label: 'Sjuksköterska', values: [820, 760, 910] }, { label: 'Lärare', values: [640, 520, 480] }, { label: 'Ingenjör', values: [700, 750, 690] }, { label: 'Jurist', values: [950, 1010, 1100] }] },
  { id: 'dtk-vatten', kind: 'line', title: 'Vattenförbrukning per person och dygn i en kommun', unit: 'liter', source: SOURCE,
    categories: ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'], series: [{ name: 'Förbrukning', values: [165, 162, 158, 160, 152, 148, 144, 140] }] },
];

const META_EXTRA2: Record<string, ChartMeta> = {
  'dtk-glass': { noun: 'månad', pct: 'categories',
    share: { cat: 'jul', series: 'Försäljning', whole: 'series', prompt: 'Hur stor andel av kioskens glassförsäljning under de fem månaderna kom i juli?' } },
  'dtk-simhall': { noun: 'år', pct: 'categories', gap: true },
  'dtk-matsal': { noun: 'dag', pct: null,
    share: { cat: 'Onsdag', series: 'Vegetariskt', whole: 'category', prompt: 'Hur stor andel av portionerna på onsdagen var vegetariska?' } },
  'dtk-kajak': { noun: 'månad', pct: 'categories', gap: true,
    share: { cat: 'jul', series: 'Lillsjön', whole: 'category', prompt: 'Hur stor andel av kajakerna som hyrdes ut i juli hyrdes ut vid Lillsjön?' } },
  'dtk-sokande': { noun: 'utbildning', pct: 'columns',
    share: { cat: 'Lärare', series: '2025', whole: 'series', prompt: 'Hur stor andel av de sökande år 2025 sökte till lärarutbildningen?' } },
  'dtk-vatten': { noun: 'år', pct: 'categories' },
};

export function generateDtkExtra2(): Draft[] {
  const rng = createRng(1213);
  return CHARTS_EXTRA2.flatMap((c) => chartQuestions(c, META_EXTRA2[c.id], rng, true)).map((d) => ({ ...d, since: EXTRA2_SINCE }));
}

export const MAPS_EXTRA2: MapSpec[] = [
  {
    id: 'dtk-karta-laddning', kind: 'map', title: 'Laddstolpar för elbilar per kommun', unit: 'antal laddstolpar', source: SOURCE,
    grid: ['AAABBB.', 'AAABBBC', 'DDEEECC', 'DDEEECC', '.DFFFCC', '..FFF..'],
    regions: [
      { key: 'A', name: 'Brattås', value: 46 }, { key: 'B', name: 'Sörvik', value: 28 }, { key: 'C', name: 'Hultsby', value: 64 },
      { key: 'D', name: 'Ravnås', value: 19 }, { key: 'E', name: 'Mellby', value: 85 }, { key: 'F', name: 'Skoga', value: 37 },
    ],
    classes: [30, 50, 70],
  },
  {
    id: 'dtk-karta-solceller', kind: 'map', title: 'Andel av villorna som har solceller på taket', unit: 'procent', source: SOURCE,
    grid: ['PPQQQ..', 'PPQQRRR', 'SPTTTRR', 'SSTTUUR', '.SVVUUU', '..VVVU.'],
    regions: [
      { key: 'P', name: 'Lervik', value: 18 }, { key: 'Q', name: 'Östby', value: 9 }, { key: 'R', name: 'Nyhamn', value: 25 },
      { key: 'S', name: 'Kullen', value: 14 }, { key: 'T', name: 'Mossby', value: 31 }, { key: 'U', name: 'Vretå', value: 6 },
      { key: 'V', name: 'Hagsta', value: 21 },
    ],
    classes: [10, 20, 30],
  },
];

const MAP_META_EXTRA2: Record<string, MapMeta> = {
  'dtk-karta-laddning': { countNeighbors: true },
  'dtk-karta-solceller': { lowest: true, countNeighbors: true,
    pctWhat: { prompt: 'Hur många procentenheter större är andelen villor med solceller i den kommun där andelen är störst än i den där den är minst?', most: 'Störst andel', least: 'minst' } },
};

export function generateMapItemsExtra2(): Draft[] {
  for (const m of MAPS_EXTRA2) {
    const bad = cornerOnlyContacts(m);
    if (bad.length) throw new Error(`DTK: ${m.id} har kommuner som bara möts i ett hörn: ${bad.join(', ')}`);
  }
  const rng = createRng(1214);
  return MAPS_EXTRA2.flatMap((m) => mapQuestions(m, MAP_META_EXTRA2[m.id], EXTRA2_SINCE, rng));
}

// ---------- Fler diagram och kartor (tillagda 2026-12-21) ----------
// Egna startdatum och egna slumpkällor, så att äldre uppgifter och dagspussel inte ändras.

/** Första pusseldag då den fjärde omgången diagram och kartor får komma i dagens pussel. */
export const EXTRA3_SINCE = '2026-12-22';

export const CHARTS_EXTRA3: Exclude<ChartSpec, MapSpec>[] = [
  { id: 'dtk-atervinning', kind: 'bar', title: 'Insamlat material på en återvinningscentral under ett år', unit: 'ton', source: SOURCE,
    categories: ['Papper', 'Glas', 'Plast', 'Metall', 'Textil'], series: [{ name: 'Insamlat', values: [320, 210, 140, 65, 25] }] },
  { id: 'dtk-tidning', kind: 'line', title: 'Prenumeranter på en tidning, på papper och digitalt', unit: 'tusental prenumeranter', source: SOURCE,
    categories: ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'], series: [{ name: 'Papper', values: [62, 58, 53, 47, 42, 38, 33, 30] }, { name: 'Digitalt', values: [12, 16, 22, 29, 35, 44, 49, 54] }] },
  { id: 'dtk-mottagning', kind: 'table', title: 'Besök per mottagning och kvartal på ett sjukhus', unit: 'besök', source: SOURCE,
    columns: ['Kv 1', 'Kv 2', 'Kv 3', 'Kv 4'], rows: [{ label: 'Akuten', values: [410, 380, 350, 470] }, { label: 'Barn', values: [220, 190, 130, 280] }, { label: 'Ögon', values: [150, 160, 110, 170] }, { label: 'Hud', values: [90, 120, 140, 150] }] },
  { id: 'dtk-byggen', kind: 'bar', title: 'Nybyggda bostäder per år i en kommun', unit: 'bostäder', source: SOURCE,
    categories: ['2021', '2022', '2023', '2024', '2025'], series: [{ name: 'Lägenheter', values: [85, 60, 95, 45, 70] }, { name: 'Villor', values: [40, 35, 32, 25, 28] }] },
  { id: 'dtk-museum', kind: 'table', title: 'Besökare per museum och åldersgrupp under en månad', unit: 'hundratal besökare', source: SOURCE,
    columns: ['Barn', 'Vuxna', 'Pensionärer'], rows: [{ label: 'Konstmuseet', values: [45, 160, 95] }, { label: 'Sjöfartsmuseet', values: [70, 85, 40] }, { label: 'Naturmuseet', values: [130, 110, 35] }, { label: 'Teknikmuseet', values: [150, 120, 30] }] },
  { id: 'dtk-elpris', kind: 'line', title: 'Elpris per månad i ett elområde', unit: 'öre per kWh', source: SOURCE,
    categories: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug'], series: [{ name: 'Elpris', values: [95, 88, 66, 52, 41, 36, 33, 48] }] },
];

const META_EXTRA3: Record<string, ChartMeta> = {
  'dtk-atervinning': { noun: 'material', pct: null,
    share: { cat: 'Glas', series: 'Insamlat', whole: 'series', prompt: 'Hur stor andel av allt insamlat material var glas?' } },
  'dtk-tidning': { noun: 'år', pct: 'categories', gap: true },
  'dtk-mottagning': { noun: 'mottagning', pct: 'columns',
    share: { cat: 'Barn', series: 'Kv 4', whole: 'series', prompt: 'Hur stor andel av besöken under kvartal 4 gällde barnmottagningen?' } },
  'dtk-byggen': { noun: 'år', pct: 'categories', gap: true,
    share: { cat: '2023', series: 'Villor', whole: 'category', prompt: 'Hur stor andel av bostäderna som byggdes 2023 var villor?' } },
  'dtk-museum': { noun: 'museum', pct: null,
    share: { cat: 'Sjöfartsmuseet', series: 'Barn', whole: 'category', prompt: 'Hur stor andel av besökarna på Sjöfartsmuseet var barn?' } },
  'dtk-elpris': { noun: 'månad', pct: 'categories' },
};

/** Nya frågetyper från 2026-12-21. Texten skrivs för hand, men facit räknas alltid fram ur diagrammets data. */
interface MoreMeta {
  /** Mellan vilka två punkter i följd är ökningen eller minskningen störst? (Bara tidsserier.) */
  step?: { series: string; dir: 'up' | 'down'; prompt: string };
  /** Hur många kategorier uppfyller ett villkor? */
  count?: { prompt: string; test: (v: Record<string, number>) => boolean };
  /** Ungefär hur många gånger så stort är ett värde som ett annat? [kategori, serie]. */
  ratio?: { num: [string, string]; den: [string, string]; prompt: string };
}

const MORE_EXTRA3: Record<string, MoreMeta> = {
  'dtk-atervinning': {
    ratio: { num: ['Papper', 'Insamlat'], den: ['Plast', 'Insamlat'], prompt: 'Ungefär hur många gånger så mycket papper som plast samlades in?' } },
  'dtk-tidning': {
    step: { series: 'Digitalt', dir: 'up', prompt: 'Mellan vilka två år ökade antalet digitala prenumeranter mest?' },
    count: { prompt: 'Under hur många av åren hade tidningen fler prenumeranter på papper än digitalt?', test: (v) => v['Papper'] > v['Digitalt'] } },
  'dtk-mottagning': {
    count: { prompt: 'Hur många av mottagningarna hade färre besök under kvartal 3 än under kvartal 1?', test: (v) => v['Kv 3'] < v['Kv 1'] } },
  'dtk-byggen': {
    step: { series: 'Lägenheter', dir: 'down', prompt: 'Mellan vilka två år minskade antalet nybyggda lägenheter mest?' },
    count: { prompt: 'Under hur många av åren byggdes det mer än dubbelt så många lägenheter som villor?', test: (v) => v['Lägenheter'] > 2 * v['Villor'] } },
  'dtk-museum': {
    ratio: { num: ['Konstmuseet', 'Vuxna'], den: ['Konstmuseet', 'Barn'], prompt: 'Ungefär hur många gånger så många vuxna som barn besökte Konstmuseet?' } },
  'dtk-elpris': {
    step: { series: 'Elpris', dir: 'down', prompt: 'Mellan vilka två månader sjönk elpriset mest?' },
    count: { prompt: 'Under hur många av månaderna var elpriset lägre än 50 öre per kWh?', test: (v) => v['Elpris'] < 50 } },
};

/** Fyra heltal i följd som innehåller rätt antal. Går aldrig under noll eller över max. */
function countOptions(n: number, max: number, rng: Rng) {
  const lowStart = Math.max(0, Math.min(n - Math.floor(rng() * 4), max - 3));
  const nums = [0, 1, 2, 3].map((i) => lowStart + i);
  return { options: nums.map((v) => fmt(v)), answer: nums.indexOf(n) };
}

function moreQuestions(c: Exclude<ChartSpec, MapSpec>, more: MoreMeta | undefined, rng: Rng): Draft[] {
  if (!more) throw new Error(`DTK: MORE saknas för ${c.id}`);
  const out: Draft[] = [];
  const all = cells(c);
  const cats = c.kind === 'table' ? c.rows.map((r) => r.label) : c.categories;
  const get = (cat: string, s: string) => {
    const hit = all.find((x) => x.cat === cat && x.series === s);
    if (!hit) throw new Error(`DTK: ${c.id} saknar ${cat}/${s}`);
    return hit.v;
  };

  if (more.step) {
    const { series, dir, prompt } = more.step;
    const sign = dir === 'up' ? 1 : -1;
    const steps = cats.slice(1)
      .map((cat, i) => ({ name: `${cats[i]} och ${cat}`, from: get(cats[i], series), to: get(cat, series) }))
      .map((x) => ({ ...x, d: sign * (x.to - x.from) }))
      .sort((a, b) => b.d - a.d);
    const [win, second] = steps;
    out.push({
      prompt,
      ...labelOptions(win.name, steps.map((x) => x.name), rng),
      difficulty: 3, chartId: c.id, tags: ['dtk', 'förändring'],
      explanation: `Mellan ${win.name} gick värdet från ${fmt(win.from)} till ${fmt(win.to)}, en ${dir === 'up' ? 'ökning' : 'minskning'} med ${fmt(win.d)}. Den näst största ${dir === 'up' ? 'ökningen' : 'minskningen'} är ${fmt(second.d)}.`,
      // Tydligt störst: minst två enheter mer än den näst största.
      check: () => win.d > 0 && steps.filter((x) => x.d > win.d - 2).length === 1,
    });
  }

  if (more.count) {
    const { prompt, test } = more.count;
    const row = (cat: string) => Object.fromEntries(all.filter((x) => x.cat === cat).map((x) => [x.series, x.v]));
    const hits = cats.filter((cat) => test(row(cat)));
    out.push({
      prompt,
      ...countOptions(hits.length, cats.length, rng),
      difficulty: 2, chartId: c.id, tags: ['dtk', 'antal'],
      explanation: `Det stämmer för ${listNames(hits)}, alltså ${hits.length} av ${cats.length}.`,
      check: () => hits.length > 0 && hits.length < cats.length,
    });
  }

  if (more.ratio) {
    const { num, den, prompt } = more.ratio;
    const [a, b] = [get(...num), get(...den)];
    const exact = a / b;
    const shown = Math.round(exact * 10) / 10;
    // Vanligt fel: svara med hur många gånger MER (ett för lite).
    const wrong = [shown - 1, shown + 1, shown - 0.5, shown + 0.5, shown + 1.5].map((v) => Math.round(v * 10) / 10).filter((v) => v > 1);
    out.push({
      prompt,
      ...spaced(shown, wrong, 0.4, rng, (v) => fmt(v, 1)),
      difficulty: 3, chartId: c.id, tags: ['dtk', 'jämförelse'],
      explanation: `${fmt(a)} / ${fmt(b)} ≈ ${fmt(exact, 1)}. Dela det större värdet med det mindre.`,
      check: () => shown > 1 && Math.abs(exact - shown) <= 0.05,
    });
  }
  return out;
}

export function generateDtkExtra3(): Draft[] {
  const rng = createRng(1221);
  return CHARTS_EXTRA3.flatMap((c) => [...chartQuestions(c, META_EXTRA3[c.id], rng, true), ...moreQuestions(c, MORE_EXTRA3[c.id], rng)])
    .map((d) => ({ ...d, since: EXTRA3_SINCE }));
}

export const MAPS_EXTRA3: MapSpec[] = [
  {
    id: 'dtk-karta-elever', kind: 'map', title: 'Elever i grundskolan per kommun', unit: 'hundratal elever', source: SOURCE,
    grid: ['AABBB..', 'AABBBCC', 'DDDEECC', 'DDDEECC', '.FFFEGG', '..FFGGG'],
    regions: [
      { key: 'A', name: 'Granby', value: 24 }, { key: 'B', name: 'Ramsnäs', value: 51 }, { key: 'C', name: 'Tornvik', value: 38 },
      { key: 'D', name: 'Lillby', value: 67 }, { key: 'E', name: 'Storås', value: 82 }, { key: 'F', name: 'Backen', value: 19 },
      { key: 'G', name: 'Hamra', value: 43 },
    ],
    classes: [25, 40, 60],
  },
  {
    id: 'dtk-karta-fiber', kind: 'map', title: 'Andel av hushållen som har fiber', unit: 'procent', source: SOURCE,
    grid: ['.HHHII.', 'HHHIIII', 'JJKKKII', 'JJKKKLL', 'JMMKLLL', '.MMMLL.'],
    regions: [
      { key: 'H', name: 'Björkö', value: 88 }, { key: 'I', name: 'Sandby', value: 72 }, { key: 'J', name: 'Älvsta', value: 94 },
      { key: 'K', name: 'Näsby', value: 81 }, { key: 'L', name: 'Ljunga', value: 57 }, { key: 'M', name: 'Grytö', value: 66 },
    ],
    classes: [60, 75, 90],
  },
];

const MAP_META_EXTRA3: Record<string, MapMeta> = {
  'dtk-karta-elever': { lowest: true, countNeighbors: true, countFor: 'B' },
  'dtk-karta-fiber': { countNeighbors: true, countFor: 'M',
    pctWhat: { prompt: 'Hur många procentenheter större är andelen hushåll med fiber i den kommun där andelen är störst än i den där den är minst?', most: 'Störst andel', least: 'minst' } },
};

/** Antalsfråga för de nya kartorna: i hur många kommuner är värdet över eller under en gräns? */
const MAP_COUNT_EXTRA3: Record<string, { prompt: string; test: (v: number) => boolean }> = {
  'dtk-karta-elever': { prompt: 'Hur många av kommunerna har fler än 4 000 elever i grundskolan?', test: (v) => v * 100 > 4000 },
  'dtk-karta-fiber': { prompt: 'I hur många av kommunerna har mindre än 75 procent av hushållen fiber?', test: (v) => v < 75 },
};

export function generateMapItemsExtra3(): Draft[] {
  for (const m of MAPS_EXTRA3) {
    const bad = cornerOnlyContacts(m);
    if (bad.length) throw new Error(`DTK: ${m.id} har kommuner som bara möts i ett hörn: ${bad.join(', ')}`);
  }
  const rng = createRng(1222);
  return MAPS_EXTRA3.flatMap((m) => {
    const { prompt, test } = MAP_COUNT_EXTRA3[m.id];
    const hits = m.regions.filter((r) => test(r.value));
    const count: Draft = {
      prompt,
      ...countOptions(hits.length, m.regions.length, rng),
      difficulty: 2, chartId: m.id, since: EXTRA3_SINCE, tags: ['dtk', 'karta', 'antal'],
      explanation: `Det gäller ${listNames(hits.map((r) => `${r.name} (${fmt(r.value)})`))}, alltså ${hits.length} kommuner. Värdena på kartan anges i ${m.unit}.`,
      check: () => hits.length > 0 && hits.length < m.regions.length,
    };
    return [...mapQuestions(m, MAP_META_EXTRA3[m.id], EXTRA3_SINCE, rng), count];
  });
}
