import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { countTip, localDay, puzzleDay, puzzleNumber, refreshForDay, showExtras, type AnswerRecord, type Delprov, type PlayerState } from './src/core';
import { itemsFor } from './src/game/content';
import { PROMISE, sessionTitle, TRIAL } from './src/game/copy';
import { applyProgress, finishPass, passItems, startDaily } from './src/game/dailyFlow';
import { finishTrial, trialItems } from './src/game/trial';
import {
  type SessionOutcome,
  type SessionResult,
  type SessionSource,
} from './src/game/useSession';
import { useNow } from './src/native/components/daily';
import { Guide } from './src/native/components/ui';
import { HomeScreen } from './src/native/screens/HomeScreen';
import { PlayScreen } from './src/native/screens/PlayScreen';
import { ProgressScreen } from './src/native/screens/ProgressScreen';
import { ArchiveResultScreen, DailyResultScreen, PracticeResultScreen, TrialResultScreen } from './src/native/screens/ResultScreen';
import { loadPlayer, savePlayer } from './src/native/storage';
import { space, usePalette } from './src/native/theme';

type PlayScreenState = { name: 'play'; source: SessionSource; dayKey?: string; /** Gammalt pussel från arkivet. */ archiveDay?: string; initialRecords?: AnswerRecord[]; player?: PlayerState; /** "Prova på": tre lätta frågor utan klocka. */ trial?: boolean; key: number };
type Screen =
  | { name: 'home' }
  | { name: 'progress' }
  | PlayScreenState
  | { name: 'trial-result'; records: AnswerRecord[] }
  | { name: 'result'; result: SessionResult };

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

  // Androids bakåtknapp går till startsidan i stället för att stänga appen. Under ett pass sköter PlayScreen den.
  const away = screen.name !== 'home' && !playing;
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
  const finish = useCallback((outcome: SessionOutcome, dayKey?: string, archiveDay?: string) => {
    if (!current.current) return;
    const result = finishPass(current.current, outcome, dayKey, archiveDay);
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

  const archive = useCallback((day: string) => {
    go({ name: 'play', source: { kind: 'DAILY', fixed: passItems(day) }, archiveDay: day, key: Date.now() });
  }, [go]);

  const tipShown = useCallback((tip: string) => setPlayer((p) => countTip(p, tip)), [setPlayer]);

  let content: React.ReactNode;
  if (!player) {
    content = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={palette.accent} />
      </View>
    );
  } else if (screen.name === 'home') {
    content = <HomeScreen player={player} onDaily={daily} onTrial={() => setScreen(trialScreen())} onTimed={(timed) => setPlayer((p) => ({ ...p, timed }))} onPractice={practice} onArchive={archive} onProgress={() => setScreen({ name: 'progress' })} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  } else if (screen.name === 'progress') {
    content = <ProgressScreen player={player} onBack={home} />;
  } else if (screen.name === 'trial-result') {
    content = (
      <TrialResultScreen
        correct={screen.records.filter((r) => r.correct).length}
        total={screen.records.length}
        player={player}
        today={localDay(Date.now())}
        onGoal={(goal) => setPlayer((p) => ({ ...p, goal }))}
        onDaily={daily}
        onHome={home}
      />
    );
  } else if (screen.name === 'play') {
    const { dayKey, source, archiveDay, trial } = screen;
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
        intro={trial ? (
          <View style={{ gap: space(3), paddingTop: space(3) }}>
            <Text style={{ fontSize: 26, lineHeight: 31, fontWeight: '900', color: palette.ink }} accessibilityRole="header">{PROMISE}</Text>
            <Guide text={TRIAL.bubble} />
          </View>
        ) : undefined}
        title={trial ? TRIAL.title : archiveDay ? `Pass #${puzzleNumber(archiveDay)}` : isDaily ? `Dagens pass #${puzzleNumber(dayKey!)}` : sessionTitle(source.kind)}
        onFinish={(o) => {
          if (!trial) return finish(o, dayKey, archiveDay);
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
  } else {
    const r = screen.result;
    content = r.archive ? (
      <ArchiveResultScreen result={r} onHome={home} />
    ) : r.daily ? (
      <DailyResultScreen result={r} onHome={home} onPractice={practice} />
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
