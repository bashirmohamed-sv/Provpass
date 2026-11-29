import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { puzzleDay, puzzleNumber, selectDaily, type Delprov, type PlayerState } from './src/core';
import { ALL_ITEMS, itemsFor } from './src/game/content';
import { sessionTitle } from './src/game/copy';
import {
  completeDaily,
  completePractice,
  type SessionOutcome,
  type SessionResult,
  type SessionSource,
} from './src/game/useSession';
import { HomeScreen } from './src/native/screens/HomeScreen';
import { PlayScreen } from './src/native/screens/PlayScreen';
import { DailyResultScreen, PracticeResultScreen } from './src/native/screens/ResultScreen';
import { loadPlayer, savePlayer } from './src/native/storage';
import { colors } from './src/native/theme';

type Screen =
  | { name: 'home' }
  | { name: 'play'; source: SessionSource; dayKey?: string; key: number }
  | { name: 'result'; result: SessionResult };

export default function App() {
  const [player, setPlayer] = useState<PlayerState | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  useEffect(() => {
    loadPlayer().then(setPlayer);
  }, []);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    setScreen({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, []);
  const daily = useCallback(() => {
    const dayKey = puzzleDay(Date.now());
    setScreen({ name: 'play', source: { kind: 'DAILY', fixed: selectDaily(ALL_ITEMS, dayKey) }, dayKey, key: Date.now() });
  }, []);
  const finish = useCallback((outcome: SessionOutcome, dayKey?: string) => {
    const result = outcome.kind === 'DAILY' && dayKey ? completeDaily(outcome, dayKey) : completePractice(outcome);
    setPlayer(result.player);
    savePlayer(result.player);
    setScreen({ name: 'result', result });
  }, []);

  let content: React.ReactNode;
  if (!player) {
    content = (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  } else if (screen.name === 'home') {
    content = <HomeScreen player={player} onDaily={daily} onPractice={practice} />;
  } else if (screen.name === 'play') {
    const { dayKey, source } = screen;
    content = (
      <PlayScreen
        key={screen.key}
        source={source}
        player={player}
        title={source.kind === 'DAILY' && dayKey ? `Dagens HP #${puzzleNumber(dayKey)}` : sessionTitle(source.kind)}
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
