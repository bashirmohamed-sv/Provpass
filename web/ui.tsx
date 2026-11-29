// Små återanvändbara delar för webbversionen.
import React, { useEffect, useState } from 'react';
import type { GridCell } from '../src/core';
import { GRID_LEGEND } from '../src/game/copy';

export function useNow(intervalMs: number) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* inte tillgängligt */
  }
}

/** Enkla ikoner som ärver textfärgen. Rätt och fel visas alltid med ikon, aldrig bara med färg. */
export function Icon({ name, size = 18, className }: { name: 'check' | 'cross' | 'clock'; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === 'check' && <path className="check-path" d="M5 12.5l4.5 4.5L19 7.5" />}
      {name === 'cross' && <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />}
      {name === 'clock' && (
        <>
          <circle cx="12" cy="12" r="8.5" strokeWidth={2.5} />
          <path d="M12 7.5V12l3 2" strokeWidth={2.5} />
        </>
      )}
    </svg>
  );
}

const CELL_LABEL: Record<GridCell, string> = { G: 'rätt i provtakt', Y: 'rätt men långsamt', X: 'fel' };

/**
 * En resultatruta. Tre former så att de går att skilja åt utan färg:
 * fylld med bock (rätt), kontur med klocka (långsamt), kontur med kryss (fel).
 */
export function Cell({ cell, size = 26 }: { cell: GridCell | 'current' | 'future'; size?: number }) {
  const icon = cell === 'G' ? 'check' : cell === 'Y' ? 'clock' : cell === 'X' ? 'cross' : null;
  return (
    <span className={`cell cell-${cell}`} style={{ width: size, height: size }} aria-label={cell in CELL_LABEL ? CELL_LABEL[cell as GridCell] : undefined}>
      {icon && <Icon name={icon} size={Math.round(size * 0.62)} />}
    </span>
  );
}

export function Squares({ grid, size = 26 }: { grid: string; size?: number }) {
  return (
    <div className="squares" role="img" aria-label={grid.split('').map((c) => CELL_LABEL[c as GridCell]).join(', ')} data-testid="squares">
      {grid.split('').map((c, i) => <Cell key={i} cell={c as GridCell} size={size} />)}
    </div>
  );
}

export function SquaresLegend() {
  return (
    <p className="legend" aria-label={GRID_LEGEND}>
      <span><Cell cell="G" size={16} /> rätt i provtakt</span>
      <span><Cell cell="Y" size={16} /> rätt men långsamt</span>
      <span><Cell cell="X" size={16} /> fel</span>
    </p>
  );
}

/** Tunn mätare, t.ex. för nivå. */
export function Meter({ value, label }: { value: number; label: string }) {
  return (
    <span className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-label={label}>
      <span style={{ width: `${Math.round(value * 100)}%` }} />
    </span>
  );
}
