import { buildEntryShares, splitEqual } from '@hisabna/ledger';
import type { PersonId } from '@hisabna/ledger';
import { addMember, createGroup, emptyState, setProfile } from '../src/index.js';
import type { AppState, ExpenseEntry, Profile } from '../src/index.js';

export const ME = 'me';
export const SARA = 'sara';
export const OMAR = 'omar';
export const NOOR = 'noor';
export const VILLA = 'villa14';
export const KATARA = 'katara';

export const profile: Profile = { id: ME, name: 'Khalid', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' };

/** An Equal-split expense with one payer, built the way addExpense will build it. */
export function equalExpense(
  id: string,
  groupId: string,
  description: string,
  total: bigint,
  payer: PersonId,
  members: PersonId[],
  createdAt: number,
): ExpenseEntry {
  const payments = [{ personId: payer, paid: total }];
  const shares = buildEntryShares(splitEqual(total, members, payments), payments);
  return {
    id,
    groupId,
    kind: 'expense',
    description,
    splitMethod: 'equal',
    total,
    date: '2026-12-01',
    createdAt,
    shares,
  };
}

/** Villa 14 flatmates (docs/screens/05-Group.md): You, Sara, Omar; no entries yet. */
export function villaGroupOnly(): AppState {
  let s = setProfile(emptyState(), profile);
  s = createGroup(s, { name: 'Villa 14 flatmates', type: 'home', currency: 'QAR' }, VILLA, 1000);
  s = addMember(s, VILLA, 'Sara', SARA, 1001);
  s = addMember(s, VILLA, 'Omar', OMAR, 1002);
  return s;
}

/** Villa 14 with its three Equal expenses: Karahi 100.00 (You), Kahramaa 240.00 (Sara), Groceries 90.00 (Omar). */
export function villa(): AppState {
  const s = villaGroupOnly();
  const all = [ME, SARA, OMAR];
  return {
    ...s,
    entries: [
      equalExpense('e-karahi', VILLA, 'Karahi dinner', 10000n, ME, all, 2000),
      equalExpense('e-kahramaa', VILLA, 'Kahramaa bill', 24000n, SARA, all, 3000),
      equalExpense('e-groceries', VILLA, 'Groceries', 9000n, OMAR, all, 4000),
    ],
  };
}

/** Villa 14 plus Katara weekend, where you paid 250.00 split with Noor, so you are owed 125.00. */
export function villaAndKatara(): AppState {
  let s = villa();
  s = createGroup(s, { name: 'Katara weekend', type: 'trip', currency: 'QAR' }, KATARA, 1500);
  s = addMember(s, KATARA, 'Noor', NOOR, 1501);
  return {
    ...s,
    entries: [...s.entries, equalExpense('e-katara', KATARA, 'Hotel', 25000n, ME, [ME, NOOR], 5000)],
  };
}
