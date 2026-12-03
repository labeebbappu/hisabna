import type { PersonId } from '@hisabna/ledger';
import { MoneyError, parseAmount } from '@hisabna/money';
import type { CurrencyCode } from '@hisabna/money';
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

const ZERO = /^\s*(0+(\.0*)?)?\s*$/;

/** Parse the amount field. Empty or all-zero is "nothing entered yet": no amount, no error. */
function readAmount(text: string, code: CurrencyCode): { amount: bigint | null; error: string | null } {
  if (ZERO.test(text)) return { amount: null, error: null };
  try {
    return { amount: parseAmount(text, code), error: null };
  } catch (e) {
    if (e instanceof MoneyError && e.code === 'AMOUNT_TOO_LARGE') return { amount: null, error: 'That amount is too large.' };
    if (e instanceof MoneyError) return { amount: null, error: 'Check the amount.' };
    throw e;
  }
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

/** Write a Payment entry: `from` paid the amount, `to` owes it. Throws INVALID_PAYMENT unless it can be recorded. */
export function recordPayment(s: AppState, input: PaymentInput, id: string, now: number, today: string): AppState {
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
  };
  return { ...s, entries: [...s.entries, entry] };
}
