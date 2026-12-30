// Återanvändbara delar för appen. Rätt och fel visas alltid med ikon, aldrig bara med färg.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { DELPROV, gridFor, type GridCell, type PlayerState } from '../../core';
import { mascot, orange, type Mood, type Picture } from '../../game/art';
import { clockText, orangeText } from '../../game/copy';
import type { Session } from '../../game/useSession';
import { radius, space, usePalette, type Palette } from '../theme';

export function PrimaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: ViewStyle }) {
  const p = usePalette();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ backgroundColor: p.accent, borderRadius: radius.md, paddingVertical: space(4), alignItems: 'center', minHeight: 52, justifyContent: 'center' }, pressed && { opacity: 0.85 }, style]}>
      <Text style={{ color: p.onAccent, fontSize: 17, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const p = usePalette();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ paddingVertical: space(3), alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
      <Text style={{ color: p.accentText, fontSize: 16, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Icon({ name, size = 18, color }: { name: 'check' | 'cross' | 'clock'; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" />}
      {name === 'cross' && <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />}
      {name === 'clock' && (
        <>
          <Circle cx="12" cy="12" r="8.5" strokeWidth={2.5} />
          <Path d="M12 7.5V12l3 2" strokeWidth={2.5} />
        </>
      )}
    </Svg>
  );
}

/** Klyftan och apelsinen (src/game/art.ts). ink = färgen på armar och ben. */
export function Pic({ picture, width, ink, decorative = false }: { picture: Picture; width: number; ink?: string; decorative?: boolean }) {
  const p = usePalette();
  const limb = ink ?? p.ink;
  return (
    <View accessible={!decorative} accessibilityRole={decorative ? undefined : 'image'} accessibilityLabel={decorative ? undefined : picture.label} importantForAccessibility={decorative ? 'no-hide-descendants' : 'auto'} accessibilityElementsHidden={decorative}>
      <Svg width={width} height={(width * picture.height) / picture.width} viewBox={`0 0 ${picture.width} ${picture.height}`}>
        <G transform={picture.transform || undefined}>
          {picture.shapes.map((s, i) => (
            <Path key={i} d={s.d} fill={s.fill === 'empty' ? p.slice : s.fill ?? 'none'} stroke={s.stroke === 'ink' ? limb : s.stroke === 'empty' ? p.slice : s.stroke} strokeWidth={s.width} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </G>
      </Svg>
    </View>
  );
}

/** Klyftan med en pratbubbla. En replik per skärm. Vid frågor syns den bara första gången något är nytt. */
export function Guide({ mood = 'glad', text, width = 104 }: { mood?: Mood; text: string; width?: number }) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space(3) }}>
      <Pic picture={mascot(mood)} width={width} decorative />
      <View style={{ flexShrink: 1, backgroundColor: p.surface, borderWidth: 2, borderColor: p.line, borderRadius: 18, paddingVertical: space(3), paddingHorizontal: space(4) }} accessibilityLiveRegion="polite">
        <Text style={{ fontSize: 16, lineHeight: 22, fontWeight: '700', color: p.ink }}>{text}</Text>
      </View>
    </View>
  );
}

/** Apelsinen med en rad om hur långt spelaren har kommit. */
export function OrangeStatus({ player, width = 112 }: { player: PlayerState; width?: number }) {
  const p = usePalette();
  const { parts, whole } = player.orange;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(4) }}>
      <Pic picture={orange(DELPROV.map((d) => parts.includes(d)))} width={width} />
      <Text style={{ flex: 1, fontSize: 15, lineHeight: 21, fontWeight: '600', color: p.ink }}>{orangeText(parts.length, whole)}</Text>
    </View>
  );
}

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Sant om telefonen är inställd på "minska rörelse". */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

/** Bock som ritas upp vid rätt svar. Visas direkt om rörelse är avstängd. */
export function DrawCheck({ size = 22, color }: { size?: number; color: string }) {
  const reduce = useReduceMotion();
  const offset = useRef(new Animated.Value(24)).current;
  useEffect(() => {
    if (reduce) {
      offset.setValue(0);
      return;
    }
    Animated.timing(offset, { toValue: 0, duration: 350, delay: 50, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, [reduce, offset]);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <AnimatedPath d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray={24} strokeDashoffset={offset} />
    </Svg>
  );
}

/** Klyftan reagerar på svaret: ett skutt vid rätt, en fundersam lutning vid fel. Står still om rörelse är avstängd. */
export function Reaction({ correct, width = 74 }: { correct: boolean; width?: number }) {
  const reduce = useReduceMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduce) return;
    t.setValue(0);
    Animated.timing(t, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start();
  }, [reduce, correct, t]);
  const range = [0, 0.4, 0.75, 1];
  const translateY = t.interpolate({ inputRange: range, outputRange: correct ? [0, -14, 0, 0] : [0, 0, 0, 0] });
  const rotate = t.interpolate({ inputRange: range, outputRange: correct ? ['0deg', '-7deg', '3deg', '0deg'] : ['0deg', '-9deg', '5deg', '0deg'] });
  return (
    <Animated.View style={{ transform: [{ translateY }, { rotate }] }}>
      <Pic picture={mascot(correct ? 'glad' : 'fundersam')} width={width} decorative />
    </Animated.View>
  );
}

const CELL_LABEL: Record<GridCell, string> = { G: 'rätt', Y: 'rätt men långsamt', X: 'fel' };

/** Resultatruta med tre former: fylld med bock, kontur med klocka, kontur med kryss. */
export function Cell({ cell, size = 26 }: { cell: GridCell | 'current' | 'future'; size?: number }) {
  const p = usePalette();
  const base: ViewStyle = { width: size, height: size, borderRadius: size / 4.5, alignItems: 'center', justifyContent: 'center' };
  const style: ViewStyle =
    cell === 'G' ? { backgroundColor: p.goodFill }
    : cell === 'Y' ? { backgroundColor: p.surface, borderWidth: 2.5, borderColor: p.slow }
    : cell === 'X' ? { backgroundColor: p.surface, borderWidth: 2.5, borderColor: p.miss }
    : cell === 'current' ? { backgroundColor: p.accentSoft, borderWidth: 2.5, borderColor: p.accent }
    : { borderWidth: 2, borderColor: p.line };
  const icon = cell === 'G' ? 'check' : cell === 'Y' ? 'clock' : cell === 'X' ? 'cross' : null;
  const color = cell === 'G' ? p.onAccent : cell === 'Y' ? p.slow : p.miss;
  return (
    <View style={[base, style]} accessible={cell in CELL_LABEL} accessibilityLabel={cell in CELL_LABEL ? CELL_LABEL[cell as GridCell] : undefined}>
      {icon && <Icon name={icon} size={Math.round(size * 0.62)} color={color} />}
    </View>
  );
}

export function Squares({ grid, size = 26, center = false }: { grid: string; size?: number; center?: boolean }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={grid.split('').map((c) => CELL_LABEL[c as GridCell]).join(', ')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: size / 4, justifyContent: center ? 'center' : 'flex-start' }}>
      {grid.split('').map((c, i) => <Cell key={i} cell={c as GridCell} size={size} />)}
    </View>
  );
}

/** "Långsamt" nämns bara för den som spelar med klocka. */
export function SquaresLegend({ timed }: { timed: boolean }) {
  const p = usePalette();
  const item = (cell: GridCell, text: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Cell cell={cell} size={16} />
      <Text style={{ fontSize: 12, color: p.muted }}>{text}</Text>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space(2.5) }}>
      {item('G', timed ? 'rätt i provtakt' : 'rätt')}
      {timed && item('Y', 'rätt men långsamt')}
      {item('X', 'fel')}
    </View>
  );
}

export function Meter({ value }: { value: number }) {
  const p = usePalette();
  return (
    <View style={{ height: 6, backgroundColor: p.track, borderRadius: 3, overflow: 'hidden', width: '100%' }}>
      <View style={{ height: 6, width: `${Math.round(value * 100)}%`, backgroundColor: p.goodFill, borderRadius: 3 }} />
    </View>
  );
}

export function Stars({ count, size = 44 }: { count: number; size?: number }) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: 'row', gap: space(1), justifyContent: 'center' }} accessible accessibilityRole="image" accessibilityLabel={`${count} av 3 stjärnor`}>
      {[0, 1, 2].map((i) => (
        <Text key={i} style={{ fontSize: size, color: i < count ? p.star : p.track }}>★</Text>
      ))}
    </View>
  );
}

/** Klocka med sekunder och texten "Provtakt". Visar tiden, inte förloppet. */
export function Clock({ remainingMs, paceMs, stopped }: { remainingMs: number; paceMs: number; stopped: boolean }) {
  const p = usePalette();
  const text = clockText(remainingMs);
  const share = Math.max(0, Math.min(1, remainingMs / paceMs));
  const warn = !stopped && (remainingMs <= 5000 || share < 0.2);
  const r = 9;
  const circ = 2 * Math.PI * r;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 76, justifyContent: 'flex-end' }} accessible accessibilityRole="timer" accessibilityLabel={text.spoken}>
      <Svg width={22} height={22} viewBox="0 0 22 22">
        <Circle cx={11} cy={11} r={r} stroke={p.track} strokeWidth={3} fill="none" />
        <Circle cx={11} cy={11} r={r} stroke={warn ? p.warn : p.accent} strokeWidth={3} fill="none" strokeDasharray={`${circ}`} strokeDashoffset={circ * (1 - share)} rotation={-90} origin="11, 11" />
      </Svg>
      <View>
        <Text style={{ fontSize: 16, fontWeight: '700', color: warn ? p.warn : p.ink, fontVariant: ['tabular-nums'] }}>
          {text.time}
        </Text>
        <Text style={{ fontSize: 12, color: p.muted }}>{text.label}</Text>
      </View>
    </View>
  );
}

/** En punkt per fråga i passet. */
export function ProgressDots({ s }: { s: Session }) {
  const done = gridFor(s.records);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space(2.5), marginBottom: space(1) }}>
      {Array.from({ length: s.total }, (_, i) => (
        <Cell key={i} cell={i < done.length ? done[i] : i === s.index ? 'current' : 'future'} size={18} />
      ))}
    </View>
  );
}

/** Skapar stilar från paletten en gång per palett. */
export function useStyles<T extends StyleSheet.NamedStyles<T>>(make: (p: Palette) => T): T {
  const p = usePalette();
  return useMemo(() => StyleSheet.create(make(p)), [p]);
}
