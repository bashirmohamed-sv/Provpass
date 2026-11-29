import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { dailyStreak, formatDuration, KVANT, masteryLevel, nextReleaseAt, puzzleDay, puzzleNumber, VERBAL, type Delprov, type PlayerState } from '../../core';
import { countdownText, dailyDifficultyLabel, DELPROV_INFO } from '../../game/copy';
import { ShareButton, Squares, useNow } from '../components/daily';
import { colors, radius, space } from '../theme';

export function HomeScreen({ player, onDaily, onPractice }: {
  player: PlayerState;
  onDaily: () => void;
  onPractice: (d: Delprov) => void;
}) {
  const now = useNow(30000);
  const dayKey = puzzleDay(now);
  const today = player.daily[dayKey];
  const days = dailyStreak(Object.keys(player.daily), dayKey);

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.brand}>Provpass</Text>
      <Text style={styles.sub}>Träna inför högskoleprovet, fem minuter i taget.</Text>

      <View style={[styles.daily, today && { backgroundColor: colors.ink }]}>
        <View style={styles.dailyHead}>
          <Text style={styles.dailyTitle}>Dagens HP #{puzzleNumber(dayKey)}</Text>
          <Text style={styles.streak}>{days} {days === 1 ? 'dag' : 'dagar'} i rad</Text>
        </View>
        {today ? (
          <>
            <Squares grid={today.grid} dark />
            <Text style={styles.dailyScore}>{today.correct} av {today.total} rätt · {formatDuration(today.timeMs)}</Text>
            <ShareButton result={today} color="#fff" />
            <Text style={styles.dailyNext}>Klart för idag. Nytt pussel om {countdownText(nextReleaseAt(now) - now)}.</Text>
          </>
        ) : (
          <>
            <Text style={styles.dailyInfo}>{dailyDifficultyLabel(dayKey)} · 8 uppgifter, en från varje del av provet · cirka 10 minuter</Text>
            <Text style={[styles.dailyInfo, { opacity: 0.8 }]}>Samma pussel för alla i dag. Jämför med dina vänner.</Text>
            <Pressable onPress={onDaily} style={styles.dailyPlay} accessibilityRole="button">
              <Text style={styles.dailyPlayText}>Spela dagens pussel</Text>
            </Pressable>
          </>
        )}
      </View>

      <View style={styles.stats}>
        <Stat value={String(player.xp)} label="XP" />
        <Stat value={String(player.bestCombo)} label="bästa kombo" />
        <Stat value={String(Object.keys(player.daily).length)} label="dagspussel" />
      </View>

      <Text style={styles.section}>Träna en del i taget</Text>
      <Text style={styles.intro}>Högskoleprovet har åtta delar: fyra med ord och text, fyra med siffror. Välj en del och träna i cirka fem minuter.</Text>
      {([['Verbal del · ord och text', VERBAL], ['Kvantitativ del · siffror och logik', KVANT]] as const).map(([title, list]) => (
        <View key={title}>
          <Text style={styles.groupTitle}>{title}</Text>
          {list.map((d: Delprov) => {
            const info = DELPROV_INFO[d];
            const m = masteryLevel(player.rating[d]);
            return (
              <Pressable key={d} onPress={() => onPractice(d)} style={({ pressed }) => [styles.game, pressed && { opacity: 0.9 }]} accessibilityRole="button">
                <View style={{ flex: 1 }}>
                  <Text style={styles.gameName}>{info.title}</Text>
                  <Text style={styles.gameBlurb}>{info.how}</Text>
                  <Text style={styles.mastery}>{d} · {info.length} · Nivå: {m.name}</Text>
                </View>
                <Text style={styles.play}>Träna ›</Text>
              </Pressable>
            );
          })}
        </View>
      ))}

      <Text style={styles.footer}>
        Uppgifterna är skrivna för Provpass. Appen är inte kopplad till UHR. Gamla prov finns gratis på studera.nu.
      </Text>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: space(5), backgroundColor: colors.bg, flexGrow: 1 },
  brand: { fontSize: 32, fontWeight: '900', color: colors.ink, marginTop: space(4) },
  sub: { fontSize: 15, color: colors.muted, marginTop: space(1), marginBottom: space(5) },
  daily: { backgroundColor: colors.accent, borderRadius: radius.lg, padding: space(5), marginBottom: space(4), gap: space(1.5) },
  dailyHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: space(2) },
  dailyTitle: { fontSize: 22, fontWeight: '900', color: '#fff' },
  streak: { fontSize: 14, fontWeight: '700', color: '#fff', backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10, overflow: 'hidden' },
  dailyInfo: { fontSize: 15, color: '#fff' },
  dailyPlay: { marginTop: space(2), backgroundColor: '#fff', borderRadius: radius.md, paddingVertical: space(4), alignItems: 'center' },
  dailyPlayText: { color: colors.accent, fontWeight: '800', fontSize: 17 },
  dailyScore: { color: '#fff', fontWeight: '700', marginTop: space(1) },
  dailyNext: { color: '#fff', opacity: 0.85, fontSize: 14 },
  stats: { flexDirection: 'row', gap: space(3), marginBottom: space(2) },
  stat: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, padding: space(3), borderWidth: 1, borderColor: colors.line },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.ink },
  statLabel: { fontSize: 12, color: colors.muted, marginTop: 2 },
  section: { fontSize: 17, fontWeight: '800', color: colors.ink, marginTop: space(4), marginBottom: space(1) },
  intro: { fontSize: 14, color: colors.muted, lineHeight: 20, marginBottom: space(2) },
  groupTitle: { fontSize: 13, fontWeight: '800', color: colors.muted, marginTop: space(3), marginBottom: space(2) },
  game: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.lg,
    padding: space(4), marginBottom: space(2), borderWidth: 1, borderColor: colors.line,
  },
  gameTag: { fontSize: 12, fontWeight: '800', color: colors.accent, letterSpacing: 1 },
  gameName: { fontSize: 18, fontWeight: '800', color: colors.ink },
  gameBlurb: { fontSize: 14, color: colors.ink, marginTop: 2 },
  mastery: { fontSize: 12, color: colors.muted, marginTop: space(1) },
  play: { fontSize: 16, fontWeight: '800', color: colors.accent },
  footer: { fontSize: 12, color: colors.muted, marginTop: space(6), lineHeight: 17 },
});
