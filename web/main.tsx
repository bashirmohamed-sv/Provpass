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
import { examPass, missesPass, mixBatch } from '../src/game/practice';
import { applyPlan, removePlan, type PlanAction } from '../src/game/plan';
import { lessonTip } from '../src/game/lessons';
import { LATER_TIP, shouldAskSave } from '../src/game/account';
import { AccountScreen, accountsPossible, SaveAsk } from './account';
import { ACCOUNT_KEY } from './measure.mjs';
import { createSync, savedUser, type SyncStatus, type User } from './sync';
import { passType, track } from './track';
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

/** Är inloggningen påslagen (web/flags.mjs)? */
declare const __ACCOUNTS__: boolean;
const accounts = __ACCOUNTS__ && accountsPossible();

type Screen = { name: 'home' } | { name: 'progress' } | { name: 'account' } | PlayScreen | { name: 'trial-result'; records: AnswerRecord[] } | { name: 'result'; result: SessionResult } | { name: 'plan-setup'; goal?: Plan['goal'] } | { name: 'plan-ready' } | { name: 'tour' } | { name: 'miniprov-intro' } | { name: 'miniprov' } | { name: 'miniprov-result'; outcome: MiniprovOutcome; previousBest: number | null; timeUp: boolean };

const TITLES: Partial<Record<Screen['name'], string>> = { account: 'Mitt konto', progress: 'Din utveckling', result: 'Resultat', 'trial-result': 'Resultat', 'plan-setup': 'Gör en plan', 'plan-ready': 'Din plan', tour: 'Lär känna provet', 'miniprov-intro': 'Miniprov', miniprov: 'Miniprov', 'miniprov-result': 'Resultat på miniprovet' };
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
    syncRef.current?.changed();
  }, []);

  // Kontot (frivilligt). Det som kommer därifrån läggs in utan att räknas som en ny ändring på enheten.
  const [user, setUser] = useState<User | null>(() => (accounts ? savedUser() : null));
  const [status, setStatus] = useState<SyncStatus>('saved');
  const syncRef = useRef<ReturnType<typeof createSync> | null>(null);
  if (accounts && !syncRef.current) {
    syncRef.current = createSync({
      get: () => current.current,
      set: (p) => {
        current.current = p;
        savePlayer(p);
        setPlayerState(p);
      },
      onStatus: setStatus,
      onUser: setUser,
    });
  }
  const sync = syncRef.current;
  useEffect(() => {
    if (!sync) return;
    sync.refresh();
    const onVisible = () => (document.visibilityState === 'visible' ? sync.refresh() : sync.flush());
    const onAccount = (e: StorageEvent) => { if (e.key === ACCOUNT_KEY) setUser(savedUser()); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', sync.refresh);
    window.addEventListener('storage', onAccount);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', sync.refresh);
      window.removeEventListener('storage', onAccount);
    };
  }, [sync]);
  /** Ska Klyftan fråga "Vill du spara det här?" på resultatskärmen som visas? Bestäms när passet är klart. */
  const [askSave, setAskSave] = useState(false);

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
  }, [dayKeyNow, playing, setPlayer, status]);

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
    // Frågan om kakor hör hemma på startsidan, aldrig mitt i ett pass eller bredvid en annan fråga.
    if (screen.name === 'home') window.klyftig?.ask();
    else window.klyftig?.close();
  }, [screen.name]);

  const go = useCallback((next: PlayScreen) => {
    if (next.trial) track('prova_start');
    else track('pass_start', { typ: passType(next.source.kind) });
    setScreen(next);
  }, []);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    go({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, [go]);

  const finish = useCallback((outcome: SessionOutcome, dayKey?: string) => {
    const result = finishPass(current.current, outcome, dayKey);
    setPlayer(() => result.player);
    track('pass_klart', { typ: passType(result.kind), antal: result.summary.total });
    setAskSave(!!sync && shouldAskSave(result.player, !!savedUser()));
    setScreen({ name: 'result', result });
    sync?.flush();
  }, [setPlayer, sync]);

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
  /** "Som på provet": en lång text, en lucktext eller flera diagram. */
  const exam = useCallback(() => {
    const { kind, items } = examPass(current.current, Date.now());
    go({ name: 'play', source: { kind, fixed: items }, key: Date.now() });
  }, [go]);

  // Miniprovet sparas i spelaren, så att det finns kvar om sidan laddas om.
  const miniprov = useCallback(() => {
    const open = current.current.miniprov;
    if (open && !miniprovItems(open)) setPlayer((p) => ({ ...p, miniprov: null }));
    setScreen(current.current.miniprov ? { name: 'miniprov' } : { name: 'miniprov-intro' });
  }, [setPlayer]);
  const beginMiniprov = useCallback(() => {
    setPlayer((p) => startMiniprov(p, Date.now()));
    track('miniprov_start');
    setScreen({ name: 'miniprov' });
  }, [setPlayer]);
  const handIn = useCallback(() => {
    const now = Date.now();
    const before = current.current;
    const outcome = finishMiniprov(before, now);
    if (!outcome) return setScreen({ name: 'home' });
    setPlayer(() => outcome.player);
    track('miniprov_klart');
    setAskSave(!!sync && shouldAskSave(outcome.player, !!savedUser()));
    sync?.flush();
    setScreen({ name: 'miniprov-result', outcome, previousBest: bestMiniprov(before)?.correct ?? null, timeUp: now >= before.miniprov!.deadline });
  }, [setPlayer, sync]);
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

  // Länkar från menyn och hemsidan: #dagens, #trana, #ova, #prova, #miniprov, #blandat, #provlikt (som på provet), #konto, #plan, #plan-ny (målet är valt) och #trana-ORD (börjar träna den delen direkt).
  const route = useRef(() => {});
  route.current = () => {
    const target = decodeURIComponent(window.location.hash.slice(1));
    const part = PART_LINKS[target];
    const goal = (['ny', 'hoj', 'kolla'] as const).find((g) => target === `plan-${g}`);
    if (part || goal || ['prova', 'miniprov', 'blandat', 'provlikt', 'konto', 'plan'].includes(target)) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      if (part) practice(part);
      else if (goal || target === 'plan') planSetup(goal);
      else if (target === 'konto') setScreen(accounts ? { name: 'account' } : { name: 'home' });
      else if (target === 'miniprov') miniprov();
      else if (target === 'blandat') mix();
      else if (target === 'provlikt') exam();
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

  const saveAsk = askSave && sync ? (
    <SaveAsk
      sync={sync}
      days={player.playedDays.length}
      again={(player.tipCounts[LATER_TIP] ?? 0) > 0}
      onLater={() => {
        track('spara_senare');
        setAskSave(false);
        tipShown(LATER_TIP);
      }}
    />
  ) : null;

  if (screen.name === 'home') {
    return <Home player={player} account={accounts ? { loggedIn: !!user, open: () => setScreen({ name: 'account' }) } : undefined} onDaily={daily} onTrial={trial} onTimed={(timed) => setPlayer((p) => ({ ...p, timed }))} onPractice={practice} onMix={mix} onMisses={misses} onExam={exam} onMiniprov={miniprov} onProgress={() => setScreen({ name: 'progress' })} onPlan={() => planSetup()} onPlanAction={planAction} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  }
  if (screen.name === 'account') return sync && <AccountScreen sync={sync} user={user} status={status} onHome={home} />;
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
          track('plan_klar', { val: plan.goal, antal: plan.minutes });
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
    return <MiniprovResultScreen saveAsk={saveAsk} outcome={screen.outcome} previousBest={screen.previousBest} timeUp={screen.timeUp} onAgain={() => setScreen({ name: 'miniprov-intro' })} onMisses={missesPass(player).length > 0 ? misses : undefined} onPractice={practice} onHome={home} />;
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
          track('prova_klar');
          setScreen({ name: 'trial-result', records: o.records });
        }}
        onQuit={() => {
          if (isTrial) setPlayer((p) => ({ ...p, trialDone: true }));
          track('pass_avbrutet', { typ: isTrial ? 'prova' : passType(screen.source.kind) });
          home();
        }}
        onTipShown={tipShown}
      />
    );
  }
  const r = screen.result;
  if (r.kind === 'MIX' || r.kind === 'MISSES') return <FreeResult saveAsk={saveAsk} result={r} onAgain={mix} onMisses={misses} onHome={home} />;
  return r.daily ? (
    <DailyResultScreen saveAsk={saveAsk} result={r} onHome={home} onPractice={practice} onMix={mix} onMisses={misses} onMiniprov={miniprov} />
  ) : (
    <PracticeResult saveAsk={saveAsk} result={r} onAgain={() => practice(r.kind as Delprov)} onHome={home} />
  );
}

createRoot(document.getElementById('root')!).render(<App />);
