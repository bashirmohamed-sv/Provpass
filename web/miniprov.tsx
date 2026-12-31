// Miniprovet i webbversionen: startsida, själva provet och resultatet. Logiken ligger i src/game/miniprov.ts.
import React, { useEffect, useRef, useState } from 'react';
import { DELPROV, isMiniprovOver, type Delprov, type Item, type MiniprovProgress, type PlayerState } from '../src/core';
import { clockText, DELPROV_INFO, handInText, MINIPROV, miniprovBubble, miniprovLength } from '../src/game/copy';
import { MINIPROV_COUNT, MINIPROV_MINUTES, miniprovOptions, bestMiniprov, type MiniprovOutcome } from '../src/game/miniprov';
import { trainText, weakestPart } from '../src/game/plan';
import { hasSource, langOf, Prompt, Quantities, Source } from './item';
import { Modal } from './play';
import { NewCards, OrangeStatus } from './result';
import { Review } from './review';
import { Guide, Icon, Meter, useNow } from './ui';

export function MiniprovIntro({ player, onStart, onBack }: { player: PlayerState; onStart: () => void; onBack: () => void }) {
  const best = bestMiniprov(player);
  return (
    <main className="screen miniprov-intro" data-testid="miniprov-intro">
      <button className="ghost back" onClick={onBack}>‹ Tillbaka</button>
      <h1 className="page-title">{MINIPROV.title}</h1>
      <p className="section-intro">{MINIPROV.intro}</p>
      <p className="miniprov-length"><Icon name="clock" size={22} /><b>{miniprovLength(MINIPROV_COUNT, MINIPROV_MINUTES)}</b></p>
      <ul className="miniprov-rules">{MINIPROV.rules.map((r) => <li key={r}><Icon name="check" size={18} />{r}</li>)}</ul>
      {best && <p className="muted">Bäst hittills: {best.correct} av {best.total} rätt.</p>}
      <button className="primary" onClick={onStart} data-testid="miniprov-start">{MINIPROV.start}</button>
    </main>
  );
}

export function Miniprov({ progress, items, onAnswer, onHandIn, onLeave }: {
  progress: MiniprovProgress;
  items: readonly Item[];
  onAnswer: (itemId: string, choice: number) => void;
  onHandIn: () => void;
  onLeave: () => void;
}) {
  const now = useNow(500);
  const left = progress.deadline - now;
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex((i) => progress.choices[i.id] === undefined)));
  const [asking, setAsking] = useState<'hand-in' | 'leave' | null>(null);
  const item = items[index];
  const options = miniprovOptions(progress, item, index);
  const chosen = progress.choices[item.id];
  const unanswered = items.filter((i) => progress.choices[i.id] === undefined).length;
  const last = index === items.length - 1;

  // Tiden är slut: provet lämnas in av sig självt, en gång.
  const over = isMiniprovOver(progress, now);
  const done = useRef(false);
  useEffect(() => {
    if (!over || done.current) return;
    done.current = true;
    onHandIn();
  }, [over, onHandIn]);

  const top = useRef<HTMLDivElement>(null);
  const go = (i: number) => {
    setIndex(i);
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (asking || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const i = 'abcde'.indexOf(e.key.toLowerCase());
      if (i >= 0 && i < options.length) onAnswer(item.id, i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [asking, item.id, options.length, onAnswer]);

  const time = clockText(Math.max(1, left)).time;
  return (
    <main className={hasSource(item) ? 'screen play split' : 'screen play'} data-testid="miniprov">
      <h1 className="sr-only">{MINIPROV.title}</h1>
      <div className="topbar">
        <button className="ghost" onClick={() => setAsking('leave')} data-testid="miniprov-leave">{MINIPROV.leave}</button>
        <span className={left < 120000 ? 'clock warn' : 'clock'} role="timer" aria-label={`${Math.max(0, Math.ceil(left / 60000))} minuter kvar`} data-testid="miniprov-clock">
          <Icon name="clock" size={20} /><span className="clock-text"><b>{time}</b><small>kvar</small></span>
        </span>
        <button className="ghost" onClick={() => setAsking('hand-in')} data-testid="hand-in">{MINIPROV.handIn}</button>
      </div>
      <nav className="exam-nav" aria-label="Frågor">
        {items.map((it, i) => {
          const has = progress.choices[it.id] !== undefined;
          return (
            <button key={it.id} className={has ? 'done' : undefined} aria-current={i === index ? 'step' : undefined} aria-label={`Fråga ${i + 1}, ${has ? 'besvarad' : 'obesvarad'}`} onClick={() => go(i)} data-testid={`q-${i + 1}`}>{i + 1}</button>
          );
        })}
      </nav>
      <div className="progress" ref={top} tabIndex={-1}><span data-testid="progress-label">{index + 1} av {items.length} · {DELPROV_INFO[item.delprov].title}</span></div>
      <Source item={item} />
      <div className="task">
        {item.delprov === 'ORD' ? <div className="word-box"><span className="muted">Vilket alternativ betyder ungefär samma sak?</span><h2 className="word" data-testid="word">{item.word}</h2></div>
          : item.delprov === 'KVA' ? <Quantities item={item} />
          : <div className="mc-prompt" data-testid="mc-prompt"><Prompt item={item} /></div>}
        <div className="options">
          {options.map((text, i) => (
            <button key={i} className={i === chosen ? 'option idle chosen' : 'option idle'} aria-pressed={i === chosen} onClick={() => onAnswer(item.id, i)} data-testid={`opt-${i}`}>
              <span className="letter">{'ABCDE'[i]}</span><span className="option-text" lang={langOf(item)}>{text}</span>
              {i === chosen && <span className="option-mark"><Icon name="check" size={16} />Valt</span>}
            </button>
          ))}
        </div>
        <div className="exam-steps">
          <button className="ghost" disabled={index === 0} onClick={() => go(index - 1)}>‹ Förra</button>
          {last ? <button className="primary" onClick={() => setAsking('hand-in')}>{MINIPROV.handIn}</button> : <button className="primary" onClick={() => go(index + 1)} data-testid="next">Nästa</button>}
        </div>
      </div>
      {asking === 'hand-in' && (
        <Modal labelledBy="hand-in-title" testId="hand-in-dialog" onClose={() => setAsking(null)}>
          <h2 id="hand-in-title">Lämna in miniprovet?</h2>
          <p>{handInText(unanswered)}</p>
          <button className="primary" onClick={onHandIn} data-testid="confirm-hand-in">{MINIPROV.handIn}</button>
          <button className="ghost wide" onClick={() => setAsking(null)}>Fortsätt skriva</button>
        </Modal>
      )}
      {asking === 'leave' && (
        <Modal labelledBy="leave-title" testId="leave-dialog" onClose={() => setAsking(null)}>
          <h2 id="leave-title">Lämna miniprovet?</h2>
          <p>Dina svar är sparade, men klockan fortsätter att gå. Du kan komma tillbaka från startsidan.</p>
          <button className="primary" onClick={() => setAsking(null)}>Fortsätt skriva</button>
          <button className="ghost wide" onClick={onLeave} data-testid="confirm-leave">Lämna</button>
        </Modal>
      )}
    </main>
  );
}

export function MiniprovResultScreen({ outcome, saveAsk, previousBest, timeUp, onAgain, onMisses, onPractice, onHome }: {
  outcome: MiniprovOutcome;
  /** Klyftans fråga om att spara (web/account.tsx). */
  saveAsk?: React.ReactNode;
  previousBest: number | null;
  timeUp: boolean;
  onAgain: () => void;
  /** Saknas när det inte finns några missar. */
  onMisses?: () => void;
  onPractice: (d: Delprov) => void;
  onHome: () => void;
}) {
  const { result: r } = outcome;
  const per = r.total / DELPROV.length;
  const weakest = weakestPart(r, outcome.player);
  return (
    <main className="screen result" data-testid="miniprov-result">
      <span className="eyebrow">{MINIPROV.title}</span>
      <h1 className="headline" data-testid="score">{r.correct} av {r.total} rätt</h1>
      <Guide mood={r.correct * 2 >= r.total ? 'glad' : 'fundersam'}>{timeUp ? MINIPROV.timeUp : miniprovBubble(r.correct, r.total, previousBest)}</Guide>
      {previousBest !== null && <p className="next-line">Bäst innan: {previousBest} av {r.total}.</p>}
      <ul className="exam-parts">
        {DELPROV.map((d) => {
          const n = r.parts[d] ?? 0;
          return <li key={d}><span>{DELPROV_INFO[d].title}</span><Meter value={n / per} label={`${DELPROV_INFO[d].title}: ${n} av ${per} rätt`} /><b>{n}/{per}</b></li>;
        })}
      </ul>
      {saveAsk}
      {onMisses && <button className="primary" onClick={onMisses} data-testid="result-misses">Öva på dina missar</button>}
      {weakest && <button className="share" onClick={() => onPractice(weakest)} data-testid="train-weakest">{trainText(weakest)}</button>}
      <button className={onMisses ? 'share' : 'primary'} onClick={onAgain}>{MINIPROV.again}</button>
      <button className="ghost wide" onClick={onHome}>Till startsidan</button>
      <p className="next-line">{MINIPROV.note}</p>
      <NewCards cards={outcome.newCards} />
      <Review records={outcome.records} />
      <OrangeStatus player={outcome.player} />
    </main>
  );
}
