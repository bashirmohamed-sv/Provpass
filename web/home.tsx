// Startsidan i webbversionen: ett stort nästa steg (src/game/next.ts), resten som rader under "Mer träning".
import React, { useMemo } from 'react';
import {
  dailyStreak,
  freezesLeft,
  KVANT,
  localDay,
  masteryProgress,
  nextReleaseAt,
  puzzleDay,
  puzzleNumber,
  suggestDelprov,
  VERBAL,
  type Delprov,
  type PlayerState,
} from '../src/core';
import {
  CLOCK,
  countdownText,
  dailyDifficultyLabel,
  DELPROV_INFO,
  forExam,
  FREE,
  freezeNoticeText,
  FUN_LEAD,
  FUN_TITLE,
  homeBubble,
  homeIntro,
  isFirstDay,
  MINIPROV,
  miniprovLeft,
  miniprovLength,
  missesText,
  partsIntro,
  passLengthText,
  pausedText,
  PRIVACY_LINK,
  PRIVACY_URL,
  PROGRESS_OPEN,
  SOURCE_NOTE,
  TRIAL,
} from '../src/game/copy';
import { ACCOUNT } from '../src/game/account';
import { mascot, mascotHead } from '../src/game/art';
import { dailyStarted, passItems } from '../src/game/dailyFlow';
import { examText } from '../src/game/exam';
import { bestMiniprov, MINIPROV_COUNT, MINIPROV_MINUTES } from '../src/game/miniprov';
import { moreRows, nextStep, partNote, type NextAction, type NextStep } from '../src/game/next';
import { missedItems } from '../src/game/practice';
import { type PlanAction } from '../src/game/plan';
import { PlanAsk, PlanStrip } from './plan';
import { OrangeStatus, ShareButton } from './result';
import { Guide, Meter, Pic, Squares, useNow } from './ui';

/** På webbplatsen står namnet i sidhuvudet, så sidan får en egen rubrik. */
const onSite = () => document.documentElement.classList.contains('site');

/** Namnet på knappen i det stora steget och i raden är samma, så att testerna hittar den var den än ligger. */
const STEP_ID: Record<NextStep['key'], string> = { trial: 'trial-start', miniprov: 'open-miniprov', start: 'plan-do-start', daily: 'daily-play', misses: 'start-misses', part: 'next-part', mix: 'start-mix' };
const ROW_ID = { mix: 'start-mix', misses: 'start-misses', exam: 'start-exam', miniprov: 'open-miniprov' } as const;

export function Home({ player, account, onDaily, onTrial, onPractice, onMix, onMisses, onExam, onMiniprov, onProgress, onDismissNotice, onTimed, onPlan, onPlanAction }: {
  player: PlayerState;
  /** Finns bara när inloggningen är påslagen. */
  account?: { loggedIn: boolean; open: () => void };
  onDaily: () => void;
  onTrial: () => void;
  onProgress: () => void;
  onPractice: (d: Delprov) => void;
  onMix: () => void;
  onMisses: () => void;
  /** En uppgift i provets längd. */
  onExam: () => void;
  onMiniprov: () => void;
  onDismissNotice: () => void;
  onTimed: (timed: boolean) => void;
  /** Gör eller ändra planen. */
  onPlan: () => void;
  onPlanAction: (a: PlanAction) => void;
}) {
  const now = useNow(30000);
  const dayKey = puzzleDay(now);
  const today = player.daily[dayKey];
  const days = dailyStreak(Object.keys(player.daily), dayKey, player.frozenDays);
  const started = dailyStarted(player, dayKey);
  const items = useMemo(() => passItems(dayKey), [dayKey]);
  const isNew = !player.trialDone && !player.plan;
  const suggested = suggestDelprov(player);
  const site = onSite();
  const step = nextStep(player, now, items.length);
  const rows = moreRows(player, step, now);
  // Första dagen finns bara en sak att trycka på. Klockan och valen kommer när man har kommit i gång.
  const firstDay = isFirstDay(player) && !player.plan;
  const bubble = today ? null : homeBubble(player, started !== null, items.length);
  const title = isNew ? FUN_TITLE : today ? 'Dagens pass är klart!' : forExam(player.goal) ? 'Dags att träna' : FUN_TITLE;
  const run = (a: NextAction) => {
    if (a === 'misses') onMisses();
    else if (a === 'daily') onDaily();
    else if (a === 'trial') onTrial();
    else if (a === 'mix') onMix();
    else if (a === 'exam') onExam();
    else if (a === 'miniprov') onMiniprov();
    else if (a === 'tour') onPlanAction(a);
    else onPractice(a);
  };
  const dailyTitle = <>Dagens pass <span className="daily-number">#{puzzleNumber(dayKey)}</span></>;
  const dailyLine = started !== null ? pausedText(started, items.length) : `${passLengthText(items)}. Samma frågor för alla i dag.`;

  return (
    <main className="screen home" id="dagens">
      <h1 className="brand">{site ? title : <><Pic picture={mascotHead()} width={52} /> Klyftig</>}</h1>
      <p className="sub" data-testid="sub">{examText(player.goal, localDay(now)) ?? (isNew && site ? FUN_LEAD : homeIntro(player.goal))}</p>

      {player.freezeNotice && player.freezeNotice.length > 0 && (
        <div className="notice" role="status" data-testid="freeze-notice">
          <p>{freezeNoticeText(player.freezeNotice, freezesLeft(player, dayKey))}</p>
          <button className="ghost" onClick={onDismissNotice}>OK</button>
        </div>
      )}

      {player.plan && <PlanStrip player={player} plan={player.plan} passLength={items.length} onChange={onPlan} />}
      {bubble && <Guide mood="pekar" hop>{bubble}</Guide>}

      <div className="home-top">
        <section className={firstDay ? 'step look' : 'step'} data-testid={step.key === 'trial' ? 'trial-card' : step.key === 'daily' ? 'daily-card' : 'next-step'} data-step={step.key}>
          <div className="step-body">
            <div className="daily-head">
              <h2 className="step-title">{step.key === 'daily' ? dailyTitle : step.title}</h2>
              {step.key === 'daily' && days > 0 && <span className="streak" data-testid="streak">{days} {days === 1 ? 'dag' : 'dagar'} i rad</span>}
            </div>
            <p className="step-text" data-testid={step.key === 'daily' && started !== null ? 'daily-paused' : 'step-text'}>{step.key === 'daily' ? dailyLine : step.text}</p>
            {step.key === 'daily' && started === null && <p className="step-text soft">{dailyDifficultyLabel(dayKey)}</p>}
            <button className="daily-play" onClick={() => run(step.action)} data-testid={STEP_ID[step.key]}>{step.key === 'daily' && started !== null ? 'Fortsätt dagens pass' : step.button}</button>
          </div>
          <Pic picture={{ ...mascot(step.key === 'trial' || today ? 'glad' : 'pekar'), label: '' }} width={150} className={step.key === 'trial' ? 'step-pic always' : 'step-pic'} />
        </section>

        <section className="more" id="ova" data-testid="free">
          <h2 className="section-title">{isNew ? FREE.other : FREE.title}</h2>
          <div className="rows">
            {today && (
              <div className="row result-row" data-testid="daily-card">
                <span className="row-text">
                  <b>{dailyTitle}: {today.correct} av {today.total} rätt</b>
                  <small>{days > 0 && <span data-testid="streak">{days} {days === 1 ? 'dag' : 'dagar'} i rad. </span>}Nytt pass om {countdownText(nextReleaseAt(now) - now)}.</small>
                  <Squares grid={today.grid} size={20} />
                </span>
                <ShareButton result={today} />
              </div>
            )}
            {isNew && step.key !== 'trial' && <Row title={TRIAL.cardTitle} text={TRIAL.cardText} onClick={onTrial} testId="trial-card" />}
            {!today && step.key !== 'daily' && <div data-testid="daily-card"><Row title={dailyTitle} text={dailyLine} onClick={onDaily} testId="daily-play" /></div>}
            {rows.map((r) => <Row key={r.key} title={r.title} text={r.text} onClick={() => run(r.key)} testId={ROW_ID[r.key]} />)}
          </div>
          {!player.plan && <PlanAsk onPlan={onPlan} />}
        </section>
      </div>

      <section id="trana">
        <h2 className="section-title">Träna en del i taget</h2>
        <p className="section-intro">{partsIntro(player.goal)}</p>
        <div className="parts-status">
          <OrangeStatus player={player} width={72} />
          {!isNew && !firstDay && <button className="link" onClick={onProgress} data-testid="open-progress">{PROGRESS_OPEN}</button>}
        </div>
        <DelprovGroup title="Ord och text" list={VERBAL} player={player} suggested={suggested} onPractice={onPractice} />
        <DelprovGroup title="Siffror och logik" list={KVANT} player={player} suggested={suggested} onPractice={onPractice} />
        {!isNew && !firstDay && (
          <button className="clock-switch" role="switch" aria-checked={player.timed} onClick={() => onTimed(!player.timed)} data-testid="clock-switch">
            <span><b>{CLOCK.title}</b><small>{player.timed ? CLOCK.on : CLOCK.off}</small></span>
            <span className="knob" aria-hidden="true" />
          </button>
        )}
      </section>
      <p className="footer">
        {SOURCE_NOTE}
      </p>
      {account && <button className="link account-link" onClick={account.open} data-testid="open-account">{account.loggedIn ? ACCOUNT.mine : ACCOUNT.login}</button>}
      <a className="privacy-link" href={PRIVACY_URL} data-testid="privacy-link">{PRIVACY_LINK}</a>
    </main>
  );
}

/** En rad under "Mer träning". Hela raden är knappen. */
function Row({ title, text, onClick, testId }: { title: React.ReactNode; text: string; onClick: () => void; testId: string }) {
  return (
    <button className="row" onClick={onClick} data-testid={testId}>
      <span className="row-text"><b>{title}</b><small>{text}</small></span>
      <span className="chevron" aria-hidden="true" />
    </button>
  );
}

/** Efter dagens pass (resultatskärmen): blandat utan slut, missade frågor och miniprov. */
export function FreePractice({ player, title, onMix, onMisses, onMiniprov }: {
  player: PlayerState;
  title: string;
  onMix: () => void;
  onMisses: () => void;
  onMiniprov: () => void;
}) {
  const now = useNow(15000);
  const misses = useMemo(() => missedItems(player).length, [player.reviews]);
  const best = bestMiniprov(player);
  const open = player.miniprov;
  return (
    <section className="free">
      <h2 className="section-title">{title}</h2>
      <p className="section-intro">{FREE.intro}</p>
      <div className="free-cards">
        <button className="free-card main" onClick={onMix} data-testid="start-mix">
          <b>{FREE.mix.title}</b><span>{FREE.mix.text}</span><em>{FREE.mix.button}</em>
        </button>
        {misses > 0 && (
          <button className="free-card" onClick={onMisses} data-testid="start-misses">
            <b>{FREE.misses.title}</b><span>{missesText(misses)}</span><em>{FREE.misses.button}</em>
          </button>
        )}
                <button className="free-card" onClick={onMiniprov} data-testid="open-miniprov">
          <b>{MINIPROV.title}</b>
          <span>{open ? miniprovLeft(open.deadline, now) : `${miniprovLength(MINIPROV_COUNT, MINIPROV_MINUTES)}. Facit när du har lämnat in.${best ? ` Bäst hittills: ${best.correct} av ${best.total}.` : ''}`}</span>
          <em>{open ? MINIPROV.resume : MINIPROV.button}</em>
        </button>
      </div>
    </section>
  );
}

function DelprovGroup({ title, list, player, suggested, onPractice }: {
  title: string;
  list: readonly Delprov[];
  player: PlayerState;
  suggested: Delprov | null;
  onPractice: (d: Delprov) => void;
}) {
  return (
    <section className="group">
      <h3 className="group-title">{title}</h3>
      <div className="cards">
        {list.map((d) => {
          const info = DELPROV_INFO[d];
          const m = masteryProgress(player.rating[d]);
          return (
            <button key={d} className={d === suggested ? 'game suggested' : 'game'} onClick={() => onPractice(d)} data-testid={`practice-${d}`}>
              {d === suggested && <span className="badge">Föreslås i dag</span>}
              <span className="game-name">{info.title}</span>
              {partNote(player, d) && <span className="game-how">{partNote(player, d)}</span>}
              {player.answered[d] === 0 ? (
                <span className="game-level muted">Inte tränat än</span>
              ) : (
                <span className="game-level">
                  <span>{m.name}</span>
                  <Meter value={m.progress} label={`${info.title}: ${m.name}`} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
