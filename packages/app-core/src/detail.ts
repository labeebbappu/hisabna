import type { EntryShare, PersonId } from '@hisabna/ledger';
import { entryLine, memberOrder, METHOD_LABEL } from './balances.js';
import { formatMoney, personName } from './copy.js';
import { AppError } from './errors.js';
import { getEntry, historyOf } from './lifecycle.js';
import { getGroup } from './state.js';
import type { AppState, Change, Group, HistoryEvent } from './types.js';

/** Everything the Expense detail screen says about one entry. */
export type EntryDetail = {
  kind: 'expense' | 'payment';
  /** The description, or "Sara paid you QAR 33.33" for a payment. */
  title: string;
  total: bigint;
  /** YYYY-MM-DD. */
  date: string;
  deleted: boolean;
  /** "Split equally" or "Exact amounts"; null for a payment. */
  splitLabel: string | null;
  /** Expense: one share sentence per person, member order. Payment: "Recorded · Fawran". */
  lines: string[];
  /** Newest first; an edit gives one line per changed field. */
  history: { at: number; text: string }[];
  canEdit: boolean;
};

const CHANGE_WORDS: Record<Change['field'], string> = {
  amount: 'the amount',
  description: 'the description',
  paidBy: 'who paid',
  split: 'the split',
};

function historyTexts(e: HistoryEvent, noun: string): string[] {
  if (e.kind === 'added') return [noun === 'payment' ? 'You recorded this payment' : 'You added this expense'];
  if (e.kind === 'deleted') return [`You deleted this ${noun}`];
  if (e.kind === 'restored') return [`You restored this ${noun}`];
  return (e.changes ?? []).map((c) => `You changed ${CHANGE_WORDS[c.field]} ${c.from} → ${c.to}`);
}

export function entryDetail(s: AppState, entryId: string): EntryDetail {
  if (!s.profile) throw new AppError('NO_PROFILE', 'Set up your profile first.');
  const me = s.profile.id;
  const e = getEntry(s, entryId);
  const group = getGroup(s, e.groupId);
  const history = [...historyOf(e)]
    .reverse()
    .flatMap((h) => historyTexts(h, e.kind).map((text) => ({ at: h.at, text })));
  const deleted = e.deletedAt !== undefined;
  const common = { total: e.total, date: e.date, deleted, history };
  if (e.kind === 'payment') {
    return {
      ...common,
      kind: 'payment',
      title: entryLine(e, group, me).title,
      splitLabel: null,
      lines: [`Recorded · ${METHOD_LABEL[e.method]}`],
      canEdit: false,
    };
  }
  const order = memberOrder(group);
  const rank = (id: PersonId) => (order.indexOf(id) === -1 ? order.length : order.indexOf(id));
  const shares = [...e.shares].sort((a, b) => rank(a.personId) - rank(b.personId));
  return {
    ...common,
    kind: 'expense',
    title: e.description,
    splitLabel: e.splitMethod === 'equal' ? 'Split equally' : 'Exact amounts',
    lines: shares.map((sh) => shareSentence(group, me, sh.personId, sh)),
    canEdit: !deleted,
  };
}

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
