import { mapClass, mapClassLabels, mapRegions, type ChartSpec, type MapSpec } from '../core';
import { contrast, DARK, LIGHT, type Palette } from './theme';

// Ritar stapel- och linjediagram som enkla former (rektanglar, linjer, text).
// Webben ritar formerna som SVG och appen med react-native-svg, så diagrammen
// ser likadana ut överallt. Tabeller ritas inte här utan som vanliga tabeller.

export type Shape =
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill: string; /** Rundning i hörnen, standard 2. Kartrutor har 0. */ rx?: number }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: string; width: number; dash?: boolean }
  | { t: 'path'; points: [number, number][]; stroke: string; width: number }
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string }
  | { t: 'text'; x: number; y: number; text: string; size: number; fill: string; anchor: 'start' | 'middle' | 'end'; bold?: boolean };

/** Minsta textstorlek i diagram (designregel: minst 12 px). Diagrammet ritas i ungefär naturlig storlek på mobil. */
export const CHART_FONT = 12;

/** Höjdskillnad i px mellan två punkter då linjen är så brant att den skär genom värdeetiketten. */
const STEEP = 18;

export interface Layout {
  width: number;
  height: number;
  shapes: Shape[];
  legend: { name: string; color: string }[];
  /** Text för skärmläsare när bilden inte räcker, t.ex. kartans värden. */
  description?: string;
}

function niceStep(range: number, target = 5): number {
  const raw = range / target;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

export function formatNumber(v: number): string {
  const s = String(Math.round(v * 100) / 100).replace('.', ',');
  return v < 0 ? '−' + s.slice(1) : s;
}

export function layoutChart(c: Exclude<ChartSpec, { kind: 'table' }>, palette: Palette = LIGHT, width = 340, height = 260): Layout {
  return c.kind === 'map' ? layoutMap(c, palette, width, height) : layoutXY(c, palette, width, height);
}

// ---------- Kartor ----------

function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Blandar två färger: t = 0 ger a, t = 1 ger b. */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [hex(a), hex(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/**
 * Andel blått i varje färgklass, från svag till stark. Valda så att texten har minst 4,5:1 i kontrast
 * och att närliggande klasser skiljer sig (testas i game.test.ts). I mörkt läge går det inte att
 * gå lika långt mot blått utan att texten blir svårläst.
 */
export const MAP_SHADES = { light: [0.12, 0.35, 0.6, 1], dark: [0.1, 0.28, 0.46, 0.65] };

/** Klassfärgerna och den textfärg som syns bäst på var och en. */
export function mapFills(p: Palette): { fill: string; text: string }[] {
  const shades = p.surface === DARK.surface ? MAP_SHADES.dark : MAP_SHADES.light;
  return shades.map((t) => {
    // series[0] är accentblå i ljust läge och en ljusare blå i mörkt, så klasserna syns tydligt i båda.
    const fill = mix(p.surface, p.series[0], t);
    const text = contrast(p.ink, fill) >= contrast(p.onAccent, fill) ? p.ink : p.onAccent;
    return { fill, text };
  });
}

function layoutMap(m: MapSpec, palette: Palette, width: number, height: number): Layout {
  const shapes: Shape[] = [];
  const rows = m.grid.length;
  const cols = Math.max(...m.grid.map((r) => r.length));
  const size = Math.floor(Math.min(width / cols, height / rows));
  const ox = Math.round((width - size * cols) / 2);
  const oy = Math.round((height - size * rows) / 2);
  const fills = mapFills(palette);
  const regions = mapRegions(m);
  const key = (c: number, r: number) => (r >= 0 && r < rows && c >= 0 && c < (m.grid[r]?.length ?? 0) ? m.grid[r][c] : '.');

  // Rutorna, något överlappande så att inga glipor syns.
  for (const reg of regions) {
    const { fill } = fills[mapClass(m, reg.value)];
    for (const [c, r] of reg.cells) shapes.push({ t: 'rect', x: ox + c * size, y: oy + r * size, w: size + 0.5, h: size + 0.5, fill, rx: 0 });
  }
  // Gränser: tunn linje mellan kommuner, tjock mot havet.
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = key(c, r);
      if (k === '.') continue;
      const edges: [number, number, number, number, string][] = [
        [c, r, c + 1, r, key(c, r - 1)],
        [c, r + 1, c + 1, r + 1, key(c, r + 1)],
        [c, r, c, r + 1, key(c - 1, r)],
        [c + 1, r, c + 1, r + 1, key(c + 1, r)],
      ];
      for (const [x1, y1, x2, y2, other] of edges) {
        if (other === k) continue;
        // Inre gränser ritas bara en gång (från regionen med lägst nyckel).
        if (other !== '.' && other < k) continue;
        shapes.push({ t: 'line', x1: ox + x1 * size, y1: oy + y1 * size, x2: ox + x2 * size, y2: oy + y2 * size, stroke: palette.ink, width: other === '.' ? 2 : 1.2 });
      }
    }
  }
  // Namn och värde mitt i varje kommun.
  for (const reg of regions) {
    const { text } = fills[mapClass(m, reg.value)];
    const x = ox + reg.label.x * size;
    const y = oy + reg.label.y * size;
    shapes.push({ t: 'text', x, y: y - 2, text: reg.name, size: CHART_FONT, fill: text, anchor: 'middle', bold: true });
    shapes.push({ t: 'text', x, y: y + CHART_FONT + 1, text: formatNumber(reg.value), size: CHART_FONT, fill: text, anchor: 'middle' });
  }
  const labels = mapClassLabels(m);
  const description = regions.map((r) => `${r.name} ${formatNumber(r.value)}, gränsar till ${r.neighbors.map((k) => regions.find((x) => x.key === k)!.name).join(', ')}`).join('. ');
  return { width, height, shapes, legend: labels.map((name, i) => ({ name, color: fills[i].fill })), description };
}

// ---------- Stapel- och linjediagram ----------

function layoutXY(c: Exclude<ChartSpec, { kind: 'table' } | { kind: 'map' }>, palette: Palette, width: number, height: number): Layout {
  const shapes: Shape[] = [];
  const INK = palette.ink;
  const MUTED = palette.muted;
  const GRID = palette.line;
  const SERIES_COLORS = palette.series;
  const all = c.series.flatMap((s) => s.values);
  const rawMin = Math.min(0, ...all);
  const rawMax = Math.max(...all);
  const step = niceStep(rawMax - rawMin || 1);
  const min = Math.floor(rawMin / step) * step;
  const max = Math.ceil(rawMax / step) * step + (c.kind === 'bar' ? step * 0.25 : step * 0.15);

  const left = 38;
  const right = 8;
  const top = 14;
  const bottom = 28;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const y = (v: number) => top + plotH - ((v - min) / (max - min)) * plotH;

  // Rutnät och värden på y-axeln.
  for (let v = min; v <= max + 1e-9; v += step) {
    const yy = y(v);
    shapes.push({ t: 'line', x1: left, y1: yy, x2: width - right, y2: yy, stroke: v === 0 ? MUTED : GRID, width: v === 0 ? 1 : 0.8 });
    shapes.push({ t: 'text', x: left - 5, y: yy + 4, text: formatNumber(v), size: CHART_FONT, fill: MUTED, anchor: 'end' });
  }

  const n = c.categories.length;
  const band = plotW / n;
  const cx = (i: number) => left + band * i + band / 2;
  c.categories.forEach((cat, i) => {
    shapes.push({ t: 'text', x: cx(i), y: height - 8, text: cat, size: CHART_FONT, fill: INK, anchor: 'middle' });
  });

  if (c.kind === 'bar') {
    const k = c.series.length;
    const groupW = band * 0.72;
    const barW = groupW / k;
    c.series.forEach((s, si) => {
      s.values.forEach((v, i) => {
        const x = cx(i) - groupW / 2 + si * barW;
        const y0 = y(Math.max(0, v));
        const h = Math.abs(y(v) - y(0));
        shapes.push({ t: 'rect', x: x + 1, y: y0, w: barW - 2, h, fill: SERIES_COLORS[si] });
        shapes.push({ t: 'text', x: x + barW / 2, y: (v >= 0 ? y0 : y0 + h) + (v >= 0 ? -4 : 14), text: formatNumber(v), size: CHART_FONT, fill: INK, anchor: 'middle', bold: true });
      });
    });
  } else {
    c.series.forEach((s, si) => {
      const pts = s.values.map((v, i) => [cx(i), y(v)] as [number, number]);
      shapes.push({ t: 'path', points: pts, stroke: SERIES_COLORS[si], width: 2.2 });
      pts.forEach(([px, py]) => shapes.push({ t: 'circle', cx: px, cy: py, r: 3, fill: SERIES_COLORS[si] }));
    });
    // Värdeetiketter: vid varje punkt hamnar den högsta serien ovanför och den lägsta under,
    // så att etiketterna inte krockar när linjerna ligger nära varandra.
    for (let i = 0; i < n; i++) {
      const order = c.series.map((s, si) => ({ si, v: s.values[i] })).sort((a, b) => b.v - a.v);
      order.forEach(({ si, v }, rank) => {
        const py = y(v);
        let dy = -8;
        let dx = 0;
        if (order.length > 1 && rank === order.length - 1) dy = 17;
        else if (rank > 0) { dx = 0; dy = 17; }
        if (order.length === 3 && rank === 1) {
          // Mellersta serien: etiketten hamnar på den sida där det är längst till nästa linje.
          const above = py - y(order[0].v);
          const below = y(order[2].v) - py;
          dy = above >= below ? -8 : 17;
        }
        // En ensam brant linje skär annars genom etiketten: flytta den bort från linjen.
        if (order.length === 1) {
          const vals = c.series[si].values;
          const fromAbove = i > 0 && py - y(vals[i - 1]) > STEEP;
          const toAbove = i < n - 1 && py - y(vals[i + 1]) > STEEP;
          if (fromAbove && !toAbove) dx = 8;
          else if (toAbove && !fromAbove) dx = -8;
        }
        shapes.push({ t: 'text', x: cx(i) + dx, y: py + dy, text: formatNumber(v), size: CHART_FONT, fill: SERIES_COLORS[si], anchor: 'middle', bold: true });
      });
    }
  }

  // Skärmläsare får samma värden som syns i diagrammet.
  const description = c.series
    .map((s) => `${c.series.length > 1 ? `${s.name}: ` : ''}${s.values.map((v, i) => `${c.categories[i]} ${formatNumber(v)}`).join(', ')}`)
    .join('. ');
  return { width, height, shapes, description, legend: c.series.length > 1 ? c.series.map((s, i) => ({ name: s.name, color: SERIES_COLORS[i] })) : [] };
}
