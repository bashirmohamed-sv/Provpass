import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { countTip, puzzleDay, puzzleNumber, refreshForDay, type AnswerRecord, type Delprov, type PlayerState } from './src/core';
import { itemsFor } from './src/game/content';
import { PACE_TIP, sessionTitle } from './src/game/copy';
import { applyDailyProgress, archiveItems, mergeTips, startDaily } from './src/game/dailyFlow';
import {
  completeArchive,
  completeDaily,
  completePractice,
  type SessionOutcome,
  type SessionResult,
  type SessionSource,
} from './src/game/useSession';
import { useNow } from './src/native/components/daily';
import { GhostButton, PrimaryButton } from './src/native/components/ui';
import { HomeScreen } from './src/native/screens/HomeScreen';
import { PlayScreen } from './src/native/screens/PlayScreen';
import { ProgressScreen } from './src/native/screens/ProgressScreen';
import { ArchiveResultScreen, DailyResultScreen, PracticeResultScreen } from './src/native/screens/ResultScreen';
import { loadPlayer, savePlayer } from './src/native/storage';
import { space, usePalette } from './src/native/theme';

type PlayScreenState = { name: 'play'; source: SessionSource; dayKey?: string; /** Gammalt pussel från arkivet. */ archiveDay?: string; initialRecords?: AnswerRecord[]; player?: PlayerState; key: number };
type Screen =
  | { name: 'home' }
  | { name: 'progress' }
  | PlayScreenState
  | { name: 'pace-tip'; then: PlayScreenState }
  | { name: 'result'; result: SessionResult };

export default function App() {
  const palette = usePalette();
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

  /** Första gången någonsin förklaras klockan innan första frågan visas. */
  const paceTipSeen = (player?.tipCounts.pace ?? 0) > 0;
  const go = useCallback((next: PlayScreenState) => {
    setScreen(paceTipSeen ? next : { name: 'pace-tip', then: next });
  }, [paceTipSeen]);

  const home = useCallback(() => setScreen({ name: 'home' }), []);
  const practice = useCallback((d: Delprov) => {
    go({ name: 'play', source: { kind: d, pool: itemsFor(d) }, key: Date.now() });
  }, [go]);
  const finish = useCallback((outcome: SessionOutcome, dayKey?: string, archiveDay?: string) => {
    const result = archiveDay
      ? completeArchive(outcome, archiveDay)
      : outcome.kind === 'DAILY' && dayKey
        ? completeDaily(outcome, dayKey)
        : completePractice(outcome);
    // Tips som visats under passet räknades i det sparade tillståndet; behåll dem.
    setPlayer((cur) => ({ ...result.player, tipCounts: mergeTips(result.player.tipCounts, cur.tipCounts) }));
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
    go({ name: 'play', source: { kind: 'DAILY', fixed: start.items }, dayKey: start.dayKey, initialRecords: start.records, player: start.player, key: Date.now() });
  }, [player, setPlayer, finish, go]);

  const archive = useCallback((day: string) => {
    go({ name: 'play', source: { kind: 'DAILY', fixed: archiveItems(day) }, archiveDay: day, key: Date.now() });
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
    content = <HomeScreen player={player} onDaily={daily} onPractice={practice} onArchive={archive} onProgress={() => setScreen({ name: 'progress' })} onDismissNotice={() => setPlayer((p) => ({ ...p, freezeNotice: null }))} />;
  } else if (screen.name === 'progress') {
    content = <ProgressScreen player={player} onBack={home} />;
  } else if (screen.name === 'pace-tip') {
    const then = screen.then;
    content = (
      <View style={{ flex: 1, justifyContent: 'center', padding: space(6), gap: space(4) }}>
        <Text style={{ fontSize: 48, textAlign: 'center' }} accessibilityElementsHidden>⏱</Text>
        <Text style={{ fontSize: 24, fontWeight: '900', color: palette.ink, textAlign: 'center' }} accessibilityRole="header">{PACE_TIP.title}</Text>
        <Text style={{ fontSize: 16, lineHeight: 24, color: palette.ink }}>{PACE_TIP.body}</Text>
        <PrimaryButton label={PACE_TIP.button} onPress={() => { tipShown('pace'); setScreen({ ...then, key: Date.now() }); }} />
        <GhostButton label="Tillbaka" onPress={home} />
      </View>
    );
  } else if (screen.name === 'play') {
    const { dayKey, source, archiveDay } = screen;
    const isDaily = source.kind === 'DAILY' && !!dayKey;
    content = (
      <PlayScreen
        key={screen.key}
        source={source}
        player={screen.player ?? player}
        initialRecords={screen.initialRecords}
        onProgress={isDaily ? (e) => setPlayer((p) => applyDailyProgress(p, dayKey!, e)) : undefined}
        confirmQuit={isDaily}
        title={archiveDay ? `Pussel #${puzzleNumber(archiveDay)}` : isDaily ? `Dagens pussel #${puzzleNumber(dayKey!)}` : sessionTitle(source.kind)}
        onFinish={(o) => finish(o, dayKey, archiveDay)}
        onQuit={home}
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
