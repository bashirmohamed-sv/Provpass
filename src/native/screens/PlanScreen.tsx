// Planen för den som ska skriva högskoleprovet, i appen: tre val, planen, planen på startsidan och rundturen.
// Samma som web/plan.tsx. Innehållet ligger i src/game/plan.ts.
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import type { Delprov, Plan, PlayerState } from '../../core';
import { mascot } from '../../game/art';
import { examText } from '../../game/exam';
import { dailyText, GOALS, MINUTES, PLAN, PLAN_QUESTIONS, planRows, planStart, TOUR, tourLeft, whenOptions, type PlanAction } from '../../game/plan';
import { useNow } from '../components/daily';
import { Lesson } from '../components/Lesson';
import { GhostButton, Guide, Icon, Meter, Pic, PrimaryButton, useStyles } from '../components/ui';
import { radius, space, usePalette, type Palette } from '../theme';

function Steps({ count, on }: { count: number; on: number }) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {Array.from({ length: count }, (_, i) => <View key={i} style={{ flex: 1, height: 6, borderRadius: 99, backgroundColor: i < on ? p.accent : p.track }} />)}
    </View>
  );
}

export function PlanSetupScreen({ today, hasPlan, onDone, onSkip, onRemove }: {
  today: string;
  hasPlan: boolean;
  onDone: (plan: Plan) => void;
  onSkip: () => void;
  onRemove: () => void;
}) {
  const st = useStyles(makeStyles);
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Plan['goal']>('ny');
  const [when, setWhen] = useState<Plan['when']>('unsure');
  const options: ReadonlyArray<{ value: string | number; label: string; text?: string }> = step === 0 ? GOALS : step === 1 ? whenOptions(today) : MINUTES;
  const pick = (value: string | number) => {
    if (step === 0) setGoal(value as Plan['goal']);
    if (step === 1) setWhen(value as Plan['when']);
    if (step < 2) setStep(step + 1);
    else onDone({ goal, when, minutes: value as Plan['minutes'] });
  };
  return (
    <ScrollView contentContainerStyle={st.page}>
      <Text style={st.title} accessibilityRole="header">{PLAN.setupTitle}</Text>
      <Steps count={3} on={step + 1} />
      <Guide mood={step === 0 ? 'glad' : 'pekar'} text={step === 0 ? PLAN.welcome : PLAN_QUESTIONS[step]} />
      {step === 0 && <Text style={st.question} accessibilityRole="header">{PLAN_QUESTIONS[0]}</Text>}
      {options.map((o) => (
        <Pressable key={o.value} onPress={() => pick(o.value)} style={({ pressed }) => [st.option, pressed && { opacity: 0.8 }]} accessibilityRole="button">
          <Text style={st.bold}>{o.label}</Text>
          {o.text && <Text style={st.muted}>{o.text}</Text>}
        </Pressable>
      ))}
      {step > 0 ? <GhostButton label={PLAN.back} onPress={() => setStep(step - 1)} /> : <GhostButton label={hasPlan ? PLAN.back : PLAN.skip} onPress={onSkip} />}
      {step === 0 && hasPlan && <GhostButton label={PLAN.remove} onPress={onRemove} />}
    </ScrollView>
  );
}

/** Den färdiga planen: en enda sak att börja med, och vad som händer sedan. */
export function PlanReadyScreen({ plan, today, onAction, onChange, onHome }: { plan: Plan; today: string; onAction: (a: PlanAction) => void; onChange: () => void; onHome: () => void }) {
  const st = useStyles(makeStyles);
  const start = planStart(plan);
  const exam = plan.when === 'next' ? examText('next', today) : null;
  return (
    <ScrollView contentContainerStyle={st.page}>
      <Text style={st.title} accessibilityRole="header">{PLAN.title}</Text>
      {exam && <Text style={st.muted}>{exam}</Text>}
      <Guide mood="pekar" text={PLAN.ready} />
      <View style={st.start}>
        <Text style={st.startLabel}>{PLAN.startHere}</Text>
        <Text style={st.startTitle}>{start.title}</Text>
        <Text style={st.startText}>{start.text}</Text>
        <Pressable onPress={() => onAction(start.action)} style={({ pressed }) => [st.startButton, pressed && { opacity: 0.9 }]} accessibilityRole="button">
          <Text style={st.startButtonText}>{start.button}</Text>
        </Pressable>
      </View>
      <View style={st.list}>
        <Text style={st.muted}>{PLAN.daily}</Text>
        <Text style={st.bold}>{dailyText(plan.minutes)}</Text>
        {plan.goal !== 'kolla' && <><Text style={[st.muted, { marginTop: space(2) }]}>{PLAN.weekly}</Text><Text style={st.bold}>{PLAN.weeklyText}</Text></>}
      </View>
      <GhostButton label="Till startsidan" onPress={onHome} />
      <GhostButton label={PLAN.change} onPress={onChange} />
    </ScrollView>
  );
}

/** Planen överst på startsidan: bara dagens mål. Vad man ska göra nu står i det stora steget under (src/game/next.ts). */
export function PlanStrip({ player, plan, passLength, onChange }: { player: PlayerState; plan: Plan; passLength: number; onChange: () => void }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const now = useNow(30000);
  const goal = planRows(player, plan, now, passLength).find((r) => r.key === 'today')!;
  return (
    <View style={st.card}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: space(2) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2), flexShrink: 1 }}>
          {goal.done && <Icon name="check" size={18} color={p.goodText} />}
          <Text style={[st.muted, { color: p.ink, flexShrink: 1 }]}><Text style={{ fontWeight: '700' }}>{goal.title}:</Text> {goal.text}</Text>
        </View>
        <Pressable onPress={onChange} accessibilityRole="button" hitSlop={10}><Text style={st.link}>{PLAN.change}</Text></Pressable>
      </View>
      <Meter value={goal.progress ?? 0} />
    </View>
  );
}

/** Frågan till den som inte har någon plan. En rad, så att den som spelar för skoj kan strunta i den. */
export function PlanAsk({ onPlan }: { onPlan: () => void }) {
  const st = useStyles(makeStyles);
  return (
    <View style={st.ask}>
      <Text style={[st.muted, { flexShrink: 1 }]}>{PLAN.ask}</Text>
      <Pressable onPress={onPlan} accessibilityRole="button" hitSlop={10}><Text style={st.link}>{PLAN.make}</Text></Pressable>
    </View>
  );
}

/** Lär känna provet: lektionerna i rad. Varje sedd del sparas, så att man kan ta dem lite i taget. */
export function TourScreen({ player, onSeen, played, onDaily, onQuit }: { player: PlayerState; onSeen: (d: Delprov) => void; /** Dagens pass är redan gjort. */ played: boolean; onDaily: () => void; onQuit: () => void }) {
  const p = usePalette();
  const st = useStyles(makeStyles);
  const [parts] = useState(() => tourLeft(player));
  const [index, setIndex] = useState(0);
  const kind = parts[index];
  const offset = 8 - parts.length;
  if (!kind) {
    return (
      <ScrollView contentContainerStyle={[st.page, { justifyContent: 'center', alignItems: 'stretch' }]}>
        <View style={{ alignItems: 'center' }}><Pic picture={mascot('oj')} width={170} decorative /></View>
        <Text style={[st.title, { textAlign: 'center' }]} accessibilityRole="header">{TOUR.done}</Text>
        <PrimaryButton label={played ? 'Fortsätt öva' : 'Starta dagens pass'} onPress={onDaily} />
        <GhostButton label="Till startsidan" onPress={onQuit} />
      </ScrollView>
    );
  }
  const next = () => {
    onSeen(kind);
    setIndex(index + 1);
  };
  return (
    <View style={{ flex: 1, backgroundColor: p.bg }}>
      <View style={st.top}>
        <GhostButton label="Avsluta" onPress={onQuit} />
        <Text style={st.bold}>{TOUR.part(offset + index + 1, 8)}</Text>
        <GhostButton label={TOUR.skip} onPress={next} />
      </View>
      <View style={{ paddingHorizontal: space(5), paddingBottom: space(2) }}><Steps count={8} on={offset + index + 1} /></View>
      <Lesson key={kind} kind={kind} onDone={next} lastLabel={index === parts.length - 1 ? TOUR.last : TOUR.next} />
    </View>
  );
}

const makeStyles = (p: Palette) => ({
  page: { padding: space(5), paddingTop: space(8), gap: space(3), backgroundColor: p.bg, flexGrow: 1 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '900' as const, color: p.ink },
  question: { fontSize: 19, fontWeight: '800' as const, color: p.ink },
  bold: { fontSize: 16, fontWeight: '700' as const, color: p.ink },
  muted: { fontSize: 14, lineHeight: 20, color: p.muted },
  link: { fontSize: 14, color: p.accentText, fontWeight: '700' as const, textDecorationLine: 'underline' as const },
  option: { backgroundColor: p.surface, borderWidth: 1.5, borderColor: p.border, borderRadius: radius.md, paddingVertical: space(3.5), paddingHorizontal: space(4), minHeight: 52, gap: 2, justifyContent: 'center' as const },
  start: { backgroundColor: p.accent, borderRadius: radius.lg, padding: space(5), gap: space(1.5) },
  startLabel: { color: p.onAccent, fontSize: 13, fontWeight: '700' as const },
  startTitle: { color: p.onAccent, fontSize: 24, fontWeight: '900' as const },
  startText: { color: p.onAccent, fontSize: 15, lineHeight: 21 },
  startButton: { marginTop: space(2), backgroundColor: p.playButton, borderRadius: radius.md, paddingVertical: space(4), alignItems: 'center' as const, minHeight: 52 },
  startButtonText: { color: p.onPlayButton, fontWeight: '800' as const, fontSize: 17 },
  list: { backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, borderRadius: radius.lg, padding: space(4) },
  card: { backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, borderRadius: radius.md, padding: space(3.5), gap: space(2.5), marginBottom: space(4) },
  ask: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, gap: space(2), borderWidth: 1.5, borderStyle: 'dashed' as const, borderColor: p.border, borderRadius: radius.md, padding: space(3), marginTop: space(3) },
  top: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, paddingHorizontal: space(3), paddingTop: space(2) },
});
