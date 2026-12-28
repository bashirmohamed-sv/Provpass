// Spelskärmen i webbversionen: alla frågetyper, klocka, förlopp och feedbackpanel.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  comboMultiplier,
  gridFor,
  groupOf,
  KVA_OPTIONS,
  NOG_OPTIONS,
  type AnswerRecord,
  type KvaAnswer,
  type KvaItem,
  type McItem,
  type OrdItem,
  type PlayerState,
} from '../src/core';
import { CHARTS, PASSAGES } from '../src/game/content';
import { clockText, OVERTIME_NOTICE, verdictText, ANSWER_LABELS, DELPROV_INFO, NOG_HELP, NOG_HELP_AUTO_TIMES, pauseText } from '../src/game/copy';
import { useSession, type Session, type SessionOutcome, type SessionProgress, type SessionSource } from '../src/game/useSession';
import { ChartView } from './chart';
import { Cell, Icon, vibrate } from './ui';

/** Bred skärm (samma gräns som i styles.css): text och fråga bredvid varandra, och svaret förklaras i sidan. */
const isWide = () => window.matchMedia('(min-width: 860px)').matches;

/** Tid innan ordfrågor går vidare av sig själva efter rätt svar. Övriga frågor väntar på "Nästa". */
const ORD_AUTO_NEXT_MS = 2500;

export function Play({ source, player, title, onFinish, onQuit, initialRecords, onProgress, confirmQuit, quitLabel, timed, extras, onTipShown, backPresses = 0 }: {
  source: SessionSource;
  player: PlayerState;
  title: string;
  onFinish: (o: SessionOutcome) => void;
  onQuit: () => void;
  initialRecords?: AnswerRecord[];
  onProgress?: (e: SessionProgress) => void;
  quitLabel?: string;
  /** Klocka i provtakt. Av tills spelaren slår på den. */
  timed: boolean;
  /** Visa kombo (först när spelaren har kommit i gång). */
  extras: boolean;
  /** Dagens pass: fråga innan spelaren lämnar, eftersom en påbörjad fråga räknas som fel. */
  confirmQuit?: boolean;
  onTipShown: (tip: string) => void;
  /** Ökar när spelaren trycker på webbläsarens bakåtknapp under dagens pass. */
  backPresses?: number;
}) {
  const s = useSession({ source, player, onFinish, initialRecords, onProgress, timed });
  const answered = s.phase === 'feedback';
  const [asking, setAsking] = useState(false);
  const [help, setHelp] = useState(false);
  // Klockan står still så länge någon ruta är öppen.
  useLayoutEffect(() => {
    s.setPaused(asking || help);
  }, [asking, help, s.setPaused]);
  const quit = () => (confirmQuit ? setAsking(true) : onQuit());

  const firstBack = useRef(backPresses);
  useEffect(() => {
    if (backPresses === firstBack.current) return;
    firstBack.current = backPresses;
    // Bakåt stänger en öppen ruta, annars öppnas frågan om paus.
    if (help) setHelp(false);
    else setAsking((a) => !a);
  }, [backPresses, help]);

  // Ny fråga: börja överst. Nästa fråga om samma text: gå direkt till frågan.
  const labelRef = useRef<HTMLDivElement>(null);
  const shown = useRef(s.item);
  useLayoutEffect(() => {
    const prev = shown.current;
    if (!s.item || prev === s.item) return;
    shown.current = s.item;
    labelRef.current?.focus({ preventScroll: true });
    const sameText = !!prev && 'passageId' in s.item && !!s.item.passageId && groupOf(prev) === groupOf(s.item);
    if (sameText && !isWide()) document.querySelector('.mc-prompt')?.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [s.item]);

  useEffect(() => {
    if (!answered) return;
    vibrate(s.lastCorrect ? 15 : [30, 40, 30]);
  }, [answered, s.lastCorrect]);

  useEffect(() => {
    if (answered && !s.paused && s.lastCorrect && s.item?.delprov === 'ORD') {
      const t = setTimeout(s.next, ORD_AUTO_NEXT_MS);
      return () => clearTimeout(t);
    }
  }, [answered, s.paused, s.lastCorrect, s.next, s.item]);

  // Efter svaret: scrolla så att alternativen (med "Ditt svar" och "Rätt svar") syns ovanför panelen.
  useEffect(() => {
    if (!answered) return;
    const id = requestAnimationFrame(() => {
      const sheet = document.querySelector('.sheet') as HTMLElement | null;
      const marked = document.querySelector('.option.right, .option.yours-right, .option.yours-wrong, .dpad') as HTMLElement | null;
      const opts = document.querySelector('.options, .dpad') as HTMLElement | null;
      if (!sheet || !opts) return;
      if (isWide()) {
        sheet.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        return;
      }
      const room = window.innerHeight - sheet.offsetHeight - 12;
      const box = opts.getBoundingClientRect();
      // Får alla alternativ plats visas alla, annars i första hand de markerade.
      const target = box.height <= room ? box : (marked ?? opts).getBoundingClientRect();
      const delta = target.bottom - room;
      if (delta > 0) window.scrollBy({ top: delta, behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(id);
  }, [answered]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Har en knapp fokus sköter webbläsaren Enter själv.
      if (!answered || e.key !== 'Enter' || e.repeat || (e.target as Element).closest?.('button, a, summary, textarea')) return;
      s.next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, s.next]);

  if (!s.item) return null;
  const feedback = answered ? <FeedbackSheet s={s} /> : null;
  const split = 'passageId' in s.item && !!s.item.passageId || 'chartId' in s.item && !!s.item.chartId;
  const showCombo = extras && s.combo >= 2 && s.item.delprov === 'ORD';
  return (
    <main className={`screen play${answered ? ' with-sheet' : ''}${split ? ' split' : ''}`}>
      <div className="topbar">
        <button className="ghost" onClick={quit} data-testid="quit">{quitLabel ?? (confirmQuit ? 'Pausa' : 'Avsluta')}</button>
        <span className="topbar-title">{title}</span>
        {timed ? <Clock remainingMs={s.remainingMs} paceMs={s.paceMs} stopped={answered} /> : <span className="no-clock" />}
      </div>
      <span className="sr-only" role="status">{timed && !answered && s.remainingMs <= 0 ? OVERTIME_NOTICE : ''}</span>
      <ProgressDots s={s} />
      <div className="progress" ref={labelRef} tabIndex={-1}>
        <span data-testid="progress-label">{s.index + 1} av {s.total} · {DELPROV_INFO[s.item.delprov].title}</span>
        {showCombo && <b className="accent-text">Kombo ×{comboMultiplier('ORD', s.combo).toFixed(1).replace('.', ',')}</b>}
      </div>
      {s.item.delprov === 'ORD' ? (
        <OrdQuestion s={s} item={s.item} feedback={feedback} />
      ) : s.item.delprov === 'KVA' ? (
        <KvaQuestion s={s} item={s.item} feedback={feedback} />
      ) : (
        <McQuestion s={s} item={s.item} player={player} onTipShown={onTipShown} help={help} setHelp={setHelp} feedback={feedback} />
      )}
      {asking && (
        <Modal labelledBy="pause-title" testId="pause-dialog" onClose={() => setAsking(false)}>
            <h2 id="pause-title">Pausa dagens pass?</h2>
            <p>{pauseText(answered)}</p>
            <button className="primary" onClick={() => setAsking(false)}>Fortsätt spela</button>
            <button className="ghost wide" onClick={onQuit} data-testid="confirm-pause">Pausa</button>
        </Modal>
      )}
    </main>
  );
}

/** Klocka med sekunder. Den visar provtakten, inte hur långt man har kommit i passet. */
function Clock({ remainingMs, paceMs, stopped }: { remainingMs: number; paceMs: number; stopped: boolean }) {
  const text = clockText(remainingMs);
  const share = Math.max(0, Math.min(1, remainingMs / paceMs));
  const warn = !stopped && (remainingMs <= 5000 || share < 0.2);
  const r = 9;
  const circ = 2 * Math.PI * r;
  return (
    <span className={warn ? 'clock warn' : 'clock'} data-testid="clock" role="timer" aria-label={text.spoken}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r={r} className="clock-track" />
        <circle cx="11" cy="11" r={r} className="clock-fill" strokeDasharray={circ} strokeDashoffset={circ * (1 - share)} transform="rotate(-90 11 11)" />
      </svg>
      <span className="clock-text">
        <b data-testid="clock-seconds">{text.time}</b>
        <small>{text.label}</small>
      </span>
    </span>
  );
}

/** En punkt per fråga i passet: besvarade visar resultat, den aktuella har en ring. */
function ProgressDots({ s }: { s: Session }) {
  const done = gridFor(s.records);
  return (
    <div className="dots" aria-hidden="true">
      {Array.from({ length: s.total }, (_, i) => (
        <Cell key={i} cell={i < done.length ? done[i] : i === s.index ? 'current' : 'future'} size={18} />
      ))}
    </div>
  );
}

type OptionState = 'idle' | 'right' | 'yours-right' | 'yours-wrong' | 'other';

function optionState(i: number, correct: number | string, chosen: number | string | null, answered: boolean, value: number | string = i): OptionState {
  if (!answered) return 'idle';
  if (value === correct && value === chosen) return 'yours-right';
  if (value === correct) return 'right';
  if (value === chosen) return 'yours-wrong';
  return 'other';
}

/** Svarsalternativ. Efter svaret visas ✓/✗ och etiketter, inte bara färg. */
function Option({ letter, text, state, onClick, testId, lang }: { letter: string; text: string; state: OptionState; onClick: () => void; testId: string; /** Språk för texten, t.ex. 'en' i engelska frågor. */ lang?: string }) {
  const label = state === 'right' ? ANSWER_LABELS.correct : state === 'yours-right' || state === 'yours-wrong' ? ANSWER_LABELS.yours : null;
  return (
    <button className={`option ${state}`} disabled={state !== 'idle'} onClick={onClick} data-testid={testId}>
      <span className="letter">{letter}</span>
      <span className="option-text" lang={lang}>{text}</span>
      {label && (
        <span className="option-mark">
          <Icon name={state === 'yours-wrong' ? 'cross' : 'check'} size={16} />
          {label}
        </span>
      )}
    </button>
  );
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/** Kortkommandon som Ctrl+C och en nedhållen tangent är inte svar. */
const isShortcut = (e: KeyboardEvent) => e.ctrlKey || e.metaKey || e.altKey || e.repeat;

function useOptionKeys(s: Session, count: number) {
  const answered = s.phase === 'feedback';
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (answered || e.key.length !== 1 || s.paused || isShortcut(e)) return;
      const i = '12345'.indexOf(e.key) >= 0 ? '12345'.indexOf(e.key) : 'abcde'.indexOf(e.key.toLowerCase());
      if (i >= 0 && i < count) s.answer(i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, s.answer, count, s.paused]);
}

/** Visas bara på bred skärm, där de flesta har ett tangentbord. */
const KeyHint = ({ children }: { children: React.ReactNode }) => <p className="key-hint">{children}</p>;

function OrdQuestion({ s, item, feedback }: { s: Session; item: OrdItem; feedback: React.ReactNode }) {
  const pres = s.presentation!;
  const answered = s.phase === 'feedback';
  useOptionKeys(s, 5);
  return (
    <>
      <div className="word-box">
        <span className="muted">Vilket alternativ betyder ungefär samma sak?</span>
        <h2 className="word" data-testid="word">{item.word}</h2>
      </div>
      <div className="options">
        {pres.options.map((opt, i) => (
          <Option key={i} letter={LETTERS[i]} text={opt} state={optionState(i, pres.answer, s.lastChoice, answered)} onClick={() => s.answer(i)} testId={`opt-${i}`} />
        ))}
      </div>
      {feedback ?? <KeyHint>Du kan också svara med tangenterna A–E.</KeyHint>}
    </>
  );
}

const SWIPE_PX = 70;
/** Knapparna placeras som svepriktningarna, så att placeringen lär ut gesten. */
const DPAD: Array<{ a: KvaAnswer; label: string; arrow: string; area: string }> = [
  { a: 'C', label: 'Lika', arrow: '↑', area: 'up' },
  { a: 'A', label: 'I större', arrow: '←', area: 'left' },
  { a: 'B', label: 'II större', arrow: '→', area: 'right' },
  { a: 'D', label: 'Kan ej avgöras', arrow: '↓', area: 'down' },
];

function KvaQuestion({ s, item, feedback }: { s: Session; item: KvaItem; feedback: React.ReactNode }) {
  const answered = s.phase === 'feedback';
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const startRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const map: Record<string, KvaAnswer> = { ArrowLeft: 'A', ArrowRight: 'B', ArrowUp: 'C', ArrowDown: 'D' };
    const onKey = (e: KeyboardEvent) => {
      if (!answered && !s.paused && !isShortcut(e) && map[e.key]) {
        e.preventDefault();
        s.answer(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, s.answer, s.paused]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (answered || !e.isPrimary || e.button !== 0) return;
    startRef.current = { x: e.clientX, y: e.clientY };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!startRef.current || !e.isPrimary) return;
    setDrag({ x: e.clientX - startRef.current.x, y: e.clientY - startRef.current.y });
  };
  /** Svepet avbröts, t.ex. av en systemgest: det är inget svar. */
  const resetDrag = () => {
    startRef.current = null;
    setDrag({ x: 0, y: 0 });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!startRef.current || !e.isPrimary) return;
    // Räkna från själva händelsen: vid ett snabbt svep har den sista rörelsen inte hunnit ritas.
    const x = e.clientX - startRef.current.x;
    const y = e.clientY - startRef.current.y;
    resetDrag();
    if (Math.abs(x) > Math.abs(y) && Math.abs(x) > SWIPE_PX) s.answer(x < 0 ? 'A' : 'B');
    else if (Math.abs(y) > SWIPE_PX) s.answer(y < 0 ? 'C' : 'D');
  };
  const lean: KvaAnswer | null = Math.abs(drag.x) > Math.abs(drag.y)
    ? drag.x < -SWIPE_PX / 2 ? 'A' : drag.x > SWIPE_PX / 2 ? 'B' : null
    : drag.y < -SWIPE_PX / 2 ? 'C' : drag.y > SWIPE_PX / 2 ? 'D' : null;

  return (
    <>
      <p className="instruction"><span className="narrow-only">Svep kortet eller tryck på en knapp.</span><span className="wide-only">Vilken kvantitet är störst?</span></p>
      <div
        className="card"
        data-testid="card"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={resetDrag}
        style={{ transform: `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 25}deg)` }}
      >
        {item.premise && <p className="premise">{item.premise}</p>}
        <span className="qlabel">I</span>
        <span className="quantity" data-testid="q1">{item.quantityI}</span>
        <hr />
        <span className="qlabel">II</span>
        <span className="quantity" data-testid="q2">{item.quantityII}</span>
      </div>
      <div className="dpad">
        {DPAD.map((d) => {
          const st = optionState(0, item.answer, s.lastChoice, answered, d.a);
          const label = st === 'right' ? ANSWER_LABELS.correct : st === 'yours-right' || st === 'yours-wrong' ? ANSWER_LABELS.yours : null;
          return (
            <button key={d.a} className={`dpad-btn ${d.area} state-${st} ${lean === d.a ? 'lean' : ''}`} disabled={answered} onClick={() => s.answer(d.a)} aria-label={KVA_OPTIONS[d.a]} data-testid={`kva-${d.a}`}>
              <span className="arrow" aria-hidden="true">{d.arrow}</span>
              <span>{d.label}</span>
              {label && <span className="option-mark small"><Icon name={st === 'yours-wrong' ? 'cross' : 'check'} size={14} />{label}</span>}
            </button>
          );
        })}
      </div>
      {feedback ?? <KeyHint>Du kan också svara med piltangenterna.</KeyHint>}
    </>
  );
}

function McQuestion({ s, item, player, onTipShown, help, setHelp, feedback }: { feedback: React.ReactNode; s: Session; item: McItem; player: PlayerState; onTipShown: (tip: string) => void; help: boolean; setHelp: (open: boolean) => void }) {
  const answered = s.phase === 'feedback';
  const passage = item.passageId ? PASSAGES.get(item.passageId) : undefined;
  const chart = item.chartId ? CHARTS.get(item.chartId) : undefined;
  const labels = item.delprov === 'NOG' ? NOG_OPTIONS : item.options;
  useOptionKeys(s, labels.length);

  // NOG-hjälpen öppnas av sig själv de första gångerna. Klockan står still medan den är öppen.
  const autoShown = useRef(false);
  useEffect(() => {
    if (item.delprov === 'NOG' && !autoShown.current && (player.tipCounts.nog ?? 0) < NOG_HELP_AUTO_TIMES) {
      autoShown.current = true;
      setHelp(true);
      onTipShown('nog');
    }
  }, [item.delprov, player.tipCounts.nog, onTipShown, setHelp]);

  // Läsuppgifter: texten ligger i sidan. En knapp hjälper till att hoppa till frågan.
  const promptRef = useRef<HTMLDivElement>(null);
  const [promptVisible, setPromptVisible] = useState(true);
  useEffect(() => {
    if (!passage || !promptRef.current || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setPromptVisible(e.isIntersecting), { threshold: 0.1 });
    io.observe(promptRef.current);
    return () => io.disconnect();
  }, [passage]);

  return (
    <>
      <p className="instruction">{DELPROV_INFO[item.delprov].how}</p>
      {(passage || chart) && <div className="source">
      {passage && (
        <article className="passage" lang={passage.lang} data-testid="passage">
          <h3>{passage.title}</h3>
          {passage.text.split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
        </article>
      )}
      {chart && <ChartView chart={chart} />}
      </div>}
      <div className="task">
      <div className="mc-prompt" data-testid="mc-prompt" ref={promptRef}>
        {item.delprov === 'MEK' ? <MekSentence prompt={item.prompt} fill={answered ? item.options[item.answer] : null} /> : <p lang={passage?.lang}>{item.prompt}</p>}
        {item.statements && (
          <ol className="statements">
            <li><b>(1)</b> {item.statements[0]}</li>
            <li><b>(2)</b> {item.statements[1]}</li>
          </ol>
        )}
        {item.delprov === 'NOG' && (
          <p className="nog-help">
            Tillräcklig information för lösningen erhålls
            <button className="link" onClick={() => setHelp(true)} data-testid="nog-help-open">Hur funkar det?</button>
          </p>
        )}
      </div>
      <div className="options">
        {labels.map((opt, i) => (
          <Option key={i} letter={LETTERS[i]} text={opt} state={optionState(i, item.answer, s.lastChoice, answered)} onClick={() => s.answer(i)} testId={`opt-${i}`} lang={passage?.lang} />
        ))}
      </div>
      {feedback ?? <KeyHint>Du kan också svara med tangenterna A–{LETTERS[labels.length - 1]}.</KeyHint>}
      </div>
      {passage && !promptVisible && !answered && (
        <button className="jump" onClick={() => promptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} data-testid="jump-to-question">Till frågan ↓</button>
      )}
      {help && <NogHelp onClose={() => setHelp(false)} />}
    </>
  );
}

/** Dialogruta. Webbläsarens egen dialog håller kvar fokus i rutan och stängs med Escape. */
function Modal({ labelledBy, testId, onClose, children }: { labelledBy: string; testId: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector<HTMLElement>('.primary')?.focus({ preventScroll: true });
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className="modal-backdrop" aria-labelledby={labelledBy} data-testid={testId} onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <div className="modal">{children}</div>
    </dialog>
  );
}

function NogHelp({ onClose }: { onClose: () => void }) {
  return (
    <Modal labelledBy="nog-help-title" testId="nog-help" onClose={onClose}>
        <h2 id="nog-help-title">{NOG_HELP.title}</h2>
        <p>{NOG_HELP.intro}</p>
        <div className="example">
          {NOG_HELP.example.map((l) => <p key={l}>{l}</p>)}
        </div>
        <p>{NOG_HELP.solution}</p>
        <ul className="nog-options">
          {NOG_HELP.options.map((o) => <li key={o}>{o}</li>)}
        </ul>
        <button className="primary" onClick={onClose} data-testid="nog-help-close">{NOG_HELP.button}</button>
    </Modal>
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
          {i < parts.length - 1 && <span className={fill ? 'blank filled' : 'blank'}>{fill ? words[i] : ' '.repeat(8)}</span>}
        </React.Fragment>
      ))}
    </p>
  );
}

/** Panel längst ned efter svaret: rätt/fel med ikon, förklaring och "Nästa". */
function FeedbackSheet({ s }: { s: Session }) {
  const item = s.item!;
  const isLast = s.index + 1 >= s.total;
  return (
    <section className={s.lastCorrect ? 'sheet good' : 'sheet bad'} data-testid="feedback" aria-live="polite">
      <b className="verdict">
        <Icon name={s.lastCorrect ? 'check' : 'cross'} size={22} className={s.lastCorrect ? 'draw' : undefined} />
        {verdictText(!!s.lastCorrect, s.lastSlow)}
      </b>
      {item.delprov === 'KVA' && <p className="answer-line">Rätt svar: {KVA_OPTIONS[item.answer]}.</p>}
      <p>{item.explanation}</p>
      <button className="primary" onClick={s.next} data-testid="next" autoFocus>{isLast ? 'Se resultatet' : 'Nästa'}</button>
    </section>
  );
}
