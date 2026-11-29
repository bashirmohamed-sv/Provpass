// Webbversion av prototypen. Samma spellogik och innehåll som Expo-appen
// (src/core, src/game, src/content); bara utseende och gester skiljer sig.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  comboMultiplier,
  dailyStreak,
  formatDuration,
  KVA_OPTIONS,
  masteryLevel,
  nextReleaseAt,
  parseState,
  puzzleDay,
  puzzleNumber,

  shareText,
  KVANT,
  NOG_OPTIONS,
  VERBAL,
  freezesLeft,
  refreshForDay,
  type AnswerRecord,
  type ChartSpec,
  type DailyResult,
  type Delprov,
  type KvaAnswer,
  type KvaItem,
  type McItem,
  type OrdItem,
  type PlayerState,
} from '../src/core';
import { layoutChart } from '../src/game/chartLayout';
import { CHARTS, itemsFor, PASSAGES } from '../src/game/content';
import {
  countdownText,
  dailyDifficultyLabel,
  DELPROV_INFO,
  freezeNoticeText,
  pausedText,
  pauseText,
  GRID_LEGEND,
  ratingDeltaText,
  resultHeadline,
  sessionTitle,
  weakestDelprov,
} from '../src/game/copy';
import { applyDailyProgress, dailyStarted, startDaily } from '../src/game/dailyFlow';
import {
  completeDaily,
  completePractice,
  useSession,
  type Session,
  type SessionOutcome,
  type SessionProgress,
  type SessionResult,
  type SessionSource,
} from '../src/game/useSession';

// ---------- Lagring och enhet ----------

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

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* inte tillgängligt */
  }
}

/** Uppdaterar komponenten med jämna mellanrum (nedräkning, byte av pusseldag). */
function useNow(intervalMs: number) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

// ---------- App ----------

type Screen =
  | { name: 'home' }
  | { name: 'play'; source: SessionSource; dayKey?: string; initialRecords?: AnswerRecord[]; player?: PlayerState; key: number }
  | { name: 'result'; result: SessionResult };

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
  const now = useNow(60000);
  const dayKeyNow = puzzleDay(now);
  useEffect(() => {
    setPlayer((p) => refreshForDay(p, dayKeyNow));
  }, [dayKeyNow, setPlayer]);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    setScreen({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, []);

  const finish = useCallback(
    (outcome: SessionOutcome, dayKey?: string) => {
      const result = outcome.kind === 'DAILY' && dayKey ? completeDaily(outcome, dayKey) : completePractice(outcome);
      setPlayer(() => result.player);
      setScreen({ name: 'result', result });
    },
    [setPlayer],
  );

  const daily = useCallback(() => {
    const start = startDaily(player);
    setPlayer(() => start.player);
    if (start.outcome) {
      finish(start.outcome, start.dayKey);
      return;
    }
    setScreen({ name: 'play', source: { kind: 'DAILY', fixed: start.items }, dayKey: start.dayKey, initialRecords: start.records, player: start.player, key: Date.now() });
  }, [player, setPlayer, finish]);

  if (screen.name === 'home') {
    return <Home player={player} onDaily={daily} onPractice={practice} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  }
  if (screen.name === 'play') {
    const { dayKey } = screen;
    const isDaily = screen.source.kind === 'DAILY' && !!dayKey;
    return (
      <Play
        key={screen.key}
        source={screen.source}
        player={screen.player ?? player}
        initialRecords={screen.initialRecords}
        onProgress={isDaily ? (e) => setPlayer((p) => applyDailyProgress(p, dayKey!, e)) : undefined}
        confirmQuit={isDaily}
        title={isDaily ? `Dagens HP #${puzzleNumber(dayKey!)}` : sessionTitle(screen.source.kind)}
        onFinish={(o) => finish(o, dayKey)}
        onQuit={home}
      />
    );
  }
  const r = screen.result;
  return r.daily ? (
    <DailyResultScreen result={r} onHome={home} onPractice={practice} />
  ) : (
    <PracticeResult result={r} onAgain={() => practice(r.kind as Delprov)} onHome={home} />
  );
}

// ---------- Startsidan ----------

function Home({ player, onDaily, onPractice, onDismissNotice }: {
  player: PlayerState;
  onDaily: () => void;
  onPractice: (d: Delprov) => void;
  onDismissNotice: () => void;
}) {
  const now = useNow(30000);
  const dayKey = puzzleDay(now);
  const today = player.daily[dayKey];
  const days = dailyStreak(Object.keys(player.daily), dayKey, player.frozenDays);
  const started = dailyStarted(player, dayKey);
  const freezes = freezesLeft(player, dayKey);

  return (
    <main className="screen">
      <h1 className="brand">Provpass</h1>
      <p className="sub">Träna inför högskoleprovet, fem minuter i taget.</p>

      {player.freezeNotice && player.freezeNotice.length > 0 && (
        <div className="notice" role="status" data-testid="freeze-notice">
          <p>{freezeNoticeText(player.freezeNotice, freezes)}</p>
          <button className="ghost" onClick={onDismissNotice}>OK</button>
        </div>
      )}

      <section className={today ? 'daily done' : 'daily'} data-testid="daily-card">
        <div className="daily-head">
          <span className="daily-title">Dagens HP #{puzzleNumber(dayKey)}</span>
          <span className="streak" data-testid="streak">{days} {days === 1 ? 'dag' : 'dagar'} i rad</span>
        </div>
        {today ? (
          <>
            <Squares grid={today.grid} />
            <p className="daily-score">{today.correct} av {today.total} rätt · {formatDuration(today.timeMs)}</p>
            <ShareButton result={today} />
            <p className="daily-next">Klart för idag. Nytt pussel om {countdownText(nextReleaseAt(now) - now)}.</p>
          </>
        ) : (
          <>
            {started !== null ? (
              <>
                <p className="daily-info" data-testid="daily-paused">{pausedText(started)}</p>
                <button className="daily-play" onClick={onDaily} data-testid="daily-play">Fortsätt dagens pussel</button>
              </>
            ) : (
              <>
                <p className="daily-info">{dailyDifficultyLabel(dayKey)} · 8 uppgifter, en från varje del av provet · cirka 10 minuter</p>
                <p className="daily-info muted-light">Samma pussel för alla i dag. Jämför med dina vänner.</p>
                <button className="daily-play" onClick={onDaily} data-testid="daily-play">Spela dagens pussel</button>
              </>
            )}
          </>
        )}
        <p className="freezes" data-testid="freezes">Streakfrysar kvar den här månaden: {freezes}</p>
      </section>

      <div className="stats">
        <div className="stat"><b>{player.xp}</b><span>XP</span></div>
        <div className="stat"><b>{player.bestCombo}</b><span>bästa kombo</span></div>
        <div className="stat"><b>{Object.keys(player.daily).length}</b><span>dagspussel</span></div>
      </div>

      <h2 className="section-title">Träna en del i taget</h2>
      <p className="section-intro">Högskoleprovet har åtta delar: fyra med ord och text, fyra med siffror. Välj en del och träna i cirka fem minuter.</p>
      <DelprovGroup title="Verbal del · ord och text" list={VERBAL} player={player} onPractice={onPractice} />
      <DelprovGroup title="Kvantitativ del · siffror och logik" list={KVANT} player={player} onPractice={onPractice} />
      <p className="footer">
        Prototyp. Uppgifterna är skrivna för Provpass och appen är inte kopplad till UHR. Gamla prov finns gratis på studera.nu.
      </p>
    </main>
  );
}

function DelprovGroup({ title, list, player, onPractice }: { title: string; list: readonly Delprov[]; player: PlayerState; onPractice: (d: Delprov) => void }) {
  return (
    <section className="group">
      <h3 className="group-title">{title}</h3>
      {list.map((d) => {
        const info = DELPROV_INFO[d];
        const m = masteryLevel(player.rating[d]);
        return (
          <button key={d} className="game" onClick={() => onPractice(d)} data-testid={`practice-${d}`}>
            <span className="game-body">
              <span className="game-name">{info.title}</span>
              <span className="game-how">{info.how}</span>
              <span className="game-meta">{d} · {info.length} · Nivå: {m.name}</span>
            </span>
            <span className="play">Träna ›</span>
          </button>
        );
      })}
    </section>
  );
}

function Squares({ grid, size = 'md' }: { grid: string; size?: 'md' | 'lg' }) {
  return (
    <div className={`squares ${size}`} aria-label={GRID_LEGEND} data-testid="squares">
      {grid.split('').map((c, i) => <span key={i} className={`sq ${c}`} />)}
    </div>
  );
}

function ShareButton({ result }: { result: DailyResult }) {
  const [state, setState] = useState<'idle' | 'copied' | 'manual'>('idle');
  const text = shareText(result);
  const copy = async () => {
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
      <button className="share" onClick={copy} data-testid="share">
        {state === 'copied' ? 'Kopierat! Klistra in i en chatt' : 'Kopiera resultatet och dela'}
      </button>
      {state === 'manual' && (
        <textarea className="share-text" readOnly value={text} rows={3} onFocus={(e) => e.currentTarget.select()} autoFocus data-testid="share-text" />
      )}
    </>
  );
}

// ---------- Spelskärmen ----------

function Play({ source, player, title, onFinish, onQuit, initialRecords, onProgress, confirmQuit }: {
  source: SessionSource;
  player: PlayerState;
  title: string;
  onFinish: (o: SessionOutcome) => void;
  onQuit: () => void;
  initialRecords?: AnswerRecord[];
  onProgress?: (e: SessionProgress) => void;
  /** Dagens HP: fråga innan spelaren lämnar, eftersom en påbörjad fråga räknas som fel. */
  confirmQuit?: boolean;
}) {
  const s = useSession({ source, player, onFinish, initialRecords, onProgress });
  const answered = s.phase === 'feedback';
  const [asking, setAsking] = useState(false);
  const quit = () => (confirmQuit ? setAsking(true) : onQuit());

  useEffect(() => {
    if (!answered) return;
    if (s.lastCorrect) {
      vibrate(15);
      const t = setTimeout(s.next, s.item?.delprov === 'KVA' ? 1600 : 1100);
      return () => clearTimeout(t);
    }
    vibrate([30, 40, 30]);
  }, [answered, s.lastCorrect, s.next, s.item]);

  // Tangentbord: Enter går vidare efter ett felsvar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (answered && e.key === 'Enter') s.next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, s.next]);

  if (!s.item) return null;
  const showCombo = s.combo >= 2 && s.item.delprov === 'ORD';
  return (
    <main className="screen">
      <div className="topbar">
        <button className="ghost" onClick={quit} data-testid="quit">{confirmQuit ? 'Pausa' : 'Avsluta'}</button>
        <span className="topbar-title">{title}</span>
        <span className="combo">{showCombo ? <b className="accent">×{comboMultiplier('ORD', s.combo).toFixed(1).replace('.', ',')}</b> : null}</span>
      </div>
      <div className="progress">
        <span>{s.index + 1} / {s.total} · {DELPROV_INFO[s.item.delprov].title}</span>
        <span>{s.correctCount} rätt</span>
      </div>
      <TimerBar remainingMs={answered ? 0 : s.remainingMs} paceMs={s.paceMs} />
      {s.item.delprov === 'ORD' ? (
        <OrdQuestion s={s} item={s.item} />
      ) : s.item.delprov === 'KVA' ? (
        <KvaQuestion s={s} item={s.item} />
      ) : (
        <McQuestion s={s} item={s.item} />
      )}
      {answered && (
        <div className="feedback" data-testid="feedback">
          <b className={s.lastCorrect ? 'good-text' : 'bad-text'}>
            {s.lastCorrect ? 'Rätt!' : s.lastTimedOut ? 'Tiden tog slut.' : 'Inte riktigt.'}
            {s.item.delprov === 'KVA' ? ` Svar: ${KVA_OPTIONS[s.item.answer]}.` : ''}
          </b>
          <p>{s.item.explanation}</p>
          {!s.lastCorrect && <button className="primary" onClick={s.next} data-testid="next">Fortsätt</button>}
        </div>
      )}
      {asking && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="pause-title" data-testid="pause-dialog">
          <div className="modal">
            <h2 id="pause-title">Pausa dagens pussel?</h2>
            <p>{pauseText(answered)}</p>
            <button className="primary" onClick={() => setAsking(false)} autoFocus>Fortsätt spela</button>
            <button className="ghost" onClick={onQuit} data-testid="confirm-pause">Pausa</button>
          </div>
        </div>
      )}
    </main>
  );
}

function TimerBar({ remainingMs, paceMs }: { remainingMs: number; paceMs: number }) {
  const share = Math.max(0, Math.min(1, remainingMs / paceMs));
  return (
    <div className="timer" role="progressbar" aria-label="Tid kvar" aria-valuenow={Math.ceil(remainingMs / 1000)}>
      <div className={share < 0.25 ? 'fill warn' : 'fill'} style={{ width: `${share * 100}%` }} />
    </div>
  );
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function OrdQuestion({ s, item }: { s: Session; item: OrdItem }) {
  const pres = s.presentation!;
  const answered = s.phase === 'feedback';

  // Tangentbord: 1–5 eller A–E.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (answered) return;
      const i = '12345'.indexOf(e.key) >= 0 ? '12345'.indexOf(e.key) : 'abcde'.indexOf(e.key.toLowerCase());
      if (i >= 0 && e.key.length === 1) s.answer(i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, s.answer]);

  return (
    <>
      <div className="word-box">
        <span className="muted">Vilket alternativ betyder ungefär samma sak?</span>
        <h2 className="word" data-testid="word">{item.word}</h2>
      </div>
      <div className="options">
        {pres.options.map((opt, i) => {
          const cls = answered ? (i === pres.answer ? 'option good' : i === s.lastChoice ? 'option bad' : 'option') : 'option';
          return (
            <button key={i} className={cls} disabled={answered} onClick={() => s.answer(i)} data-testid={`opt-${i}`}>
              <span className="letter">{LETTERS[i]}</span>{opt}
            </button>
          );
        })}
      </div>
    </>
  );
}

const SHORT: Record<KvaAnswer, string> = { A: 'I större', B: 'II större', C: 'Lika', D: 'Kan ej avgöras' };
const SWIPE_PX = 70;

function KvaQuestion({ s, item }: { s: Session; item: KvaItem }) {
  const answered = s.phase === 'feedback';
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const startRef = useRef<{ x: number; y: number } | null>(null);

  // Piltangenter motsvarar svepen.
  useEffect(() => {
    const map: Record<string, KvaAnswer> = { ArrowLeft: 'A', ArrowRight: 'B', ArrowUp: 'C', ArrowDown: 'D' };
    const onKey = (e: KeyboardEvent) => {
      if (!answered && map[e.key]) {
        e.preventDefault();
        s.answer(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, s.answer]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (answered) return;
    startRef.current = { x: e.clientX, y: e.clientY };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!startRef.current) return;
    setDrag({ x: e.clientX - startRef.current.x, y: e.clientY - startRef.current.y });
  };
  const onPointerUp = () => {
    if (!startRef.current) return;
    const { x, y } = drag;
    startRef.current = null;
    setDrag({ x: 0, y: 0 });
    if (Math.abs(x) > Math.abs(y) && Math.abs(x) > SWIPE_PX) s.answer(x < 0 ? 'A' : 'B');
    else if (Math.abs(y) > SWIPE_PX) s.answer(y < 0 ? 'C' : 'D');
  };

  const lean = Math.abs(drag.x) > Math.abs(drag.y)
    ? drag.x < -SWIPE_PX / 2 ? 'A' : drag.x > SWIPE_PX / 2 ? 'B' : null
    : drag.y < -SWIPE_PX / 2 ? 'C' : drag.y > SWIPE_PX / 2 ? 'D' : null;

  return (
    <>
      <div className={lean === 'C' ? 'hint on' : 'hint'}>↑ Lika</div>
      <div className="vagen-mid">
        <div className={lean === 'A' ? 'hint side on' : 'hint side'}>←<br />I<br />större</div>
        <div
          className={answered ? (s.lastCorrect ? 'card good' : 'card bad') : 'card'}
          data-testid="card"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ transform: `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 25}deg)` }}
        >
          {item.premise && <p className="premise">{item.premise}</p>}
          <span className="qlabel">I</span>
          <span className="quantity" data-testid="q1">{item.quantityI}</span>
          <hr />
          <span className="qlabel">II</span>
          <span className="quantity" data-testid="q2">{item.quantityII}</span>
        </div>
        <div className={lean === 'B' ? 'hint side on' : 'hint side'}>→<br />II<br />större</div>
      </div>
      <div className={lean === 'D' ? 'hint on' : 'hint'}>↓ Kan ej avgöras</div>
      {!answered && (
        <div className="kva-buttons">
          {(['A', 'B', 'C', 'D'] as KvaAnswer[]).map((a) => (
            <button key={a} className="small" onClick={() => s.answer(a)} aria-label={KVA_OPTIONS[a]} data-testid={`kva-${a}`}>{SHORT[a]}</button>
          ))}
        </div>
      )}
    </>
  );
}

const LETTERS5 = ['A', 'B', 'C', 'D', 'E'];

function McQuestion({ s, item }: { s: Session; item: McItem }) {
  const answered = s.phase === 'feedback';
  const passage = item.passageId ? PASSAGES.get(item.passageId) : undefined;
  const chart = item.chartId ? CHARTS.get(item.chartId) : undefined;
  const optionLabels = item.delprov === 'NOG' ? NOG_OPTIONS : item.options;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (answered || e.key.length !== 1) return;
      const i = '12345'.indexOf(e.key) >= 0 ? '12345'.indexOf(e.key) : 'abcde'.indexOf(e.key.toLowerCase());
      if (i >= 0 && i < optionLabels.length) s.answer(i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, s.answer, optionLabels.length]);

  return (
    <>
      <p className="instruction">{DELPROV_INFO[item.delprov].how}</p>
      {passage && <PassageView title={passage.title} text={passage.text} lang={passage.lang} />}
      {chart && <ChartView chart={chart} />}
      <div className="mc-prompt" data-testid="mc-prompt">
        {item.delprov === 'MEK' ? <MekSentence prompt={item.prompt} fill={answered ? item.options[item.answer] : null} /> : <p>{item.prompt}</p>}
        {item.statements && (
          <ol className="statements">
            <li><b>(1)</b> {item.statements[0]}</li>
            <li><b>(2)</b> {item.statements[1]}</li>
          </ol>
        )}
        {item.delprov === 'NOG' && <p className="nog-help">Tillräcklig information för lösningen erhålls</p>}
      </div>
      <div className="options">
        {optionLabels.map((opt, i) => {
          const cls = answered ? (i === item.answer ? 'option good' : i === s.lastChoice ? 'option bad' : 'option') : 'option';
          return (
            <button key={i} className={cls} disabled={answered} onClick={() => s.answer(i)} data-testid={`opt-${i}`}>
              <span className="letter">{LETTERS5[i]}</span>{opt}
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Mening med luckor. Efter svaret fylls luckorna med rätt ord. */
function MekSentence({ prompt, fill }: { prompt: string; fill: string | null }) {
  const parts = prompt.split('___');
  const words = fill ? fill.split(' – ') : [];
  return (
    <p className="mek">
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {p}
          {i < parts.length - 1 && <span className={fill ? 'blank filled' : 'blank'}>{fill ? words[i] : '\u00A0'.repeat(8)}</span>}
        </React.Fragment>
      ))}
    </p>
  );
}

function PassageView({ title, text, lang }: { title: string; text: string; lang: 'sv' | 'en' }) {
  return (
    <article className="passage" lang={lang} data-testid="passage">
      <h3>{title}</h3>
      {text.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
    </article>
  );
}

function ChartView({ chart }: { chart: ChartSpec }) {
  return (
    <figure className="chart" data-testid="chart">
      <figcaption>
        <b>{chart.title}</b>
        <span>{chart.unit}{chart.source ? ` · ${chart.source}` : ''}</span>
      </figcaption>
      {chart.kind === 'table' ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th />{chart.columns.map((c) => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {chart.rows.map((r) => (
                <tr key={r.label}><th scope="row">{r.label}</th>{r.values.map((v, i) => <td key={i}>{String(v).replace('.', ',')}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ChartSvg chart={chart} />
      )}
    </figure>
  );
}

function ChartSvg({ chart }: { chart: Exclude<ChartSpec, { kind: 'table' }> }) {
  const l = layoutChart(chart);
  return (
    <>
      <svg viewBox={`0 0 ${l.width} ${l.height}`} role="img" aria-label={chart.title}>
        {l.shapes.map((sh, i) => {
          switch (sh.t) {
            case 'rect': return <rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} fill={sh.fill} rx={2} />;
            case 'line': return <line key={i} x1={sh.x1} y1={sh.y1} x2={sh.x2} y2={sh.y2} stroke={sh.stroke} strokeWidth={sh.width} />;
            case 'path': return <polyline key={i} points={sh.points.map((p) => p.join(',')).join(' ')} fill="none" stroke={sh.stroke} strokeWidth={sh.width} strokeLinejoin="round" />;
            case 'circle': return <circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.fill} />;
            case 'text': return <text key={i} x={sh.x} y={sh.y} fontSize={sh.size} fill={sh.fill} textAnchor={sh.anchor} fontWeight={sh.bold ? 700 : 400}>{sh.text}</text>;
          }
        })}
      </svg>
      {l.legend.length > 0 && (
        <div className="legend-row">
          {l.legend.map((x) => <span key={x.name}><i style={{ background: x.color }} />{x.name}</span>)}
        </div>
      )}
    </>
  );
}

// ---------- Resultat ----------

function DailyResultScreen({ result, onHome, onPractice }: { result: SessionResult; onHome: () => void; onPractice: (d: Delprov) => void }) {
  const now = useNow(30000);
  const d = result.daily!.result;
  const weakest = weakestDelprov(result.records);
  const days = dailyStreak(Object.keys(result.player.daily), result.daily!.dayKey, result.player.frozenDays);
  return (
    <main className="screen result" data-testid="result">
      <span className="tag center">DAGENS HP #{d.number}</span>
      <h2 className="headline" data-testid="score">{d.correct} av {d.total} rätt</h2>
      <Squares grid={d.grid} size="lg" />
      <p className="legend">{GRID_LEGEND}</p>
      <div className="grid">
        <div className="stat"><b>{formatDuration(d.timeMs)}</b><span>tid</span></div>
        <div className="stat"><b data-testid="result-streak">{days}</b><span>{days === 1 ? 'dag i rad' : 'dagar i rad'}</span></div>
        <div className="stat"><b>+{result.summary.xp}</b><span>XP</span></div>
        <div className="stat"><b>{result.summary.bestCombo}</b><span>bästa kombo</span></div>
      </div>
      <ShareButton result={d} />
      <p className="daily-next center">Nytt pussel om {countdownText(nextReleaseAt(now) - now)}.</p>
      {weakest ? (
        <button className="primary" onClick={() => onPractice(weakest)}>
          Träna {DELPROV_INFO[weakest].title.toLowerCase()}, där du tappade mest
        </button>
      ) : (
        <button className="primary" onClick={onHome}>Träna en del i taget</button>
      )}
      <button className="ghost" onClick={onHome}>Klart för idag</button>
    </main>
  );
}

function PracticeResult({ result, onAgain, onHome }: { result: SessionResult; onAgain: () => void; onHome: () => void }) {
  const { summary: s } = result;
  const d = result.kind as Delprov;
  const m = masteryLevel(result.ratingAfter[d]);
  return (
    <main className="screen result" data-testid="result">
      <span className="tag center">{DELPROV_INFO[d].title.toUpperCase()}</span>
      <div className="stars" aria-label={`${s.stars} av 3 stjärnor`}>
        {[0, 1, 2].map((i) => <span key={i} className={i < s.stars ? 'star on' : 'star'}>★</span>)}
      </div>
      <h2 className="headline">{resultHeadline(s)}</h2>
      <div className="grid">
        <div className="stat"><b data-testid="score">{s.correct}/{s.total}</b><span>rätt</span></div>
        <div className="stat"><b>{s.points}</b><span>poäng</span></div>
        <div className="stat"><b>+{s.xp}</b><span>XP</span></div>
        <div className="stat"><b>{s.bestCombo}</b><span>bästa kombo</span></div>
      </div>
      <div className="infobox">
        <b>Förmåga {ratingDeltaText(result.ratingBefore[d], result.ratingAfter[d])}</b>
        <span>Nivå i {DELPROV_INFO[d].title.toLowerCase()}: {m.name}{m.next ? ` · ${Math.max(0, Math.round(m.next - result.ratingAfter[d]))} kvar till nästa nivå` : ''}</span>
        {!s.allWithinPace && s.correct > 0 && <span>Tips: några rätta svar tog längre tid än provtakten. Snabbhet ger den tredje stjärnan.</span>}
      </div>
      <button className="primary" onClick={onAgain}>Spela ett pass till</button>
      <button className="ghost" onClick={onHome}>Klart för nu</button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
