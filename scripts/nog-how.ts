import { fmt } from './gen-helpers';

// Uträkningar till Räcker informationen?: hur man kommer fram till svaret när ett
// påstående (eller båda tillsammans) räcker. Varje likhet räknas om i core.test.ts.
// Saknas en uträkning stoppas bygget, så att nya mallar inte släpps utan förklaring.

type Vars = Record<string, number>;
type Part = { kind: string; text: string };
type How = (t: Vars, text: (kind: string) => string) => string;

/** Negativa tal får parentes efter ett räknetecken. */
const par = (n: number) => (n < 0 ? `(${fmt(n)})` : fmt(n));
const sum = (a: number, b: number) => `${fmt(a)} + ${par(b)} = ${fmt(a + b)}`;
const sub = (a: number, b: number) => `${fmt(a)} − ${par(b)} = ${fmt(a - b)}`;
const mul = (a: number, b: number) => `${fmt(a)} · ${par(b)} = ${fmt(a * b)}`;
const div = (a: number, b: number) => `${fmt(a)}/${fmt(b)} = ${fmt(a / b)}`;
/** a + d eller a − d, beroende på tecknet. */
const shift = (a: number, d: number) => (d < 0 ? sub(a, -d) : sum(a, d));

const clockIn = (text: string) => [...text.matchAll(/\d\d\.\d\d/g)].map((m) => m[0]);

const ONE: Record<string, Record<string, How>> = {
  tal: {
    xlin: (t) => `3x = ${sum(3 * t.x - 6, 6)}, och ${div(3 * t.x, 3)}`,
    xlin2: (t) => `2x = ${sub(2 * t.x + 5, 5)}, och ${div(2 * t.x, 2)}`,
  },
  fika: {
    change: (t) => sub(100, 100 - t.k),
    three: (t) => div(3 * t.k, 3),
  },
  klass: {
    less: (t) => sum(t.g + t.p - 2, 2),
    more: (t) => sub(t.g + t.p + 3, 3),
  },
  åldrar: {
    aFuture: (t) => sub(t.a + 5, 5),
    aPast: (t) => sum(t.a - 3, 3),
  },
  rektangel: {
    both: (t) => mul(t.w, t.l),
    wperim: (t) => `En lång och en kort sida är tillsammans halva omkretsen, ${div(2 * (t.l + t.w), 2)}. Den längre sidan är ${sub(t.l + t.w, t.w)}, och arean ${mul(t.w, t.l)}`,
  },
  vinklar: {
    sum: (t, x) => `${x('sum').startsWith('Yttervinkeln') ? 'Vinkeln C och yttervinkeln är tillsammans 180°' : 'Vinklarna i en triangel är tillsammans 180°'}, och ${sub(180, t.a + t.b)}`,
    ab: (t) => `${sum(t.a, t.b)}, och ${sub(180, t.a + t.b)}`,
  },
  rea: {
    two: (t) => div(2 * t.p, 2),
    saleR: (t) => `Reapriset är ${100 - t.r} procent av priset före rean, och ${div((t.p * (100 - t.r)) / 100, (100 - t.r) / 100)}`,
    raise: (t) => `Det högre priset är 110 procent av priset före rean, och ${fmt(Math.round(1.1 * t.p))}/1,1 = ${fmt(t.p)}`,
  },
  andel: {
    more: (t) => sub(t.b + 6, 6),
    nAdults: (t) => sub(t.n, t.n - t.b),
  },
  medelvärde: {
    meanA: (t) => `Medelvärdet gånger två ger summan, ${mul((t.a + t.b) / 2, 2)}. Sedan är ${sub(t.a + t.b, t.a)}`,
  },
  mynt: {
    add: (t) => sub(5 * t.f + 10 * t.t + 20, 20),
    take: (t) => sum(5 * t.f + 10 * t.t - 15, 15),
  },
  spara: {
    ten: (t) => sum(t.s + 10 * t.w - 80, 80),
    half: (t) => mul(2, (t.s + 10 * t.w) / 2),
  },
  biljetter: {
    flat: (t) => div(100 * (t.a + t.c), 100),
    more: (t) => sub(t.a + t.c + 8, 8),
  },
  kulor: {
    add: (t) => sub(t.r + t.b + 5, 5),
    less: (t) => sum(t.r + t.b - 2, 2),
  },
  bok: {
    l: (t) => `På två dagar läser hon ${mul(2, 10)} sidor, och ${sum(t.l - 20, 20)}`,
    nr: (t) => sub(t.r + t.l, t.r),
  },
  tåg: {
    ret: (_, x) => `Resan tillbaka går från kl. ${clockIn(x('ret')).join(' till kl. ')}`,
    bus: () => 'Dra av 30 minuter från bussens tid',
  },
  temperatur: {
    m9: (t) => sub(t.m + 3, 3),
    yest: (t) => sub(t.m + 2, 2),
  },
  fotboll: {
    wd: (t) => `3 · ${t.w} + ${t.d} = ${3 * t.w + t.d}`,
    wl: (t) => `Laget har spelat oavgjort 12 − ${t.w} − ${12 - t.w - t.d} = ${t.d} ${t.d === 1 ? 'gång' : 'gånger'}, och 3 · ${t.w} + ${t.d} = ${3 * t.w + t.d}`,
    pts: (t) => `En vinst i stället för en förlust ger 3 poäng mer, och ${sub(3 * t.w + t.d + 3, 3)}`,
  },
};

/** Nyckeln är de två sorterna i bokstavsordning. */
const BOTH: Record<string, Record<string, How>> = {
  tal: {
    'sum+y': (t) => `x = ${sub(t.x + t.y, t.y)}`,
    'diff+y': (t) => `x = ${sum(t.x - t.y, t.y)}`,
  },
  fika: {
    'diff+two': (t) => `Byt bullen mot en kaffe till. Då kostar tre kaffe ${shift(2 * t.k + t.b, t.k - t.b)} kr, och ${div(3 * t.k, 3)}`,
  },
  klass: {
    'g+p': (t) => sum(t.g, t.p),
    'diff+p': (t) => `Antalet flickor är ${shift(t.p, t.g - t.p)}, och ${sum(t.p, t.g)}`,
    'diff+g': (t) => `Antalet pojkar är ${shift(t.g, t.p - t.g)}, och ${sum(t.g, t.p)}`,
  },
  åldrar: {
    'b+sum': (t) => sub(t.a + t.b, t.b),
    'diff+sum': (t) => `Vore Bo lika gammal som Anna skulle de tillsammans vara ${shift(t.a + t.b, t.a - t.b)} år, och ${div(2 * t.a, 2)}`,
    'b+future': (t) => {
      const y = t.a - 2 * t.b;
      return `Om ${y} år är Bo ${sum(t.b, y)} år och Anna ${mul(2, t.b + y)} år. Räkna tillbaka: ${sub(t.a + y, y)}`;
    },
  },
  rektangel: {
    'l+w': (t) => mul(t.w, t.l),
    'l+perim': (t) => `En lång och en kort sida är tillsammans halva omkretsen, ${div(2 * (t.l + t.w), 2)}. Den kortare sidan är ${sub(t.l + t.w, t.l)}, och arean ${mul(t.l, t.w)}`,
  },
  vinklar: {
    'ca+diff': (t) => {
      const c = 180 - t.a - t.b;
      const extra = t.b - t.a + (c - t.a);
      return `Jämför alla vinklar med A. Tre vinklar lika stora som A blir ${shift(180, -extra)}°, så A är ${div(3 * t.a, 3)}°. Vinkeln C är ${shift(t.a, c - t.a)}°`;
    },
  },
  andel: {
    'n+share': (t) => `${fmt(t.b / t.n)} · ${t.n} = ${t.b}`,
    'adults+diff': (t) => shift(t.n - t.b, t.b - (t.n - t.b)),
  },
  medelvärde: {
    'a+ratio': (t) => mul(t.b / t.a, t.a),
    'a+sumDiff': (t) => sub(t.a + t.b, t.a),
    'diff+mean': (t) => {
      const half = Math.abs(t.b - t.a) / 2;
      return `Proven ligger lika långt från medelvärdet, ${div(2 * half, 2)} poäng åt var sitt håll. Det andra provet: ${shift((t.a + t.b) / 2, t.b > t.a ? half : -half)}`;
    },
  },
  mynt: {
    'f+t': (t) => `5 · ${t.f} + 10 · ${t.t} = ${5 * t.f + 10 * t.t}`,
    'count+f': (t) => `Antalet tiokronor är ${sub(t.f + t.t, t.f)}, och 5 · ${t.f} + 10 · ${t.t} = ${5 * t.f + 10 * t.t}`,
    'diff+t': (t) => `Antalet femkronor är ${shift(t.t, t.f - t.t)}, och 5 · ${t.f} + 10 · ${t.t} = ${5 * t.f + 10 * t.t}`,
    'count+diff': (t) => {
      const [few, many, lo, hi] = t.f < t.t ? ['femkronor', 'tiokronor', t.f, t.t] : ['tiokronor', 'femkronor', t.t, t.f];
      return `Lägg undan de ${hi - lo} extra: ${sub(lo + hi, hi - lo)}. Hälften av dem är ${few}, ${div(2 * lo, 2)}, och antalet ${many} är ${sum(lo, hi - lo)}. Värdet är 5 · ${t.f} + 10 · ${t.t} = ${5 * t.f + 10 * t.t}`;
    },
  },
  biljetter: {
    'c+revDiff': (t) => `Barnbiljetterna gav ${mul(60, t.c)} kr och vuxenbiljetterna ${shift(60 * t.c, 120 * t.a - 60 * t.c)} kr. Det är ${div(120 * t.a, 120)} vuxenbiljetter, och ${sum(t.c, t.a)}`,
  },
  kulor: {
    'diff+p': (t) => {
      const [hi, lo] = t.b > t.r ? [t.b, t.r] : [t.r, t.b];
      const { den, unit } = share(t);
      return `Den ena färgen är ${hi / unit}/${den} av kulorna och den andra ${lo / unit}/${den}. Skillnaden, ${hi - lo} kulor, är alltså ${(hi - lo) / unit}/${den}. 1/${den} är ${div(hi - lo, (hi - lo) / unit)} kulor, och ${mul(den, unit)}`;
    },
    'b+p': (t) => {
      const { den, unit } = share(t);
      return `De blå är ${t.b / unit}/${den} av kulorna. 1/${den} är ${div(t.b, t.b / unit)} kulor, och ${mul(den, unit)}`;
    },
    'diff+r': (t) => `Antalet blå är ${shift(t.r, t.b - t.r)}, och ${sum(t.r, t.b)}`,
  },
  bok: {
    'diff+r': (t, x) => `${readNow(t, x)}${shift(t.r, t.l - t.r)}`,
    'n+r': (t, x) => `${readNow(t, x)}${sub(t.r + t.l, t.r)}`,
    'diff+n': (t) => `Lika många lästa som olästa sidor hade blivit ${shift(t.r + t.l, t.l - t.r)}, och ${div(2 * t.l, 2)}`,
  },
  temperatur: {
    'diff+e': (t) => sub(t.e, t.e - t.m),
  },
  fotboll: {
    'd+w': (t) => `3 · ${t.w} + ${t.d} = ${3 * t.w + t.d}`,
  },
  siffror: {
    'swap+t': (t, x) => `${swapped(t, x)}Entalssiffran är ${shift(t.t, t.u - t.t)}`,
    'swap+u': (t, x) => `${swapped(t, x)}Tiotalssiffran är ${shift(t.u, t.t - t.u)}`,
    't+u': (t) => `10 · ${t.t} + ${t.u} = ${10 * t.t + t.u}`,
  },
};

/** Minsta gemensamma del: hur många kulor en "del" är och hur många delar påsen har. */
function share(t: Vars): { den: number; unit: number } {
  let [a, b] = [t.r, t.b];
  while (b) [a, b] = [b, a % b];
  return { den: (t.r + t.b) / a, unit: a };
}
const readNow = (t: Vars, x: (k: string) => string) => (x('r').startsWith('Om ') ? `Hittills har hon läst ${sub(t.r + 15, 15)} sidor, och ` : '');
const swapped = (t: Vars, x: (k: string) => string) =>
  x('swap').startsWith('Om ') ? `När siffrorna byter plats ändras talet med 9 gånger skillnaden mellan dem, så skillnaden är ${div(9 * Math.abs(t.u - t.t), 9)}. ` : '';

export function howOne(name: string, s: Part, truth: Vars): string {
  const how = ONE[name]?.[s.kind];
  if (!how) throw new Error(`Uträkning saknas i nog-how.ts: ${name} ${s.kind} ("${s.text}")`);
  return how(truth, () => s.text);
}

export function howBoth(name: string, s1: Part, s2: Part, truth: Vars): string {
  const key = [s1.kind, s2.kind].sort().join('+');
  const how = BOTH[name]?.[key];
  if (!how) throw new Error(`Uträkning saknas i nog-how.ts: ${name} ${key} ("${s1.text}" och "${s2.text}")`);
  return how(truth, (k) => (s1.kind === k ? s1.text : s2.text));
}
