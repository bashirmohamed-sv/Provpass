import type { Difficulty, McItem } from '../src/core/types';
import { NOG_OPTIONS } from '../src/core/types';
import { createRng, fmt, shuffle, type Rng } from './gen-helpers';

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
        { kind: 'diff', text: t.g >= t.p ? `Det går ${t.g - t.p} fler flickor än pojkar i klassen.` : `Det går ${t.p - t.g} fler pojkar än flickor i klassen.`, holds: (v) => v.g - v.p === t.g - t.p },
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

export function generateNog(target = 60): Array<Omit<McItem, 'id' | 'delprov'> & { check: () => boolean }> {
  const rng: Rng = createRng(4242);
  const perAnswer = Math.ceil(target / 5);
  const counts = [0, 0, 0, 0, 0];
  const seen = new Set<string>();
  const out: Array<Omit<McItem, 'id' | 'delprov'> & { check: () => boolean }> = [];

  const truthPools = new Map(SCENARIOS.map((sc) => [sc, sc.domain.filter(sc.truthOk)]));
  for (let attempt = 0; attempt < 20000 && out.length < target; attempt++) {
    const sc = SCENARIOS[Math.floor(rng() * SCENARIOS.length)];
    const pool = truthPools.get(sc)!;
    const truth = pool[Math.floor(rng() * pool.length)];
    const stmts = shuffle(sc.statements(truth), rng);
    if (stmts.length < 2) continue;
    const [s1, s2] = stmts;
    if (s1.kind === s2.kind) continue;
    const answer = decide(sc, s1, s2);
    if (answer === null || counts[answer] >= perAnswer) continue;
    const key = `${sc.question}|${s1.text}|${s2.text}`;
    if (seen.has(key)) continue;
    seen.add(key);
    counts[answer]++;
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
