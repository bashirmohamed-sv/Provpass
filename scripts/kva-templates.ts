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
      explanation: `${t}/${n} ≈ ${fmt(Math.round(v * 10000) / 10000)}${Number.isInteger(v * 1000) ? '' : ' (decimalerna fortsätter)'}.`,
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
