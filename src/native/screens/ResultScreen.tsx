import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { dailyStreak, formatDuration, masteryLevel, nextReleaseAt, type Delprov } from '../../core';
import { countdownText, DELPROV_INFO, GRID_LEGEND, ratingDeltaText, resultHeadline, weakestDelprov } from '../../game/copy';
import type { SessionResult } from '../../game/useSession';
import { ShareButton, Squares, useNow } from '../components/daily';
import { GhostButton, PrimaryButton, Stars } from '../components/ui';
import { colors, radius, space } from '../theme';

export function DailyResultScreen({ result, onHome, onPractice }: {
  result: SessionResult;
  onHome: () => void;
  onPractice: (d: Delprov) => void;
}) {
  const now = useNow(30000);
  const d = result.daily!.result;
  const weakest = weakestDelprov(result.records);
  const days = dailyStreak(Object.keys(result.player.daily), result.daily!.dayKey, result.player.frozenDays);
  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.tag}>DAGENS HP #{d.number}</Text>
      <Text style={styles.headline}>{d.correct} av {d.total} rätt</Text>
      <View style={{ alignItems: 'center' }}>
        <Squares grid={d.grid} size={34} />
      </View>
      <Text style={styles.legend}>{GRID_LEGEND}</Text>
      <View style={styles.grid}>
        <Cell value={formatDuration(d.timeMs)} label="tid" />
        <Cell value={String(days)} label={days === 1 ? 'dag i rad' : 'dagar i rad'} />
        <Cell value={`+${result.summary.xp}`} label="XP" />
        <Cell value={String(result.summary.bestCombo)} label="bästa kombo" />
      </View>
      <ShareButton result={d} />
      <Text style={styles.next}>Nytt pussel om {countdownText(nextReleaseAt(now) - now)}.</Text>
      {weakest ? (
        <PrimaryButton label={`Träna ${DELPROV_INFO[weakest].title.toLowerCase()}, där du tappade mest`} onPress={() => onPractice(weakest)} />
      ) : (
        <PrimaryButton label="Träna en del i taget" onPress={onHome} />
      )}
      <GhostButton label="Klart för idag" onPress={onHome} />
    </ScrollView>
  );
}

export function PracticeResultScreen({ result, onAgain, onHome }: { result: SessionResult; onAgain: () => void; onHome: () => void }) {
  const s = result.summary;
  const d = result.kind as Delprov;
  const m = masteryLevel(result.ratingAfter[d]);
  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.tag}>{DELPROV_INFO[d].title.toUpperCase()}</Text>
      <View style={{ alignItems: 'center' }}>
        <Stars count={s.stars} size={44} />
      </View>
      <Text style={styles.headline}>{resultHeadline(s)}</Text>
      <View style={styles.grid}>
        <Cell value={`${s.correct}/${s.total}`} label="rätt" />
        <Cell value={String(s.points)} label="poäng" />
        <Cell value={`+${s.xp}`} label="XP" />
        <Cell value={String(s.bestCombo)} label="bästa kombo" />
      </View>
      <View style={styles.box}>
        <Text style={styles.boxTitle}>Förmåga {ratingDeltaText(result.ratingBefore[d], result.ratingAfter[d])}</Text>
        <Text style={styles.boxText}>
          Nivå i {DELPROV_INFO[d].title.toLowerCase()}: {m.name}
          {m.next ? ` · ${Math.max(0, Math.round(m.next - result.ratingAfter[d]))} kvar till nästa nivå` : ''}
        </Text>
        {!s.allWithinPace && s.correct > 0 && (
          <Text style={styles.boxText}>Tips: några rätta svar tog längre tid än provtakten. Snabbhet ger den tredje stjärnan.</Text>
        )}
      </View>
      <PrimaryButton label="Spela ett pass till" onPress={onAgain} />
      <GhostButton label="Klart för nu" onPress={onHome} />
    </ScrollView>
  );
}

function Cell({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.cellValue}>{value}</Text>
      <Text style={styles.cellLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, padding: space(5), backgroundColor: colors.bg, justifyContent: 'center', gap: space(3) },
  tag: { fontSize: 14, fontWeight: '800', color: colors.accent, textAlign: 'center', letterSpacing: 1 },
  headline: { fontSize: 22, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  legend: { fontSize: 12, color: colors.muted, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2) },
  cell: { flexBasis: '48%', flexGrow: 1, backgroundColor: colors.card, borderRadius: radius.md, padding: space(3), borderWidth: 1, borderColor: colors.line },
  cellValue: { fontSize: 22, fontWeight: '800', color: colors.ink },
  cellLabel: { fontSize: 12, color: colors.muted },
  next: { fontSize: 14, color: colors.muted, textAlign: 'center' },
  box: { backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: space(4), gap: space(1) },
  boxTitle: { fontSize: 16, fontWeight: '800', color: colors.accent },
  boxText: { fontSize: 14, color: colors.ink, lineHeight: 20 },
});
