import * as Haptics from 'expo-haptics';

// Haptisk återkoppling. Fel ignoreras tyst (t.ex. på enheter utan vibration).
export const feedback = {
  correct: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  wrong: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
  tap: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
};
