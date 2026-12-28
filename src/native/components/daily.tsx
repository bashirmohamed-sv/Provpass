import React, { useEffect, useState } from 'react';
import { Pressable, Share, Text } from 'react-native';
import { shareText, type DailyResult } from '../../core';
import { SHARE_LABEL } from '../../game/copy';
import { space, usePalette } from '../theme';

/** Öppnar telefonens delningsmeny med resultatet (utan uppgifterna). */
export function ShareButton({ result, color }: { result: DailyResult; color?: string }) {
  const p = usePalette();
  const c = color ?? p.accentText;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => Share.share({ message: shareText(result) }).catch(() => {})}
      style={({ pressed }) => [{ marginTop: space(2), borderWidth: 1.5, borderColor: c, borderRadius: 14, paddingVertical: space(3), alignItems: 'center', minHeight: 48, justifyContent: 'center' }, pressed && { opacity: 0.8 }]}
    >
      <Text style={{ fontWeight: '700', fontSize: 16, color: c }}>{SHARE_LABEL}</Text>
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
