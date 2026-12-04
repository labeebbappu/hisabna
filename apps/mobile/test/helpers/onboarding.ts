import {
  addExpense,
  addMember,
  type AppState,
  createGroup,
  deserialize,
  emptyState,
  getGroup,
  newDraft,
  recordPayment,
  serialize,
  setProfile,
} from '@hisabna/app-core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STATE_KEY } from '../../src/store';

export const ME = 'me';
export const SARA = 'sara';
export const OMAR = 'omar';
export const VILLA = 'villa14';

/** Khalid, with a profile and no groups. */
export function withProfile(): AppState {
  return setProfile(emptyState(), { id: ME, name: 'Khalid', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' });
}

/** Villa 14 flatmates: You, Sara, Omar; no entries yet. */
export function villaGroupOnly(): AppState {
  let s = createGroup(withProfile(), { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1000);
  s = addMember(s, VILLA, 'Sara', SARA, 1001);
  s = addMember(s, VILLA, 'Omar', OMAR, 1002);
  return s;
}

function equalExpense(
  s: AppState,
  groupId: string,
  id: string,
  description: string,
  amountText: string,
  payer: string,
  at: number,
): AppState {
  const draft = { ...newDraft(getGroup(s, groupId), ME, '2026-12-01'), amountText, description };
  return addExpense(s, groupId, { ...draft, paidBy: { mode: 'one', personId: payer } }, id, at);
}

/** Villa 14 with three Equal expenses (Karahi 100.00 by you, Kahramaa 240.00 by Sara, Groceries 90.00 by Omar): you owe Sara 43.34. */
export function villa(): AppState {
  let s = villaGroupOnly();
  s = equalExpense(s, VILLA, 'e-karahi', 'Karahi dinner', '100', ME, 2000);
  s = equalExpense(s, VILLA, 'e-kahramaa', 'Kahramaa bill', '240', SARA, 3000);
  s = equalExpense(s, VILLA, 'e-groceries', 'Groceries', '90', OMAR, 4000);
  return s;
}

export const CORNICHE = 'corniche';

/** Villa 14 plus Corniche picnic (Couple, with Sara): you paid 100.00, Sara recorded 50.00 back, so it is settled. */
export function villaAndSettled(): AppState {
  let s = villa();
  s = createGroup(s, { name: 'Corniche picnic', type: 'couple', currency: 'QAR' }, CORNICHE, 1500);
  s = addMember(s, CORNICHE, 'Sara', 'sara-c', 1501);
  s = equalExpense(s, CORNICHE, 'e-picnic', 'Picnic', '100', ME, 5000);
  const payment = { groupId: CORNICHE, from: 'sara-c', to: ME, amountText: '50', method: 'cash' as const };
  return recordPayment(s, payment, 'p-picnic', 6000, '2026-12-02');
}

export async function seed(state: AppState): Promise<void> {
  await AsyncStorage.setItem(STATE_KEY, serialize(state));
}

/**
 * The state as saved on the phone (null when nothing has been saved).
 * Read it directly after an action: the store's save has settled by then. Don't poll it with
 * `waitFor(async …)`: renderRouter installs fake timers and that combination leaves Jest spinning.
 */
export async function saved(): Promise<AppState | null> {
  const text = await AsyncStorage.getItem(STATE_KEY);
  return text === null ? null : deserialize(text);
}
