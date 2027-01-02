import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyAnswer,
  createRng,
  fillOrange,
  finishDaily,
  finishSession,
  paceMsOf,
  presentOrd,
  selectItems,
  summarize,
  withinPace,
  type AnswerRecord,
  type DailyResult,
  type Delprov,
  type Item,
  type KvaAnswer,
  type PlayerState,
  type SessionKind,
  type SessionSummary,
} from '../core';
import { isNewKind, LESSONS } from './lessons';
import { choiceText } from './review';
import { applyStrategy, type StrategyCard } from './strategy';

// Plattformsoberoende spellogik för ett pass. Används av både Expo-appen och webbversionen.
// Klarar både träning i ett delprov och blandade pass (Dagens HP): provtakten följer
// varje uppgifts delprov. Skärmarna står för utseende, gester och haptik.

export type Phase = 'question' | 'feedback';
/** ORD besvaras med index 0–4 i den visade ordningen, KVA med A–D. */
export type Choice = number | KvaAnswer;

export type SessionSource =
  | { kind: Delprov; pool: readonly Item[] }
  | {
      /** En del med färdigvalda frågor är ett pass som återupptas. */
      kind: SessionKind;
      fixed: readonly Item[];
      /** Fler frågor när de första tar slut: passet har inget slut, utan spelaren avslutar själv. */
      more?: (player: PlayerState, used: readonly string[]) => Item[];
    };

export interface SessionOutcome {
  kind: SessionKind;
  summary: SessionSummary;
  records: AnswerRecord[];
  /** Spelaren med passets svar inräknade, men innan passet är avslutat. */
  playerAfterAnswers: PlayerState;
  ratingBefore: Record<Delprov, number>;
}

export interface SessionResult extends SessionOutcome {
  player: PlayerState;
  ratingAfter: Record<Delprov, number>;
  daily?: { dayKey: string; result: DailyResult };
  /** Strategikort som låstes upp av det här passet. */
  newCards: StrategyCard[];
}

/** Avslutar ett träningspass. */
export function completePractice(o: SessionOutcome, now = Date.now()): SessionResult {
  const s = applyStrategy(fillOrange(finishSession(o.playerAfterAnswers, o.summary, now), o.records.map((r) => r.delprov)), o.records);
  return { ...o, player: s.state, ratingAfter: s.state.rating, newCards: s.unlocked };
}

/** Avslutar Dagens HP och sparar resultatet för dagen. */
export function completeDaily(o: SessionOutcome, dayKey: string, now = Date.now()): SessionResult {
  const { state, result } = finishDaily(o.playerAfterAnswers, o.summary, dayKey, o.records, now);
  // Fel räknas bara första gången pusslet avslutas (öppnas det igen finns resultatet redan).
  const s = o.playerAfterAnswers.daily[dayKey] ? { state, unlocked: [] } : applyStrategy(state, o.records);
  return { ...o, player: s.state, ratingAfter: s.state.rating, daily: { dayKey, result }, newCards: s.unlocked };
}

/** Händelser som skickas medan passet pågår, så att svaren sparas fråga för fråga. */
export type SessionProgress =
  | { type: 'open'; item: Item }
  | { type: 'answer'; item: Item; record: AnswerRecord };

export interface UseSessionOptions {
  source: SessionSource;
  player: PlayerState;
  onFinish: (outcome: SessionOutcome) => void;
  /** Svar som redan har getts (när ett pausat Dagens HP återupptas). Passet fortsätter efter dem. */
  initialRecords?: AnswerRecord[];
  onProgress?: (event: SessionProgress) => void;
  /** Klocka i provtakt. Utan klocka räknas inget svar som långsamt. */
  timed?: boolean;
  /** Frö för urval och blandning. Standard: tiden när passet startar. */
  seed?: number;
}

export function useSession({ source, player, onFinish, seed: seedOpt, initialRecords, onProgress, timed = true }: UseSessionOptions) {
  const [seed] = useState(() => seedOpt ?? Date.now());
  const [startPlayer] = useState(player);
  const [items, setItems] = useState<readonly Item[]>(() =>
    'fixed' in source
      ? source.fixed
      : selectItems(source.pool, startPlayer, source.kind, Date.now(), createRng(seed)),
  );

  const [index, setIndex] = useState(() => initialRecords?.length ?? 0);
  const [phase, setPhase] = useState<Phase>('question');
  const [records, setRecords] = useState<AnswerRecord[]>(() => initialRecords ?? []);
  const progressRef = useRef(onProgress);
  progressRef.current = onProgress;
  const [lastChoice, setLastChoice] = useState<Choice | null>(null);

  const item = items[index] as Item | undefined;
  const paceMs = item ? paceMsOf(item) : 0;
  const [remainingMs, setRemainingMs] = useState(paceMs);

  // ORD-alternativen blandas per uppgift; samma ordning används för visning och rättning.
  const presentation = useMemo(
    () => (item && item.delprov === 'ORD' ? presentOrd(item, createRng(seed + index)) : null),
    [item, seed, index],
  );

  // Första gången spelaren möter en sorts fråga visar Klyftan hur man gör. Frågan visas först efter
  // lektionen, så den räknas inte som sedd och klockan har inte startat.
  const [taught, setTaught] = useState<readonly Delprov[]>([]);
  const kind = item?.delprov;
  const newKind = !!kind && isNewKind(startPlayer, kind) && items.findIndex((i) => i.delprov === kind) === index;
  const lesson = newKind && phase === 'question' && LESSONS[kind].auto && !taught.includes(kind) ? kind : null;
  const coach = newKind && !lesson ? LESSONS[kind].coach : null;
  const lessonRef = useRef(lesson);
  lessonRef.current = lesson;

  const playerRef = useRef(startPlayer);
  const startedAt = useRef(Date.now());
  const answering = useRef(false);
  const [paused, setPausedState] = useState(false);
  const pausedRef = useRef(false);
  const setPaused = useCallback((p: boolean) => {
    pausedRef.current = p;
    setPausedState(p);
  }, []);

  const lessonDone = useCallback(() => {
    if (!lessonRef.current) return;
    const d = lessonRef.current;
    startedAt.current = Date.now();
    setTaught((t) => [...t, d]);
  }, []);

  const answer = useCallback(
    (choice: Choice) => {
      if (!item || answering.current || pausedRef.current || lessonRef.current) return;
      answering.current = true;
      const now = Date.now();
      const correct = item.delprov === 'ORD' ? presentation?.answer === choice : item.answer === choice;
      const record: AnswerRecord = {
        itemId: item.id,
        delprov: item.delprov,
        correct,
        // Högst tre gånger provtakten, så att en kvarglömd fråga inte ger en orimlig tid.
        timeMs: Math.max(0, Math.min(now - startedAt.current, paceMs * 3)),
        timedOut: false,
        ...('pace' in item && item.pace ? { paceMs } : {}),
        ...(timed ? {} : { untimed: true }),
        choice: choiceText(item, choice, presentation?.options),
        at: now,
      };
      playerRef.current = applyAnswer(playerRef.current, item, record);
      progressRef.current?.({ type: 'answer', item, record });
      setRecords((r) => [...r, record]);
      setLastChoice(choice);
      setPhase('feedback');
    },
    [item, presentation, paceMs, timed],
  );

  const more = 'fixed' in source ? source.more : undefined;
  const finished = useRef(false);
  /** Avslutar passet med svaren hittills. Används av "Se resultatet" och när ett pass utan slut avslutas. */
  const finish = useCallback(() => {
    if (finished.current || records.length === 0) return;
    finished.current = true;
    onFinish({
      kind: source.kind,
      summary: summarize(source.kind, records),
      records,
      playerAfterAnswers: playerRef.current,
      ratingBefore: startPlayer.rating,
    });
  }, [records, onFinish, startPlayer, source.kind]);

  const next = useCallback(() => {
    // Pausad (dialog öppen): gå inte vidare bakom dialogen.
    if (phase !== 'feedback' || pausedRef.current) return;
    let upcoming = items[index + 1] as Item | undefined;
    if (!upcoming && more) {
      const extra = more(playerRef.current, items.map((i) => i.id));
      setItems([...items, ...extra]);
      upcoming = extra[0];
    }
    if (!upcoming) return finish();
    setIndex((i) => i + 1);
    setLastChoice(null);
    setPhase('question');
    setRemainingMs(paceMsOf(upcoming));
    startedAt.current = Date.now();
    answering.current = false;
  }, [phase, index, items, more, finish]);

  // Meddela när en ny fråga visas (en gång per fråga).
  useEffect(() => {
    if (item && !lesson) progressRef.current?.({ type: 'open', item });
  }, [item, lesson]);

  // Paus (dialog eller förklaring öppen): klockan står still och fortsätter där den var.
  const pausedAt = useRef<number | null>(null);
  useEffect(() => {
    if (paused) pausedAt.current = Date.now();
    else if (pausedAt.current !== null) {
      startedAt.current += Date.now() - pausedAt.current;
      pausedAt.current = null;
    }
  }, [paused]);

  // Klockan: provtakten räknas ned. När tiden är slut går det
  // fortfarande att svara, och remainingMs blir negativ (tid över provtakten).
  useEffect(() => {
    if (phase !== 'question' || !item || paused || !timed || lesson) return;
    const id = setInterval(() => {
      const left = paceMs - (Date.now() - startedAt.current);
      setRemainingMs(left);
    }, 100);
    return () => clearInterval(id);
  }, [phase, item, paceMs, paused, timed, lesson]);

  const last = records[records.length - 1];
  let combo = 0;
  for (let i = records.length - 1; i >= 0 && records[i].correct; i--) combo++;

  return {
    seed,
    items,
    item,
    index,
    total: items.length,
    phase,
    answer,
    next,
    finish,
    /** Passet har inget slut: det finns alltid fler frågor. */
    endless: !!more,
    presentation,
    lastChoice,
    lastCorrect: phase === 'feedback' ? last?.correct ?? false : null,
    /** Svaret gavs efter att provtakten var slut. */
    lastSlow: phase === 'feedback' && !!last && !withinPace(last),
    timed,
    remainingMs,
    paceMs,
    combo,
    correctCount: records.filter((r) => r.correct).length,
    records,
    paused,
    setPaused,
    /** Delen vars lektion ska visas i stället för frågan, eller null. */
    lesson,
    lessonDone,
    /** Klyftans replik ovanför den första frågan av en ny sort. */
    coach,
  };
}

export type Session = ReturnType<typeof useSession>;
