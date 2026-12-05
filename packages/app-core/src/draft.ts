import { type CurrencyCode, formatMinor } from '@hisabna/money';
import {
  type Allocation,
  type EntryShare,
  LedgerError,
  type Payment,
  type PersonId,
  buildEntryShares,
  largestPayerIn,
  splitEqual,
  splitExact,
  validateEntry,
} from '@hisabna/ledger';
import { parseAmountField } from './amount.js';
import { formatMoney, personName } from './copy.js';
import { AppError } from './errors.js';
import { getGroup } from './state.js';
import type { AppState, ExpenseEntry, Group, Member } from './types.js';

const DESCRIPTION_MAX = 80;
const CHECK_AMOUNTS = 'Check the amounts.';

export type PaidBy = { mode: 'one'; personId: PersonId } | { mode: 'multiple'; amounts: Record<PersonId, string> };
export type SplitInput = { method: 'equal'; included: PersonId[] } | { method: 'exact'; amounts: Record<PersonId, string> };
export type ExpenseDraft = { amountText: string; description: string; paidBy: PaidBy; split: SplitInput; date: string };

export type DraftCheck = {
  total: bigint | null;
  amountError: string | null;
  descriptionError: string | null;
  payers: { error: string | null; footer: string | null };
  split: {
    error: string | null;
    footer: string | null;
    preview: Allocation[] | null;
    label: string;
    /** Equal only: who gets the leftover units when the total doesn't divide evenly. Null otherwise. */
    roundingNote: string | null;
  };
  involvementError: string | null;
  /** Set only when `canSave`. */
  shares: EntryShare[] | null;
  canSave: boolean;
};

/** Members in join order: the order splits and leftover units follow. */
export function membersInOrder(group: Group): Member[] {
  return [...group.members].sort((a, b) => a.joinedAt - b.joinedAt);
}

/** "QAR 70.00 of QAR 100.00 — QAR 30.00 left" (or "… over"). */
function footerOf(sum: bigint, total: bigint, currency: CurrencyCode): string {
  const diff = total - sum;
  const tail = diff < 0n ? 'over' : 'left';
  return `${formatMoney(sum, currency)} of ${formatMoney(total, currency)} — ${formatMoney(diff, currency)} ${tail}`;
}

/** Parse one amount per listed member, in member order. Null when any field is unreadable. */
function parseAmounts(
  members: Member[],
  amounts: Record<PersonId, string>,
  currency: CurrencyCode,
): { personId: PersonId; minor: bigint }[] | null {
  const out: { personId: PersonId; minor: bigint }[] = [];
  for (const m of members) {
    if (!Object.hasOwn(amounts, m.id)) continue;
    const p = parseAmountField(amounts[m.id] ?? '', currency);
    if (!p.ok) return null;
    out.push({ personId: m.id, minor: p.minor });
  }
  return out;
}

function sumOf(xs: { minor: bigint }[]): bigint {
  let sum = 0n;
  for (const x of xs) sum += x.minor;
  return sum;
}

function checkPayers(
  paidBy: PaidBy,
  members: Member[],
  total: bigint | null,
  currency: CurrencyCode,
): { payments: Payment[]; error: string | null; footer: string | null } {
  if (paidBy.mode === 'one') {
    return { payments: total === null ? [] : [{ personId: paidBy.personId, paid: total }], error: null, footer: null };
  }
  const parsed = parseAmounts(members, paidBy.amounts, currency);
  if (parsed === null) return { payments: [], error: CHECK_AMOUNTS, footer: null };
  const payments = parsed.filter((x) => x.minor > 0n).map((x) => ({ personId: x.personId, paid: x.minor }));
  if (total === null) return { payments, error: null, footer: null };
  const sum = sumOf(parsed);
  let error: string | null = null;
  if (sum < total) error = `You are ${formatMoney(total - sum, currency)} short.`;
  else if (sum > total) error = `You are ${formatMoney(sum - total, currency)} over.`;
  return { payments, error, footer: footerOf(sum, total, currency) };
}

/** Equal split: say where the leftover goes, by the same rule as `splitEqual`. */
function roundingNoteOf(total: bigint, included: PersonId[], payments: Payment[], currency: CurrencyCode): string | null {
  const n = BigInt(included.length);
  const leftover = total % n;
  if (leftover === 0n) return null;
  const head = `${formatMinor(total, currency)} doesn't divide evenly by ${included.length}. The extra ${formatMinor(leftover, currency)}`;
  if (largestPayerIn(included, payments) === null) {
    return `${head} goes to the first people in the group, ${formatMinor(1n, currency)} each.`;
  }
  const payers = payments.filter((p) => p.paid > 0n).length;
  return `${head} goes to the person who paid${payers > 1 ? ' the most' : ''}.`;
}

function checkSplit(
  split: SplitInput,
  members: Member[],
  total: bigint | null,
  payments: Payment[],
  currency: CurrencyCode,
): DraftCheck['split'] {
  if (split.method === 'equal') {
    const chosen = new Set(split.included);
    const included = members.filter((m) => chosen.has(m.id)).map((m) => m.id);
    const label = `Split equally · ${included.length} ${included.length === 1 ? 'person' : 'people'}`;
    if (included.length === 0) {
      return { error: 'Choose at least one person.', footer: null, preview: null, label, roundingNote: null };
    }
    if (total === null) return { error: null, footer: null, preview: null, label, roundingNote: null };
    const preview = splitEqual(total, included, payments);
    return { error: null, footer: null, preview, label, roundingNote: roundingNoteOf(total, included, payments, currency) };
  }
  const label = 'Split unequally';
  const parsed = parseAmounts(members, split.amounts, currency);
  if (parsed === null) return { error: CHECK_AMOUNTS, footer: null, preview: null, label, roundingNote: null };
  if (total === null) return { error: null, footer: null, preview: null, label, roundingNote: null };
  const sum = sumOf(parsed);
  const footer = footerOf(sum, total, currency);
  if (sum < total) {
    return { error: `${formatMoney(total - sum, currency)} left to assign.`, footer, preview: null, label, roundingNote: null };
  }
  if (sum > total) {
    return { error: `${formatMoney(sum - total, currency)} too much.`, footer, preview: null, label, roundingNote: null };
  }
  const preview = splitExact(total, parsed.map((x) => ({ personId: x.personId, owed: x.minor })));
  return { error: null, footer, preview, label, roundingNote: null };
}

function checkDescription(raw: string): string | null {
  const d = raw.trim();
  if (d.length === 0) return 'Add a description.';
  if ([...d].length > DESCRIPTION_MAX) return `Use ${DESCRIPTION_MAX} characters or fewer.`;
  return null;
}

/** For an Equal split, the included people in member order; nothing for Exact. */
function splitWithOf(split: SplitInput, group: Group): { splitWith?: PersonId[] } {
  if (split.method !== 'equal') return {};
  const chosen = new Set(split.included);
  return { splitWith: membersInOrder(group).filter((m) => chosen.has(m.id)).map((m) => m.id) };
}

/** A fresh draft: paid by me, split equally between every member. */
export function newDraft(group: Group, me: PersonId, today: string): ExpenseDraft {
  return {
    amountText: '',
    description: '',
    paidBy: { mode: 'one', personId: me },
    split: { method: 'equal', included: membersInOrder(group).map((m) => m.id) },
    date: today,
  };
}

/** The draft split equally between every member, in join order: the only split the form offers. */
export function everyoneSplit(draft: ExpenseDraft, group: Group): ExpenseDraft {
  const everyone = membersInOrder(group).map((m) => m.id);
  const split = draft.split;
  if (split.method === 'equal' && split.included.join('\n') === everyone.join('\n')) return draft;
  return { ...draft, split: { method: 'equal', included: everyone } };
}

/** Which of the form's payer buttons is chosen: You, Other or Multiple. */
export type PayerChoice = 'you' | 'other' | 'multiple';

export function payerChoice(paidBy: PaidBy, me: PersonId): PayerChoice {
  if (paidBy.mode === 'multiple') return 'multiple';
  return paidBy.personId === me ? 'you' : 'other';
}

/** Switch to several payers; the current payer starts with the whole amount, so a second payer only needs their share moved over. */
export function toMultiplePayers(draft: ExpenseDraft): ExpenseDraft {
  if (draft.paidBy.mode === 'multiple') return draft;
  return { ...draft, paidBy: { mode: 'multiple', amounts: { [draft.paidBy.personId]: draft.amountText } } };
}

/** Validate a draft and compute everything the Add expense screens show. Never throws for user input. */
export function checkDraft(draft: ExpenseDraft, group: Group, me: PersonId): DraftCheck {
  const currency = group.currency;
  const members = membersInOrder(group);

  let total: bigint | null = null;
  let amountError: string | null = null;
  const amount = parseAmountField(draft.amountText, currency);
  if (!amount.ok) amountError = amount.code === 'AMOUNT_TOO_LARGE' ? 'That amount is too large.' : 'Check the amount.';
  else if (amount.minor > 0n) total = amount.minor;

  const descriptionError = checkDescription(draft.description);
  const payers = checkPayers(draft.paidBy, members, total, currency);
  const split = checkSplit(draft.split, members, total, payers.payments, currency);

  let involvementError: string | null = null;
  let shares: EntryShare[] | null = null;
  if (total !== null && payers.error === null && split.error === null && split.preview !== null) {
    const built = buildEntryShares(split.preview, payers.payments);
    try {
      validateEntry(total, built, currency);
      shares = built;
    } catch (e) {
      if (!(e instanceof LedgerError) || e.code !== 'SINGLE_PERSON') throw e;
      const only = built[0]?.personId ?? me;
      const who = only === me ? 'you' : personName(group, only, me);
      involvementError = `This expense only involves ${who}, so it doesn't change any balance.`;
    }
  }

  const canSave = shares !== null && amountError === null && descriptionError === null;
  return {
    total,
    amountError,
    descriptionError,
    payers: { error: payers.error, footer: payers.footer },
    split,
    involvementError,
    shares: canSave ? shares : null,
    canSave,
  };
}

/** What a valid draft saves: the money and words of an expense. Shared by adding and editing. */
export type ExpenseParts = Pick<ExpenseEntry, 'total' | 'shares' | 'description' | 'splitMethod' | 'splitWith'>;

/** Turn a draft into expense parts. Throws INVALID_DRAFT, with the first problem as its message, unless it can be saved. */
export function expenseParts(s: AppState, group: Group, draft: ExpenseDraft): ExpenseParts {
  if (!s.profile) throw new AppError('NO_PROFILE', 'Set up your profile first.');
  const check = checkDraft(draft, group, s.profile.id);
  if (!check.canSave || check.shares === null || check.total === null) {
    const first =
      check.amountError ??
      check.descriptionError ??
      check.payers.error ??
      check.split.error ??
      check.involvementError ??
      'Check the expense details.';
    throw new AppError('INVALID_DRAFT', first);
  }
  return {
    total: check.total,
    shares: check.shares,
    description: draft.description.trim(),
    splitMethod: draft.split.method,
    ...splitWithOf(draft.split, group),
  };
}

/** Save a draft as an expense; a second call with the same id is a no-op. Throws INVALID_DRAFT unless it can be saved. */
export function addExpense(s: AppState, groupId: string, draft: ExpenseDraft, id: string, now: number): AppState {
  // Idempotent on id: a repeated save (a double tap) changes nothing.
  if (s.entries.some((e) => e.id === id)) return s;
  if (!s.profile) throw new AppError('NO_PROFILE', 'Set up your profile first.');
  const group = getGroup(s, groupId);
  const entry: ExpenseEntry = {
    kind: 'expense',
    id,
    groupId,
    date: draft.date,
    createdAt: now,
    ...expenseParts(s, group, draft),
    history: [{ at: now, kind: 'added' }],
  };
  return { ...s, entries: [...s.entries, entry] };
}
