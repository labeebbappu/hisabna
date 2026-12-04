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
type EntryBase = { id: string; groupId: string; total: bigint; date: string; createdAt: number; shares: EntryShare[] };
export type ExpenseEntry = EntryBase & { kind: 'expense'; description: string; splitMethod: 'equal' | 'exact' };
export type PaymentEntry = EntryBase & { kind: 'payment'; from: PersonId; to: PersonId; method: PaymentMethod };
export type Entry = ExpenseEntry | PaymentEntry;
export type AppState = { version: 1; profile: Profile | null; groups: Group[]; entries: Entry[] };
