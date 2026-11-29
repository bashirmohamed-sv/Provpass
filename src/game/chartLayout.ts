import type { ChartSpec } from '../core';
import { LIGHT, type Palette } from './theme';

// Ritar stapel- och linjediagram som enkla former (rektanglar, linjer, text).
// Webben ritar formerna som SVG och appen med react-native-svg, så diagrammen
// ser likadana ut överallt. Tabeller ritas inte här utan som vanliga tabeller.

export type Shape =
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill: string }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: string; width: number; dash?: boolean }
  | { t: 'path'; points: [number, number][]; stroke: string; width: number }
  | { t: 'circle'; cx: number; cy: number; r: number; fill: string }
  | { t: 'text'; x: number; y: number; text: string; size: number; fill: string; anchor: 'start' | 'middle' | 'end'; bold?: boolean };

/** Minsta textstorlek i diagram (designregel: minst 12 px). Diagrammet ritas i ungefär naturlig storlek på mobil. */
export const CHART_FONT = 12;

export interface Layout {
  width: number;
  height: number;
  shapes: Shape[];
  legend: { name: string; color: string }[];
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
        if (order.length === 3 && rank === 1) { dy = 4; dx = 7; }
        shapes.push({ t: 'text', x: cx(i) + dx, y: py + dy, text: formatNumber(v), size: CHART_FONT, fill: SERIES_COLORS[si], anchor: order.length === 3 && rank === 1 ? 'start' : 'middle', bold: true });
      });
    }
  }

  return { width, height, shapes, legend: c.series.length > 1 ? c.series.map((s, i) => ({ name: s.name, color: SERIES_COLORS[i] })) : [] };
}
