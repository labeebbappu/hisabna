import { addMember, type AppState, createGroup, emptyState, serialize, setProfile } from '@hisabna/app-core';
import type { CurrencyCode } from '@hisabna/money';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from 'expo-router/testing-library';
import { STATE_KEY } from '../../src/store';

export const GROUP_ID = 'g1';
export const ME = 'me';

/** A profile and one group: You, then Sara, then Omar (join order). */
export function groupState(currency: CurrencyCode = 'QAR'): AppState {
  let s = setProfile(emptyState(), { id: ME, name: 'Labeeb', defaultCurrency: currency, timeZone: 'Asia/Qatar' });
  s = createGroup(s, { name: 'Villa 14 flatmates', type: 'home', currency }, GROUP_ID, 1000);
  s = addMember(s, GROUP_ID, 'Sara', 'sara', 2000);
  s = addMember(s, GROUP_ID, 'Omar', 'omar', 3000);
  return s;
}

export async function saveState(s: AppState): Promise<void> {
  await AsyncStorage.setItem(STATE_KEY, serialize(s));
}

/** Press number pad keys by their accessibility labels. */
export async function pressKeys(keys: string[]): Promise<void> {
  for (const key of keys) {
    await fireEvent.press(screen.getByLabelText(key === '.' ? 'Decimal point' : key));
  }
}
