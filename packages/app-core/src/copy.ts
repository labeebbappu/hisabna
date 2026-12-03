import { type CurrencyCode, formatMinor } from '@hisabna/money';
import type { PersonId } from '@hisabna/ledger';
import type { Group } from './types.js';

/** "QAR 43.34". The sign is dropped: screens say who owes whom in words. */
export function formatMoney(minor: bigint, code: CurrencyCode): string {
  return `${code} ${formatMinor(minor < 0n ? -minor : minor, code)}`;
}

/** "You" for me, otherwise the member's name in this group. */
export function personName(group: Group, id: PersonId, me: PersonId): string {
  if (id === me) return 'You';
  return group.members.find((m) => m.id === id)?.name ?? 'Unknown';
}
