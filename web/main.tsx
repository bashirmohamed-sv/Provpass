// Webbversion av Klyftig. Samma spellogik och innehåll som Expo-appen
// (src/core, src/game, src/content); bara utseende och gester skiljer sig.
// Filer: home.tsx (startsida), play.tsx (spel), result.tsx (resultat), chart.tsx, ui.tsx.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { countTip, KVANT, parseState, puzzleDay, puzzleNumber, refreshForDay, showExtras, VERBAL, localDay, type AnswerRecord, type Delprov, type Plan, type PlayerState } from '../src/core';
import { itemsFor } from '../src/game/content';
import { sessionTitle, TRIAL } from '../src/game/copy';
import { applyProgress, finishPass, startDaily } from '../src/game/dailyFlow';
import { answeredOnSite, applySiteAnswers, finishTrial, TRIAL_KEY, trialItems } from '../src/game/trial';
import { cssVariables, DARK, LIGHT } from '../src/game/theme';
import { type SessionOutcome, type SessionResult, type SessionSource } from '../src/game/useSession';
import { finishMiniprov, answerMiniprov, bestMiniprov, miniprovItems, startMiniprov, type MiniprovOutcome } from '../src/game/miniprov';
import { missesPass, mixBatch } from '../src/game/practice';
import { applyPlan, removePlan, type PlanAction } from '../src/game/plan';
import { lessonTip } from '../src/game/lessons';
import { Home } from './home';
import { Miniprov, MiniprovIntro, MiniprovResultScreen } from './miniprov';
import { Play } from './play';
import { Progress } from './progress';
import { clearPass, loadPass, savePass } from './resume';
import { PlanReady, PlanSetup, Tour } from './plan';
import { DailyResultScreen, FreeResult, PracticeResult, TrialResult } from './result';
import { useNow } from './ui';

// Färgerna kommer från src/game/theme.ts, samma som i appen. Mörkt läge följer telefonens inställning.
const themeStyle = document.createElement('style');
themeStyle.textContent = `:root{color-scheme:light dark;${cssVariables(LIGHT)}}@media (prefers-color-scheme: dark){:root{${cssVariables(DARK)}}}`;
document.head.appendChild(themeStyle);

// Öppnad från hemskärmen: ingen webbmeny, spelet fyller hela skärmen.
if (window.matchMedia('(display-mode: standalone)').matches) document.documentElement.classList.remove('site');

// ---------- Lagring ----------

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

// ---------- App ----------

type PlayScreen = {
  name: 'play';
  source: SessionSource;
  dayKey?: string;
  initialRecords?: AnswerRecord[];
  player?: PlayerState;
  /** "Prova på": tre lätta frågor utan klocka. */
  trial?: boolean;
  /** Fröet från passet som återupptas. */
  seed?: number;
  key: number;
};
/** Länkarna från hemsidan (web/landing.mjs), utan å, ä och ö i adressen. */
const PART_LINKS: Record<string, Delprov> = Object.fromEntries([...VERBAL, ...KVANT].map((d) => [`trana-${d.replace('Ä', 'A')}`, d]));

type Screen = { name: 'home' } | { name: 'progress' } | PlayScreen | { name: 'trial-result'; records: AnswerRecord[] } | { name: 'result'; result: SessionResult } | { name: 'plan-setup'; goal?: Plan['goal'] } | { name: 'plan-ready' } | { name: 'tour' } | { name: 'miniprov-intro' } | { name: 'miniprov' } | { name: 'miniprov-result'; outcome: MiniprovOutcome; previousBest: number | null; timeUp: boolean };

const TITLES: Partial<Record<Screen['name'], string>> = { progress: 'Din utveckling', result: 'Resultat', 'trial-result': 'Resultat', 'plan-setup': 'Gör en plan', 'plan-ready': 'Din plan', tour: 'Lär känna provet', 'miniprov-intro': 'Miniprov', miniprov: 'Miniprov', 'miniprov-result': 'Resultat på miniprovet' };
const passTitle = (s: PlayScreen) => (s.trial ? TRIAL.title : s.dayKey ? `Dagens pass #${puzzleNumber(s.dayKey)}` : sessionTitle(s.source.kind));
function pageTitle(s: Screen): string {
  const name = s.name === 'play' ? passTitle(s) : TITLES[s.name];
  return name ? `${name} – Klyftig` : 'Klyftig – spela och träna';
}

function App() {
  const [player, setPlayerState] = useState<PlayerState>(() => {
    const p = refreshForDay(loadPlayer(), puzzleDay(Date.now()));
    savePlayer(p);
    return p;
  });
  const [screen, setScreen] = useState<Screen>(() => {
    // Bara när samma sida laddas om. Den som kommer via en länk ska hamna där länken säger.
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const open = entry?.type === 'navigate' ? null : loadPass();
    if (!open) return { name: 'home' };
    const more = open.kind === 'MIX' ? (p: PlayerState, used: readonly string[]) => mixBatch(p, Date.now(), used) : undefined;
    return { name: 'play', source: { kind: open.kind, fixed: open.items, more }, initialRecords: open.records, seed: open.seed, key: Date.now() };
  });
  // Fliken och skärmläsaren ska säga var man är. Passet som sparas för omladdning gäller bara medan man spelar.
  useEffect(() => {
    document.title = pageTitle(screen);
    if (screen.name !== 'play') clearPass();
  }, [screen]);

  // Allt som ändrar spelaren sparas direkt. Referensen har alltid det senaste tillståndet.
  const current = useRef(player);
  const setPlayer = useCallback((update: (p: PlayerState) => PlayerState) => {
    const next = update(current.current);
    if (next === current.current) return;
    current.current = next;
    savePlayer(next);
    setPlayerState(next);
  }, []);

  // Spelas det i en annan flik: ta över det som sparades där, så att det inte skrivs över.
  useEffect(() => {
    const reload = (raw: string | null) => {
      if (!raw || raw === JSON.stringify(current.current)) return;
      current.current = parseState(raw);
      setPlayerState(current.current);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) reload(e.newValue);
    };
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      try {
        reload(window.localStorage.getItem(KEY));
      } catch {
        /* lagring är inte tillgänglig */
      }
    };
    window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // Ny pusseldag medan appen är öppen: rensa gammalt och använd ev. streakfrys.
  // Inte mitt i ett pass: den som började före kl. 06 får spela klart.
  const dayKeyNow = puzzleDay(useNow(60000));
  const playing = screen.name === 'play';
  useEffect(() => {
    if (!playing) setPlayer((p) => refreshForDay(p, puzzleDay(Date.now())));
  }, [dayKeyNow, playing, setPlayer]);

  // Webbläsarens bakåtknapp går till startsidan (och pausar dagens pussel) i stället för att lämna spelet.
  const away = screen.name !== 'home';
  const hasEntry = useRef(false);
  const ignorePop = useRef(false);
  const [backPresses, setBackPresses] = useState(0);
  const pausable = useRef(false);
  pausable.current = screen.name === 'play' && !!screen.dayKey;
  useEffect(() => {
    if (away && !hasEntry.current) {
      hasEntry.current = true;
      window.history.pushState({ provpass: true }, '');
    } else if (!away && hasEntry.current) {
      hasEntry.current = false;
      ignorePop.current = true;
      window.history.back();
    }
  }, [away]);
  useEffect(() => {
    const onPop = () => {
      if (ignorePop.current) {
        ignorePop.current = false;
        return;
      }
      if (!hasEntry.current) return;
      if (pausable.current) {
        window.history.pushState({ provpass: true }, '');
        setBackPresses((n) => n + 1);
      } else {
        hasEntry.current = false;
        setScreen({ name: 'home' });
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen.name]);

  const go = useCallback((next: PlayScreen) => setScreen(next), []);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    go({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, [go]);

  const finish = useCallback((outcome: SessionOutcome, dayKey?: string) => {
    const result = finishPass(current.current, outcome, dayKey);
    setPlayer(() => result.player);
    setScreen({ name: 'result', result });
  }, [setPlayer]);

  const daily = useCallback(() => {
    // Redan spelat, t.ex. i en annan flik.
    if (current.current.daily[puzzleDay(Date.now())]) return;
    const start = startDaily(current.current);
    setPlayer(() => ({ ...start.player, trialDone: true }));
    if (start.outcome) {
      finish(start.outcome, start.dayKey);
      return;
    }
    go({ name: 'play', source: { kind: 'DAILY', fixed: start.items }, dayKey: start.dayKey, initialRecords: start.records, player: start.player, key: Date.now() });
  }, [setPlayer, finish, go]);

  /** Blandade frågor utan slut: när en omgång tar slut kommer nästa. */
  const mix = useCallback(() => {
    const more = (p: PlayerState, used: readonly string[]) => mixBatch(p, Date.now(), used);
    go({ name: 'play', source: { kind: 'MIX', fixed: more(current.current, []), more }, key: Date.now() });
  }, [go]);
  const misses = useCallback(() => {
    const items = missesPass(current.current);
    if (items.length > 0) go({ name: 'play', source: { kind: 'MISSES', fixed: items }, key: Date.now() });
  }, [go]);

  // Miniprovet sparas i spelaren, så att det finns kvar om sidan laddas om.
  const miniprov = useCallback(() => {
    const open = current.current.miniprov;
    if (open && !miniprovItems(open)) setPlayer((p) => ({ ...p, miniprov: null }));
    setScreen(current.current.miniprov ? { name: 'miniprov' } : { name: 'miniprov-intro' });
  }, [setPlayer]);
  const beginMiniprov = useCallback(() => {
    setPlayer((p) => startMiniprov(p, Date.now()));
    setScreen({ name: 'miniprov' });
  }, [setPlayer]);
  const handIn = useCallback(() => {
    const now = Date.now();
    const before = current.current;
    const outcome = finishMiniprov(before, now);
    if (!outcome) return setScreen({ name: 'home' });
    setPlayer(() => outcome.player);
    setScreen({ name: 'miniprov-result', outcome, previousBest: bestMiniprov(before)?.correct ?? null, timeUp: now >= before.miniprov!.deadline });
  }, [setPlayer]);
  const answerExam = useCallback((id: string, choice: number) => setPlayer((p) => answerMiniprov(p, id, choice)), [setPlayer]);

  /** Prova på. Har första ordet redan besvarats på hemsidan börjar spelet på fråga två. */
  const trial = useCallback(() => {
    const now = Date.now();
    const items = trialItems(now);
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(TRIAL_KEY);
      window.localStorage.removeItem(TRIAL_KEY);
    } catch {
      /* lagring är inte tillgänglig */
    }
    const records = answeredOnSite(raw, items, now);
    setPlayer((p) => applySiteAnswers(p, items, records));
    go({ name: 'play', trial: true, source: { kind: 'DAILY', fixed: items }, initialRecords: records, key: now });
  }, [setPlayer, go]);

  // Planen för den som ska skriva högskoleprovet.
  const planSetup = useCallback((goal?: Plan['goal']) => setScreen({ name: 'plan-setup', goal }), []);
  const planAction = useCallback((a: PlanAction) => {
    if (a === 'tour') setScreen({ name: 'tour' });
    else ({ miniprov, trial, daily, mix })[a]();
  }, [miniprov, trial, daily, mix]);

  // Länkar från menyn och hemsidan: #dagens, #trana, #ova, #prova, #miniprov, #blandat, #plan, #plan-ny (målet är valt) och #trana-ORD (börjar träna den delen direkt).
  const route = useRef(() => {});
  route.current = () => {
    const target = decodeURIComponent(window.location.hash.slice(1));
    const part = PART_LINKS[target];
    const goal = (['ny', 'hoj', 'kolla'] as const).find((g) => target === `plan-${g}`);
    if (part || goal || ['prova', 'miniprov', 'blandat', 'plan'].includes(target)) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      if (part) practice(part);
      else if (goal || target === 'plan') planSetup(goal);
      else if (target === 'miniprov') miniprov();
      else if (target === 'blandat') mix();
      else if (!current.current.trialDone) trial();
      return;
    }
    if (!['dagens', 'trana', 'ova'].includes(target)) return;
    if (screen.name !== 'play') setScreen({ name: 'home' });
    setTimeout(() => document.getElementById(target)?.scrollIntoView({ block: 'start' }), 60);
  };
  useEffect(() => {
    const onHash = () => route.current();
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Under ett pass visas bara frågan: menyn och sidfoten döljs (styles.css).
  const focused = ['play', 'miniprov', 'tour'].includes(screen.name);
  useLayoutEffect(() => {
    document.body.classList.toggle('focused', focused);
  }, [focused]);

  const tipShown = useCallback((tip: string) => setPlayer((p) => countTip(p, tip)), [setPlayer]);

  if (screen.name === 'home') {
    return <Home player={player} onDaily={daily} onTrial={trial} onTimed={(timed) => setPlayer((p) => ({ ...p, timed }))} onPractice={practice} onMix={mix} onMisses={misses} onMiniprov={miniprov} onProgress={() => setScreen({ name: 'progress' })} onPlan={() => planSetup()} onPlanAction={planAction} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  }
  if (screen.name === 'progress') return <Progress player={player} onBack={home} />;
  if (screen.name === 'plan-setup') {
    return (
      <PlanSetup
        key={screen.goal ?? 'alla'}
        today={localDay(Date.now())}
        goal={screen.goal}
        hasPlan={!!player.plan}
        onDone={(plan) => {
          setPlayer((p) => applyPlan(p, plan));
          setScreen({ name: 'plan-ready' });
        }}
        onSkip={home}
        onRemove={() => {
          setPlayer(removePlan);
          home();
        }}
      />
    );
  }
  if (screen.name === 'plan-ready' && player.plan) return <PlanReady plan={player.plan} today={localDay(Date.now())} onAction={planAction} onChange={() => planSetup()} onHome={home} />;
  if (screen.name === 'tour') return <Tour player={player} onSeen={(d) => tipShown(lessonTip(d))} played={!!player.daily[dayKeyNow]} onDaily={player.daily[dayKeyNow] ? mix : daily} onQuit={home} />;
  if (screen.name === 'miniprov-intro' || screen.name === 'plan-ready') return <MiniprovIntro player={player} onStart={beginMiniprov} onBack={home} />;
  if (screen.name === 'miniprov') {
    const items = player.miniprov && miniprovItems(player.miniprov);
    // Inlämnat i en annan flik: tillbaka till startsidan.
    if (!player.miniprov || !items) return <MiniprovIntro player={player} onStart={beginMiniprov} onBack={home} />;
    return <Miniprov progress={player.miniprov} items={items} onAnswer={answerExam} onHandIn={handIn} onLeave={home} />;
  }
  if (screen.name === 'miniprov-result') {
    return <MiniprovResultScreen outcome={screen.outcome} previousBest={screen.previousBest} timeUp={screen.timeUp} onAgain={() => setScreen({ name: 'miniprov-intro' })} onMisses={missesPass(player).length > 0 ? misses : undefined} onPractice={practice} onHome={home} />;
  }
  if (screen.name === 'trial-result') {
    return (
      <TrialResult
        correct={screen.records.filter((r) => r.correct).length}
        total={screen.records.length}
        player={player}
        onMix={mix}
        onPlan={() => planSetup()}
        onDaily={daily}
        onHome={home}
      />
    );
  }
  if (screen.name === 'play') {
    const { dayKey, trial: isTrial } = screen;
    const isDaily = screen.source.kind === 'DAILY' && !!dayKey;
    return (
      <Play
        key={screen.key}
        source={screen.source}
        player={screen.player ?? player}
        initialRecords={screen.initialRecords}
        onProgress={(e) => setPlayer((p) => applyProgress(p, e, isDaily ? dayKey : undefined))}
        backPresses={backPresses}
        confirmQuit={isDaily}
        quitLabel={isTrial ? TRIAL.skip : undefined}
        timed={player.timed && !isTrial}
        extras={showExtras(player)}
        title={passTitle(screen)}
        seed={screen.seed}
        onSave={isDaily || isTrial ? undefined : (pass) => savePass(screen.source.kind, pass)}
        onFinish={(o) => {
          if (!isTrial) return finish(o, dayKey);
          setPlayer((p) => finishTrial(p, o.records));
          setScreen({ name: 'trial-result', records: o.records });
        }}
        onQuit={() => {
          if (isTrial) setPlayer((p) => ({ ...p, trialDone: true }));
          home();
        }}
        onTipShown={tipShown}
      />
    );
  }
  const r = screen.result;
  if (r.kind === 'MIX' || r.kind === 'MISSES') return <FreeResult result={r} onAgain={mix} onMisses={misses} onHome={home} />;
  return r.daily ? (
    <DailyResultScreen result={r} onHome={home} onPractice={practice} onMix={mix} onMisses={misses} onMiniprov={miniprov} />
  ) : (
    <PracticeResult result={r} onAgain={() => practice(r.kind as Delprov)} onHome={home} />
  );
}

createRoot(document.getElementById('root')!).render(<App />);
