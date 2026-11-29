import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { Alert, Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { comboMultiplier, KVA_OPTIONS, type AnswerRecord, type KvaAnswer, type KvaItem, type OrdItem, type PlayerState } from '../../core';
import { DELPROV_INFO, pauseText } from '../../game/copy';
import { useSession, type Session, type SessionOutcome, type SessionProgress, type SessionSource } from '../../game/useSession';
import { McQuestion } from '../components/McQuestion';
import { GhostButton, PrimaryButton, TimerBar } from '../components/ui';
import { feedback } from '../feedback';
import { colors, radius, space } from '../theme';

// Ett pass: träning i ett delprov eller Dagens HP (blandat). Varje uppgift visas
// med sitt minispels mekanik: Ordblixt för ORD, Vågen för KVA.

export function PlayScreen({ source, player, title, onFinish, onQuit, initialRecords, onProgress, confirmQuit }: {
  source: SessionSource;
  player: PlayerState;
  title: string;
  onFinish: (o: SessionOutcome) => void;
  onQuit: () => void;
  initialRecords?: AnswerRecord[];
  onProgress?: (e: SessionProgress) => void;
  /** Dagens HP: fråga innan spelaren lämnar, eftersom en påbörjad fråga räknas som fel. */
  confirmQuit?: boolean;
}) {
  const s = useSession({ source, player, onFinish, initialRecords, onProgress });
  const answered = s.phase === 'feedback';
  const quit = () => {
    if (!confirmQuit) return onQuit();
    Alert.alert('Pausa dagens pussel?', pauseText(answered), [
      { text: 'Fortsätt spela', style: 'cancel' },
      { text: 'Pausa', onPress: onQuit },
    ]);
  };

  useEffect(() => {
    if (!answered) return;
    if (s.lastCorrect) {
      feedback.correct();
      const t = setTimeout(s.next, s.item?.delprov === 'KVA' ? 1600 : 1100);
      return () => clearTimeout(t);
    }
    feedback.wrong();
  }, [answered, s.lastCorrect, s.next, s.item]);

  if (!s.item) return null;
  const showCombo = s.combo >= 2 && s.item.delprov === 'ORD';

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <GhostButton label={confirmQuit ? 'Pausa' : 'Avsluta'} onPress={quit} />
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.combo}>{showCombo ? `×${comboMultiplier('ORD', s.combo).toFixed(1).replace('.', ',')}` : ''}</Text>
      </View>
      <View style={styles.progressRow}>
        <Text style={styles.progressText}>{s.index + 1} / {s.total} · {DELPROV_INFO[s.item.delprov].title}</Text>
        <Text style={styles.progressText}>{s.correctCount} rätt</Text>
      </View>
      <TimerBar remainingMs={answered ? 0 : s.remainingMs} paceMs={s.paceMs} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: space(8) }} keyboardShouldPersistTaps="handled" scrollEnabled={s.item.delprov !== 'KVA'}>
      {s.item.delprov === 'ORD' ? (
        <OrdQuestion s={s} item={s.item} />
      ) : s.item.delprov === 'KVA' ? (
        <KvaQuestion key={s.index} s={s} item={s.item} />
      ) : (
        <McQuestion s={s} item={s.item} />
      )}

      {answered && (
        <View style={styles.feedbackBox}>
          <Text style={[styles.verdict, { color: s.lastCorrect ? colors.good : colors.bad }]}>
            {s.lastCorrect ? 'Rätt!' : s.lastTimedOut ? 'Tiden tog slut.' : 'Inte riktigt.'}
            {s.item.delprov === 'KVA' ? ` Svar: ${KVA_OPTIONS[s.item.answer]}.` : ''}
          </Text>
          <Text style={styles.explanation}>{s.item.explanation}</Text>
          {!s.lastCorrect && <PrimaryButton label="Fortsätt" onPress={s.next} style={{ marginTop: space(3) }} />}
        </View>
      )}
      </ScrollView>
    </View>
  );
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

function OrdQuestion({ s, item }: { s: Session; item: OrdItem }) {
  const pres = s.presentation!;
  const answered = s.phase === 'feedback';
  return (
    <>
      <View style={styles.wordBox}>
        <Text style={styles.label}>Vilket alternativ betyder ungefär samma sak?</Text>
        <Text style={styles.word} accessibilityRole="header">{item.word}</Text>
      </View>
      <View style={{ gap: space(2) }}>
        {pres.options.map((opt, i) => {
          const isAnswer = i === pres.answer;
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
    </>
  );
}

const SWIPE_THRESHOLD = 80;
const DIRECTION_ANSWER = { left: 'A', right: 'B', up: 'C', down: 'D' } as const;
const SHORT: Record<KvaAnswer, string> = { A: 'I större', B: 'II större', C: 'Lika', D: 'Kan ej avgöras' };

function KvaQuestion({ s, item }: { s: Session; item: KvaItem }) {
  const answered = s.phase === 'feedback';
  const pan = useRef(new Animated.ValueXY()).current;
  // Gesten skapas en gång; refs ger den aktuella värden.
  const answerRef = useRef(s.answer);
  answerRef.current = s.answer;
  const answeredRef = useRef(answered);
  answeredRef.current = answered;

  const commit = useCallback((choice: KvaAnswer) => {
    feedback.tap();
    answerRef.current(choice);
  }, []);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => !answeredRef.current && (Math.abs(g.dx) > 8 || Math.abs(g.dy) > 8),
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
        onPanResponderRelease: (_, g) => {
          const horizontal = Math.abs(g.dx) > Math.abs(g.dy);
          let dir: keyof typeof DIRECTION_ANSWER | null = null;
          if (horizontal && Math.abs(g.dx) > SWIPE_THRESHOLD) dir = g.dx < 0 ? 'left' : 'right';
          else if (!horizontal && Math.abs(g.dy) > SWIPE_THRESHOLD) dir = g.dy < 0 ? 'up' : 'down';
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
          if (dir) commit(DIRECTION_ANSWER[dir]);
        },
      }),
    [pan, commit],
  );

  const rotate = pan.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-8deg', '0deg', '8deg'] });

  return (
    <>
      <Text style={[styles.hint, { marginTop: space(4) }]}>↑ Lika</Text>
      <View style={styles.middle}>
        <Text style={[styles.hint, styles.side]}>←{'\n'}I{'\n'}större</Text>
        <Animated.View
          {...responder.panHandlers}
          style={[
            styles.card,
            answered && { borderColor: s.lastCorrect ? colors.good : colors.bad, borderWidth: 1.5 },
            { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }] },
          ]}
          accessibilityHint="Svep åt vänster om I är större, höger om II är större, upp om de är lika och ned om det inte går att avgöra."
        >
          {item.premise ? <Text style={styles.premise}>{item.premise}</Text> : null}
          <Text style={styles.qLabel}>I</Text>
          <Text style={styles.quantity}>{item.quantityI}</Text>
          <View style={styles.divider} />
          <Text style={styles.qLabel}>II</Text>
          <Text style={styles.quantity}>{item.quantityII}</Text>
        </Animated.View>
        <Text style={[styles.hint, styles.side]}>→{'\n'}II{'\n'}större</Text>
      </View>
      <Text style={styles.hint}>↓ Kan ej avgöras</Text>
      {!answered && (
        <View style={styles.buttons}>
          {(['A', 'B', 'C', 'D'] as KvaAnswer[]).map((a) => (
            <Pressable key={a} onPress={() => commit(a)} style={styles.smallBtn} accessibilityRole="button" accessibilityLabel={KVA_OPTIONS[a]}>
              <Text style={styles.smallBtnText}>{SHORT[a]}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: space(5), backgroundColor: colors.bg },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '800', color: colors.ink },
  combo: { fontSize: 15, fontWeight: '800', color: colors.accent, minWidth: 48, textAlign: 'right' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: space(2) },
  progressText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  wordBox: { alignItems: 'center', paddingVertical: space(8) },
  label: { color: colors.muted, fontSize: 14, marginBottom: space(2) },
  word: { fontSize: 36, fontWeight: '800', color: colors.ink },
  option: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: radius.md, paddingVertical: space(3.5), paddingHorizontal: space(4) },
  letter: { width: 24, fontWeight: '700', color: colors.muted },
  optionText: { fontSize: 17, color: colors.ink, flexShrink: 1 },
  middle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: space(2) },
  hint: { textAlign: 'center', color: colors.muted, fontSize: 13, fontWeight: '600' },
  side: { width: 48 },
  card: {
    flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: space(5), minHeight: 260,
    justifyContent: 'center', borderWidth: 1, borderColor: colors.line,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  premise: { fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: space(4) },
  qLabel: { fontSize: 13, fontWeight: '800', color: colors.accent, textAlign: 'center' },
  quantity: { fontSize: 22, fontWeight: '700', color: colors.ink, textAlign: 'center', marginVertical: space(1) },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: space(3) },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginTop: space(4), justifyContent: 'center' },
  smallBtn: { borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.card, borderRadius: radius.sm, paddingVertical: space(2.5), paddingHorizontal: space(3) },
  smallBtnText: { fontSize: 14, fontWeight: '600', color: colors.ink },
  feedbackBox: { marginTop: space(4) },
  verdict: { fontSize: 16, fontWeight: '800', marginBottom: space(1) },
  explanation: { fontSize: 15, color: colors.ink, lineHeight: 21 },
});
