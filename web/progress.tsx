// Din utveckling i webbversionen: nivån i varje del de senaste 30 dagarna.
import React from 'react';
import { freezesLeft, progressLines, puzzleDay, showExtras, type PlayerState } from '../src/core';
import { DELPROV_INFO, PROGRESS_EMPTY, PROGRESS_INTRO, PROGRESS_TITLE, progressSummary } from '../src/game/copy';
import { cardById, type StrategyCard } from '../src/game/strategy';
import { layoutProgress } from '../src/game/progressLayout';
import { DARK, LIGHT } from '../src/game/theme';
import { LayoutSvg, prefersDark } from './chart';
import { useNow } from './ui';

export function Progress({ player, onBack }: { player: PlayerState; onBack: () => void }) {
  const now = useNow(60000);
  const lines = progressLines(player, now);
  const palette = prefersDark() ? DARK : LIGHT;
  const empty = lines.every((l) => l.points.length === 0);
  return (
    <main className="screen" data-testid="progress">
      <button className="ghost back" onClick={onBack}>‹ Tillbaka</button>
      <h1 className="page-title">{PROGRESS_TITLE}</h1>
      <p className="section-intro">{PROGRESS_INTRO}</p>
      {empty && <p className="notice" data-testid="progress-empty">{PROGRESS_EMPTY}</p>}
      {lines.map((l) => {
        const info = DELPROV_INFO[l.delprov];
        const summary = progressSummary(l);
        return (
          <section key={l.delprov} className="progress-item" data-testid={`progress-${l.delprov}`}>
            <h2>{info.title}</h2>
            <p className="progress-summary">{summary}</p>
            {l.points.length > 0 && <LayoutSvg layout={layoutProgress(l, palette)} label={`${info.title}, nivå de senaste 30 dagarna: ${summary}`} />}
          </section>
        );
      })}
      {showExtras(player) && <p className="extras" data-testid="extras">{player.xp} XP · fridagar kvar den här månaden: <span data-testid="freezes">{freezesLeft(player, puzzleDay(now))}</span></p>}
      <Strategy player={player} />
      <button className="ghost wide" onClick={onBack}>Till startsidan</button>
    </main>
  );
}

/** Upplåsta strategikort. Visas först när minst ett kort har låsts upp. */
function Strategy({ player }: { player: PlayerState }) {
  const cards = player.strategy.unlocked.map(cardById).filter((c): c is StrategyCard => !!c);
  if (cards.length === 0) return null;
  return (
    <section className="strategy" data-testid="strategy">
      <h2 className="section-title">Dina strategikort</h2>
      <p className="section-intro">Korta tips som låses upp när du har svarat fel på samma typ av fråga tre gånger.</p>
      {cards.map((c) => (
        <details key={c.id} className="strategy-item">
          <summary><b>{c.title}</b> <span className="muted">· {DELPROV_INFO[c.delprov].title}</span></summary>
          <p>{c.text}</p>
        </details>
      ))}
    </section>
  );
}
