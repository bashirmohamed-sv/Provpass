import type { Difficulty, KvaAnswer } from '../src/core/types';

// Mallar för KVA-uppgifter. Varje mall ger både texten och funktioner som räknar ut
// kvantiteterna. Facit räknas fram genom att utvärdera kvantiteterna för alla tillåtna
// värden (eller ett tätt urval). Där mallen dessutom anger ett förväntat svar
// kontrolleras att uträkningen ger samma svar, så att fel i mallen upptäcks.

export interface KvaDraft {
  premise: string;
  quantityI: string;
  quantityII: string;
  difficulty: Difficulty;
  explanation: string;
  tags: string[];
  /** Kvantiteternas värden för varje tillåten variabeltilldelning. */
  samples: Array<[number, number]>;
  /** Svar enligt mallens resonemang. Jämförs mot uträkningen. */
  expected?: KvaAnswer;
  /** Första pusseldag för nytt innehåll (se KVA_EXTRA_SINCE). */
  since?: string;
}

const EPS = 1e-9;

export function decide(samples: Array<[number, number]>): KvaAnswer {
  let greater = false;
  let less = false;
  let equal = false;
  for (const [a, b] of samples) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error('Icke-ändligt värde i KVA-urval');
    const tol = EPS * Math.max(1, Math.abs(a), Math.abs(b));
    if (Math.abs(a - b) <= tol) equal = true;
    else if (a > b) greater = true;
    else less = true;
  }
  const kinds = [greater, less, equal].filter(Boolean).length;
  if (kinds !== 1) return 'D';
  if (greater) return 'A';
  if (less) return 'B';
  return 'C';
}

/** Svensk talformatering: decimalkomma, mellanslag som tusentalsavgränsare. */
export function fmt(n: number): string {
  const rounded = Math.round(n * 1e6) / 1e6;
  const [int, dec] = Math.abs(rounded).toString().split('.');
  const intGrouped = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : int;
  return (rounded < 0 ? '−' : '') + intGrouped + (dec ? ',' + dec : '');
}

/** Täta urval för en reell variabel inom ett intervall, med kritiska punkter. */
function realSamples(lo: number, hi: number, extra: number[] = []): number[] {
  const out: number[] = [];
  const steps = 400;
  for (let i = 1; i < steps; i++) out.push(lo + ((hi - lo) * i) / steps);
  for (const e of extra) if (e > lo && e < hi) out.push(e);
  return out;
}

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const sup = (n: number) => String(n).split('').map((c) => SUP[c]).join('');

export function generateDrafts(): KvaDraft[] {
  const drafts: KvaDraft[] = [];

  // 1. Multiplikation mot tal (lätt). Kvantitet II ligger nära produkten.
  const mult: Array<[number, number, number]> = [
    [12, 15, 180], [13, 14, 183], [17, 6, 101], [25, 16, 400], [19, 21, 399], [24, 25, 599],
    [11, 18, 199], [16, 15, 250], [14, 14, 195], [23, 9, 207], [35, 12, 421], [45, 22, 990],
  ];
  for (const [a, b, c] of mult) {
    const p = a * b;
    drafts.push({
      premise: '', quantityI: `${a} · ${b}`, quantityII: fmt(c), difficulty: 1,
      explanation: `${a} · ${b} = ${fmt(p)}.`, tags: ['aritmetik', 'multiplikation'],
      samples: [[p, c]],
    });
  }

  // 2. Decimaltal (lätt–medel).
  const decs: Array<[number, number, number]> = [
    [0.2, 0.3, 0.05], [0.4, 0.5, 0.2], [0.3, 0.3, 0.1], [0.25, 0.4, 0.1], [0.6, 0.15, 0.1], [0.12, 0.5, 0.07],
    [1.5, 0.4, 0.6], [0.8, 0.8, 0.65], [2.5, 0.04, 0.1], [0.05, 0.6, 0.3],
  ];
  for (const [a, b, c] of decs) {
    const p = a * b;
    drafts.push({
      premise: '', quantityI: `${fmt(a)} · ${fmt(b)}`, quantityII: fmt(c), difficulty: 2,
      explanation: `${fmt(a)} · ${fmt(b)} = ${fmt(p)}. Räkna som heltal och flytta kommat: antalet decimaler i svaret är summan av decimalerna i faktorerna.`,
      tags: ['aritmetik', 'decimaltal'], samples: [[p, c]],
    });
  }

  // 3. Procent av – kommutativitet (en klassisk KVA-fälla) och vanliga jämförelser.
  const pcts: Array<[number, number, number, number]> = [
    [30, 80, 80, 30], [15, 60, 60, 15], [25, 48, 48, 25], [40, 35, 35, 40],
    [20, 90, 30, 60], [12, 50, 50, 11], [35, 20, 20, 36], [75, 40, 60, 50], [5, 300, 10, 140], [60, 25, 25, 55],
  ];
  for (const [p, n, q, m] of pcts) {
    const a = (p / 100) * n;
    const b = (q / 100) * m;
    const same = p === m && n === q;
    drafts.push({
      premise: '', quantityI: `${p} % av ${n}`, quantityII: `${q} % av ${m}`, difficulty: same ? 2 : 2,
      explanation: same
        ? `p % av q är alltid lika med q % av p, eftersom båda är p · q / 100. Här blir båda ${fmt(a)}.`
        : `${p} % av ${n} = ${fmt(a)} och ${q} % av ${m} = ${fmt(b)}.`,
      tags: ['procent'], samples: [[a, b]], expected: same ? 'C' : undefined,
    });
  }

  // 4. Bråk mot decimaltal.
  const fracs: Array<[number, number, number]> = [
    [3, 4, 0.7], [5, 8, 0.625], [2, 3, 0.67], [7, 9, 0.78], [4, 7, 0.57], [5, 6, 0.83],
    [3, 8, 0.375], [7, 12, 0.58], [9, 11, 0.82], [1, 6, 0.16],
  ];
  for (const [t, n, d] of fracs) {
    const v = t / n;
    drafts.push({
      premise: '', quantityI: `${t}/${n}`, quantityII: fmt(d), difficulty: t === 2 && n === 3 ? 3 : 2,
      explanation: `${t}/${n} ${Number.isInteger(v * 1000) ? '=' : '≈'} ${fmt(Math.round(v * 10000) / 10000)}${Number.isInteger(v * 1000) ? '' : ' (decimalerna fortsätter)'}.`,
      tags: ['bråk', 'decimaltal'], samples: [[v, d]],
    });
  }

  // 5. Potenser.
  const pows: Array<[number, number, number, number]> = [
    [2, 10, 10, 3], [3, 4, 4, 3], [2, 6, 6, 2], [5, 3, 3, 5], [2, 8, 4, 4], [2, 5, 5, 2],
    [3, 3, 2, 5], [10, 2, 2, 7], [4, 3, 8, 2], [9, 2, 3, 4],
  ];
  for (const [a, m, b, n] of pows) {
    const x = a ** m;
    const y = b ** n;
    drafts.push({
      premise: '', quantityI: `${a}${sup(m)}`, quantityII: `${b}${sup(n)}`, difficulty: 2,
      explanation: `${a}${sup(m)} = ${fmt(x)} och ${b}${sup(n)} = ${fmt(y)}.`,
      tags: ['potenser'], samples: [[x, y]],
    });
  }

  // 6. Negativa baser och negativa exponenter.
  const negs: Array<[string, number, string, number, string]> = [
    ['(−2)³', -8, '(−3)²', 9, 'Udda exponent ger negativt resultat, jämn exponent positivt.'],
    ['−2²', -4, '(−2)²', 4, 'Utan parentes gäller exponenten bara 2: −2² = −(2²) = −4.'],
    ['(1/2)⁻²', 4, '4', 4, 'En negativ exponent betyder inverterat bråk: (1/2)⁻² = 2² = 4.'],
    ['2⁻³', 0.125, '0,1', 0.1, '2⁻³ = 1/8 = 0,125.'],
    ['(−1)¹⁰¹', -1, '(−1)¹⁰⁰', 1, 'Udda exponent ger −1, jämn exponent ger 1.'],
    ['10⁻²', 0.01, '0,01', 0.01, '10⁻² = 1/100.'],
  ];
  for (const [i1, v1, i2, v2, ex] of negs) {
    drafts.push({ premise: '', quantityI: i1, quantityII: i2, difficulty: 3, explanation: ex, tags: ['potenser', 'negativa tal'], samples: [[v1, v2]] });
  }

  // 7. Kvadratrötter.
  const roots: Array<[number, number]> = [[50, 7], [80, 9], [120, 11], [24, 5], [63, 8], [144, 12], [200, 14], [10, 3]];
  for (const [n, k] of roots) {
    const v = Math.sqrt(n);
    drafts.push({
      premise: '', quantityI: `√${n}`, quantityII: String(k), difficulty: 2,
      explanation: `Jämför i stället kvadraterna: ${n} och ${k}² = ${k * k}.`,
      tags: ['rötter'], samples: [[v, k]],
    });
  }

  // 8. Medelvärde.
  const means: Array<[number[], number]> = [
    [[4, 8, 15], 9], [[3, 7, 11, 19], 10], [[12, 15, 21], 16], [[2, 2, 5, 11], 5], [[10, 20, 30, 41], 25], [[7, 9, 14], 10],
  ];
  for (const [xs, k] of means) {
    const m = xs.reduce((s, x) => s + x, 0) / xs.length;
    drafts.push({
      premise: '', quantityI: `Medelvärdet av ${xs.join(', ')}`, quantityII: fmt(k), difficulty: 1,
      explanation: `Summan är ${xs.reduce((s, x) => s + x, 0)} och det finns ${xs.length} tal, så medelvärdet är ${fmt(Math.round(m * 1000) / 1000)}.`,
      tags: ['medelvärde', 'statistik'], samples: [[m, k]],
    });
  }

  // 9. Tid, sträcka och hastighet.
  const trips: Array<[number, number, number]> = [[120, 80, 90], [150, 90, 100], [45, 60, 45], [200, 120, 105], [36, 24, 90], [70, 50, 80]];
  for (const [d, v, m] of trips) {
    const t = (d / v) * 60;
    drafts.push({
      premise: `En bil kör ${d} km med medelhastigheten ${v} km/h.`, quantityI: 'Restiden i minuter', quantityII: String(m), difficulty: 2,
      explanation: `Tid = sträcka / hastighet = ${d}/${v} h = ${fmt(Math.round(t * 100) / 100)} minuter.`,
      tags: ['hastighet', 'textuppgift'], samples: [[t, m]],
    });
  }

  // 10. Höjning följd av sänkning med samma procent.
  for (const p of [10, 20, 25, 50]) {
    const after = 100 * (1 + p / 100) * (1 - p / 100);
    drafts.push({
      premise: `Ett pris på 100 kr höjs med ${p} % och sänks sedan med ${p} %.`, quantityI: 'Det nya priset i kronor', quantityII: '100', difficulty: 3,
      explanation: `Sänkningen räknas på det högre priset: 100 · ${fmt(1 + p / 100)} · ${fmt(1 - p / 100)} = ${fmt(after)} kr.`,
      tags: ['procent', 'förändringsfaktor'], samples: [[after, 100]], expected: 'B',
    });
  }

  // 11. Variabeluttryck med villkor. Facit räknas fram genom täta urval.
  type VarT = { premise: string; i: string; ii: string; f: (x: number) => [number, number]; xs: number[]; exp: KvaAnswer; d: Difficulty; ex: string };
  const vars: VarT[] = [
    { premise: 'x > 0', i: 'x²', ii: 'x', f: (x) => [x * x, x], xs: realSamples(0, 5, [1]), exp: 'D', d: 3, ex: 'Testa x = 0,5 (då är x² mindre) och x = 2 (då är x² större). Svaret beror på x.' },
    { premise: 'x > 1', i: 'x²', ii: 'x', f: (x) => [x * x, x], xs: realSamples(1, 6), exp: 'A', d: 2, ex: 'För x > 1 gäller x² = x · x > x · 1 = x.' },
    { premise: '0 < x < 1', i: 'x²', ii: 'x', f: (x) => [x * x, x], xs: realSamples(0, 1), exp: 'B', d: 3, ex: 'Ett tal mellan 0 och 1 blir mindre när det multipliceras med sig självt.' },
    { premise: '0 < x < 1', i: 'x', ii: '√x', f: (x) => [x, Math.sqrt(x)], xs: realSamples(0, 1), exp: 'B', d: 3, ex: 'För tal mellan 0 och 1 är roten större än talet. Till exempel √0,25 = 0,5.' },
    { premise: 'x < 0', i: 'x³', ii: 'x²', f: (x) => [x ** 3, x * x], xs: realSamples(-5, 0), exp: 'B', d: 3, ex: 'För negativa x är x³ negativt och x² positivt.' },
    { premise: 'x < 0', i: 'x²', ii: '−x', f: (x) => [x * x, -x], xs: realSamples(-5, 0, [-1]), exp: 'D', d: 4, ex: 'Testa x = −0,5 (0,25 mot 0,5) och x = −2 (4 mot 2). Svaret beror på x.' },
    { premise: 'x > 0', i: 'x + 1/x', ii: '2', f: (x) => [x + 1 / x, 2], xs: realSamples(0, 6, [1]), exp: 'D', d: 4, ex: 'x + 1/x ≥ 2 med likhet när x = 1. Eftersom både "större" och "lika" är möjligt är informationen otillräcklig.' },
    { premise: 'x > 0', i: '(x + 1)²', ii: 'x² + 1', f: (x) => [(x + 1) ** 2, x * x + 1], xs: realSamples(0, 6), exp: 'A', d: 3, ex: '(x + 1)² = x² + 2x + 1. Eftersom 2x > 0 är I större.' },
    { premise: '', i: '(x − 1)²', ii: 'x² − 2x + 1', f: (x) => [(x - 1) ** 2, x * x - 2 * x + 1], xs: realSamples(-6, 6, [0, 1]), exp: 'C', d: 3, ex: 'Kvadreringsregeln: (x − 1)² = x² − 2x + 1 för alla x.' },
    { premise: '', i: 'x²', ii: '2x − 1', f: (x) => [x * x, 2 * x - 1], xs: realSamples(-6, 6, [1]), exp: 'D', d: 4, ex: 'Skillnaden är x² − 2x + 1 = (x − 1)² ≥ 0, med likhet när x = 1. Både "större" och "lika" är möjligt.' },
    { premise: 'x ≠ 0', i: 'x²', ii: '0', f: (x) => [x * x, 0], xs: realSamples(-6, 6).filter((x) => Math.abs(x) > 1e-12), exp: 'A', d: 2, ex: 'Kvadraten av ett tal skilt från noll är alltid positiv.' },
    { premise: 'x > 3', i: '3x', ii: 'x + 6', f: (x) => [3 * x, x + 6], xs: realSamples(3, 20), exp: 'A', d: 3, ex: '3x − (x + 6) = 2x − 6, som är positivt när x > 3.' },
    { premise: 'x > 0', i: 'x/2', ii: 'x/3', f: (x) => [x / 2, x / 3], xs: realSamples(0, 10), exp: 'A', d: 2, ex: 'En halv av ett positivt tal är mer än en tredjedel.' },
    { premise: '', i: 'x/2', ii: 'x/3', f: (x) => [x / 2, x / 3], xs: realSamples(-10, 10, [0]), exp: 'D', d: 3, ex: 'För positiva x är I störst, för negativa x är II störst. Inget villkor är givet.' },
    { premise: 'x > 0', i: '1/x', ii: 'x', f: (x) => [1 / x, x], xs: realSamples(0, 5, [1]), exp: 'D', d: 3, ex: 'Testa x = 0,5 (2 mot 0,5) och x = 2 (0,5 mot 2).' },
    { premise: '−1 < x < 0', i: 'x', ii: 'x³', f: (x) => [x, x ** 3], xs: realSamples(-1, 0), exp: 'B', d: 4, ex: 'För x = −0,5 är x³ = −0,125, som ligger närmare noll och därför är större än −0,5.' },
  ];
  for (const v of vars) {
    drafts.push({
      premise: v.premise, quantityI: v.i, quantityII: v.ii, difficulty: v.d, explanation: v.ex,
      tags: ['algebra', 'villkor'], samples: v.xs.map(v.f), expected: v.exp,
    });
  }

  // 12. Två variabler.
  type Var2 = { premise: string; i: string; ii: string; f: (x: number, y: number) => [number, number]; ok: (x: number, y: number) => boolean; exp: KvaAnswer; d: Difficulty; ex: string };
  const grid: number[] = [];
  for (let v = -5; v <= 5; v += 0.25) grid.push(v);
  const vars2: Var2[] = [
    { premise: 'x > y > 0', i: 'x/y', ii: 'y/x', f: (x, y) => [x / y, y / x], ok: (x, y) => x > y && y > 0, exp: 'A', d: 3, ex: 'x/y > 1 och y/x < 1 när x > y > 0.' },
    { premise: 'x > y', i: 'x − y', ii: 'y − x', f: (x, y) => [x - y, y - x], ok: (x, y) => x > y, exp: 'A', d: 2, ex: 'x − y är positivt, och y − x är samma tal med motsatt tecken.' },
    { premise: 'x > y', i: 'x²', ii: 'y²', f: (x, y) => [x * x, y * y], ok: (x, y) => x > y, exp: 'D', d: 4, ex: 'Testa x = 2, y = 1 (4 mot 1) och x = 1, y = −3 (1 mot 9).' },
    { premise: 'x > 0 och y > 0', i: '(x + y)²', ii: 'x² + y²', f: (x, y) => [(x + y) ** 2, x * x + y * y], ok: (x, y) => x > 0 && y > 0, exp: 'A', d: 3, ex: '(x + y)² = x² + 2xy + y², och 2xy > 0.' },
    { premise: 'xy = 12 och x, y > 0', i: 'x + y', ii: '7', f: (x, y) => [x + y, 7], ok: (x, y) => x > 0 && y > 0 && Math.abs(x * y - 12) < 1e-9, exp: 'D', d: 4, ex: 'x = 3, y = 4 ger 7, men x = 2, y = 6 ger 8.' },
  ];
  for (const v of vars2) {
    const samples: Array<[number, number]> = [];
    for (const x of grid) for (const y of grid) if (v.ok(x, y)) samples.push(v.f(x, y));
    // Särskilda tilldelningar för likhetsvillkor.
    if (v.premise.startsWith('xy = 12')) {
      for (const x of [0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 24]) samples.push(v.f(x, 12 / x));
    }
    drafts.push({ premise: v.premise, quantityI: v.i, quantityII: v.ii, difficulty: v.d, explanation: v.ex, tags: ['algebra', 'två variabler'], samples, expected: v.exp });
  }

  // 13. Positiva heltal med given summa. Facit räknas fram genom uppräkning.
  const sums: Array<[number, number]> = [[10, 24], [10, 8], [9, 21], [12, 36], [8, 16], [11, 31], [10, 26], [7, 12]];
  for (const [n, k] of sums) {
    const samples: Array<[number, number]> = [];
    for (let a = 1; a < n; a++) samples.push([a * (n - a), k]);
    const max = Math.floor(n / 2) * Math.ceil(n / 2);
    drafts.push({
      premise: `a och b är positiva heltal och a + b = ${n}.`, quantityI: 'a · b', quantityII: String(k), difficulty: 4,
      explanation: `a · b kan vara allt från ${n - 1} (1 · ${n - 1}) upp till ${max} (${Math.floor(n / 2)} · ${Math.ceil(n / 2)}). Jämför ${k} med det intervallet och med vilka produkter som faktiskt går att få.`,
      tags: ['heltal', 'uppräkning'], samples,
    });
  }

  // 14. Geometri: cirkel mot kvadrat.
  const geo: Array<[number, number]> = [[1, 2], [2, 3], [3, 5], [1, 1.5], [5, 9], [4, 7]];
  for (const [r, s] of geo) {
    const a = Math.PI * r * r;
    const b = s * s;
    drafts.push({
      premise: '', quantityI: `Arean av en cirkel med radien ${fmt(r)}`, quantityII: `Arean av en kvadrat med sidan ${fmt(s)}`, difficulty: 3,
      explanation: `Cirkeln: π · ${fmt(r)}² ≈ ${fmt(Math.round(a * 100) / 100)}. Kvadraten: ${fmt(s)}² = ${fmt(b)}.`,
      tags: ['geometri', 'area'], samples: [[a, b]],
    });
  }

  // 15. Triangelns vinklar.
  const tri: Array<[number, number, number]> = [[50, 60, 70], [35, 85, 60], [90, 45, 45], [100, 30, 55], [72, 54, 50], [40, 40, 100]];
  for (const [a, b, k] of tri) {
    const c = 180 - a - b;
    drafts.push({
      premise: `Två av vinklarna i en triangel är ${a}° och ${b}°.`, quantityI: 'Den tredje vinkeln i grader', quantityII: String(k), difficulty: 1,
      explanation: `Vinkelsumman i en triangel är 180°, så den tredje vinkeln är 180 − ${a} − ${b} = ${c}°.`,
      tags: ['geometri', 'vinklar'], samples: [[c, k]],
    });
  }

  // 16. Talteori: antal primtal och delare.
  const isPrime = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const divisors = (n: number) => { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return c; };
  const primeCases: Array<[number, number]> = [[20, 8], [30, 9], [50, 16], [40, 12]];
  for (const [n, k] of primeCases) {
    let c = 0;
    for (let i = 1; i <= n; i++) if (isPrime(i)) c++;
    drafts.push({
      premise: '', quantityI: `Antalet primtal mellan 1 och ${n}`, quantityII: String(k), difficulty: 3,
      explanation: `Primtalen mellan 1 och ${n} är ${Array.from({ length: n }, (_, i) => i + 1).filter(isPrime).join(', ')}, alltså ${c} st. Kom ihåg att 1 inte är ett primtal.`,
      tags: ['talteori', 'primtal'], samples: [[c, k]],
    });
  }
  const divCases: Array<[number, number]> = [[36, 9], [24, 7], [100, 8], [48, 11], [60, 12], [30, 9]];
  for (const [n, k] of divCases) {
    const c = divisors(n);
    drafts.push({
      premise: '', quantityI: `Antalet positiva delare till ${n}`, quantityII: String(k), difficulty: 3,
      explanation: `Delarna till ${n} är ${Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0).join(', ')}, alltså ${c} st.`,
      tags: ['talteori', 'delare'], samples: [[c, k]],
    });
  }

  // 17. Sannolikhet.
  const prob: Array<[string, number, string, number, string, Difficulty]> = [
    ['Sannolikheten att få två sexor med två tärningar', 1 / 36, '1/30', 1 / 30, '1/6 · 1/6 = 1/36, och 1/36 < 1/30.', 3],
    ['Sannolikheten att få minst en krona på två slantsingringar', 3 / 4, '0,7', 0.7, 'Ingen krona alls har sannolikheten 1/4, så minst en krona har 3/4 = 0,75.', 3],
    ['Sannolikheten att dra ett ess ur en vanlig kortlek med 52 kort', 4 / 52, '1/13', 1 / 13, 'Det finns 4 ess bland 52 kort: 4/52 = 1/13.', 2],
    ['Sannolikheten att summan av två tärningar blir 7', 6 / 36, 'Sannolikheten att summan blir 8', 5 / 36, 'Summan 7 kan fås på 6 sätt, summan 8 på 5 sätt.', 4],
    ['Sannolikheten att få samma sida tre gånger i rad vid tre slantsingringar', 2 / 8, '1/4', 1 / 4, 'Tre krona eller tre klave: 2 av 8 lika sannolika utfall = 1/4.', 4],
  ];
  for (const [i1, v1, i2, v2, ex, d] of prob) {
    drafts.push({ premise: '', quantityI: i1, quantityII: i2, difficulty: d, explanation: ex, tags: ['sannolikhet'], samples: [[v1, v2]] });
  }

  // 18. Otillräcklig information i textuppgifter och heltalsvillkor (svar D är vanligt på provet).
  type Word = { premise: string; i: string; ii: string; samples: Array<[number, number]>; exp: KvaAnswer; d: Difficulty; ex: string; tags: string[] };
  const rect = (perimeter: number) => realSamples(0, perimeter / 2, [perimeter / 4, 4, 6]).map((w) => w * (perimeter / 2 - w));
  const words: Word[] = [
    { premise: 'En rektangel har omkretsen 20 cm.', i: 'Rektangelns area i cm²', ii: '24', samples: rect(20).map((a) => [a, 24]), exp: 'D', d: 4, ex: 'Sidorna 4 och 6 ger arean 24, men sidorna 3 och 7 ger 21 och sidorna 5 och 5 ger 25.', tags: ['geometri', 'area'] },
    { premise: 'En rektangel har omkretsen 20 cm.', i: 'Rektangelns area i cm²', ii: '30', samples: rect(20).map((a) => [a, 30]), exp: 'B', d: 4, ex: 'Störst area får man med en kvadrat: 5 · 5 = 25, vilket är mindre än 30.', tags: ['geometri', 'area'] },
    { premise: 'Medelvärdet av x och y är 8.', i: 'x', ii: '8', samples: realSamples(-10, 26, [8]).map((x) => [x, 8]), exp: 'D', d: 2, ex: 'x + y = 16. x kan vara större, mindre eller lika med 8.', tags: ['medelvärde', 'algebra'] },
    { premise: 'Tre positiva tal har medelvärdet 10.', i: 'Det största av talen', ii: '10', samples: [[10, 10], [12, 10], [20, 10], [29, 10]], exp: 'D', d: 4, ex: 'Det största talet är minst 10. Om alla tre är 10 blir det lika, annars blir det större.', tags: ['medelvärde', 'resonemang'] },
    { premise: 'n är ett heltal.', i: 'n²', ii: 'n', samples: [-3, -2, -1, 0, 1, 2, 3, 4].map((n) => [n * n, n]), exp: 'D', d: 3, ex: 'För n = 0 och n = 1 är de lika, för alla andra heltal är n² större.', tags: ['heltal'] },
    { premise: 'n är ett positivt heltal.', i: '2ⁿ', ii: 'n²', samples: [1, 2, 3, 4, 5, 6].map((n) => [2 ** n, n * n]), exp: 'D', d: 4, ex: 'n = 1 ger 2 mot 1, n = 2 ger 4 mot 4 och n = 3 ger 8 mot 9.', tags: ['heltal', 'potenser'] },
    { premise: 'p är ett primtal.', i: 'p', ii: '2', samples: [2, 3, 5, 7, 11].map((p) => [p, 2]), exp: 'D', d: 3, ex: 'Det minsta primtalet är 2, så p kan vara lika med eller större än 2.', tags: ['talteori', 'primtal'] },
    { premise: 'x + y = 10', i: 'xy', ii: '25', samples: realSamples(-10, 20, [5]).map((x) => [x * (10 - x), 25]), exp: 'D', d: 4, ex: 'xy = x(10 − x) har största värdet 25 när x = 5. Annars är xy mindre.', tags: ['algebra', 'två variabler'] },
    { premise: 'x² = 9', i: 'x', ii: '3', samples: [[3, 3], [-3, 3]], exp: 'D', d: 3, ex: 'x kan vara 3 eller −3.', tags: ['algebra', 'ekvationer'] },
    { premise: '|x| = 4', i: 'x', ii: '0', samples: [[4, 0], [-4, 0]], exp: 'D', d: 3, ex: 'x kan vara 4 eller −4.', tags: ['algebra', 'absolutbelopp'] },
    { premise: 'x > 0 och y < 0', i: 'xy', ii: 'x + y', samples: [[-1, 0], [-1, -9.9], [-2, -1], [-0.5, 0.5]], exp: 'D', d: 4, ex: 'x = 1, y = −1 ger −1 mot 0. x = 0,1, y = −10 ger −1 mot −9,9.', tags: ['algebra', 'två variabler'] },
    { premise: 'Anna är äldre än Bo. Bo är äldre än Cia.', i: 'Annas ålder', ii: 'Cias ålder', samples: [[30, 20], [12, 5]], exp: 'A', d: 1, ex: 'Om Anna är äldre än Bo och Bo äldre än Cia är Anna äldre än Cia.', tags: ['logik', 'ordning'] },
    { premise: 'Anna är äldre än Bo. Cia är yngre än Anna.', i: 'Bos ålder', ii: 'Cias ålder', samples: [[20, 10], [10, 20], [15, 15]], exp: 'D', d: 3, ex: 'Både Bo och Cia är yngre än Anna, men vi vet inget om hur de förhåller sig till varandra.', tags: ['logik', 'ordning'] },
    { premise: 'a är ett jämnt heltal och b är ett udda heltal.', i: 'a + b', ii: 'ab', samples: [[3, 2], [5, 6], [1, 0], [-1, -2], [7, 10]], exp: 'D', d: 4, ex: 'a = 2, b = 1 ger 3 mot 2. a = 2, b = 3 ger 5 mot 6.', tags: ['heltal', 'paritet'] },
  ];
  for (const w of words) {
    drafts.push({ premise: w.premise, quantityI: w.i, quantityII: w.ii, difficulty: w.d, explanation: w.ex, tags: w.tags, samples: w.samples, expected: w.exp });
  }

  return drafts;
}

/**
 * Uppgifter som lades till 2026-12-03: bråk mot bråk, upprepade procentförändringar,
 * olikheter med två variabler, geometri (Pythagoras, triangelns sidor, omkrets),
 * median och medelvärde, rester vid division, enheter och kombinatorik.
 * De läggs sist (efter generateDrafts) så att äldre id:n inte ändras, och kommer med
 * i dagens pussel från KVA_EXTRA_SINCE. Alla svar räknas fram av koden.
 */
export const KVA_EXTRA_SINCE = '2026-12-04';
export function generateDraftsExtra(): KvaDraft[] {
  const out: KvaDraft[] = [];
  const add = (d: Omit<KvaDraft, 'since'>) => out.push({ ...d, since: KVA_EXTRA_SINCE });
  const mod = (a: number, m: number) => ((a % m) + m) % m;
  const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

  // 19. Bråk mot bråk. Korsmultiplikation avgör.
  const fracPairs: Array<[number, number, number, number]> = [
    [3, 7, 4, 9], [5, 8, 7, 11], [6, 9, 8, 12], [11, 13, 12, 14], [7, 10, 9, 13], [15, 24, 5, 8], [9, 5, 11, 6], [5, 6, 9, 11],
  ];
  for (const [a, b, c, d] of fracPairs) {
    const l = a * d;
    const r = c * b;
    add({
      premise: '', quantityI: `${a}/${b}`, quantityII: `${c}/${d}`, difficulty: 3,
      explanation: `Korsmultiplicera: jämför ${a} · ${d} = ${l} med ${c} · ${b} = ${r}. ${l === r ? 'De är lika, så bråken är lika stora.' : `${l > r ? 'Det första' : 'Det andra'} är större, så ${l > r ? `${a}/${b}` : `${c}/${d}`} är det större bråket.`}`,
      tags: ['bråk', 'jämförelse'], samples: [[a / b, c / d]],
    });
  }

  // 20. Upprepade procentförändringar.
  add({
    premise: 'En vara kostar 200 kr.', quantityI: 'Priset om det höjs med 10 % två gånger', quantityII: 'Priset om det höjs med 20 % en gång', difficulty: 3,
    explanation: `Två höjningar: 200 · 1,1 · 1,1 = ${fmt(200 * 1.1 * 1.1)} kr. En höjning: 200 · 1,2 = ${fmt(200 * 1.2)} kr. Den andra höjningen räknas på det högre priset.`,
    tags: ['procent', 'förändringsfaktor'], samples: [[200 * 1.1 * 1.1, 200 * 1.2]], expected: 'A',
  });
  add({
    premise: 'En vara kostar 1 000 kr.', quantityI: 'Priset om det sänks med 10 % två gånger', quantityII: 'Priset om det sänks med 20 % en gång', difficulty: 3,
    explanation: `Två sänkningar: 1 000 · 0,9 · 0,9 = ${fmt(1000 * 0.9 * 0.9)} kr. En sänkning: 1 000 · 0,8 = ${fmt(1000 * 0.8)} kr. Den andra sänkningen räknas på det lägre priset.`,
    tags: ['procent', 'förändringsfaktor'], samples: [[1000 * 0.9 * 0.9, 1000 * 0.8]], expected: 'A',
  });
  add({
    premise: 'En vara kostar 500 kr.', quantityI: 'Priset om det först höjs med 20 % och sedan sänks med 10 %', quantityII: 'Priset om det först sänks med 10 % och sedan höjs med 20 %', difficulty: 3,
    explanation: `Ordningen spelar ingen roll: båda blir 500 · 1,2 · 0,9 = ${fmt(500 * 1.2 * 0.9)} kr.`,
    tags: ['procent', 'förändringsfaktor'], samples: [[500 * 1.2 * 0.9, 500 * 0.9 * 1.2]], expected: 'C',
  });
  add({
    premise: 'En vara kostar 400 kr. Priset höjs med 25 %.', quantityI: 'Antal procent som priset sedan måste sänkas för att bli 400 kr igen', quantityII: '25', difficulty: 4,
    explanation: `Det nya priset är 500 kr. För att komma tillbaka till 400 kr ska det sänkas med 100 kr, vilket är 100/500 = ${fmt((100 / 500) * 100)} %.`,
    tags: ['procent', 'förändringsfaktor'], samples: [[((500 - 400) / 500) * 100, 25]], expected: 'B',
  });
  add({
    premise: 'Ett pris sänks med 50 %.', quantityI: 'Antal procent som priset sedan måste höjas för att bli som förut', quantityII: '50', difficulty: 3,
    explanation: 'Priset har halverats. För att bli som förut måste det fördubblas, alltså höjas med 100 %.',
    tags: ['procent', 'förändringsfaktor'], samples: [50, 80, 300].map((p) => [((p - p / 2) / (p / 2)) * 100, 50] as [number, number]), expected: 'A',
  });
  {
    const samples: Array<[number, number]> = [];
    for (const a of range(1, 40).map((v) => v * 10)) for (const b of range(1, 40).map((v) => v * 10)) if (a > b) samples.push([0.8 * a, 1.2 * b]);
    add({
      premise: 'Vara A kostar mer än vara B. A sänks med 20 % och B höjs med 20 %.', quantityI: 'A:s nya pris', quantityII: 'B:s nya pris', difficulty: 4,
      explanation: 'Det beror på hur stor skillnaden var. A = 200 kr och B = 100 kr ger 160 mot 120 kr, men A = 110 kr och B = 100 kr ger 88 mot 120 kr.',
      tags: ['procent', 'förändringsfaktor'], samples, expected: 'D',
    });
  }

  // 21. Olikheter med två variabler. Facit räknas fram på ett rutnät.
  type V2 = { premise: string; i: string; ii: string; f: (x: number, y: number) => [number, number]; ok: (x: number, y: number) => boolean; exp: KvaAnswer; d: Difficulty; ex: string; extra?: Array<[number, number]> };
  const g: number[] = [];
  for (let v = -6; v <= 6; v += 0.25) g.push(v);
  const v2: V2[] = [
    { premise: '0 < x < y', i: 'x/y', ii: '(x + 1)/(y + 1)', f: (x, y) => [x / y, (x + 1) / (y + 1)], ok: (x, y) => 0 < x && x < y, exp: 'B', d: 4, ex: 'x/y är mindre än 1. Lägger man till 1 i både täljare och nämnare kommer bråket närmare 1. Till exempel 1/2 mot 2/3.' },
    { premise: 'x < y < 0', i: 'x²', ii: 'y²', f: (x, y) => [x * x, y * y], ok: (x, y) => x < y && y < 0, exp: 'A', d: 3, ex: 'x ligger längre från noll än y, så x² är större. Till exempel x = −3 och y = −2 ger 9 mot 4.' },
    { premise: 'x > y', i: '−2x', ii: '−2y', f: (x, y) => [-2 * x, -2 * y], ok: (x, y) => x > y, exp: 'B', d: 3, ex: 'När båda sidor multipliceras med ett negativt tal vänds olikheten: x > y ger −2x < −2y.' },
    { premise: 'x > y', i: 'x³', ii: 'y³', f: (x, y) => [x ** 3, y ** 3], ok: (x, y) => x > y, exp: 'A', d: 4, ex: 'x³ blir alltid större när x blir större, även för negativa tal. Till exempel är (−1)³ = −1 större än (−2)³ = −8.' },
    { premise: 'x > 0 och y > 0', i: '(x + y)/2', ii: '√(xy)', f: (x, y) => [(x + y) / 2, Math.sqrt(x * y)], ok: (x, y) => x > 0 && y > 0, exp: 'D', d: 5, ex: 'x = y = 4 ger 4 mot 4, men x = 1 och y = 9 ger 5 mot 3. I kan aldrig vara mindre, men både "större" och "lika" är möjligt.' },
    { premise: 'xy > 0', i: 'x/y', ii: '0', f: (x, y) => [x / y, 0], ok: (x, y) => x * y > 0, exp: 'A', d: 2, ex: 'xy > 0 betyder att x och y har samma tecken. Då är också kvoten x/y positiv.' },
    { premise: 'x < 0 < y', i: 'x²y', ii: 'xy²', f: (x, y) => [x * x * y, x * y * y], ok: (x, y) => x < 0 && y > 0, exp: 'A', d: 4, ex: 'x² och y är positiva, så x²y är positivt. xy² är negativt eftersom x är negativt.' },
    { premise: 'x > y > 0', i: 'x − y', ii: 'x² − y²', f: (x, y) => [x - y, x * x - y * y], ok: (x, y) => x > y && y > 0, exp: 'D', d: 5, ex: 'x² − y² = (x − y)(x + y). Om x + y > 1 är II större, om x + y < 1 är I större. Till exempel x = 2, y = 1 ger 1 mot 3, men x = 0,5, y = 0,25 ger 0,25 mot 0,1875.' },
    { premise: 'x > 0, y > 0 och x + y = 1', i: 'xy', ii: '1/4', f: (x, y) => [x * y, 0.25], ok: () => false, exp: 'D', d: 4, ex: 'xy = x(1 − x) är som störst när x = y = 1/2, och då är xy = 1/4. För alla andra x är xy mindre.', extra: range(1, 99).map((k) => [k / 100, 1 - k / 100] as [number, number]) },
  ];
  for (const v of v2) {
    const samples: Array<[number, number]> = [];
    for (const x of g) for (const y of g) if (v.ok(x, y)) samples.push(v.f(x, y));
    for (const [x, y] of v.extra ?? []) samples.push(v.f(x, y));
    add({ premise: v.premise, quantityI: v.i, quantityII: v.ii, difficulty: v.d, explanation: v.ex, tags: ['algebra', 'villkor'], samples, expected: v.exp });
  }

  // 22. Geometri.
  const legs: Array<[number, number, string, number]> = [[6, 8, '10', 10], [5, 12, '12,5', 12.5], [7, 7, '10', 10], [1, 2, '√5', Math.sqrt(5)]];
  for (const [a, b, label, val] of legs) {
    const h = Math.sqrt(a * a + b * b);
    add({
      premise: `En rätvinklig triangel har kateterna ${a} cm och ${b} cm.`, quantityI: 'Hypotenusans längd i cm', quantityII: label, difficulty: 3,
      explanation: `Pythagoras sats: hypotenusan är √(${a}² + ${b}²) = √${a * a + b * b}${Number.isInteger(h) ? ` = ${h}` : ''}.${label.startsWith('√') || val === h ? '' : ` Jämför med ${label} = √${fmt(val * val)}.`}`,
      tags: ['geometri', 'pythagoras'], samples: [[h, val]],
    });
  }
  add({
    premise: 'En triangel har två sidor som är 3 cm och 5 cm.', quantityI: 'Den tredje sidans längd i cm', quantityII: '8', difficulty: 4,
    explanation: 'Varje sida i en triangel är kortare än summan av de två andra. Den tredje sidan är alltså mellan 5 − 3 = 2 och 5 + 3 = 8 cm, men aldrig 8.',
    tags: ['geometri', 'triangel'], samples: realSamples(2, 8).map((s) => [s, 8]), expected: 'B',
  });
  add({
    premise: 'En triangel har två sidor som är 3 cm och 5 cm.', quantityI: 'Den tredje sidans längd i cm', quantityII: '4', difficulty: 4,
    explanation: 'Den tredje sidan kan vara allt mellan 2 och 8 cm. Den kan alltså vara både kortare än, lika med och längre än 4 cm.',
    tags: ['geometri', 'triangel'], samples: realSamples(2, 8, [4]).map((s) => [s, 4]), expected: 'D',
  });
  add({
    premise: 'En kvadrat och en liksidig triangel har samma omkrets.', quantityI: 'Kvadratens sida', quantityII: 'Triangelns sida', difficulty: 3,
    explanation: 'Kalla omkretsen P. Kvadratens sida är P/4 och triangelns sida är P/3, och P/4 är mindre.',
    tags: ['geometri', 'omkrets'], samples: realSamples(0, 100).map((p) => [p / 4, p / 3]), expected: 'B',
  });
  add({
    premise: 'En cirkel har diametern 10 cm.', quantityI: 'Cirkelns omkrets i cm', quantityII: '30', difficulty: 2,
    explanation: `Omkretsen är π · diametern = π · 10 ≈ ${fmt(Math.round(Math.PI * 1000) / 100)} cm.`,
    tags: ['geometri', 'omkrets'], samples: [[Math.PI * 10, 30]], expected: 'A',
  });
  add({
    premise: 'En kub har volymen 64 cm³.', quantityI: 'Den sammanlagda arean av kubens sex sidor i cm²', quantityII: '100', difficulty: 3,
    explanation: `Sidan är ∛64 = 4 cm. Varje sida har arean 4 · 4 = 16 cm², och sex sidor ger ${6 * 16} cm².`,
    tags: ['geometri', 'area'], samples: [[6 * Math.cbrt(64) ** 2, 100]], expected: 'B',
  });

  // 23. Median och medelvärde.
  const median = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const lists: number[][] = [[3, 8, 9, 14, 21], [1, 1, 2, 10, 11], [1, 9, 10, 11]];
  for (const xs of lists) {
    const md = median(xs);
    const mn = mean(xs);
    add({
      premise: '', quantityI: `Medianen av ${xs.join(', ')}`, quantityII: `Medelvärdet av ${xs.join(', ')}`, difficulty: 2,
      explanation: `${xs.length % 2 ? 'Medianen är det mittersta talet' : `Med ${xs.length} tal är medianen medelvärdet av de två mittersta`}: ${fmt(md)}. Medelvärdet är ${xs.reduce((a, b) => a + b, 0)}/${xs.length} = ${fmt(mn)}.`,
      tags: ['median', 'statistik'], samples: [[md, mn]],
    });
  }
  add({
    premise: '', quantityI: 'Medianen av 2, 4, 6, 8', quantityII: '5', difficulty: 2,
    explanation: 'Med ett jämnt antal tal är medianen medelvärdet av de två mittersta: (4 + 6)/2 = 5.',
    tags: ['median', 'statistik'], samples: [[median([2, 4, 6, 8]), 5]], expected: 'C',
  });
  add({
    premise: 'x är ett tal som är större än 7.', quantityI: 'Medianen av 2, 5, 7 och x', quantityII: '6', difficulty: 4,
    explanation: 'Oavsett hur stort x är blir ordningen 2, 5, 7, x. De två mittersta talen är 5 och 7, så medianen är 6.',
    tags: ['median', 'statistik'], samples: realSamples(7, 100).map((x) => [median([2, 5, 7, x]), 6]), expected: 'C',
  });
  add({
    premise: 'Fem tal har medelvärdet 10. Ett av talen är 30.', quantityI: 'Medelvärdet av de andra fyra talen', quantityII: '5', difficulty: 3,
    explanation: 'Summan av alla fem är 5 · 10 = 50. De andra fyra har summan 50 − 30 = 20 och medelvärdet 20/4 = 5.',
    tags: ['medelvärde', 'statistik'], samples: [[(5 * 10 - 30) / 4, 5]], expected: 'C',
  });
  {
    const sets = [[1, 2, 10, 11, 12], [8, 9, 10, 11, 12], [1, 2, 10, 30, 40], [6, 7, 10, 13, 14]];
    for (const s of sets) if (median(s) !== 10 || new Set(s).size !== 5) throw new Error('Fel i medianmallen');
    add({
      premise: 'Medianen av fem olika heltal är 10.', quantityI: 'Medelvärdet av de fem talen', quantityII: '10', difficulty: 4,
      explanation: 'Medianen säger bara vilket tal som står i mitten. 8, 9, 10, 11, 12 har medelvärdet 10, men 1, 2, 10, 11, 12 har medelvärdet 7,2.',
      tags: ['median', 'statistik'], samples: sets.map((s) => [mean(s), 10] as [number, number]), expected: 'D',
    });
  }

  // 24. Rester vid division. Facit räknas fram genom uppräkning.
  const ints = range(-60, 60);
  add({
    premise: 'n är ett udda heltal.', quantityI: 'Resten när n² delas med 4', quantityII: '1', difficulty: 4,
    explanation: 'Skriv n = 2k + 1. Då är n² = 4k² + 4k + 1, så resten är alltid 1. Prova: 3² = 9 = 2 · 4 + 1.',
    tags: ['heltal', 'delbarhet'], samples: ints.filter((n) => mod(n, 2) === 1).map((n) => [mod(n * n, 4), 1]), expected: 'C',
  });
  add({
    premise: 'n är ett heltal.', quantityI: 'Resten när n(n + 1) delas med 2', quantityII: '0', difficulty: 3,
    explanation: 'n och n + 1 är två heltal i följd, så ett av dem är jämnt. Produkten är därför alltid jämn.',
    tags: ['heltal', 'delbarhet'], samples: ints.map((n) => [mod(n * (n + 1), 2), 0]), expected: 'C',
  });
  add({
    premise: 'n är ett positivt heltal.', quantityI: 'Resten när n delas med 3', quantityII: '1', difficulty: 2,
    explanation: 'Resten kan vara 0, 1 eller 2 beroende på n. Till exempel ger n = 3 resten 0 och n = 5 resten 2.',
    tags: ['heltal', 'delbarhet'], samples: range(1, 60).map((n) => [n % 3, 1]), expected: 'D',
  });
  add({
    premise: 'n är ett positivt heltal som är delbart med 6.', quantityI: 'Resten när n delas med 4', quantityII: '0', difficulty: 3,
    explanation: 'n = 6 ger resten 2, men n = 12 ger resten 0. Att n är delbart med 6 räcker inte.',
    tags: ['heltal', 'delbarhet'], samples: range(1, 20).map((k) => [(6 * k) % 4, 0]), expected: 'D',
  });
  add({
    premise: 'n är ett heltal och n > 1.', quantityI: 'Resten när n³ − n delas med 6', quantityII: '0', difficulty: 5,
    explanation: 'n³ − n = (n − 1) · n · (n + 1), tre heltal i följd. Bland dem finns alltid ett jämnt tal och ett tal som är delbart med 3, så produkten är delbar med 6.',
    tags: ['heltal', 'delbarhet'], samples: range(2, 60).map((n) => [(n ** 3 - n) % 6, 0]), expected: 'C',
  });
  {
    const odd = ints.filter((n) => mod(n, 2) === 1);
    const samples: Array<[number, number]> = [];
    for (const a of odd) for (const b of odd) samples.push([mod(a + b, 2), mod(a * b, 2)]);
    add({
      premise: 'a och b är udda heltal.', quantityI: 'Resten när a + b delas med 2', quantityII: 'Resten när ab delas med 2', difficulty: 3,
      explanation: 'Udda + udda är jämnt (resten 0). Udda · udda är udda (resten 1).',
      tags: ['heltal', 'paritet'], samples, expected: 'B',
    });
  }

  // 25. Enheter. Båda storheterna räknas om till samma grundenhet.
  const units: Array<[string, number, string, number, string]> = [
    ['2,5 timmar', 2.5 * 60, '150 minuter', 150, '2,5 timmar = 2,5 · 60 = 150 minuter.'],
    ['0,3 m²', 0.3 * 100 * 100, '300 cm²', 300, '1 m² = 100 cm · 100 cm = 10 000 cm², så 0,3 m² = 3 000 cm².'],
    ['1,2 liter', 1.2 * 1000, '1 200 cm³', 1200, '1 liter = 1 dm³ = 1 000 cm³, så 1,2 liter = 1 200 cm³.'],
    ['72 km/h', (72 * 1000) / 3600, '18 m/s', 18, '72 km/h = 72 000 m på 3 600 sekunder = 20 m/s.'],
    ['45 000 cm', 45000 / 100, '0,5 km', 0.5 * 1000, '45 000 cm = 450 m och 0,5 km = 500 m.'],
    ['3 dygn', 3 * 24, '70 timmar', 70, '3 dygn = 3 · 24 = 72 timmar.'],
    ['250 ml', 250, '2,5 dl', 2.5 * 100, '1 dl = 100 ml, så 2,5 dl = 250 ml.'],
    ['0,08 m', 0.08 * 100, '8,5 cm', 8.5, '0,08 m = 8 cm.'],
  ];
  for (const [i1, v1, i2, v2b, ex] of units) {
    add({ premise: '', quantityI: i1, quantityII: i2, difficulty: 2, explanation: ex, tags: ['enheter'], samples: [[v1, v2b]] });
  }

  // 26. Kombinatorik. Antalen räknas fram genom uppräkning.
  const perms = (n: number): number => (n <= 1 ? 1 : n * perms(n - 1));
  const choose = (n: number, k: number) => {
    let c = 0;
    for (let m = 0; m < 1 << n; m++) if (m.toString(2).split('').filter((b) => b === '1').length === k) c++;
    return c;
  };
  const ordered = (n: number) => { let c = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) c++; return c; };
  const twoDigit = range(1, 1000).filter((n) => n >= 10 && n <= 99).length;
  let digits123 = 0;
  for (const a of [1, 2, 3]) for (const b of [1, 2, 3]) for (const c of [1, 2, 3]) if (a && b && c) digits123++;
  let diag6 = 0;
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (b - a !== 1 && b - a !== 5) diag6++;
  const comb: Array<[string, number, string, number, string, Difficulty]> = [
    ['Antalet sätt att ställa 4 olika böcker i en rad', perms(4), '20', 20, `Första platsen kan väljas på 4 sätt, nästa på 3 och så vidare: 4 · 3 · 2 · 1 = ${perms(4)}.`, 3],
    ['Antalet sätt att välja 2 av 6 personer', choose(6, 2), 'Antalet sätt att välja 4 av 6 personer', choose(6, 4), `Att välja 2 som ska med är samma sak som att välja 4 som inte ska med. Båda är ${choose(6, 2)}.`, 4],
    ['Antalet tvåsiffriga positiva heltal', twoDigit, '90', 90, `Talen 10 till 99: 99 − 10 + 1 = ${twoDigit}.`, 2],
    ['Antalet tresiffriga tal med bara siffrorna 1, 2 och 3 (samma siffra får upprepas)', digits123, '30', 30, `Varje siffra kan väljas på 3 sätt: 3 · 3 · 3 = ${digits123}.`, 3],
    ['Antalet diagonaler i en sexhörning', diag6, '6', 6, `Från varje hörn går 3 diagonaler (till alla hörn utom sig själv och sina två grannar). 6 · 3 = 18, men då räknas varje diagonal två gånger: ${diag6}.`, 4],
    ['Antalet handslag när 5 personer skakar hand med varandra, alla med alla', choose(5, 2), '10', 10, `Varje par skakar hand en gång. Antalet par är 5 · 4 / 2 = ${choose(5, 2)}.`, 3],
    ['Antalet sätt att välja en ordförande och en sekreterare bland 5 personer', ordered(5), 'Antalet sätt att välja två personer bland 5', choose(5, 2), `När rollerna är olika spelar ordningen roll: 5 · 4 = ${ordered(5)}. Utan roller blir det hälften: ${choose(5, 2)}.`, 4],
  ];
  for (const [i1, v1, i2, v2c, ex, d] of comb) {
    add({ premise: '', quantityI: i1, quantityII: i2, difficulty: d, explanation: ex, tags: ['kombinatorik'], samples: [[v1, v2c]] });
  }

  return out;
}

/**
 * Tredje omgången (tillagd 2026-12-20): kvadrerings- och konjugatregeln i huvudräkning,
 * absolutbelopp, medelhastighet, arbete och omvänd proportionalitet, ränta på ränta,
 * potens- och rotregler, vinklar i månghörningar och på klockan, skalning av area och
 * volym, andelar i grupper av okänd storlek, heltal i följd, sannolikhet, funktioner och
 * bråkräkning. Läggs sist så att äldre id:n inte flyttas. Alla svar räknas fram av koden,
 * och mallens förväntade svar kontrolleras där det finns.
 */
export const KVA_EXTRA2_SINCE = '2026-12-21';
export function generateDraftsExtra2(): KvaDraft[] {
  const out: KvaDraft[] = [];
  const add = (d: Omit<KvaDraft, 'since'>) => out.push({ ...d, since: KVA_EXTRA2_SINCE });
  const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const g: number[] = [];
  for (let v = -6; v <= 6; v += 0.25) g.push(v);
  const onGrid = (ok: (x: number, y: number) => boolean, f: (x: number, y: number) => [number, number]) => {
    const s: Array<[number, number]> = [];
    for (const x of g) for (const y of g) if (ok(x, y)) s.push(f(x, y));
    return s;
  };

  // 27. Konjugat- och kvadreringsregeln i huvudräkning.
  const sq: Array<[string, number, string, number, string, KvaAnswer]> = [
    ['99 · 101', 99 * 101, '100²', 100 ** 2, `(100 − 1)(100 + 1) = 100² − 1² = ${fmt(99 * 101)}.`, 'B'],
    ['51²', 51 ** 2, '50² + 100', 50 ** 2 + 100, `(50 + 1)² = 50² + 2 · 50 · 1 + 1 = ${fmt(51 ** 2)}, alltså 1 mer än 50² + 100 = ${fmt(50 ** 2 + 100)}.`, 'A'],
    ['48 · 52', 48 * 52, '2 496', 2496, `(50 − 2)(50 + 2) = 50² − 2² = 2 500 − 4 = ${fmt(48 * 52)}.`, 'C'],
    ['29²', 29 ** 2, '30² − 60', 30 ** 2 - 60, `(30 − 1)² = 30² − 2 · 30 · 1 + 1 = ${fmt(29 ** 2)}, alltså 1 mer än 30² − 60 = ${fmt(30 ** 2 - 60)}.`, 'A'],
    ['75² − 25²', 75 ** 2 - 25 ** 2, '5 000', 5000, `a² − b² = (a − b)(a + b), så 75² − 25² = 50 · 100 = ${fmt(75 ** 2 - 25 ** 2)}.`, 'C'],
    ['201² − 199²', 201 ** 2 - 199 ** 2, '1 000', 1000, `(201 − 199)(201 + 199) = 2 · 400 = ${fmt(201 ** 2 - 199 ** 2)}.`, 'B'],
  ];
  for (const [i1, v1, i2, v2, ex, exp] of sq) add({ premise: '', quantityI: i1, quantityII: i2, difficulty: 3, explanation: ex, tags: ['aritmetik', 'kvadreringsregler'], samples: [[v1, v2]], expected: exp });

  // 28. Absolutbelopp. Facit räknas fram på ett rutnät eller för alla lösningar.
  add({ premise: 'x < 3', quantityI: '|x − 3|', quantityII: '3 − x', difficulty: 3, explanation: 'När x < 3 är x − 3 negativt. Absolutbeloppet byter då tecken: |x − 3| = −(x − 3) = 3 − x.', tags: ['algebra', 'absolutbelopp'], samples: realSamples(-10, 3).map((x) => [Math.abs(x - 3), 3 - x]), expected: 'C' });
  add({ premise: '', quantityI: '|x + y|', quantityII: '|x| + |y|', difficulty: 4, explanation: 'x = 2, y = 3 ger 5 mot 5, men x = 2, y = −3 ger 1 mot 5. I kan aldrig bli större, men både "mindre" och "lika" är möjligt.', tags: ['algebra', 'absolutbelopp'], samples: onGrid(() => true, (x, y) => [Math.abs(x + y), Math.abs(x) + Math.abs(y)]), expected: 'D' });
  add({ premise: 'x < 0', quantityI: '|x|', quantityII: 'x', difficulty: 2, explanation: 'Absolutbeloppet är aldrig negativt, men x är negativt. Till exempel |−2| = 2 > −2.', tags: ['algebra', 'absolutbelopp'], samples: realSamples(-10, 0).map((x) => [Math.abs(x), x]), expected: 'A' });
  add({ premise: '|x| < 2', quantityI: 'x²', quantityII: '4', difficulty: 3, explanation: 'x ligger mellan −2 och 2, så x² är mindre än 2² = 4.', tags: ['algebra', 'absolutbelopp'], samples: realSamples(-2, 2).map((x) => [x * x, 4]), expected: 'B' });
  add({ premise: '|x − 1| = 3', quantityI: 'x', quantityII: '0', difficulty: 3, explanation: 'Avståndet från x till 1 är 3, så x = 4 eller x = −2.', tags: ['algebra', 'absolutbelopp'], samples: [4, -2].map((x) => { if (Math.abs(x - 1) !== 3) throw new Error('Fel i absolutbeloppsmallen'); return [x, 0] as [number, number]; }), expected: 'D' });
  add({ premise: '|x| > |y|', quantityI: 'x', quantityII: 'y', difficulty: 4, explanation: 'x = 3, y = 1 ger I större, men x = −3, y = 1 ger II större. Absolutbeloppet säger bara hur långt från noll talen ligger.', tags: ['algebra', 'absolutbelopp'], samples: onGrid((x, y) => Math.abs(x) > Math.abs(y), (x, y) => [x, y]), expected: 'D' });
  add({ premise: '|x| > |y|', quantityI: 'x²', quantityII: 'y²', difficulty: 3, explanation: 'x² = |x|² och y² = |y|². Eftersom |x| > |y| ≥ 0 är x² > y².', tags: ['algebra', 'absolutbelopp'], samples: onGrid((x, y) => Math.abs(x) > Math.abs(y), (x, y) => [x * x, y * y]), expected: 'A' });

  // 29. Medelhastighet = hela sträckan / hela tiden (inte medelvärdet av farterna).
  {
    const t = 30 / 15 + 30 / 10;
    add({ premise: 'Lisa cyklar 30 km till sjön med farten 15 km/h och lika långt hem med farten 10 km/h.', quantityI: 'Medelhastigheten för hela resan i km/h', quantityII: '12,5', difficulty: 4, explanation: `Dit tar 2 h och hem 3 h. Hela resan är 60 km på ${fmt(t)} h, alltså ${fmt(60 / t)} km/h. Hon cyklar längre tid med den lägre farten, så medelhastigheten blir under 12,5.`, tags: ['hastighet', 'medelvärde'], samples: [[60 / t, 12.5]], expected: 'B' });
  }
  add({ premise: 'En bil kör i 1 timme med farten 60 km/h och sedan i 1 timme med farten 100 km/h.', quantityI: 'Medelhastigheten i km/h', quantityII: '80', difficulty: 3, explanation: `Bilen kör 60 + 100 = 160 km på 2 timmar: ${fmt(160 / 2)} km/h. Här blir det medelvärdet av farterna, eftersom bilen kör lika lång tid med båda.`, tags: ['hastighet', 'medelvärde'], samples: [[(60 + 100) / 2, 80]], expected: 'C' });
  {
    const t = 60 / 60 + 60 / 100;
    add({ premise: 'En bil kör 60 km med farten 60 km/h och sedan 60 km till med farten 100 km/h.', quantityI: 'Medelhastigheten i km/h', quantityII: '80', difficulty: 4, explanation: `Första delen tar 1 h och andra ${fmt(60 / 100)} h. 120 km på ${fmt(t)} h ger ${fmt(120 / t)} km/h. Bilen kör längre tid med den lägre farten.`, tags: ['hastighet', 'medelvärde'], samples: [[120 / t, 80]], expected: 'B' });
  }
  {
    // Simulera mötet minut för minut för att kontrollera formeln 300 / (80 + 70).
    let min = 0;
    while (80 * (min / 60) + 70 * (min / 60) < 300) min++;
    add({ premise: 'Två tåg kör mot varandra från två städer som ligger 300 km isär. Det ena kör 80 km/h och det andra 70 km/h.', quantityI: 'Antal timmar tills tågen möts', quantityII: '2', difficulty: 3, explanation: 'Avståndet minskar med 80 + 70 = 150 km varje timme. 300 km tar då 300/150 = 2 timmar.', tags: ['hastighet', 'textuppgift'], samples: [[min / 60, 2]], expected: 'C' });
  }

  // 30. Arbete och omvänd proportionalitet.
  add({ premise: '6 personer målar ett staket på 4 timmar. Alla arbetar lika fort.', quantityI: 'Antal timmar det tar för 8 personer', quantityII: '3', difficulty: 2, explanation: `Jobbet är 6 · 4 = 24 persontimmar. 8 personer behöver 24/8 = ${fmt(24 / 8)} timmar.`, tags: ['proportionalitet', 'textuppgift'], samples: [[(6 * 4) / 8, 3]], expected: 'C' });
  {
    const perMachine = 3 / (3 * 3); // skruvar per maskin och minut
    add({ premise: '3 maskiner tillverkar tillsammans 3 skruvar på 3 minuter.', quantityI: 'Antal minuter det tar för 6 maskiner att tillverka 6 skruvar', quantityII: '6', difficulty: 4, explanation: `Varje maskin gör en skruv på 3 minuter. 6 maskiner gör då 6 skruvar på ${fmt(6 / (6 * perMachine))} minuter.`, tags: ['proportionalitet', 'textuppgift'], samples: [[6 / (6 * perMachine), 6]], expected: 'B' });
  }
  add({ premise: 'En kran fyller ett badkar på 6 minuter. En annan kran fyller det på 3 minuter.', quantityI: 'Antal minuter det tar med båda kranarna öppna', quantityII: '4,5', difficulty: 3, explanation: `På en minut fylls 1/6 + 1/3 = 1/2 av karet, så det tar ${fmt(1 / (1 / 6 + 1 / 3))} minuter. 4,5 är medelvärdet av tiderna, men två kranar går snabbare än den snabbaste ensam.`, tags: ['proportionalitet', 'arbete tillsammans'], samples: [[1 / (1 / 6 + 1 / 3), 4.5]], expected: 'B' });
  add({ premise: '4 personer bär 120 stolar på 30 minuter. Alla bär lika fort.', quantityI: 'Antal stolar som 2 personer bär på 60 minuter', quantityII: '120', difficulty: 3, explanation: `En person bär 120/4 = 30 stolar på 30 minuter, alltså 60 stolar på en timme. 2 personer bär ${fmt(2 * 60)} stolar på 60 minuter.`, tags: ['proportionalitet', 'textuppgift'], samples: [[(120 / 4 / 30) * 2 * 60, 120]], expected: 'C' });

  // 31. Ränta på ränta. Saldot räknas fram år för år.
  const grow = (start: number, rate: number, years: number) => { let s = start; for (let y = 0; y < years; y++) s += s * rate; return s; };
  add({ premise: 'Du sätter in 1 000 kr på ett konto med 5 % ränta per år. Räntan läggs till på kontot varje år.', quantityI: 'Saldot efter 2 år i kronor', quantityII: '1 100', difficulty: 3, explanation: `Första året blir det 1 050 kr. Andra årets ränta räknas på 1 050 kr: 1 050 · 1,05 = ${fmt(grow(1000, 0.05, 2))} kr.`, tags: ['procent', 'ränta'], samples: [[grow(1000, 0.05, 2), 1100]], expected: 'A' });
  {
    let years = 0;
    while (grow(1000, 0.1, years) < 2000) years++;
    add({ premise: '1 000 kr växer med 10 % per år, och räntan läggs till varje år.', quantityI: 'Antal hela år tills beloppet är minst 2 000 kr', quantityII: '7', difficulty: 4, explanation: `Efter 7 år är beloppet ${fmt(Math.round(grow(1000, 0.1, 7)))} kr (avrundat), efter 8 år ${fmt(Math.round(grow(1000, 0.1, 8)))} kr. Det tar alltså ${years} år.`, tags: ['procent', 'ränta'], samples: [[years, 7]], expected: 'A' });
  }
  add({ premise: 'Ett belopp minskar med 20 % per år i två år.', quantityI: 'Den sammanlagda minskningen i procent', quantityII: '40', difficulty: 3, explanation: `Kvar blir 0,8 · 0,8 = ${fmt(0.8 * 0.8)} av beloppet, alltså en minskning med ${fmt(100 - 64)} %. Andra årets minskning räknas på ett mindre belopp.`, tags: ['procent', 'förändringsfaktor'], samples: [100, 500, 2000].map((s) => [((s - grow(s, -0.2, 2)) / s) * 100, 40] as [number, number]), expected: 'B' });
  {
    const samples: Array<[number, number]> = [];
    for (const x of range(1, 60)) for (const y of range(1, 60)) samples.push([100 - 100 * (1 - x / 100) * (1 - y / 100), x + y]);
    add({ premise: 'En vara får först x % rabatt och sedan y % rabatt på det nya priset. x och y är positiva.', quantityI: 'Den sammanlagda rabatten i procent', quantityII: 'x + y', difficulty: 4, explanation: 'Den andra rabatten räknas på ett lägre pris och ger därför färre kronor. Till exempel ger 10 % och 10 % sammanlagt 100 − 90 · 0,9 = 19 %, inte 20 %.', tags: ['procent', 'förändringsfaktor'], samples, expected: 'B' });
  }

  // 32. Potens- och rotregler.
  const pw: Array<[string, number, string, number, string, KvaAnswer, Difficulty]> = [
    ['√16 + √9', Math.sqrt(16) + Math.sqrt(9), '√(16 + 9)', Math.sqrt(16 + 9), '√16 + √9 = 4 + 3 = 7, men √(16 + 9) = √25 = 5. Roten av en summa är inte summan av rötterna.', 'A', 2],
    ['√2 · √8', Math.sqrt(2) * Math.sqrt(8), '4', 4, '√2 · √8 = √16 = 4.', 'C', 2],
    ['3²⁰', 3 ** 20, '9¹⁰', 9 ** 10, '9¹⁰ = (3²)¹⁰ = 3²⁰.', 'C', 3],
    ['2³⁰', 2 ** 30, '3²⁰', 3 ** 20, '2³⁰ = (2³)¹⁰ = 8¹⁰ och 3²⁰ = (3²)¹⁰ = 9¹⁰. Samma exponent, så den större basen ger störst värde.', 'B', 4],
    ['0,9²', 0.9 ** 2, '0,9', 0.9, '0,9² = 0,81. Ett tal mellan 0 och 1 blir mindre när det multipliceras med sig självt.', 'B', 2],
    ['(−0,5)³', (-0.5) ** 3, '(−0,5)²', (-0.5) ** 2, '(−0,5)³ = −0,125 är negativt och (−0,5)² = 0,25 är positivt.', 'B', 3],
    ['5⁰', 5 ** 0, '0⁵', 0 ** 5, 'Varje tal skilt från noll upphöjt till 0 är 1. 0⁵ = 0.', 'A', 2],
    ['√0,09', Math.sqrt(0.09), '0,03', 0.03, '0,3 · 0,3 = 0,09, så √0,09 = 0,3.', 'A', 3],
    ['2⁻¹ + 2⁻¹', 2 ** -1 + 2 ** -1, '2⁰', 2 ** 0, '2⁻¹ = 1/2, och 1/2 + 1/2 = 1 = 2⁰.', 'C', 3],
    ['2¹⁰⁰ + 2¹⁰⁰', 2 ** 100 + 2 ** 100, '2¹⁰¹', 2 ** 101, '2¹⁰⁰ + 2¹⁰⁰ = 2 · 2¹⁰⁰ = 2¹⁰¹.', 'C', 4],
    ['10⁵ − 10⁴', 10 ** 5 - 10 ** 4, '10¹', 10, '10⁵ − 10⁴ = 100 000 − 10 000 = 90 000. Exponenter subtraheras bara vid division.', 'A', 3],
    ['3√2', 3 * Math.sqrt(2), '2√3', 2 * Math.sqrt(3), 'Jämför kvadraterna: (3√2)² = 9 · 2 = 18 och (2√3)² = 4 · 3 = 12.', 'A', 4],
    ['√50', Math.sqrt(50), '5√2', 5 * Math.sqrt(2), '√50 = √(25 · 2) = √25 · √2 = 5√2.', 'C', 3],
    ['∛27 + ∛8', Math.cbrt(27) + Math.cbrt(8), '∛35', Math.cbrt(35), '∛27 + ∛8 = 3 + 2 = 5, men ∛35 ligger mellan 3 och 4 eftersom 3³ = 27 och 4³ = 64.', 'A', 4],
  ];
  for (const [i1, v1, i2, v2, ex, exp, d] of pw) add({ premise: '', quantityI: i1, quantityII: i2, difficulty: d, explanation: ex, tags: ['potenser', 'rötter'], samples: [[v1, v2]], expected: exp });

  // 33. Vinklar i månghörningar och mellan klockans visare.
  const angleSum = (n: number) => (n - 2) * 180;
  add({ premise: '', quantityI: 'Vinkelsumman i en femhörning, i grader', quantityII: '500', difficulty: 3, explanation: `En femhörning kan delas i 3 trianglar: 3 · 180° = ${angleSum(5)}°.`, tags: ['geometri', 'vinklar'], samples: [[angleSum(5), 500]], expected: 'A' });
  add({ premise: '', quantityI: 'Varje vinkel i en regelbunden sexhörning, i grader', quantityII: '120', difficulty: 3, explanation: `Vinkelsumman är 4 · 180° = 720°, och 720°/6 = ${angleSum(6) / 6}°.`, tags: ['geometri', 'vinklar'], samples: [[angleSum(6) / 6, 120]], expected: 'C' });
  add({ premise: '', quantityI: 'Varje vinkel i en regelbunden åttahörning, i grader', quantityII: '140', difficulty: 4, explanation: `Vinkelsumman är 6 · 180° = 1 080°, och 1 080°/8 = ${angleSum(8) / 8}°.`, tags: ['geometri', 'vinklar'], samples: [[angleSum(8) / 8, 140]], expected: 'B' });
  const clock = (h: number, m: number) => { const d = Math.abs((30 * (h % 12) + 0.5 * m) - 6 * m); return Math.min(d, 360 - d); };
  add({ premise: '', quantityI: 'Den minsta vinkeln mellan klockans visare kl. 15.30, i grader', quantityII: '90', difficulty: 4, explanation: `Minutvisaren pekar på 6 (180°). Timvisaren har gått halvvägs från 3 till 4: 90° + 15° = 105°. Skillnaden är ${clock(15, 30)}°.`, tags: ['geometri', 'vinklar'], samples: [[clock(15, 30), 90]], expected: 'B' });
  add({ premise: '', quantityI: 'Den minsta vinkeln mellan klockans visare kl. 9.00, i grader', quantityII: '90', difficulty: 2, explanation: `Mellan två siffror på urtavlan är det 360°/12 = 30°. Från 9 till 12 är det 3 steg: ${clock(9, 0)}°.`, tags: ['geometri', 'vinklar'], samples: [[clock(9, 0), 90]], expected: 'C' });

  // 34. Skalning av längd, area och volym.
  add({ premise: 'En kvadrats sida fördubblas.', quantityI: 'Den nya arean delat med den gamla', quantityII: '3', difficulty: 3, explanation: 'Arean växer med kvadraten på skalan: 2² = 4.', tags: ['geometri', 'skala'], samples: realSamples(0, 20).map((s) => [(2 * s) ** 2 / s ** 2, 3]), expected: 'A' });
  add({ premise: 'En kubs sida tredubblas.', quantityI: 'Den nya volymen delat med den gamla', quantityII: '9', difficulty: 3, explanation: 'Volymen växer med kuben på skalan: 3³ = 27.', tags: ['geometri', 'skala'], samples: realSamples(0, 20).map((s) => [(3 * s) ** 3 / s ** 3, 9]), expected: 'A' });
  add({ premise: 'En cirkels radie ökar med 10 %.', quantityI: 'Antal procent som arean ökar', quantityII: '20', difficulty: 4, explanation: `Arean multipliceras med 1,1² = ${fmt(1.1 * 1.1)}, alltså en ökning med 21 %.`, tags: ['geometri', 'skala'], samples: realSamples(0, 10).map((r) => [((Math.PI * (1.1 * r) ** 2) / (Math.PI * r * r) - 1) * 100, 20]), expected: 'A' });
  add({ premise: 'En rektangels längd ökar med 20 % och bredden minskar med 20 %.', quantityI: 'Den nya arean i procent av den gamla', quantityII: '100', difficulty: 3, explanation: `Arean multipliceras med 1,2 · 0,8 = ${fmt(1.2 * 0.8)}, alltså 96 % av den gamla.`, tags: ['geometri', 'area'], samples: [[3, 5], [10, 2], [7, 7]].map(([l, b]) => [((1.2 * l * 0.8 * b) / (l * b)) * 100, 100] as [number, number]), expected: 'B' });
  add({ premise: '', quantityI: 'Arean av en triangel med basen 8 cm och höjden 5 cm', quantityII: 'Arean av en rektangel med sidorna 4 cm och 5 cm', difficulty: 2, explanation: `Triangeln: 8 · 5 / 2 = ${(8 * 5) / 2} cm². Rektangeln: 4 · 5 = ${4 * 5} cm².`, tags: ['geometri', 'area'], samples: [[(8 * 5) / 2, 4 * 5]], expected: 'C' });

  // 35. Andelar i grupper vars storlek inte är känd.
  {
    const sizes = range(1, 8).map((k) => k * 5);
    const count: Array<[number, number]> = [];
    const mix: Array<[number, number]> = [];
    for (const a of sizes) for (const b of sizes) {
      count.push([0.6 * a, 0.4 * b]);
      mix.push([((0.6 * a + 0.4 * b) / (a + b)) * 100, 50]);
    }
    add({ premise: 'I klass A är 60 % av eleverna flickor. I klass B är 40 % flickor.', quantityI: 'Antalet flickor i klass A', quantityII: 'Antalet flickor i klass B', difficulty: 3, explanation: 'Vi vet inte hur stora klasserna är. 20 elever i varje klass ger 12 mot 8 flickor, men 10 elever i A och 30 i B ger 6 mot 12.', tags: ['procent', 'andel'], samples: count, expected: 'D' });
    add({ premise: 'I klass A är 60 % av eleverna flickor och i klass B 40 %.', quantityI: 'Andelen flickor i de två klasserna tillsammans, i procent', quantityII: '50', difficulty: 4, explanation: 'Det beror på klassernas storlek. Lika stora klasser ger 50 %. Om A har 30 elever och B 10 blir det (18 + 4)/40 = 55 %.', tags: ['procent', 'andel'], samples: mix, expected: 'D' });
    add({ premise: 'I klass A är 60 % av eleverna flickor och i klass B 40 %. Klasserna har lika många elever.', quantityI: 'Andelen flickor i de två klasserna tillsammans, i procent', quantityII: '50', difficulty: 3, explanation: 'Med n elever i varje klass finns 0,6n + 0,4n = n flickor bland 2n elever, alltså 50 %.', tags: ['procent', 'andel'], samples: sizes.map((n) => [((0.6 * n + 0.4 * n) / (2 * n)) * 100, 50] as [number, number]), expected: 'C' });
  }
  {
    const samples: Array<[number, number]> = [];
    for (const k of [20, 40, 60, 80]) for (const t of [20, 40, 60, 80]) samples.push([0.1 * k, 0.2 * t]);
    add({ premise: 'Priset på en påse kaffe höjs med 10 % och priset på en påse te med 20 %.', quantityI: 'Kaffets prisökning i kronor', quantityII: 'Teets prisökning i kronor', difficulty: 3, explanation: 'Ökningen i kronor beror på vad varorna kostade från början. Kaffe för 80 kr ökar med 8 kr, te för 20 kr bara med 4 kr. Te för 80 kr ökar däremot med 16 kr.', tags: ['procent', 'andel'], samples, expected: 'D' });
  }

  // 36. Heltal. Facit räknas fram genom uppräkning.
  {
    const s: Array<[number, number]> = [];
    for (const x of range(-30, 30)) { const y = 7 - x; if (x > y) s.push([x, 4]); }
    add({ premise: 'x och y är heltal, x + y = 7 och x > y.', quantityI: 'x', quantityII: '4', difficulty: 4, explanation: 'x är större än hälften av 7, alltså minst 4. x = 4 och y = 3 ger lika, men x = 5 och y = 2 ger I större.', tags: ['heltal', 'olikheter'], samples: s, expected: 'D' });
  }
  add({ premise: 'a, b och c är tre heltal i följd och a < b < c.', quantityI: 'a + c', quantityII: '2b', difficulty: 3, explanation: 'a = b − 1 och c = b + 1, så a + c = 2b.', tags: ['heltal', 'algebra'], samples: range(-20, 20).map((b) => [(b - 1) + (b + 1), 2 * b]), expected: 'C' });
  {
    const s: Array<[number, number]> = [];
    for (const n of range(-50, 50)) if (n + (n + 1) + (n + 2) === 48) s.push([n + 2, 17]);
    add({ premise: 'Summan av tre heltal i följd är 48.', quantityI: 'Det största av talen', quantityII: '17', difficulty: 2, explanation: 'Det mittersta talet är 48/3 = 16, så talen är 15, 16 och 17.', tags: ['heltal', 'algebra'], samples: s, expected: 'C' });
  }
  {
    const s: Array<[number, number]> = [];
    for (const n of range(-50, 50)) if (4 * n + 6 === 50) s.push([n, 12]);
    add({ premise: 'Summan av fyra heltal i följd är 50.', quantityI: 'Det minsta av talen', quantityII: '12', difficulty: 3, explanation: 'n + (n + 1) + (n + 2) + (n + 3) = 4n + 6 = 50 ger n = 11. Talen är 11, 12, 13 och 14.', tags: ['heltal', 'algebra'], samples: s, expected: 'B' });
  }
  add({ premise: 'n är ett heltal och 2n + 1 ligger mellan 8 och 14.', quantityI: 'n', quantityII: '5', difficulty: 3, explanation: '2n + 1 kan vara 9, 11 eller 13, så n kan vara 4, 5 eller 6.', tags: ['heltal', 'olikheter'], samples: range(-20, 20).filter((n) => 2 * n + 1 > 8 && 2 * n + 1 < 14).map((n) => [n, 5]), expected: 'D' });
  add({ premise: 'x är ett heltal och x² < 10.', quantityI: 'x', quantityII: '3', difficulty: 3, explanation: 'x kan vara −3, −2, −1, 0, 1, 2 eller 3. x = 3 ger lika, alla andra ger mindre.', tags: ['heltal', 'olikheter'], samples: range(-20, 20).filter((x) => x * x < 10).map((x) => [x, 3]), expected: 'D' });
  {
    const isPrime = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
    const primes = range(2, 40).filter(isPrime);
    const s: Array<[number, number]> = [];
    for (const p of primes) for (const q of primes) if (p !== q) s.push([p + q, 5]);
    add({ premise: 'p och q är två olika primtal.', quantityI: 'p + q', quantityII: '5', difficulty: 4, explanation: 'De två minsta primtalen är 2 och 3, som ger summan 5. Alla andra par ger en större summa.', tags: ['talteori', 'primtal'], samples: s, expected: 'D' });
  }
  add({ premise: 'Kim är 3 år äldre än Sam.', quantityI: 'Kims ålder om 5 år', quantityII: 'Sams ålder om 8 år', difficulty: 2, explanation: 'Skillnaden i ålder är alltid 3 år. Om 8 år har Sam kommit ikapp den ålder Kim har om 5 år.', tags: ['ålder', 'textuppgift'], samples: range(0, 60).map((sam) => [sam + 3 + 5, sam + 8]), expected: 'C' });

  // 37. Sannolikhet. Gynnsamma utfall räknas genom uppräkning.
  {
    const die = range(1, 6);
    const pairs: Array<[number, number]> = [];
    for (const a of die) for (const b of die) pairs.push([a, b]);
    const share = (f: (p: [number, number]) => boolean) => pairs.filter(f).length / pairs.length;
    const even = die.filter((d) => d % 2 === 0).length / 6;
    const prime = die.filter((d) => [2, 3, 5].includes(d)).length / 6;
    add({ premise: 'Du kastar en vanlig tärning.', quantityI: 'Sannolikheten att få ett jämnt tal', quantityII: 'Sannolikheten att få ett primtal', difficulty: 3, explanation: 'Jämna tal: 2, 4 och 6. Primtal: 2, 3 och 5 (1 är inget primtal). Båda har sannolikheten 3/6.', tags: ['sannolikhet'], samples: [[even, prime]], expected: 'C' });
    add({ premise: 'Du kastar två vanliga tärningar.', quantityI: 'Sannolikheten att summan blir minst 10', quantityII: '1/5', difficulty: 4, explanation: `Summan 10 kan fås på 3 sätt, 11 på 2 och 12 på 1. Det är 6 av 36 utfall, alltså 1/6, som är mindre än 1/5.`, tags: ['sannolikhet'], samples: [[share(([a, b]) => a + b >= 10), 1 / 5]], expected: 'B' });
    add({ premise: 'Du kastar två vanliga tärningar.', quantityI: 'Sannolikheten att få minst en sexa', quantityII: '1/3', difficulty: 4, explanation: `Ingen sexa alls: 5 · 5 = 25 av 36 utfall. Minst en sexa: ${pairs.filter(([a, b]) => a === 6 || b === 6).length}/36, som är mindre än 12/36 = 1/3.`, tags: ['sannolikhet'], samples: [[share(([a, b]) => a === 6 || b === 6), 1 / 3]], expected: 'B' });
  }
  {
    // Två kort utan återläggning: räkna ordnade par av olika kort.
    let red = 0; let all = 0;
    for (let a = 0; a < 52; a++) for (let b = 0; b < 52; b++) if (a !== b) { all++; if (a < 26 && b < 26) red++; }
    add({ premise: 'Du drar två kort ur en vanlig kortlek med 52 kort, utan att lägga tillbaka det första.', quantityI: 'Sannolikheten att båda korten är röda', quantityII: '1/4', difficulty: 4, explanation: 'Första kortet är rött med sannolikheten 26/52 = 1/2. Sedan finns 25 röda bland 51 kort, och 25/51 är mindre än 1/2. Alltså blir det mindre än 1/2 · 1/2 = 1/4.', tags: ['sannolikhet'], samples: [[red / all, 1 / 4]], expected: 'B' });
  }
  {
    let three = 0;
    for (let m = 0; m < 8; m++) if (m === 7) three++;
    add({ premise: 'Du singlar slant tre gånger.', quantityI: 'Sannolikheten att få krona alla tre gånger', quantityII: '0,1', difficulty: 3, explanation: '1/2 · 1/2 · 1/2 = 1/8 = 0,125.', tags: ['sannolikhet'], samples: [[three / 8, 0.1]], expected: 'A' });
  }

  // 38. Funktioner och räta linjer.
  {
    const f = (x: number) => 2 * x + 3;
    add({ premise: 'f(x) = 2x + 3', quantityI: 'f(5)', quantityII: 'f(2) + f(3)', difficulty: 3, explanation: `f(5) = ${f(5)}. f(2) + f(3) = ${f(2)} + ${f(3)} = ${f(2) + f(3)}. Konstanten 3 räknas två gånger i II.`, tags: ['funktioner'], samples: [[f(5), f(2) + f(3)]], expected: 'B' });
  }
  {
    const f = (x: number) => x * x - 4 * x;
    add({ premise: 'f(x) = x² − 4x', quantityI: 'f(1)', quantityII: 'f(3)', difficulty: 3, explanation: `f(1) = 1 − 4 = ${fmt(f(1))} och f(3) = 9 − 12 = ${fmt(f(3))}.`, tags: ['funktioner'], samples: [[f(1), f(3)]], expected: 'C' });
  }
  {
    const k = (8 - 2) / (3 - 1);
    const m = 2 - k * 1;
    add({ premise: 'En rät linje går genom punkterna (1, 2) och (3, 8).', quantityI: 'y-värdet där linjen skär y-axeln', quantityII: '0', difficulty: 4, explanation: `Lutningen är (8 − 2)/(3 − 1) = ${k}. Från x = 1 till x = 0 minskar y med ${k}: 2 − ${k} = ${fmt(m)}.`, tags: ['funktioner', 'räta linjen'], samples: [[m, 0]], expected: 'B' });
  }
  add({ premise: 'f(x) = 3x − 2', quantityI: 'f(a + 1)', quantityII: 'f(a) + 1', difficulty: 4, explanation: 'f(a + 1) = 3a + 3 − 2 = 3a + 1 och f(a) + 1 = 3a − 2 + 1 = 3a − 1. I är alltid 2 större.', tags: ['funktioner', 'algebra'], samples: realSamples(-10, 10, [0]).map((a) => [3 * (a + 1) - 2, 3 * a - 2 + 1]), expected: 'A' });
  add({ premise: 'f(x) = x²', quantityI: 'f(a + b)', quantityII: 'f(a) + f(b)', difficulty: 4, explanation: '(a + b)² = a² + 2ab + b². Skillnaden är 2ab, som kan vara positiv, negativ eller noll beroende på a och b.', tags: ['funktioner', 'algebra'], samples: onGrid(() => true, (a, b) => [(a + b) ** 2, a * a + b * b]), expected: 'D' });

  // 39. Bråk och division med decimaltal.
  const fr: Array<[string, number, string, number, string, KvaAnswer, Difficulty]> = [
    ['1/3 + 1/4', 1 / 3 + 1 / 4, '2/7', 2 / 7, '1/3 + 1/4 = 4/12 + 3/12 = 7/12. Man får inte addera täljare och nämnare var för sig.', 'A', 2],
    ['0,1 % av 5 000', (0.1 / 100) * 5000, '5', 5, '0,1 % är en tusendel, och en tusendel av 5 000 är 5.', 'C', 3],
    ['3 / 0,5', 3 / 0.5, '3 · 0,5', 3 * 0.5, 'Att dela med 0,5 är att multiplicera med 2: 3 / 0,5 = 6. 3 · 0,5 = 1,5.', 'A', 2],
    ['0,2 / 0,04', 0.2 / 0.04, '50', 50, 'Förläng med 100: 20 / 4 = 5.', 'B', 3],
    ['7/8 − 3/4', 7 / 8 - 3 / 4, '1/4', 1 / 4, '7/8 − 6/8 = 1/8, som är mindre än 2/8 = 1/4.', 'B', 2],
    ['1/(1/2 + 1/3)', 1 / (1 / 2 + 1 / 3), '5', 5, '1/2 + 1/3 = 5/6, och 1/(5/6) = 6/5 = 1,2. Man får inte vända varje bråk för sig (2 + 3 = 5).', 'B', 4],
  ];
  for (const [i1, v1, i2, v2, ex, exp, d] of fr) add({ premise: '', quantityI: i1, quantityII: i2, difficulty: d, explanation: ex, tags: ['bråk', 'aritmetik'], samples: [[v1, v2]], expected: exp });

  // 40. Fler fall där svaret beror på det som inte är givet.
  {
    const samples: Array<[number, number]> = [];
    // Fyra tal med medelvärdet 6: välj tre fritt och räkna fram det fjärde.
    for (const a of [2, 6, 8]) for (const b of [4, 6, 9]) for (const c of [1, 6, 10]) { const d = 24 - a - b - c; samples.push([Math.min(a, b, c, d), 6]); }
    add({ premise: 'Fyra tal har medelvärdet 6.', quantityI: 'Det minsta av talen', quantityII: '6', difficulty: 4, explanation: 'Det minsta talet kan inte vara större än medelvärdet. Om alla fyra är 6 blir det lika, annars blir det mindre.', tags: ['medelvärde', 'resonemang'], samples, expected: 'D' });
  }
  add({ premise: 'En rektangel har arean 36 cm².', quantityI: 'Rektangelns omkrets i cm', quantityII: '24', difficulty: 4, explanation: 'En kvadrat med sidan 6 cm har omkretsen 24 cm. En rektangel med sidorna 4 cm och 9 cm har omkretsen 26 cm. Omkretsen kan aldrig bli mindre än 24.', tags: ['geometri', 'omkrets'], samples: realSamples(0.5, 36, [6]).map((w) => [2 * (w + 36 / w), 24]), expected: 'D' });

  return out;
}
