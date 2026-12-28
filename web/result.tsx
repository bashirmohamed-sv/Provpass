// Resultatskärmar och delning i webbversionen.
import React, { useState } from 'react';
import { dailyStreak, DELPROV, masteryProgress, shareText, showExtras, suggestDelprov, type DailyResult, type Delprov, type Goal, type PlayerState } from '../src/core';
import { orange } from '../src/game/art';
import { GOAL_OPTIONS } from '../src/game/exam';
import { DELPROV_INFO, FREE, freeBubble, freeHeadline, nextPuzzleText, orangeText, passBubble, resultHeadline, SHARE_LABEL, TRIAL, trialHeadline } from '../src/game/copy';
import type { StrategyCard } from '../src/game/strategy';
import type { SessionResult } from '../src/game/useSession';
import { missedItems } from '../src/game/practice';
import { FreePractice } from './home';
import { Review } from './review';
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
        {state === 'copied' ? 'Kopierat! Klistra in i en chatt' : SHARE_LABEL}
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

type FreeActions = { onMix: () => void; onMisses: () => void; onMiniprov: () => void };

export function DailyResultScreen({ result, onHome, onPractice, ...free }: { result: SessionResult; onHome: () => void; onPractice: (d: Delprov) => void } & FreeActions) {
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
      <FreePractice player={p} title={FREE.after} {...free} />
      {advice && <button className="share" onClick={() => onPractice(advice)}>Träna {DELPROV_INFO[advice].title.toLowerCase()}</button>}
      <button className="ghost wide" onClick={onHome}>{FREE.home}</button>
      <p className="next-line">{nextPuzzleText(result.daily!.dayKey, now)}{extras ? ` · +${result.summary.xp} XP` : ''}</p>
      <Review records={result.records} />
    </main>
  );
}

/** Efter "prova på": första vinsten, sedan en enda fråga om varför man tränar. */
export function TrialResult({ correct, total, player, onGoal, onDaily, onHome }: {
  correct: number;
  total: number;
  player: PlayerState;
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
          <Guide mood="glad" hop>{TRIAL.why}</Guide>
          <div className="goals" role="group" aria-label={TRIAL.why}>
            {GOAL_OPTIONS.map((o) => <button key={o.goal} className="option idle" onClick={() => onGoal(o.goal)} data-testid={`goal-${o.goal}`}>{o.label}</button>)}
          </div>
        </>
      ) : (
        <>
          <Guide mood="pekar" hop>{TRIAL.ready}</Guide>
          <button className="primary" onClick={onDaily} data-testid="trial-daily" autoFocus>{TRIAL.start}</button>
          <button className="ghost wide" onClick={onHome}>Till startsidan</button>
        </>
      )}
    </main>
  );
}

/** Efter blandade frågor och "Öva på dina missar". */
export function FreeResult({ result, onAgain, onMisses, onHome }: { result: SessionResult; onAgain: () => void; onMisses: () => void; onHome: () => void }) {
  const { summary: s, kind, player } = result;
  const left = missedItems(player).length;
  const misses = kind === 'MISSES';
  return (
    <main className="screen result" data-testid="result">
      <span className="eyebrow">{misses ? FREE.misses.title : FREE.mix.title}</span>
      <h1 className="headline" data-testid="score">{freeHeadline(s.correct, s.total)}</h1>
      <Guide mood={s.correct * 2 >= s.total ? 'glad' : 'fundersam'}>{freeBubble(kind, s.correct, s.total, left)}</Guide>
      <OrangeStatus player={player} />
      {showExtras(player) && <p className="next-line">+{s.xp} XP</p>}
      {showExtras(player) && <NewCards cards={result.newCards} />}
      <button className="primary" onClick={misses && left > 0 ? onMisses : onAgain} data-testid="again">{misses && left > 0 ? `Öva på ${left} till` : FREE.more}</button>
      {!misses && left > 0 && <button className="share" onClick={onMisses} data-testid="result-misses">{FREE.misses.title} ({left})</button>}
      <button className="ghost wide" onClick={onHome}>{FREE.home}</button>
      <Review records={result.records} />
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
      <button className="primary" onClick={onAgain}>{FREE.more}</button>
      <button className="ghost wide" onClick={onHome}>{FREE.home}</button>
      <Review records={result.records} />
    </main>
  );
}

/** Strategikort som låstes upp i passet. */
export function NewCards({ cards }: { cards: StrategyCard[] }) {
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
