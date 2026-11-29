import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseState, type PlayerState } from '../core';

const KEY = 'provpass.player.v1';

export async function loadPlayer(): Promise<PlayerState> {
  try {
    return parseState(await AsyncStorage.getItem(KEY));
  } catch {
    return parseState(null);
  }
}

export async function savePlayer(state: PlayerState): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Att spara misslyckades: spelet fortsätter, framstegen sparas nästa gång.
  }
}
