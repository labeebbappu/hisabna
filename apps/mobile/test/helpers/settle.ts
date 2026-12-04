import { addExpense, addMember, type AppState, createGroup, emptyState, getGroup, newDraft, serialize, setProfile } from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { today } from '../../src/env';
import { STATE_KEY } from '../../src/store';

export const GROUP_ID = 'villa14';
export const ME = 'me';
export const SARA = 'sara';
export const OMAR = 'omar';

/** The day before `date` (YYYY-MM-DD). */
export function dayBefore(date: string): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const prev = new Date(y, m - 1, d - 1);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${prev.getFullYear()}-${pad(prev.getMonth() + 1)}-${pad(prev.getDate())}`;
}

function expense(s: AppState, id: string, description: string, amountText: string, payer: string, date: string, at: number) {
  const group = getGroup(s, GROUP_ID);
  const draft = { ...newDraft(group, ME, date), description, amountText, paidBy: { mode: 'one' as const, personId: payer } };
  return addExpense(s, GROUP_ID, draft, id, at);
}

/** Villa 14 with only you in it. */
export function onlyMe(): AppState {
  let s = setProfile(emptyState(), { id: ME, name: 'Labeeb', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' });
  s = createGroup(s, { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, GROUP_ID, 1);
  return s;
}

/** Villa 14 with Sara and Omar and no expenses. */
export function noEntries(): AppState {
  let s = onlyMe();
  s = addMember(s, GROUP_ID, 'Sara', SARA, 2);
  s = addMember(s, GROUP_ID, 'Omar', OMAR, 3);
  return s;
}

/** docs/screens/05-Group.md: You owe Sara QAR 43.34, Omar owes Sara QAR 53.33. */
export function villa14(): AppState {
  const t = today();
  const y = dayBefore(t);
  let s = noEntries();
  s = expense(s, 'karahi', 'Karahi dinner', '100.00', ME, y, 10);
  s = expense(s, 'kahramaa', 'Kahramaa bill', '240.00', SARA, y, 11);
  s = expense(s, 'groceries', 'Groceries', '90.00', OMAR, t, 12);
  return s;
}

export async function save(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STATE_KEY, serialize(state));
}
