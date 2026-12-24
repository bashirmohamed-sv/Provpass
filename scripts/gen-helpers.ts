import { createRng, shuffle, type Rng } from '../src/core/random';

export { createRng, shuffle, type Rng };

/** Svensk talformatering: decimalkomma, mellanslag som tusentalsavgränsare, minustecken. */
export function fmt(n: number, decimals?: number): string {
  const v = decimals === undefined ? Math.round(n * 1e6) / 1e6 : Number(n.toFixed(decimals));
  const [int, dec] = Math.abs(v).toString().split('.');
  const grouped = int.length > 4 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : int;
  return (v < 0 ? '−' : '') + grouped + (dec ? ',' + dec : '');
}

/** Som fmt, men negativa tal får parentes, t.ex. i "5 · (−2)" och "3 − (−1)". */
export function par(n: number): string {
  return n < 0 ? `(${fmt(n)})` : fmt(n);
}

/** Upphöjda siffror: sup(12) = "¹²", sup(-1) = "⁻¹". */
export function sup(n: number): string {
  return String(n).replace(/-/g, '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]);
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Förkortat bråk som text, t.ex. "3/4". Heltal skrivs utan nämnare. */
export function frac(num: number, den: number): string {
  if (den < 0) [num, den] = [-num, -den];
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  return d === 1 ? fmt(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
}

/**
 * Bygger fyra (eller fler) unika svarsalternativ med det rätta på en slumpad plats.
 * Distraktorer som råkar vara lika med det rätta svaret eller med varandra tas bort,
 * och reservvärden fylls på. Kastar fel om det inte går, så att mallfel upptäcks.
 */
export function buildOptions(
  correct: string,
  distractors: string[],
  rng: Rng,
  count = 4,
  fallback: string[] = [],
): { options: string[]; answer: number } {
  const seen = new Set([norm(correct)]);
  const picked: string[] = [];
  for (const d of [...distractors, ...fallback]) {
    if (picked.length >= count - 1) break;
    const k = norm(d);
    if (seen.has(k)) continue;
    seen.add(k);
    picked.push(d);
  }
  if (picked.length < count - 1) throw new Error(`För få unika alternativ för "${correct}": ${distractors.join(', ')}`);
  const options = shuffle([correct, ...picked], rng);
  return { options, answer: options.indexOf(correct) };
}

function norm(s: string): string {
  return s.replace(/\s+/g, ' ').trim().toLowerCase();
}

/** Sorterar talalternativ i stigande ordning (som på provet) och returnerar nytt facit. */
export function sortNumericOptions(options: string[], answer: number, values: number[]): { options: string[]; answer: number } {
  const correct = options[answer];
  const order = options.map((o, i) => ({ o, v: values[i] })).sort((a, b) => a.v - b.v);
  const sorted = order.map((x) => x.o);
  return { options: sorted, answer: sorted.indexOf(correct) };
}
