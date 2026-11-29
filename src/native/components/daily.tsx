import React, { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { shareText, type DailyResult } from '../../core';
import { GRID_LEGEND } from '../../game/copy';
import { colors, space } from '../theme';

const CELL_COLOR: Record<string, string> = { G: '#2EAD62', Y: '#F2B01E', X: '#C9C5BD' };

export function Squares({ grid, size = 26, dark = false }: { grid: string; size?: number; dark?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: size / 4 }} accessibilityLabel={GRID_LEGEND}>
      {grid.split('').map((c, i) => (
        <View
          key={i}
          style={{ width: size, height: size, borderRadius: size / 4, backgroundColor: c === 'X' && dark ? '#5D5A55' : CELL_COLOR[c] ?? CELL_COLOR.X }}
        />
      ))}
    </View>
  );
}

/** Öppnar telefonens delningsmeny med resultatet (utan uppgifterna). */
export function ShareButton({ result, color = colors.accent }: { result: DailyResult; color?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => Share.share({ message: shareText(result) }).catch(() => {})}
      style={[styles.share, { borderColor: color }]}
    >
      <Text style={[styles.shareText, { color }]}>Dela resultatet</Text>
    </Pressable>
  );
}

/** Uppdaterar komponenten med jämna mellanrum (nedräkning, byte av pusseldag). */
export function useNow(intervalMs: number) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

const styles = StyleSheet.create({
  share: { marginTop: space(2), borderWidth: 1.5, borderRadius: 14, paddingVertical: space(3), alignItems: 'center' },
  shareText: { fontWeight: '700', fontSize: 15 },
});
