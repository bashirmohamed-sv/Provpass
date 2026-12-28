// Miniprovet i appen: startsida, själva provet och resultatet. Samma som web/miniprov.tsx, logiken ligger i src/game/miniprov.ts.
import React, { useEffect, useRef, useState } from 'react';
import { BackHandler, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { DELPROV, isMiniprovOver, type Delprov, type Item, type MiniprovProgress, type PlayerState } from '../../core';
import { clockText, DELPROV_INFO, FREE, handInText, MINIPROV, miniprovBubble, miniprovLength } from '../../game/copy';
import { bestMiniprov, MINIPROV_COUNT, MINIPROV_MINUTES, miniprovOptions, type MiniprovOutcome } from '../../game/miniprov';
import { trainText, weakestPart } from '../../game/plan';
import { useNow } from '../components/daily';
import { langOf, Prompt, Source } from '../components/McQuestion';
import { Quantities } from '../components/Quantities';
import { Review } from '../components/Review';
import { GhostButton, Guide, Icon, Meter, OrangeStatus, PrimaryButton, useStyles } from '../components/ui';
import { radius, space, usePalette, type Palette } from '../theme';
import { NewCards } from './ResultScreen';

export function MiniprovIntroScreen({ player, onStart, onBack }: { player: PlayerState; onStart: () => void; onBack: () => void }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const best = bestMiniprov(player);
  return (
    <ScrollView contentContainerStyle={st.page}>
      <View style={{ alignSelf: 'flex-start' }}><GhostButton label="‹ Tillbaka" onPress={onBack} /></View>
      <Text style={st.title} accessibilityRole="header">{MINIPROV.title}</Text>
      <Text style={st.text}>{MINIPROV.intro}</Text>
      <View style={st.rule}><Icon name="clock" size={22} color={p.ink} /><Text style={[st.text, { fontWeight: '800' }]}>{miniprovLength(MINIPROV_COUNT, MINIPROV_MINUTES)}</Text></View>
      {MINIPROV.rules.map((r) => <View key={r} style={st.rule}><Icon name="check" size={18} color={p.goodText} /><Text style={[st.text, { flex: 1 }]}>{r}</Text></View>)}
      {best && <Text style={st.muted}>Bäst hittills: {best.correct} av {best.total} rätt.</Text>}
      <PrimaryButton label={MINIPROV.start} onPress={onStart} />
    </ScrollView>
  );
}

export function MiniprovScreen({ progress, items, onAnswer, onHandIn, onLeave }: {
  progress: MiniprovProgress;
  items: readonly Item[];
  onAnswer: (itemId: string, choice: number) => void;
  onHandIn: () => void;
  onLeave: () => void;
}) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const now = useNow(500);
  const left = progress.deadline - now;
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex((i) => progress.choices[i.id] === undefined)));
  const [asking, setAsking] = useState<'hand-in' | 'leave' | null>(null);
  const item = items[index];
  const options = miniprovOptions(progress, item, index);
  const chosen = progress.choices[item.id];
  const lang = langOf(item);
  const unanswered = items.filter((i) => progress.choices[i.id] === undefined).length;
  const last = index === items.length - 1;

  // Tiden är slut: provet lämnas in av sig självt, en gång.
  const over = isMiniprovOver(progress, now);
  const done = useRef(false);
  useEffect(() => {
    if (!over || done.current) return;
    done.current = true;
    onHandIn();
  }, [over, onHandIn]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setAsking('leave');
      return true;
    });
    return () => sub.remove();
  }, []);

  const scroll = useRef<ScrollView>(null);
  const go = (i: number) => {
    setIndex(i);
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const time = clockText(Math.max(1, left)).time;
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={st.top}>
        <GhostButton label={MINIPROV.leave} onPress={() => setAsking('leave')} />
        <View style={st.rule} accessible accessibilityRole="timer" accessibilityLabel={`${Math.max(0, Math.ceil(left / 60000))} minuter kvar`}>
          <Icon name="clock" size={20} color={left < 120000 ? p.warn : p.ink} />
          <Text style={{ fontSize: 17, fontWeight: '700', color: left < 120000 ? p.warn : p.ink, fontVariant: ['tabular-nums'] }}>{time}</Text>
        </View>
        <GhostButton label={MINIPROV.handIn} onPress={() => setAsking('hand-in')} />
      </View>
      <ScrollView ref={scroll} contentContainerStyle={st.body}>
        <View style={st.nav}>
          {items.map((it, i) => {
            const has = progress.choices[it.id] !== undefined;
            return (
              <Pressable key={it.id} onPress={() => go(i)} style={[st.navButton, has && { backgroundColor: p.accentSoft, borderColor: p.accent }, i === index && { borderColor: p.ink, borderWidth: 2.5 }]} accessibilityRole="button" accessibilityState={{ selected: i === index }} accessibilityLabel={`Fråga ${i + 1}, ${has ? 'besvarad' : 'obesvarad'}`}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: has ? p.accentText : p.ink }}>{i + 1}{has ? '✓' : ''}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={st.muted}>{index + 1} av {items.length} · {DELPROV_INFO[item.delprov].title}</Text>
        {item.delprov === 'ORD' ? (
          <View style={{ alignItems: 'center', paddingVertical: space(5), gap: space(2) }}>
            <Text style={st.muted}>Vilket alternativ betyder ungefär samma sak?</Text>
            <Text style={{ fontSize: 34, fontWeight: '800', color: p.ink }} accessibilityRole="header">{item.word}</Text>
          </View>
        ) : item.delprov === 'KVA' ? <Quantities item={item} /> : <><Source item={item} /><Prompt item={item} /></>}
        <View style={{ gap: space(2) }}>
          {options.map((text, i) => (
            <Pressable key={i} onPress={() => onAnswer(item.id, i)} style={({ pressed }) => [st.option, i === chosen && { backgroundColor: p.accentSoft, borderColor: p.accent, borderWidth: 2.5 }, pressed && { opacity: 0.8 }]} accessibilityRole="button" accessibilityState={{ selected: i === chosen }} accessibilityLanguage={lang} accessibilityLabel={`${'ABCDE'[i]}: ${text}`}>
              <Text style={{ width: 22, fontWeight: '700', color: p.muted }}>{'ABCDE'[i]}</Text>
              <Text style={{ fontSize: 16, color: p.ink, flexShrink: 1, flexGrow: 1 }}>{text}</Text>
              {i === chosen && <><Icon name="check" size={15} color={p.accentText} /><Text style={{ fontSize: 13, fontWeight: '700', color: p.accentText }}>Valt</Text></>}
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3) }}>
          {index > 0 && <GhostButton label="‹ Förra" onPress={() => go(index - 1)} />}
          <View style={{ flex: 1 }}><PrimaryButton label={last ? MINIPROV.handIn : 'Nästa'} onPress={() => (last ? setAsking('hand-in') : go(index + 1))} /></View>
        </View>
      </ScrollView>
      <Modal visible={asking !== null} transparent animationType="fade" onRequestClose={() => setAsking(null)}>
        <View style={st.backdrop}>
          <View style={st.modal}>
            <Text style={st.modalTitle} accessibilityRole="header">{asking === 'leave' ? 'Lämna miniprovet?' : 'Lämna in miniprovet?'}</Text>
            <Text style={st.text}>{asking === 'leave' ? 'Dina svar är sparade, men klockan fortsätter att gå. Du kan komma tillbaka från startsidan.' : handInText(unanswered)}</Text>
            {asking === 'leave' ? (
              <>
                <PrimaryButton label="Fortsätt skriva" onPress={() => setAsking(null)} />
                <GhostButton label={MINIPROV.leave} onPress={() => { setAsking(null); onLeave(); }} />
              </>
            ) : (
              <>
                <PrimaryButton label={MINIPROV.handIn} onPress={() => { setAsking(null); onHandIn(); }} />
                <GhostButton label="Fortsätt skriva" onPress={() => setAsking(null)} />
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

export function MiniprovResultScreen({ outcome, previousBest, timeUp, onAgain, onMisses, onPractice, onHome }: {
  outcome: MiniprovOutcome;
  previousBest: number | null;
  timeUp: boolean;
  onAgain: () => void;
  /** Saknas när det inte finns några missar. */
  onMisses?: () => void;
  onPractice: (d: Delprov) => void;
  onHome: () => void;
}) {
  const st = useStyles(makeStyles);
  const { result: r } = outcome;
  const per = r.total / DELPROV.length;
  const weakest = weakestPart(r, outcome.player);
  return (
    <ScrollView contentContainerStyle={[st.page, { paddingTop: space(10) }]}>
      <Text style={[st.muted, st.center]}>{MINIPROV.title}</Text>
      <Text style={[st.title, st.center]} accessibilityRole="header">{r.correct} av {r.total} rätt</Text>
      <Guide mood={r.correct * 2 >= r.total ? 'glad' : 'fundersam'} text={timeUp ? MINIPROV.timeUp : miniprovBubble(r.correct, r.total, previousBest)} />
      {previousBest !== null && <Text style={[st.muted, st.center]}>Bäst innan: {previousBest} av {r.total}.</Text>}
      <View style={st.parts}>
        {DELPROV.map((d) => (
          <View key={d} style={{ flexDirection: 'row', alignItems: 'center', gap: space(2.5) }} accessible accessibilityLabel={`${DELPROV_INFO[d].title}: ${r.parts[d] ?? 0} av ${per} rätt`}>
            <Text style={[st.partName, { flex: 1.5 }]}>{DELPROV_INFO[d].title}</Text>
            <View style={{ flex: 1 }}><Meter value={(r.parts[d] ?? 0) / per} /></View>
            <Text style={[st.partName, { fontWeight: '800' }]}>{r.parts[d] ?? 0}/{per}</Text>
          </View>
        ))}
      </View>
      {onMisses && <PrimaryButton label={FREE.misses.title} onPress={onMisses} />}
      {weakest && <GhostButton label={trainText(weakest)} onPress={() => onPractice(weakest)} />}
      <GhostButton label={MINIPROV.again} onPress={onAgain} />
      <GhostButton label={FREE.home} onPress={onHome} />
      <Text style={[st.muted, st.center]}>{MINIPROV.note}</Text>
      <NewCards cards={outcome.newCards} />
      <Review records={outcome.records} />
      <OrangeStatus player={outcome.player} />
    </ScrollView>
  );
}

const makeStyles = (p: Palette) => ({
  page: { padding: space(5), gap: space(3), backgroundColor: p.bg, flexGrow: 1 },
  body: { paddingHorizontal: space(5), paddingBottom: space(8), gap: space(3) },
  title: { fontSize: 28, fontWeight: '900' as const, color: p.ink },
  center: { textAlign: 'center' as const },
  text: { fontSize: 16, lineHeight: 23, color: p.ink },
  muted: { fontSize: 14, color: p.muted },
  rule: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(2) },
  top: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, paddingHorizontal: space(3), paddingTop: space(2) },
  nav: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 5 },
  navButton: { width: '11.5%' as const, minHeight: 38, alignItems: 'center' as const, justifyContent: 'center' as const, borderWidth: 1.5, borderColor: p.border, borderRadius: 9, backgroundColor: p.surface },
  option: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(2), borderWidth: 1.5, borderColor: p.border, borderRadius: radius.md, backgroundColor: p.surface, paddingVertical: space(3.5), paddingHorizontal: space(4), minHeight: 52 },
  parts: { backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, borderRadius: radius.lg, padding: space(4), gap: space(2.5) },
  partName: { fontSize: 14, color: p.ink },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center' as const, padding: space(5) },
  modal: { backgroundColor: p.surface, borderRadius: radius.lg, padding: space(5), gap: space(3) },
  modalTitle: { fontSize: 20, fontWeight: '800' as const, color: p.ink },
});
