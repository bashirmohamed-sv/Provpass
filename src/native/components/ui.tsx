import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radius, space } from '../theme';

export function PrimaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.primary, pressed && { opacity: 0.85 }, style]}
    >
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.ghost}>
      <Text style={styles.ghostText}>{label}</Text>
    </Pressable>
  );
}

/** Tidsstapel som krymper i takt med provtakten. Blir orange de sista 25 %. */
export function TimerBar({ remainingMs, paceMs }: { remainingMs: number; paceMs: number }) {
  const share = Math.max(0, Math.min(1, remainingMs / paceMs));
  return (
    <View style={styles.timerTrack} accessibilityLabel={`${Math.ceil(remainingMs / 1000)} sekunder kvar`}>
      <View style={[styles.timerFill, { width: `${share * 100}%`, backgroundColor: share < 0.25 ? colors.warn : colors.accent }]} />
    </View>
  );
}

export function Stars({ count, size = 28 }: { count: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: space(1) }} accessibilityLabel={`${count} av 3 stjärnor`}>
      {[0, 1, 2].map((i) => (
        <Text key={i} style={{ fontSize: size, color: i < count ? colors.star : colors.line }}>★</Text>
      ))}
    </View>
  );
}

export function Progress({ index, total, correct }: { index: number; total: number; correct: number }) {
  return (
    <View style={styles.progressRow}>
      <Text style={styles.progressText}>{index + 1} / {total}</Text>
      <Text style={styles.progressText}>{correct} rätt</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  primary: { backgroundColor: colors.accent, borderRadius: radius.md, paddingVertical: space(4), alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  ghost: { paddingVertical: space(3), alignItems: 'center' },
  ghostText: { color: colors.accent, fontSize: 16, fontWeight: '600' },
  timerTrack: { height: 6, backgroundColor: colors.line, borderRadius: 3, overflow: 'hidden' },
  timerFill: { height: 6, borderRadius: 3 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: space(2) },
  progressText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
});
