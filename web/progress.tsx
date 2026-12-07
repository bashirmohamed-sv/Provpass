// Din utveckling i webbversionen: nivån i varje del de senaste 30 dagarna.
import React from 'react';
import { progressLines, type PlayerState } from '../src/core';
import { DELPROV_INFO, PROGRESS_EMPTY, PROGRESS_INTRO, PROGRESS_TITLE, progressSummary } from '../src/game/copy';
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
      <button className="ghost wide" onClick={onBack}>Till startsidan</button>
    </main>
  );
}
