import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { countTip, localDay, puzzleDay, puzzleNumber, refreshForDay, showExtras, type AnswerRecord, type Delprov, type PlayerState } from './src/core';
import { itemsFor } from './src/game/content';
import { sessionTitle, TRIAL } from './src/game/copy';
import { applyProgress, finishPass, startDaily } from './src/game/dailyFlow';
import { answerMiniprov, bestMiniprov, finishMiniprov, miniprovItems, startMiniprov, type MiniprovOutcome } from './src/game/miniprov';
import { applyPlan, removePlan, type PlanAction } from './src/game/plan';
import { lessonTip } from './src/game/lessons';
import { examPass, missesPass, mixBatch } from './src/game/practice';
import { finishTrial, trialItems } from './src/game/trial';
import {
  type SessionOutcome,
  type SessionResult,
  type SessionSource,
} from './src/game/useSession';
import { useNow } from './src/native/components/daily';
import { HomeScreen } from './src/native/screens/HomeScreen';
import { MiniprovIntroScreen, MiniprovResultScreen, MiniprovScreen } from './src/native/screens/MiniprovScreen';
import { PlanReadyScreen, PlanSetupScreen, TourScreen } from './src/native/screens/PlanScreen';
import { PlayScreen } from './src/native/screens/PlayScreen';
import { ProgressScreen } from './src/native/screens/ProgressScreen';
import { DailyResultScreen, FreeResultScreen, PracticeResultScreen, TrialResultScreen } from './src/native/screens/ResultScreen';
import { loadPlayer, savePlayer } from './src/native/storage';
import { usePalette } from './src/native/theme';

type PlayScreenState = { name: 'play'; source: SessionSource; dayKey?: string; initialRecords?: AnswerRecord[]; player?: PlayerState; /** "Prova på": tre lätta frågor utan klocka. */ trial?: boolean; key: number };
type Screen =
  | { name: 'home' }
  | { name: 'progress' }
  | PlayScreenState
  | { name: 'trial-result'; records: AnswerRecord[] }
  | { name: 'result'; result: SessionResult }
  | { name: 'plan-setup' }
  | { name: 'plan-ready' }
  | { name: 'tour' }
  | { name: 'miniprov-intro' }
  | { name: 'miniprov' }
  | { name: 'miniprov-result'; outcome: MiniprovOutcome; previousBest: number | null; timeUp: boolean };

const trialScreen = (): PlayScreenState => ({ name: 'play', trial: true, source: { kind: 'DAILY', fixed: trialItems(Date.now()) }, key: Date.now() });

export default function App() {
  const palette = usePalette();
  const [player, setPlayerState] = useState<PlayerState | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  // Allt som ändrar spelaren sparas direkt. Referensen har alltid det senaste tillståndet.
  const current = useRef<PlayerState | null>(null);
  const setPlayer = useCallback((update: (p: PlayerState) => PlayerState) => {
    if (!current.current) return;
    const next = update(current.current);
    if (next === current.current) return;
    current.current = next;
    savePlayer(next);
    setPlayerState(next);
  }, []);

  useEffect(() => {
    loadPlayer().then((p) => {
      const fresh = refreshForDay(p, puzzleDay(Date.now()));
      current.current = fresh;
      savePlayer(fresh);
      setPlayerState(fresh);
      // Första gången appen öppnas möts man av en fråga, inte av en meny.
      if (!fresh.trialDone) setScreen(trialScreen());
    });
  }, []);

  // Ny pusseldag medan appen är öppen: rensa gammalt och använd ev. streakfrys.
  // Inte mitt i ett pass: den som började före kl. 06 får spela klart.
  const dayKeyNow = puzzleDay(useNow(60000));
  const playing = screen.name === 'play';
  useEffect(() => {
    if (!playing) setPlayer((p) => refreshForDay(p, puzzleDay(Date.now())));
  }, [dayKeyNow, playing, setPlayer]);

  // Androids bakåtknapp går till startsidan i stället för att stänga appen. Under ett pass och miniprovet sköter skärmen den själv.
  const away = screen.name !== 'home' && screen.name !== 'miniprov' && !playing;
  useEffect(() => {
    if (!away) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setScreen({ name: 'home' });
      return true;
    });
    return () => sub.remove();
  }, [away]);

  const go = useCallback((next: PlayScreenState) => setScreen(next), []);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    go({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, [go]);
  const finish = useCallback((outcome: SessionOutcome, dayKey?: string) => {
    if (!current.current) return;
    const result = finishPass(current.current, outcome, dayKey);
    setPlayer(() => result.player);
    setScreen({ name: 'result', result });
  }, [setPlayer]);
  const daily = useCallback(() => {
    if (!current.current || current.current.daily[puzzleDay(Date.now())]) return;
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
    if (!current.current) return;
    const more = (p: PlayerState, used: readonly string[]) => mixBatch(p, Date.now(), used);
    go({ name: 'play', source: { kind: 'MIX', fixed: more(current.current, []), more }, key: Date.now() });
  }, [go]);
  const misses = useCallback(() => {
    const items = current.current ? missesPass(current.current) : [];
    if (items.length > 0) go({ name: 'play', source: { kind: 'MISSES', fixed: items }, key: Date.now() });
  }, [go]);
  /** "Som på provet": en lång text, en lucktext eller flera diagram. */
  const exam = useCallback(() => {
    if (!current.current) return;
    const { kind, items } = examPass(current.current, Date.now());
    go({ name: 'play', source: { kind, fixed: items }, key: Date.now() });
  }, [go]);

  // Miniprovet sparas i spelaren, så att det finns kvar om appen stängs.
  const miniprov = useCallback(() => {
    const open = current.current?.miniprov;
    if (open && !miniprovItems(open)) setPlayer((p) => ({ ...p, miniprov: null }));
    setScreen(current.current?.miniprov ? { name: 'miniprov' } : { name: 'miniprov-intro' });
  }, [setPlayer]);
  const beginMiniprov = useCallback(() => {
    setPlayer((p) => startMiniprov(p, Date.now()));
    setScreen({ name: 'miniprov' });
  }, [setPlayer]);
  const handIn = useCallback(() => {
    const now = Date.now();
    const before = current.current;
    const outcome = before && finishMiniprov(before, now);
    if (!before || !outcome) return setScreen({ name: 'home' });
    setPlayer(() => outcome.player);
    setScreen({ name: 'miniprov-result', outcome, previousBest: bestMiniprov(before)?.correct ?? null, timeUp: now >= before.miniprov!.deadline });
  }, [setPlayer]);
  const answerExam = useCallback((id: string, choice: number) => setPlayer((p) => answerMiniprov(p, id, choice)), [setPlayer]);

  // Planen för den som ska skriva högskoleprovet.
  const planSetup = useCallback(() => setScreen({ name: 'plan-setup' }), []);
  const planAction = useCallback((a: PlanAction) => {
    if (a === 'tour') setScreen({ name: 'tour' });
    else if (a === 'trial') setScreen(trialScreen());
    else ({ miniprov, daily, mix })[a]();
  }, [miniprov, daily, mix]);

  const tipShown = useCallback((tip: string) => setPlayer((p) => countTip(p, tip)), [setPlayer]);

  let content: React.ReactNode;
  if (!player) {
    content = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={palette.accent} />
      </View>
    );
  } else if (screen.name === 'home') {
    content = <HomeScreen player={player} onDaily={daily} onTrial={() => setScreen(trialScreen())} onTimed={(timed) => setPlayer((p) => ({ ...p, timed }))} onPractice={practice} onMix={mix} onMisses={misses} onExam={exam} onMiniprov={miniprov} onProgress={() => setScreen({ name: 'progress' })} onPlan={planSetup} onPlanAction={planAction} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  } else if (screen.name === 'progress') {
    content = <ProgressScreen player={player} onBack={home} />;
  } else if (screen.name === 'trial-result') {
    content = (
      <TrialResultScreen
        correct={screen.records.filter((r) => r.correct).length}
        total={screen.records.length}
        player={player}
        onMix={mix}
        onPlan={planSetup}
        onDaily={daily}
        onHome={home}
      />
    );
  } else if (screen.name === 'play') {
    const { dayKey, source, trial } = screen;
    const isDaily = source.kind === 'DAILY' && !!dayKey;
    content = (
      <PlayScreen
        key={screen.key}
        source={source}
        player={screen.player ?? player}
        initialRecords={screen.initialRecords}
        onProgress={(e) => setPlayer((p) => applyProgress(p, e, isDaily ? dayKey : undefined))}
        confirmQuit={isDaily}
        quitLabel={trial ? TRIAL.skip : undefined}
        timed={player.timed && !trial}
        extras={showExtras(player)}
        title={trial ? TRIAL.title : isDaily ? `Dagens pass #${puzzleNumber(dayKey!)}` : sessionTitle(source.kind)}
        onFinish={(o) => {
          if (!trial) return finish(o, dayKey);
          setPlayer((p) => finishTrial(p, o.records));
          setScreen({ name: 'trial-result', records: o.records });
        }}
        onQuit={() => {
          if (trial) setPlayer((p) => ({ ...p, trialDone: true }));
          home();
        }}
        onTipShown={tipShown}
      />
    );
  } else if (screen.name === 'plan-setup') {
    content = (
      <PlanSetupScreen
        today={localDay(Date.now())}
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
  } else if (screen.name === 'plan-ready' && player.plan) {
    content = <PlanReadyScreen plan={player.plan} today={localDay(Date.now())} onAction={planAction} onChange={planSetup} onHome={home} />;
  } else if (screen.name === 'tour') {
    content = <TourScreen player={player} onSeen={(d) => tipShown(lessonTip(d))} played={!!player.daily[dayKeyNow]} onDaily={player.daily[dayKeyNow] ? mix : daily} onQuit={home} />;
  } else if (screen.name === 'miniprov' && player.miniprov && miniprovItems(player.miniprov)) {
    content = <MiniprovScreen progress={player.miniprov} items={miniprovItems(player.miniprov)!} onAnswer={answerExam} onHandIn={handIn} onLeave={home} />;
  } else if (screen.name === 'miniprov' || screen.name === 'miniprov-intro' || screen.name === 'plan-ready') {
    content = <MiniprovIntroScreen player={player} onStart={beginMiniprov} onBack={home} />;
  } else if (screen.name === 'miniprov-result') {
    content = <MiniprovResultScreen outcome={screen.outcome} previousBest={screen.previousBest} timeUp={screen.timeUp} onAgain={() => setScreen({ name: 'miniprov-intro' })} onMisses={missesPass(player).length > 0 ? misses : undefined} onPractice={practice} onHome={home} />;
  } else {
    const r = screen.result;
    content = r.kind === 'MIX' || r.kind === 'MISSES' ? (
      <FreeResultScreen result={r} onAgain={mix} onMisses={misses} onHome={home} />
    ) : r.daily ? (
      <DailyResultScreen result={r} onHome={home} onPractice={practice} onMix={mix} onMisses={misses} onMiniprov={miniprov} />
    ) : (
      <PracticeResultScreen result={r} onAgain={() => practice(r.kind as Delprov)} onHome={home} />
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: palette.bg }}>
        <StatusBar style="auto" />
        {content}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
