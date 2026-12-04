import type { EntryShare, PersonId } from '@hisabna/ledger';
import { formatMoney, personName } from './copy.js';
import type { Group } from './types.js';

/**
 * One person's part in an expense: "You paid QAR 100.00 and owe QAR 33.34", "Sara paid QAR 240.00",
 * "Sara owes QAR 33.33", or "Omar is not in this expense" when they have no share.
 */
export function shareSentence(group: Group, me: PersonId, personId: PersonId, share: EntryShare | undefined): string {
  const name = personName(group, personId, me);
  const isMe = personId === me;
  const paid = share?.paid ?? 0n;
  const owed = share?.owed ?? 0n;
  const money = (m: bigint) => formatMoney(m, group.currency);
  const owes = isMe ? 'owe' : 'owes';
  if (paid > 0n && owed > 0n) return `${name} paid ${money(paid)} and ${owes} ${money(owed)}`;
  if (paid > 0n) return `${name} paid ${money(paid)}`;
  if (owed > 0n) return `${name} ${owes} ${money(owed)}`;
  return `${name} ${isMe ? 'are' : 'is'} not in this expense`;
}
