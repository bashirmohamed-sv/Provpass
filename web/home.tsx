// Startsidan i webbversionen.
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
  showExtras,
  suggestDelprov,
  VERBAL,
  type Delprov,
  type PlayerState,
} from '../src/core';
import { cardById, type StrategyCard } from '../src/game/strategy';
import {
  FREE,
  forExam,
  FUN_LEAD,
  FUN_TITLE,
  MINIPROV,
  miniprovLeft,
  miniprovLength,
  missesText,
  homeBubble,
  homeIntro,
  isFirstDay,
  partsIntro,
  CLOCK,
  countdownText,
  dailyDifficultyLabel,
  DELPROV_INFO,
  freezeNoticeText,
  passLengthText,
  pausedText,
  PRIVACY_LINK,
  PRIVACY_URL,
  PROGRESS_OPEN,
  TRIAL,
} from '../src/game/copy';
import { mascot, mascotHead } from '../src/game/art';
import { dailyStarted, passItems } from '../src/game/dailyFlow';
import { examText } from '../src/game/exam';
import { bestMiniprov, MINIPROV_COUNT, MINIPROV_MINUTES } from '../src/game/miniprov';
import { missedItems } from '../src/game/practice';
import { startDone, type PlanAction } from '../src/game/plan';
import { PlanAsk, PlanCard } from './plan';
import { OrangeStatus, ShareButton } from './result';
import { Guide, Meter, Pic, Squares, useNow } from './ui';

/** På webbplatsen står namnet i sidhuvudet, så sidan får en egen rubrik. */
const onSite = () => document.documentElement.classList.contains('site');

export function Home({ player, onDaily, onTrial, onPractice, onMix, onMisses, onMiniprov, onProgress, onDismissNotice, onTimed, onPlan, onPlanAction }: {
  player: PlayerState;
  onDaily: () => void;
  onTrial: () => void;
  onProgress: () => void;
  onPractice: (d: Delprov) => void;
  onMix: () => void;
  onMisses: () => void;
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
  const freezes = freezesLeft(player, dayKey);
  const extras = showExtras(player);
  // Ny besökare: "prova på" är det enda som lyfts fram. Allt annat finns, men viskar.
  const isNew = !player.trialDone && !player.plan;
  const suggested = suggestDelprov(player);
  const site = onSite();
  // Första dagen finns bara en sak att trycka på. Klockan och valen kommer när man har kommit i gång.
  const firstDay = isFirstDay(player) && !player.plan;
  const bubble = today ? null : homeBubble(player, started !== null, items.length);
  // Så länge planen har något att börja med är det den som lyfts fram, inte dagens pass.
  const startFirst = !!player.plan && !startDone(player, player.plan);
  const showStrategy = extras && player.strategy.unlocked.length > 0;
  const title = isNew ? FUN_TITLE : today ? 'Dagens pass är klart!' : forExam(player.goal) ? 'Dags att träna' : FUN_TITLE;

  return (
    <main className="screen home" id="dagens">
      <h1 className="brand">{site ? (title) : <><Pic picture={mascotHead()} width={52} /> Klyftig</>}</h1>
      <p className="sub" data-testid="sub">{examText(player.goal, localDay(now)) ?? (isNew && site ? FUN_LEAD : homeIntro(player.goal))}</p>

      {player.freezeNotice && player.freezeNotice.length > 0 && (
        <div className="notice" role="status" data-testid="freeze-notice">
          <p>{freezeNoticeText(player.freezeNotice, freezes)}</p>
          <button className="ghost" onClick={onDismissNotice}>OK</button>
        </div>
      )}

      {player.plan && <PlanCard player={player} plan={player.plan} passLength={items.length} onAction={onPlanAction} onChange={onPlan} />}

      {bubble && <Guide mood="pekar" hop>{bubble}</Guide>}

      {isNew && player.miniprov && (
        <button className="free-card main open-exam" onClick={onMiniprov} data-testid="open-miniprov">
          <b>{MINIPROV.title}</b><span>{miniprovLeft(player.miniprov.deadline, now)}</span><em>{MINIPROV.resume}</em>
        </button>
      )}
      {isNew && (
        <section className="trial" data-testid="trial-card">
          <Pic picture={{ ...mascot('glad'), label: '' }} width={150} className="trial-pic" />
          <div>
            <h2>{TRIAL.cardTitle}</h2>
            <p>{TRIAL.cardText}</p>
            <button className="primary" onClick={onTrial} data-testid="trial-start">{TRIAL.cardButton}</button>
          </div>
        </section>
      )}

      <div className="home-grid">
      <section className={today ? 'daily done' : isNew || startFirst ? 'daily quiet' : firstDay ? 'daily look' : 'daily'} data-testid="daily-card">
        <div className="daily-head">
          <h2 className="daily-title">Dagens pass <span className="daily-number">#{puzzleNumber(dayKey)}</span></h2>
          {days > 0 && <span className="streak" data-testid="streak">{days} {days === 1 ? 'dag' : 'dagar'} i rad</span>}
        </div>
        {today ? (
          <>
            <Squares grid={today.grid} />
            <p className="daily-score">{today.correct} av {today.total} rätt</p>
            <button className="daily-play" onClick={onMix} data-testid="keep-going">{FREE.more}</button>
            <ShareButton result={today} onDark />
            <Pic picture={{ ...mascot('glad'), label: '' }} width={150} className="daily-pic" />
            <p className="daily-next">Nytt pass om {countdownText(nextReleaseAt(now) - now)}.</p>
          </>
        ) : started !== null ? (
          <>
            <p className="daily-info" data-testid="daily-paused">{pausedText(started, items.length)}</p>
            <button className="daily-play" onClick={onDaily} data-testid="daily-play">Fortsätt dagens pass</button>
          </>
        ) : (
          <>
            <p className="daily-info">{passLengthText(items)}. Samma frågor för alla i dag.</p>
            {!isNew && <p className="daily-info soft">{dailyDifficultyLabel(dayKey)}</p>}
            <button className="daily-play" onClick={onDaily} data-testid="daily-play">Starta dagens pass</button>
          </>
        )}
      </section>

      {!isNew && <FreePractice player={player} title={today ? FREE.after : FREE.title} only={firstDay ? 'mix' : undefined} onMix={onMix} onMisses={onMisses} onMiniprov={onMiniprov} />}

      <div className="home-info">
        <section className="orange-card">
          <OrangeStatus player={player} width={112} />
          {!isNew && !firstDay && <button className="progress-open" onClick={onProgress} data-testid="open-progress">{PROGRESS_OPEN}</button>}
          {extras && <p className="extras" data-testid="extras">{player.xp} XP · fridagar kvar den här månaden: <span data-testid="freezes">{freezes}</span></p>}
        </section>
        {!isNew && !firstDay && (
          <button className="clock-switch" role="switch" aria-checked={player.timed} onClick={() => onTimed(!player.timed)} data-testid="clock-switch">
            <span><b>{CLOCK.title}</b><small>{player.timed ? CLOCK.on : CLOCK.off}</small></span>
            <span className="knob" aria-hidden="true" />
          </button>
        )}
        {!player.plan && <PlanAsk onPlan={onPlan} />}
      </div>


      <div className={showStrategy ? 'home-train' : 'home-train full'} id="trana">
      <h2 className="section-title">Träna en del i taget</h2>
      <p className="section-intro">{partsIntro(player.goal)}</p>
      <DelprovGroup title="Ord och text" list={VERBAL} player={player} suggested={suggested} onPractice={onPractice} />
      <DelprovGroup title="Siffror och logik" list={KVANT} player={player} suggested={suggested} onPractice={onPractice} />
      </div>
      {showStrategy && <div className="home-more"><Strategy player={player} /></div>}
      </div>
      <p className="footer">
        Uppgifterna är skrivna för Klyftig och appen är inte kopplad till UHR. Gamla prov finns gratis på studera.nu.
      </p>
      <a className="privacy-link" href={PRIVACY_URL} data-testid="privacy-link">{PRIVACY_LINK}</a>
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

/** Öva utöver dagens pass: blandat utan slut, missade frågor och miniprov. */
export function FreePractice({ player, title, only, onMix, onMisses, onMiniprov }: {
  player: PlayerState;
  title: string;
  /** Första dagen visas bara de blandade frågorna. */
  only?: 'mix';
  onMix: () => void;
  onMisses: () => void;
  onMiniprov: () => void;
}) {
  const now = useNow(15000);
  const misses = useMemo(() => missedItems(player).length, [player.reviews]);
  const best = bestMiniprov(player);
  const open = player.miniprov;
  return (
    <section className="free" id="ova" data-testid="free">
      <h2 className="section-title">{title}</h2>
      <p className="section-intro">{FREE.intro}</p>
      <div className="free-cards">
        <button className="free-card main" onClick={onMix} data-testid="start-mix">
          <b>{FREE.mix.title}</b><span>{FREE.mix.text}</span><em>{FREE.mix.button}</em>
        </button>
        {!only && misses > 0 && (
          <button className="free-card" onClick={onMisses} data-testid="start-misses">
            <b>{FREE.misses.title}</b><span>{missesText(misses)}</span><em>{FREE.misses.button}</em>
          </button>
        )}
        {!only && (
          <button className="free-card" onClick={onMiniprov} data-testid="open-miniprov">
            <b>{MINIPROV.title}</b>
            <span>{open ? miniprovLeft(open.deadline, now) : `${miniprovLength(MINIPROV_COUNT, MINIPROV_MINUTES)}. Facit när du har lämnat in.${best ? ` Bäst hittills: ${best.correct} av ${best.total}.` : ''}`}</span>
            <em>{open ? MINIPROV.resume : MINIPROV.button}</em>
          </button>
        )}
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
              <span className="game-how">{info.how}</span>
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
