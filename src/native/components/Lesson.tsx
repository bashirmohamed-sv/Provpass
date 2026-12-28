// Klyftans lektion i appen: samma innehåll som på webben (src/game/lessons.ts).
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import type { Delprov } from '../../core';
import { box, fruit } from '../../game/art';
import { DELPROV_INFO } from '../../game/copy';
import { hintFor, LESSON_TEXT, LESSONS, type LessonStep, type Plate } from '../../game/lessons';
import { feedback } from '../feedback';
import { radius, space, usePalette, type Palette } from '../theme';
import { DrawCheck, Guide, Icon, Pic, PrimaryButton, useStyles } from './ui';

type Mark = 'right' | 'wrong' | undefined;

const plateName = (plate: Plate) => (plate === 'låda' ? 'en stängd låda' : typeof plate === 'number' ? `${plate} apelsiner` : plate.text);

function PlateView({ plate }: { plate: Plate }) {
  const st = useStyles(makeStyles);
  if (plate === 'låda') return <Pic picture={box()} width={88} decorative />;
  if (typeof plate !== 'number') return <Text style={st.word}>{plate.text}</Text>;
  return <View style={st.fruits}>{Array.from({ length: plate }, (_, i) => <Pic key={i} picture={fruit()} width={30} decorative />)}</View>;
}

/** Bilden i en övning. Går det att trycka i den är delarna knappar. */
function SceneView({ step, done, mark, onTap }: { step: LessonStep; done: boolean; mark: (i: number) => Mark; onTap: (i: number) => void }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const scene = step.scene;
  const marked = (i: number): ViewStyle | null =>
    mark(i) === 'right' ? { backgroundColor: p.goodSoft, borderColor: p.goodText, borderWidth: 2.5, borderStyle: 'solid' }
    : mark(i) === 'wrong' ? { backgroundColor: p.badSoft, borderColor: p.bad, borderWidth: 2.5, borderStyle: 'dashed' }
    : null;
  switch (scene.t) {
    case 'word':
      return <Text style={st.word}>{done && scene.done ? scene.done : scene.text}</Text>;
    case 'sentence': {
      const [before, after] = scene.after.split(scene.clue);
      return (
        <Text style={[st.card, st.text]}>
          {scene.before}<Text style={done ? st.filled : st.blank}>{done ? scene.fill : '________'}</Text>
          {before}<Text style={done ? st.clueText : undefined}>{scene.clue}</Text>{after}
        </Text>
      );
    }
    case 'plates':
      return (
        <View style={st.row}>
          {[scene.left, scene.right].map((plate, i) => (
            <Pressable key={i} disabled={!scene.tap || done} onPress={() => onTap(i)} style={[st.plate, scene.tap && { borderColor: p.border }, marked(i)]} accessible accessibilityRole={scene.tap ? 'button' : 'text'} accessibilityLabel={`${i ? 'II' : 'I'}: ${plateName(plate)}`}>
              <Text style={st.plateName}>{i ? 'II' : 'I'}</Text>
              <PlateView plate={plate} />
            </Pressable>
          ))}
        </View>
      );
    case 'clues':
      return (
        <View style={{ gap: space(2.5) }}>
          <Text style={[st.card, st.text, st.bold]}>{scene.question}</Text>
          {scene.clues.map((c, i) => <Text key={i} style={[st.card, st.text, scene.on[i] ? st.clueOn : { color: p.muted }]}>({i + 1}) {c}</Text>)}
        </View>
      );
    case 'text':
      return (
        <View style={{ gap: space(2.5) }}>
          <Text accessibilityLanguage={scene.lang} style={[st.card, st.text, st.bold]}>{scene.question}</Text>
          {scene.sentences && (
            <View style={[st.card, { padding: space(2), gap: space(1) }]}>
              {scene.sentences.map((t, i) => (
                <Pressable key={i} disabled={done} onPress={() => onTap(i)} style={({ pressed }) => [st.sentence, marked(i), pressed && { backgroundColor: p.accentSoft }]} accessibilityRole="button" accessibilityLanguage={scene.lang}>
                  <Text style={st.text}>{t}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      );
    case 'bars': {
      const top = Math.max(...scene.bars.map(([, v]) => v));
      return (
        <View style={st.card}>
          <Text style={[st.text, st.bold]}>{scene.title}</Text>
          <Text style={{ fontSize: 13, color: p.muted }}>{scene.unit}</Text>
          <View style={[st.row, { alignItems: 'flex-end', gap: space(2), marginTop: space(2.5) }]}>
            {scene.bars.map(([name, v], i) => (
              <Pressable key={name} disabled={!scene.tap || done} onPress={() => onTap(i)} style={[st.bar, marked(i)]} accessible accessibilityRole={scene.tap ? 'button' : 'text'} accessibilityLabel={scene.tap ? name : `${name}: ${v}`}>
                {(done && scene.tap ? mark(i) === 'right' : scene.show?.includes(i)) && <Text style={st.barValue}>{v}</Text>}
                <View style={{ alignSelf: 'stretch', height: Math.round((v / top) * 110), backgroundColor: p.series[0], borderTopLeftRadius: 6, borderTopRightRadius: 6 }} />
                <Text style={st.barName}>{name}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      );
    }
  }
}

/** En kort lektion. Fel svar ger en ledtråd och ett nytt försök; det går alltid att hoppa till frågan. */
export function Lesson({ kind, onDone, lastLabel = LESSON_TEXT.last }: { kind: Delprov; onDone: () => void; /** Knappen efter sista steget. */ lastLabel?: string }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const { steps } = LESSONS[kind];
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const step = steps[index];
  const last = index === steps.length - 1;
  const say = done ? LESSON_TEXT.right : wrong !== null ? hintFor(step, wrong) : step.say;

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(say);
  }, [say]);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [index]);

  const next = () => {
    if (last) return onDone();
    setIndex(index + 1);
    setWrong(null);
    setDone(false);
  };
  const choose = (i: number) => {
    if (done) return;
    if (i !== step.answer) {
      feedback.wrong();
      setWrong(i);
      // Ledtråden står överst, så visa den.
      scroll.current?.scrollTo({ y: 0, animated: true });
    } else if (step.why) {
      feedback.correct();
      setWrong(null);
      setDone(true);
    } else next();
  };
  const mark = (i: number): Mark => (done && i === step.answer ? 'right' : i === wrong ? 'wrong' : undefined);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={st.screen}>
        <Text style={st.label} accessibilityRole="header">{DELPROV_INFO[kind].title}{steps.length > 1 ? ` · steg ${index + 1} av ${steps.length}` : ''}</Text>
        <Guide mood={done ? 'glad' : wrong !== null ? 'fundersam' : 'pekar'} text={say} width={96} />
        <View style={!step.options && !done ? st.look : st.noLook}>
          <SceneView step={step} done={done} mark={mark} onTap={choose} />
        </View>
        {step.options && (
          <View style={{ gap: space(2) }}>
            {step.options.map((text, i) => {
              const m = mark(i);
              const color = m === 'right' ? p.goodText : p.bad;
              return (
                <Pressable
                  key={`${index}-${i}`}
                  disabled={done}
                  onPress={() => choose(i)}
                  style={({ pressed }) => [st.option, m && { borderColor: color, borderWidth: 2, backgroundColor: m === 'right' ? p.goodSoft : p.badSoft }, done && !m && { opacity: 0.6 }, pressed && { opacity: 0.8 }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${text}${m ? `. ${m === 'right' ? 'Rätt' : LESSON_TEXT.again}` : ''}`}
                >
                  <Text style={[st.text, { flexShrink: 1, flexGrow: 1 }]}>{text}</Text>
                  {m && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                      <Icon name={m === 'right' ? 'check' : 'cross'} size={15} color={color} />
                      <Text style={{ fontSize: 13, fontWeight: '700', color }}>{m === 'right' ? 'Rätt' : LESSON_TEXT.again}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
      {done && (
        <View style={st.sheet} accessibilityLiveRegion="polite">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
            <DrawCheck size={22} color={p.goodText} />
            <Text style={st.verdict}>Rätt!</Text>
          </View>
          <Text style={st.text}>{step.why}</Text>
          <PrimaryButton label={last ? lastLabel : LESSON_TEXT.next} onPress={next} style={{ marginTop: space(2) }} />
        </View>
      )}
    </View>
  );
}

const center: TextStyle = { textAlign: 'center' };

const makeStyles = (p: Palette) => ({
  screen: { paddingHorizontal: space(5), paddingTop: space(2), paddingBottom: space(8), gap: space(3.5) },
  label: { color: p.muted, fontSize: 14, fontWeight: '600' as const },
  word: { ...center, fontSize: 32, fontWeight: '800' as const, color: p.ink },
  text: { fontSize: 16, lineHeight: 24, color: p.ink },
  bold: { fontWeight: '800' as const },
  card: { backgroundColor: p.surface, borderWidth: 1.5, borderColor: p.line, borderRadius: radius.md, padding: space(3.5) },
  blank: { color: p.accentText },
  filled: { color: p.goodText, fontWeight: '800' as const, textDecorationLine: 'underline' as const },
  clueText: { backgroundColor: p.accentSoft, fontWeight: '700' as const },
  clueOn: { borderColor: p.accent, borderWidth: 2.5 },
  row: { flexDirection: 'row' as const, gap: space(3) },
  plate: { flex: 1, minHeight: 128, alignItems: 'center' as const, justifyContent: 'center' as const, gap: space(2), backgroundColor: p.surface, borderWidth: 1.5, borderColor: p.line, borderRadius: radius.md, padding: space(3) },
  plateName: { fontSize: 14, fontWeight: '800' as const, color: p.muted },
  fruits: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'center' as const, gap: 5, maxWidth: 112 },
  sentence: { borderWidth: 1.5, borderColor: 'transparent', borderRadius: 10, padding: space(2.5), minHeight: 44 },
  bar: { flex: 1, minHeight: 44, justifyContent: 'flex-end' as const, alignItems: 'center' as const, gap: 3, borderRadius: 8, padding: 3 },
  barValue: { fontSize: 13, fontWeight: '800' as const, color: p.ink },
  barName: { fontSize: 13, fontWeight: '600' as const, color: p.ink },
  look: { borderWidth: 3, borderColor: p.accent, borderRadius: 20, padding: 4 },
  noLook: {},
  option: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(2), borderWidth: 1.5, borderColor: p.border, borderRadius: radius.md, backgroundColor: p.surface, paddingVertical: space(3.5), paddingHorizontal: space(4), minHeight: 52 },
  sheet: { backgroundColor: p.surface, borderTopWidth: 3, borderTopColor: p.goodText, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space(5), paddingBottom: space(4), gap: space(1) },
  verdict: { fontSize: 20, fontWeight: '800' as const, color: p.goodText },
});
