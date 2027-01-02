import { mapClass, mapClassLabels, mapRegions, type ChartSpec, type MapSpec, type XyChart } from '../core';
import { contrast, DARK, LIGHT, type Palette } from './theme';

// Ritar stapel- och linjediagram som enkla former (rektanglar, linjer, text).
// Webben ritar formerna som SVG och appen med react-native-svg, så diagrammen
// ser likadana ut överallt. Tabeller ritas inte här utan som vanliga tabeller.

export type Shape =
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill: string; /** Rundning i hörnen, standard 2. Kartrutor har 0. */ rx?: number }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: string; width: number; dash?: boolean }
  | { t: 'path'; points: [number, number][]; stroke: string; width: number }
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string }
  /** Fylld yta, till exempel en tårtbit. */
  | { t: 'area'; points: [number, number][]; fill: string; stroke: string }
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

/** Diagram som ritas. Tabeller är vanliga tabeller, och 'multi' ritas ett diagram i taget. */
export type DrawnChart = Exclude<ChartSpec, { kind: 'table' } | { kind: 'grid' } | { kind: 'multi' }>;

export function layoutChart(c: DrawnChart, palette: Palette = LIGHT, width = 340, height = 260): Layout {
  switch (c.kind) {
    case 'map': return layoutMap(c, palette, width, height);
    case 'range': return layoutRange(c, palette, width);
    case 'pie': return layoutPie(c, palette, width);
    case 'stacked': return layoutPlain(c, palette, width, 300);
    default: return c.labels === false ? layoutPlain(c, palette, width, 300) : layoutXY(c, palette, width, height);
  }
}

/** En ruta i en tabell: tomt visas som ett streck, klockslag och annan text som den är. */
export function cellText(v: number | string | null): string {
  return v === null ? '–' : typeof v === 'string' ? v : groupDigits(v);
}

/** Ungefärlig bredd på en text i 12 px (0,55 × storleken per tecken). */
const textWidth = (t: string) => t.length * CHART_FONT * 0.55;

/** Sprider ut etiketter i höjdled så att de inte krockar, utan att byta ordning. */
function spread(ys: number[], gap: number, lo: number, hi: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let k = 1; k < order.length; k++) order[k].y = Math.max(order[k].y, order[k - 1].y + gap);
  const over = order.length ? order[order.length - 1].y - hi : 0;
  if (over > 0) {
    order[order.length - 1].y = hi;
    for (let k = order.length - 2; k >= 0; k--) order[k].y = Math.min(order[k].y, order[k + 1].y - gap);
  }
  if (order.length && order[0].y < lo) {
    order[0].y = lo;
    for (let k = 1; k < order.length; k++) order[k].y = Math.max(order[k].y, order[k - 1].y + gap);
  }
  const out: number[] = [];
  for (const o of order) out[o.i] = o.y;
  return out;
}

// ---------- Diagram som läses av mot linjerna, som på provet ----------

/**
 * Staplar på varandra, och linjer och staplar utan siffror. Seriernas namn står till höger om den sista
 * stapeln eller punkten, så att man slipper para ihop färger med en förklaring bredvid.
 */
function layoutPlain(c: XyChart, palette: Palette, width: number, height: number): Layout {
  const shapes: Shape[] = [];
  const stacked = c.kind === 'stacked';
  const named = c.kind !== 'bar' && c.series.length > 1;
  const n = c.categories.length;
  const sums = c.categories.map((_, i) => c.series.reduce((s, x) => s + x.values[i], 0));
  const all = stacked ? sums : c.series.flatMap((s) => s.values);
  const rawMin = Math.min(0, ...all);
  const rawMax = Math.max(0, ...all);
  const step = c.step ?? niceStep(rawMax - rawMin || 1);
  const tick = c.minor ?? step;
  const min = Math.floor(rawMin / tick) * tick;
  const max = Math.ceil(rawMax / tick) * tick;

  const left = 38;
  const right = named ? Math.ceil(Math.max(...c.series.map((s) => textWidth(s.name)))) + 16 : 8;
  const top = 12;
  const bottom = 28;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const y = (v: number) => top + plotH - ((v - min) / (max - min)) * plotH;

  for (let k = Math.round(min / tick); k * tick <= max + 1e-9; k++) {
    const v = k * tick;
    const main = Math.abs(v / step - Math.round(v / step)) < 1e-9;
    const yy = y(v);
    shapes.push({ t: 'line', x1: left, y1: yy, x2: width - right, y2: yy, stroke: v === 0 ? palette.muted : palette.line, width: v === 0 ? 1.2 : main ? 1.1 : 0.6 });
    if (main) shapes.push({ t: 'text', x: left - 5, y: yy + 4, text: formatNumber(v), size: CHART_FONT, fill: palette.muted, anchor: 'end' });
  }

  const band = plotW / n;
  const cx = (i: number) => left + band * i + band / 2;
  // Många år: skriv bara ut vartannat eller vart tredje, räknat från det sista.
  const every = Math.max(1, Math.ceil((Math.max(...c.categories.map(textWidth)) + 5) / band));
  c.categories.forEach((cat, i) => {
    if ((n - 1 - i) % every === 0) shapes.push({ t: 'text', x: cx(i), y: height - 8, text: cat, size: CHART_FONT, fill: palette.ink, anchor: 'middle' });
    if (every > 1) shapes.push({ t: 'line', x1: cx(i), y1: height - bottom, x2: cx(i), y2: height - bottom + 4, stroke: palette.muted, width: 1 });
  });

  const ends: number[] = [];
  if (stacked) {
    const w = Math.min(band * 0.66, 46);
    const base = c.categories.map(() => 0);
    c.series.forEach((s, si) => {
      s.values.forEach((v, i) => {
        const y1 = y(base[i] + v);
        const y0 = y(base[i]);
        // En tunn springa mellan delarna gör gränsen tydlig även utan färg.
        if (v > 0) shapes.push({ t: 'rect', x: cx(i) - w / 2, y: y1 + 0.75, w, h: Math.max(1, y0 - y1 - 1.5), fill: palette.series[si], rx: 1 });
        if (i === n - 1) ends[si] = (y0 + y1) / 2;
        base[i] += v;
      });
    });
  } else if (c.kind === 'line') {
    c.series.forEach((s, si) => {
      const pts = s.values.map((v, i) => [cx(i), y(v)] as [number, number]);
      shapes.push({ t: 'path', points: pts, stroke: palette.series[si], width: 2.2 });
      pts.forEach(([px, py]) => shapes.push({ t: 'circle', cx: px, cy: py, r: 2.6, fill: palette.series[si] }));
      ends[si] = pts[n - 1][1];
    });
  } else {
    const groupW = band * 0.72;
    const barW = groupW / c.series.length;
    c.series.forEach((s, si) => s.values.forEach((v, i) => {
      shapes.push({ t: 'rect', x: cx(i) - groupW / 2 + si * barW + 1, y: y(Math.max(0, v)), w: barW - 2, h: Math.max(1, Math.abs(y(v) - y(0))), fill: palette.series[si] });
    }));
  }

  if (named) {
    const from = stacked ? cx(n - 1) + Math.min(band * 0.66, 46) / 2 + 2 : cx(n - 1) + 4;
    const x = width - right + 10;
    const ys = spread(ends, CHART_FONT + 2, top + 4, height - bottom - 2);
    c.series.forEach((s, si) => {
      shapes.push({ t: 'line', x1: from, y1: ends[si], x2: x - 3, y2: ys[si], stroke: palette.series[si], width: 1.4 });
      shapes.push({ t: 'text', x, y: ys[si] + 4, text: s.name, size: CHART_FONT, fill: palette.ink, anchor: 'start', bold: true });
    });
  }
  return {
    width, height, shapes, description: describe(c),
    legend: c.series.length > 1 && !named ? c.series.map((s, i) => ({ name: s.name, color: palette.series[i] })) : [],
  };
}

/** Lägsta och högsta värdet som en linje och medelvärdet som en punkt, en rad per plats. */
function layoutRange(c: Extract<ChartSpec, { kind: 'range' }>, palette: Palette, width: number): Layout {
  const shapes: Shape[] = [];
  const row = 27;
  const top = 8;
  const bottom = 26;
  const height = top + c.rows.length * row + bottom;
  const left = Math.ceil(Math.max(...c.rows.map((r) => textWidth(r.label)))) + 12;
  const min = Math.floor(Math.min(...c.rows.map((r) => r.low)) / c.step) * c.step;
  const max = Math.ceil(Math.max(...c.rows.map((r) => r.high)) / c.step) * c.step;
  const right = 22;
  const x = (v: number) => left + ((v - min) / (max - min)) * (width - left - right);
  const labels = (max - min) / c.step;
  const every = Math.max(1, Math.ceil((textWidth(groupDigits(max)) + 6) / ((width - left - right) / labels)));
  for (let k = 0; k <= labels; k++) {
    const v = min + k * c.step;
    shapes.push({ t: 'line', x1: x(v), y1: top, x2: x(v), y2: height - bottom, stroke: palette.line, width: k % every === 0 ? 1.1 : 0.6 });
    if (k % every === 0) shapes.push({ t: 'text', x: x(v), y: height - 8, text: groupDigits(v), size: CHART_FONT, fill: palette.muted, anchor: 'middle' });
  }
  c.rows.forEach((r, i) => {
    const cy = top + i * row + row / 2;
    shapes.push({ t: 'text', x: left - 8, y: cy + 4, text: r.label, size: CHART_FONT, fill: palette.ink, anchor: 'end' });
    shapes.push({ t: 'line', x1: x(r.low), y1: cy, x2: x(r.high), y2: cy, stroke: palette.series[0], width: 3 });
    for (const v of [r.low, r.high]) shapes.push({ t: 'line', x1: x(v), y1: cy - 6, x2: x(v), y2: cy + 6, stroke: palette.series[0], width: 2.4 });
    shapes.push({ t: 'circle', cx: x(r.mid), cy, r: 5, fill: palette.series[1] });
  });
  const description = c.rows.map((r) => `${r.label}: ${c.names[0].toLowerCase()} ${groupDigits(r.low)}, ${c.names[1].toLowerCase()} ${groupDigits(r.mid)}, ${c.names[2].toLowerCase()} ${groupDigits(r.high)}`).join('. ');
  return { width, height, shapes, description, legend: [{ name: `${c.names[0]}–${c.names[2].toLowerCase()}`, color: palette.series[0] }, { name: c.names[1], color: palette.series[1] }] };
}

/** Tal med mellanslag som tusentalsavgränsare: 12 000. */
export function groupDigits(v: number): string {
  return formatNumber(v).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
}

/** Cirkeldiagram med namn och andel bredvid varje bit. */
function layoutPie(c: Extract<ChartSpec, { kind: 'pie' }>, palette: Palette, width: number): Layout {
  const shapes: Shape[] = [];
  const height = 210;
  const [ox, oy, r] = [width / 2, height / 2, 78];
  const total = c.slices.reduce((s, x) => s + x.value, 0);
  const at = (share: number, radius: number): [number, number] => [ox + radius * Math.sin(2 * Math.PI * share), oy - radius * Math.cos(2 * Math.PI * share)];
  let from = 0;
  c.slices.forEach((s, i) => {
    const to = from + s.value / total;
    const steps = Math.max(2, Math.ceil((to - from) * 120));
    const arc = Array.from({ length: steps + 1 }, (_, k) => at(from + ((to - from) * k) / steps, r));
    shapes.push({ t: 'area', points: [[ox, oy], ...arc], fill: palette.series[i], stroke: palette.surface });
    const mid = (from + to) / 2;
    const [lx, ly] = at(mid, r + 12);
    const side = mid < 0.5 ? 'start' : 'end';
    shapes.push({ t: 'text', x: lx, y: ly + 4, text: `${s.name} ${formatNumber(s.value)} %`, size: CHART_FONT, fill: palette.ink, anchor: side, bold: true });
    from = to;
  });
  return { width, height, shapes, legend: [], description: c.slices.map((s) => `${s.name} ${formatNumber(s.value)} procent`).join(', ') };
}

/** Samma värden som i diagrammet, för skärmläsare. */
function describe(c: XyChart): string {
  return c.series
    .map((s) => `${c.series.length > 1 ? `${s.name}: ` : ''}${s.values.map((v, i) => `${c.categories[i]} ${formatNumber(v)}`).join(', ')}`)
    .join('. ');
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
 * och att närliggande klasser skiljer sig (testas i game.test.ts). I mörkt läge har de tre första
 * klasserna ljus text och den starkaste mörk text.
 */
export const MAP_SHADES = { light: [0.12, 0.35, 0.6, 1], dark: [0.08, 0.3, 0.5, 0.8] };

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

function layoutXY(c: XyChart, palette: Palette, width: number, height: number): Layout {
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

  const description = describe(c);
  return { width, height, shapes, description, legend: c.series.length > 1 ? c.series.map((s, i) => ({ name: s.name, color: SERIES_COLORS[i] })) : [] };
}
