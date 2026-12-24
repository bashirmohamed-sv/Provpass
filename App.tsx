import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { countTip, puzzleDay, puzzleNumber, refreshForDay, type AnswerRecord, type Delprov, type PlayerState } from './src/core';
import { itemsFor } from './src/game/content';
import { PACE_TIP, sessionTitle } from './src/game/copy';
import { applyProgress, archiveItems, finishPass, startDaily } from './src/game/dailyFlow';
import {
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
    if (!current.current) return;
    const result = finishPass(current.current, outcome, dayKey, archiveDay);
    setPlayer(() => result.player);
    setScreen({ name: 'result', result });
  }, [setPlayer]);
  const daily = useCallback(() => {
    if (!current.current || current.current.daily[puzzleDay(Date.now())]) return;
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
        onProgress={(e) => setPlayer((p) => applyProgress(p, e, isDaily ? dayKey : undefined))}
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
