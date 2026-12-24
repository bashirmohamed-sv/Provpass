import type { Difficulty, McItem } from '../src/core/types';
import { createRng, fmt, frac, gcd, par, sortNumericOptions, sup } from './gen-helpers';

// XYZ – matematisk problemlösning. Varje mall räknar fram facit och bygger
// distraktorer av vanliga fel. Alla svar kontrolleras igen i build-content.

type Draft = Omit<McItem, 'id' | 'delprov'> & { check: () => boolean };

const rng = createRng(20261129);

/** Talalternativ: rätt värde + distraktorvärden, unika efter formatering, sorterade stigande. */
function numeric(correct: number, wrong: number[], show: (v: number) => string = (v) => fmt(v === correct ? v : Math.round(v * 100) / 100)) {
  const seen = new Set([show(correct)]);
  const vals = [correct];
  for (const w of wrong) {
    if (vals.length === 4) break;
    if (!Number.isFinite(w)) continue;
    const s = show(w);
    if (seen.has(s)) continue;
    seen.add(s);
    vals.push(w);
  }
  if (vals.length < 4) throw new Error(`XYZ: för få alternativ för ${correct}: ${wrong}`);
  const options = vals.map(show);
  return sortNumericOptions(options, 0, vals);
}

export function generateXyz(): Draft[] {
  const out: Draft[] = [];
  const add = (d: Difficulty, prompt: string, o: { options: string[]; answer: number }, explanation: string, tags: string[], check: () => boolean) =>
    out.push({ prompt, options: o.options, answer: o.answer, difficulty: d, explanation, tags, check });

  // 1. Rabatt baklänges
  for (const [p, price] of [[20, 800], [25, 600], [10, 450], [40, 720], [15, 340], [30, 420]] as const) {
    const orig = price / (1 - p / 100);
    add(3, `En jacka kostar ${fmt(price)} kr efter ${p} % rabatt. Vad var det ordinarie priset?`,
      numeric(orig, [price * (1 + p / 100), price + p * 10, orig + 100, orig - 50], (v) => `${fmt(Math.round(v))} kr`),
      `Priset efter rabatt är ${fmt(1 - p / 100)} av ordinarie pris: ${fmt(price)} / ${fmt(1 - p / 100)} = ${fmt(orig)} kr. Fällan är att lägga på ${p} % på ${fmt(price)} kr.`,
      ['procent', 'förändringsfaktor'], () => Math.abs(orig * (1 - p / 100) - price) < 1e-9);
  }

  // 2. Procentuell ökning
  for (const [a, b] of [[80, 100], [250, 300], [40, 50], [120, 150], [400, 460], [60, 69]] as const) {
    const pct = ((b - a) / a) * 100;
    add(2, `Ett pris höjs från ${fmt(a)} kr till ${fmt(b)} kr. Med hur många procent har priset höjts?`,
      numeric(pct, [((b - a) / b) * 100, b - a, pct + 5, pct * 2], (v) => `${fmt(v, 0)} %`),
      `Ökningen är ${fmt(b - a)} kr, räknat på det gamla priset: ${fmt(b - a)} / ${fmt(a)} = ${fmt(pct / 100)} = ${fmt(pct, 0)} %.`,
      ['procent'], () => Math.abs(a * (1 + pct / 100) - b) < 1e-9);
  }

  // 3. Linjär ekvation ax + b = c
  for (const [a, b, c] of [[3, 7, 22], [5, -4, 31], [4, 9, 1], [7, 3, 52], [6, -10, 20], [2, 15, 3]] as const) {
    const x = (c - b) / a;
    const bs = b < 0 ? `− ${fmt(-b)}` : `+ ${fmt(b)}`;
    add(1, `Lös ekvationen ${a}x ${bs} = ${fmt(c)}.`,
      numeric(x, [(c + b) / a, (c - b) * a, c / a - b, x + 1, x - 1]),
      `${b < 0 ? `Addera ${fmt(-b)} på båda sidor` : `Subtrahera ${fmt(b)} från båda sidor`}: ${a}x = ${fmt(c - b)}. Dela med ${a}: x = ${fmt(x)}.`,
      ['algebra', 'ekvationer'], () => Math.abs(a * x + b - c) < 1e-9);
  }

  // 4. x på båda sidor: ax + b = cx + d
  for (const [a, b, c, d] of [[5, 3, 2, 18], [7, -2, 3, 14], [4, 11, 6, 3], [9, 1, 4, 26], [3, 20, 8, -5]] as const) {
    const x = (d - b) / (a - c);
    const sb = b < 0 ? `− ${-b}` : `+ ${b}`;
    const sd = d < 0 ? `− ${-d}` : `+ ${d}`;
    add(2, `Lös ekvationen ${a}x ${sb} = ${c}x ${sd}.`,
      numeric(x, [(d + b) / (a - c), (d - b) / (a + c), -x, x + 2]),
      `Samla x på ena sidan: ${fmt(a - c)}x = ${fmt(d - b)}, så x = ${fmt(x)}.`,
      ['algebra', 'ekvationer'], () => Math.abs(a * x + b - (c * x + d)) < 1e-9);
  }

  // 5. Bråkaddition
  for (const [a, b, c, d] of [[1, 3, 1, 4], [2, 5, 1, 2], [3, 4, 1, 6], [5, 6, 2, 9], [1, 8, 3, 4]] as const) {
    const num = a * d + c * b;
    const den = b * d;
    const correct = frac(num, den);
    const wrongs = [frac(a + c, b + d), frac(a * c, b * d), frac(num + 1, den), frac(a + c, b * d), frac(num, den + 1)];
    const seen = new Set([correct]);
    const ds = wrongs.filter((w) => !seen.has(w) && (seen.add(w), true)).slice(0, 3);
    const opts = [correct, ...ds];
    const vals = opts.map((o) => { const [n, dd] = o.split('/').map(Number); return dd ? n / dd : n; });
    const sorted = sortNumericOptions(opts, 0, vals);
    add(2, `Vad är ${a}/${b} + ${c}/${d}?`, sorted,
      `Gemensam nämnare ${den}: ${a * d}/${den} + ${c * b}/${den} = ${num}/${den}${gcd(num, den) > 1 ? ` = ${correct}` : ''}. Fällan är att lägga ihop täljare och nämnare var för sig.`,
      ['bråk'], () => Math.abs(num / den - (a / b + c / d)) < 1e-12);
  }

  // 6. Saknat tal för givet medelvärde
  for (const [known, mean] of [[[4, 7, 10], 8], [[12, 15, 18, 20], 17], [[3, 9], 7], [[50, 60, 70], 65], [[1, 2, 3, 4], 4]] as const) {
    const n = known.length + 1;
    const sum = known.reduce((s, v) => s + v, 0);
    const x = mean * n - sum;
    add(2, `Medelvärdet av talen ${known.join(', ')} och x är ${mean}. Vad är x?`,
      numeric(x, [mean * known.length - sum, mean, x + n, x - 2, sum / known.length]),
      `${n} tal med medelvärdet ${mean} har summan ${mean * n}. De kända talen har summan ${sum}, så x = ${mean * n} − ${sum} = ${x}.`,
      ['medelvärde'], () => (sum + x) / n === mean);
  }

  // 7. Hastighet
  for (const [km, min] of [[30, 20], [45, 36], [12, 15], [150, 100], [9, 12]] as const) {
    const v = km / (min / 60);
    add(2, `En bil kör ${km} km på ${min} minuter. Vad är medelhastigheten?`,
      numeric(v, [km / min, (km * min) / 60, v / 2, v + 10, v * 1.5], (x) => `${fmt(x)} km/h`),
      `${min} minuter är ${frac(min, 60)} ${min > 60 ? 'timmar' : 'timme'}. ${km} / (${frac(min, 60)}) = ${fmt(v)} km/h.`,
      ['hastighet'], () => Math.abs(v * (min / 60) - km) < 1e-9);
  }

  // 8. Rektangel: omkrets och en sida ger arean
  for (const [p, s] of [[20, 4], [36, 10], [50, 5], [28, 6], [42, 9]] as const) {
    const other = p / 2 - s;
    const area = s * other;
    add(2, `En rektangel har omkretsen ${p} cm. En av sidorna är ${s} cm. Vad är rektangelns area?`,
      numeric(area, [s * (p - s), s * (p - 2 * s), (p / 4) ** 2, area + s, p * s / 4], (v) => `${fmt(v)} cm²`),
      `Den andra sidan är ${p}/2 − ${s} = ${other} cm. Arean är ${s} · ${other} = ${area} cm².`,
      ['geometri', 'area'], () => 2 * (s + other) === p && s * other === area);
  }

  // 9. Pythagoras
  for (const [a, b] of [[6, 8], [5, 12], [9, 12], [8, 15], [12, 16]] as const) {
    const c = Math.sqrt(a * a + b * b);
    add(2, `En rätvinklig triangel har kateterna ${a} cm och ${b} cm. Hur lång är hypotenusan?`,
      numeric(c, [a + b, c + 1, c - 2, Math.sqrt(b * b - a * a), (a + b) / 2], (v) => `${fmt(Math.round(v * 10) / 10)} cm`),
      `Pythagoras sats: c² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, så c = ${c} cm.`,
      ['geometri', 'pythagoras'], () => Number.isInteger(c));
  }

  // 10. Potensregler
  for (const [b, m, n, k] of [[2, 5, 3, 4], [3, 7, 2, 5], [5, 4, 4, 6], [2, 10, 6, 9], [10, 3, 5, 2]] as const) {
    const e = m + n - k;
    const po = numeric(e, [m * n - k, m + n + k, (m * n) / k, m - n + k, e + 1, e + 2, e + 3].filter(Number.isInteger));
    add(3, `Vad är ${b}${sup(m)} · ${b}${sup(n)} / ${b}${sup(k)}? Svara som en potens av ${b}.`,
      { options: po.options.map((x) => `${b}${sup(Number(x.replace('−', '-')))}`), answer: po.answer },
      `Vid multiplikation adderas exponenterna och vid division subtraheras de: ${m} + ${n} − ${k} = ${e}.`,
      ['potenser'], () => Math.abs(b ** m * b ** n / b ** k - b ** e) / b ** e < 1e-9);
  }

  // 11. Omvänd proportionalitet
  for (const [w, d, w2] of [[4, 6, 3], [6, 10, 5], [3, 8, 4], [10, 12, 8], [5, 9, 3]] as const) {
    const d2 = (w * d) / w2;
    add(3, `${w} personer målar ett hus på ${d} dagar. Hur många dagar tar det för ${w2} personer, om alla arbetar lika snabbt?`,
      numeric(d2, [(d * w2) / w, d + (w - w2), d - (w - w2), d2 + 2], (v) => `${fmt(Math.round(v * 100) / 100)} dagar`),
      `Arbetet är ${w} · ${d} = ${w * d} persondagar. Med ${w2} personer tar det ${w * d} / ${w2} = ${fmt(d2)} dagar.`,
      ['proportionalitet'], () => Math.abs(w2 * d2 - w * d) < 1e-9);
  }

  // 12. Sannolikhet
  for (const [r, b, g] of [[3, 5, 2], [4, 4, 2], [2, 7, 3], [6, 3, 1], [5, 10, 5]] as const) {
    const total = r + b + g;
    const correct = frac(r, total);
    const wrongs = [frac(r, b + g), frac(b, total), frac(1, 3), frac(r + 1, total), frac(g, total)];
    const opts = [correct];
    for (const w of wrongs) if (!opts.includes(w) && opts.length < 4) opts.push(w);
    const vals = opts.map((o) => { const [n, dd] = o.split('/').map(Number); return dd ? n / dd : n; });
    add(2, `En påse innehåller ${r} röda, ${b} blå och ${g} ${g === 1 ? 'grön kula' : 'gröna kulor'}. Du drar en kula utan att titta. Hur stor är sannolikheten att den är röd?`,
      sortNumericOptions(opts, 0, vals),
      `${r} av ${total} kulor är röda: ${r}/${total}${gcd(r, total) > 1 ? ` = ${correct}` : ''}.`,
      ['sannolikhet'], () => Math.abs(r / total - vals[0]) < 1e-12);
  }

  // 13. Andel: x är p % av vad?
  for (const [x, p] of [[30, 20], [45, 15], [18, 40], [72, 60], [12, 8]] as const) {
    const y = x / (p / 100);
    add(2, `${x} är ${p} % av ett tal. Vilket är talet?`,
      numeric(y, [x * (p / 100), x * p, y / 10, y + x, x + p]),
      `${p} % = ${fmt(p / 100)}. Talet är ${x} / ${fmt(p / 100)} = ${fmt(y)}.`,
      ['procent'], () => Math.abs(y * (p / 100) - x) < 1e-9);
  }

  // 14. Upprepad procentuell ökning
  for (const [k, p] of [[1000, 10], [5000, 20], [2000, 5], [800, 50]] as const) {
    const res = k * (1 + p / 100) ** 2;
    add(3, `Ett sparkonto med ${fmt(k)} kr växer med ${p} % per år. Hur mycket finns på kontot efter två år?`,
      numeric(res, [k * (1 + (2 * p) / 100), k + p * 20, res + k / 10, k * (1 + p / 100)], (v) => `${fmt(Math.round(v * 100) / 100)} kr`),
      `Varje år multipliceras beloppet med ${fmt(1 + p / 100)}: ${fmt(k)} · ${fmt(1 + p / 100)}² = ${fmt(res)} kr. Ränta på ränta ger mer än ${2 * p} % totalt.`,
      ['procent', 'förändringsfaktor'], () => Math.abs(res - k * (1 + p / 100) * (1 + p / 100)) < 1e-6);
  }

  // 15. Funktionsvärde
  for (const [a, b, x] of [[3, -2, 4], [-2, 7, 3], [5, 1, -2], [0.5, 4, 6], [-3, -1, -3]] as const) {
    const y = a * x + b;
    const sb = b < 0 ? `− ${fmt(-b)}` : `+ ${fmt(b)}`;
    add(1, `f(x) = ${fmt(a)}x ${sb}. Vad är f(${fmt(x)})?`,
      numeric(y, [a * x - b, a + x + b, a * (x + b), y + a, -y]),
      `Sätt in x = ${fmt(x)}: ${fmt(a)} · ${par(x)} ${sb} = ${fmt(y)}.`,
      ['funktioner'], () => Math.abs(a * x + b - y) < 1e-12);
  }

  // 16. Cirkelns area
  for (const d of [8, 10, 6, 14, 20]) {
    const r = d / 2;
    add(2, `En cirkel har diametern ${d} cm. Vad är cirkelns area?`,
      { ...(() => { const o = numeric(r * r, [d * d, d, 2 * r, r * r * 2]); return { options: o.options.map((v) => `${v}π cm²`), answer: o.answer }; })() },
      `Radien är ${r} cm. Arean är π · ${r}² = ${r * r}π cm². Fällan är att använda diametern i stället för radien.`,
      ['geometri', 'cirkel'], () => Math.abs(Math.PI * r * r - (Math.PI * d * d) / 4) < 1e-9);
  }

  // 17. Konjugatregeln utan räknare
  for (const [a, b] of [[51, 49], [102, 98], [35, 25], [71, 69], [1005, 995]] as const) {
    const v = a * a - b * b;
    add(3, `Vad är ${a}² − ${b}²?`,
      numeric(v, [(a - b) ** 2, a - b, v + 100, v / 2, (a + b) ** 2 / 10]),
      `Konjugatregeln: ${a}² − ${b}² = (${a} + ${b})(${a} − ${b}) = ${a + b} · ${a - b} = ${fmt(v)}.`,
      ['algebra', 'konjugatregeln'], () => v === (a + b) * (a - b));
  }

  // 18. Vinkelsumma i månghörning
  for (const n of [5, 6, 8, 10]) {
    const s = (n - 2) * 180;
    add(3, `Vad är vinkelsumman i en ${n}-hörning?`,
      numeric(s, [n * 180, (n - 1) * 180, 360, s / 2 + 180], (v) => `${fmt(v)}°`),
      `En n-hörning kan delas i n − 2 trianglar: (${n} − 2) · 180° = ${s}°.`,
      ['geometri', 'vinklar'], () => s === 180 * n - 360);
  }

  return out;
}

/**
 * Uppgifter som lades till 2026-12-02: ekvationssystem, viktat medelvärde, skala,
 * kombinatorik, olikheter och procentenheter. De läggs sist (efter generateXyz) så att
 * de äldre uppgifternas id:n inte ändras, och kommer med i dagens pussel från XYZ_EXTRA_SINCE.
 */
export const XYZ_EXTRA_SINCE = '2026-12-03';
export function generateXyzExtra(): Draft[] {
  const out: Draft[] = [];
  const add = (d: Difficulty, prompt: string, o: { options: string[]; answer: number }, explanation: string, tags: string[], check: () => boolean) =>
    out.push({ prompt, options: o.options, answer: o.answer, difficulty: d, explanation, tags, check, since: XYZ_EXTRA_SINCE });
  const signed = (n: number) => (n < 0 ? `− ${fmt(-n)}` : `+ ${fmt(n)}`);

  // 19. Ekvationssystem med summa och differens
  for (const [x, y] of [[7, 3], [12, 5], [9, -2], [15, 8]] as const) {
    const s = x + y;
    const d = x - y;
    add(2, `x + y = ${fmt(s)} och x − y = ${fmt(d)}. Vad är x?`,
      numeric(x, [y, s, d, s - d, x + 1]),
      `Addera ekvationerna: 2x = ${fmt(s)} + ${fmt(d)} = ${fmt(s + d)}, så x = ${fmt(x)}. (Då är y = ${fmt(y)}.)`,
      ['algebra', 'ekvationssystem'], () => x + y === s && x - y === d && (s + d) / 2 === x);
  }

  // 20. Ekvationssystem där en ekvation multipliceras först
  for (const [x, y] of [[4, 5], [6, 2], [3, 7]] as const) {
    const p = 2 * x + 3 * y;
    const q = x + y;
    add(3, `2x + 3y = ${p} och x + y = ${q}. Vad är y?`,
      numeric(y, [x, q, p - q, y + 1, 2 * y]),
      `Multiplicera den andra ekvationen med 2: 2x + 2y = ${2 * q}. Dra bort den från den första: y = ${p} − ${2 * q} = ${y}.`,
      ['algebra', 'ekvationssystem'], () => 2 * x + 3 * y === p && x + y === q && p - 2 * q === y);
  }

  // 21. Viktat medelvärde av två grupper
  for (const [a, p, b, q] of [[10, 20, 30, 24], [20, 30, 5, 40], [12, 15, 4, 11], [6, 50, 2, 90], [15, 8, 5, 12], [30, 70, 10, 90], [8, 4, 12, 9]] as const) {
    const mean = (a * p + b * q) / (a + b);
    const one = (v: number) => fmt(Math.round(v * 10) / 10);
    add(3, `I en grupp med ${a} elever är medelpoängen ${p}. I en annan grupp med ${b} elever är medelpoängen ${q}. Vad är medelpoängen för alla ${a + b} elever tillsammans?`,
      numeric(mean, [(p + q) / 2, (b * p + a * q) / (a + b), mean + 1, mean - 1], one),
      `Den första gruppen har ${a} · ${p} = ${a * p} poäng och den andra ${b} · ${q} = ${b * q} poäng. Totalt ${a * p + b * q} poäng på ${a + b} elever: ${a * p + b * q} / ${a + b} = ${fmt(mean)}. Fällan är att ta medelvärdet av ${p} och ${q}, fast grupperna är olika stora.`,
      ['medelvärde', 'viktat medelvärde'], () => Number.isInteger(mean) && Math.abs(mean * (a + b) - (a * p + b * q)) < 1e-9);
  }

  // 22. Skala på karta (längd)
  for (const [scale, cm] of [[50000, 4], [25000, 6], [100000, 3.5], [20000, 12], [200000, 7], [10000, 9]] as const) {
    const km = (scale * cm) / 100000;
    add(2, `På en karta i skala 1 : ${fmt(scale)} är avståndet mellan två gårdar ${fmt(cm)} cm. Hur långt är det i verkligheten?`,
      numeric(km, [km * 10, km / 10, km * 100, km / 100], (v) => `${fmt(v)} km`),
      `${fmt(cm)} cm på kartan är ${fmt(cm)} · ${fmt(scale)} = ${fmt(cm * scale)} cm i verkligheten. 1 km = 100 000 cm, så det blir ${fmt(km)} km.`,
      ['skala', 'enheter'], () => Math.abs((km * 100000) / scale - cm) < 1e-9);
  }

  // 23. Skala och area: arean skalas med skalan i kvadrat
  for (const [scale, w, h] of [[100, 3, 4], [50, 10, 6], [200, 2, 3], [100, 5, 2.5]] as const) {
    const realW = (w * scale) / 100; // meter
    const realH = (h * scale) / 100;
    const area = realW * realH;
    const linear = (w * h * scale) / 10000; // fel: arean skalad bara en gång
    add(4, `En ritning har skalan 1 : ${scale}. Ett rektangulärt rum är ${fmt(w)} cm × ${fmt(h)} cm på ritningen. Vilken area har rummet i verkligheten?`,
      numeric(area, [linear, area * 10, area / 10, area * 100], (v) => `${fmt(v)} m²`),
      `Räkna om sidorna först: ${fmt(w)} cm blir ${fmt(realW)} m och ${fmt(h)} cm blir ${fmt(realH)} m. Arean är ${fmt(realW)} · ${fmt(realH)} = ${fmt(area)} m². Fällan är att bara multiplicera arean med ${scale}; arean växer med ${scale}².`,
      ['geometri', 'skala', 'area'], () => Math.abs(area - (w * h * scale * scale) / 10000) < 1e-9 && Math.abs(area - linear) > 1e-9);
  }

  // 24. Kombinatorik: multiplikationsprincipen
  for (const [a, b, c] of [[3, 4, 2], [2, 5, 3], [4, 3, 5], [6, 2, 3]] as const) {
    const n = a * b * c;
    let count = 0;
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) count++;
    add(2, `En restaurang har ${a} förrätter, ${b} varmrätter och ${c} efterrätter. På hur många sätt kan man välja en förrätt, en varmrätt och en efterrätt?`,
      numeric(n, [a + b + c, a * b + c, (a + b) * c, 2 * n]),
      `Varje förrätt kan kombineras med varje varmrätt och varje efterrätt: ${a} · ${b} · ${c} = ${n} sätt. Fällan är att addera antalen.`,
      ['kombinatorik'], () => count === n);
  }

  // 25. Kombinatorik: par (handskakningar)
  for (const [i, n] of [5, 8, 10, 12].entries()) {
    const pairs = (n * (n - 1)) / 2;
    // Varannan uppgift får en mindre distraktor, så att rätt svar inte alltid står först.
    const wrong = i % 2 === 0 ? [n * (n - 1), n * n, (n * (n + 1)) / 2] : [n * (n - 1), n - 1, (n * (n + 1)) / 2];
    let count = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) count++;
    add(3, `${n} personer ses på ett möte. Alla skakar hand en gång med var och en av de andra. Hur många handskakningar blir det?`,
      numeric(pairs, wrong),
      `Varje person skakar hand med ${n - 1} andra: ${n} · ${n - 1} = ${n * (n - 1)}. Men då räknas varje handskakning två gånger, så det blir ${n * (n - 1)} / 2 = ${pairs}.`,
      ['kombinatorik'], () => count === pairs);
  }

  // Heltalslösningar räknas ut genom att prova alla heltal, oberoende av formeln.
  const ints = Array.from({ length: 201 }, (_, i) => i - 100);

  // 26. Olikhet: största heltal
  for (const [a, b, c] of [[3, 4, 20], [5, -2, 23], [2, 7, 18], [4, 1, 29]] as const) {
    const bound = (c - b) / a;
    const ans = Number.isInteger(bound) ? bound - 1 : Math.floor(bound);
    const exact = Number.isInteger(bound) ? fmt(bound) : `${frac(c - b, a)} ${Number.isInteger(bound * 100) ? '=' : '≈'} ${fmt(Math.round(bound * 100) / 100)}`;
    add(2, `Vilket är det största heltal x som uppfyller ${a}x ${signed(b)} < ${c}?`,
      numeric(ans, [ans + 1, ans - 1, c - b, ans + 2]),
      `${a}x < ${c} ${signed(-b)} = ${c - b}, så x < ${exact}. Det största heltalet som är mindre än det är ${fmt(ans)}.${Number.isInteger(bound) ? ` Fällan är att svara ${fmt(bound)}: ${a} · ${fmt(bound)} ${signed(b)} = ${c}, och det är inte mindre än ${c}.` : ''}`,
      ['algebra', 'olikheter'], () => Math.max(...ints.filter((x) => a * x + b < c)) === ans);
  }

  // 27. Olikhet med negativ koefficient: tecknet vänds
  for (const [c, a, b] of [[12, 3, 3], [20, 4, 6], [5, 2, 13]] as const) {
    const bound = (c - b) / a; // c − ax < b  ⇔  x > (c − b)/a
    const ans = Number.isInteger(bound) ? bound + 1 : Math.ceil(bound);
    const flipped = Number.isInteger(bound) ? bound - 1 : Math.floor(bound);
    add(4, `Vilket är det minsta heltal x som uppfyller ${c} − ${a}x < ${b}?`,
      numeric(ans, [flipped, -ans, ans + 1, bound, ans - 2]),
      `Flytta över: −${a}x < ${fmt(b - c)}. Dela med −${a} och vänd olikhetstecknet: x > ${fmt(bound)}. Det minsta heltalet som är större än det är ${fmt(ans)}. Fällan är att glömma att vända tecknet.`,
      ['algebra', 'olikheter'], () => Math.min(...ints.filter((x) => c - a * x < b)) === ans);
  }

  // 28. Procent och procentenheter
  for (const [p1, p2] of [[10, 15], [25, 30], [8, 10], [40, 42], [12, 15], [60, 75]] as const) {
    const pct = ((p2 - p1) / p1) * 100;
    add(3, `Andelen elever som cyklar till skolan ökade från ${p1} % till ${p2} %. Med hur många procent ökade andelen?`,
      numeric(pct, [p2 - p1, ((p2 - p1) / p2) * 100, pct * 2, pct + 10], (v) => `${fmt(v, 0)} %`),
      `Andelen ökade med ${p2 - p1} procentenheter. Räknat på den gamla andelen är det ${p2 - p1} / ${p1} = ${fmt(pct / 100)} = ${fmt(pct)} %. Fällan är att svara ${p2 - p1} %.`,
      ['procent', 'procentenheter'], () => Number.isInteger(pct) && Math.abs(p1 * (1 + pct / 100) - p2) < 1e-9);
  }

  return out;
}

/**
 * Tredje omgången (2026-12-19): arbete tillsammans, blandningar, åldrar, kvadreringsregler,
 * talföljder, andel av andel, avstånd och lutning i koordinatsystem, vinklar i likbent
 * triangel, sänkning följd av höjning och volym i liter. Läggs sist så att äldre id:n
 * och gamla dagspussel inte ändras. Varje kontroll räknar på ett annat sätt än formeln.
 */
export const XYZ_EXTRA2_SINCE = '2026-12-20';
export function generateXyzExtra2(): Draft[] {
  const out: Draft[] = [];
  const add = (d: Difficulty, prompt: string, o: { options: string[]; answer: number }, explanation: string, tags: string[], check: () => boolean) =>
    out.push({ prompt, options: o.options, answer: o.answer, difficulty: d, explanation, tags, check, since: XYZ_EXTRA2_SINCE });
  const signed = (n: number) => (n < 0 ? `− ${fmt(-n)}` : `+ ${fmt(n)}`);
  const fracOptions = (correct: string, wrongs: string[]) => {
    const opts = [correct];
    for (const w of wrongs) if (!opts.includes(w) && opts.length < 4) opts.push(w);
    if (opts.length < 4) throw new Error(`XYZ: för få bråkalternativ för ${correct}`);
    const vals = opts.map((o) => { const [n, dd] = o.replace('−', '-').split('/').map(Number); return dd ? n / dd : n; });
    return sortNumericOptions(opts, 0, vals);
  };

  // 29. Arbete tillsammans: två pumpar tömmer en bassäng
  for (const [i, [a, b]] of ([[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30]] as const).entries()) {
    const t = (a * b) / (a + b);
    // Kontroll: simulera minut för minut hur stor del som är tömd.
    const minutes = Math.round(t * 60);
    let done = 0;
    for (let m = 0; m < minutes; m++) done += 1 / (a * 60) + 1 / (b * 60);
    add(3, `En pump tömmer en bassäng på ${a} timmar. En annan pump tömmer samma bassäng på ${b} timmar. Hur lång tid tar det om båda pumparna arbetar samtidigt?`,
      numeric(t, i % 2 === 0 ? [(a + b) / 2, a + b, a / 2, t + 1] : [(a + b) / 2, b - a, a + b, t + 1], (v) => `${fmt(v)} timmar`),
      `Den första pumpen tömmer 1/${a} av bassängen per timme och den andra 1/${b}. Tillsammans 1/${a} + 1/${b} = ${frac(a + b, a * b)} per timme, så hela bassängen tar ${fmt(t)} timmar. Fällan är att ta medelvärdet; två pumpar måste gå fortare än den snabbaste ensam.`,
      ['proportionalitet', 'arbete tillsammans'], () => Number.isInteger(t) && Math.abs(done - 1) < 1e-9 && t < a);
  }

  // 30. Blandning: halt i en blandad lösning
  for (const [x, p, y, q] of [[2, 10, 3, 20], [1, 40, 4, 15], [3, 30, 1, 50], [4, 5, 6, 25], [5, 12, 15, 32], [6, 20, 2, 60]] as const) {
    const mix = (x * p + y * q) / (x + y);
    add(3, `${x} liter sockerlösning med ${p} % socker blandas med ${y} liter sockerlösning med ${q} % socker. Hur många procent socker har blandningen?`,
      numeric(mix, [(p + q) / 2, p + q, (y * p + x * q) / (x + y), mix + 5], (v) => `${fmt(v)} %`),
      `Sockret är ${fmt(x * p / 100)} + ${fmt(y * q / 100)} = ${fmt((x * p + y * q) / 100)} liter i ${x + y} liter: ${fmt((x * p + y * q) / 100)} / ${x + y} = ${fmt(mix / 100)} = ${fmt(mix)} %. Fällan är att ta medelvärdet av ${p} % och ${q} % fast mängderna är olika.`,
      ['procent', 'blandning', 'viktat medelvärde'], () => Number.isInteger(mix) && Math.abs((x + y) * mix - (x * p + y * q)) < 1e-9);
  }

  // 31. Åldersproblem: m gånger så gammal nu, n gånger så gammal om k år
  for (const [i, [m, n, k]] of ([[4, 2, 14], [5, 3, 10], [5, 3, 8], [4, 3, 4], [3, 2, 12]] as const).entries()) {
    const child = (k * (n - 1)) / (m - n);
    const parent = m * child;
    // Kontroll: pröva alla åldrar 1–100 och kräv exakt en lösning.
    const sols = Array.from({ length: 100 }, (_, i) => i + 1).filter((c) => m * c + k === n * (c + k));
    add(3, `Lisa är ${m} gånger så gammal som sin dotter. Om ${k} år är Lisa ${n} gånger så gammal som dottern. Hur gammal är dottern nu?`,
      numeric(child, i % 2 === 0 ? [parent, child - 2, child + k, k, child * 2] : [parent, child + k, child * 2, k, child + 1]),
      `Kalla dotterns ålder x. Då gäller ${m}x + ${k} = ${n}(x + ${k}), alltså ${m - n === 1 ? '' : `${m - n}x = ${n * k - k} och `}x = ${fmt(child)}. Kontroll: ${fmt(parent)} + ${k} = ${fmt(parent + k)} och ${n} · ${fmt(child + k)} = ${fmt(n * (child + k))}.`,
      ['algebra', 'ekvationer', 'ålder'], () => sols.length === 1 && sols[0] === child);
  }

  // 32. Kvadreringsregler: (x + a)² − (x − a)²
  for (const [i, a] of [3, 5, 2, 7].entries()) {
    const coef = 4 * a;
    // Varannan uppgift har "0" (allt tar ut varandra) i stället för det längsta felsvaret.
    const opts = [`${coef}x`, `${2 * a}x`, `${2 * a * a}`, i % 2 === 0 ? `${coef}x + ${2 * a * a}` : '0'];
    const order = [...opts].sort((s, t) => s.length - t.length || s.localeCompare(t));
    add(3, `Förenkla (x + ${a})² − (x − ${a})².`,
      { options: order, answer: order.indexOf(`${coef}x`) },
      `(x + ${a})² = x² + ${2 * a}x + ${a * a} och (x − ${a})² = x² − ${2 * a}x + ${a * a}. Skillnaden är ${2 * a}x − (−${2 * a}x) = ${coef}x. Fällan är att glömma dubbla produkten.`,
      ['algebra', 'kvadreringsregler'],
      () => [-3, 0, 1, 2.5, 10].every((x) => Math.abs((x + a) ** 2 - (x - a) ** 2 - coef * x) < 1e-9)
        && opts.slice(1).every((w) => [1, 2].some((x) => Math.abs(evalLinear(w, x) - coef * x) > 1e-9)));
  }

  // 33. Aritmetisk talföljd: det n:te talet
  for (const [a, d, n] of [[5, 4, 20], [3, 7, 15], [100, -6, 12], [2, 9, 30], [-8, 5, 25]] as const) {
    const term = a + (n - 1) * d;
    let v = a;
    for (let i = 1; i < n; i++) v += d;
    add(2, `En talföljd börjar ${fmt(a)}, ${fmt(a + d)}, ${fmt(a + 2 * d)}, ${fmt(a + 3 * d)}, … och ändras med lika mycket varje gång. Vilket är det ${n}:e talet?`,
      numeric(term, [a + n * d, n * d, a + (n - 2) * d, term + a]),
      `Från första talet tar man ${n - 1} steg om ${fmt(d)}: ${fmt(a)} ${signed((n - 1) * d)} = ${fmt(term)}. Fällan är att ta ${n} steg.`,
      ['talföljder'], () => v === term);
  }

  // 34. Andel av en andel
  for (const [a, b, c, d] of [[3, 5, 2, 3], [3, 4, 1, 6], [2, 5, 3, 4], [5, 8, 2, 5], [4, 7, 1, 2]] as const) {
    const correct = frac(a * c, b * d);
    add(3, `${a}/${b} av eleverna i en skola åker buss. Av dem som åker buss har ${c}/${d} månadskort. Hur stor andel av alla elever åker buss och har månadskort?`,
      fracOptions(correct, [frac(c, d), frac(a, b), frac(a + c, b + d), frac(a * d, b * c)]),
      `Andel av andel multipliceras: ${a}/${b} · ${c}/${d} = ${a * c}/${b * d}${gcd(a * c, b * d) > 1 ? ` = ${correct}` : ''}.`,
      ['bråk', 'andel'], () => {
        // Kontroll: räkna på en skola med b · d · 10 elever.
        const total = b * d * 10;
        const buss = (total * a) / b;
        const kort = (buss * c) / d;
        return Math.abs(kort / total - (a * c) / (b * d)) < 1e-12;
      });
  }

  // 35. Avstånd mellan två punkter i ett koordinatsystem
  for (const [i, [x1, y1, dx, dy]] of ([[1, 2, 6, 8], [-2, 3, 5, 12], [0, -4, 9, 12], [3, 1, 8, 15], [-5, -1, 12, 9]] as const).entries()) {
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    add(3, `Hur långt är det mellan punkterna (${fmt(x1)}, ${fmt(y1)}) och (${fmt(x2)}, ${fmt(y2)}) i ett koordinatsystem?`,
      numeric(dist, i % 2 === 0 ? [dx + dy, dist - 2, dx * dx + dy * dy] : [dx + dy, dx * dx + dy * dy, dist + 2]),
      `Skillnaden i x är ${dx} och i y ${dy}. Pythagoras sats: ${dx}² + ${dy}² = ${dx * dx + dy * dy}, så avståndet är ${dist}. Fällan är att lägga ihop ${dx} och ${dy}, eller att glömma roten.`,
      ['geometri', 'koordinatsystem', 'pythagoras'], () => Number.isInteger(dist) && (x2 - x1) ** 2 + (y2 - y1) ** 2 === dist * dist);
  }

  // 36. Lutning för en rät linje genom två punkter
  for (const [x1, y1, x2, y2] of [[1, 3, 4, 9], [2, 7, 6, -1], [-1, 4, 3, 6], [0, 5, 5, -10], [2, 1, 8, -3]] as const) {
    const k = (y2 - y1) / (x2 - x1);
    const kInv = (x2 - x1) / (y2 - y1);
    add(3, `En rät linje går genom punkterna (${fmt(x1)}, ${fmt(y1)}) och (${fmt(x2)}, ${fmt(y2)}). Vad är linjens lutning (k-värde)?`,
      fracOptions(frac(y2 - y1, x2 - x1), [frac(x2 - x1, y2 - y1), frac(y1 - y2, x2 - x1), frac(y2 + y1, x2 + x1), frac(x1 - x2, y2 - y1)]),
      `k = (y₂ − y₁) / (x₂ − x₁) = (${fmt(y2)} − ${par(y1)}) / (${fmt(x2)} − ${par(x1)}) = ${fmt(y2 - y1)} / ${fmt(x2 - x1)} = ${frac(y2 - y1, x2 - x1)}. Fällan är att dela x-skillnaden med y-skillnaden (${frac(x2 - x1, y2 - y1)}).`,
      ['funktioner', 'räta linjen'], () => Math.abs(y1 + k * (x2 - x1) - y2) < 1e-9 && Math.abs(k - 1 / kInv) < 1e-12);
  }

  // 37. Likbent triangel: basvinklarna
  for (const top of [40, 70, 100, 24, 130]) {
    const base = (180 - top) / 2;
    add(2, `I en likbent triangel är vinkeln mellan de två lika långa sidorna ${top}°. Hur stor är var och en av de andra två vinklarna?`,
      numeric(base, [180 - top, top, top / 2, base + 10], (v) => `${fmt(v)}°`),
      `Vinkelsumman i en triangel är 180°. De två basvinklarna är lika stora: (180° − ${top}°) / 2 = ${fmt(base)}°.`,
      ['geometri', 'vinklar'], () => top + 2 * base === 180);
  }

  // 38. Sänkning följd av lika stor höjning
  for (const [i, [price, p]] of ([[500, 20], [1000, 10], [800, 50], [200, 30], [2000, 40]] as const).entries()) {
    const after = price * (1 - p / 100) * (1 + p / 100);
    add(4, `En vara kostar ${fmt(price)} kr. Priset sänks med ${p} % och höjs sedan med ${p} %. Vad kostar varan nu?`,
      numeric(after, i % 2 === 0 ? [price, price * (1 - p / 100), price + (p * p * price) / 10000] : [price, price * (1 - p / 100), after - price / 10], (v) => `${fmt(v)} kr`),
      `Efter sänkningen kostar varan ${fmt(price)} · ${fmt(1 - p / 100)} = ${fmt(price * (1 - p / 100))} kr. Höjningen räknas på det lägre priset: ${fmt(price * (1 - p / 100))} · ${fmt(1 + p / 100)} = ${fmt(after)} kr. Fällan är att tro att priset blir som förut.`,
      ['procent', 'förändringsfaktor'], () => {
        let v = price;
        v -= (v * p) / 100;
        v += (v * p) / 100;
        return Math.abs(v - after) < 1e-9 && after < price;
      });
  }

  // 39. Volym i liter
  for (const [i, [l, w, h]] of ([[50, 30, 40], [80, 40, 50], [60, 25, 30], [120, 50, 40], [40, 40, 25]] as const).entries()) {
    const cm3 = l * w * h;
    const liter = cm3 / 1000;
    add(2, `Ett akvarium är ${l} cm långt, ${w} cm brett och ${h} cm högt. Hur många liter rymmer det?`,
      numeric(liter, i % 2 === 0 ? [liter * 10, liter / 10, liter * 100] : [liter / 10, liter / 100, liter / 1000], (v) => `${fmt(v)} liter`),
      `Volymen är ${l} · ${w} · ${h} = ${fmt(cm3)} cm³. En liter är 1 dm³ = 1 000 cm³, så det blir ${fmt(cm3)} / 1 000 = ${fmt(liter)} liter.`,
      ['geometri', 'volym', 'enheter'], () => Math.abs((l / 10) * (w / 10) * (h / 10) - liter) < 1e-9);
  }

  return out;
}

/** Räknar ut ett enkelt uttryck som "12x", "18" eller "12x + 18" för ett givet x (bara för kontroller). */
function evalLinear(expr: string, x: number): number {
  return expr.split('+').reduce((s, part) => {
    const t = part.trim();
    return s + (t.endsWith('x') ? Number(t.slice(0, -1)) * x : Number(t));
  }, 0);
}
