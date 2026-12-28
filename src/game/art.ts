// Klyftan (figuren) och apelsinen. Ritade som former, så att hemsidan, spelet och appen visar exakt samma bild.
// Regler för när figuren får synas: docs/DESIGN.md.

export type Mood = 'glad' | 'fundersam' | 'oj' | 'sover' | 'pekar';
/** En form. Färgen 'ink' byts mot textfärgen (armar och ben) och 'empty' mot färgen på tomma klyftor, så att bilden passar i mörkt läge. */
export interface Shape { d: string; fill?: string; stroke?: string; width?: number }
export interface Picture { width: number; height: number; transform: string; shapes: Shape[]; label: string }

const RIND = '#F28C1B';
const PITH = '#FFF6E6';
const FLESH = '#FFC46B';
const FACE = '#2A2320';
const LEAF = '#3F9A56';
/** Tom klyfta. Byts mot palettens `slice`, så att den inte lyser i mörkt läge. */
const EMPTY = 'empty';

const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const EYES: Record<Exclude<Mood, 'pekar'>, Shape[]> = {
  glad: [
    { d: circle(-24, 6, 15), fill: '#FFFFFF' }, { d: circle(20, 6, 15), fill: '#FFFFFF' },
    { d: circle(-20, 7, 7.5), fill: FACE }, { d: circle(24, 7, 7.5), fill: FACE },
    { d: circle(-17, 4, 2.4), fill: '#FFFFFF' }, { d: circle(27, 4, 2.4), fill: '#FFFFFF' },
  ],
  fundersam: [
    { d: circle(-24, 6, 15), fill: '#FFFFFF' }, { d: circle(20, 6, 15), fill: '#FFFFFF' },
    { d: circle(-19, -1, 7.5), fill: FACE }, { d: circle(25, -1, 7.5), fill: FACE },
    { d: 'M8 -20q12 -9 25 -3', stroke: FACE, width: 5 },
  ],
  oj: [
    { d: circle(-24, 4, 18), fill: '#FFFFFF' }, { d: circle(20, 4, 18), fill: '#FFFFFF' },
    { d: circle(-24, 4, 6), fill: FACE }, { d: circle(20, 4, 6), fill: FACE },
  ],
  sover: [{ d: 'M-37 6q13 11 26 0M7 6q13 11 26 0', stroke: FACE, width: 5 }],
};

const MOUTH: Record<Exclude<Mood, 'pekar'>, Shape[]> = {
  glad: [{ d: 'M-20 30q18 24 38 0z', fill: FACE }, { d: 'M-10 39q8 7 18 0q-9 -5 -18 0', fill: '#E5533D' }],
  fundersam: [{ d: 'M-10 36q10 -6 20 1', stroke: FACE, width: 5 }],
  oj: [{ d: circle(-2, 39, 8.5), fill: FACE }],
  sover: [
    { d: 'M-9 33q8 7 16 0', stroke: FACE, width: 4.5 },
    { d: 'M94 -76h18l-18 22h18M118 -104h13l-13 16h13', stroke: RIND, width: 6 },
  ],
};

const BODY: Shape[] = [
  { d: 'M-118 -34Q0 -78 118 -34Q112 92 0 96Q-112 92 -118 -34Z', fill: RIND },
  { d: 'M-102 -26Q0 -62 102 -26Q95 76 0 80Q-95 76 -102 -26Z', fill: PITH },
  { d: 'M-92 -18Q0 -50 92 -18Q84 66 0 70Q-84 66 -92 -18Z', fill: FLESH },
  { d: 'M-62 -18l-6 24M58 -20l8 24M-60 40l8 10M56 42l-7 10', stroke: PITH, width: 4 },
  { d: 'M4 -58q-4 -22 10 -34', stroke: 'ink', width: 6 },
  { d: 'M14 -90q30 -20 48 2q-26 18 -48 -2z', fill: LEAF },
];

/** Klyftan. Bilden är 290 × 246 enheter. */
export function mascot(mood: Mood = 'glad'): Picture {
  // 'pekar': samma glada ansikte, men högra armen pekar nedåt mot det man ska göra.
  const arm = mood === 'pekar' ? 'M102 22q42 18 34 74M136 96l-13 -13M136 96l11 -15' : mood === 'glad' || mood === 'oj' ? 'M104 6q34 -4 38 -50' : 'M100 22q30 10 22 40';
  const face = mood === 'pekar' ? 'glad' : mood;
  return {
    width: 290,
    height: 246,
    transform: 'translate(134 122) rotate(-8)',
    label: 'Klyftan, en apelsinklyfta med ansikte',
    shapes: [
      { d: 'M-34 78v34h-16M30 78v34h16', stroke: 'ink', width: 8 },
      { d: `M-88 14q-28 12 -24 42${arm}`, stroke: 'ink', width: 8 },
      ...BODY,
      ...EYES[face],
      ...MOUTH[face],
    ],
  };
}

/** En liten hel apelsin och en stängd låda, till lektionen i Jämför storlekar. */
export function fruit(): Picture {
  return { width: 40, height: 40, transform: '', label: '', shapes: [{ d: circle(20, 20, 18), fill: RIND }, { d: circle(14, 13, 4), fill: FLESH }] };
}
export function box(): Picture {
  return { width: 80, height: 68, transform: '', label: 'En stängd låda', shapes: [{ d: 'M6 20h68v44H6z', fill: '#C98B4A' }, { d: 'M2 6h76v16H2z', fill: '#A86E33' }, { d: 'M34 6h12v28H34z', fill: '#FFE3B8' }] };
}

/** Bara kroppen och ansiktet, utan armar och ben: loggan bredvid namnet och flikikonen. */
export function mascotHead(): Picture {
  return { width: 260, height: 220, transform: 'translate(130 116) rotate(-8)', label: '', shapes: [...BODY.map((s) => (s.stroke === 'ink' ? { ...s, stroke: '#5B4A3E' } : s)), ...EYES.glad, ...MOUTH.glad] };
}

/** Apelsinen med åtta klyftor, en för varje del av provet i samma ordning som DELPROV. */
export function orange(filled: readonly boolean[]): Picture {
  const shapes: Shape[] = [{ d: circle(100, 100, 98), fill: RIND }, { d: circle(100, 100, 88), fill: PITH }];
  for (let i = 0; i < 8; i++) {
    const a = ((-90 + i * 45 + 4) * Math.PI) / 180;
    const b = ((-90 + (i + 1) * 45 - 4) * Math.PI) / 180;
    const m = (a + b) / 2;
    const at = (r: number, v: number) => `${(100 + r * Math.cos(v)).toFixed(1)} ${(100 + r * Math.sin(v)).toFixed(1)}`;
    const color = filled[i] ? RIND : EMPTY;
    shapes.push({ d: `M${at(11, m)}L${at(80, a)}A80 80 0 0 1 ${at(80, b)}Z`, fill: color, stroke: color, width: 5 });
  }
  const n = filled.filter(Boolean).length;
  return { width: 200, height: 200, transform: '', label: `Apelsin med ${n} av 8 klyftor fyllda`, shapes };
}

/** Tom klyfta på webben. Reservfärgen gäller bilder utan sidans färger. */
export const WEB_SLICE = 'var(--slice, #F0DDBD)';

/** Bilden som SVG-text, för sidor utan React. ink = färgen på armar och ben, t.ex. 'var(--ink)'. */
export function pictureSvg(p: Picture, size: { width: number }, ink: string, attrs = ''): string {
  const h = Math.round((size.width * p.height) / p.width);
  const label = p.label ? `role="img" aria-label="${p.label}"` : 'aria-hidden="true"';
  const body = p.shapes
    .map((s) => `<path d="${s.d}" fill="${s.fill === EMPTY ? WEB_SLICE : s.fill ?? 'none'}"${s.stroke ? ` stroke="${s.stroke === 'ink' ? ink : s.stroke === EMPTY ? WEB_SLICE : s.stroke}" stroke-width="${s.width}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.width}" height="${h}" viewBox="0 0 ${p.width} ${p.height}" ${label}${attrs}><g${p.transform ? ` transform="${p.transform}"` : ''}>${body}</g></svg>`;
}
