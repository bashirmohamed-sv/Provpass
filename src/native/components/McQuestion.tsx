import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Line, Polygon, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { NOG_OPTIONS, type ChartSpec, type Item, type McItem, type SingleChart } from '../../core';
import { cellText, layoutChart, type DrawnChart, type Layout } from '../../game/chartLayout';
import { CHARTS, PASSAGES } from '../../game/content';
import { DELPROV_INFO } from '../../game/copy';
import { MEK_CLUES } from '../../game/lessons';
import { filledGaps, LONG_TEXT_NOTE, passageParts, WIDE_TABLE_NOTE } from '../../game/passage';
import type { Session } from '../../game/useSession';
import { radius, space, usePalette, type Palette } from '../theme';
import { LETTERS, Option, optionState } from './Option';
import { useStyles } from './ui';

// Flervalsfrågor: LÄS, MEK, ELF, XYZ, NOG och DTK.

const passageOf = (item: Item) => ('passageId' in item && item.passageId ? PASSAGES.get(item.passageId) : undefined);
export const langOf = (item: Item): string | undefined => passageOf(item)?.lang;

/** Texten eller diagrammet som frågan handlar om. state styr vilka luckor i en lucktext som är ifyllda. */
export function Source({ item, state = 'open' }: { item: McItem; state?: 'open' | 'done' | 'all' }) {
  const st = useStyles(makeStyles);
  const passage = passageOf(item);
  const chart = item.chartId ? CHARTS.get(item.chartId) : undefined;
  return (
    <>
      {passage && (
        // Texten ligger i sidans flöde: ingen scroll i scrollen.
        <View style={st.passage}>
          <Text accessibilityLanguage={passage.lang} style={st.passageTitle}>{passage.title}</Text>
          {passage.long && <Text style={st.passageNote}>{LONG_TEXT_NOTE}</Text>}
          {passage.text.split(/\n\s*\n/).map((para, i) => (
            <Text key={i} accessibilityLanguage={passage.lang} style={st.passageText}>
              {passageParts(passage, para, item, filledGaps(item, state)).map((part, k) => 'text' in part ? part.text : (
                <Text key={k} style={[st.gap, part.current && st.gapCurrent, !!part.word && st.gapFilled]}>{part.gap} {part.word ?? '\u00a0'.repeat(12)}</Text>
              ))}
            </Text>
          ))}
        </View>
      )}
      {chart && <ChartView chart={chart} />}
    </>
  );
}

/** Själva frågan. fill = rätt ord i luckorna, efter svaret. */
export function Prompt({ item, fill = null, clue }: { item: McItem; fill?: string | null; clue?: string }) {
  const st = useStyles(makeStyles);
  return (
    <View>
      {item.delprov === 'MEK' ? <MekSentence prompt={item.prompt} fill={fill} clue={clue} /> : <Text accessibilityLanguage={langOf(item)} style={st.prompt}>{item.prompt}</Text>}
      {item.statements && (
        <View style={{ gap: space(1.5), marginTop: space(2) }}>
          <Text style={st.statement}><Text style={{ fontWeight: '800' }}>(1) </Text>{item.statements[0]}</Text>
          <Text style={st.statement}><Text style={{ fontWeight: '800' }}>(2) </Text>{item.statements[1]}</Text>
        </View>
      )}
      {item.delprov === 'NOG' && <Text style={st.nogHelp}>Tillräcklig information för lösningen erhålls</Text>}
    </View>
  );
}

export function McQuestion({ s, item, onPromptY, onOptionsBottom }: {
  s: Session;
  item: McItem;
  /** Var frågan börjar i sidan (för "Till frågan"). */
  onPromptY: (y: number) => void;
  /** Var alternativen slutar i sidan (för att visa dem ovanför feedbackpanelen). */
  onOptionsBottom: (y: number) => void;
}) {
  const st = useStyles(makeStyles);
  const answered = s.phase === 'feedback';
  const labels = item.delprov === 'NOG' ? NOG_OPTIONS : item.options;

  return (
    <View>
      <Text style={st.instruction}>{DELPROV_INFO[item.delprov].how}</Text>
      <Source item={item} state={answered ? 'done' : 'open'} />

      <View style={{ marginVertical: space(3) }} onLayout={(e) => onPromptY(e.nativeEvent.layout.y)}>
        <Prompt item={item} fill={answered ? item.options[item.answer] : null} clue={answered ? MEK_CLUES[item.id] : undefined} />
      </View>

      <View style={{ gap: space(2) }} onLayout={(e) => onOptionsBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}>
        {labels.map((opt, i) => (
          <Option key={i} letter={LETTERS[i]} text={opt} state={optionState(i, item.answer, s.lastChoice, answered)} onPress={() => s.answer(i)} lang={langOf(item)} />
        ))}
      </View>
    </View>
  );
}

/** Mening med luckor. Efter svaret fylls luckorna med rätt ord, och ledtråden lyser upp om den är känd. */
function MekSentence({ prompt, fill, clue }: { prompt: string; fill: string | null; clue?: string }) {
  const st = useStyles(makeStyles);
  const parts = prompt.split('___');
  const words = fill ? fill.split(' – ') : [];
  return (
    <Text style={st.prompt}>
      {parts.map((part, i) => (
        <Text key={i}>
          {clue && part.includes(clue) ? <>{part.slice(0, part.indexOf(clue))}<Text style={st.clue}>{clue}</Text>{part.slice(part.indexOf(clue) + clue.length)}</> : part}
          {i < parts.length - 1 && (
            <Text style={fill ? st.blankFilled : st.blank}>{fill ? ` ${words[i]} ` : ' ________ '}</Text>
          )}
        </Text>
      ))}
    </Text>
  );
}

function ChartView({ chart }: { chart: ChartSpec }) {
  const st = useStyles(makeStyles);
  const about = [chart.unit, chart.source].filter(Boolean).join(' · ');
  return (
    <View style={st.chart}>
      <Text style={st.chartTitle}>{chart.title}</Text>
      {about !== '' && <Text style={st.chartUnit}>{about}</Text>}
      {chart.kind === 'multi'
        ? chart.parts.map((part, i) => (
          <View key={part.id} style={i > 0 ? st.chartPart : undefined}>
            <Text style={st.chartTitle}>{part.title}</Text>
            {part.unit !== '' && <Text style={st.chartUnit}>{part.unit}</Text>}
            <ChartBody chart={part} />
          </View>
        ))
        : <ChartBody chart={chart} />}
    </View>
  );
}

function ChartBody({ chart }: { chart: SingleChart }) {
  return chart.kind === 'table' || chart.kind === 'grid' ? <TableView chart={chart} /> : <ChartSvg chart={chart} />;
}

function TableView({ chart }: { chart: Extract<SingleChart, { kind: 'table' | 'grid' }> }) {
  const st = useStyles(makeStyles);
  return (
    <View>
      <ScrollView horizontal>
        <View>
          <View style={st.tr}>
            <Text style={[st.th, st.rowHead]} />
            {chart.columns.map((c) => <Text key={c} style={st.th}>{c}</Text>)}
          </View>
          {chart.rows.map((r) => (
            <View key={r.label} style={st.tr}>
              <Text style={[st.td, st.rowHead]}>{r.label}</Text>
              {r.values.map((v, i) => <Text key={i} style={st.td}>{chart.kind === 'grid' ? cellText(v) : String(v).replace('.', ',')}</Text>)}
            </View>
          ))}
        </View>
      </ScrollView>
      {chart.columns.length > 3 && <Text style={st.chartNote}>{WIDE_TABLE_NOTE}</Text>}
      {chart.kind === 'grid' && !!chart.note && <Text style={st.chartNote}>{chart.note}</Text>}
    </View>
  );
}

function ChartSvg({ chart }: { chart: DrawnChart }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const l = layoutChart(chart, p);
  return (
    <View>
      <LayoutSvg layout={l} label={l.description ? `${chart.title}. ${l.description}` : chart.title} />
      {l.legend.length > 0 && (
        <View style={st.legend}>
          {l.legend.map((x) => (
            <View key={x.name} style={st.legendItem}>
              <View style={[st.swatch, { backgroundColor: x.color }]} />
              <Text style={st.legendText}>{x.name}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const makeStyles = (p: Palette) => ({
  instruction: { fontSize: 14, color: p.muted, fontWeight: '600' as const, marginTop: space(3), marginBottom: space(2) },
  passage: { backgroundColor: p.surface, borderRadius: radius.md, borderWidth: 1, borderColor: p.line, padding: space(4) },
  passageTitle: { fontSize: 17, fontWeight: '800' as const, color: p.ink, marginBottom: space(2) },
  passageText: { fontSize: 16, lineHeight: 25, color: p.ink, marginBottom: space(3) },
  passageNote: { fontSize: 14, color: p.muted, marginBottom: space(3) },
  gap: { color: p.muted, textDecorationLine: 'underline' as const },
  gapCurrent: { color: p.accentText, backgroundColor: p.accentSoft, fontWeight: '800' as const },
  gapFilled: { color: p.ink, fontWeight: '700' as const },
  prompt: { fontSize: 17, lineHeight: 25, color: p.ink },
  statement: { fontSize: 16, color: p.ink, backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, borderRadius: 12, padding: space(2.5) },
  nogHelp: { fontSize: 14, color: p.muted, marginTop: space(2.5) },
  clue: { backgroundColor: p.accentSoft, fontWeight: '700' as const },
  blank: { color: p.accentText, textDecorationLine: 'underline' as const },
  blankFilled: { color: p.goodText, fontWeight: '800' as const, textDecorationLine: 'underline' as const },
  chart: { backgroundColor: p.surface, borderRadius: radius.md, borderWidth: 1, borderColor: p.line, padding: space(3) },
  chartTitle: { fontSize: 15, fontWeight: '800' as const, color: p.ink },
  chartUnit: { fontSize: 13, color: p.muted, marginBottom: space(2) },
  chartPart: { marginTop: space(4), paddingTop: space(3), borderTopWidth: 1, borderColor: p.line },
  chartNote: { fontSize: 13, color: p.muted, marginTop: space(2) },
  tr: { flexDirection: 'row' as const, borderBottomWidth: 1, borderColor: p.line },
  th: { width: 64, paddingVertical: 6, fontSize: 13, color: p.muted, textAlign: 'right' as const },
  td: { width: 64, paddingVertical: 6, fontSize: 14, color: p.ink, textAlign: 'right' as const },
  rowHead: { width: 130, textAlign: 'left' as const },
  legend: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: space(3), marginTop: space(1) },
  legendItem: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 5 },
  swatch: { width: 12, height: 12, borderRadius: 3, borderWidth: 1, borderColor: p.border },
  legendText: { fontSize: 13, color: p.ink },
});

/** Ritar former från chartLayout/progressLayout. Används av DTK och Din utveckling. */
export function LayoutSvg({ layout: l, label }: { layout: Layout; label: string }) {
  return (
    <Svg accessible accessibilityRole="image" accessibilityLabel={label} width="100%" height={undefined} viewBox={`0 0 ${l.width} ${l.height}`} style={{ aspectRatio: l.width / l.height }}>
      {l.shapes.map((sh, i) => {
        switch (sh.t) {
          case 'rect': return <Rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} fill={sh.fill} rx={sh.rx ?? 2} />;
          case 'line': return <Line key={i} x1={sh.x1} y1={sh.y1} x2={sh.x2} y2={sh.y2} stroke={sh.stroke} strokeWidth={sh.width} />;
          case 'path': return <Polyline key={i} points={sh.points.map((pt) => pt.join(',')).join(' ')} fill="none" stroke={sh.stroke} strokeWidth={sh.width} strokeLinejoin="round" />;
          case 'area': return <Polygon key={i} points={sh.points.map((pt) => pt.join(',')).join(' ')} fill={sh.fill} stroke={sh.stroke} strokeWidth={2} />;
          case 'circle': return <Circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.fill} />;
          case 'text': return <SvgText key={i} x={sh.x} y={sh.y} fontSize={sh.size} fill={sh.fill} textAnchor={sh.anchor} fontWeight={sh.bold ? '700' : '400'}>{sh.text}</SvgText>;
        }
      })}
    </Svg>
  );
}
