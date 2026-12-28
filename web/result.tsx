// Resultatskärmar och delning i webbversionen.
import React, { useState } from 'react';
import { dailyStreak, DELPROV, masteryProgress, shareText, showExtras, suggestDelprov, type DailyResult, type Delprov, type Goal, type PlayerState } from '../src/core';
import { orange } from '../src/game/art';
import { goalOptions } from '../src/game/exam';
import { ARCHIVE_NOTE, dayLabel, DELPROV_INFO, nextPuzzleText, orangeText, passBubble, resultHeadline, TRIAL, trialHeadline } from '../src/game/copy';
import type { StrategyCard } from '../src/game/strategy';
import type { SessionResult } from '../src/game/useSession';
import { Guide, Meter, Pic, Squares, SquaresLegend, useNow } from './ui';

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
        {state === 'copied' ? 'Kopierat! Klistra in i en chatt' : 'Utmana någon med samma pass'}
      </button>
      {state === 'manual' && (
        <textarea className="share-text" readOnly value={text} rows={3} onFocus={(e) => e.currentTarget.select()} autoFocus data-testid="share-text" />
      )}
    </>
  );
}

/** Apelsinen med en rad om hur långt spelaren har kommit. */
export function OrangeStatus({ player, width = 132 }: { player: PlayerState; width?: number }) {
  const { parts, whole } = player.orange;
  return (
    <div className="orange-status" data-testid="orange">
      <Pic picture={orange(DELPROV.map((d) => parts.includes(d)))} width={width} />
      <p>{orangeText(parts.length, whole)}</p>
    </div>
  );
}

export function DailyResultScreen({ result, onHome, onPractice }: { result: SessionResult; onHome: () => void; onPractice: (d: Delprov) => void }) {
  const now = useNow(30000);
  const p = result.player;
  const d = result.daily!.result;
  const advice = suggestDelprov(p);
  const days = dailyStreak(Object.keys(p.daily), result.daily!.dayKey, p.frozenDays);
  const extras = showExtras(p);
  const fullOrange = p.orange.parts.length === DELPROV.length;
  return (
    <main className="screen result" data-testid="result">
      <span className="eyebrow">Dagens pass #{d.number}</span>
      <h1 className="headline" data-testid="score">{d.correct} av {d.total} rätt</h1>
      <Squares grid={d.grid} size={34} />
      <SquaresLegend timed={p.timed} />
      <Guide mood={fullOrange ? 'oj' : d.correct * 2 >= d.total ? 'glad' : 'fundersam'}>{passBubble(d.correct, d.total)}</Guide>
      <OrangeStatus player={p} />
      <p className="days"><b data-testid="result-streak">{days}</b> {days === 1 ? 'dag i rad' : 'dagar i rad'}</p>
      <ShareButton result={d} />
      {extras && <NewCards cards={result.newCards} />}
      {advice && <button className="primary" onClick={() => onPractice(advice)}>Träna {DELPROV_INFO[advice].title.toLowerCase()}</button>}
      <button className="ghost wide" onClick={onHome}>Klart för idag</button>
      <p className="next-line">{nextPuzzleText(result.daily!.dayKey, now)}{extras ? ` · +${result.summary.xp} XP` : ''}</p>
    </main>
  );
}

/** Efter "prova på": första vinsten, sedan en enda fråga om varför man tränar. */
export function TrialResult({ correct, total, player, today, onGoal, onDaily, onHome }: {
  correct: number;
  total: number;
  player: PlayerState;
  today: string;
  onGoal: (g: Goal) => void;
  onDaily: () => void;
  onHome: () => void;
}) {
  return (
    <main className="screen result" data-testid="trial-result">
      <h1 className="headline" data-testid="score">{trialHeadline(correct, total)}</h1>
      <div className="orange-status" data-testid="orange">
        <Pic picture={orange(DELPROV.map((d) => player.orange.parts.includes(d)))} width={168} />
        <p>Du har provat tre av högskoleprovets åtta delar. Varje del du tränar fyller en klyfta.</p>
      </div>
      {player.goal === null ? (
        <>
          <Guide mood="fundersam">{TRIAL.why}</Guide>
          <div className="goals" role="group" aria-label={TRIAL.why}>
            {goalOptions(today).map((o) => <button key={o.goal} className="option idle" onClick={() => onGoal(o.goal)} data-testid={`goal-${o.goal}`}>{o.label}</button>)}
          </div>
        </>
      ) : (
        <>
          <Guide>{TRIAL.ready}</Guide>
          <button className="primary" onClick={onDaily} data-testid="trial-daily" autoFocus>{TRIAL.start}</button>
          <button className="ghost wide" onClick={onHome}>Till startsidan</button>
        </>
      )}
    </main>
  );
}

/** Resultat för ett gammalt pussel från arkivet. Ingen streak och ingen nedräkning. */
export function ArchiveResult({ result, onHome }: { result: SessionResult; onHome: () => void }) {
  const a = result.archive!;
  const d = a.result;
  return (
    <main className="screen result" data-testid="result">
      <span className="eyebrow">Pass #{d.number} · {dayLabel(a.dayKey)}</span>
      <h1 className="headline" data-testid="score">{d.correct} av {d.total} rätt</h1>
      <Squares grid={d.grid} size={34} />
      <SquaresLegend timed={result.player.timed} />
      <p className="center muted" data-testid="archive-note">{ARCHIVE_NOTE}</p>
      <OrangeStatus player={result.player} />
      <ShareButton result={d} />
      {showExtras(result.player) && <NewCards cards={result.newCards} />}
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
  const extras = showExtras(result.player);
  return (
    <main className="screen result" data-testid="result">
      <span className="eyebrow">{DELPROV_INFO[d].title}</span>
      {extras && <div className="stars" aria-label={`${s.stars} av 3 stjärnor`}>
        {[0, 1, 2].map((i) => <span key={i} className={i < s.stars ? 'star on' : 'star'}>★</span>)}
      </div>}
      <h1 className="headline">{resultHeadline(s)}</h1>
      <p className="big-score" data-testid="score">{s.correct}/{s.total}</p>
      <p className="center muted">rätt</p>
      <div className="infobox">
        <b>{levelUp ? `Ny nivå: ${after.name}!` : `Nivå: ${after.name}`}</b>
        <span className="level-row">
          <Meter value={after.progress} label={`Nivå: ${after.name}`} />
          {after.nextName && <span className="muted small-text">{after.nextName}</span>}
        </span>
        {!s.allWithinPace && s.correct > 0 && <span>Tips: några rätta svar tog längre tid än provtakten.{extras && s.stars === 2 ? ' Snabbhet ger den tredje stjärnan.' : ''}</span>}
      </div>
      <OrangeStatus player={result.player} />
      {extras && <p className="next-line">+{s.xp} XP</p>}
      {extras && <NewCards cards={result.newCards} />}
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
