import type { PersonId } from '@hisabna/ledger';
import type { CurrencyCode } from '@hisabna/money';
import { parseAmountField } from './amount.js';
import { groupTransfers, nameMid } from './balances.js';
import { formatMoney, personName } from './copy.js';
import { AppError } from './errors.js';
import { getGroup } from './state.js';
import type { AppState, PaymentEntry, PaymentMethod } from './types.js';

export type PaymentInput = { groupId: string; from: PersonId; to: PersonId; amountText: string; method: PaymentMethod };
export type PaymentCheck = {
  amount: bigint | null;
  owed: bigint;
  error: string | null;
  overpayWarning: string | null;
  canRecord: boolean;
};

/** Parse the amount field. Empty, a trailing dot or all zeros is "nothing entered yet": no amount, no error. */
function readAmount(text: string, code: CurrencyCode): { amount: bigint | null; error: string | null } {
  const p = parseAmountField(text, code);
  if (!p.ok) return { amount: null, error: p.code === 'AMOUNT_TOO_LARGE' ? 'That amount is too large.' : 'Check the amount.' };
  return { amount: p.minor > 0n ? p.minor : null, error: null };
}

/** Validate a payment form; `owed` is what `from` owes `to` in the group's simplified debts. */
export function checkPayment(s: AppState, input: PaymentInput): PaymentCheck {
  const group = getGroup(s, input.groupId);
  const me = s.profile?.id ?? '';
  const owed = groupTransfers(s, input.groupId).find((t) => t.from === input.from && t.to === input.to)?.amount ?? 0n;
  const { amount, error: amountError } = readAmount(input.amountText, group.currency);

  let error: string | null = null;
  const isMember = (id: PersonId) => group.members.some((m) => m.id === id);
  if (input.from === input.to) error = 'Choose two different people.';
  else if (!isMember(input.from) || !isMember(input.to)) error = 'Choose people in this group.';
  else error = amountError;

  let overpayWarning: string | null = null;
  if (error === null && amount !== null && amount > owed) {
    const extra = formatMoney(amount - owed, group.currency);
    const payer = nameMid(group, input.from, me);
    const verb = input.from === me ? 'owe' : 'owes';
    const payee = personName(group, input.to, me);
    overpayWarning = `This is ${extra} more than ${payer} ${verb}. Record anyway? ${payee} will then owe ${payer} ${extra}.`;
  }

  return { amount, owed, error, overpayWarning, canRecord: error === null && amount !== null };
}

/** Write a Payment entry: `from` paid the amount, `to` owes it; a second call with the same id is a no-op. Throws INVALID_PAYMENT unless it can be recorded. */
export function recordPayment(s: AppState, input: PaymentInput, id: string, now: number, today: string): AppState {
  // Idempotent on id: a repeated record (a double tap) changes nothing.
  if (s.entries.some((e) => e.id === id)) return s;
  const check = checkPayment(s, input);
  if (!check.canRecord || check.amount === null) {
    throw new AppError('INVALID_PAYMENT', check.error ?? 'Enter an amount.');
  }
  const amount = check.amount;
  const entry: PaymentEntry = {
    id,
    groupId: input.groupId,
    kind: 'payment',
    from: input.from,
    to: input.to,
    method: input.method,
    total: amount,
    date: today,
    createdAt: now,
    shares: [
      { personId: input.from, paid: amount, owed: 0n },
      { personId: input.to, paid: 0n, owed: amount },
    ],
    history: [{ at: now, kind: 'added' }],
  };
  return { ...s, entries: [...s.entries, entry] };
}
