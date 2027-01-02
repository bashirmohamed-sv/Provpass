// Startsidan i appen: ett stort nästa steg (src/game/next.ts), resten som rader. Samma upplägg som web/home.tsx.
import React, { useMemo } from 'react';
import { Linking, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import {
  dailyStreak,
  freezesLeft,
  KVANT,
  localDay,
  masteryProgress,
  nextReleaseAt,
  puzzleDay,
  puzzleNumber,
  suggestDelprov,
  VERBAL,
  type Delprov,
  type PlayerState,
} from '../../core';
import { CLOCK, countdownText, dailyDifficultyLabel, DELPROV_INFO, FREE, freezeNoticeText, forExam, FUN_TITLE, homeBubble, homeIntro, isFirstDay, partsIntro, passLengthText, pausedText, PRIVACY_LINK, PRIVACY_URL, PROGRESS_OPEN, SOURCE_NOTE, TRIAL } from '../../game/copy';
import { mascot, mascotHead } from '../../game/art';
import { dailyStarted, passItems } from '../../game/dailyFlow';
import { examText } from '../../game/exam';
import { moreRows, nextStep, partNote, type NextAction } from '../../game/next';
import { type PlanAction } from '../../game/plan';
import { PlanAsk, PlanStrip } from './PlanScreen';
import { ShareButton, useNow } from '../components/daily';
import { type FreeActions } from '../components/FreePractice';
import { Guide, Meter, OrangeStatus, Pic, Squares, useStyles } from '../components/ui';
import { radius, space, usePalette, type Palette } from '../theme';

export function HomeScreen({ player, onDaily, onTrial, onPractice, onMix, onMisses, onExam, onMiniprov, onProgress, onDismissNotice, onTimed, onPlan, onPlanAction }: {
  player: PlayerState;
  onDaily: () => void;
  onTrial: () => void;
  onProgress: () => void;
  onPractice: (d: Delprov) => void;
  /** En uppgift i provets längd. */
  onExam: () => void;
  onDismissNotice: () => void;
  onTimed: (timed: boolean) => void;
  /** Gör eller ändra planen. */
  onPlan: () => void;
  onPlanAction: (a: PlanAction) => void;
} & FreeActions) {
  const st = useStyles(makeStyles);
  const p = usePalette();
  const now = useNow(30000);
  const dayKey = puzzleDay(now);
  const today = player.daily[dayKey];
  const days = dailyStreak(Object.keys(player.daily), dayKey, player.frozenDays);
  const started = dailyStarted(player, dayKey);
  const items = useMemo(() => passItems(dayKey), [dayKey]);
  const isNew = !player.trialDone && !player.plan;
  const suggested = suggestDelprov(player);
  const step = nextStep(player, now, items.length);
  const rows = moreRows(player, step, now);
  // Första dagen finns bara en sak att trycka på. Klockan och valen kommer när man har kommit i gång.
  const firstDay = isFirstDay(player) && !player.plan;
  const bubble = today ? null : homeBubble(player, started !== null, items.length);
  const run = (a: NextAction) => {
    if (a === 'misses') onMisses();
    else if (a === 'daily') onDaily();
    else if (a === 'trial') onTrial();
    else if (a === 'mix') onMix();
    else if (a === 'exam') onExam();
    else if (a === 'miniprov') onMiniprov();
    else if (a === 'tour') onPlanAction(a);
    else onPractice(a);
  };
  const dailyTitle = `Dagens pass #${puzzleNumber(dayKey)}`;
  const dailyLine = started !== null ? pausedText(started, items.length) : `${passLengthText(items)}. Samma frågor för alla i dag.`;
  const isDaily = step.key === 'daily';
  const trial = step.key === 'trial';
  const streak = `${days} ${days === 1 ? 'dag' : 'dagar'} i rad`;

  return (
    <ScrollView contentContainerStyle={st.screen}>
      <View style={st.brandRow}>
        <Pic picture={mascotHead()} width={48} decorative />
        <Text style={st.brand} accessibilityRole="header">Klyftig</Text>
      </View>
      <Text style={st.sub}>{examText(player.goal, localDay(now)) ?? (forExam(player.goal) ? homeIntro(player.goal) : `${FUN_TITLE} ${homeIntro(player.goal)}`)}</Text>

      {player.freezeNotice && player.freezeNotice.length > 0 && (
        <View style={st.notice}>
          <Text style={st.noticeText}>{freezeNoticeText(player.freezeNotice, freezesLeft(player, dayKey))}</Text>
          <Pressable onPress={onDismissNotice} accessibilityRole="button" hitSlop={8}><Text style={st.noticeOk}>OK</Text></Pressable>
        </View>
      )}

      {player.plan && <PlanStrip player={player} plan={player.plan} passLength={items.length} onChange={onPlan} />}
      {bubble && <View style={{ marginBottom: space(4) }}><Guide mood="pekar" text={bubble} /></View>}

      <View style={[st.step, trial && { backgroundColor: p.trial }]}>
        {trial && <Pic picture={mascot('glad')} width={112} decorative />}
        <View style={{ flex: 1, gap: space(1.5) }}>
          <View style={st.stepHead}>
            <Text style={[st.stepTitle, trial && { color: p.onTrial }]} accessibilityRole="header">{isDaily ? dailyTitle : step.title}</Text>
            {isDaily && days > 0 && <Text style={st.streak}>{streak}</Text>}
          </View>
          <Text style={[st.stepText, trial && { color: p.onTrial }]}>{isDaily ? dailyLine : step.text}</Text>
          {isDaily && started === null && <Text style={[st.stepText, { color: p.onAccentMuted }]}>{dailyDifficultyLabel(dayKey)}</Text>}
          <Pressable onPress={() => run(step.action)} style={({ pressed }) => [st.stepButton, trial && { backgroundColor: p.trialButton }, pressed && { opacity: 0.9 }]} accessibilityRole="button">
            <Text style={[st.stepButtonText, trial && { color: p.onTrialButton }]}>{isDaily && started !== null ? 'Fortsätt dagens pass' : step.button}</Text>
          </Pressable>
        </View>
      </View>

      <Text style={st.section} accessibilityRole="header">{isNew ? FREE.other : FREE.title}</Text>
      <View style={st.rows}>
        {today && (
          <View style={st.resultRow}>
            <Text style={st.rowTitle}>{dailyTitle}: {today.correct} av {today.total} rätt</Text>
            <Text style={st.rowText}>{days > 0 ? `${streak}. ` : ''}Nytt pass om {countdownText(nextReleaseAt(now) - now)}.</Text>
            <Squares grid={today.grid} size={20} />
            <ShareButton result={today} />
          </View>
        )}
        {[
          ...(isNew && !trial ? [{ key: 'trial' as const, title: TRIAL.cardTitle, text: TRIAL.cardText }] : []),
          ...(!today && !isDaily ? [{ key: 'daily' as const, title: dailyTitle, text: dailyLine }] : []),
          ...rows,
        ].map((r, i) => (
          <Pressable key={r.key} onPress={() => run(r.key)} style={({ pressed }) => [st.row, (i > 0 || !!today) && { borderTopWidth: 1, borderTopColor: p.line }, pressed && { backgroundColor: p.accentSoft }]} accessibilityRole="button" accessibilityLabel={`${r.title}. ${r.text}`}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={st.rowTitle}>{r.title}</Text>
              <Text style={st.rowText}>{r.text}</Text>
            </View>
            <Text style={st.chevron}>›</Text>
          </Pressable>
        ))}
      </View>
      {!player.plan && <PlanAsk onPlan={onPlan} />}

      <Text style={st.section} accessibilityRole="header">Träna en del i taget</Text>
      <Text style={st.intro}>{partsIntro(player.goal)}</Text>
      <OrangeStatus player={player} width={72} />
      {!isNew && !firstDay && (
        <Pressable onPress={onProgress} style={({ pressed }) => [st.progressOpen, pressed && { opacity: 0.8 }]} accessibilityRole="button">
          <Text style={st.progressOpenText}>{PROGRESS_OPEN}</Text>
        </Pressable>
      )}
      {([['Ord och text', VERBAL], ['Siffror och logik', KVANT]] as const).map(([title, list]) => (
        <View key={title}>
          <Text style={st.groupTitle}>{title}</Text>
          <View style={st.cards}>
            {list.map((d: Delprov) => {
              const info = DELPROV_INFO[d];
              const m = masteryProgress(player.rating[d]);
              const isSuggested = d === suggested;
              return (
                <Pressable
                  key={d}
                  onPress={() => onPractice(d)}
                  style={({ pressed }) => [st.game, isSuggested && st.gameSuggested, pressed && { opacity: 0.9 }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${info.title}. ${info.how}${isSuggested ? ' Föreslås i dag.' : ''}`}
                >
                  {isSuggested && <Text style={st.badge}>Föreslås i dag</Text>}
                  <Text style={st.gameName}>{info.title}</Text>
                  {partNote(player, d) && <Text style={st.gameHow}>{partNote(player, d)}</Text>}
                  <View style={{ flexGrow: 1 }} />
                  {player.answered[d] === 0 ? (
                    <Text style={st.level}>Inte tränat än</Text>
                  ) : (
                    <View style={{ gap: 4 }}>
                      <Text style={[st.level, { color: st.gameName.color }]}>{m.name}</Text>
                      <Meter value={m.progress} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      {!isNew && !firstDay && (
        <Pressable onPress={() => onTimed(!player.timed)} style={st.clockSwitch} accessibilityRole="switch" accessibilityState={{ checked: player.timed }} accessibilityLabel={CLOCK.title} accessibilityHint={player.timed ? CLOCK.on : CLOCK.off}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={st.clockTitle}>{CLOCK.title}</Text>
            <Text style={st.statLabel}>{player.timed ? CLOCK.on : CLOCK.off}</Text>
          </View>
          <View pointerEvents="none"><Switch value={player.timed} trackColor={{ true: p.accent, false: p.track }} thumbColor={player.timed ? p.onAccent : p.border} /></View>
        </Pressable>
      )}

      <Text style={st.footer}>
        {SOURCE_NOTE}
      </Text>
      <Pressable
        onPress={() => { Linking.openURL(PRIVACY_URL).catch(() => {}); }}
        style={({ pressed }) => [st.privacy, pressed && { opacity: 0.7 }]}
        accessibilityRole="link"
        hitSlop={8}
      >
        <Text style={st.privacyText}>{PRIVACY_LINK}</Text>
      </Pressable>
    </ScrollView>
  );
}

const makeStyles = (p: Palette) => ({
  screen: { padding: space(5), backgroundColor: p.bg, flexGrow: 1 },
  brandRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(2), marginTop: space(3) },
  brand: { fontSize: 32, fontWeight: '900' as const, color: p.ink },
  step: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(4), backgroundColor: p.accent, borderRadius: radius.lg, padding: space(5) },
  stepHead: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, flexWrap: 'wrap' as const, gap: space(2) },
  stepTitle: { fontSize: 24, lineHeight: 29, fontWeight: '900' as const, color: p.onAccent },
  stepText: { fontSize: 16, lineHeight: 23, color: p.onAccent },
  stepButton: { marginTop: space(2), backgroundColor: p.playButton, borderRadius: radius.md, paddingVertical: space(4), alignItems: 'center' as const, minHeight: 52 },
  stepButtonText: { color: p.onPlayButton, fontWeight: '800' as const, fontSize: 17 },
  rows: { backgroundColor: p.surface, borderWidth: 1.5, borderColor: p.cardLine, borderRadius: radius.lg, overflow: 'hidden' as const, marginTop: space(1) },
  row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(3), minHeight: 60, paddingVertical: space(3), paddingHorizontal: space(4) },
  resultRow: { paddingVertical: space(3.5), paddingHorizontal: space(4), gap: space(1.5) },
  rowTitle: { fontSize: 17, fontWeight: '800' as const, color: p.ink },
  rowText: { fontSize: 14, lineHeight: 20, color: p.muted },
  chevron: { fontSize: 24, color: p.accentText },
  clockSwitch: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(3), backgroundColor: p.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: p.line, padding: space(4), marginTop: space(3) },
  clockTitle: { fontSize: 16, fontWeight: '700' as const, color: p.ink },
  sub: { fontSize: 15, color: p.muted, marginTop: space(1), marginBottom: space(5) },
  streak: { fontSize: 14, fontWeight: '700' as const, color: p.onAccent, borderWidth: 1.5, borderColor: p.onAccent, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10, overflow: 'hidden' as const },
  notice: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(3), backgroundColor: p.accentSoft, borderRadius: radius.md, padding: space(3), marginBottom: space(3) },
  noticeText: { flex: 1, fontSize: 14, color: p.ink, lineHeight: 20 },
  noticeOk: { color: p.accentText, fontWeight: '700' as const, fontSize: 15, padding: space(1) },
  progressOpen: { borderWidth: 1.5, borderColor: p.accentText, backgroundColor: p.surface, borderRadius: radius.md, paddingVertical: space(3), alignItems: 'center' as const, justifyContent: 'center' as const, minHeight: 48, marginTop: space(1) },
  progressOpenText: { color: p.accentText, fontWeight: '700' as const, fontSize: 15 },
  statLabel: { fontSize: 13, color: p.muted, marginTop: 2 },
  section: { fontSize: 20, fontWeight: '800' as const, color: p.ink, marginTop: space(5), marginBottom: space(1) },
  intro: { fontSize: 14, color: p.muted, lineHeight: 20, marginBottom: space(2) },
  groupTitle: { fontSize: 14, fontWeight: '800' as const, color: p.muted, marginTop: space(3), marginBottom: space(2) },
  cards: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'space-between' as const, rowGap: space(3) },
  game: { width: '48.5%' as const, minHeight: 112, backgroundColor: p.surface, borderRadius: radius.lg, padding: space(3.5), borderWidth: 1, borderColor: p.cardLine, gap: space(1) },
  gameSuggested: { borderColor: p.accent, borderWidth: 2 },
  badge: { alignSelf: 'flex-start' as const, fontSize: 12, fontWeight: '800' as const, color: p.accentText, backgroundColor: p.accentSoft, borderRadius: 999, paddingVertical: 2, paddingHorizontal: 8, overflow: 'hidden' as const },
  gameName: { fontSize: 17, fontWeight: '800' as const, color: p.ink },
  gameHow: { fontSize: 14, color: p.muted, lineHeight: 19 },
  level: { fontSize: 13, fontWeight: '700' as const, color: p.muted, marginTop: space(1) },
  footer: { fontSize: 12, color: p.muted, marginTop: space(6), lineHeight: 17 },
  privacy: { alignSelf: 'flex-start' as const, paddingVertical: space(2), minHeight: 44, justifyContent: 'center' as const },
  privacyText: { fontSize: 14, fontWeight: '600' as const, color: p.accentText, textDecorationLine: 'underline' as const },
});
