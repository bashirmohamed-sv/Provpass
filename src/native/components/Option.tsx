// Svarsalternativ i appen. Efter svaret visas ✓/✗ och "Ditt svar"/"Rätt svar", inte bara färg.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { ANSWER_LABELS } from '../../game/copy';
import { feedback } from '../feedback';
import { radius, space, usePalette } from '../theme';
import { Icon } from './ui';

export type OptionState = 'idle' | 'right' | 'yours-right' | 'yours-wrong' | 'other';

export function optionState(i: number, correct: number | string, chosen: number | string | null, answered: boolean, value: number | string = i): OptionState {
  if (!answered) return 'idle';
  if (value === correct && value === chosen) return 'yours-right';
  if (value === correct) return 'right';
  if (value === chosen) return 'yours-wrong';
  return 'other';
}

export function markLabel(state: OptionState): string | null {
  if (state === 'right') return ANSWER_LABELS.correct;
  if (state === 'yours-right' || state === 'yours-wrong') return ANSWER_LABELS.yours;
  return null;
}

export const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function Option({ letter, text, state, onPress, big = false, lang }: { letter: string; text: string; state: OptionState; onPress: () => void; big?: boolean; /** Språk för texten (skärmläsarens uttal), t.ex. 'en'. */ lang?: string }) {
  const p = usePalette();
  const good = state === 'right' || state === 'yours-right';
  const bad = state === 'yours-wrong';
  const bg = good ? p.goodSoft : bad ? p.badSoft : p.surface;
  const border = good ? p.goodText : bad ? p.bad : p.border;
  const markColor = good ? p.goodText : p.bad;
  const label = markLabel(state);
  return (
    <Pressable
      disabled={state !== 'idle'}
      onPress={() => { feedback.tap(); onPress(); }}
      style={({ pressed }) => [
        { flexDirection: 'row', alignItems: 'center', gap: space(2), borderWidth: good || bad ? 2 : 1.5, borderRadius: radius.md, paddingVertical: space(3.5), paddingHorizontal: space(4), minHeight: 52, backgroundColor: bg, borderColor: border },
        state === 'other' && { opacity: 0.6 },
        pressed && { opacity: 0.8 },
      ]}
      accessibilityRole="button"
      accessibilityLanguage={lang}
      accessibilityLabel={`${letter}: ${text}${label ? `. ${label}` : ''}`}
    >
      <Text style={{ width: 22, fontWeight: '700', color: p.muted }}>{letter}</Text>
      <Text style={{ fontSize: big ? 17 : 16, color: p.ink, flexShrink: 1, flexGrow: 1 }}>{text}</Text>
      {label && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
          <Icon name={bad ? 'cross' : 'check'} size={15} color={markColor} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: markColor }}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}
