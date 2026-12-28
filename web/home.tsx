// Startsidan i webbversionen.
import React from 'react';
import {
  archiveDays,
  dailyStreak,
  formatDuration,
  freezesLeft,
  KVANT,
  masteryProgress,
  nextReleaseAt,
  puzzleDay,
  puzzleNumber,
  suggestDelprov,
  VERBAL,
  type Delprov,
  type PlayerState,
} from '../src/core';
import { cardById, type StrategyCard } from '../src/game/strategy';
import {
  ARCHIVE_INTRO,
  ARCHIVE_TITLE,
  countdownText,
  dayLabel,
  dailyDifficultyLabel,
  DELPROV_INFO,
  freezeNoticeText,
  HOW_IT_WORKS,
  pausedText,
  PRIVACY_LINK,
  PRIVACY_URL,
  PROGRESS_OPEN,
} from '../src/game/copy';
import { dailyStarted } from '../src/game/dailyFlow';
import { ShareButton } from './result';
import { Meter, Squares, useNow } from './ui';

/** På webbplatsen står namnet i sidhuvudet, så sidan får en egen rubrik. */
const onSite = () => document.documentElement.classList.contains('site');

export function Home({ player, onDaily, onPractice, onArchive, onProgress, onDismissNotice }: {
  player: PlayerState;
  onDaily: () => void;
  onProgress: () => void;
  onPractice: (d: Delprov) => void;
  onArchive: (dayKey: string) => void;
  onDismissNotice: () => void;
}) {
  const now = useNow(30000);
  const dayKey = puzzleDay(now);
  const today = player.daily[dayKey];
  const days = dailyStreak(Object.keys(player.daily), dayKey, player.frozenDays);
  const started = dailyStarted(player, dayKey);
  const freezes = freezesLeft(player, dayKey);
  // Ny spelare: inga nollor, inget streak-piller, utan en kort förklaring.
  const isNew = Object.keys(player.daily).length === 0 && player.xp === 0;
  const suggested = suggestDelprov(player);

  return (
    <main className="screen home" id="dagens">
      <h1 className="brand">{onSite() ? 'Träna inför högskoleprovet' : 'Provpass'}</h1>
      <p className="sub">{onSite() ? 'Börja med dagens pussel eller välj en del av provet.' : 'Träna inför högskoleprovet, fem minuter i taget.'}</p>

      {player.freezeNotice && player.freezeNotice.length > 0 && (
        <div className="notice" role="status" data-testid="freeze-notice">
          <p>{freezeNoticeText(player.freezeNotice, freezes)}</p>
          <button className="ghost" onClick={onDismissNotice}>OK</button>
        </div>
      )}

      <div className="home-grid">
      <section className={today ? 'daily done' : 'daily'} data-testid="daily-card">
        <div className="daily-head">
          <h2 className="daily-title">Dagens pussel <span className="daily-number">#{puzzleNumber(dayKey)}</span></h2>
          {!isNew && <span className="streak" data-testid="streak">{days} {days === 1 ? 'dag' : 'dagar'} i rad</span>}
        </div>
        {today ? (
          <>
            <Squares grid={today.grid} />
            <p className="daily-score">{today.correct} av {today.total} rätt · {formatDuration(today.timeMs)}</p>
            <ShareButton result={today} onDark />
            <p className="daily-next">Klart för idag. Nytt pussel om {countdownText(nextReleaseAt(now) - now)}.</p>
          </>
        ) : started !== null ? (
          <>
            <p className="daily-info" data-testid="daily-paused">{pausedText(started)}</p>
            <button className="daily-play" onClick={onDaily} data-testid="daily-play">Fortsätt dagens pussel</button>
          </>
        ) : (
          <>
            <p className="daily-info">8 frågor, en från varje del av högskoleprovet. Samma för alla i dag.</p>
            <p className="daily-info soft">{dailyDifficultyLabel(dayKey)} · cirka 10 minuter</p>
            <button className="daily-play" onClick={onDaily} data-testid="daily-play">Spela dagens pussel</button>
          </>
        )}
        {!isNew && <p className="freezes soft" data-testid="freezes">Streakfrysar kvar den här månaden: {freezes}</p>}
      </section>

      <div className="home-info">
      {isNew ? (
        <section className="how" data-testid="how-it-works">
          <h2>Så funkar det</h2>
          <ol>{HOW_IT_WORKS.map((t) => <li key={t}>{t}</li>)}</ol>
        </section>
      ) : (
        <div className="stats">
          <div className="stat"><b>{days}</b><span>{days === 1 ? 'dag i rad' : 'dagar i rad'}</span></div>
          <div className="stat"><b>{Object.keys(player.daily).length}</b><span>dagspussel</span></div>
          <div className="stat"><b>{player.xp}</b><span>XP</span></div>
        </div>
      )}
      {!isNew && <button className="progress-open" onClick={onProgress} data-testid="open-progress">{PROGRESS_OPEN}</button>}
      </div>

      <div className="home-train" id="trana">
      <h2 className="section-title">Träna en del i taget</h2>
      <p className="section-intro">Högskoleprovet har åtta delar: fyra med ord och text, fyra med siffror. Ett pass tar cirka fem minuter.</p>
      <DelprovGroup title="Ord och text" list={VERBAL} player={player} suggested={suggested} onPractice={onPractice} />
      <DelprovGroup title="Siffror och logik" list={KVANT} player={player} suggested={suggested} onPractice={onPractice} />
      </div>
      <div className="home-more">
      <Archive player={player} dayKey={dayKey} onArchive={onArchive} />
      <Strategy player={player} />
      </div>
      </div>
      <p className="footer">
        Uppgifterna är skrivna för Provpass och appen är inte kopplad till UHR. Gamla prov finns gratis på studera.nu.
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

/** Tidigare dagars pussel. Spelade dagar visar rutorna, ospelade går att spela i efterhand. */
function Archive({ player, dayKey, onArchive }: { player: PlayerState; dayKey: string; onArchive: (d: string) => void }) {
  const days = archiveDays(dayKey);
  if (days.length === 0) return null;
  return (
    <section className="archive" id="tidigare" data-testid="archive">
      <h2 className="section-title">{ARCHIVE_TITLE}</h2>
      <p className="section-intro">{ARCHIVE_INTRO}</p>
      <ul className="archive-list">
        {days.map((d) => {
          const played = player.daily[d] ?? player.archive[d];
          return (
            <li key={d} className="archive-row" data-testid={`archive-${d}`}>
              <span className="archive-day">
                <b>#{puzzleNumber(d)}</b> {dayLabel(d)}
                {player.archive[d] && !player.daily[d] && <small className="muted"> · i efterhand</small>}
              </span>
              {played ? (
                <span className="archive-done"><Squares grid={played.grid} size={14} /><span className="muted">{played.correct}/{played.total}</span></span>
              ) : (
                <button className="archive-play" onClick={() => onArchive(d)} data-testid={`archive-play-${d}`}>Spela</button>
              )}
            </li>
          );
        })}
      </ul>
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
              <span className="game-how">{d === 'KVA' && onSite() ? 'Vilket är störst, I eller II?' : info.how}</span>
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
