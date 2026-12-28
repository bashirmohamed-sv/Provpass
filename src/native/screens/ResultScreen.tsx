import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { dailyStreak, DELPROV, masteryProgress, showExtras, suggestDelprov, type Delprov, type Goal, type PlayerState } from '../../core';
import { orange } from '../../game/art';
import { GOAL_OPTIONS } from '../../game/exam';
import { DELPROV_INFO, FREE, freeBubble, freeHeadline, nextPuzzleText, passBubble, resultHeadline, TRIAL, trialHeadline } from '../../game/copy';
import { missedItems } from '../../game/practice';
import type { StrategyCard } from '../../game/strategy';
import type { SessionResult } from '../../game/useSession';
import { ShareButton, useNow } from '../components/daily';
import { FreePractice, type FreeActions } from '../components/FreePractice';
import { Review } from '../components/Review';
import { GhostButton, Guide, Meter, OrangeStatus, Pic, PrimaryButton, Squares, SquaresLegend, Stars, useStyles } from '../components/ui';
import { radius, space, type Palette } from '../theme';

export function DailyResultScreen({ result, onHome, onPractice, ...free }: {
  result: SessionResult;
  onHome: () => void;
  onPractice: (d: Delprov) => void;
} & FreeActions) {
  const st = useStyles(makeStyles);
  const now = useNow(30000);
  const p = result.player;
  const d = result.daily!.result;
  const advice = suggestDelprov(p);
  const days = dailyStreak(Object.keys(p.daily), result.daily!.dayKey, p.frozenDays);
  const extras = showExtras(p);
  const fullOrange = p.orange.parts.length === DELPROV.length;
  return (
    <ScrollView contentContainerStyle={st.screen}>
      <Text style={st.eyebrow}>Dagens pass #{d.number}</Text>
      <Text style={st.headline} accessibilityRole="header">{d.correct} av {d.total} rätt</Text>
      <Squares grid={d.grid} size={34} center />
      <SquaresLegend timed={p.timed} />
      <Guide mood={fullOrange ? 'oj' : d.correct * 2 >= d.total ? 'glad' : 'fundersam'} text={passBubble(d.correct, d.total)} />
      <View style={st.orange}><OrangeStatus player={p} /></View>
      <Text style={st.days}>{days} {days === 1 ? 'dag i rad' : 'dagar i rad'}</Text>
      <ShareButton result={d} />
      {extras && <NewCards cards={result.newCards} />}
      <FreePractice player={p} title={FREE.after} {...free} />
      {advice && <GhostButton label={`Träna ${DELPROV_INFO[advice].title.toLowerCase()}`} onPress={() => onPractice(advice)} />}
      <GhostButton label={FREE.home} onPress={onHome} />
      <Text style={st.next}>{nextPuzzleText(result.daily!.dayKey, now)}{extras ? ` · +${result.summary.xp} XP` : ''}</Text>
      <Review records={result.records} />
    </ScrollView>
  );
}

/** Efter "prova på": första vinsten, sedan en enda fråga om varför man tränar. */
export function TrialResultScreen({ correct, total, player, onGoal, onDaily, onHome }: {
  correct: number;
  total: number;
  player: PlayerState;
  onGoal: (g: Goal) => void;
  onDaily: () => void;
  onHome: () => void;
}) {
  const st = useStyles(makeStyles);
  return (
    <ScrollView contentContainerStyle={st.screen}>
      <Text style={st.headline} accessibilityRole="header">{trialHeadline(correct, total)}</Text>
      <View style={{ alignItems: 'center' }}>
        <Pic picture={orange(DELPROV.map((d) => player.orange.parts.includes(d)))} width={168} />
      </View>
      <Text style={st.days}>Du har provat tre av högskoleprovets åtta delar. Varje del du tränar fyller en klyfta.</Text>
      {player.goal === null ? (
        <>
          <Guide text={TRIAL.why} />
          {GOAL_OPTIONS.map((o) => (
            <Pressable key={o.goal} onPress={() => onGoal(o.goal)} style={({ pressed }) => [st.goal, pressed && { opacity: 0.8 }]} accessibilityRole="button">
              <Text style={st.goalText}>{o.label}</Text>
            </Pressable>
          ))}
        </>
      ) : (
        <>
          <Guide mood="pekar" text={TRIAL.ready} />
          <PrimaryButton label={TRIAL.start} onPress={onDaily} />
          <GhostButton label="Till startsidan" onPress={onHome} />
        </>
      )}
    </ScrollView>
  );
}

/** Efter blandade frågor och "Öva på dina missar". */
export function FreeResultScreen({ result, onAgain, onMisses, onHome }: { result: SessionResult; onAgain: () => void; onMisses: () => void; onHome: () => void }) {
  const st = useStyles(makeStyles);
  const { summary: s, kind, player } = result;
  const left = missedItems(player).length;
  const misses = kind === 'MISSES';
  return (
    <ScrollView contentContainerStyle={st.screen}>
      <Text style={st.eyebrow}>{misses ? FREE.misses.title : FREE.mix.title}</Text>
      <Text style={st.headline} accessibilityRole="header">{freeHeadline(s.correct, s.total)}</Text>
      <Guide mood={s.correct * 2 >= s.total ? 'glad' : 'fundersam'} text={freeBubble(kind, s.correct, s.total, left)} />
      <View style={st.orange}><OrangeStatus player={player} /></View>
      {showExtras(player) && <Text style={st.next}>+{s.xp} XP</Text>}
      {showExtras(player) && <NewCards cards={result.newCards} />}
      <PrimaryButton label={misses && left > 0 ? `Öva på ${left} till` : FREE.more} onPress={misses && left > 0 ? onMisses : onAgain} />
      {!misses && left > 0 && <GhostButton label={`${FREE.misses.title} (${left})`} onPress={onMisses} />}
      <GhostButton label={FREE.home} onPress={onHome} />
      <Review records={result.records} />
    </ScrollView>
  );
}

export function PracticeResultScreen({ result, onAgain, onHome }: { result: SessionResult; onAgain: () => void; onHome: () => void }) {
  const st = useStyles(makeStyles);
  const s = result.summary;
  const d = result.kind as Delprov;
  const before = masteryProgress(result.ratingBefore[d]);
  const after = masteryProgress(result.ratingAfter[d]);
  const levelUp = after.name !== before.name;
  const extras = showExtras(result.player);
  return (
    <ScrollView contentContainerStyle={st.screen}>
      <Text style={st.eyebrow}>{DELPROV_INFO[d].title}</Text>
      {extras && <Stars count={s.stars} />}
      <Text style={st.headline}>{resultHeadline(s)}</Text>
      <Text style={st.bigScore}>{s.correct}/{s.total}</Text>
      <Text style={st.center}>rätt</Text>
      <View style={st.infobox}>
        <Text style={st.infoStrong}>{levelUp ? `Ny nivå: ${after.name}!` : `Nivå: ${after.name}`}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(2) }}>
          <View style={{ flex: 1 }}><Meter value={after.progress} /></View>
          {after.nextName && <Text style={st.small}>{after.nextName}</Text>}
        </View>
        {!s.allWithinPace && s.correct > 0 && (
          <Text style={st.infoText}>Tips: några rätta svar tog längre tid än provtakten.{extras && s.stars === 2 ? ' Snabbhet ger den tredje stjärnan.' : ''}</Text>
        )}
      </View>
      <View style={st.orange}><OrangeStatus player={result.player} /></View>
      {extras && <Text style={st.next}>+{s.xp} XP</Text>}
      {extras && <NewCards cards={result.newCards} />}
      <PrimaryButton label={FREE.more} onPress={onAgain} />
      <GhostButton label={FREE.home} onPress={onHome} />
      <Review records={result.records} />
    </ScrollView>
  );
}

/** Strategikort som låstes upp i passet. */
export function NewCards({ cards }: { cards: StrategyCard[] }) {
  const st = useStyles(makeStyles);
  return (
    <>
      {cards.map((c) => (
        <View key={c.id} style={st.card} accessibilityLabel={`Nytt strategikort: ${c.title}. ${c.text}`}>
          <Text style={st.cardEyebrow}>Nytt strategikort · {DELPROV_INFO[c.delprov].title}</Text>
          <Text style={st.cardTitle}>{c.title}</Text>
          <Text style={st.infoText}>{c.text}</Text>
          <Text style={st.small}>Det låstes upp eftersom du har svarat fel på liknande frågor några gånger. Du hittar det på startsidan.</Text>
        </View>
      ))}
    </>
  );
}

const makeStyles = (p: Palette) => ({
  screen: { padding: space(5), paddingTop: space(10), backgroundColor: p.bg, flexGrow: 1, gap: space(3) },
  orange: { backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, borderRadius: radius.lg, padding: space(4) },
  days: { textAlign: 'center' as const, fontSize: 16, lineHeight: 23, fontWeight: '700' as const, color: p.ink },
  goal: { backgroundColor: p.surface, borderWidth: 1.5, borderColor: p.border, borderRadius: radius.md, paddingVertical: space(4), paddingHorizontal: space(4), minHeight: 52, justifyContent: 'center' as const },
  goalText: { fontSize: 16, fontWeight: '600' as const, color: p.ink },
  eyebrow: { textAlign: 'center' as const, fontSize: 14, fontWeight: '800' as const, color: p.muted },
  headline: { textAlign: 'center' as const, fontSize: 28, fontWeight: '900' as const, color: p.ink },
  bigScore: { textAlign: 'center' as const, fontSize: 56, fontWeight: '900' as const, color: p.ink },
  center: { textAlign: 'center' as const, color: p.muted, fontSize: 15, marginTop: -space(3) },
  next: { textAlign: 'center' as const, color: p.muted, fontSize: 14 },
  infobox: { backgroundColor: p.surface, borderRadius: radius.md, padding: space(4), borderWidth: 1, borderColor: p.line, gap: space(2) },
  infoStrong: { fontSize: 16, fontWeight: '800' as const, color: p.ink },
  infoText: { fontSize: 14, color: p.ink, lineHeight: 20 },
  small: { fontSize: 13, color: p.muted },
  card: { backgroundColor: p.accentSoft, borderRadius: radius.md, padding: space(4), gap: space(1.5) },
  cardEyebrow: { fontSize: 13, fontWeight: '800' as const, color: p.accentText },
  cardTitle: { fontSize: 18, fontWeight: '800' as const, color: p.ink },
});
