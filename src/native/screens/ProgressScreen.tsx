// Din utveckling i appen: nivån i varje del de senaste 30 dagarna. Samma innehåll som web/progress.tsx.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { progressLines, type PlayerState } from '../../core';
import { DELPROV_INFO, PROGRESS_EMPTY, PROGRESS_INTRO, PROGRESS_TITLE, progressSummary } from '../../game/copy';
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
      <GhostButton label="Till startsidan" onPress={onBack} />
    </ScrollView>
  );
}

const makeStyles = (p: Palette) => ({
  screen: { padding: space(5), backgroundColor: p.bg, flexGrow: 1 },
  title: { fontSize: 26, fontWeight: '900' as const, color: p.ink, marginTop: space(1), marginBottom: space(1.5) },
  intro: { fontSize: 14, color: p.muted, lineHeight: 20, marginBottom: space(2) },
  notice: { fontSize: 14, color: p.ink, lineHeight: 20, backgroundColor: p.accentSoft, borderRadius: radius.md, padding: space(3), marginBottom: space(2), overflow: 'hidden' as const },
  item: { backgroundColor: p.surface, borderRadius: radius.md, borderWidth: 1, borderColor: p.line, padding: space(3.5), marginTop: space(2.5), gap: space(1) },
  name: { fontSize: 17, fontWeight: '800' as const, color: p.ink },
  summary: { fontSize: 15, color: p.ink, lineHeight: 21 },
});
