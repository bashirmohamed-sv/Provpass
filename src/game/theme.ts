// Färger för hela appen (webb och Expo). Se docs/DESIGN.md.
// Ändra aldrig en färg utan att köra `npm test`: kontrasttestet underkänner
// textpar under 4,5:1 och grafik under 3:1 (WCAG 2.2), i både ljust och mörkt läge.

export interface Palette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  /** Mjuka skiljelinjer (dekor, inte gränsen på något man trycker på). */
  line: string;
  /** Kant på det man kan trycka på. */
  border: string;
  accent: string;
  onAccent: string;
  onAccentMuted: string;
  accentText: string;
  accentSoft: string;
  goodText: string;
  goodFill: string;
  goodSoft: string;
  bad: string;
  badSoft: string;
  slow: string;
  miss: string;
  warn: string;
  track: string;
  star: string;
  dailyDone: string;
  onDailyDone: string;
  series: [string, string, string];
}

export const LIGHT: Palette = {
  bg: '#F6F4EF',
  surface: '#FFFFFF',
  ink: '#1C1B1A',
  muted: '#5E5A54',
  line: '#E4E0D8',
  border: '#8F897F',
  accent: '#2B55E0',
  onAccent: '#FFFFFF',
  onAccentMuted: '#E3E9FF',
  accentText: '#2449C7',
  accentSoft: '#E6ECFD',
  goodText: '#1A7F45',
  goodFill: '#1E8E4F',
  goodSoft: '#E3F4EA',
  bad: '#B3261E',
  badSoft: '#FBE6E6',
  slow: '#B26A00',
  miss: '#6B6760',
  warn: '#B45309',
  track: '#E4E0D8',
  star: '#A87700',
  dailyDone: '#1C1B1A',
  onDailyDone: '#FFFFFF',
  series: ['#2B55E0', '#C2410C', '#15803D'],
};

export const DARK: Palette = {
  bg: '#141413',
  surface: '#201F1D',
  ink: '#F2F0EB',
  muted: '#B3ADA4',
  line: '#34322F',
  border: '#7A746B',
  accent: '#3B5BDB',
  onAccent: '#FFFFFF',
  onAccentMuted: '#E3E9FF',
  accentText: '#9DB2FF',
  accentSoft: '#1E2645',
  goodText: '#5CCB8A',
  goodFill: '#2E9E5B',
  goodSoft: '#16331F',
  bad: '#FF8A80',
  badSoft: '#3B1C1A',
  slow: '#D9952B',
  miss: '#A39D93',
  warn: '#F2A33A',
  track: '#3A3835',
  star: '#F2B01E',
  dailyDone: '#2A2926',
  onDailyDone: '#F2F0EB',
  series: ['#7C9BFF', '#F08A4B', '#4FC27F'],
};

type Key = Exclude<keyof Palette, 'series'>;

/** Färgpar som måste uppfylla kontrastkraven: [förgrund, bakgrund, minsta kontrast]. */
export const CONTRAST_PAIRS: Array<[Key | `series${0 | 1 | 2}`, Key, number]> = [
  ['ink', 'bg', 4.5], ['ink', 'surface', 4.5], ['muted', 'bg', 4.5], ['muted', 'surface', 4.5],
  ['accentText', 'bg', 4.5], ['accentText', 'surface', 4.5], ['accentText', 'accentSoft', 4.5],
  ['onAccent', 'accent', 4.5], ['onAccentMuted', 'accent', 4.5],
  ['goodText', 'bg', 4.5], ['goodText', 'surface', 4.5], ['bad', 'bg', 4.5], ['bad', 'surface', 4.5],
  ['ink', 'goodSoft', 4.5], ['ink', 'badSoft', 4.5], ['ink', 'accentSoft', 4.5],
  ['onDailyDone', 'dailyDone', 4.5],
  ['border', 'surface', 3], ['goodFill', 'bg', 3], ['slow', 'bg', 3], ['miss', 'bg', 3],
  ['warn', 'track', 3], ['star', 'bg', 3], ['onAccent', 'goodFill', 3],
  ['series0', 'surface', 4.5], ['series1', 'surface', 4.5], ['series2', 'surface', 4.5],
];

export function colorOf(p: Palette, key: Key | `series${0 | 1 | 2}`): string {
  if (key.startsWith('series')) return p.series[Number(key.slice(6)) as 0 | 1 | 2];
  return p[key as Key];
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => channel(parseInt(h.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Kontrast enligt WCAG, t.ex. 4.5 för 4,5:1. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** CSS-variabler för webbversionen, så att CSS och app delar samma färger. */
export function cssVariables(p: Palette): string {
  const kebab = (k: string) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
  return Object.entries(p)
    .flatMap(([k, v]) => (Array.isArray(v) ? v.map((c, i) => `--series-${i + 1}: ${c};`) : [`--${kebab(k)}: ${v};`]))
    .join(' ');
}
