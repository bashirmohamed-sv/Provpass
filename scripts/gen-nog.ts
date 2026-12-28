import type { Difficulty, McItem } from '../src/core/types';
import { NOG_OPTIONS } from '../src/core/types';
import { createRng, fmt, gcd, shuffle, type Rng } from './gen-helpers';

// NOG – kvantitativa resonemang. Facit räknas fram genom att alla möjliga
// värden på variablerna gås igenom: ett påstående "räcker" om det bara finns
// ett möjligt svar på frågan när påståendet är sant. Påståendena skapas från
// ett dolt, sant scenario, så att de aldrig motsäger varandra.

type Vars = Record<string, number>;

interface Statement {
  kind: string;
  text: string;
  holds: (v: Vars) => boolean;
  hard?: boolean;
  /**
   * Vilka upplysningar påståendet bygger på (standard: [kind]). Två påståenden som delar
   * en upplysning paras aldrig ihop, så att det ena inte bara upprepar det andra.
   */
  uses?: string[];
}

interface Scenario {
  name: string;
  question: string;
  /**
   * Alla tillåtna tilldelningar som kontrolleras. Domänen är mycket större än
   * området det dolda scenariot väljs ur, så att domänens kanter aldrig avgör svaret.
   */
  domain: Vars[];
  /** Det dolda scenariot väljs bara bland tilldelningar som uppfyller detta. */
  truthOk: (v: Vars) => boolean;
  answerOf: (v: Vars) => number;
  answerText: (x: number) => string;
  /** Påståenden som är sanna för den dolda tilldelningen. */
  statements: (truth: Vars) => Statement[];
}

function range(lo: number, hi: number): number[] {
  return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
}

function grid2(a: string, as: number[], b: string, bs: number[], ok: (v: Vars) => boolean = () => true): Vars[] {
  const out: Vars[] = [];
  for (const x of as) for (const y of bs) {
    const v = { [a]: x, [b]: y };
    if (ok(v)) out.push(v);
  }
  return out;
}

/** "Det går 3 fler flickor än pojkar …", med egna meningar när skillnaden är 0 eller 1. */
function diffText(girls: number, boys: number): string {
  if (girls === boys) return 'Det går lika många flickor som pojkar i klassen.';
  const [more, fewer] = girls > boys ? ['flickor', 'pojkar'] : ['pojkar', 'flickor'];
  const d = Math.abs(girls - boys);
  return d === 1 ? `Antalet ${more} i klassen är 1 större än antalet ${fewer}.` : `Det går ${d} fler ${more} än ${fewer} i klassen.`;
}

const SCENARIOS: Scenario[] = [
  {
    name: 'åldrar',
    question: 'Hur gammal är Anna?',
    domain: grid2('a', range(1, 150), 'b', range(1, 150)),
    truthOk: (v) => v.a >= 8 && v.a <= 80 && v.b >= 8 && v.b <= 80,
    answerOf: (v) => v.a,
    answerText: (x) => `${x} år`,
    statements: (t) => {
      const s: Statement[] = [
        { kind: 'diff', text: t.a >= t.b ? `Anna är ${t.a - t.b} år äldre än Bo.` : `Anna är ${t.b - t.a} år yngre än Bo.`, holds: (v) => v.a - v.b === t.a - t.b },
        { kind: 'sum', text: `Anna och Bo är tillsammans ${t.a + t.b} år.`, holds: (v) => v.a + v.b === t.a + t.b },
        { kind: 'b', text: `Bo är ${t.b} år.`, holds: (v) => v.b === t.b },
        { kind: 'aFuture', text: `Om 5 år är Anna ${t.a + 5} år.`, holds: (v) => v.a + 5 === t.a + 5 },
        { kind: 'aPast', text: `För 3 år sedan var Anna ${t.a - 3} år.`, holds: (v) => v.a - 3 === t.a - 3 },
        { kind: 'older', text: t.a > t.b ? 'Anna är äldre än Bo.' : 'Bo är äldre än Anna.', holds: (v) => (t.a > t.b ? v.a > v.b : v.b > v.a) },
      ];
      if (t.a % t.b === 0 && t.a / t.b > 1) s.push({ kind: 'ratio', text: `Anna är ${t.a / t.b} gånger så gammal som Bo.`, holds: (v) => v.a === (t.a / t.b) * v.b, hard: true });
      const y = t.a - 2 * t.b;
      if (y > 0 && y < 30) s.push({ kind: 'future', text: `Om ${y} år är Anna dubbelt så gammal som Bo.`, holds: (v) => v.a + y === 2 * (v.b + y), hard: true });
      return s;
    },
  },
  {
    name: 'rektangel',
    question: 'Vad är rektangelns area?',
    // Sidorna i halva centimeter upp till 80 cm, så att även icke-heltal prövas.
    domain: grid2('l', range(1, 160).map((x) => x / 2), 'w', range(1, 160).map((x) => x / 2), (v) => v.l >= v.w),
    truthOk: (v) => Number.isInteger(v.l) && Number.isInteger(v.w) && v.w >= 3 && v.l <= 25 && v.l > v.w,
    answerOf: (v) => v.l * v.w,
    answerText: (x) => `${fmt(x)} cm²`,
    statements: (t) => {
      const s: Statement[] = [
        { kind: 'perim', text: `Rektangelns omkrets är ${2 * (t.l + t.w)} cm.`, holds: (v) => 2 * (v.l + v.w) === 2 * (t.l + t.w) },
        { kind: 'w', text: `Den kortare sidan är ${t.w} cm.`, holds: (v) => v.w === t.w },
        { kind: 'l', text: `Den längre sidan är ${t.l} cm.`, holds: (v) => v.l === t.l },
        { kind: 'diff', text: `Den längre sidan är ${t.l - t.w} cm längre än den kortare.`, holds: (v) => v.l - v.w === t.l - t.w },
        { kind: 'both', text: `Sidorna är ${t.w} cm och ${t.l} cm.`, holds: (v) => v.w === t.w && v.l === t.l },
        { kind: 'wperim', text: `Den kortare sidan är ${t.w} cm och omkretsen är ${2 * (t.l + t.w)} cm.`, holds: (v) => v.w === t.w && v.l + v.w === t.l + t.w },
      ];
      if (t.l % t.w === 0) s.push({ kind: 'ratio', text: `Den längre sidan är ${t.l / t.w} gånger så lång som den kortare.`, holds: (v) => v.l === (t.l / t.w) * v.w, hard: true });
      return s;
    },
  },
  {
    name: 'tal',
    question: 'Vad är x?',
    // Heltal räcker här: alla påståenden är linjära eller har heltalsrötter.
    domain: grid2('x', range(-150, 150), 'y', range(-150, 150)),
    truthOk: (v) => Math.abs(v.x) <= 20 && Math.abs(v.y) <= 20 && v.x !== 0 && v.y !== 0,
    answerOf: (v) => v.x,
    answerText: (x) => fmt(x),
    statements: (t) => {
      const s: Statement[] = [
        { kind: 'sum', text: `x + y = ${fmt(t.x + t.y)}`, holds: (v) => v.x + v.y === t.x + t.y },
        { kind: 'diff', text: `x − y = ${fmt(t.x - t.y)}`, holds: (v) => v.x - v.y === t.x - t.y },
        { kind: 'y', text: `y = ${fmt(t.y)}`, holds: (v) => v.y === t.y },
        { kind: 'xlin', text: `3x − 6 = ${fmt(3 * t.x - 6)}`, holds: (v) => 3 * v.x - 6 === 3 * t.x - 6 },
        { kind: 'xlin2', text: `2x + 5 = ${fmt(2 * t.x + 5)}`, holds: (v) => 2 * v.x + 5 === 2 * t.x + 5 },
        { kind: 'sq', text: `x² = ${t.x * t.x}`, holds: (v) => v.x * v.x === t.x * t.x, hard: true },
        { kind: 'sign', text: t.x > 0 ? 'x > 0' : t.x < 0 ? 'x < 0' : 'x ≥ 0', holds: (v) => (t.x > 0 ? v.x > 0 : t.x < 0 ? v.x < 0 : v.x >= 0) },
        { kind: 'prod', text: `xy = ${fmt(t.x * t.y)}`, holds: (v) => v.x * v.y === t.x * t.y, hard: true },
      ];
      return s;
    },
  },
  {
    name: 'fika',
    question: 'Vad kostar en kaffe?',
    domain: grid2('k', range(1, 300), 'b', range(1, 300)),
    truthOk: (v) => v.k >= 10 && v.k <= 45 && v.b >= 10 && v.b <= 45 && v.k !== v.b,
    answerOf: (v) => v.k,
    answerText: (x) => `${x} kr`,
    statements: (t) => [
      { kind: 'sum', text: `En kaffe och en bulle kostar tillsammans ${t.k + t.b} kr.`, holds: (v) => v.k + v.b === t.k + t.b },
      { kind: 'two', text: `Två kaffe och en bulle kostar ${2 * t.k + t.b} kr.`, holds: (v) => 2 * v.k + v.b === 2 * t.k + t.b },
      { kind: 'diff', text: t.k >= t.b ? `En kaffe kostar ${t.k - t.b} kr mer än en bulle.` : `En bulle kostar ${t.b - t.k} kr mer än en kaffe.`, holds: (v) => v.k - v.b === t.k - t.b },
      { kind: 'b', text: `En bulle kostar ${t.b} kr.`, holds: (v) => v.b === t.b },
      { kind: 'three', text: `Tre kaffe kostar ${3 * t.k} kr.`, holds: (v) => 3 * v.k === 3 * t.k },
      { kind: 'change', text: `Om man betalar en kaffe med en 100-lapp får man ${100 - t.k} kr tillbaka.`, holds: (v) => 100 - v.k === 100 - t.k },
      { kind: 'cheaper', text: t.k < t.b ? 'Kaffet är billigare än bullen.' : 'Bullen är billigare än kaffet.', holds: (v) => (t.k < t.b ? v.k < v.b : v.b < v.k) },
    ],
  },
  {
    name: 'klass',
    question: 'Hur många elever går i klassen?',
    domain: grid2('g', range(0, 150), 'p', range(0, 150)),
    truthOk: (v) => v.g >= 6 && v.g <= 18 && v.p >= 6 && v.p <= 18,
    answerOf: (v) => v.g + v.p,
    answerText: (x) => `${x} elever`,
    statements: (t) => {
      const s: Statement[] = [
        { kind: 'g', text: `Det går ${t.g} flickor i klassen.`, holds: (v) => v.g === t.g },
        { kind: 'diff', text: diffText(t.g, t.p), holds: (v) => v.g - v.p === t.g - t.p },
        { kind: 'p', text: `Det går ${t.p} pojkar i klassen.`, holds: (v) => v.p === t.p },
        { kind: 'more', text: `Om 3 nya elever börjar blir klassen ${t.g + t.p + 3} elever.`, holds: (v) => v.g + v.p + 3 === t.g + t.p + 3 },
        { kind: 'less', text: `Om 2 elever slutar blir det ${t.g + t.p - 2} elever kvar.`, holds: (v) => v.g + v.p - 2 === t.g + t.p - 2 },
      ];
      const tot = t.g + t.p;
      const pct = (t.g / tot) * 100;
      if (Number.isInteger(pct)) s.push({ kind: 'share', text: `${pct} % av eleverna är flickor.`, holds: (v) => v.g * 100 === pct * (v.g + v.p), hard: true });
      return s;
    },
  },
];

// ---------- Mallar som lades till 2026-12-01 ----------
// Alla påståenden är linjära i variablerna (eller ger en hel linje av lösningar), så att
// heltalsdomänen inte råkar göra ett påstående tillräckligt bara för att lösningen måste
// vara ett heltal. Pengar, poäng, antal och grader är heltal i verkligheten också.

const RABATTER = [10, 20, 25, 30, 40, 50];
const ANDELAR = [10, 20, 25, 30, 40, 50, 60, 75, 80];

const EXTRA_SCENARIOS: Scenario[] = [
  {
    name: 'rea',
    question: 'En jacka säljs på rea. Vad kostade jackan före rean?',
    // p = pris före rean (kr), r = rabatt i procent.
    domain: grid2('p', range(1, 3000), 'r', range(1, 99)),
    truthOk: (v) => v.p >= 200 && v.p <= 1500 && v.p % 50 === 0 && RABATTER.includes(v.r) && (v.p * v.r) % 100 === 0,
    answerOf: (v) => v.p,
    answerText: (x) => `${fmt(x)} kr`,
    statements: (t) => {
      const sale = (t.p * (100 - t.r)) / 100;
      const off = (t.p * t.r) / 100;
      return [
        { kind: 'sale', text: `På rean kostar jackan ${fmt(sale)} kr.`, holds: (v) => v.p * (100 - v.r) === sale * 100 },
        { kind: 'r', text: `Rabatten är ${t.r} procent.`, holds: (v) => v.r === t.r },
        { kind: 'off', text: `Den som köper jackan på rean sparar ${fmt(off)} kr.`, holds: (v) => v.p * v.r === off * 100 },
        { kind: 'two', text: `Två likadana jackor kostade tillsammans ${fmt(2 * t.p)} kr före rean.`, holds: (v) => 2 * v.p === 2 * t.p },
        { kind: 'raise', text: `Om jackan hade blivit 10 procent dyrare än före rean hade den kostat ${fmt(1.1 * t.p)} kr.`, holds: (v) => v.p * 110 === t.p * 110, hard: true },
        { kind: 'saleR', uses: ['sale', 'r'], text: `På rean kostar jackan ${fmt(sale)} kr, vilket är ${t.r} procent mindre än före rean.`, holds: (v) => v.r === t.r && v.p * (100 - v.r) === sale * 100 },
        // Samma sort som 'r' så att de två upplysningarna om rabatten aldrig paras ihop.
        { kind: 'r', text: t.r >= 25 ? 'Rabatten är minst 25 procent.' : 'Rabatten är mindre än 25 procent.', holds: (v) => (t.r >= 25 ? v.r >= 25 : v.r < 25) },
      ];
    },
  },
  {
    name: 'andel',
    question: 'Hur många av medlemmarna i en idrottsförening är barn?',
    // n = antal medlemmar, b = antal barn.
    domain: grid2('n', range(1, 400), 'b', range(0, 400), (v) => v.b <= v.n),
    truthOk: (v) => v.n >= 40 && v.n <= 160 && v.b >= 5 && ANDELAR.includes((100 * v.b) / v.n),
    answerOf: (v) => v.b,
    answerText: (x) => `${x} barn`,
    statements: (t) => {
      const pct = (100 * t.b) / t.n;
      const adults = t.n - t.b;
      const s: Statement[] = [
        { kind: 'share', text: `${pct} procent av medlemmarna är barn.`, holds: (v) => 100 * v.b === pct * v.n, hard: true },
        { kind: 'n', text: `Föreningen har ${t.n} medlemmar.`, holds: (v) => v.n === t.n },
        { kind: 'adults', text: `Föreningen har ${adults} vuxna medlemmar.`, holds: (v) => v.n - v.b === adults },
        { kind: 'nAdults', uses: ['n', 'adults'], text: `Föreningen har ${t.n} medlemmar, och ${adults} av dem är vuxna.`, holds: (v) => v.n === t.n && v.n - v.b === adults },
        { kind: 'more', text: `Om 6 barn till går med i föreningen blir det ${t.b + 6} barn.`, holds: (v) => v.b + 6 === t.b + 6 },
      ];
      if (adults !== t.b) {
        s.push({ kind: 'majority', uses: ['diff'], text: adults > t.b ? 'Föreningen har fler vuxna än barn.' : 'Föreningen har fler barn än vuxna.', holds: (v) => (adults > t.b ? v.n - v.b > v.b : v.b > v.n - v.b) });
        s.push({
          kind: 'diff',
          text: adults > t.b ? `Det finns ${adults - t.b} fler vuxna än barn i föreningen.` : `Det finns ${t.b - adults} fler barn än vuxna i föreningen.`,
          holds: (v) => v.n - 2 * v.b === adults - t.b,
        });
      }
      return s;
    },
  },
  {
    name: 'medelvärde',
    question: 'Elin skrev två prov. Hur många poäng fick hon på det andra provet?',
    // a = poäng på första provet, b = poäng på andra provet.
    domain: grid2('a', range(0, 200), 'b', range(0, 200)),
    truthOk: (v) => v.a >= 10 && v.a <= 40 && v.b >= 10 && v.b <= 40 && v.a !== v.b,
    answerOf: (v) => v.b,
    answerText: (x) => `${x} poäng`,
    statements: (t) => {
      const sum = t.a + t.b;
      const s: Statement[] = [
        { kind: 'mean', text: `Medelvärdet av Elins poäng på de två proven är ${fmt(sum / 2)}.`, holds: (v) => v.a + v.b === sum },
        { kind: 'a', text: `På det första provet fick Elin ${t.a} poäng.`, holds: (v) => v.a === t.a },
        {
          kind: 'diff',
          text: t.b > t.a ? `Elin fick ${t.b - t.a} poäng mer på det andra provet än på det första.` : `Elin fick ${t.a - t.b} poäng färre på det andra provet än på det första.`,
          holds: (v) => v.b - v.a === t.b - t.a,
        },
        // Samma upplysning som 'mean' i annan form, därför samma sort (paras aldrig ihop).
        { kind: 'mean', text: `Om Elin hade fått 4 poäng mer på det första provet hade medelvärdet blivit ${fmt((sum + 4) / 2)}.`, holds: (v) => v.a + v.b === sum, hard: true },
        // b − medelvärdet = (b − a)/2: samma upplysning som 'diff'.
        {
          kind: 'diff',
          text: t.b > t.a ? `Elins poäng på det andra provet var ${fmt((t.b - t.a) / 2)} över medelvärdet av de två proven.` : `Elins poäng på det andra provet var ${fmt((t.a - t.b) / 2)} under medelvärdet av de två proven.`,
          holds: (v) => v.b - v.a === t.b - t.a,
          hard: true,
        },
        { kind: 'better', uses: ['diff'], text: t.b > t.a ? 'Elin fick fler poäng på det andra provet än på det första.' : 'Elin fick färre poäng på det andra provet än på det första.', holds: (v) => (t.b > t.a ? v.b > v.a : v.b < v.a) },
        { kind: 'sumDiff', uses: ['mean', 'diff'], text: `Elin fick sammanlagt ${sum} poäng på de två proven, och ${t.b > t.a ? 'fler' : 'färre'} poäng på det andra provet än på det första.`, holds: (v) => v.a + v.b === sum && (t.b > t.a ? v.b > v.a : v.b < v.a) },
        { kind: 'meanA', uses: ['mean', 'a'], text: `Medelvärdet av Elins poäng är ${fmt(sum / 2)}, och på det första provet fick hon ${t.a} poäng.`, holds: (v) => v.a + v.b === sum && v.a === t.a },
      ];
      if (t.b % t.a === 0) s.push({ kind: 'ratio', text: `Elin fick ${t.b / t.a} gånger så många poäng på det andra provet som på det första.`, holds: (v) => v.b === (t.b / t.a) * v.a, hard: true });
      return s;
    },
  },
  {
    name: 'vinklar',
    question: 'Hur stor är vinkeln C i triangeln ABC?',
    // a och b = vinklarna A och B i grader. C = 180 − A − B.
    domain: grid2('a', range(1, 178), 'b', range(1, 178), (v) => v.a + v.b <= 179),
    truthOk: (v) => v.a >= 20 && v.a <= 100 && v.b >= 20 && v.b <= 100 && v.a + v.b <= 150 && v.a !== v.b,
    answerOf: (v) => 180 - v.a - v.b,
    answerText: (x) => `${x}°`,
    statements: (t) => {
      const c = 180 - t.a - t.b;
      const s: Statement[] = [
        { kind: 'a', text: `Vinkeln A är ${t.a}°.`, holds: (v) => v.a === t.a },
        { kind: 'b', text: `Vinkeln B är ${t.b}°.`, holds: (v) => v.b === t.b },
        { kind: 'sum', text: `Vinklarna A och B är tillsammans ${t.a + t.b}°.`, holds: (v) => v.a + v.b === t.a + t.b },
        {
          kind: 'diff',
          text: t.a > t.b ? `Vinkeln A är ${t.a - t.b}° större än vinkeln B.` : `Vinkeln B är ${t.b - t.a}° större än vinkeln A.`,
          holds: (v) => v.a - v.b === t.a - t.b,
        },
        // Yttervinkeln vid C = A + B: samma upplysning som 'sum', därför samma sort.
        { kind: 'sum', text: `Yttervinkeln vid C är ${t.a + t.b}°.`, holds: (v) => v.a + v.b === t.a + t.b, hard: true },
      ];
      if (c !== t.a) {
        s.push({
          kind: 'ca',
          text: c > t.a ? `Vinkeln C är ${c - t.a}° större än vinkeln A.` : `Vinkeln C är ${t.a - c}° mindre än vinkeln A.`,
          holds: (v) => 180 - 2 * v.a - v.b === c - t.a,
          hard: true,
        });
      }
      if (t.a % t.b === 0) s.push({ kind: 'ratio', text: `Vinkeln A är ${t.a / t.b} gånger så stor som vinkeln B.`, holds: (v) => v.a === (t.a / t.b) * v.b, hard: true });
      s.push({ kind: 'ab', uses: ['a', 'b'], text: `Vinkeln A är ${t.a}° och vinkeln B är ${t.b}°.`, holds: (v) => v.a === t.a && v.b === t.b });
      if (c !== 90) s.push({ kind: 'cType', text: c > 90 ? 'Vinkeln C är trubbig.' : 'Vinkeln C är spetsig.', holds: (v) => (c > 90 ? 180 - v.a - v.b > 90 : 180 - v.a - v.b < 90) });
      if (t.a === 90) s.push({ kind: 'right', uses: ['a'], text: 'Vinkeln A är rät.', holds: (v) => v.a === 90 });
      return s;
    },
  },
];

// ---------- Mallar som lades till 2026-12-14 ----------
// Samma princip som ovan: alla likheter är linjära, så att heltalsdomänen inte avgör svaret.

const EXTRA2_SCENARIOS: Scenario[] = [
  {
    name: 'biljetter',
    question: 'En teater säljer vuxenbiljetter för 120 kr och barnbiljetter för 60 kr. Hur många biljetter såldes till en föreställning?',
    // a = antal vuxenbiljetter, c = antal barnbiljetter.
    domain: grid2('a', range(0, 400), 'c', range(0, 400)),
    truthOk: (v) => v.a >= 10 && v.a <= 120 && v.c >= 10 && v.c <= 120 && v.a !== v.c,
    answerOf: (v) => v.a + v.c,
    answerText: (x) => `${x} biljetter`,
    statements: (t) => {
      const income = 120 * t.a + 60 * t.c;
      const s: Statement[] = [
        { kind: 'income', text: `Biljetterna gav sammanlagt ${fmt(income)} kr.`, holds: (v) => 120 * v.a + 60 * v.c === income },
        { kind: 'a', text: `Det såldes ${t.a} vuxenbiljetter.`, holds: (v) => v.a === t.a },
        { kind: 'c', text: `Det såldes ${t.c} barnbiljetter.`, holds: (v) => v.c === t.c },
        // Samma upplysning som 'a' och 'c' i kronor, därför samma sort.
        { kind: 'a', text: `Vuxenbiljetterna gav ${fmt(120 * t.a)} kr.`, holds: (v) => 120 * v.a === 120 * t.a },
        { kind: 'c', text: `Barnbiljetterna gav ${fmt(60 * t.c)} kr.`, holds: (v) => 60 * v.c === 60 * t.c },
        {
          kind: 'diff',
          text: t.c > t.a ? `Det såldes ${t.c - t.a} fler barnbiljetter än vuxenbiljetter.` : `Det såldes ${t.a - t.c} fler vuxenbiljetter än barnbiljetter.`,
          holds: (v) => v.c - v.a === t.c - t.a,
        },
        { kind: 'majority', uses: ['diff'], text: t.c > t.a ? 'Det såldes fler barnbiljetter än vuxenbiljetter.' : 'Det såldes fler vuxenbiljetter än barnbiljetter.', holds: (v) => (t.c > t.a ? v.c > v.a : v.a > v.c) },
        { kind: 'more', text: `Om 8 biljetter till hade sålts hade det blivit ${t.a + t.c + 8} biljetter.`, holds: (v) => v.a + v.c === t.a + t.c },
        { kind: 'flat', text: `Om alla biljetter hade kostat 100 kr styck hade de gett ${fmt(100 * (t.a + t.c))} kr.`, holds: (v) => 100 * (v.a + v.c) === 100 * (t.a + t.c) },
      ];
      const rev = 120 * t.a - 60 * t.c;
      if (rev !== 0) {
        s.push({
          kind: 'revDiff',
          text: rev > 0 ? `Vuxenbiljetterna gav ${fmt(rev)} kr mer än barnbiljetterna.` : `Vuxenbiljetterna gav ${fmt(-rev)} kr mindre än barnbiljetterna.`,
          holds: (v) => 120 * v.a - 60 * v.c === rev,
          hard: true,
        });
      }
      if (t.c % t.a === 0) s.push({ kind: 'ratio', text: `Det såldes ${t.c / t.a} gånger så många barnbiljetter som vuxenbiljetter.`, holds: (v) => v.c === (t.c / t.a) * v.a, hard: true });
      if (t.a % t.c === 0) s.push({ kind: 'ratio', text: `Det såldes ${t.a / t.c} gånger så många vuxenbiljetter som barnbiljetter.`, holds: (v) => v.a === (t.a / t.c) * v.c, hard: true });
      return s;
    },
  },
  {
    name: 'mynt',
    question: 'I en spargris finns bara femkronor och tiokronor. Hur mycket pengar finns det i spargrisen?',
    // f = antal femkronor, t = antal tiokronor.
    domain: grid2('f', range(0, 300), 't', range(0, 300)),
    truthOk: (v) => v.f >= 4 && v.f <= 30 && v.t >= 4 && v.t <= 30 && v.f !== v.t,
    answerOf: (v) => 5 * v.f + 10 * v.t,
    answerText: (x) => `${fmt(x)} kr`,
    statements: (t) => {
      const value = 5 * t.f + 10 * t.t;
      const s: Statement[] = [
        { kind: 'count', text: `Det finns ${t.f + t.t} mynt i spargrisen.`, holds: (v) => v.f + v.t === t.f + t.t },
        { kind: 'f', text: `Det finns ${t.f} femkronor i spargrisen.`, holds: (v) => v.f === t.f },
        { kind: 't', text: `Det finns ${t.t} tiokronor i spargrisen.`, holds: (v) => v.t === t.t },
        { kind: 'f', text: `Femkronorna är värda ${5 * t.f} kr tillsammans.`, holds: (v) => 5 * v.f === 5 * t.f },
        { kind: 't', text: `Tiokronorna är värda ${10 * t.t} kr tillsammans.`, holds: (v) => 10 * v.t === 10 * t.t },
        {
          kind: 'diff',
          text: t.t > t.f ? `Det finns ${t.t - t.f} fler tiokronor än femkronor.` : `Det finns ${t.f - t.t} fler femkronor än tiokronor.`,
          holds: (v) => v.t - v.f === t.t - t.f,
        },
        { kind: 'majority', uses: ['diff'], text: t.t > t.f ? 'Det finns fler tiokronor än femkronor i spargrisen.' : 'Det finns fler femkronor än tiokronor i spargrisen.', holds: (v) => (t.t > t.f ? v.t > v.f : v.f > v.t) },
        { kind: 'add', text: `Om man lägger i två tiokronor till finns det ${fmt(value + 20)} kr i spargrisen.`, holds: (v) => 5 * v.f + 10 * v.t === value },
        { kind: 'take', text: `Om man tar ut tre femkronor finns det ${fmt(value - 15)} kr kvar i spargrisen.`, holds: (v) => 5 * v.f + 10 * v.t === value },
      ];
      if (t.t % t.f === 0) s.push({ kind: 'ratio', text: `Det finns ${t.t / t.f} gånger så många tiokronor som femkronor.`, holds: (v) => v.t === (t.t / t.f) * v.f, hard: true });
      if (t.f % t.t === 0) s.push({ kind: 'ratio', text: `Det finns ${t.f / t.t} gånger så många femkronor som tiokronor.`, holds: (v) => v.f === (t.f / t.t) * v.t, hard: true });
      return s;
    },
  },
  {
    name: 'spara',
    question: 'Leo hade lite pengar från början och lägger sedan undan lika mycket varje vecka. Hur mycket pengar har han efter 10 veckor?',
    // s = pengar från början (kr), w = pengar per vecka (kr).
    domain: grid2('s', range(0, 1500), 'w', range(1, 200)),
    truthOk: (v) => v.s >= 20 && v.s <= 400 && v.s % 10 === 0 && v.w >= 10 && v.w <= 80 && v.w % 5 === 0,
    answerOf: (v) => v.s + 10 * v.w,
    answerText: (x) => `${fmt(x)} kr`,
    statements: (t) => {
      const ans = t.s + 10 * t.w;
      const s: Statement[] = [
        { kind: 'w', text: `Leo lägger undan ${t.w} kr i veckan.`, holds: (v) => v.w === t.w },
        { kind: 'w', text: `På fyra veckor lägger Leo undan ${4 * t.w} kr.`, holds: (v) => 4 * v.w === 4 * t.w },
        { kind: 's', text: `Från början hade Leo ${t.s} kr.`, holds: (v) => v.s === t.s },
        { kind: 'sLow', uses: ['s'], text: t.s < 100 ? 'Från början hade Leo mindre än 100 kr.' : 'Från början hade Leo minst 100 kr.', holds: (v) => (t.s < 100 ? v.s < 100 : v.s >= 100) },
        { kind: 'after4', text: `Efter 4 veckor har Leo ${fmt(t.s + 4 * t.w)} kr.`, holds: (v) => v.s + 4 * v.w === t.s + 4 * t.w },
        { kind: 'after6', text: `Efter 6 veckor har Leo ${fmt(t.s + 6 * t.w)} kr.`, holds: (v) => v.s + 6 * v.w === t.s + 6 * t.w },
        { kind: 'ten', text: `Efter 10 veckor köper Leo en bok för 80 kr och har då ${fmt(ans - 80)} kr kvar.`, holds: (v) => v.s + 10 * v.w === ans },
        // ans är alltid delbart med 10 (s och w är multipler av 10 och 5).
        { kind: 'half', text: `Efter 10 veckor räcker Leos pengar precis till två likadana tröjor för ${fmt(ans / 2)} kr styck.`, holds: (v) => v.s + 10 * v.w === ans },
      ];
      if (t.s % t.w === 0 && t.s / t.w <= 10) s.push({ kind: 'ratio', text: `Från början hade Leo lika mycket som han lägger undan på ${t.s / t.w} veckor.`, holds: (v) => v.s === (t.s / t.w) * v.w, hard: true });
      return s;
    },
  },
  {
    name: 'kulor',
    question: 'I en påse finns bara röda och blå kulor. Hur många kulor finns det i påsen?',
    // r = antal röda, b = antal blå.
    domain: grid2('r', range(0, 300), 'b', range(0, 300), (v) => v.r + v.b > 0),
    truthOk: (v) => v.r >= 3 && v.r <= 30 && v.b >= 3 && v.b <= 30 && v.r !== v.b && (v.r + v.b) / gcd(v.r, v.r + v.b) <= 8,
    answerOf: (v) => v.r + v.b,
    answerText: (x) => `${x} kulor`,
    statements: (t) => {
      const n = t.r + t.b;
      const g = gcd(t.r, n);
      const num = t.r / g;
      const den = n / g;
      const s: Statement[] = [
        { kind: 'r', text: `Det finns ${t.r} röda kulor i påsen.`, holds: (v) => v.r === t.r },
        { kind: 'b', text: `Det finns ${t.b} blå kulor i påsen.`, holds: (v) => v.b === t.b },
        {
          kind: 'diff',
          text: t.b > t.r ? `Det finns ${t.b - t.r} fler blå kulor än röda.` : `Det finns ${t.r - t.b} fler röda kulor än blå.`,
          holds: (v) => v.b - v.r === t.b - t.r,
        },
        // Samma upplysning som 'diff' i annan form, därför samma sort.
        {
          kind: 'diff',
          text: t.b > t.r ? `Om man lägger i ${t.b - t.r} röda kulor till blir det lika många röda som blå.` : `Om man lägger i ${t.r - t.b} blå kulor till blir det lika många röda som blå.`,
          holds: (v) => v.b - v.r === t.b - t.r,
          hard: true,
        },
        { kind: 'majority', uses: ['diff'], text: t.b > t.r ? 'Det finns fler blå kulor än röda i påsen.' : 'Det finns fler röda kulor än blå i påsen.', holds: (v) => (t.b > t.r ? v.b > v.r : v.r > v.b) },
        { kind: 'p', text: `Om man drar en kula utan att titta är sannolikheten ${num}/${den} att den är röd.`, holds: (v) => v.r * den === num * (v.r + v.b), hard: true },
        { kind: 'p', text: `Om man drar en kula utan att titta är sannolikheten ${den - num}/${den} att den är blå.`, holds: (v) => v.b * den === (den - num) * (v.r + v.b), hard: true },
        { kind: 'less', text: `Om man tar ut 2 kulor finns det ${n - 2} kulor kvar i påsen.`, holds: (v) => v.r + v.b === n },
        { kind: 'add', text: `Om man lägger i 5 kulor till finns det ${n + 5} kulor i påsen.`, holds: (v) => v.r + v.b === n },
      ];
      return s;
    },
  },
];

// ---------- Mallar som lades till 2026-12-22 ----------
// Samma princip: likheterna är linjära, och domänen är mycket större än området för det
// dolda scenariot. Undantag är fotbollen och siffrorna, där domänen är ändlig på riktigt
// (12 matcher, siffrorna 1–9). Där är gränserna en del av uppgiften och står i frågan.

/** Klockslag för tågmallen: enheten är 5 minuter räknat från kl. 05.00. */
function clock(u: number): string {
  const min = 5 * 60 + 5 * u;
  return `${String(Math.floor(min / 60)).padStart(2, '0')}.${String(min % 60).padStart(2, '0')}`;
}

/** Restid för tågmallen (enheten är 5 minuter), t.ex. "1 h 35 min". */
function dur(u: number): string {
  const h = Math.floor((5 * u) / 60);
  const m = (5 * u) % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

const deg = (x: number) => `${fmt(x)} °C`;

const EXTRA3_SCENARIOS: Scenario[] = [
  {
    name: 'temperatur',
    question: 'Temperaturen mättes två gånger samma dag, kl. 6 och kl. 15. Hur varmt var det kl. 6?',
    // m = temperaturen kl. 6, e = temperaturen kl. 15 (hela grader).
    domain: grid2('m', range(-60, 60), 'e', range(-60, 60)),
    truthOk: (v) => v.m >= -15 && v.m <= 10 && v.m !== 0 && v.e >= -5 && v.e <= 20 && v.e > v.m,
    answerOf: (v) => v.m,
    answerText: deg,
    statements: (t) => {
      const d = t.e - t.m;
      const sum = t.m + t.e;
      return [
        { kind: 'e', text: `Kl. 15 var det ${deg(t.e)}.`, holds: (v) => v.e === t.e },
        { kind: 'e', text: `Mellan kl. 15 och kl. 18 sjönk temperaturen 4 grader, till ${deg(t.e - 4)}.`, holds: (v) => v.e - 4 === t.e - 4 },
        { kind: 'diff', text: `Mellan kl. 6 och kl. 15 steg temperaturen ${d} grader.`, holds: (v) => v.e - v.m === d },
        // Samma upplysning som 'diff' i annan form, därför samma sort.
        { kind: 'diff', text: `Om det hade varit ${d} grader varmare kl. 6 hade det varit lika varmt som kl. 15.`, holds: (v) => v.e - v.m === d, hard: true },
        { kind: 'warmer', uses: ['diff'], text: 'Det var varmare kl. 15 än kl. 6.', holds: (v) => v.e > v.m },
        { kind: 'mean', text: `Medelvärdet av de två mätningarna var ${deg(sum / 2)}.`, holds: (v) => v.m + v.e === sum, hard: true },
        { kind: 'yest', text: `Dagen innan var det ${deg(t.m + 2)} kl. 6, alltså 2 grader varmare än den här morgonen.`, holds: (v) => v.m + 2 === t.m + 2 },
        { kind: 'm9', text: `Mellan kl. 6 och kl. 9 steg temperaturen 3 grader, till ${deg(t.m + 3)}.`, holds: (v) => v.m + 3 === t.m + 3 },
        { kind: 'sign', text: t.m < 0 ? 'Kl. 6 var det minusgrader.' : 'Kl. 6 var det plusgrader.', holds: (v) => (t.m < 0 ? v.m < 0 : v.m > 0) },
      ];
    },
  },
  {
    name: 'tåg',
    question: 'Ett tåg går från Ankeby till Bodsjö. Hur lång tid tar resan?',
    // d = avgång, a = ankomst, båda i enheter om 5 minuter från kl. 05.00 (samma dag).
    domain: grid2('d', range(0, 200), 'a', range(0, 220), (v) => v.a > v.d),
    truthOk: (v) => v.d >= 12 && v.d <= 96 && v.a - v.d >= 6 && v.a - v.d <= 36,
    answerOf: (v) => v.a - v.d,
    answerText: dur,
    statements: (t) => {
      const len = t.a - t.d;
      // Nästa hela timme efter ankomsten, och den hela timmen före avgången.
      const before = Math.floor(t.a / 12) * 12 + 12;
      const after = Math.floor(t.d / 12) * 12;
      const s: Statement[] = [
        { kind: 'dep', text: `Tåget avgår från Ankeby kl. ${clock(t.d)}.`, holds: (v) => v.d === t.d },
        { kind: 'arr', text: `Tåget kommer fram till Bodsjö kl. ${clock(t.a)}.`, holds: (v) => v.a === t.a },
        { kind: 'arr', text: `Om tåget hade varit 10 minuter försenat hade det kommit fram kl. ${clock(t.a + 2)}.`, holds: (v) => v.a + 2 === t.a + 2 },
        { kind: 'arrBefore', uses: ['arr'], text: `Tåget kommer fram före kl. ${clock(before)}.`, holds: (v) => v.a < before },
        { kind: 'bus', text: `En buss på samma sträcka tar ${dur(len + 6)}, vilket är 30 minuter längre än tåget.`, holds: (v) => v.a - v.d === len },
        { kind: 'ret', text: `Tåget tillbaka tar lika lång tid. Det avgår från Bodsjö kl. ${clock(t.a + 6)} och är tillbaka i Ankeby kl. ${clock(t.a + 6 + len)}.`, holds: (v) => v.a - v.d === len },
      ];
      if (t.d > after) s.push({ kind: 'depAfter', uses: ['dep'], text: `Tåget avgår efter kl. ${clock(after)}.`, holds: (v) => v.d > after });
      return s;
    },
  },
  {
    name: 'bok',
    question: 'Mira läser en bok. Hur många sidor har hon kvar att läsa?',
    // r = lästa sidor, l = sidor kvar.
    domain: grid2('r', range(0, 300), 'l', range(0, 300), (v) => v.r + v.l > 0),
    truthOk: (v) => v.r >= 20 && v.r <= 120 && v.l >= 30 && v.l <= 120 && Math.abs(v.r - v.l) >= 5,
    answerOf: (v) => v.l,
    answerText: (x) => `${x} sidor`,
    statements: (t) => {
      const n = t.r + t.l;
      const s: Statement[] = [
        { kind: 'r', text: `Mira har läst ${t.r} sidor.`, holds: (v) => v.r === t.r },
        { kind: 'r', text: `Om Mira läser 15 sidor till har hon läst ${t.r + 15} sidor.`, holds: (v) => v.r + 15 === t.r + 15 },
        { kind: 'n', text: `Boken har ${n} sidor.`, holds: (v) => v.r + v.l === n },
        {
          kind: 'diff',
          text: t.r > t.l ? `Mira har läst ${t.r - t.l} sidor mer än hon har kvar att läsa.` : `Mira har ${t.l - t.r} sidor mer kvar att läsa än hon har läst.`,
          holds: (v) => v.r - v.l === t.r - t.l,
        },
        { kind: 'half', uses: ['diff'], text: t.r > t.l ? 'Mira har läst mer än halva boken.' : 'Mira har läst mindre än halva boken.', holds: (v) => (t.r > t.l ? v.r > v.l : v.r < v.l) },
        { kind: 'nr', uses: ['n', 'r'], text: `Boken har ${n} sidor, och Mira har läst ${t.r} av dem.`, holds: (v) => v.r + v.l === n && v.r === t.r },
        { kind: 'l', text: `Om Mira läser 10 sidor om dagen har hon ${t.l - 20} sidor kvar efter två dagar.`, holds: (v) => v.l - 20 === t.l - 20 },
      ];
      const pct = (100 * t.r) / n;
      if (Number.isInteger(pct)) s.push({ kind: 'share', text: `Mira har läst ${pct} procent av boken.`, holds: (v) => 100 * v.r === pct * (v.r + v.l), hard: true });
      return s;
    },
  },
  {
    name: 'fotboll',
    question: 'Ett fotbollslag har spelat 12 matcher. En vinst ger 3 poäng, oavgjort 1 poäng och förlust 0 poäng. Hur många poäng har laget?',
    // w = vinster, d = oavgjorda. Förluster = 12 − w − d.
    domain: grid2('w', range(0, 12), 'd', range(0, 12), (v) => v.w + v.d <= 12),
    truthOk: (v) => v.w >= 2 && v.w <= 8 && v.d >= 1 && v.d <= 6 && 12 - v.w - v.d >= 1 && v.w !== v.d,
    answerOf: (v) => 3 * v.w + v.d,
    answerText: (x) => `${x} poäng`,
    statements: (t) => {
      const l = 12 - t.w - t.d;
      const pts = 3 * t.w + t.d;
      const c = t.w - l;
      return [
        { kind: 'w', text: `Laget har vunnit ${t.w} matcher.`, holds: (v) => v.w === t.w },
        { kind: 'd', text: `Laget har spelat oavgjort ${t.d} ${t.d === 1 ? 'gång' : 'gånger'}.`, holds: (v) => v.d === t.d },
        { kind: 'l', text: `Laget har förlorat ${l} ${l === 1 ? 'match' : 'matcher'}.`, holds: (v) => 12 - v.w - v.d === l },
        // Samma upplysning som 'l' i annan form.
        { kind: 'l', text: `Laget har fått poäng i ${t.w + t.d} matcher.`, holds: (v) => v.w + v.d === t.w + t.d },
        { kind: 'wd', uses: ['w', 'd'], text: `Laget har vunnit ${t.w} matcher och spelat oavgjort ${t.d} ${t.d === 1 ? 'gång' : 'gånger'}.`, holds: (v) => v.w === t.w && v.d === t.d },
        { kind: 'wl', uses: ['w', 'l'], text: `Laget har vunnit ${t.w} och förlorat ${l} ${l === 1 ? 'match' : 'matcher'}.`, holds: (v) => v.w === t.w && 12 - v.w - v.d === l },
        {
          kind: 'diffWL',
          text: c > 0 ? `Laget har vunnit ${c} fler matcher än det har förlorat.` : c < 0 ? `Laget har förlorat ${-c} fler matcher än det har vunnit.` : 'Laget har vunnit lika många matcher som det har förlorat.',
          holds: (v) => v.w - (12 - v.w - v.d) === c,
        },
        { kind: 'pts', text: `Om laget hade vunnit en av de förlorade matcherna hade det haft ${pts + 3} poäng.`, holds: (v) => 3 * v.w + v.d === pts },
        { kind: 'wdCmp', text: t.w > t.d ? 'Laget har vunnit fler matcher än det har spelat oavgjort.' : 'Laget har spelat oavgjort fler gånger än det har vunnit.', holds: (v) => (t.w > t.d ? v.w > v.d : v.d > v.w) },
      ];
    },
  },
  {
    name: 'siffror',
    question: 'Ett tvåsiffrigt tal har ingen siffra som är 0. Vilket är talet?',
    // t = tiotalssiffran, u = entalssiffran.
    domain: grid2('t', range(1, 9), 'u', range(1, 9)),
    truthOk: (v) => v.t !== v.u,
    answerOf: (v) => 10 * v.t + v.u,
    answerText: (x) => fmt(x),
    statements: (t) => {
      const c = t.u - t.t;
      const num = 10 * t.t + t.u;
      const s: Statement[] = [
        { kind: 't', text: `Tiotalssiffran är ${t.t}.`, holds: (v) => v.t === t.t },
        { kind: 'u', text: `Entalssiffran är ${t.u}.`, holds: (v) => v.u === t.u },
        { kind: 'sum', text: `Siffrornas summa är ${t.t + t.u}.`, holds: (v) => v.t + v.u === t.t + t.u },
        { kind: 'swap', text: `Om siffrorna byter plats blir talet ${9 * Math.abs(c)} ${c > 0 ? 'större' : 'mindre'}.`, holds: (v) => v.u - v.t === c, hard: true },
        // Samma upplysning som 'swap' i annan form.
        { kind: 'swap', text: `Entalssiffran är ${Math.abs(c)} ${c > 0 ? 'större' : 'mindre'} än tiotalssiffran.`, holds: (v) => v.u - v.t === c },
        { kind: 'sumT', uses: ['sum', 't'], text: `Siffrornas summa är ${t.t + t.u}, och tiotalssiffran är ${t.t}.`, holds: (v) => v.t + v.u === t.t + t.u && v.t === t.t },
        { kind: 'par', text: t.u % 2 === 0 ? 'Talet är jämnt.' : 'Talet är udda.', holds: (v) => v.u % 2 === t.u % 2 },
        { kind: 'big', uses: ['t'], text: num > 50 ? 'Talet är större än 50.' : 'Talet är mindre än 50.', holds: (v) => (num > 50 ? 10 * v.t + v.u > 50 : 10 * v.t + v.u < 50) },
      ];
      // Delbarhet med 3 beror bara på siffersumman, därför paras den inte med 'sum'.
      if (num % 3 === 0) s.push({ kind: 'div3', uses: ['sum'], text: 'Talet är delbart med 3.', holds: (v) => (10 * v.t + v.u) % 3 === 0 });
      if (t.t === 2 * t.u) s.push({ kind: 'ratio', text: 'Tiotalssiffran är dubbelt så stor som entalssiffran.', holds: (v) => v.t === 2 * v.u, hard: true });
      if (t.u === 2 * t.t) s.push({ kind: 'ratio', text: 'Entalssiffran är dubbelt så stor som tiotalssiffran.', holds: (v) => v.u === 2 * v.t, hard: true });
      return s;
    },
  },
];

function overlaps(s1: Statement, s2: Statement): boolean {
  const u2 = s2.uses ?? [s2.kind];
  return (s1.uses ?? [s1.kind]).some((u) => u2.includes(u));
}

/** A–E enligt provets regler, eller null om ett påstående motsäger premissen. */
function decide(sc: Scenario, s1: Statement, s2: Statement): number | null {
  // Antal möjliga svar: 0, 1 eller 2 (= fler än ett). Avbryter vid andra olika svaret.
  const answers = (pred: (v: Vars) => boolean) => {
    let first: number | undefined;
    for (const v of sc.domain) {
      if (!pred(v)) continue;
      const a = sc.answerOf(v);
      if (first === undefined) first = a;
      else if (a !== first) return { size: 2 };
    }
    return { size: first === undefined ? 0 : 1 };
  };
  const a1 = answers(s1.holds);
  const a2 = answers(s2.holds);
  const a12 = answers((v) => s1.holds(v) && s2.holds(v));
  if (a1.size === 0 || a2.size === 0 || a12.size === 0) return null;
  const suff1 = a1.size === 1;
  const suff2 = a2.size === 1;
  if (suff1 && suff2) return 3; // D: var för sig
  if (suff1) return 0; // A
  if (suff2) return 1; // B
  if (a12.size === 1) return 2; // C: tillsammans
  return 4; // E
}

/** Två exempel på möjliga svar när ett påstående inte räcker, för förklaringen. */
function examples(sc: Scenario, pred: (v: Vars) => boolean, near: number): string {
  // Två möjliga svar nära det verkliga, så att exemplen ser rimliga ut.
  const vals = [...new Set(sc.domain.filter(pred).map(sc.answerOf))].sort((x, y) => Math.abs(x - near) - Math.abs(y - near) || x - y);
  const two = vals.slice(0, 2).sort((x, y) => x - y);
  return `${sc.answerText(two[0])} eller ${sc.answerText(two[1] ?? two[0])}`;
}

function explain(sc: Scenario, s1: Statement, s2: Statement, answer: number, truthAnswer: number): string {
  const r = (pred: (v: Vars) => boolean) => new Set(sc.domain.filter(pred).map(sc.answerOf)).size === 1;
  const p1 = r(s1.holds) ? `(1) ensamt räcker: svaret blir ${sc.answerText(truthAnswer)}.` : `(1) ensamt räcker inte: svaret kan till exempel vara ${examples(sc, s1.holds, truthAnswer)}.`;
  const p2 = r(s2.holds) ? `(2) ensamt räcker: svaret blir ${sc.answerText(truthAnswer)}.` : `(2) ensamt räcker inte: svaret kan till exempel vara ${examples(sc, s2.holds, truthAnswer)}.`;
  let tail = '';
  if (answer === 2) tail = ` Tillsammans räcker de: svaret blir ${sc.answerText(truthAnswer)}.`;
  if (answer === 4) tail = ` Inte ens tillsammans räcker de: svaret kan vara ${examples(sc, (v) => s1.holds(v) && s2.holds(v), truthAnswer)}.`;
  return `${p1} ${p2}${tail}`;
}

type NogDraft = Omit<McItem, 'id' | 'delprov'> & { check: () => boolean };

/** De första 60 uppgifterna. Ändra inte: deras id:n och dagspussel måste vara oförändrade. */
export function generateNog(target = 60): NogDraft[] {
  return generateFrom(SCENARIOS, 4242, target);
}

/**
 * Uppgifter som lades till 2026-12-01: procent, medelvärde och vinklar.
 * Egen slump och egna mallar, så att de äldre uppgifterna inte påverkas.
 * De kommer med i dagens pussel från startdatumet NOG_EXTRA_SINCE.
 */
export const NOG_EXTRA_SINCE = '2026-12-02';
export function generateNogExtra(target = 40): NogDraft[] {
  return generateFrom(EXTRA_SCENARIOS, 5151, target).map((d) => ({ ...d, since: NOG_EXTRA_SINCE }));
}

/**
 * Uppgifter som lades till 2026-12-14: biljetter, mynt, sparande och sannolikhet.
 * Egen slump och egna mallar, så att äldre uppgifter och dagspussel inte påverkas.
 */
export const NOG_EXTRA2_SINCE = '2026-12-15';
export function generateNogExtra2(target = 40): NogDraft[] {
  return generateFrom(EXTRA2_SCENARIOS, 6262, target).map((d) => ({ ...d, since: NOG_EXTRA2_SINCE }));
}

/**
 * Uppgifter som lades till 2026-12-22: temperatur, tåg, bok, fotboll och siffror.
 * Egen slump och egna mallar, så att äldre uppgifter och dagspussel inte påverkas.
 */
export const NOG_EXTRA3_SINCE = '2026-12-23';
export function generateNogExtra3(target = 50): NogDraft[] {
  return generateFrom(EXTRA3_SCENARIOS, 7373, target, Math.ceil(target / EXTRA3_SCENARIOS.length) + 2).map((d) => ({ ...d, since: NOG_EXTRA3_SINCE }));
}

/** maxPerScenario begränsar hur många uppgifter en mall får ge (används inte för äldre omgångar). */
function generateFrom(scenarios: Scenario[], seed: number, target: number, maxPerScenario = Infinity): NogDraft[] {
  const rng: Rng = createRng(seed);
  const perAnswer = Math.ceil(target / 5);
  const counts = [0, 0, 0, 0, 0];
  const seen = new Set<string>();
  const out: NogDraft[] = [];

  const perScenario = new Map<Scenario, number>();
  const truthPools = new Map(scenarios.map((sc) => [sc, sc.domain.filter(sc.truthOk)]));
  for (let attempt = 0; attempt < 20000 && out.length < target; attempt++) {
    const sc = scenarios[Math.floor(rng() * scenarios.length)];
    if ((perScenario.get(sc) ?? 0) >= maxPerScenario) continue;
    const pool = truthPools.get(sc)!;
    const truth = pool[Math.floor(rng() * pool.length)];
    const stmts = shuffle(sc.statements(truth), rng);
    if (stmts.length < 2) continue;
    const [s1, s2] = stmts;
    if (overlaps(s1, s2)) continue;
    const answer = decide(sc, s1, s2);
    if (answer === null || counts[answer] >= perAnswer) continue;
    const key = `${sc.question}|${s1.text}|${s2.text}`;
    if (seen.has(key)) continue;
    seen.add(key);
    counts[answer]++;
    perScenario.set(sc, (perScenario.get(sc) ?? 0) + 1);
    const hard = s1.hard || s2.hard;
    const difficulty = Math.min(5, (answer === 0 || answer === 1 ? 2 : 3) + (hard ? 1 : 0)) as Difficulty;
    out.push({
      prompt: sc.question,
      statements: [s1.text, s2.text],
      options: [...NOG_OPTIONS],
      answer,
      difficulty,
      explanation: explain(sc, s1, s2, answer, sc.answerOf(truth)),
      tags: ['nog', sc.name],
      // Kontroll: påståendena är sanna för det dolda scenariot och facit räknas om.
      check: () => s1.holds(truth) && s2.holds(truth) && decide(sc, s1, s2) === answer,
    });
  }
  return out;
}
