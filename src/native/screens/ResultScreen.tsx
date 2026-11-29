import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { dailyStreak, formatDuration, masteryProgress, nextReleaseAt, type Delprov } from '../../core';
import { ARCHIVE_NOTE, countdownText, dayLabel, DELPROV_INFO, resultHeadline, weakestDelprov } from '../../game/copy';
import type { StrategyCard } from '../../game/strategy';
import type { SessionResult } from '../../game/useSession';
import { ShareButton, useNow } from '../components/daily';
import { GhostButton, Meter, PrimaryButton, Squares, SquaresLegend, Stars, useStyles } from '../components/ui';
import { radius, space, type Palette } from '../theme';

export function DailyResultScreen({ result, onHome, onPractice }: {
  result: SessionResult;
  onHome: () => void;
  onPractice: (d: Delprov) => void;
}) {
  const st = useStyles(makeStyles);
  const now = useNow(30000);
  const d = result.daily!.result;
  const weakest = weakestDelprov(result.records);
  const days = dailyStreak(Object.keys(result.player.daily), result.daily!.dayKey, result.player.frozenDays);
  return (
    <ScrollView contentContainerStyle={st.screen}>
      <Text style={st.eyebrow}>Dagens pussel #{d.number}</Text>
      <Text style={st.headline}>{d.correct} av {d.total} rätt</Text>
      <Squares grid={d.grid} size={34} center />
      <SquaresLegend />
      <View style={st.grid}>
        <Stat value={formatDuration(d.timeMs)} label="tid" />
        <Stat value={String(days)} label={days === 1 ? 'dag i rad' : 'dagar i rad'} />
      </View>
      <ShareButton result={d} />
      <Text style={st.next}>Nytt pussel om {countdownText(nextReleaseAt(now) - now)} · +{result.summary.xp} XP</Text>
      <NewCards cards={result.newCards} />
      {weakest ? (
        <PrimaryButton label={`Träna ${DELPROV_INFO[weakest].title.toLowerCase()}`} onPress={() => onPractice(weakest)} />
      ) : (
        <PrimaryButton label="Träna en del i taget" onPress={onHome} />
      )}
      <GhostButton label="Klart för idag" onPress={onHome} />
    </ScrollView>
  );
}

/** Resultat för ett gammalt pussel från arkivet. Ingen streak och ingen nedräkning. */
export function ArchiveResultScreen({ result, onHome }: { result: SessionResult; onHome: () => void }) {
  const st = useStyles(makeStyles);
  const a = result.archive!;
  const d = a.result;
  return (
    <ScrollView contentContainerStyle={st.screen}>
      <Text style={st.eyebrow}>Pussel #{d.number} · {dayLabel(a.dayKey)}</Text>
      <Text style={st.headline}>{d.correct} av {d.total} rätt</Text>
      <Squares grid={d.grid} size={34} center />
      <SquaresLegend />
      <Text style={st.next}>{ARCHIVE_NOTE}</Text>
      <ShareButton result={d} />
      <Text style={st.next}>{formatDuration(d.timeMs)} · +{result.summary.xp} XP</Text>
      <NewCards cards={result.newCards} />
      <PrimaryButton label="Till startsidan" onPress={onHome} />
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
  return (
    <ScrollView contentContainerStyle={st.screen}>
      <Text style={st.eyebrow}>{DELPROV_INFO[d].title}</Text>
      <Stars count={s.stars} />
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
          <Text style={st.infoText}>Tips: några rätta svar tog längre tid än provtakten. Snabbhet ger den tredje stjärnan.</Text>
        )}
      </View>
      <Text style={st.next}>+{s.xp} XP</Text>
      <NewCards cards={result.newCards} />
      <PrimaryButton label="Spela ett pass till" onPress={onAgain} />
      <GhostButton label="Klart för nu" onPress={onHome} />
    </ScrollView>
  );
}

/** Strategikort som låstes upp i passet. */
function NewCards({ cards }: { cards: StrategyCard[] }) {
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

function Stat({ value, label }: { value: string; label: string }) {
  const st = useStyles(makeStyles);
  return (
    <View style={st.stat}>
      <Text style={st.statValue}>{value}</Text>
      <Text style={st.statLabel}>{label}</Text>
    </View>
  );
}

const makeStyles = (p: Palette) => ({
  screen: { padding: space(5), paddingTop: space(10), backgroundColor: p.bg, flexGrow: 1, gap: space(3) },
  eyebrow: { textAlign: 'center' as const, fontSize: 14, fontWeight: '800' as const, color: p.muted },
  headline: { textAlign: 'center' as const, fontSize: 28, fontWeight: '900' as const, color: p.ink },
  bigScore: { textAlign: 'center' as const, fontSize: 56, fontWeight: '900' as const, color: p.ink },
  center: { textAlign: 'center' as const, color: p.muted, fontSize: 15, marginTop: -space(3) },
  grid: { flexDirection: 'row' as const, gap: space(3) },
  stat: { flex: 1, backgroundColor: p.surface, borderRadius: radius.md, padding: space(3), borderWidth: 1, borderColor: p.line, alignItems: 'center' as const },
  statValue: { fontSize: 22, fontWeight: '800' as const, color: p.ink },
  statLabel: { fontSize: 13, color: p.muted },
  next: { textAlign: 'center' as const, color: p.muted, fontSize: 14 },
  infobox: { backgroundColor: p.surface, borderRadius: radius.md, padding: space(4), borderWidth: 1, borderColor: p.line, gap: space(2) },
  infoStrong: { fontSize: 16, fontWeight: '800' as const, color: p.ink },
  infoText: { fontSize: 14, color: p.ink, lineHeight: 20 },
  small: { fontSize: 13, color: p.muted },
  card: { backgroundColor: p.accentSoft, borderRadius: radius.md, padding: space(4), gap: space(1.5) },
  cardEyebrow: { fontSize: 13, fontWeight: '800' as const, color: p.accentText },
  cardTitle: { fontSize: 18, fontWeight: '800' as const, color: p.ink },
});
