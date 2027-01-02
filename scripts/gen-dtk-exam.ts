// DTK på provets nivå. All data är påhittad. Uppläggen följer högskoleprovet: flera diagram som vägs ihop,
// breda tabeller med tomma rutor, kartor, tidtabeller och staplar utan siffror. Ingen data, inga diagram och
// inga frågor är hämtade därifrån.
//
// Varje svar räknas fram ur samma data som ritas. De felaktiga svaren är vanliga fällor (fel nämnare, medelvärde
// av andelar, ett steg för lite) och ligger så långt från det rätta att en ungefärlig avläsning räcker.
import { mapRegions } from '../src/core/maps';
import type { ChartSpec, Difficulty, MapSpec, McItem } from '../src/core/types';
import { fmt as plain } from './gen-helpers';

type Draft = Omit<McItem, 'id' | 'delprov'> & { check: () => boolean };

/** Första dagen då diagrammen får användas i dagens pass. */
const SINCE = '2027-01-03';
const SOURCE = 'Fiktiva data';
/** Som i provet: mellanslag också i fyrsiffriga tal, 7 000. */
const fmt = (n: number, decimals?: number) => plain(n, decimals).replace(/^(−?\d)(\d{3})(?!\d)/, '$1 $2');
const sum = (a: readonly number[]) => a.reduce((s, x) => s + x, 0);
const pct = (part: number, whole: number) => (part / whole) * 100;
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

// ---------- Data ----------

const JOBS = {
  places: ['Bruket', 'Hamnen', 'Skolan', 'Banken', 'Lagret'],
  staff: [400, 320, 180, 640, 260],
  bil: [70, 45, 30, 20, 60], buss: [10, 25, 20, 50, 20], cykel: [15, 20, 35, 20, 15], gang: [5, 10, 15, 10, 5],
};
const jobsCount = (kind: 'bil' | 'buss' | 'cykel' | 'gang') => JOBS[kind].map((v, i) => (v / 100) * JOBS.staff[i]);

const YEARS = ['1970', '1975', '1980', '1985', '1990', '1995', '2000', '2005', '2010', '2015', '2020'];
const DRINKS = {
  Mjölk: [160, 150, 140, 130, 120, 110, 100, 90, 75, 60, 50],
  Läsk: [30, 35, 35, 40, 50, 60, 75, 90, 95, 90, 85],
  Öl: [60, 60, 55, 55, 60, 60, 55, 55, 50, 50, 50],
  Vatten: [10, 10, 10, 15, 20, 25, 30, 35, 35, 30, 20],
  Vin: [5, 5, 10, 10, 10, 15, 15, 20, 20, 25, 25],
};

/** [flickor 2014, pojkar 2014, flickor 2024, pojkar 2024] */
const MUSIC: Record<string, [number, number, number, number]> = {
  Piano: [120, 80, 135, 105], Gitarr: [60, 140, 90, 135], Fiol: [90, 30, 70, 20], Sång: [110, 20, 150, 50],
  Trummor: [15, 105, 40, 90], Flöjt: [75, 5, 40, 5], Saxofon: [25, 35, 30, 30],
};
const musicTotal = [0, 1, 2, 3].map((k) => sum(Object.values(MUSIC).map((v) => v[k])));

const RENTS: Record<string, [number, number, number]> = {
  Almby: [4500, 6500, 8000], Bro: [5000, 7500, 10000], Dalsta: [4500, 6500, 7500], Ekerum: [6000, 8500, 12000],
  Fors: [4000, 6000, 7000], Granvik: [6000, 8000, 9500], Holm: [5000, 6000, 9500], Isby: [7000, 9000, 11000],
};

const BUDGET = { shares: { Skola: 40, Omsorg: 30, Övrigt: 15, Vägar: 10, Kultur: 5 }, years: ['2016', '2018', '2020', '2022', '2024'], total: [500, 570, 640, 720, 800] };

const HEAT = {
  years: ['2005', '2010', '2015', '2020', '2025'],
  flis: [50, 75, 125, 150, 200], avfall: [50, 75, 75, 100, 75], olja: [75, 50, 25, 25, 25], torv: [50, 50, 25, 25, 25],
  co2: [42, 35, 20, 18, 15],
};
const heatTotal = HEAT.years.map((_, i) => HEAT.flis[i] + HEAT.avfall[i] + HEAT.olja[i] + HEAT.torv[i]);

const FUND_YEARS = ['2018', '2019', '2020', '2021', '2022', '2023', '2024'];
const FUND: Record<string, (number | null)[]> = {
  Bygdespel: [120, 130, null, 150, 150, 160, 180],
  Dansforum: [80, 80, 90, 90, 100, null, 110],
  Filmklubben: [40, null, null, 60, 60, 70, 50],
  Körhuset: [200, 210, 220, 200, 240, 250, 260],
  Ljudverkstan: [null, 50, 60, null, 80, 90, 100],
  Scenrummet: [150, 160, 180, 170, null, 190, 200],
  Textilkonst: [60, 70, 50, 80, 70, 90, null],
};
const fundGiven = FUND_YEARS.map((_, i) => sum(Object.values(FUND).map((v) => v[i] ?? 0)));
const FUND_ASKED = [1300, 1250, 1500, 1500, 1750, 1600, 1800];

const TRADES = { names: ['Fabrik', 'Handel', 'Vård', 'Bygg', 'IT', 'Skog'], early: [-40, 10, 25, 15, 20, -10], late: [-20, -15, 35, 5, 30, -5] };

const CHARGE_MAP: MapSpec = {
  id: 'dtk-laddkarta', kind: 'map', title: 'Laddplatser för elbilar', unit: 'antal per 1 000 invånare', source: SOURCE,
  grid: ['.AAABB.', 'AAAABBB', 'CCCDDBB', 'CCCDDDE', '.CFFDEE', '..FFFEE'],
  regions: [
    { key: 'A', name: 'Norby', value: 4 }, { key: 'B', name: 'Ekdal', value: 8 }, { key: 'C', name: 'Sandö', value: 12 },
    { key: 'D', name: 'Tuna', value: 9 }, { key: 'E', name: 'Åsen', value: 15 }, { key: 'F', name: 'Vik', value: 6 },
  ],
  classes: [5, 8, 12],
};
const CHARGE_POP: Record<string, number> = { Norby: 20, Ekdal: 15, Sandö: 8, Tuna: 30, Åsen: 6, Vik: 40 };
const chargeRate = Object.fromEntries(CHARGE_MAP.regions.map((r) => [r.name, r.value])) as Record<string, number>;
const chargers = Object.fromEntries(Object.keys(CHARGE_POP).map((n) => [n, CHARGE_POP[n] * chargeRate[n]])) as Record<string, number>;

const CINEMA = { years: ['2014', '2016', '2018', '2020', '2022', '2024'], visits: [250, 240, 260, 100, 180, 200], price: [100, 110, 115, 120, 130, 140] };
/** Miljoner kronor. */
const cinemaIncome = CINEMA.visits.map((v, i) => (v * CINEMA.price[i]) / 1000);

const RACE = { ages: ['16–29', '30–44', '45–59', '60+'], women: [200, 300, 240, 60], men: [250, 400, 350, 100], womenDone: [90, 95, 90, 80], menDone: [80, 90, 90, 75] };
const raceOut = RACE.ages.map((_, i) => RACE.women[i] * (1 - RACE.womenDone[i] / 100) + RACE.men[i] * (1 - RACE.menDone[i] / 100));
const done = (n: number[], share: number[]) => sum(n.map((v, i) => (v * share[i]) / 100));

const TRAINS = { Alby: ['06.42', '07.12', '07.42', '08.12', '08.42'], Berga: ['06.55', '07.25', '07.58', '08.25', '08.55'], Centrum: ['07.16', '07.46', '08.21', '08.46', '09.16'] };
const BUS = { from: ['07.20', '07.40', '08.00', '08.20', '08.40', '09.00', '09.20'], to: ['07.33', '07.53', '08.17', '08.37', '08.53', '09.13', '09.33'] };
const CHANGE = 5;
const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
/** Första bussen man hinner med efter tåg nummer n (0 = det första), som index i BUS. */
const busAfter = (n: number) => BUS.from.findIndex((b) => min(b) >= min(TRAINS.Centrum[n]) + CHANGE);

// ---------- Diagram ----------

export const CHARTS_EXAM: ChartSpec[] = [
  {
    id: 'dtk-pendling', kind: 'multi', title: 'Resor till jobbet på fem arbetsplatser', unit: '', source: SOURCE,
    parts: [
      { id: 'dtk-pendling-a', kind: 'stacked', title: 'Så tar sig de anställda till jobbet', unit: 'procent av de anställda', categories: JOBS.places, step: 20, minor: 10,
        series: [{ name: 'Bil', values: JOBS.bil }, { name: 'Buss', values: JOBS.buss }, { name: 'Cykel', values: JOBS.cykel }, { name: 'Gång', values: JOBS.gang }] },
      { id: 'dtk-pendling-b', kind: 'grid', title: 'Antal anställda', unit: '', columns: ['Anställda'], rows: JOBS.places.map((label, i) => ({ label, values: [JOBS.staff[i]] })) },
    ],
  },
  {
    id: 'dtk-drycker', kind: 'line', title: 'Konsumtion av fem drycker', unit: 'liter per person och år', source: SOURCE, labels: false, step: 20, minor: 10,
    categories: YEARS, series: Object.entries(DRINKS).map(([name, values]) => ({ name, values })),
  },
  {
    id: 'dtk-musikskola', kind: 'grid', title: 'Elever i en musikskola efter instrument', unit: 'antal elever', source: SOURCE,
    columns: ['Flickor 2014', 'Pojkar 2014', 'Flickor 2024', 'Pojkar 2024'],
    rows: [...Object.entries(MUSIC).map(([label, values]) => ({ label, values })), { label: 'Alla', values: musicTotal }],
    note: 'Varje elev spelar bara ett instrument.',
  },
  {
    id: 'dtk-hyror', kind: 'range', title: 'Hyran för en lägenhet med två rum i åtta kommuner', unit: 'kronor per månad', source: SOURCE, step: 1000,
    names: ['Lägsta', 'Genomsnitt', 'Högsta'], rows: Object.entries(RENTS).map(([label, [low, mid, high]]) => ({ label, low, mid, high })),
  },
  {
    id: 'dtk-budget', kind: 'multi', title: 'En kommuns kostnader', unit: '', source: SOURCE,
    parts: [
      { id: 'dtk-budget-a', kind: 'pie', title: 'Kostnaderna 2024 efter verksamhet', unit: 'procent', slices: Object.entries(BUDGET.shares).map(([name, value]) => ({ name, value })) },
      { id: 'dtk-budget-b', kind: 'bar', title: 'De totala kostnaderna', unit: 'miljoner kronor', categories: BUDGET.years, series: [{ name: 'Kostnader', values: BUDGET.total }] },
    ],
  },
  {
    id: 'dtk-varmeverk', kind: 'multi', title: 'Ett värmeverk 2005–2025', unit: '', source: SOURCE,
    parts: [
      { id: 'dtk-varmeverk-a', kind: 'stacked', title: 'Producerad värme efter bränsle', unit: 'GWh', categories: HEAT.years, step: 50, minor: 25,
        series: [{ name: 'Flis', values: HEAT.flis }, { name: 'Avfall', values: HEAT.avfall }, { name: 'Olja', values: HEAT.olja }, { name: 'Torv', values: HEAT.torv }] },
      { id: 'dtk-varmeverk-b', kind: 'line', title: 'Utsläpp av koldioxid', unit: 'tusen ton', categories: HEAT.years, series: [{ name: 'Utsläpp', values: HEAT.co2 }] },
    ],
  },
  {
    id: 'dtk-stipendier', kind: 'grid', title: 'Stipendier från en kulturfond', unit: 'tusen kronor', source: SOURCE, columns: FUND_YEARS,
    rows: [...Object.entries(FUND).map(([label, values]) => ({ label, values })), { label: 'Beviljat', values: fundGiven }, { label: 'Sökt', values: FUND_ASKED }],
    note: '– betyder att föreningen inte fick något stipendium det året. Beviljat är summan av alla stipendier. Sökt är det som alla föreningar tillsammans hade ansökt om.',
  },
  {
    id: 'dtk-branscher', kind: 'bar', title: 'Förändring av antalet jobb i sex branscher', unit: 'tusental jobb', source: SOURCE, labels: false, step: 10, minor: 5,
    categories: TRADES.names, series: [{ name: '2005–2015', values: TRADES.early }, { name: '2015–2025', values: TRADES.late }],
  },
  {
    id: 'dtk-laddning', kind: 'multi', title: 'Laddplatser i sex kommuner', unit: '', source: SOURCE,
    parts: [
      { ...CHARGE_MAP, source: undefined },
      { id: 'dtk-laddning-b', kind: 'grid', title: 'Folkmängd', unit: '', columns: ['Invånare'], rows: Object.entries(CHARGE_POP).map(([label, v]) => ({ label, values: [v * 1000] })) },
    ],
  },
  {
    id: 'dtk-bio', kind: 'multi', title: 'En biograf 2014–2024', unit: '', source: SOURCE,
    parts: [
      { id: 'dtk-bio-a', kind: 'bar', title: 'Antal besök', unit: 'tusental', categories: CINEMA.years, series: [{ name: 'Besök', values: CINEMA.visits }] },
      { id: 'dtk-bio-b', kind: 'line', title: 'Genomsnittligt biljettpris', unit: 'kronor', categories: CINEMA.years, series: [{ name: 'Pris', values: CINEMA.price }] },
    ],
  },
  {
    id: 'dtk-lopp', kind: 'multi', title: 'Ett motionslopp', unit: '', source: SOURCE,
    parts: [
      { id: 'dtk-lopp-a', kind: 'bar', title: 'Löpare som startade, efter ålder', unit: 'antal', categories: RACE.ages, series: [{ name: 'Kvinnor', values: RACE.women }, { name: 'Män', values: RACE.men }] },
      { id: 'dtk-lopp-b', kind: 'grid', title: 'Andel av dem som startade som också gick i mål', unit: 'procent', columns: RACE.ages, rows: [{ label: 'Kvinnor', values: RACE.womenDone }, { label: 'Män', values: RACE.menDone }] },
    ],
  },
  {
    id: 'dtk-tidtabell', kind: 'multi', title: 'Från Alby till Sjukhuset', unit: '', source: SOURCE,
    parts: [
      { id: 'dtk-tidtabell-a', kind: 'grid', title: 'Tåg', unit: '', columns: ['Tåg\u00a01', 'Tåg\u00a02', 'Tåg\u00a03', 'Tåg\u00a04', 'Tåg\u00a05'],
        rows: [{ label: 'Från Alby', values: TRAINS.Alby }, { label: 'Från Berga', values: TRAINS.Berga }, { label: 'I Centrum', values: TRAINS.Centrum }] },
      { id: 'dtk-tidtabell-b', kind: 'grid', title: 'Buss', unit: '', columns: ['Tur\u00a01', 'Tur\u00a02', 'Tur\u00a03', 'Tur\u00a04', 'Tur\u00a05', 'Tur\u00a06', 'Tur\u00a07'],
        rows: [{ label: 'Från Centrum', values: BUS.from }, { label: 'På Sjukhuset', values: BUS.to }], note: `Det tar ${CHANGE} minuter att gå från tåget till bussen i Centrum.` },
    ],
  },
];

// ---------- Frågor ----------

/**
 * En fråga med fyra svar i den ordning de visas. right räknas fram ur datan och måste vara ett av svaren.
 * ok kontrollerar dessutom att inget annat svar också är rätt.
 */
function q(chartId: string, difficulty: Difficulty, prompt: string, right: string, options: [string, string, string, string], explanation: string, tag: string, ok: () => boolean): Draft {
  return { prompt, options, answer: options.indexOf(right), difficulty, explanation, tags: ['dtk', tag, 'prov'], chartId, since: SINCE, check: () => options.indexOf(right) >= 0 && options.filter((o) => o === right).length === 1 && ok() };
}

/** Plats för det största eller minsta värdet. Kräver att det bara finns ett. */
function only(names: string[], values: number[], best: 'max' | 'min'): string {
  const target = Math[best](...values);
  const hits = names.filter((_, i) => values[i] === target);
  if (hits.length !== 1) throw new Error(`DTK: flera platser har värdet ${target}: ${hits.join(', ')}`);
  return hits[0];
}

export function generateDtkExam(): Draft[] {
  const out: Draft[] = [];
  const at = (list: string[], x: string) => list.indexOf(x);

  // Resor till jobbet
  {
    const id = 'dtk-pendling';
    const bus = jobsCount('buss'), bike = jobsCount('cykel');
    const h = at(JOBS.places, 'Hamnen'), b = at(JOBS.places, 'Banken'), l = at(JOBS.places, 'Lagret');
    out.push(q(id, 2, 'Hur många av de anställda på Hamnen åker buss till jobbet?', fmt(bus[h]), ['80', '110', '145', '225'],
      `Bussdelen av stapeln går från ${JOBS.bil[h]} till ${JOBS.bil[h] + JOBS.buss[h]} procent, alltså ${JOBS.buss[h]} procent. En fjärdedel av ${JOBS.staff[h]} är ${fmt(bus[h])}. Börja alltid där delen börjar, inte vid noll.`, 'andel', () => bus[h] === 80));
    const most = only(JOBS.places, bike, 'max');
    out.push(q(id, 3, 'På vilken arbetsplats finns det flest anställda som cyklar till jobbet?', most, ['Hamnen', 'Skolan', 'Banken', 'Bruket'],
      `Skolan har den största andelen cyklister, ${JOBS.cykel[2]} procent, men bara ${JOBS.staff[2]} anställda: ${fmt(bike[2])} personer. Banken har ${JOBS.cykel[b]} procent av ${JOBS.staff[b]}, alltså ${fmt(bike[b])}. Andel och antal är inte samma sak.`, 'andel', () => most === 'Banken'));
    const share = pct(sum(bus), sum(JOBS.staff));
    out.push(q(id, 4, 'Ungefär hur stor andel av alla anställda på de fem arbetsplatserna åker buss?', '29 procent', ['17 procent', '21 procent', '25 procent', '29 procent'],
      `Räkna om till personer: ${bus.map((v) => fmt(v)).join(' + ')} = ${fmt(sum(bus))} av ${fmt(sum(JOBS.staff))}, vilket är ${fmt(share, 0)} procent. Medelvärdet av de fem andelarna, ${fmt(sum(JOBS.buss) / 5)} procent, blir fel eftersom Banken är så mycket större än de andra.`, 'andel', () => near(share, 29, 0.6)));
    const after = JOBS.cykel[l] + JOBS.bil[l] / 2;
    out.push(q(id, 3, 'Anta att hälften av dem som kör bil till Lagret börjar cykla i stället. Hur stor andel av de anställda på Lagret cyklar då?', `${after} procent`, ['45 procent', '60 procent', '75 procent', '90 procent'],
      `Hälften av bilåkarna är ${JOBS.bil[l] / 2} procent av de anställda. De läggs till de ${JOBS.cykel[l]} procent som redan cyklar: ${after} procent.`, 'andel', () => after === 45));
  }

  // Drycker
  {
    const id = 'dtk-drycker';
    const y = (d: keyof typeof DRINKS, year: string) => DRINKS[d][at(YEARS, year)];
    const times = y('Läsk', '2005') / y('Läsk', '1970');
    out.push(q(id, 2, 'Hur stor var konsumtionen av läsk 2005 jämfört med 1970?', 'Tre gånger så stor', ['Hälften så stor', 'Ungefär lika stor', 'Dubbelt så stor', 'Tre gånger så stor'],
      `Läs av ${y('Läsk', '1970')} liter år 1970 och ${y('Läsk', '2005')} liter år 2005. ${y('Läsk', '2005')} / ${y('Läsk', '1970')} = 3.`, 'jämförelse', () => times === 3));
    const cross = YEARS.filter((_, i) => Math.abs(DRINKS.Mjölk[i] - DRINKS.Läsk[i]) < 10);
    out.push(q(id, 2, 'Vilket år var konsumtionen av läsk ungefär lika stor som konsumtionen av mjölk?', '2005', ['1995', '2000', '2005', '2010'],
      'Leta efter den punkt där linjerna för läsk och mjölk möts. Det gör de 2005, vid 90 liter. Årtalen står under vartannat streck, så räkna strecken.', 'avläsning', () => cross.join() === '2005'));
    const growth = (['Läsk', 'Öl', 'Vatten', 'Vin'] as const).map((d) => y(d, '2020') / y(d, '1970'));
    const grew = only(['Läsk', 'Öl', 'Vatten', 'Vin'], growth, 'max');
    out.push(q(id, 4, 'Vilken dryck hade den största procentuella ökningen mellan 1970 och 2020?', grew, ['Läsk', 'Öl', 'Vatten', 'Vin'],
      `Läsk ökade mest i liter, från ${y('Läsk', '1970')} till ${y('Läsk', '2020')}, men det är knappt tre gånger så mycket. Vin gick från ${y('Vin', '1970')} till ${y('Vin', '2020')} liter, alltså fem gånger så mycket. Procent räknas på startvärdet, så en liten start ger stora procenttal.`, 'förändring', () => grew === 'Vin' && Math.max(...growth) / growth.slice().sort((a, b) => b - a)[1] > 1.5));
    const all95 = sum(Object.values(DRINKS).map((v) => v[at(YEARS, '1995')]));
    out.push(q(id, 3, 'Ungefär hur stor var den samlade konsumtionen av de fem dryckerna 1995?', '270 liter', ['150 liter', '190 liter', '230 liter', '270 liter'],
      `Läs av alla fem linjerna vid 1995: ${Object.entries(DRINKS).map(([n, v]) => `${n.toLowerCase()} ${v[at(YEARS, '1995')]}`).join(', ')}. Summan är ${all95} liter.`, 'summa', () => all95 === 270));
  }

  // Musikskolan
  {
    const id = 'dtk-musikskola';
    const [g14, b14, g24, b24] = MUSIC.Gitarr;
    const girls = pct(g24, g24 + b24);
    out.push(q(id, 3, 'Hur stor andel av eleverna som spelade gitarr 2024 var flickor?', '40 procent', ['40 procent', '48 procent', '57 procent', '67 procent'],
      `${g24} flickor av ${g24} + ${b24} = ${g24 + b24} elever är ${fmt(girls)} procent. Delar man med antalet pojkar i stället får man 67 procent, och det är fel nämnare. År 2014 var andelen ${fmt(pct(g14, g14 + b14))} procent.`, 'andel', () => girls === 40));
    const change = Object.entries(MUSIC).map(([n, v]) => ({ n, c: pct(v[2] + v[3] - v[0] - v[1], v[0] + v[1]) }));
    const quarter = change.filter((x) => near(x.c, -25, 2));
    out.push(q(id, 3, 'Vilket instrument förlorade en fjärdedel av sina elever mellan 2014 och 2024?', 'Fiol', ['Fiol', 'Flöjt', 'Saxofon', 'Trummor'],
      `Lägg ihop flickor och pojkar. Fiol gick från ${MUSIC.Fiol[0] + MUSIC.Fiol[1]} till ${MUSIC.Fiol[2] + MUSIC.Fiol[3]} elever, en minskning med 30, och 30 av 120 är en fjärdedel. Flöjt förlorade nästan hälften.`, 'förändring', () => quarter.length === 1 && quarter[0].n === 'Fiol'));
    const fits = Object.entries(MUSIC).filter(([, v]) => v[2] + v[3] > 200 && v[2] > v[3] && v[2] / (v[2] + v[3]) < v[0] / (v[0] + v[1])).map(([n]) => n);
    out.push(q(id, 4, 'Vilket instrument hade 2024 både fler än 200 elever och fler flickor än pojkar, samtidigt som andelen flickor var lägre än 2014?', 'Piano', ['Gitarr', 'Piano', 'Sång', 'Trummor'],
      `Pröva ett villkor i taget. Bara piano (${MUSIC.Piano[2] + MUSIC.Piano[3]}) och gitarr (${g24 + b24}) hade fler än 200 elever, och bland gitarristerna var pojkarna fler. För piano sjönk andelen flickor från ${fmt(pct(120, 200))} till ${fmt(pct(135, 240), 0)} procent.`, 'villkor', () => fits.join() === 'Piano'));
    const before = musicTotal[0] + musicTotal[1], after = musicTotal[2] + musicTotal[3];
    const up = pct(after - before, before);
    out.push(q(id, 3, 'Ungefär hur många procent fler elever hade skolan 2024 än 2014?', '9 procent', ['9 procent', '14 procent', '20 procent', '27 procent'],
      `Använd raden Alla: ${before} elever 2014 och ${after} elever 2024. Ökningen är ${after - before}, och ${after - before} av ${before} är ungefär ${fmt(up, 0)} procent.`, 'förändring', () => near(up, 9, 0.6)));
  }

  // Hyror
  {
    const id = 'dtk-hyror';
    const names = Object.keys(RENTS), v = Object.values(RENTS);
    const widest = only(names, v.map(([a, , c]) => c - a), 'max');
    const spans = v.map(([a, , c]) => c - a).sort((a, b) => b - a);
    out.push(q(id, 2, 'I vilken kommun är skillnaden mellan den högsta och den lägsta hyran störst?', widest, ['Bro', 'Ekerum', 'Holm', 'Isby'],
      `Leta efter den längsta linjen. I Ekerum går den från ${fmt(RENTS.Ekerum[0])} till ${fmt(RENTS.Ekerum[2])} kronor. Isby har höga hyror men en kortare linje.`, 'jämförelse', () => widest === 'Ekerum' && spans[0] - spans[1] >= 1000));
    const two = names.filter((_, i) => v[i][1] < 7000 && v[i][2] >= 8000);
    out.push(q(id, 3, 'I hur många av kommunerna är den genomsnittliga hyran lägre än 7 000 kronor och den högsta hyran minst 8 000 kronor?', String(two.length), ['2', '3', '4', '5'],
      `Fyra kommuner har ett genomsnitt under 7 000 kronor: Almby, Dalsta, Fors och Holm. Av dem når bara ${two.join(' och ')} upp till 8 000 kronor.`, 'villkor', () => two.join() === 'Almby,Holm'));
    const year = (RENTS.Isby[2] - RENTS.Fors[0]) * 12;
    out.push(q(id, 3, 'Hur mycket mer på ett år betalar den som har den dyraste lägenheten i Isby än den som har den billigaste i Fors?', `${fmt(year)} kronor`, ['7 000 kronor', '36 000 kronor', '48 000 kronor', '84 000 kronor'],
      `${fmt(RENTS.Isby[2])} − ${fmt(RENTS.Fors[0])} = ${fmt(RENTS.Isby[2] - RENTS.Fors[0])} kronor i månaden. Diagrammet visar hyran per månad, så skillnaden ska gångras med 12: ${fmt(year)} kronor.`, 'räkna', () => year === 84000));
    const low = v.map(([a, m]) => m - a);
    const close = only(names, low, 'min');
    out.push(q(id, 3, 'I vilken kommun ligger den genomsnittliga hyran närmast den lägsta hyran?', close, ['Almby', 'Fors', 'Granvik', 'Holm'],
      `I Holm är avståndet från den vänstra änden till punkten bara ${fmt(Math.min(...low))} kronor. Det tyder på att de flesta lägenheterna där är billiga och att några få dyra drar ut linjen åt höger.`, 'jämförelse', () => close === 'Holm' && low.slice().sort((a, b) => a - b)[1] - Math.min(...low) >= 1000));
  }

  // Kommunens kostnader
  {
    const id = 'dtk-budget';
    const now = BUDGET.total[4];
    const care = (now * BUDGET.shares.Omsorg) / 100, school = (now * BUDGET.shares.Skola) / 100, culture = (now * BUDGET.shares.Kultur) / 100;
    out.push(q(id, 2, 'Hur mycket kostade omsorgen 2024?', `${care} miljoner kronor`, ['30 miljoner kronor', '120 miljoner kronor', '150 miljoner kronor', '240 miljoner kronor'],
      `Cirkeln ger andelen, ${BUDGET.shares.Omsorg} procent, och stapeln ger helheten, ${now} miljoner kronor. 0,3 · ${now} = ${care}.`, 'kombinera', () => care === 240));
    const each = (school * 1e6) / 16000;
    out.push(q(id, 4, 'Kommunen hade 16 000 invånare 2024. Hur mycket kostade skolan per invånare?', `${fmt(each)} kronor`, ['2 000 kronor', '12 500 kronor', '20 000 kronor', '50 000 kronor'],
      `Skolan kostade 0,4 · ${now} = ${school} miljoner kronor. ${school} miljoner delat med 16 000 är ${fmt(each)} kronor. Glömmer man andelen får man ${fmt((now * 1e6) / 16000)} kronor.`, 'kombinera', () => each === 20000));
    const then = pct(culture, BUDGET.total[0]);
    out.push(q(id, 4, 'Anta att kulturen kostade lika många kronor 2016 som 2024. Hur stor andel av kommunens kostnader var det 2016?', `${fmt(then)} procent`, ['2 procent', '3 procent', '5 procent', '8 procent'],
      `Kulturen kostade 0,05 · ${now} = ${culture} miljoner kronor. År 2016 var helheten ${BUDGET.total[0]} miljoner, och ${culture} av ${BUDGET.total[0]} är ${fmt(then)} procent. Samma summa blir en större andel när helheten är mindre.`, 'kombinera', () => then === 8));
    const rises = BUDGET.total.slice(1).map((v, i) => pct(v - BUDGET.total[i], BUDGET.total[i]));
    const spans = rises.map((_, i) => `${BUDGET.years[i]} och ${BUDGET.years[i + 1]}`);
    const top = only(spans, rises, 'max');
    out.push(q(id, 3, 'Mellan vilka år var den procentuella ökningen av kostnaderna störst?', top, spans as [string, string, string, string],
      `I kronor var ökningen störst mellan 2020 och 2022 och mellan 2022 och 2024 (${BUDGET.total[3] - BUDGET.total[2]} miljoner). I procent är det i stället de första åren som sticker ut: 70 av ${BUDGET.total[0]} är ${fmt(rises[0])} procent, men 80 av ${BUDGET.total[2]} är bara ${fmt(rises[2])}.`, 'förändring', () => top === '2016 och 2018'));
  }

  // Värmeverket
  {
    const id = 'dtk-varmeverk';
    const i15 = 2;
    const chips = pct(HEAT.flis[i15], heatTotal[i15]);
    out.push(q(id, 2, 'Hur stor andel av värmen kom från flis 2015?', `${fmt(chips)} procent`, ['20 procent', '30 procent', '40 procent', '50 procent'],
      `Flis ligger längst ned och når till ${HEAT.flis[i15]} GWh. Hela stapeln är ${heatTotal[i15]} GWh. Andelen är alltså hälften. Axeln visar GWh, inte procent, så man måste dela med hela stapeln.`, 'andel', () => chips === 50));
    const fossil = HEAT.years.map((_, i) => HEAT.olja[i] + HEAT.torv[i]);
    const drop = -pct(fossil[4] - fossil[0], fossil[0]);
    out.push(q(id, 4, 'Med hur många procent minskade värmen från olja och torv tillsammans mellan 2005 och 2025?', `${fmt(drop)} procent`, ['50 procent', '60 procent', '75 procent', '90 procent'],
      `Olja och torv är de två översta delarna. År 2005 går de från ${HEAT.flis[0] + HEAT.avfall[0]} till ${heatTotal[0]}, alltså ${fossil[0]} GWh. År 2025 går de från ${HEAT.flis[4] + HEAT.avfall[4]} till ${heatTotal[4]}, alltså ${fossil[4]} GWh. Minskningen är ${fossil[0] - fossil[4]} av ${fossil[0]}.`, 'förändring', () => drop === 60));
    const per = (HEAT.co2[i15] * 1000) / heatTotal[i15];
    out.push(q(id, 4, 'Hur stora var utsläppen av koldioxid per GWh värme 2015?', `${fmt(per)} ton`, ['80 ton', '125 ton', '190 ton', '250 ton'],
      `Utsläppen var ${HEAT.co2[i15]} tusen ton, alltså ${fmt(HEAT.co2[i15] * 1000)} ton, och produktionen ${heatTotal[i15]} GWh. ${fmt(HEAT.co2[i15] * 1000)} / ${heatTotal[i15]} = ${fmt(per)} ton per GWh.`, 'kombinera', () => per === 80));
    const claims: [string, boolean][] = [
      ['Avfall gav mer värme än flis under hela perioden.', HEAT.years.every((_, i) => HEAT.avfall[i] > HEAT.flis[i])],
      ['Värmen från flis fyrdubblades mellan 2005 och 2025.', HEAT.flis[4] === 4 * HEAT.flis[0]],
      ['Utsläppen halverades mellan 2005 och 2010.', HEAT.co2[1] <= 0.55 * HEAT.co2[0]],
      ['Den producerade värmen minskade mellan 2010 och 2020.', heatTotal[3] < heatTotal[1]],
    ];
    out.push(q(id, 3, 'Vilket påstående stämmer med diagrammen?', claims[1][0], claims.map((c) => c[0]) as [string, string, string, string],
      `Flis gick från ${HEAT.flis[0]} till ${HEAT.flis[4]} GWh. Avfall var större än flis inget av åren, utsläppen sjönk bara från ${HEAT.co2[0]} till ${HEAT.co2[1]} tusen ton till 2010, och hela staplarna växte mellan 2010 och 2020.`, 'påstående', () => claims.filter((c) => c[1]).length === 1 && claims[1][1]));
  }

  // Stipendierna
  {
    const id = 'dtk-stipendier';
    const stage = FUND.Scenrummet.slice(2);
    const total = sum(stage.map((v) => v ?? 0));
    out.push(q(id, 2, 'Hur mycket fick Scenrummet sammanlagt under åren 2020–2024?', `${fmt(total)} tusen kronor`, ['560 tusen kronor', '620 tusen kronor', '680 tusen kronor', '740 tusen kronor'],
      `Läs raden från 2020: ${stage.map((v) => v ?? 0).filter((v) => v > 0).join(' + ')} = ${fmt(total)}. Strecket 2022 betyder att de inte fick något det året, alltså noll.`, 'summa', () => total === 740));
    const shares = fundGiven.map((v, i) => pct(v, FUND_ASKED[i]));
    const half = shares.filter((s) => s <= 50).length;
    out.push(q(id, 3, 'Under hur många av åren beviljades högst hälften av det sökta beloppet?', String(half), ['3', '4', '5', '6'],
      `Jämför raderna Beviljat och Sökt år för år. Dubbla det beviljade: blir det mer än det sökta har fonden gett över hälften. Det hände bara 2019 (${fundGiven[1]} av ${fmt(FUND_ASKED[1])}) och 2023 (${fundGiven[5]} av ${fmt(FUND_ASKED[5])}).`, 'antal', () => half === 5));
    const choir = pct(FUND.Körhuset[3]!, fundGiven[3]);
    out.push(q(id, 3, 'Ungefär hur stor del av det beviljade beloppet 2021 gick till Körhuset?', '27 procent', ['13 procent', '27 procent', '36 procent', '45 procent'],
      `${FUND.Körhuset[3]} av ${fundGiven[3]} är ${fmt(choir, 0)} procent. Delar man med det sökta beloppet får man 13 procent, men frågan gäller det beviljade.`, 'andel', () => near(choir, 27, 0.6)));
    const never = Object.entries(FUND).filter(([, v]) => { const got = v.filter((x): x is number => x !== null); return got.every((x, i) => i === 0 || x >= got[i - 1]); }).map(([n]) => n);
    const pick = ['Bygdespel', 'Filmklubben', 'Körhuset', 'Textilkonst'] as [string, string, string, string];
    out.push(q(id, 3, 'Vilken av föreningarna har aldrig fått ett lägre belopp än vid sitt föregående stipendium?', 'Bygdespel', pick,
      'Följ varje rad och hoppa över strecken. Körhuset sänktes 2021, Textilkonst 2020 och 2022, och Filmklubben 2024. Bygdespel låg still 2022 men sjönk aldrig.', 'villkor', () => pick.filter((n) => never.includes(n)).join() === 'Bygdespel'));
  }

  // Branscherna
  {
    const id = 'dtk-branscher';
    const { names, early, late } = TRADES;
    const turned = names.filter((_, i) => early[i] > 0 && late[i] < 0);
    out.push(q(id, 2, 'I vilken bransch byttes en ökning mot en minskning?', 'Handel', ['Bygg', 'Fabrik', 'Handel', 'Skog'],
      'Leta efter en grupp där den första stapeln pekar uppåt och den andra nedåt. Fabrik och skog minskade under båda perioderna, och bygg ökade hela tiden, fast mindre.', 'jämförelse', () => turned.join() === 'Handel'));
    const net = sum(late);
    out.push(q(id, 3, 'Hur förändrades det sammanlagda antalet jobb i de sex branscherna 2015–2025?', 'Det ökade med 30 000.', ['Det minskade med 10 000.', 'Det ökade med 10 000.', 'Det ökade med 30 000.', 'Det ökade med 70 000.'],
      `Lägg ihop ökningarna, 35 + 5 + 30 = 70, och minskningarna, 20 + 15 + 5 = 40. Kvar blir ${net} tusen. Räknar man bara staplarna uppåt får man 70 000.`, 'summa', () => net === 30));
    const f = names.indexOf('Fabrik');
    const before = 120 - early[f] - late[f];
    out.push(q(id, 4, 'År 2025 fanns det 120 000 jobb i fabrikerna. Hur många fanns det 2005?', `${before} 000`, ['60 000', '140 000', '160 000', '180 000'],
      `Under de två perioderna försvann 40 + 20 = 60 tusen jobb. Man räknar bakåt, så de ska läggas till: 120 + 60 = ${before} tusen.`, 'räkna', () => before === 180));
    const better = names.filter((_, i) => late[i] > early[i]);
    out.push(q(id, 4, 'I hur många av branscherna var förändringen av antalet jobb bättre 2015–2025 än 2005–2015?', String(better.length), ['1', '2', '3', '4'],
      'Vård och IT ökade mer. Men också fabrik och skog hör dit: de minskade, fast mindre än förut, och −20 är större än −40. Handel och bygg gick sämre.', 'antal', () => better.length === 4));
  }

  // Laddplatserna
  {
    const id = 'dtk-laddning';
    const names = Object.keys(CHARGE_POP);
    const most = only(names, names.map((n) => chargers[n]), 'max');
    out.push(q(id, 3, 'I vilken kommun finns det flest laddplatser?', most, ['Sandö', 'Tuna', 'Vik', 'Åsen'],
      `Gångra antalet per 1 000 invånare med antalet tusen invånare. Tuna: ${chargeRate.Tuna} · ${CHARGE_POP.Tuna} = ${chargers.Tuna}. Vik: ${chargeRate.Vik} · ${CHARGE_POP.Vik} = ${chargers.Vik}. Åsen har flest per invånare men bara ${chargers.Åsen} platser.`, 'kombinera', () => most === 'Tuna'));
    out.push(q(id, 2, 'Hur många laddplatser finns det i Ekdal?', fmt(chargers.Ekdal), ['120', '150', '190', '240'],
      `Ekdal har ${chargeRate.Ekdal} laddplatser per 1 000 invånare och ${fmt(CHARGE_POP.Ekdal * 1000)} invånare. ${chargeRate.Ekdal} · ${CHARGE_POP.Ekdal} = ${chargers.Ekdal}.`, 'kombinera', () => chargers.Ekdal === 120));
    const regions = mapRegions(CHARGE_MAP);
    const vik = regions.find((r) => r.name === 'Vik')!;
    const near2 = vik.neighbors.map((k) => regions.find((r) => r.key === k)!.name);
    const fits = near2.filter((n) => CHARGE_POP[n] < 10 && chargeRate[n] > 12);
    out.push(q(id, 3, 'Vilken kommun gränsar till Vik och har färre än 10 000 invånare och fler än 12 laddplatser per 1 000 invånare?', 'Åsen', ['Ekdal', 'Sandö', 'Tuna', 'Åsen'],
      `Vik gränsar till ${near2.slice(0, -1).join(', ')} och ${near2[near2.length - 1]}. Sandö och Åsen har färre än 10 000 invånare, men Sandö har precis 12 laddplatser per 1 000 invånare, inte fler.`, 'villkor', () => fits.join() === 'Åsen'));
    const all = sum(Object.values(chargers)), people = sum(Object.values(CHARGE_POP));
    const mean = all / people;
    const naive = sum(Object.values(chargeRate)) / 6;
    out.push(q(id, 5, 'Ungefär hur många laddplatser per 1 000 invånare finns det i de sex kommunerna tillsammans?', '7,5', ['7,5', '9,0', '10,5', '12,0'],
      `Räkna först ut antalet platser i varje kommun: ${names.map((n) => chargers[n]).join(' + ')} = ${all}. Dela med ${people} tusen invånare: ${fmt(mean, 1)}. Medelvärdet av kartans sex tal är ${fmt(naive)}, men då får lilla Åsen väga lika tungt som Vik.`, 'kombinera', () => near(mean, 7.5, 0.1) && naive === 9));
  }

  // Biografen
  {
    const id = 'dtk-bio';
    out.push(q(id, 3, 'Hur stora var biljettintäkterna 2024?', `${fmt(cinemaIncome[5])} miljoner kronor`, ['2,8 miljoner kronor', '14 miljoner kronor', '20 miljoner kronor', '28 miljoner kronor'],
      `${CINEMA.visits[5]} 000 besök gånger ${CINEMA.price[5]} kronor är ${fmt(cinemaIncome[5])} miljoner kronor. Kontrollera nollorna: 200 000 gånger 100 är 20 miljoner, så svaret måste ligga strax över det.`, 'kombinera', () => cinemaIncome[5] === 28));
    const best = only(CINEMA.years, cinemaIncome, 'max');
    out.push(q(id, 3, 'Vilket år var biljettintäkterna störst?', best, ['2014', '2016', '2018', '2024'],
      `Besök gånger pris ger i miljoner kronor: ${[0, 1, 2, 5].map((i) => `${fmt(cinemaIncome[i], 1)} (${CINEMA.years[i]})`).join(', ')}. Priset var högst 2024, men de färre besöken vägde tyngre.`, 'kombinera', () => best === '2018'));
    const fall = -pct(CINEMA.visits[3] - CINEMA.visits[2], CINEMA.visits[2]);
    out.push(q(id, 3, 'Ungefär hur många procent färre besök hade biografen 2020 än 2018?', '62 procent', ['38 procent', '62 procent', '74 procent', '86 procent'],
      `Minskningen var ${CINEMA.visits[2] - CINEMA.visits[3]} av ${CINEMA.visits[2]} tusen, alltså ${fmt(fall, 0)} procent. 38 procent är det som fanns kvar, inte det som försvann.`, 'förändring', () => near(fall, 62, 0.6)));
    const need = (cinemaIncome[2] * 1000) / CINEMA.price[5];
    out.push(q(id, 5, 'Ungefär hur många besök hade biografen behövt 2024 för att få lika stora biljettintäkter som 2018?', '214 000', ['214 000', '238 000', '260 000', '299 000'],
      `Intäkterna 2018 var ${CINEMA.visits[2]} 000 · ${CINEMA.price[2]} = ${fmt(cinemaIncome[2], 1)} miljoner kronor. Med priset ${CINEMA.price[5]} kronor krävs ${fmt(cinemaIncome[2], 1)} miljoner / ${CINEMA.price[5]}, alltså ungefär ${fmt(need, 0)} 000 besök. Det är fler än de 200 000 man hade men färre än 260 000, eftersom biljetterna är dyrare.`, 'kombinera', () => near(need, 214, 1)));
  }

  // Motionsloppet
  {
    const id = 'dtk-lopp';
    const quit = RACE.women[1] * (1 - RACE.womenDone[1] / 100);
    out.push(q(id, 3, 'Hur många kvinnor i åldern 30–44 år startade men gick inte i mål?', fmt(quit), ['5', '15', '30', '95'],
      `${RACE.womenDone[1]} procent gick i mål, så ${100 - RACE.womenDone[1]} procent gjorde det inte. 5 procent av ${RACE.women[1]} är ${fmt(quit)}. Tabellen ger procent, inte antal.`, 'kombinera', () => fmt(quit) === '15'));
    const w = sum(RACE.women), m = sum(RACE.men);
    const ws = pct(w, w + m);
    out.push(q(id, 3, 'Ungefär hur stor andel av dem som startade var kvinnor?', '42 procent', ['42 procent', '49 procent', '58 procent', '73 procent'],
      `${RACE.women.join(' + ')} = ${w} kvinnor och ${RACE.men.join(' + ')} = ${fmt(m)} män. ${w} av ${fmt(w + m)} är ${fmt(ws, 0)} procent. 73 procent får den som delar med antalet män.`, 'andel', () => near(ws, 42, 0.6)));
    const worst = only(RACE.ages, raceOut.map((v) => Math.round(v)), 'max');
    out.push(q(id, 4, 'I vilken åldersgrupp var det flest löpare som inte gick i mål?', worst, RACE.ages as [string, string, string, string],
      `Räkna ut antalet för kvinnor och män och lägg ihop: ${RACE.ages.map((a, i) => `${Math.round(raceOut[i])} i gruppen ${a}`).join(', ')}. Flest startade i gruppen 30–44 och störst andel bröt i gruppen 60+, men flest till antalet var de yngsta.`, 'kombinera', () => worst === '16–29' && raceOut.slice().sort((a, b) => b - a)[0] - raceOut.slice().sort((a, b) => b - a)[1] > 8));
    const dw = done(RACE.women, RACE.womenDone), dm = done(RACE.men, RACE.menDone);
    out.push(q(id, 4, 'Hur många fler män än kvinnor gick i mål?', fmt(dm - dw), ['121', '171', '221', '300'],
      `Kvinnor i mål: ${RACE.women.map((v, i) => fmt((v * RACE.womenDone[i]) / 100)).join(' + ')} = ${fmt(dw)}. Män i mål: ${RACE.men.map((v, i) => fmt((v * RACE.menDone[i]) / 100)).join(' + ')} = ${fmt(dm)}. Skillnaden är ${fmt(dm - dw)}. 300 är skillnaden mellan dem som startade.`, 'kombinera', () => fmt(dm - dw) === '221'));
  }

  // Tidtabellen
  {
    const id = 'dtk-tidtabell';
    const t3 = min(TRAINS.Centrum[2]) - min(TRAINS.Alby[2]);
    out.push(q(id, 1, 'Hur lång tid tar resan från Alby till Centrum med tåg 3?', `${t3} minuter`, ['34 minuter', '39 minuter', '43 minuter', '79 minuter'],
      `Från ${TRAINS.Alby[2]} till 08.00 är det 18 minuter, och sedan 21 minuter till ${TRAINS.Centrum[2]}. De andra tågen tar 34 minuter. Räkna alltid via hel timme, för en timme har 60 minuter och inte 100.`, 'räkna', () => t3 === 39));
    const ok = TRAINS.Alby.map((_, n) => min(BUS.to[busAfter(n)] ?? '23.59') <= min('08.40'));
    const last = TRAINS.Alby[ok.lastIndexOf(true)];
    out.push(q(id, 3, 'Ragna ska vara på Sjukhuset senast klockan 08.40. När går det sista tåget hon kan ta från Alby?', last, ['06.42', '07.12', '07.42', '08.12'],
      `Bussen ska vara framme senast 08.40, alltså tur 4 som går 08.20. Tåg 3 är i Centrum 08.21 och kommer för sent. Hon måste ta tåg 2, som är framme 07.46, och hinner då med bussen 08.00.`, 'villkor', () => last === '07.12'));
    const b4 = busAfter(3);
    const whole = min(BUS.to[b4]) - min(TRAINS.Berga[3]);
    out.push(q(id, 4, 'Hur lång tid tar hela resan från Berga till Sjukhuset för den som åker med tåg 4?', `${whole} minuter`, ['28 minuter', '34 minuter', '48 minuter', '61 minuter'],
      `Tåg 4 går från Berga ${TRAINS.Berga[3]} och är i Centrum ${TRAINS.Centrum[3]}. Med fem minuters gång är man vid bussen 08.51 och får ta den som går ${BUS.from[b4]}. Den är framme ${BUS.to[b4]}, och från 08.25 till 09.13 är det ${whole} minuter.`, 'räkna', () => whole === 48));
    const b1 = busAfter(0);
    const trip = min(BUS.to[b1]) - min(TRAINS.Alby[0]);
    const wait = min(BUS.from[b1]) - min(TRAINS.Centrum[0]);
    const part = wait / trip;
    out.push(q(id, 5, 'Hur stor del av hela resan från Alby till Sjukhuset tillbringar den som tar tåg 1 i Centrum?', 'Ungefär en tredjedel', ['Ungefär en tiondel', 'Ungefär en femtedel', 'Ungefär en tredjedel', 'Ungefär hälften'],
      `Tåg 1 är framme ${TRAINS.Centrum[0]}. Efter fem minuters gång är klockan 07.21, och bussen 07.20 har just gått. Nästa går ${BUS.from[b1]}, så det blir ${wait} minuter i Centrum. Hela resan tar ${trip} minuter, från ${TRAINS.Alby[0]} till ${BUS.to[b1]}.`, 'kombinera', () => near(part, 1 / 3, 0.02)));
  }
  return out;
}
