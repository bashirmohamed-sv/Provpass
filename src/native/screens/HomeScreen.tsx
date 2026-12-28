import React, { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import {
  archiveDays,
  dailyStreak,
  freezesLeft,
  KVANT,
  localDay,
  masteryProgress,
  nextReleaseAt,
  puzzleDay,
  puzzleNumber,
  showExtras,
  suggestDelprov,
  VERBAL,
  type Delprov,
  type Goal,
  type PlayerState,
} from '../../core';
import { ARCHIVE_INTRO, ARCHIVE_TITLE, CLOCK, countdownText, dailyDifficultyLabel, dayLabel, DELPROV_INFO, freezeNoticeText, FUN_TITLE, goalText, homeBubble, homeIntro, isFirstDay, partsIntro, passLengthText, pausedText, PRIVACY_LINK, PRIVACY_URL, PROGRESS_OPEN, TRIAL } from '../../game/copy';
import { mascot, mascotHead } from '../../game/art';
import { dailyStarted, passItems } from '../../game/dailyFlow';
import { examText } from '../../game/exam';
import { cardById, type StrategyCard } from '../../game/strategy';
import { ShareButton, useNow } from '../components/daily';
import { Guide, Meter, OrangeStatus, Pic, Squares, useStyles } from '../components/ui';
import { radius, space, usePalette, type Palette } from '../theme';

export function HomeScreen({ player, onDaily, onTrial, onPractice, onArchive, onProgress, onDismissNotice, onTimed, onGoal }: {
  player: PlayerState;
  onDaily: () => void;
  onTrial: () => void;
  onProgress: () => void;
  onPractice: (d: Delprov) => void;
  onArchive: (dayKey: string) => void;
  onDismissNotice: () => void;
  onTimed: (timed: boolean) => void;
  onGoal: (goal: Goal) => void;
}) {
  const st = useStyles(makeStyles);
  const p = usePalette();
  const now = useNow(30000);
  const dayKey = puzzleDay(now);
  const today = player.daily[dayKey];
  const days = dailyStreak(Object.keys(player.daily), dayKey, player.frozenDays);
  const started = dailyStarted(player, dayKey);
  const items = useMemo(() => passItems(dayKey), [dayKey]);
  const freezes = freezesLeft(player, dayKey);
  const extras = showExtras(player);
  const isNew = !player.trialDone;
  const suggested = suggestDelprov(player);
  // Första dagen finns bara en sak att trycka på. Klockan och valen kommer när man har kommit i gång.
  const firstDay = isFirstDay(player);
  const bubble = today ? null : homeBubble(player, started !== null, items.length);
  const goal = goalText(player.goal);
  const onCard = today ? st.onDone : isNew ? st.onQuiet : st.onAccent;

  return (
    <ScrollView contentContainerStyle={st.screen}>
      <View style={st.brandRow}>
        <Pic picture={mascotHead()} width={48} decorative />
        <Text style={st.brand} accessibilityRole="header">Klyftig</Text>
      </View>
      <Text style={st.sub}>{examText(player.goal, localDay(now)) ?? (player.goal === 'fun' ? `${FUN_TITLE} ${homeIntro(player.goal)}` : homeIntro(player.goal))}</Text>

      {player.freezeNotice && player.freezeNotice.length > 0 && (
        <View style={st.notice}>
          <Text style={st.noticeText}>{freezeNoticeText(player.freezeNotice, freezes)}</Text>
          <Pressable onPress={onDismissNotice} accessibilityRole="button" hitSlop={8}><Text style={st.noticeOk}>OK</Text></Pressable>
        </View>
      )}

      {bubble && <View style={{ marginBottom: space(4) }}><Guide mood="pekar" text={bubble} /></View>}

      {isNew && (
        <View style={st.trial}>
          <Pic picture={mascot('glad')} width={112} decorative />
          <View style={{ flex: 1, gap: space(1) }}>
            <Text style={[st.dailyTitle, st.onAccent]}>{TRIAL.cardTitle}</Text>
            <Text style={[st.dailyInfo, st.onAccent]}>{TRIAL.cardText}</Text>
            <Pressable onPress={onTrial} style={({ pressed }) => [st.dailyPlay, pressed && { opacity: 0.9 }]} accessibilityRole="button">
              <Text style={st.dailyPlayText}>{TRIAL.cardButton}</Text>
            </Pressable>
          </View>
        </View>
      )}

      <View style={[st.daily, isNew && st.dailyQuiet, today && st.dailyDone]}>
        <View style={st.dailyHead}>
          <Text style={[st.dailyTitle, onCard]}>Dagens pass #{puzzleNumber(dayKey)}</Text>
          {days > 0 && <Text style={[st.streak, onCard]}>{days} {days === 1 ? 'dag' : 'dagar'} i rad</Text>}
        </View>
        {today ? (
          <>
            <Squares grid={today.grid} />
            <Text style={[st.dailyScore, onCard]}>{today.correct} av {today.total} rätt</Text>
            <ShareButton result={today} color={st.onDone.color} />
            <Text style={[st.dailyInfo, onCard]}>Klart för idag. Nytt pass om {countdownText(nextReleaseAt(now) - now)}.</Text>
            <View style={{ alignItems: 'flex-end' }}><Pic picture={mascot('sover')} width={112} ink={p.onDailyDone} decorative /></View>
          </>
        ) : (
          <>
            {started !== null ? (
              <Text style={[st.dailyInfo, onCard]}>{pausedText(started, items.length)}</Text>
            ) : (
              <>
                <Text style={[st.dailyInfo, onCard]}>{passLengthText(items)}. Samma frågor för alla i dag.</Text>
                {!isNew && <Text style={[st.dailyInfo, st.soft]}>{dailyDifficultyLabel(dayKey)}</Text>}
              </>
            )}
            <Pressable onPress={onDaily} style={({ pressed }) => [st.dailyPlay, isNew && st.dailyPlayQuiet, pressed && { opacity: 0.9 }]} accessibilityRole="button">
              <Text style={st.dailyPlayText}>{started !== null ? 'Fortsätt dagens pass' : 'Starta dagens pass'}</Text>
            </Pressable>
          </>
        )}
      </View>

      <View style={st.orangeCard}>
        <OrangeStatus player={player} width={104} />
        {!isNew && !firstDay && (
          <Pressable onPress={onProgress} style={({ pressed }) => [st.progressOpen, pressed && { opacity: 0.8 }]} accessibilityRole="button">
            <Text style={st.progressOpenText}>{PROGRESS_OPEN}</Text>
          </Pressable>
        )}
        {extras && <Text style={st.statLabel}>{player.xp} XP · fridagar kvar den här månaden: {freezes}</Text>}
      </View>
      {!isNew && !firstDay && (
        <Pressable onPress={() => onTimed(!player.timed)} style={st.clockSwitch} accessibilityRole="switch" accessibilityState={{ checked: player.timed }} accessibilityLabel={CLOCK.title} accessibilityHint={player.timed ? CLOCK.on : CLOCK.off}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={st.clockTitle}>{CLOCK.title}</Text>
            <Text style={st.statLabel}>{player.timed ? CLOCK.on : CLOCK.off}</Text>
          </View>
          <View pointerEvents="none"><Switch value={player.timed} trackColor={{ true: p.accent, false: p.track }} thumbColor={player.timed ? p.onAccent : p.border} /></View>
        </Pressable>
      )}

      {!isNew && !firstDay && (
        <View style={st.goalRow}>
          <Text style={st.statLabel}>{goal.text}</Text>
          <Pressable onPress={() => onGoal(goal.next)} accessibilityRole="button" hitSlop={8}><Text style={st.privacyText}>{goal.button}</Text></Pressable>
        </View>
      )}

      <Text style={st.section}>Träna en del i taget</Text>
      <Text style={st.intro}>{firstDay ? 'Resten väntar tills du vill. ' : ''}{partsIntro(player.goal)}</Text>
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
                  <Text style={st.gameHow}>{info.how}</Text>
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

      {extras && <Strategy player={player} />}
      <Archive player={player} dayKey={dayKey} onArchive={onArchive} />

      <Text style={st.footer}>
        Uppgifterna är skrivna för Klyftig. Appen är inte kopplad till UHR. Gamla prov finns gratis på studera.nu.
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

/** Upplåsta strategikort. Tryck på ett kort för att läsa det. */
function Strategy({ player }: { player: PlayerState }) {
  const st = useStyles(makeStyles);
  const [open, setOpen] = useState<string | null>(null);
  const cards = player.strategy.unlocked.map(cardById).filter((c): c is StrategyCard => !!c);
  if (cards.length === 0) return null;
  return (
    <View>
      <Text style={st.section}>Dina strategikort</Text>
      <Text style={st.intro}>Korta tips som låses upp när du har svarat fel på samma typ av fråga tre gånger.</Text>
      {cards.map((c) => (
        <Pressable
          key={c.id}
          onPress={() => setOpen(open === c.id ? null : c.id)}
          style={st.strategyItem}
          accessibilityRole="button"
          accessibilityState={{ expanded: open === c.id }}
        >
          <Text style={st.archiveDay}>
            <Text style={{ fontWeight: '800' }}>{c.title}</Text>
            <Text style={st.statLabel}> · {DELPROV_INFO[c.delprov].title}</Text>
          </Text>
          {open === c.id && <Text style={[st.howText, { marginTop: space(2) }]}>{c.text}</Text>}
        </Pressable>
      ))}
    </View>
  );
}

/** Tidigare dagars pass. Spelade dagar visar rutorna, ospelade går att spela i efterhand. */
function Archive({ player, dayKey, onArchive }: { player: PlayerState; dayKey: string; onArchive: (d: string) => void }) {
  const st = useStyles(makeStyles);
  const days = archiveDays(dayKey);
  if (days.length === 0) return null;
  return (
    <View>
      <Text style={st.section}>{ARCHIVE_TITLE}</Text>
      <Text style={st.intro}>{ARCHIVE_INTRO}</Text>
      <View style={st.archiveList}>
        {days.map((d, i) => {
          const played = player.daily[d] ?? player.archive[d];
          return (
            <View key={d} style={[st.archiveRow, i > 0 && st.archiveBorder]}>
              <Text style={st.archiveDay}>
                <Text style={{ fontWeight: '800' }}>#{puzzleNumber(d)}</Text> {dayLabel(d)}
                {player.archive[d] && !player.daily[d] ? <Text style={st.statLabel}> · i efterhand</Text> : null}
                {!played && <Text style={st.statLabel}> · {passItems(d).length} frågor</Text>}
              </Text>
              {played ? (
                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                  <Squares grid={played.grid} size={12} />
                  <Text style={st.statLabel}>{played.correct}/{played.total}</Text>
                </View>
              ) : (
                <Pressable onPress={() => onArchive(d)} style={({ pressed }) => [st.archivePlay, pressed && { opacity: 0.8 }]} accessibilityRole="button" accessibilityLabel={`Spela pass ${puzzleNumber(d)}, ${dayLabel(d)}`}>
                  <Text style={st.archivePlayText}>Spela</Text>
                </Pressable>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const makeStyles = (p: Palette) => ({
  screen: { padding: space(5), backgroundColor: p.bg, flexGrow: 1 },
  brandRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(2), marginTop: space(3) },
  brand: { fontSize: 32, fontWeight: '900' as const, color: p.ink },
  trial: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(4), backgroundColor: p.accent, borderRadius: radius.lg, padding: space(5), marginBottom: space(4) },
  dailyQuiet: { backgroundColor: p.surface, borderWidth: 1, borderColor: p.line },
  dailyPlayQuiet: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: p.accentText },
  onQuiet: { color: p.ink },
  orangeCard: { backgroundColor: p.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: p.line, padding: space(4), gap: space(3) },
  clockSwitch: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(3), backgroundColor: p.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: p.line, padding: space(4), marginTop: space(3) },
  goalRow: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, alignItems: 'center' as const, gap: space(3), marginTop: space(3) },
  clockTitle: { fontSize: 16, fontWeight: '700' as const, color: p.ink },
  sub: { fontSize: 15, color: p.muted, marginTop: space(1), marginBottom: space(5) },
  daily: { backgroundColor: p.accent, borderRadius: radius.lg, padding: space(5), marginBottom: space(4), gap: space(1.5) },
  dailyDone: { backgroundColor: p.dailyDone },
  onAccent: { color: p.onAccent },
  onDone: { color: p.onDailyDone },
  soft: { color: p.onAccentMuted },
  dailyHead: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, flexWrap: 'wrap' as const, gap: space(2) },
  dailyTitle: { fontSize: 22, fontWeight: '900' as const },
  streak: { fontSize: 14, fontWeight: '700' as const, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10, overflow: 'hidden' as const },
  dailyInfo: { fontSize: 15, lineHeight: 21 },
  dailyPlay: { marginTop: space(2), backgroundColor: p.surface, borderRadius: radius.md, paddingVertical: space(4), alignItems: 'center' as const, minHeight: 52 },
  dailyPlayText: { color: p.accentText, fontWeight: '800' as const, fontSize: 17 },
  dailyScore: { fontWeight: '700' as const, marginTop: space(1) },
  notice: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space(3), backgroundColor: p.accentSoft, borderRadius: radius.md, padding: space(3), marginBottom: space(3) },
  noticeText: { flex: 1, fontSize: 14, color: p.ink, lineHeight: 20 },
  noticeOk: { color: p.accentText, fontWeight: '700' as const, fontSize: 15, padding: space(1) },
  howText: { fontSize: 15, color: p.ink, lineHeight: 22 },
  progressOpen: { borderWidth: 1.5, borderColor: p.accentText, backgroundColor: p.surface, borderRadius: radius.md, paddingVertical: space(3), alignItems: 'center' as const, justifyContent: 'center' as const, minHeight: 48, marginTop: space(1) },
  progressOpenText: { color: p.accentText, fontWeight: '700' as const, fontSize: 15 },
  statLabel: { fontSize: 13, color: p.muted, marginTop: 2 },
  section: { fontSize: 20, fontWeight: '800' as const, color: p.ink, marginTop: space(5), marginBottom: space(1) },
  intro: { fontSize: 14, color: p.muted, lineHeight: 20, marginBottom: space(2) },
  groupTitle: { fontSize: 14, fontWeight: '800' as const, color: p.muted, marginTop: space(3), marginBottom: space(2) },
  cards: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, justifyContent: 'space-between' as const, rowGap: space(3) },
  game: { width: '48.5%' as const, minHeight: 150, backgroundColor: p.surface, borderRadius: radius.lg, padding: space(3.5), borderWidth: 1, borderColor: p.border, gap: space(1) },
  gameSuggested: { borderColor: p.accent, borderWidth: 2 },
  badge: { alignSelf: 'flex-start' as const, fontSize: 12, fontWeight: '800' as const, color: p.accentText, backgroundColor: p.accentSoft, borderRadius: 999, paddingVertical: 2, paddingHorizontal: 8, overflow: 'hidden' as const },
  gameName: { fontSize: 17, fontWeight: '800' as const, color: p.ink },
  gameHow: { fontSize: 14, color: p.muted, lineHeight: 19 },
  level: { fontSize: 13, fontWeight: '700' as const, color: p.muted, marginTop: space(1) },
  strategyItem: { backgroundColor: p.surface, borderRadius: radius.md, borderWidth: 1, borderColor: p.line, padding: space(3.5), marginTop: space(2), minHeight: 48 },
  archiveList: { backgroundColor: p.surface, borderRadius: radius.md, borderWidth: 1, borderColor: p.line, marginTop: space(2) },
  archiveRow: { flexDirection: 'row' as const, alignItems: 'center' as const, justifyContent: 'space-between' as const, gap: space(2), paddingVertical: space(2.5), paddingHorizontal: space(3.5), minHeight: 52 },
  archiveBorder: { borderTopWidth: 1, borderTopColor: p.line },
  archiveDay: { fontSize: 15, color: p.ink, flexShrink: 1 },
  archivePlay: { borderWidth: 1.5, borderColor: p.accentText, borderRadius: 12, paddingVertical: space(2), paddingHorizontal: space(4), minHeight: 40, justifyContent: 'center' as const },
  archivePlayText: { color: p.accentText, fontWeight: '700' as const, fontSize: 15 },
  footer: { fontSize: 12, color: p.muted, marginTop: space(6), lineHeight: 17 },
  privacy: { alignSelf: 'flex-start' as const, paddingVertical: space(2), minHeight: 44, justifyContent: 'center' as const },
  privacyText: { fontSize: 14, fontWeight: '600' as const, color: p.accentText, textDecorationLine: 'underline' as const },
});
