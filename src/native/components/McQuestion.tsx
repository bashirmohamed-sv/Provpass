import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { NOG_OPTIONS, type ChartSpec, type McItem } from '../../core';
import { layoutChart } from '../../game/chartLayout';
import { CHARTS, PASSAGES } from '../../game/content';
import { DELPROV_INFO } from '../../game/copy';
import type { Session } from '../../game/useSession';
import { feedback } from '../feedback';
import { colors, radius, space } from '../theme';

// Flervalsfrågor: LÄS, MEK, ELF, XYZ, NOG och DTK.

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function McQuestion({ s, item }: { s: Session; item: McItem }) {
  const answered = s.phase === 'feedback';
  const passage = item.passageId ? PASSAGES.get(item.passageId) : undefined;
  const chart = item.chartId ? CHARTS.get(item.chartId) : undefined;
  const labels = item.delprov === 'NOG' ? NOG_OPTIONS : item.options;

  return (
    <View>
      <Text style={styles.instruction}>{DELPROV_INFO[item.delprov].how}</Text>
      {passage && (
        <ScrollView style={styles.passage} nestedScrollEnabled>
          <Text style={styles.passageTitle}>{passage.title}</Text>
          {passage.text.split(/\n\s*\n/).map((p, i) => (
            <Text key={i} style={styles.passageText}>{p}</Text>
          ))}
        </ScrollView>
      )}
      {chart && <ChartView chart={chart} />}

      <View style={{ marginVertical: space(3) }}>
        {item.delprov === 'MEK' ? <MekSentence prompt={item.prompt} fill={answered ? item.options[item.answer] : null} /> : <Text style={styles.prompt}>{item.prompt}</Text>}
        {item.statements && (
          <View style={{ gap: space(1.5), marginTop: space(2) }}>
            <Text style={styles.statement}><Text style={{ fontWeight: '800' }}>(1) </Text>{item.statements[0]}</Text>
            <Text style={styles.statement}><Text style={{ fontWeight: '800' }}>(2) </Text>{item.statements[1]}</Text>
          </View>
        )}
        {item.delprov === 'NOG' && <Text style={styles.nogHelp}>Tillräcklig information för lösningen erhålls</Text>}
      </View>

      <View style={{ gap: space(2) }}>
        {labels.map((opt, i) => {
          const isAnswer = i === item.answer;
          const isChosen = i === s.lastChoice;
          const bg = answered ? (isAnswer ? colors.goodSoft : isChosen ? colors.badSoft : colors.card) : colors.card;
          const border = answered ? (isAnswer ? colors.good : isChosen ? colors.bad : colors.line) : colors.line;
          return (
            <Pressable
              key={i}
              disabled={answered}
              onPress={() => { feedback.tap(); s.answer(i); }}
              style={({ pressed }) => [styles.option, { backgroundColor: bg, borderColor: border }, pressed && { opacity: 0.8 }]}
              accessibilityRole="button"
              accessibilityLabel={`${LETTERS[i]}: ${opt}`}
            >
              <Text style={styles.letter}>{LETTERS[i]}</Text>
              <Text style={styles.optionText}>{opt}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function MekSentence({ prompt, fill }: { prompt: string; fill: string | null }) {
  const parts = prompt.split('___');
  const words = fill ? fill.split(' – ') : [];
  return (
    <Text style={styles.prompt}>
      {parts.map((p, i) => (
        <Text key={i}>
          {p}
          {i < parts.length - 1 && (
            <Text style={fill ? styles.blankFilled : styles.blank}>{fill ? ` ${words[i]} ` : ' ________ '}</Text>
          )}
        </Text>
      ))}
    </Text>
  );
}

function ChartView({ chart }: { chart: ChartSpec }) {
  return (
    <View style={styles.chart}>
      <Text style={styles.chartTitle}>{chart.title}</Text>
      <Text style={styles.chartUnit}>{chart.unit}{chart.source ? ` · ${chart.source}` : ''}</Text>
      {chart.kind === 'table' ? <TableView chart={chart} /> : <ChartSvg chart={chart} />}
    </View>
  );
}

function TableView({ chart }: { chart: Extract<ChartSpec, { kind: 'table' }> }) {
  return (
    <ScrollView horizontal>
      <View>
        <View style={styles.tr}>
          <Text style={[styles.th, styles.rowHead]} />
          {chart.columns.map((c) => <Text key={c} style={styles.th}>{c}</Text>)}
        </View>
        {chart.rows.map((r) => (
          <View key={r.label} style={styles.tr}>
            <Text style={[styles.td, styles.rowHead]}>{r.label}</Text>
            {r.values.map((v, i) => <Text key={i} style={styles.td}>{String(v).replace('.', ',')}</Text>)}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function ChartSvg({ chart }: { chart: Exclude<ChartSpec, { kind: 'table' }> }) {
  const l = layoutChart(chart);
  return (
    <View>
      <Svg width="100%" height={undefined} viewBox={`0 0 ${l.width} ${l.height}`} style={{ aspectRatio: l.width / l.height }}>
        {l.shapes.map((sh, i) => {
          switch (sh.t) {
            case 'rect': return <Rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} fill={sh.fill} rx={2} />;
            case 'line': return <Line key={i} x1={sh.x1} y1={sh.y1} x2={sh.x2} y2={sh.y2} stroke={sh.stroke} strokeWidth={sh.width} />;
            case 'path': return <Polyline key={i} points={sh.points.map((p) => p.join(',')).join(' ')} fill="none" stroke={sh.stroke} strokeWidth={sh.width} strokeLinejoin="round" />;
            case 'circle': return <Circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.fill} />;
            case 'text': return <SvgText key={i} x={sh.x} y={sh.y} fontSize={sh.size} fill={sh.fill} textAnchor={sh.anchor} fontWeight={sh.bold ? '700' : '400'}>{sh.text}</SvgText>;
          }
        })}
      </Svg>
      {l.legend.length > 0 && (
        <View style={styles.legend}>
          {l.legend.map((x) => (
            <View key={x.name} style={styles.legendItem}>
              <View style={[styles.swatch, { backgroundColor: x.color }]} />
              <Text style={styles.legendText}>{x.name}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  instruction: { fontSize: 13, color: colors.muted, fontWeight: '600', marginTop: space(3), marginBottom: space(1.5) },
  passage: { maxHeight: 300, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: space(4) },
  passageTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginBottom: space(1.5) },
  passageText: { fontSize: 15, lineHeight: 23, color: colors.ink, marginBottom: space(2.5) },
  prompt: { fontSize: 17, lineHeight: 24, color: colors.ink },
  statement: { fontSize: 16, color: colors.ink, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: space(2.5) },
  nogHelp: { fontSize: 13, color: colors.muted, marginTop: space(2.5) },
  blank: { color: colors.accent, textDecorationLine: 'underline' },
  blankFilled: { color: colors.good, fontWeight: '800', textDecorationLine: 'underline' },
  option: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: radius.md, paddingVertical: space(3.5), paddingHorizontal: space(4) },
  letter: { width: 24, fontWeight: '700', color: colors.muted },
  optionText: { fontSize: 16, color: colors.ink, flexShrink: 1 },
  chart: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: space(3) },
  chartTitle: { fontSize: 14, fontWeight: '800', color: colors.ink },
  chartUnit: { fontSize: 12, color: colors.muted, marginBottom: space(2) },
  tr: { flexDirection: 'row', borderBottomWidth: 1, borderColor: colors.line },
  th: { width: 64, paddingVertical: 6, fontSize: 12, color: colors.muted, textAlign: 'right' },
  td: { width: 64, paddingVertical: 6, fontSize: 14, color: colors.ink, textAlign: 'right' },
  rowHead: { width: 130, textAlign: 'left' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space(3), marginTop: space(1) },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  legendText: { fontSize: 12, color: colors.ink },
});
