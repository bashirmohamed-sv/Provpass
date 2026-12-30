// Din utveckling i appen: nivån i varje del de senaste 30 dagarna. Samma innehåll som web/progress.tsx.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { freezesLeft, progressLines, puzzleDay, showExtras, type PlayerState } from '../../core';
import { DELPROV_INFO, PROGRESS_EMPTY, PROGRESS_INTRO, PROGRESS_TITLE, progressSummary } from '../../game/copy';
import { cardById, type StrategyCard } from '../../game/strategy';
import { layoutProgress } from '../../game/progressLayout';
import { useNow } from '../components/daily';
import { LayoutSvg } from '../components/McQuestion';
import { GhostButton, useStyles } from '../components/ui';
import { radius, space, usePalette, type Palette } from '../theme';

export function ProgressScreen({ player, onBack }: { player: PlayerState; onBack: () => void }) {
  const st = useStyles(makeStyles);
  const palette = usePalette();
  const now = useNow(60000);
  const lines = progressLines(player, now);
  const empty = lines.every((l) => l.points.length === 0);
  return (
    <ScrollView contentContainerStyle={st.screen}>
      <View style={{ alignSelf: 'flex-start' }}><GhostButton label="‹ Tillbaka" onPress={onBack} /></View>
      <Text style={st.title} accessibilityRole="header">{PROGRESS_TITLE}</Text>
      <Text style={st.intro}>{PROGRESS_INTRO}</Text>
      {empty && <Text style={st.notice}>{PROGRESS_EMPTY}</Text>}
      {lines.map((l) => {
        const info = DELPROV_INFO[l.delprov];
        const summary = progressSummary(l);
        return (
          <View key={l.delprov} style={st.item}>
            <Text style={st.name} accessibilityRole="header">{info.title}</Text>
            <Text style={st.summary}>{summary}</Text>
            {l.points.length > 0 && <LayoutSvg layout={layoutProgress(l, palette)} label={`${info.title}, nivå de senaste 30 dagarna: ${summary}`} />}
          </View>
        );
      })}
      {showExtras(player) && <Text style={st.extras}>{player.xp} XP · fridagar kvar den här månaden: {freezesLeft(player, puzzleDay(now))}</Text>}
      <Strategy player={player} />
      <GhostButton label="Till startsidan" onPress={onBack} />
    </ScrollView>
  );
}

/** Upplåsta strategikort. Tryck på ett kort för att läsa det. */
function Strategy({ player }: { player: PlayerState }) {
  const st = useStyles(makeStyles);
  const [open, setOpen] = useState<string | null>(null);
  const cards = player.strategy.unlocked.map(cardById).filter((c): c is StrategyCard => !!c);
  if (cards.length === 0) return null;
  return (
    <View style={{ marginTop: space(6) }}>
      <Text style={st.sectionTitle}>Dina strategikort</Text>
      <Text style={st.intro}>Korta tips som låses upp när du har svarat fel på samma typ av fråga tre gånger.</Text>
      {cards.map((c) => (
        <Pressable
          key={c.id}
          onPress={() => setOpen(open === c.id ? null : c.id)}
          style={st.item}
          accessibilityRole="button"
          accessibilityState={{ expanded: open === c.id }}
        >
          <Text style={st.summary}>
            <Text style={{ fontWeight: '800' }}>{c.title}</Text>
            <Text style={st.small}> · {DELPROV_INFO[c.delprov].title}</Text>
          </Text>
          {open === c.id && <Text style={[st.summary, { marginTop: space(2) }]}>{c.text}</Text>}
        </Pressable>
      ))}
    </View>
  );
}

const makeStyles = (p: Palette) => ({
  screen: { padding: space(5), backgroundColor: p.bg, flexGrow: 1 },
  title: { fontSize: 26, fontWeight: '900' as const, color: p.ink, marginTop: space(1), marginBottom: space(1.5) },
  intro: { fontSize: 14, color: p.muted, lineHeight: 20, marginBottom: space(2) },
  notice: { fontSize: 14, color: p.ink, lineHeight: 20, backgroundColor: p.accentSoft, borderRadius: radius.md, padding: space(3), marginBottom: space(2), overflow: 'hidden' as const },
  item: { backgroundColor: p.surface, borderRadius: radius.md, borderWidth: 1, borderColor: p.line, padding: space(3.5), marginTop: space(2.5), gap: space(1) },
  name: { fontSize: 17, fontWeight: '800' as const, color: p.ink },
  extras: { fontSize: 14, color: p.muted, marginTop: space(4) },
  sectionTitle: { fontSize: 20, fontWeight: '800' as const, color: p.ink, marginBottom: space(1) },
  small: { fontSize: 13, color: p.muted },
  summary: { fontSize: 15, color: p.ink, lineHeight: 21 },
});
