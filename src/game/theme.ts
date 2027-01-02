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
  /** Kant på stora kort. I mörkt läge bärs korten av ytan, så kanten är dämpad. */
  cardLine: string;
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
  /** Knappen på det orange kortet (dagens pass, planens start). */
  playButton: string;
  onPlayButton: string;
  /** Kortet "Prova på" med figuren. I mörkt läge är accenten samma orange som figuren, så kortet får en annan färg. */
  trial: string;
  onTrial: string;
  trialButton: string;
  onTrialButton: string;
  /** Tomma klyftor i apelsinen. */
  slice: string;
  /** Färgerna på serier i diagram, i fast ordning. De två sista används bara i diagram där namnet står bredvid. */
  series: [string, string, string, string, string];
}

export const LIGHT: Palette = {
  bg: '#FFF6E6',
  surface: '#FFFFFF',
  ink: '#2A2320',
  muted: '#6B5D50',
  line: '#F0E0C4',
  border: '#A08A68',
  cardLine: '#A08A68',
  accent: '#B85200',
  onAccent: '#FFFFFF',
  onAccentMuted: '#FFF3E4',
  accentText: '#A84A00',
  accentSoft: '#FFEDD6',
  goodText: '#19763F',
  goodFill: '#1E8E4F',
  goodSoft: '#E3F4EA',
  bad: '#B3261E',
  badSoft: '#FBE6E6',
  slow: '#2B62C4',
  miss: '#6B6760',
  warn: '#B3261E',
  track: '#F0E0C4',
  star: '#A87700',
  dailyDone: '#2A2320',
  onDailyDone: '#FFFFFF',
  playButton: '#FFFFFF',
  onPlayButton: '#A84A00',
  trial: '#B85200',
  onTrial: '#FFFFFF',
  trialButton: '#FFFFFF',
  onTrialButton: '#A84A00',
  slice: '#F0DDBD',
  series: ['#2B55E0', '#C2410C', '#15803D', '#B0267F', '#0E8AA8'],
};

/** Mörkt läge: plommonlila kväll med lysande apelsin. Lila gör att figuren och knapparna syns tydligt utan att allt blir brunt. */
export const DARK: Palette = {
  bg: '#1E1630',
  surface: '#2B2143',
  ink: '#FCF3E7',
  muted: '#BFB3D1',
  line: '#3F335D',
  border: '#8B7BB0',
  cardLine: '#4A3C6B',
  accent: '#FF9B3D',
  onAccent: '#2A1436',
  onAccentMuted: '#3D2140',
  accentText: '#FFB56B',
  accentSoft: '#48304A',
  goodText: '#6BDCA2',
  goodFill: '#4CC98A',
  goodSoft: '#1F4043',
  bad: '#FF8F87',
  badSoft: '#4B2440',
  slow: '#8FB4FF',
  miss: '#A99DBD',
  warn: '#FF8F87',
  track: '#43375F',
  star: '#FFC24B',
  dailyDone: '#3A2E59',
  onDailyDone: '#FCF3E7',
  playButton: '#1E1630',
  onPlayButton: '#FCF3E7',
  trial: '#2B2143',
  onTrial: '#FCF3E7',
  trialButton: '#FF9B3D',
  onTrialButton: '#2A1436',
  slice: '#4A3C6B',
  series: ['#8FA8FF', '#FF9F5F', '#5FD39A', '#D65DB1', '#7FE3F5'],
};

type Key = Exclude<keyof Palette, 'series'>;
type SeriesKey = `series${0 | 1 | 2 | 3 | 4}`;

/** Färgpar som måste uppfylla kontrastkraven: [förgrund, bakgrund, minsta kontrast]. */
export const CONTRAST_PAIRS: Array<[Key | SeriesKey, Key, number]> = [
  ['ink', 'bg', 4.5], ['ink', 'surface', 4.5], ['muted', 'bg', 4.5], ['muted', 'surface', 4.5],
  ['accentText', 'bg', 4.5], ['accentText', 'surface', 4.5], ['accentText', 'accentSoft', 4.5],
  ['onAccent', 'accent', 4.5], ['onAccentMuted', 'accent', 4.5],
  ['goodText', 'bg', 4.5], ['goodText', 'surface', 4.5], ['bad', 'bg', 4.5], ['bad', 'surface', 4.5],
  ['ink', 'goodSoft', 4.5], ['ink', 'badSoft', 4.5], ['ink', 'accentSoft', 4.5],
  ['onDailyDone', 'dailyDone', 4.5], ['onPlayButton', 'playButton', 4.5], ['onTrial', 'trial', 4.5], ['onTrialButton', 'trialButton', 4.5],
  ['playButton', 'accent', 3], ['trialButton', 'trial', 3],
  ['border', 'surface', 3], ['goodFill', 'bg', 3], ['slow', 'bg', 3], ['miss', 'bg', 3],
  ['warn', 'track', 3], ['star', 'bg', 3], ['onAccent', 'goodFill', 3],
  ['series0', 'surface', 4.5], ['series1', 'surface', 4.5], ['series2', 'surface', 4.5], ['series3', 'surface', 3], ['series4', 'surface', 3],
];

export function colorOf(p: Palette, key: Key | SeriesKey): string {
  if (key.startsWith('series')) return p.series[Number(key.slice(6)) as 0 | 1 | 2 | 3 | 4];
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
