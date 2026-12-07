import { LEVELS, masteryProgress, PROGRESS_DAYS, type ProgressLine } from '../core';
import { CHART_FONT, type Layout, type Shape } from './chartLayout';
import { LIGHT, type Palette } from './theme';

// Litet linjediagram för "Din utveckling": nivån i en del över de senaste 30 dagarna.
// Ritas som samma enkla former som DTK-diagrammen, så webb och app ser likadana ut.
// Var nivåerna börjar ritas som tunna linjer och nivåns namn står till höger i varje
// band, så att diagrammet går att läsa utan siffror för förmågan.

export const PROGRESS_CHART = { width: 340, height: 132 };

/** Avstånd i förmåga mellan högsta/lägsta punkt och diagrammets kant. */
const PAD = 40;
/** Minsta höjd i förmåga, så att små svängningar inte ser dramatiska ut. */
const MIN_RANGE = 160;

export function layoutProgress(line: ProgressLine, palette: Palette = LIGHT, days = PROGRESS_DAYS): Layout {
  const { width, height } = PROGRESS_CHART;
  const shapes: Shape[] = [];
  const left = 8;
  const right = 64; // plats för nivånamnen
  const top = 10;
  const bottom = 22;
  const plotW = width - left - right;
  const plotH = height - top - bottom;

  const values = line.points.map((p) => p.rating);
  let lo = Math.min(...values) - PAD;
  let hi = Math.max(...values) + PAD;
  if (hi - lo < MIN_RANGE) {
    const mid = (hi + lo) / 2;
    lo = mid - MIN_RANGE / 2;
    hi = mid + MIN_RANGE / 2;
  }
  const x = (index: number) => left + (days <= 1 ? plotW : (index / (days - 1)) * plotW);
  const y = (v: number) => top + plotH - ((v - lo) / (hi - lo)) * plotH;

  // Nivågränser inom diagrammet som tunna linjer, och nivåns namn mitt i varje band.
  const cuts = LEVELS.map(([, start]) => start).filter((v) => v > lo && v < hi);
  for (const v of cuts) shapes.push({ t: 'line', x1: left, y1: y(v), x2: width - right + 4, y2: y(v), stroke: palette.line, width: 1 });
  const edges = [lo, ...cuts, hi];
  for (let i = 0; i + 1 < edges.length; i++) {
    const [a, b] = [edges[i], edges[i + 1]];
    if (y(a) - y(b) < CHART_FONT + 2) continue; // för smalt band för text
    shapes.push({ t: 'text', x: width - 2, y: y((a + b) / 2) + 4, text: masteryProgress((a + b) / 2).name, size: CHART_FONT, fill: palette.muted, anchor: 'end' });
  }
  // Baslinje och tidsaxel.
  shapes.push({ t: 'line', x1: left, y1: top + plotH, x2: width - right + 4, y2: top + plotH, stroke: palette.border, width: 1 });
  shapes.push({ t: 'text', x: left, y: height - 5, text: 'För en månad sedan', size: CHART_FONT, fill: palette.muted, anchor: 'start' });
  shapes.push({ t: 'text', x: width - right, y: height - 5, text: 'I dag', size: CHART_FONT, fill: palette.muted, anchor: 'end' });

  const pts = line.points.map((p) => [x(p.index), y(p.rating)] as [number, number]);
  if (pts.length > 1) shapes.push({ t: 'path', points: pts, stroke: palette.ink, width: 2.2 });
  for (const [px, py] of pts) shapes.push({ t: 'circle', cx: px, cy: py, r: 3.5, fill: palette.ink });

  return { width, height, shapes, legend: [] };
}
