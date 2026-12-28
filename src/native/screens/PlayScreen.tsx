import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, BackHandler, Modal, PanResponder, Pressable, ScrollView, Text, View } from 'react-native';
import { comboMultiplier, KVA_OPTIONS, type AnswerRecord, type KvaAnswer, type KvaItem, type OrdItem, type PlayerState } from '../../core';
import { DELPROV_INFO, OVERTIME_NOTICE, pauseText, verdictText } from '../../game/copy';
import { useSession, type Session, type SessionOutcome, type SessionProgress, type SessionSource } from '../../game/useSession';
import { McQuestion } from '../components/McQuestion';
import { LETTERS, markLabel, Option, optionState } from '../components/Option';
import { Clock, DrawCheck, GhostButton, Icon, PrimaryButton, ProgressDots, useStyles } from '../components/ui';
import { feedback } from '../feedback';
import { radius, space, usePalette, type Palette } from '../theme';

// Ett pass: träning i ett delprov eller dagens pass (blandat).
// Samma upplägg som webben: klocka, punkter för förloppet och en panel längst ned efter svaret.

/** Tid innan ordfrågor går vidare av sig själva efter rätt svar. Övriga frågor väntar på "Nästa". */
const ORD_AUTO_NEXT_MS = 2500;

export function PlayScreen({ source, player, title, onFinish, onQuit, initialRecords, onProgress, confirmQuit, quitLabel, timed, extras, intro, onTipShown }: {
  source: SessionSource;
  player: PlayerState;
  title: string;
  onFinish: (o: SessionOutcome) => void;
  onQuit: () => void;
  initialRecords?: AnswerRecord[];
  onProgress?: (e: SessionProgress) => void;
  quitLabel?: string;
  /** Klocka i provtakt. Av tills spelaren slår på den. */
  timed: boolean;
  /** Visa kombo (först när spelaren har kommit i gång). */
  extras: boolean;
  /** Visas ovanför första frågan (första gången appen öppnas). */
  intro?: React.ReactNode;
  /** Dagens pass: fråga innan spelaren lämnar, eftersom en påbörjad fråga räknas som fel. */
  confirmQuit?: boolean;
  onTipShown: (tip: string) => void;
}) {
  const st = useStyles(makeStyles);
  const s = useSession({ source, player, onFinish, initialRecords, onProgress, timed });
  const answered = s.phase === 'feedback';
  const [asking, setAsking] = useState(false);
  const [help, setHelp] = useState(false);
  // Klockan står still så länge någon ruta är öppen.
  useEffect(() => {
    s.setPaused(asking || help);
  }, [asking, help, s.setPaused]);
  const quit = () => (confirmQuit ? setAsking(true) : onQuit());
  const quitRef = useRef(quit);
  quitRef.current = quit;
  // Androids bakåtknapp gör samma sak som "Pausa"/"Avsluta". (En öppen ruta stängs av sig själv.)
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      quitRef.current();
      return true;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!answered) return;
    if (s.lastCorrect) feedback.correct();
    else feedback.wrong();
    AccessibilityInfo.announceForAccessibility(verdictText(!!s.lastCorrect, s.lastSlow));
  }, [answered, s.lastCorrect, s.lastSlow]);
  const overtime = timed && !answered && s.remainingMs <= 0;
  useEffect(() => {
    if (overtime) AccessibilityInfo.announceForAccessibility(OVERTIME_NOTICE);
  }, [overtime]);

  useEffect(() => {
    if (answered && !s.paused && s.lastCorrect && s.item?.delprov === 'ORD') {
      const t = setTimeout(s.next, ORD_AUTO_NEXT_MS);
      return () => clearTimeout(t);
    }
  }, [answered, s.paused, s.lastCorrect, s.next, s.item]);

  // Scrollning: hoppa till frågan i läsuppgifter, och visa alternativen ovanför panelen efter svaret.
  const scrollRef = useRef<ScrollView>(null);
  const [viewH, setViewH] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  // Sidan får inte rulla medan kortet i Jämför storlekar dras.
  const [dragging, setDragging] = useState(false);
  const promptY = useRef(0);
  const optionsBottom = useRef(0);
  const contentTop = useRef(0);
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [s.index]);
  useEffect(() => {
    if (!answered || viewH === 0) return;
    // Ord och jämförelser: alternativen ligger sist, så visa slutet av sidan.
    if (s.item?.delprov === 'ORD' || s.item?.delprov === 'KVA') {
      scrollRef.current?.scrollToEnd({ animated: true });
      return;
    }
    const bottom = contentTop.current + optionsBottom.current + space(3);
    if (bottom > scrollY + viewH) scrollRef.current?.scrollTo({ y: bottom - viewH, animated: true });
    // Körs när panelen har gjort ytan mindre (viewH ändras).
  }, [answered, viewH]);

  if (!s.item) return null;
  const showCombo = extras && s.combo >= 2 && s.item.delprov === 'ORD';
  const promptAbs = contentTop.current + promptY.current;

  return (
    <View style={st.screen}>
      <View style={st.top}>
        <GhostButton label={quitLabel ?? (confirmQuit ? 'Pausa' : 'Avsluta')} onPress={quit} />
        <Text style={st.title} numberOfLines={1}>{title}</Text>
        {timed ? <Clock remainingMs={s.remainingMs} paceMs={s.paceMs} stopped={answered} /> : <View style={{ width: 60 }} />}
      </View>
      <View style={{ paddingHorizontal: space(5) }}>
        <ProgressDots s={s} />
        <View style={st.progressRow}>
          <Text style={st.progressText}>{s.index + 1} av {s.total} · {DELPROV_INFO[s.item.delprov].title}</Text>
          {showCombo && <Text style={st.combo}>Kombo ×{comboMultiplier('ORD', s.combo).toFixed(1).replace('.', ',')}</Text>}
        </View>
      </View>

      <View style={{ flex: 1 }}>
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: space(5), paddingBottom: space(8) }}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={!dragging}
          onLayout={(e) => setViewH(e.nativeEvent.layout.height)}
          onScroll={(e) => setScrollY(e.nativeEvent.contentOffset.y)}
          scrollEventThrottle={100}
        >
          {s.index === 0 && intro}
          <View onLayout={(e) => { contentTop.current = e.nativeEvent.layout.y; }}>
            {s.item.delprov === 'ORD' ? (
              <OrdQuestion s={s} item={s.item} />
            ) : s.item.delprov === 'KVA' ? (
              <KvaQuestion key={s.index} s={s} item={s.item} onDragging={setDragging} />
            ) : (
              <McQuestion
                s={s}
                item={s.item}
                player={player}
                onTipShown={onTipShown}
                onPromptY={(y) => { promptY.current = y; }}
                onOptionsBottom={(y) => { optionsBottom.current = y; }}
                help={help}
                setHelp={setHelp}
              />
            )}
          </View>
        </ScrollView>
        {/* Ligger utanför sidans flöde, så att knappen syns medan man läser. */}
        {'passageId' in s.item && s.item.passageId && !answered && promptAbs > scrollY + viewH - 40 && (
          <Pressable onPress={() => scrollRef.current?.scrollTo({ y: Math.max(0, promptAbs - space(2)), animated: true })} style={st.jump} accessibilityRole="button">
            <Text style={st.jumpText}>Till frågan ↓</Text>
          </Pressable>
        )}
      </View>

      {answered && <FeedbackSheet s={s} />}

      <Modal visible={asking} transparent animationType="fade" onRequestClose={() => setAsking(false)}>
        <View style={st.backdrop}>
          <View style={st.modal}>
            <Text style={st.modalTitle} accessibilityRole="header">Pausa dagens pass?</Text>
            <Text style={st.modalText}>{pauseText(answered)}</Text>
            <PrimaryButton label="Fortsätt spela" onPress={() => setAsking(false)} />
            <GhostButton label="Pausa" onPress={() => { setAsking(false); onQuit(); }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

/** Panel längst ned efter svaret: rätt/fel med ikon, förklaring och "Nästa". */
function FeedbackSheet({ s }: { s: Session }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const item = s.item!;
  const isLast = s.index + 1 >= s.total;
  const color = s.lastCorrect ? p.goodText : p.bad;
  return (
    <View style={[st.sheet, { borderTopColor: color }]} accessibilityLiveRegion="polite">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
        {s.lastCorrect ? <DrawCheck size={22} color={color} /> : <Icon name="cross" size={22} color={color} />}
        <Text style={[st.verdict, { color }]}>{verdictText(!!s.lastCorrect, s.lastSlow)}</Text>
      </View>
      {item.delprov === 'KVA' && <Text style={st.answerLine}>Rätt svar: {KVA_OPTIONS[item.answer]}.</Text>}
      <ScrollView style={{ maxHeight: 150 }}>
        <Text style={st.explanation}>{item.explanation}</Text>
      </ScrollView>
      <PrimaryButton label={isLast ? 'Se resultatet' : 'Nästa'} onPress={s.next} style={{ marginTop: space(3) }} />
    </View>
  );
}

function OrdQuestion({ s, item }: { s: Session; item: OrdItem }) {
  const st = useStyles(makeStyles);
  const pres = s.presentation!;
  const answered = s.phase === 'feedback';
  return (
    <>
      <View style={st.wordBox}>
        <Text style={st.label}>Vilket alternativ betyder ungefär samma sak?</Text>
        <Text style={st.word} accessibilityRole="header">{item.word}</Text>
      </View>
      <View style={{ gap: space(2) }}>
        {pres.options.map((opt, i) => (
          <Option key={i} big letter={LETTERS[i]} text={opt} state={optionState(i, pres.answer, s.lastChoice, answered)} onPress={() => s.answer(i)} />
        ))}
      </View>
    </>
  );
}

const SWIPE_THRESHOLD = 70;
/** Knapparna placeras som svepriktningarna, så att placeringen lär ut gesten. */
const DPAD: Record<'up' | 'left' | 'right' | 'down', { a: KvaAnswer; label: string; arrow: string }> = {
  up: { a: 'C', label: 'Lika', arrow: '↑' },
  left: { a: 'A', label: 'I större', arrow: '←' },
  right: { a: 'B', label: 'II större', arrow: '→' },
  down: { a: 'D', label: 'Kan ej avgöras', arrow: '↓' },
};

function KvaQuestion({ s, item, onDragging }: { s: Session; item: KvaItem; onDragging: (dragging: boolean) => void }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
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
        // Kortet tar gesten direkt och släpper den inte till sidans rullning.
        onStartShouldSetPanResponder: () => !answeredRef.current,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => onDragging(true),
        onPanResponderTerminate: () => {
          onDragging(false);
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
        },
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
        onPanResponderRelease: (_, g) => {
          onDragging(false);
          const horizontal = Math.abs(g.dx) > Math.abs(g.dy);
          let choice: KvaAnswer | null = null;
          if (horizontal && Math.abs(g.dx) > SWIPE_THRESHOLD) choice = g.dx < 0 ? 'A' : 'B';
          else if (!horizontal && Math.abs(g.dy) > SWIPE_THRESHOLD) choice = g.dy < 0 ? 'C' : 'D';
          Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
          if (choice) commit(choice);
        },
      }),
    [pan, commit, onDragging],
  );
  // Tar tiden slut mitt i ett svep byts frågan: lås upp rullningen.
  useEffect(() => () => onDragging(false), [onDragging]);

  const rotate = pan.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-8deg', '0deg', '8deg'] });

  const button = (area: keyof typeof DPAD) => {
    const d = DPAD[area];
    const state = optionState(0, item.answer, s.lastChoice, answered, d.a);
    const good = state === 'right' || state === 'yours-right';
    const bad = state === 'yours-wrong';
    const color = good ? p.goodText : p.bad;
    const label = markLabel(state);
    return (
      <Pressable
        disabled={answered}
        onPress={() => commit(d.a)}
        style={({ pressed }) => [
          st.dpadBtn,
          good && { backgroundColor: p.goodSoft, borderColor: p.goodText, borderWidth: 2 },
          bad && { backgroundColor: p.badSoft, borderColor: p.bad, borderWidth: 2 },
          state === 'other' && { opacity: 0.6 },
          pressed && { opacity: 0.8 },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${KVA_OPTIONS[d.a]}${label ? `. ${label}` : ''}`}
      >
        <Text style={st.arrow}>{d.arrow}</Text>
        <Text style={st.dpadText}>{d.label}</Text>
        {label && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Icon name={bad ? 'cross' : 'check'} size={13} color={color} />
            <Text style={{ fontSize: 12, fontWeight: '700', color }}>{label}</Text>
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <>
      <Text style={st.instruction}>Svep kortet eller tryck på en knapp.</Text>
      <Animated.View
        {...responder.panHandlers}
        style={[st.card, { transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }] }]}
        accessibilityHint="Svep åt vänster om I är större, höger om II är större, upp om de är lika och ned om det inte går att avgöra."
      >
        {item.premise ? <Text style={st.premise}>{item.premise}</Text> : null}
        <Text style={st.qLabel}>I</Text>
        <Text style={st.quantity}>{item.quantityI}</Text>
        <View style={st.divider} />
        <Text style={st.qLabel}>II</Text>
        <Text style={st.quantity}>{item.quantityII}</Text>
      </Animated.View>
      <View style={st.dpad}>
        <View style={st.dpadRow}>{button('up')}</View>
        <View style={st.dpadRow}>{button('left')}{button('right')}</View>
        <View style={st.dpadRow}>{button('down')}</View>
      </View>
    </>
  );
}

const makeStyles = (p: Palette) => ({
  screen: { flex: 1, backgroundColor: p.bg },
  top: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, paddingHorizontal: space(3), paddingTop: space(2), gap: space(2) },
  title: { fontSize: 16, fontWeight: '800' as const, color: p.ink, flexShrink: 1 },
  combo: { fontSize: 14, fontWeight: '800' as const, color: p.accentText },
  progressRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, marginBottom: space(1) },
  progressText: { color: p.muted, fontSize: 14, fontWeight: '600' as const },
  wordBox: { alignItems: 'center' as const, paddingVertical: space(8) },
  label: { color: p.muted, fontSize: 15, marginBottom: space(2) },
  word: { fontSize: 36, fontWeight: '800' as const, color: p.ink },
  instruction: { fontSize: 14, color: p.muted, fontWeight: '600' as const, marginTop: space(3), marginBottom: space(2), textAlign: 'center' as const },
  card: {
    backgroundColor: p.surface, borderRadius: radius.lg, padding: space(5), minHeight: 220,
    justifyContent: 'center' as const, borderWidth: 1, borderColor: p.line,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  premise: { fontSize: 15, color: p.muted, textAlign: 'center' as const, marginBottom: space(4) },
  qLabel: { fontSize: 13, fontWeight: '800' as const, color: p.accentText, textAlign: 'center' as const },
  quantity: { fontSize: 22, fontWeight: '700' as const, color: p.ink, textAlign: 'center' as const, marginVertical: space(1) },
  divider: { height: 1, backgroundColor: p.line, marginVertical: space(3) },
  dpad: { marginTop: space(4), gap: space(2) },
  dpadRow: { flexDirection: 'row' as const, justifyContent: 'center' as const, gap: space(2) },
  dpadBtn: { width: '48%' as const, minHeight: 64, alignItems: 'center' as const, justifyContent: 'center' as const, borderWidth: 1.5, borderColor: p.border, backgroundColor: p.surface, borderRadius: radius.md, paddingVertical: space(2), paddingHorizontal: space(2) },
  arrow: { fontSize: 18, fontWeight: '800' as const, color: p.accentText },
  dpadText: { fontSize: 15, fontWeight: '700' as const, color: p.ink },
  jump: { alignSelf: 'center' as const, position: 'absolute' as const, bottom: space(3), backgroundColor: p.ink, borderRadius: 999, paddingVertical: space(3), paddingHorizontal: space(5) },
  jumpText: { color: p.bg, fontWeight: '700' as const, fontSize: 16 },
  sheet: { backgroundColor: p.surface, borderTopWidth: 3, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space(5), paddingBottom: space(4), shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: -4 }, elevation: 8 },
  verdict: { fontSize: 20, fontWeight: '800' as const },
  answerLine: { fontSize: 15, fontWeight: '700' as const, color: p.ink, marginTop: space(1) },
  explanation: { fontSize: 15, color: p.ink, lineHeight: 22, marginTop: space(1.5) },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center' as const, padding: space(5) },
  modal: { backgroundColor: p.surface, borderRadius: radius.lg, padding: space(5), gap: space(3) },
  modalTitle: { fontSize: 20, fontWeight: '800' as const, color: p.ink },
  modalText: { fontSize: 15, lineHeight: 22, color: p.ink },
});
