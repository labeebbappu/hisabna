import { formatMinor } from '@hisabna/money';
import type { EntryShare, PersonId } from '@hisabna/ledger';
import { formatMoney, personName } from './copy.js';
import { shareSentence } from './detail.js';
import { type ExpenseDraft, type ExpenseParts, expenseParts, membersInOrder } from './draft.js';
import { AppError } from './errors.js';
import { getEntry, historyOf, replaceEntry } from './lifecycle.js';
import { getGroup } from './state.js';
import type { AppState, Change, ExpenseEntry, Group } from './types.js';

function me(s: AppState): PersonId {
  if (!s.profile) throw new AppError('NO_PROFILE', 'Set up your profile first.');
  return s.profile.id;
}

/** The expense to edit: not a payment, not deleted. */
function editable(s: AppState, entryId: string): ExpenseEntry {
  const entry = getEntry(s, entryId);
  if (entry.kind !== 'expense' || entry.deletedAt !== undefined) {
    throw new AppError('CANT_EDIT', 'Only expenses that are not deleted can be edited.');
  }
  return entry;
}

/** The shares' people in member order (anyone no longer a member last). */
function inMemberOrder(group: Group, shares: EntryShare[]): EntryShare[] {
  const order = membersInOrder(group).map((m) => m.id);
  const rank = (id: PersonId) => {
    const i = order.indexOf(id);
    return i === -1 ? order.length : i;
  };
  return [...shares].sort((a, b) => rank(a.personId) - rank(b.personId));
}

/** The Equal split's people: stored, or (saves before `splitWith`) everyone who owes something. */
function splitPeople(group: Group, e: Pick<ExpenseEntry, 'shares' | 'splitWith'>): PersonId[] {
  return e.splitWith ?? inMemberOrder(group, e.shares).filter((x) => x.owed > 0n).map((x) => x.personId);
}

/** Rebuild the Add expense draft from a saved expense, so saving it unchanged is a no-op. */
export function entryDraft(s: AppState, entryId: string): ExpenseDraft {
  const e = editable(s, entryId);
  const group = getGroup(s, e.groupId);
  const code = group.currency;
  const shares = inMemberOrder(group, e.shares);
  const payers = shares.filter((x) => x.paid > 0n);
  const [only] = payers;
  return {
    amountText: formatMinor(e.total, code),
    description: e.description,
    paidBy:
      payers.length === 1 && only
        ? { mode: 'one', personId: only.personId }
        : { mode: 'multiple', amounts: Object.fromEntries(payers.map((x) => [x.personId, formatMinor(x.paid, code)])) },
    split:
      e.splitMethod === 'equal'
        ? { method: 'equal', included: splitPeople(group, e) }
        : {
            method: 'exact',
            amounts: Object.fromEntries(shares.filter((x) => x.owed > 0n).map((x) => [x.personId, formatMinor(x.owed, code)])),
          },
    date: e.date,
  };
}

/** "You" for one payer; "You 40.00, Sara 60.00" for several, in member order. */
export function paidByText(group: Group, myId: PersonId, shares: EntryShare[]): string {
  const payers = inMemberOrder(group, shares).filter((x) => x.paid > 0n);
  const [only] = payers;
  if (payers.length === 1 && only) return personName(group, only.personId, myId);
  return payers.map((x) => `${personName(group, x.personId, myId)} ${formatMinor(x.paid, group.currency)}`).join(', ');
}

/** "Equally · 3 people" or "Exact amounts: You 60.00, Sara 40.00". */
export function splitText(group: Group, myId: PersonId, e: Pick<ExpenseEntry, 'shares' | 'splitWith' | 'splitMethod'>): string {
  if (e.splitMethod === 'equal') {
    const n = splitPeople(group, e).length;
    return `Equally · ${n} ${n === 1 ? 'person' : 'people'}`;
  }
  const owing = inMemberOrder(group, e.shares).filter((x) => x.owed > 0n);
  return `Exact amounts: ${owing.map((x) => `${personName(group, x.personId, myId)} ${formatMinor(x.owed, group.currency)}`).join(', ')}`;
}

function textsOf(group: Group, myId: PersonId, e: ExpenseParts): Record<Change['field'], string> {
  return {
    amount: formatMoney(e.total, group.currency),
    description: e.description,
    paidBy: paidByText(group, myId, e.shares),
    split: splitText(group, myId, e),
  };
}

const FIELDS: Change['field'][] = ['amount', 'description', 'paidBy', 'split'];

/** The parts the draft would save, or null when it can't be saved. */
function partsOrNull(s: AppState, group: Group, draft: ExpenseDraft): ExpenseParts | null {
  try {
    return expenseParts(s, group, draft);
  } catch (err) {
    if (err instanceof AppError && err.code === 'INVALID_DRAFT') return null;
    throw err;
  }
}

/** "Equally: You, Sara": the Equal split's people by name, for when the headcount alone hides a change. */
function splitPeopleText(group: Group, myId: PersonId, e: ExpenseParts): string {
  return `Equally: ${splitPeople(group, e).map((id) => personName(group, id, myId)).join(', ')}`;
}

function samePeople(group: Group, a: ExpenseParts, b: ExpenseParts): boolean {
  if (a.splitMethod !== 'equal' || b.splitMethod !== 'equal') return true;
  return splitPeople(group, a).join('\n') === splitPeople(group, b).join('\n');
}

function changesBetween(group: Group, myId: PersonId, before: ExpenseParts, after: ExpenseParts): Change[] {
  const from = textsOf(group, myId, before);
  const to = textsOf(group, myId, after);
  // "Equally · 2 people" can stay the same while the people change: then name them.
  if (from.split === to.split && !samePeople(group, before, after)) {
    from.split = splitPeopleText(group, myId, before);
    to.split = splitPeopleText(group, myId, after);
  }
  // With the people named, equal texts mean equal shares: Equal money follows from total, payers and people;
  // Exact and several-payer texts carry the amounts.
  return FIELDS.filter((f) => from[f] !== to[f]).map((field) => ({ field, from: from[field], to: to[field] }));
}

/** What saving the draft would change, one item per field, in display text. Empty when nothing or the draft is invalid. */
export function editChanges(s: AppState, entryId: string, draft: ExpenseDraft): Change[] {
  const e = editable(s, entryId);
  const group = getGroup(s, e.groupId);
  const after = partsOrNull(s, group, draft);
  return after === null ? [] : changesBetween(group, me(s), e, after);
}

/** Per person whose paid or owed changes, the detail sentence before and after. Empty when the draft is invalid. */
export function editPreview(
  s: AppState,
  entryId: string,
  draft: ExpenseDraft,
): { personId: PersonId; from: string; to: string }[] {
  const e = editable(s, entryId);
  const group = getGroup(s, e.groupId);
  const after = partsOrNull(s, group, draft);
  if (after === null) return [];
  const myId = me(s);
  const people = inMemberOrder(group, [...e.shares, ...after.shares.filter((x) => !e.shares.some((y) => y.personId === x.personId))]);
  return people.flatMap(({ personId }) => {
    const old = e.shares.find((x) => x.personId === personId);
    const next = after.shares.find((x) => x.personId === personId);
    if (old?.paid === next?.paid && old?.owed === next?.owed) return [];
    return [{ personId, from: shareSentence(group, myId, personId, old), to: shareSentence(group, myId, personId, next) }];
  });
}

/** Save an edit of an expense. Same rules as adding; no change is a no-op. Appends an `edited` history line. */
export function editExpense(s: AppState, entryId: string, draft: ExpenseDraft, now: number): AppState {
  const e = editable(s, entryId);
  const group = getGroup(s, e.groupId);
  const after = expenseParts(s, group, draft);
  const changes = changesBetween(group, me(s), e, after);
  if (changes.length === 0) return s;
  const next: ExpenseEntry = { ...e, ...after, history: [...historyOf(e), { at: now, kind: 'edited', changes }] };
  if (after.splitWith === undefined) delete next.splitWith;
  return replaceEntry(s, next);
}
