import type { CurrencyCode } from '@hisabna/money';
import type { EntryShare, PersonId } from '@hisabna/ledger';

export type GroupType = 'home' | 'trip' | 'couple' | 'other';
export type Profile = { id: PersonId; name: string; defaultCurrency: CurrencyCode; timeZone: string };
/** `phone` is E.164 and only present when the member was given a number (e.g. picked from contacts). */
export type Member = {
  id: PersonId;
  name: string;
  isOwner: boolean;
  isPlaceholder: boolean;
  joinedAt: number;
  phone?: string;
};
export type Group = {
  id: string;
  name: string;
  type: GroupType;
  currency: CurrencyCode;
  createdAt: number;
  members: Member[];
};
export type PaymentMethod = 'fawran' | 'bank' | 'cash' | 'other';
export type ChangeField = 'amount' | 'description' | 'paidBy' | 'split';
/** One changed field of an edit; `from`/`to` are the texts the screen shows ("QAR 100.00", "Equally · 3 people"). */
export type Change = { field: ChangeField; from: string; to: string };
export type HistoryEvent = { at: number; kind: 'added' | 'edited' | 'deleted' | 'restored'; changes?: Change[] };
/** `deletedAt` is set while the entry is deleted. `history` is absent on entries saved before it existed. */
type EntryBase = {
  id: string;
  groupId: string;
  total: bigint;
  date: string;
  createdAt: number;
  shares: EntryShare[];
  deletedAt?: number;
  history?: HistoryEvent[];
};
/** `splitWith`: an Equal split's people in member order (share rows drop people whose share is 0). */
export type ExpenseEntry = EntryBase & {
  kind: 'expense';
  description: string;
  splitMethod: 'equal' | 'exact';
  splitWith?: PersonId[];
};
export type PaymentEntry = EntryBase & { kind: 'payment'; from: PersonId; to: PersonId; method: PaymentMethod };
export type Entry = ExpenseEntry | PaymentEntry;
export type AppState = { version: 1; profile: Profile | null; groups: Group[]; entries: Entry[] };
