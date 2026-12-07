import React, { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { NOG_OPTIONS, type ChartSpec, type McItem, type PlayerState } from '../../core';
import { layoutChart, type Layout } from '../../game/chartLayout';
import { CHARTS, PASSAGES } from '../../game/content';
import { DELPROV_INFO, NOG_HELP, NOG_HELP_AUTO_TIMES } from '../../game/copy';
import type { Session } from '../../game/useSession';
import { radius, space, usePalette, type Palette } from '../theme';
import { LETTERS, Option, optionState } from './Option';
import { PrimaryButton, useStyles } from './ui';

// Flervalsfrågor: LÄS, MEK, ELF, XYZ, NOG och DTK.

export function McQuestion({ s, item, player, onTipShown, onPromptY, onOptionsBottom, showJump, onJump }: {
  s: Session;
  item: McItem;
  player: PlayerState;
  onTipShown: (tip: string) => void;
  /** Var frågan börjar i sidan (för "Till frågan"). */
  onPromptY: (y: number) => void;
  /** Var alternativen slutar i sidan (för att visa dem ovanför feedbackpanelen). */
  onOptionsBottom: (y: number) => void;
  showJump: boolean;
  onJump: () => void;
}) {
  const st = useStyles(makeStyles);
  const answered = s.phase === 'feedback';
  const passage = item.passageId ? PASSAGES.get(item.passageId) : undefined;
  const chart = item.chartId ? CHARTS.get(item.chartId) : undefined;
  const labels = item.delprov === 'NOG' ? NOG_OPTIONS : item.options;

  // NOG-hjälpen öppnas av sig själv de första gångerna. Klockan står still medan den är öppen.
  const [help, setHelp] = useState(false);
  const autoShown = useRef(false);
  useEffect(() => {
    if (item.delprov === 'NOG' && !autoShown.current && (player.tipCounts.nog ?? 0) < NOG_HELP_AUTO_TIMES) {
      autoShown.current = true;
      setHelp(true);
      onTipShown('nog');
    }
  }, [item.delprov, player.tipCounts.nog, onTipShown]);
  useEffect(() => {
    s.setPaused(help);
  }, [help]);

  return (
    <View>
      <Text style={st.instruction}>{DELPROV_INFO[item.delprov].how}</Text>
      {passage && (
        // Texten ligger i sidans flöde: ingen scroll i scrollen.
        <View style={st.passage}>
          <Text accessibilityLanguage={passage.lang} style={st.passageTitle}>{passage.title}</Text>
          {passage.text.split(/\n\s*\n/).map((para, i) => (
            <Text key={i} accessibilityLanguage={passage.lang} style={st.passageText}>{para}</Text>
          ))}
        </View>
      )}
      {chart && <ChartView chart={chart} />}

      <View style={{ marginVertical: space(3) }} onLayout={(e) => onPromptY(e.nativeEvent.layout.y)}>
        {item.delprov === 'MEK' ? <MekSentence prompt={item.prompt} fill={answered ? item.options[item.answer] : null} /> : <Text accessibilityLanguage={passage?.lang} style={st.prompt}>{item.prompt}</Text>}
        {item.statements && (
          <View style={{ gap: space(1.5), marginTop: space(2) }}>
            <Text style={st.statement}><Text style={{ fontWeight: '800' }}>(1) </Text>{item.statements[0]}</Text>
            <Text style={st.statement}><Text style={{ fontWeight: '800' }}>(2) </Text>{item.statements[1]}</Text>
          </View>
        )}
        {item.delprov === 'NOG' && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space(2), marginTop: space(2.5) }}>
            <Text style={st.nogHelp}>Tillräcklig information för lösningen erhålls</Text>
            <Pressable onPress={() => setHelp(true)} accessibilityRole="button" hitSlop={8}>
              <Text style={st.link}>Hur funkar det?</Text>
            </Pressable>
          </View>
        )}
      </View>

      <View style={{ gap: space(2) }} onLayout={(e) => onOptionsBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}>
        {labels.map((opt, i) => (
          <Option key={i} letter={LETTERS[i]} text={opt} state={optionState(i, item.answer, s.lastChoice, answered)} onPress={() => s.answer(i)} lang={passage?.lang} />
        ))}
      </View>

      {passage && showJump && !answered && (
        <Pressable onPress={onJump} style={st.jump} accessibilityRole="button">
          <Text style={st.jumpText}>Till frågan ↓</Text>
        </Pressable>
      )}
      <NogHelp visible={help} onClose={() => setHelp(false)} />
    </View>
  );
}

function NogHelp({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const st = useStyles(makeStyles);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={st.backdrop}>
        <ScrollView style={st.modal} contentContainerStyle={{ gap: space(2.5), padding: space(5) }}>
          <Text style={st.modalTitle} accessibilityRole="header">{NOG_HELP.title}</Text>
          <Text style={st.modalText}>{NOG_HELP.intro}</Text>
          <View style={st.example}>
            {NOG_HELP.example.map((l) => <Text key={l} style={st.modalText}>{l}</Text>)}
          </View>
          <Text style={st.modalText}>{NOG_HELP.solution}</Text>
          <View style={{ gap: 4 }}>
            {NOG_HELP.options.map((o) => <Text key={o} style={st.modalText}>{o}</Text>)}
          </View>
          <PrimaryButton label={NOG_HELP.button} onPress={onClose} />
        </ScrollView>
      </View>
    </Modal>
  );
}

/** Mening med luckor. Efter svaret fylls luckorna med rätt ord. */
function MekSentence({ prompt, fill }: { prompt: string; fill: string | null }) {
  const st = useStyles(makeStyles);
  const parts = prompt.split('___');
  const words = fill ? fill.split(' – ') : [];
  return (
    <Text style={st.prompt}>
      {parts.map((part, i) => (
        <Text key={i}>
          {part}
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
  return (
    <View style={st.chart}>
      <Text style={st.chartTitle}>{chart.title}</Text>
      <Text style={st.chartUnit}>{chart.unit}{chart.source ? ` · ${chart.source}` : ''}</Text>
      {chart.kind === 'table' ? <TableView chart={chart} /> : <ChartSvg chart={chart} />}
    </View>
  );
}

function TableView({ chart }: { chart: Extract<ChartSpec, { kind: 'table' }> }) {
  const st = useStyles(makeStyles);
  return (
    <ScrollView horizontal>
      <View>
        <View style={st.tr}>
          <Text style={[st.th, st.rowHead]} />
          {chart.columns.map((c) => <Text key={c} style={st.th}>{c}</Text>)}
        </View>
        {chart.rows.map((r) => (
          <View key={r.label} style={st.tr}>
            <Text style={[st.td, st.rowHead]}>{r.label}</Text>
            {r.values.map((v, i) => <Text key={i} style={st.td}>{String(v).replace('.', ',')}</Text>)}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function ChartSvg({ chart }: { chart: Exclude<ChartSpec, { kind: 'table' }> }) {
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
  prompt: { fontSize: 17, lineHeight: 25, color: p.ink },
  statement: { fontSize: 16, color: p.ink, backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, borderRadius: 12, padding: space(2.5) },
  nogHelp: { fontSize: 14, color: p.muted },
  link: { fontSize: 14, color: p.accentText, fontWeight: '700' as const, textDecorationLine: 'underline' as const },
  blank: { color: p.accentText, textDecorationLine: 'underline' as const },
  blankFilled: { color: p.goodText, fontWeight: '800' as const, textDecorationLine: 'underline' as const },
  jump: { alignSelf: 'center' as const, position: 'absolute' as const, bottom: space(2), backgroundColor: p.ink, borderRadius: 999, paddingVertical: space(3), paddingHorizontal: space(5) },
  jumpText: { color: p.bg, fontWeight: '700' as const, fontSize: 16 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center' as const, padding: space(5) },
  modal: { flexGrow: 0, backgroundColor: p.surface, borderRadius: radius.lg, maxHeight: '90%' as const },
  modalTitle: { fontSize: 20, fontWeight: '800' as const, color: p.ink },
  modalText: { fontSize: 15, lineHeight: 22, color: p.ink },
  example: { backgroundColor: p.accentSoft, borderRadius: radius.sm, padding: space(3), gap: 2 },
  chart: { backgroundColor: p.surface, borderRadius: radius.md, borderWidth: 1, borderColor: p.line, padding: space(3) },
  chartTitle: { fontSize: 15, fontWeight: '800' as const, color: p.ink },
  chartUnit: { fontSize: 13, color: p.muted, marginBottom: space(2) },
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
    <Svg accessibilityLabel={label} width="100%" height={undefined} viewBox={`0 0 ${l.width} ${l.height}`} style={{ aspectRatio: l.width / l.height }}>
      {l.shapes.map((sh, i) => {
        switch (sh.t) {
          case 'rect': return <Rect key={i} x={sh.x} y={sh.y} width={sh.w} height={sh.h} fill={sh.fill} rx={sh.rx ?? 2} />;
          case 'line': return <Line key={i} x1={sh.x1} y1={sh.y1} x2={sh.x2} y2={sh.y2} stroke={sh.stroke} strokeWidth={sh.width} />;
          case 'path': return <Polyline key={i} points={sh.points.map((pt) => pt.join(',')).join(' ')} fill="none" stroke={sh.stroke} strokeWidth={sh.width} strokeLinejoin="round" />;
          case 'circle': return <Circle key={i} cx={sh.cx} cy={sh.cy} r={sh.r} fill={sh.fill} />;
          case 'text': return <SvgText key={i} x={sh.x} y={sh.y} fontSize={sh.size} fill={sh.fill} textAnchor={sh.anchor} fontWeight={sh.bold ? '700' : '400'}>{sh.text}</SvgText>;
        }
      })}
    </Svg>
  );
}
