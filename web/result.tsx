// Resultatskärmar och delning i webbversionen.
import React, { useState } from 'react';
import { dailyStreak, formatDuration, masteryProgress, nextReleaseAt, shareText, type DailyResult, type Delprov } from '../src/core';
import { ARCHIVE_NOTE, countdownText, dayLabel, DELPROV_INFO, resultHeadline, weakestDelprov } from '../src/game/copy';
import type { StrategyCard } from '../src/game/strategy';
import type { SessionResult } from '../src/game/useSession';
import { Meter, Squares, SquaresLegend, useNow } from './ui';

/** Dela med telefonens delningsmeny om den finns, annars kopiera texten. */
export function ShareButton({ result, onDark = false }: { result: DailyResult; onDark?: boolean }) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const text = shareText(result);
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return; // spelaren stängde menyn
    }
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
      setTimeout(() => setState('idle'), 2500);
    } catch {
      setState('manual');
    }
  };
  return (
    <>
      <button className={onDark ? 'share on-dark' : 'share'} onClick={share} data-testid="share">
        {state === 'copied' ? 'Kopierat! Klistra in i en chatt' : 'Dela resultatet'}
      </button>
      {state === 'manual' && (
        <textarea className="share-text" readOnly value={text} rows={3} onFocus={(e) => e.currentTarget.select()} autoFocus data-testid="share-text" />
      )}
    </>
  );
}

export function DailyResultScreen({ result, onHome, onPractice }: { result: SessionResult; onHome: () => void; onPractice: (d: Delprov) => void }) {
  const now = useNow(30000);
  const d = result.daily!.result;
  const weakest = weakestDelprov(result.records);
  const days = dailyStreak(Object.keys(result.player.daily), result.daily!.dayKey, result.player.frozenDays);
  return (
    <main className="screen result" data-testid="result">
      <span className="eyebrow">Dagens pussel #{d.number}</span>
      <h2 className="headline" data-testid="score">{d.correct} av {d.total} rätt</h2>
      <Squares grid={d.grid} size={34} />
      <SquaresLegend />
      <div className="grid">
        <div className="stat"><b>{formatDuration(d.timeMs)}</b><span>tid</span></div>
        <div className="stat"><b data-testid="result-streak">{days}</b><span>{days === 1 ? 'dag i rad' : 'dagar i rad'}</span></div>
      </div>
      <ShareButton result={d} />
      <p className="next-line">Nytt pussel om {countdownText(nextReleaseAt(now) - now)} · +{result.summary.xp} XP</p>
      <NewCards cards={result.newCards} />
      {weakest ? (
        <button className="primary" onClick={() => onPractice(weakest)}>Träna {DELPROV_INFO[weakest].title.toLowerCase()}</button>
      ) : (
        <button className="primary" onClick={onHome}>Träna en del i taget</button>
      )}
      <button className="ghost wide" onClick={onHome}>Klart för idag</button>
    </main>
  );
}

/** Resultat för ett gammalt pussel från arkivet. Ingen streak och ingen nedräkning. */
export function ArchiveResult({ result, onHome }: { result: SessionResult; onHome: () => void }) {
  const a = result.archive!;
  const d = a.result;
  return (
    <main className="screen result" data-testid="result">
      <span className="eyebrow">Pussel #{d.number} · {dayLabel(a.dayKey)}</span>
      <h2 className="headline" data-testid="score">{d.correct} av {d.total} rätt</h2>
      <Squares grid={d.grid} size={34} />
      <SquaresLegend />
      <p className="center muted" data-testid="archive-note">{ARCHIVE_NOTE}</p>
      <ShareButton result={d} />
      <p className="next-line">{formatDuration(d.timeMs)} · +{result.summary.xp} XP</p>
      <NewCards cards={result.newCards} />
      <button className="primary" onClick={onHome}>Till startsidan</button>
    </main>
  );
}

export function PracticeResult({ result, onAgain, onHome }: { result: SessionResult; onAgain: () => void; onHome: () => void }) {
  const { summary: s } = result;
  const d = result.kind as Delprov;
  const before = masteryProgress(result.ratingBefore[d]);
  const after = masteryProgress(result.ratingAfter[d]);
  const levelUp = after.name !== before.name;
  return (
    <main className="screen result" data-testid="result">
      <span className="eyebrow">{DELPROV_INFO[d].title}</span>
      <div className="stars" aria-label={`${s.stars} av 3 stjärnor`}>
        {[0, 1, 2].map((i) => <span key={i} className={i < s.stars ? 'star on' : 'star'}>★</span>)}
      </div>
      <h2 className="headline">{resultHeadline(s)}</h2>
      <p className="big-score" data-testid="score">{s.correct}/{s.total}</p>
      <p className="center muted">rätt</p>
      <div className="infobox">
        <b>{levelUp ? `Ny nivå: ${after.name}!` : `Nivå: ${after.name}`}</b>
        <span className="level-row">
          <Meter value={after.progress} label={`Nivå: ${after.name}`} />
          {after.nextName && <span className="muted small-text">{after.nextName}</span>}
        </span>
        {!s.allWithinPace && s.correct > 0 && <span>Tips: några rätta svar tog längre tid än provtakten. Snabbhet ger den tredje stjärnan.</span>}
      </div>
      <p className="next-line">+{s.xp} XP</p>
      <NewCards cards={result.newCards} />
      <button className="primary" onClick={onAgain}>Spela ett pass till</button>
      <button className="ghost wide" onClick={onHome}>Klart för nu</button>
    </main>
  );
}

/** Strategikort som låstes upp i passet. */
function NewCards({ cards }: { cards: StrategyCard[] }) {
  if (cards.length === 0) return null;
  return (
    <>
      {cards.map((c) => (
        <section key={c.id} className="strategy-card" data-testid="strategy-card" aria-label="Nytt strategikort">
          <span className="eyebrow">Nytt strategikort · {DELPROV_INFO[c.delprov].title}</span>
          <h3>{c.title}</h3>
          <p>{c.text}</p>
          <small className="muted">Det låstes upp eftersom du har svarat fel på liknande frågor några gånger. Du hittar det på startsidan.</small>
        </section>
      ))}
    </>
  );
}
