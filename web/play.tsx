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
import { ANSWER_LABELS, clockText, DELPROV_INFO, OVERTIME_NOTICE, pauseText, REPORT_LABEL, reportUrl, verdictText } from '../src/game/copy';
import { LESSON_TEXT, lessonTip, MEK_CLUES } from '../src/game/lessons';
import { useSession, type Session, type SessionOutcome, type SessionProgress, type SessionSource } from '../src/game/useSession';
import { ChartView } from './chart';
import { Lesson } from './lesson';
import { Cell, Guide, Icon, isWide, revealAboveSheet, vibrate } from './ui';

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

  // Efter svaret: visa alternativen ovanför panelen.
  useEffect(() => {
    if (answered) return revealAboveSheet();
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
  // Lektionen visas i stället för frågan: av sig själv första gången, och när man trycker på "Hur gör man?".
  const lesson = s.lesson ?? (help ? s.item.delprov : null);
  const closeLesson = () => {
    if (s.lesson) {
      onTipShown(lessonTip(s.lesson));
      s.lessonDone();
    }
    setHelp(false);
  };
  const feedback = answered ? <FeedbackSheet s={s} /> : null;
  const split = !lesson && ('passageId' in s.item && !!s.item.passageId || 'chartId' in s.item && !!s.item.chartId);
  const showCombo = extras && s.combo >= 2 && s.item.delprov === 'ORD';
  return (
    <main className={`screen play${answered ? ' with-sheet' : ''}${split ? ' split' : ''}`}>
      <div className="topbar">
        <button className="ghost" onClick={quit} data-testid="quit">{quitLabel ?? (confirmQuit ? 'Pausa' : 'Avsluta')}</button>
        <span className="topbar-title">{title}</span>
        {lesson ? <button className="ghost" onClick={closeLesson} data-testid="lesson-skip">{LESSON_TEXT.skip}</button> : timed ? <Clock remainingMs={s.remainingMs} paceMs={s.paceMs} stopped={answered} /> : <span className="no-clock" />}
      </div>
      <span className="sr-only" role="status">{timed && !answered && !lesson && s.remainingMs <= 0 ? OVERTIME_NOTICE : ''}</span>
      <ProgressDots s={s} />
      {lesson ? <Lesson key={`${lesson}-${s.index}`} kind={lesson} onDone={closeLesson} /> : <>
      <div className="progress" ref={labelRef} tabIndex={-1}>
        <span data-testid="progress-label">{s.index + 1} av {s.total} · {DELPROV_INFO[s.item.delprov].title}</span>
        {showCombo && <b className="accent-text">Kombo ×{comboMultiplier('ORD', s.combo).toFixed(1).replace('.', ',')}</b>}
        {!answered && !s.coach && <button className="link how" onClick={() => setHelp(true)} data-testid="how">{LESSON_TEXT.open}</button>}
      </div>
      {s.coach && !answered && <div className="coach" data-testid="coach"><Guide mood="pekar" width={84} hop>{s.coach}</Guide></div>}
      {s.item.delprov === 'ORD' ? (
        <OrdQuestion s={s} item={s.item} feedback={feedback} />
      ) : s.item.delprov === 'KVA' ? (
        <KvaQuestion s={s} item={s.item} feedback={feedback} />
      ) : (
        <McQuestion s={s} item={s.item} feedback={feedback} />
      )}
      </>}
      {asking && (
        <Modal labelledBy="pause-title" testId="pause-dialog" onClose={() => setAsking(false)}>
            <h2 id="pause-title">Pausa dagens pass?</h2>
            <p>{pauseText(answered || !!s.lesson)}</p>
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

function useOptionKeys(s: Session, count: number, choices?: readonly KvaAnswer[]) {
  const answered = s.phase === 'feedback';
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (answered || e.key.length !== 1 || s.paused || isShortcut(e)) return;
      const i = '12345'.indexOf(e.key) >= 0 ? '12345'.indexOf(e.key) : 'abcde'.indexOf(e.key.toLowerCase());
      if (i >= 0 && i < count) s.answer(choices ? choices[i] : i);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, s.answer, count, s.paused, choices]);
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

const KVA_KEYS: readonly KvaAnswer[] = ['A', 'B', 'C', 'D'];

/** Två storheter och fyra svar. Korta storheter ligger bredvid varandra, långa under varandra. */
function KvaQuestion({ s, item, feedback }: { s: Session; item: KvaItem; feedback: React.ReactNode }) {
  const answered = s.phase === 'feedback';
  useOptionKeys(s, 4, KVA_KEYS);
  const short = Math.max(item.quantityI.length, item.quantityII.length) <= 12;
  return (
    <>
      <p className="instruction">{DELPROV_INFO.KVA.how}</p>
      <div className="card" data-testid="card">
        {item.premise && <p className="premise">{item.premise}</p>}
        <div className={short ? 'quantities side' : 'quantities'}>
          <div><span className="qlabel">I</span><span className="quantity" data-testid="q1">{item.quantityI}</span></div>
          <div><span className="qlabel">II</span><span className="quantity" data-testid="q2">{item.quantityII}</span></div>
        </div>
      </div>
      <div className="options">
        {KVA_KEYS.map((a) => (
          <Option key={a} letter={a} text={KVA_OPTIONS[a]} state={optionState(0, item.answer, s.lastChoice, answered, a)} onClick={() => s.answer(a)} testId={`kva-${a}`} />
        ))}
      </div>
      {feedback ?? <KeyHint>Du kan också svara med tangenterna A–D.</KeyHint>}
    </>
  );
}

function McQuestion({ s, item, feedback }: { feedback: React.ReactNode; s: Session; item: McItem }) {
  const answered = s.phase === 'feedback';
  const passage = item.passageId ? PASSAGES.get(item.passageId) : undefined;
  const chart = item.chartId ? CHARTS.get(item.chartId) : undefined;
  const labels = item.delprov === 'NOG' ? NOG_OPTIONS : item.options;
  useOptionKeys(s, labels.length);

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
        {item.delprov === 'MEK' ? <MekSentence prompt={item.prompt} fill={answered ? item.options[item.answer] : null} clue={answered ? MEK_CLUES[item.id] : undefined} /> : <p lang={passage?.lang}>{item.prompt}</p>}
        {item.statements && (
          <ol className="statements">
            <li><b>(1)</b> {item.statements[0]}</li>
            <li><b>(2)</b> {item.statements[1]}</li>
          </ol>
        )}
        {item.delprov === 'NOG' && (
          <p className="nog-help">
            Tillräcklig information för lösningen erhålls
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

/** Mening med luckor. Efter svaret fylls luckorna med rätt ord, och ledtråden lyser upp om den är känd. */
function MekSentence({ prompt, fill, clue }: { prompt: string; fill: string | null; clue?: string }) {
  const parts = prompt.split('___');
  const words = fill ? fill.split(' – ') : [];
  return (
    <p className="mek">
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {clue && p.includes(clue) ? <>{p.slice(0, p.indexOf(clue))}<mark>{clue}</mark>{p.slice(p.indexOf(clue) + clue.length)}</> : p}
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
      <a className="report" href={reportUrl(item.id)} data-testid="report">{REPORT_LABEL}</a>
    </section>
  );
}
