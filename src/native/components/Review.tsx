// Gå igenom dina svar: alla frågor i passet med facit och förklaring. Samma som web/review.tsx.
import React, { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import type { AnswerRecord, Item } from '../../core';
import { DELPROV_INFO, examLabel, REPORT_LABEL, reportUrl, REVIEW } from '../../game/copy';
import { MEK_CLUES } from '../../game/lessons';
import { itemById, questionText, rightText } from '../../game/review';
import { radius, space, usePalette, type Palette } from '../theme';
import { langOf, Prompt, Source } from './McQuestion';
import { Quantities } from './Quantities';
import { Cell, useStyles } from './ui';

export function Review({ records }: { records: readonly AnswerRecord[] }) {
  const st = useStyles(makeStyles);
  const rows = records.map((record) => ({ record, item: itemById(record.itemId) })).filter((r): r is { record: AnswerRecord; item: Item } => !!r.item);
  if (rows.length === 0) return null;
  return (
    <View style={{ gap: space(2), marginTop: space(4) }}>
      <Text style={st.title} accessibilityRole="header">{REVIEW.title}</Text>
      <Text style={st.intro}>{REVIEW.intro}</Text>
      {rows.map(({ record, item }) => <Row key={item.id} record={record} item={item} />)}
    </View>
  );
}

function Row({ record, item }: { record: AnswerRecord; item: Item }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const [open, setOpen] = useState(false);
  const lang = langOf(item);
  return (
    <View style={st.row}>
      <Pressable onPress={() => setOpen(!open)} style={st.summary} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={`${record.correct ? 'Rätt' : 'Fel'}. ${DELPROV_INFO[item.delprov].title}. ${questionText(item)}`}>
        <Cell cell={record.correct ? 'G' : 'X'} size={22} />
        <View style={{ flex: 1 }}>
          <Text style={st.part}>{DELPROV_INFO[item.delprov].title}</Text>
          <Text style={st.question} numberOfLines={2}>{questionText(item)}</Text>
        </View>
        <Text style={st.arrow}>{open ? '▴' : '▾'}</Text>
      </Pressable>
      {open && (
        <View style={{ gap: space(2.5), paddingHorizontal: space(3.5), paddingBottom: space(3.5) }}>
          {item.delprov === 'ORD' ? <Text style={st.word}>{item.word}</Text>
            : item.delprov === 'KVA' ? <Quantities item={item} />
            : <><Source item={item} state="all" /><Prompt item={item} fill={item.delprov === 'MEK' ? item.options[item.answer] : null} clue={MEK_CLUES[item.id]} /></>}
          {!record.correct && (
            <View style={[st.answer, { backgroundColor: p.badSoft, borderLeftColor: p.bad }]}>
              <Text style={[st.answerLabel, { color: p.bad }]}>{REVIEW.yours}</Text>
              <Text style={st.answerText} accessibilityLanguage={lang}>{record.choice ?? REVIEW.none}</Text>
            </View>
          )}
          <View style={[st.answer, { backgroundColor: p.goodSoft, borderLeftColor: p.goodFill }]}>
            <Text style={[st.answerLabel, { color: p.goodText }]}>{record.correct ? 'Ditt svar är rätt' : REVIEW.right}</Text>
            <Text style={st.answerText} accessibilityLanguage={lang}>{rightText(item)}</Text>
          </View>
          <Text style={st.answerText}>{item.explanation}</Text>
          {item.exam && <Text style={st.origin}>{examLabel(item.exam)}</Text>}
          <Pressable onPress={() => { Linking.openURL(reportUrl(item.id)).catch(() => {}); }} accessibilityRole="link" style={{ minHeight: 40, justifyContent: 'center' }}>
            <Text style={st.link}>{REPORT_LABEL}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const makeStyles = (p: Palette) => ({
  title: { fontSize: 20, fontWeight: '800' as const, color: p.ink },
  intro: { fontSize: 14, color: p.muted },
  row: { backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, borderRadius: radius.md },
  summary: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(3), padding: space(3.5), minHeight: 52 },
  part: { fontSize: 12, fontWeight: '600' as const, color: p.muted },
  question: { fontSize: 15, lineHeight: 21, fontWeight: '600' as const, color: p.ink },
  arrow: { fontSize: 18, color: p.accentText },
  word: { fontSize: 24, fontWeight: '800' as const, color: p.ink },
  answer: { borderLeftWidth: 5, borderRadius: 12, paddingVertical: space(2), paddingHorizontal: space(3) },
  answerLabel: { fontSize: 12, fontWeight: '800' as const },
  origin: { fontSize: 14, color: p.muted },
  answerText: { fontSize: 15, lineHeight: 22, color: p.ink },
  link: { fontSize: 14, color: p.accentText, fontWeight: '700' as const, textDecorationLine: 'underline' as const },
});
