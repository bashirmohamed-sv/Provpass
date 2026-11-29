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
