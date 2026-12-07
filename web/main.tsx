// Webbversion av Provpass. Samma spellogik och innehåll som Expo-appen
// (src/core, src/game, src/content); bara utseende och gester skiljer sig.
// Filer: home.tsx (startsida), play.tsx (spel), result.tsx (resultat), chart.tsx, ui.tsx.
import React, { useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { countTip, parseState, puzzleDay, puzzleNumber, refreshForDay, type AnswerRecord, type Delprov, type PlayerState } from '../src/core';
import { itemsFor } from '../src/game/content';
import { PACE_TIP, sessionTitle } from '../src/game/copy';
import { archiveItems } from '../src/game/dailyFlow';
import { applyDailyProgress, mergeTips, startDaily } from '../src/game/dailyFlow';
import { cssVariables, DARK, LIGHT } from '../src/game/theme';
import { completeArchive, completeDaily, completePractice, type SessionOutcome, type SessionResult, type SessionSource } from '../src/game/useSession';
import { Home } from './home';
import { Play } from './play';
import { Progress } from './progress';
import { ArchiveResult, DailyResultScreen, PracticeResult } from './result';
import { useNow } from './ui';

// Färgerna kommer från src/game/theme.ts, samma som i appen. Mörkt läge följer telefonens inställning.
const themeStyle = document.createElement('style');
themeStyle.textContent = `:root{color-scheme:light dark;${cssVariables(LIGHT)}}@media (prefers-color-scheme: dark){:root{${cssVariables(DARK)}}}`;
document.head.appendChild(themeStyle);

// ---------- Lagring ----------

const KEY = 'provpass.player.v1';

function loadPlayer(): PlayerState {
  try {
    return parseState(window.localStorage.getItem(KEY));
  } catch {
    return parseState(null);
  }
}

function savePlayer(p: PlayerState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Lagring är inte tillgänglig: framstegen gäller bara den här sessionen.
  }
}

// ---------- App ----------

type PlayScreen = {
  name: 'play';
  source: SessionSource;
  dayKey?: string;
  /** Satt när ett gammalt pussel spelas från arkivet. */
  archiveDay?: string;
  initialRecords?: AnswerRecord[];
  player?: PlayerState;
  key: number;
};
type Screen = { name: 'home' } | { name: 'progress' } | PlayScreen | { name: 'pace-tip'; then: PlayScreen } | { name: 'result'; result: SessionResult };

function App() {
  const [player, setPlayerState] = useState<PlayerState>(() => {
    const p = refreshForDay(loadPlayer(), puzzleDay(Date.now()));
    savePlayer(p);
    return p;
  });
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  // Allt som ändrar spelaren sparas direkt.
  const setPlayer = useCallback((update: (p: PlayerState) => PlayerState) => {
    setPlayerState((prev) => {
      const next = update(prev);
      savePlayer(next);
      return next;
    });
  }, []);

  // Ny pusseldag medan appen är öppen: rensa gammalt och använd ev. streakfrys.
  const dayKeyNow = puzzleDay(useNow(60000));
  useEffect(() => {
    setPlayer((p) => refreshForDay(p, dayKeyNow));
  }, [dayKeyNow, setPlayer]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

  /** Första gången någonsin förklaras klockan innan första frågan visas. */
  const go = useCallback((next: PlayScreen) => {
    setScreen((player.tipCounts.pace ?? 0) === 0 ? { name: 'pace-tip', then: next } : next);
  }, [player.tipCounts.pace]);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    go({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, [go]);

  const finish = useCallback((outcome: SessionOutcome, dayKey?: string, archiveDay?: string) => {
    const result = archiveDay
      ? completeArchive(outcome, archiveDay)
      : outcome.kind === 'DAILY' && dayKey
        ? completeDaily(outcome, dayKey)
        : completePractice(outcome);
    // Tips som visats under passet räknades i det sparade tillståndet; behåll dem.
    setPlayer((cur) => ({ ...result.player, tipCounts: mergeTips(result.player.tipCounts, cur.tipCounts) }));
    setScreen({ name: 'result', result });
  }, [setPlayer]);

  const daily = useCallback(() => {
    const start = startDaily(player);
    setPlayer(() => start.player);
    if (start.outcome) {
      finish(start.outcome, start.dayKey);
      return;
    }
    go({ name: 'play', source: { kind: 'DAILY', fixed: start.items }, dayKey: start.dayKey, initialRecords: start.records, player: start.player, key: Date.now() });
  }, [player, setPlayer, finish, go]);

  const archive = useCallback((day: string) => {
    go({ name: 'play', source: { kind: 'DAILY', fixed: archiveItems(day) }, archiveDay: day, key: Date.now() });
  }, [go]);

  const tipShown = useCallback((tip: string) => setPlayer((p) => countTip(p, tip)), [setPlayer]);

  if (screen.name === 'home') {
    return <Home player={player} onDaily={daily} onPractice={practice} onArchive={archive} onProgress={() => setScreen({ name: 'progress' })} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  }
  if (screen.name === 'progress') return <Progress player={player} onBack={home} />;
  if (screen.name === 'pace-tip') {
    const start = () => {
      tipShown('pace');
      setScreen({ ...screen.then, key: Date.now() });
    };
    return (
      <main className="screen tip-screen" data-testid="pace-tip">
        <div className="tip-icon" aria-hidden="true">⏱</div>
        <h1>{PACE_TIP.title}</h1>
        <p>{PACE_TIP.body}</p>
        <button className="primary" onClick={start} autoFocus data-testid="pace-tip-ok">{PACE_TIP.button}</button>
        <button className="ghost wide" onClick={home}>Tillbaka</button>
      </main>
    );
  }
  if (screen.name === 'play') {
    const { dayKey, archiveDay } = screen;
    const isDaily = screen.source.kind === 'DAILY' && !!dayKey;
    return (
      <Play
        key={screen.key}
        source={screen.source}
        player={screen.player ?? player}
        initialRecords={screen.initialRecords}
        onProgress={isDaily ? (e) => setPlayer((p) => applyDailyProgress(p, dayKey!, e)) : undefined}
        confirmQuit={isDaily}
        title={archiveDay ? `Pussel #${puzzleNumber(archiveDay)}` : isDaily ? `Dagens pussel #${puzzleNumber(dayKey!)}` : sessionTitle(screen.source.kind)}
        onFinish={(o) => finish(o, dayKey, archiveDay)}
        onQuit={home}
        onTipShown={tipShown}
      />
    );
  }
  const r = screen.result;
  if (r.archive) return <ArchiveResult result={r} onHome={home} />;
  return r.daily ? (
    <DailyResultScreen result={r} onHome={home} onPractice={practice} />
  ) : (
    <PracticeResult result={r} onAgain={() => practice(r.kind as Delprov)} onHome={home} />
  );
}

createRoot(document.getElementById('root')!).render(<App />);
