import type { MapSpec } from './types';

// Geometri för de påhittade kartorna i diagramdelen. Används både när kartan ritas
// och när frågorna räknas fram, så att "gränsar till" alltid betyder samma sak.

export interface MapRegionInfo {
  key: string;
  name: string;
  value: number;
  /** Rutor som [kolumn, rad]. */
  cells: [number, number][];
  /** Nycklar för regioner som delar minst en ruts kant med den här. */
  neighbors: string[];
  /** Var namnet skrivs: mitt i regionens längsta vågräta rad av rutor (kolumn, rad i rutor, mitt = +0,5). */
  label: { x: number; y: number; run: number };
}

const at = (m: MapSpec, c: number, r: number) => (r >= 0 && r < m.grid.length && c >= 0 && c < m.grid[r].length ? m.grid[r][c] : '.');

export function mapRegions(m: MapSpec): MapRegionInfo[] {
  return m.regions.map((reg) => {
    const cells: [number, number][] = [];
    const neighbors = new Set<string>();
    m.grid.forEach((row, r) =>
      [...row].forEach((k, c) => {
        if (k !== reg.key) return;
        cells.push([c, r]);
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = at(m, c + dc, r + dr);
          if (n !== '.' && n !== reg.key) neighbors.add(n);
        }
      }),
    );
    // Längsta vågräta rad; vid lika välj raden närmast regionens mitt.
    const midRow = cells.reduce((s, [, r]) => s + r, 0) / Math.max(1, cells.length);
    let best = { x: 0, y: 0, run: 0, dist: Infinity };
    m.grid.forEach((row, r) => {
      let start = -1;
      for (let c = 0; c <= row.length; c++) {
        const inside = c < row.length && row[c] === reg.key;
        if (inside && start < 0) start = c;
        if (!inside && start >= 0) {
          const run = c - start;
          const dist = Math.abs(r - midRow);
          if (run > best.run || (run === best.run && dist < best.dist)) best = { x: start + run / 2, y: r + 0.5, run, dist };
          start = -1;
        }
      }
    });
    return { ...reg, cells, neighbors: [...neighbors].sort(), label: { x: best.x, y: best.y, run: best.run } };
  });
}

/** Färgklass 0..classes.length för ett värde. */
export function mapClass(m: MapSpec, value: number): number {
  return m.classes.filter((b) => value >= b).length;
}

/** Text för varje färgklass, t.ex. ["under 10", "10–19", "20–29", "30 eller mer"]. Värdena är heltal. */
export function mapClassLabels(m: MapSpec): string[] {
  const b = m.classes;
  return [`under ${b[0]}`, ...b.slice(1).map((x, i) => `${b[i]}–${x - 1}`), `${b[b.length - 1]} eller mer`];
}
