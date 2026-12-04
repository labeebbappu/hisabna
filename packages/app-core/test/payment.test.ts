import { describe, expect, it } from 'vitest';
import { checkPayment, groupTransfers, homeSummary, myStatus, recordPayment } from '../src/index.js';
import type { AppState, PaymentInput } from '../src/index.js';
import { KATARA, ME, OMAR, SARA, VILLA, villa, villaAndKatara } from './fixtures.js';
import { expectAppError } from './helpers.js';

function pay(from: string, to: string, amountText: string): PaymentInput {
  return { groupId: VILLA, from, to, amountText, method: 'fawran' };
}

let nextId = 0;
function record(s: AppState, input: PaymentInput): AppState {
  nextId += 1;
  return recordPayment(s, input, `p${nextId}`, 10000 + nextId, '2026-12-03');
}

describe('checkPayment', () => {
  it('pays the full debt: no warning, can record', () => {
    expect(checkPayment(villa(), pay(ME, SARA, '43.34'))).toEqual({
      amount: 4334n,
      owed: 4334n,
      error: null,
      overpayWarning: null,
      canRecord: true,
    });
  });

  it('warns when you pay more than you owe (T31)', () => {
    const c = checkPayment(villa(), pay(ME, SARA, '63.34'));
    expect(c.overpayWarning).toBe(
      'This is QAR 20.00 more than you owe. Record anyway? Sara will then owe you QAR 20.00.',
    );
    expect(c.canRecord).toBe(true);
    expect(c.error).toBeNull();
  });

  it('names the payer and payee in the warning when neither is you', () => {
    const c = checkPayment(villa(), pay(OMAR, SARA, '73.33'));
    expect(c.owed).toBe(5333n);
    expect(c.overpayWarning).toBe(
      'This is QAR 20.00 more than Omar owes. Record anyway? Sara will then owe Omar QAR 20.00.',
    );
  });

  it('has owed 0 when there is no such debt', () => {
    const c = checkPayment(villa(), pay(SARA, ME, '10.00'));
    expect(c.owed).toBe(0n);
    expect(c.overpayWarning).toBe(
      'This is QAR 10.00 more than Sara owes. Record anyway? You will then owe Sara QAR 10.00.',
    );
  });

  it('cannot record an empty or zero amount', () => {
    for (const text of ['', '0', '0.00']) {
      const c = checkPayment(villa(), pay(ME, SARA, text));
      expect(c.canRecord).toBe(false);
      expect(c.error).toBeNull();
      expect(c.overpayWarning).toBeNull();
    }
  });

  it('accepts a trailing dot while typing (I2)', () => {
    expect(checkPayment(villa(), pay(ME, SARA, '43.'))).toMatchObject({ amount: 4300n, error: null, canRecord: true });
    expect(checkPayment(villa(), pay(ME, SARA, '0.')).error).toBeNull();
    expect(checkPayment(villa(), pay(ME, SARA, '٤٣٫٣٤')).amount).toBe(4334n);
  });

  it('explains a bad amount', () => {
    expect(checkPayment(villa(), pay(ME, SARA, '1.234'))).toMatchObject({
      amount: null,
      error: 'Check the amount.',
      canRecord: false,
    });
    expect(checkPayment(villa(), pay(ME, SARA, 'abc')).error).toBe('Check the amount.');
    expect(checkPayment(villa(), pay(ME, SARA, '10000000')).error).toBe('That amount is too large.');
  });

  it('cannot record a payment to yourself', () => {
    expect(checkPayment(villa(), pay(ME, ME, '10.00'))).toMatchObject({
      error: 'Choose two different people.',
      canRecord: false,
    });
  });

  it('cannot record a payment with someone outside the group', () => {
    expect(checkPayment(villa(), pay(ME, 'stranger', '10.00'))).toMatchObject({
      error: 'Choose people in this group.',
      canRecord: false,
    });
  });
});

describe('recordPayment', () => {
  it('is idempotent on id: a second call with the same id changes nothing', () => {
    const once = recordPayment(villa(), pay(ME, SARA, '20.00'), 'pay-1', 10000, '2026-12-03');
    const twice = recordPayment(once, pay(ME, SARA, '20.00'), 'pay-1', 10001, '2026-12-03');
    expect(twice).toBe(once);
    expect(twice.entries.filter((e) => e.id === 'pay-1')).toHaveLength(1);
  });

  it('writes a payment entry with from paid, to owed', () => {
    const s = record(villa(), pay(ME, SARA, '43.34'));
    expect(s.entries.at(-1)).toEqual({
      id: `p${nextId}`,
      groupId: VILLA,
      kind: 'payment',
      from: ME,
      to: SARA,
      method: 'fawran',
      total: 4334n,
      date: '2026-12-03',
      createdAt: 10000 + nextId,
      shares: [
        { personId: ME, paid: 4334n, owed: 0n },
        { personId: SARA, paid: 0n, owed: 4334n },
      ],
      history: [{ at: 10000 + nextId, kind: 'added' }],
    });
  });

  it('settles you, then the whole group, which moves to settled', () => {
    let s = record(villaAndKatara(), pay(ME, SARA, '43.34'));
    expect(myStatus(s, VILLA)).toEqual({ net: 0n, debts: [] });
    expect(homeSummary(s).active.map((c) => c.group.id)).toContain(VILLA);

    s = record(s, pay(OMAR, SARA, '53.33'));
    expect(groupTransfers(s, VILLA)).toEqual([]);
    const h = homeSummary(s);
    expect(h.settled.map((c) => c.group.id)).toEqual([VILLA]);
    expect(h.active.map((c) => c.group.id)).toEqual([KATARA]);
  });

  it('is all settled up once every group is settled', () => {
    let s = record(villa(), pay(ME, SARA, '43.34'));
    s = record(s, pay(OMAR, SARA, '53.33'));
    expect(homeSummary(s).overall).toEqual(['You are all settled up']);
  });

  it('a part payment leaves the rest owed (T30)', () => {
    const s = record(villa(), pay(ME, SARA, '20.00'));
    expect(groupTransfers(s, VILLA)).toEqual([
      { from: OMAR, to: SARA, amount: 5333n },
      { from: ME, to: SARA, amount: 2334n },
    ]);
  });

  it('an overpayment flips the debt the other way (T31)', () => {
    let s = record(villa(), pay(OMAR, SARA, '53.33'));
    s = record(s, pay(ME, SARA, '63.34'));
    expect(groupTransfers(s, VILLA)).toEqual([{ from: SARA, to: ME, amount: 2000n }]);
  });

  it('an overpayment before Omar settles leaves Omar owing you instead', () => {
    const s = record(villa(), pay(ME, SARA, '63.34'));
    expect(groupTransfers(s, VILLA)).toEqual([
      { from: OMAR, to: SARA, amount: 3333n },
      { from: OMAR, to: ME, amount: 2000n },
    ]);
  });

  it('throws INVALID_PAYMENT when it cannot be recorded', () => {
    expectAppError(() => record(villa(), pay(ME, ME, '10.00')), 'INVALID_PAYMENT');
    expectAppError(() => record(villa(), pay(ME, SARA, '')), 'INVALID_PAYMENT');
    expectAppError(() => record(villa(), pay(ME, SARA, '0')), 'INVALID_PAYMENT');
    expectAppError(() => record(villa(), pay(ME, SARA, 'abc')), 'INVALID_PAYMENT');
  });

  it('throws UNKNOWN_GROUP for a missing group', () => {
    expectAppError(() => record(villa(), { ...pay(ME, SARA, '1.00'), groupId: 'nope' }), 'UNKNOWN_GROUP');
  });
});
