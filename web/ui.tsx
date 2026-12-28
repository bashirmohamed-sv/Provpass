// Små återanvändbara delar för webbversionen.
import React, { useEffect, useState } from 'react';
import type { GridCell } from '../src/core';
import type { Mood, Picture } from '../src/game/art';
import { mascot, WEB_SLICE } from '../src/game/art';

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

/** Klyftan och apelsinen (src/game/art.ts). Utan etikett är bilden dekor. */
export function Pic({ picture, width, className }: { picture: Picture; width: number; className?: string }) {
  return (
    <svg className={className} width={width} height={Math.round((width * picture.height) / picture.width)} viewBox={`0 0 ${picture.width} ${picture.height}`} role={picture.label ? 'img' : undefined} aria-label={picture.label || undefined} aria-hidden={picture.label ? undefined : true}>
      <g transform={picture.transform || undefined}>
        {picture.shapes.map((s, i) => (
          <path key={i} d={s.d} fill={s.fill === 'empty' ? WEB_SLICE : s.fill ?? 'none'} stroke={s.stroke === 'ink' ? 'currentColor' : s.stroke === 'empty' ? WEB_SLICE : s.stroke} strokeWidth={s.width} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </g>
    </svg>
  );
}

/** Klyftan med en pratbubbla. En replik per skärm. Vid frågor syns den bara första gången något är nytt. */
export function Guide({ mood = 'glad', children, width = 104, hop = false }: { mood?: Mood; children: React.ReactNode; width?: number; /** Litet skutt när repliken byts. */ hop?: boolean }) {
  return (
    <div className={hop ? 'guide hop' : 'guide'} data-testid="guide">
      <Pic picture={{ ...mascot(mood), label: '' }} width={width} />
      <p className="bubble" aria-live="polite">{children}</p>
    </div>
  );
}

/** Bred skärm (samma gräns som i styles.css): text och fråga bredvid varandra, och svaret förklaras i sidan. */
export const isWide = () => window.matchMedia('(min-width: 860px)').matches;

/** Liggande telefon: förklaringen ligger till höger om svaren (samma gräns som i styles.css). */
const isSideways = () => window.matchMedia('(max-width: 859px) and (max-height: 500px) and (orientation: landscape)').matches;

/** Efter svaret: scrolla så att alternativen (med "Ditt svar" och "Rätt svar") syns ovanför panelen. */
export function revealAboveSheet(): () => void {
  const id = requestAnimationFrame(() => {
    const sheet = document.querySelector('.sheet') as HTMLElement | null;
    const marked = document.querySelector('.option.right, .option.yours-right, .option.yours-wrong, .plate.right, .sentence.right, .bar.right') as HTMLElement | null;
    const opts = (document.querySelector('.options') ?? document.querySelector('.plates, .sentences, .lesson-bars')) as HTMLElement | null;
    if (!sheet || !opts) return;
    if (isWide()) {
      sheet.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      return;
    }
    const room = window.innerHeight - (isSideways() ? 0 : sheet.offsetHeight) - 12;
    const all = opts.getBoundingClientRect();
    // Får alla alternativ plats visas alla, annars i första hand de markerade.
    const right = document.querySelector('.option.right, .option.yours-right') as HTMLElement | null;
    const target = all.height <= room ? all : ((isSideways() ? right : marked) ?? marked ?? opts).getBoundingClientRect();
    const delta = target.bottom - room;
    if (delta > 0) window.scrollBy({ top: delta, behavior: 'smooth' });
  });
  return () => cancelAnimationFrame(id);
}

const CELL_LABEL: Record<GridCell, string> = { G: 'rätt', Y: 'rätt men långsamt', X: 'fel' };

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

/** Förklaringen till rutorna. "Långsamt" nämns bara för den som spelar med klocka. */
export function SquaresLegend({ timed }: { timed: boolean }) {
  return (
    <p className="legend">
      <span><Cell cell="G" size={16} /> {timed ? 'rätt i provtakt' : 'rätt'}</span>
      {timed && <span><Cell cell="Y" size={16} /> rätt men långsamt</span>}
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
