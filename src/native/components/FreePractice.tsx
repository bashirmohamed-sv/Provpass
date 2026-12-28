// Öva utöver dagens pass: blandat utan slut, missade frågor och miniprov. Samma som FreePractice i web/home.tsx.
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import type { PlayerState } from '../../core';
import { FREE, MINIPROV, miniprovLength, missesText } from '../../game/copy';
import { bestMiniprov, MINIPROV_COUNT, MINIPROV_MINUTES } from '../../game/miniprov';
import { missedItems } from '../../game/practice';
import { radius, space, type Palette } from '../theme';
import { useNow } from './daily';
import { useStyles } from './ui';

export interface FreeActions { onMix: () => void; onMisses: () => void; onMiniprov: () => void }

export function FreePractice({ player, title, only, onMix, onMisses, onMiniprov }: { player: PlayerState; title: string; /** Första dagen visas bara de blandade frågorna. */ only?: 'mix' } & FreeActions) {
  const st = useStyles(makeStyles);
  const now = useNow(15000);
  const misses = useMemo(() => missedItems(player).length, [player.reviews]);
  const best = bestMiniprov(player);
  const open = player.miniprov;
  const card = (name: string, text: string, button: string, onPress: () => void, main = false) => (
    <Pressable key={name} onPress={onPress} style={({ pressed }) => [st.card, main && st.main, pressed && { opacity: 0.85 }]} accessibilityRole="button" accessibilityLabel={`${name}. ${text}`}>
      <Text style={st.name}>{name}</Text>
      <Text style={st.text}>{text}</Text>
      <View style={main ? st.mainButton : undefined}><Text style={main ? st.mainButtonText : st.button}>{button}</Text></View>
    </Pressable>
  );
  return (
    <View style={{ gap: space(2.5), marginBottom: space(4) }}>
      <View>
        <Text style={st.title} accessibilityRole="header">{title}</Text>
        <Text style={st.text}>{FREE.intro}</Text>
      </View>
      {card(FREE.mix.title, FREE.mix.text, FREE.mix.button, onMix, true)}
      {!only && misses > 0 && card(FREE.misses.title, missesText(misses), FREE.misses.button, onMisses)}
      {!only && card(
        MINIPROV.title,
        open
          ? `Du har ett påbörjat prov. ${Math.max(0, Math.ceil((open.deadline - now) / 60000))} minuter kvar.`
          : `${miniprovLength(MINIPROV_COUNT, MINIPROV_MINUTES)}. Facit när du har lämnat in.${best ? ` Bäst hittills: ${best.correct} av ${best.total}.` : ''}`,
        open ? MINIPROV.resume : MINIPROV.button,
        onMiniprov,
      )}
    </View>
  );
}

const makeStyles = (p: Palette) => ({
  title: { fontSize: 20, fontWeight: '800' as const, color: p.ink },
  card: { backgroundColor: p.surface, borderWidth: 1.5, borderColor: p.cardLine, borderRadius: radius.lg, padding: space(4), gap: space(1), alignItems: 'flex-start' as const },
  main: { borderColor: p.accent, borderWidth: 2.5 },
  name: { fontSize: 17, fontWeight: '800' as const, color: p.ink },
  text: { fontSize: 14, lineHeight: 20, color: p.muted },
  button: { fontSize: 15, fontWeight: '700' as const, color: p.accentText, marginTop: space(1.5) },
  mainButton: { backgroundColor: p.accent, borderRadius: 12, paddingVertical: space(2.5), paddingHorizontal: space(4.5), marginTop: space(1.5) },
  mainButtonText: { fontSize: 15, fontWeight: '700' as const, color: p.onAccent },
});
