// De två storheterna i Jämför storlekar. Korta ligger bredvid varandra, långa under varandra.
import React from 'react';
import { Text, View } from 'react-native';
import type { KvaItem } from '../../core';
import { radius, space, type Palette } from '../theme';
import { useStyles } from './ui';

export function Quantities({ item }: { item: KvaItem }) {
  const st = useStyles(makeStyles);
  const side = Math.max(item.quantityI.length, item.quantityII.length) <= 12;
  return (
    <View style={st.card}>
      {item.premise ? <Text style={st.premise}>{item.premise}</Text> : null}
      <View style={{ flexDirection: side ? 'row' : 'column' }}>
        <View style={[st.box, side && { flex: 1 }]}><Text style={st.label}>I</Text><Text style={st.quantity}>{item.quantityI}</Text></View>
        <View style={side ? st.dividerSide : st.divider} />
        <View style={[st.box, side && { flex: 1 }]}><Text style={st.label}>II</Text><Text style={st.quantity}>{item.quantityII}</Text></View>
      </View>
    </View>
  );
}

const makeStyles = (p: Palette) => ({
  card: { backgroundColor: p.surface, borderRadius: radius.lg, padding: space(5), borderWidth: 1.5, borderColor: p.line },
  premise: { fontSize: 15, color: p.muted, textAlign: 'center' as const, marginBottom: space(4) },
  box: { paddingVertical: space(2), paddingHorizontal: space(1) },
  label: { fontSize: 13, fontWeight: '800' as const, color: p.accentText, textAlign: 'center' as const },
  quantity: { fontSize: 22, fontWeight: '700' as const, color: p.ink, textAlign: 'center' as const, marginVertical: space(1) },
  divider: { height: 1, backgroundColor: p.line, marginVertical: space(2) },
  dividerSide: { width: 1, backgroundColor: p.line },
});
