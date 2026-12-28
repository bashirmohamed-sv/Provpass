// Webbversion av Provpass. Samma spellogik och innehåll som Expo-appen
// (src/core, src/game, src/content); bara utseende och gester skiljer sig.
// Filer: home.tsx (startsida), play.tsx (spel), result.tsx (resultat), chart.tsx, ui.tsx.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { countTip, KVANT, parseState, puzzleDay, puzzleNumber, refreshForDay, VERBAL, type AnswerRecord, type Delprov, type PlayerState } from '../src/core';
import { itemsFor } from '../src/game/content';
import { PACE_TIP, sessionTitle } from '../src/game/copy';
import { applyProgress, archiveItems, finishPass, startDaily } from '../src/game/dailyFlow';
import { cssVariables, DARK, LIGHT } from '../src/game/theme';
import { type SessionOutcome, type SessionResult, type SessionSource } from '../src/game/useSession';
import { Home } from './home';
import { Play } from './play';
import { Progress } from './progress';
import { ArchiveResult, DailyResultScreen, PracticeResult } from './result';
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
  /** Satt när ett gammalt pussel spelas från arkivet. */
  archiveDay?: string;
  initialRecords?: AnswerRecord[];
  player?: PlayerState;
  key: number;
};
/** Länkarna från hemsidan (web/landing.mjs), utan å, ä och ö i adressen. */
const PART_LINKS: Record<string, Delprov> = Object.fromEntries([...VERBAL, ...KVANT].map((d) => [`trana-${d.replace('Ä', 'A')}`, d]));

type Screen = { name: 'home' } | { name: 'progress' } | PlayScreen | { name: 'pace-tip'; then: PlayScreen } | { name: 'result'; result: SessionResult };

function App() {
  const [player, setPlayerState] = useState<PlayerState>(() => {
    const p = refreshForDay(loadPlayer(), puzzleDay(Date.now()));
    savePlayer(p);
    return p;
  });
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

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

  /** Första gången någonsin förklaras klockan innan första frågan visas. */
  const go = useCallback((next: PlayScreen) => {
    setScreen((player.tipCounts.pace ?? 0) === 0 ? { name: 'pace-tip', then: next } : next);
  }, [player.tipCounts.pace]);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    go({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, [go]);

  const finish = useCallback((outcome: SessionOutcome, dayKey?: string, archiveDay?: string) => {
    const result = finishPass(current.current, outcome, dayKey, archiveDay);
    setPlayer(() => result.player);
    setScreen({ name: 'result', result });
  }, [setPlayer]);

  const daily = useCallback(() => {
    // Redan spelat, t.ex. i en annan flik.
    if (current.current.daily[puzzleDay(Date.now())]) return;
    const start = startDaily(current.current);
    setPlayer(() => start.player);
    if (start.outcome) {
      finish(start.outcome, start.dayKey);
      return;
    }
    go({ name: 'play', source: { kind: 'DAILY', fixed: start.items }, dayKey: start.dayKey, initialRecords: start.records, player: start.player, key: Date.now() });
  }, [setPlayer, finish, go]);

  const archive = useCallback((day: string) => {
    go({ name: 'play', source: { kind: 'DAILY', fixed: archiveItems(day) }, archiveDay: day, key: Date.now() });
  }, [go]);

  // Länkar från menyn och hemsidan: #dagens, #trana, #tidigare och #trana-ORD (börjar träna den delen direkt).
  const route = useRef(() => {});
  route.current = () => {
    const target = decodeURIComponent(window.location.hash.slice(1));
    const part = PART_LINKS[target];
    if (part) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      practice(part);
      return;
    }
    if (!['dagens', 'trana', 'tidigare'].includes(target)) return;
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
  const focused = screen.name === 'play' || screen.name === 'pace-tip';
  useLayoutEffect(() => {
    document.body.classList.toggle('focused', focused);
  }, [focused]);

  const tipShown = useCallback((tip: string) => setPlayer((p) => countTip(p, tip)), [setPlayer]);

  if (screen.name === 'home') {
    return <Home player={player} onDaily={daily} onPractice={practice} onArchive={archive} onProgress={() => setScreen({ name: 'progress' })} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  }
  if (screen.name === 'progress') return <Progress player={player} onBack={home} />;
  if (screen.name === 'pace-tip') {
    const start = () => {
      tipShown('pace');
      setScreen({ ...screen.then, key: Date.now() });
    };
    return (
      <main className="screen tip-screen" data-testid="pace-tip">
        <div className="tip-icon" aria-hidden="true">⏱</div>
        <h1>{PACE_TIP.title}</h1>
        <p>{PACE_TIP.body}</p>
        <button className="primary" onClick={start} autoFocus data-testid="pace-tip-ok">{PACE_TIP.button}</button>
        <button className="ghost wide" onClick={home}>Tillbaka</button>
      </main>
    );
  }
  if (screen.name === 'play') {
    const { dayKey, archiveDay } = screen;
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
        title={archiveDay ? `Pussel #${puzzleNumber(archiveDay)}` : isDaily ? `Dagens pussel #${puzzleNumber(dayKey!)}` : sessionTitle(screen.source.kind)}
        onFinish={(o) => finish(o, dayKey, archiveDay)}
        onQuit={home}
        onTipShown={tipShown}
      />
    );
  }
  const r = screen.result;
  if (r.archive) return <ArchiveResult result={r} onHome={home} />;
  return r.daily ? (
    <DailyResultScreen result={r} onHome={home} onPractice={practice} />
  ) : (
    <PracticeResult result={r} onAgain={() => practice(r.kind as Delprov)} onHome={home} />
  );
}

createRoot(document.getElementById('root')!).render(<App />);
