import type { Difficulty, McItem } from '../src/core/types';
import { createRng, fmt, frac, gcd, sortNumericOptions } from './gen-helpers';

// XYZ – matematisk problemlösning. Varje mall räknar fram facit och bygger
// distraktorer av vanliga fel. Alla svar kontrolleras igen i build-content.

type Draft = Omit<McItem, 'id' | 'delprov'> & { check: () => boolean };

const rng = createRng(20261129);

/** Talalternativ: rätt värde + distraktorvärden, unika efter formatering, sorterade stigande. */
function numeric(correct: number, wrong: number[], show: (v: number) => string = (v) => fmt(v)) {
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
      `Flytta över ${fmt(b)}: ${a}x = ${fmt(c - b)}. Dela med ${a}: x = ${fmt(x)}.`,
      ['algebra', 'ekvationer'], () => Math.abs(a * x + b - c) < 1e-9);
  }

  // 4. x på båda sidor: ax + b = cx + d
  for (const [a, b, c, d] of [[5, 3, 2, 18], [7, -2, 3, 14], [4, 11, 6, 3], [9, 1, 4, 26], [3, 20, 8, -5]] as const) {
    const x = (d - b) / (a - c);
    const sb = b < 0 ? `− ${-b}` : `+ ${b}`;
    const sd = d < 0 ? `− ${-d}` : `+ ${d}`;
    add(2, `Lös ekvationen ${a}x ${sb} = ${c}x ${sd}.`,
      numeric(x, [(d + b) / (a - c), (d - b) / (a + c), -x, x + 2]),
      `Samla x på ena sidan: ${a - c}x = ${d - b}, så x = ${fmt(x)}.`,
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
    add(2, `En cyklist färdas ${km} km på ${min} minuter. Vad är medelhastigheten?`,
      numeric(v, [km / min, (km * min) / 60, v / 2, v + 10, v * 1.5], (x) => `${fmt(x)} km/h`),
      `${min} minuter är ${fmt(min / 60)} timme. ${km} / ${fmt(min / 60)} = ${fmt(v)} km/h.`,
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
    const po = numeric(e, [m * n - k, m + n + k, (m * n) / k, m - n + k, e + 1]);
    add(3, `Vad är ${b}^${m} · ${b}^${n} / ${b}^${k}? Svara som en potens av ${b}.`,
      { options: po.options.map((x) => `${b}^${x}`), answer: po.answer },
      `Vid multiplikation adderas exponenterna och vid division subtraheras de: ${m} + ${n} − ${k} = ${e}.`,
      ['potenser'], () => Math.abs(b ** m * b ** n / b ** k - b ** e) / b ** e < 1e-9);
  }

  // 11. Omvänd proportionalitet
  for (const [w, d, w2] of [[4, 6, 3], [6, 10, 5], [3, 8, 4], [10, 12, 8], [5, 9, 3]] as const) {
    const d2 = (w * d) / w2;
    add(3, `${w} personer målar ett hus på ${d} dagar. Hur många dagar tar det för ${w2} personer, om alla arbetar lika snabbt?`,
      numeric(d2, [(d * w2) / w, d + (w - w2), d - (w - w2), d2 + 2], (v) => `${fmt(v)} dagar`),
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
    add(2, `En påse innehåller ${r} röda, ${b} blå och ${g} gröna kulor. Du drar en kula utan att titta. Hur stor är sannolikheten att den är röd?`,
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
      `Sätt in x = ${fmt(x)}: ${fmt(a)} · ${fmt(x)} ${sb} = ${fmt(y)}.`,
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
