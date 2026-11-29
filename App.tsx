import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { puzzleDay, puzzleNumber, refreshForDay, type AnswerRecord, type Delprov, type PlayerState } from './src/core';
import { itemsFor } from './src/game/content';
import { sessionTitle } from './src/game/copy';
import { applyDailyProgress, startDaily } from './src/game/dailyFlow';
import {
  completeDaily,
  completePractice,
  type SessionOutcome,
  type SessionResult,
  type SessionSource,
} from './src/game/useSession';
import { useNow } from './src/native/components/daily';
import { HomeScreen } from './src/native/screens/HomeScreen';
import { PlayScreen } from './src/native/screens/PlayScreen';
import { DailyResultScreen, PracticeResultScreen } from './src/native/screens/ResultScreen';
import { loadPlayer, savePlayer } from './src/native/storage';
import { colors } from './src/native/theme';

type Screen =
  | { name: 'home' }
  | { name: 'play'; source: SessionSource; dayKey?: string; initialRecords?: AnswerRecord[]; player?: PlayerState; key: number }
  | { name: 'result'; result: SessionResult };

export default function App() {
  const [player, setPlayerState] = useState<PlayerState | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  // Allt som ändrar spelaren sparas direkt.
  const setPlayer = useCallback((update: (p: PlayerState) => PlayerState) => {
    setPlayerState((prev) => {
      if (!prev) return prev;
      const next = update(prev);
      savePlayer(next);
      return next;
    });
  }, []);

  useEffect(() => {
    loadPlayer().then((p) => {
      const fresh = refreshForDay(p, puzzleDay(Date.now()));
      savePlayer(fresh);
      setPlayerState(fresh);
    });
  }, []);

  // Ny pusseldag medan appen är öppen: rensa gammalt och använd ev. streakfrys.
  const dayKeyNow = puzzleDay(useNow(60000));
  useEffect(() => {
    setPlayer((p) => refreshForDay(p, dayKeyNow));
  }, [dayKeyNow, setPlayer]);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    setScreen({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, []);
  const finish = useCallback((outcome: SessionOutcome, dayKey?: string) => {
    const result = outcome.kind === 'DAILY' && dayKey ? completeDaily(outcome, dayKey) : completePractice(outcome);
    setPlayer(() => result.player);
    setScreen({ name: 'result', result });
  }, [setPlayer]);
  const daily = useCallback(() => {
    if (!player) return;
    const start = startDaily(player);
    setPlayer(() => start.player);
    if (start.outcome) {
      finish(start.outcome, start.dayKey);
      return;
    }
    setScreen({ name: 'play', source: { kind: 'DAILY', fixed: start.items }, dayKey: start.dayKey, initialRecords: start.records, player: start.player, key: Date.now() });
  }, [player, setPlayer, finish]);

  let content: React.ReactNode;
  if (!player) {
    content = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  } else if (screen.name === 'home') {
    content = <HomeScreen player={player} onDaily={daily} onPractice={practice} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  } else if (screen.name === 'play') {
    const { dayKey, source } = screen;
    const isDaily = source.kind === 'DAILY' && !!dayKey;
    content = (
      <PlayScreen
        key={screen.key}
        source={source}
        player={screen.player ?? player}
        initialRecords={screen.initialRecords}
        onProgress={isDaily ? (e) => setPlayer((p) => applyDailyProgress(p, dayKey!, e)) : undefined}
        confirmQuit={isDaily}
        title={isDaily ? `Dagens HP #${puzzleNumber(dayKey!)}` : sessionTitle(source.kind)}
        onFinish={(o) => finish(o, dayKey)}
        onQuit={home}
      />
    );
  } else {
    const r = screen.result;
    content = r.daily ? (
      <DailyResultScreen result={r} onHome={home} onPractice={practice} />
    ) : (
      <PracticeResultScreen result={r} onAgain={() => practice(r.kind as Delprov)} onHome={home} />
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
        <StatusBar style="dark" />
        {content}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
