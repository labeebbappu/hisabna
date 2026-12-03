import { describe, expect, it } from 'vitest';
import {
  debtLine,
  entryLine,
  getGroup,
  groupNets,
  groupTransfers,
  homeSummary,
  myStatus,
} from '../src/index.js';
import type { AppState, PaymentEntry } from '../src/index.js';
import { KATARA, ME, NOOR, OMAR, SARA, VILLA, equalExpense, villa, villaAndKatara, villaGroupOnly } from './fixtures.js';
import { expectAppError } from './helpers.js';

function entry(s: AppState, id: string) {
  const e = s.entries.find((x) => x.id === id);
  if (!e) throw new Error(`no entry ${id}`);
  return e;
}

describe('groupNets', () => {
  it('gives the Villa 14 nets, summing to zero', () => {
    const nets = groupNets(villa(), VILLA);
    expect(nets.get(SARA)).toBe(9667n);
    expect(nets.get(ME)).toBe(-4334n);
    expect(nets.get(OMAR)).toBe(-5333n);
    expect([...nets.values()].reduce((a, b) => a + b, 0n)).toBe(0n);
  });

  it('lists every member with 0 when there are no entries', () => {
    const nets = groupNets(villaGroupOnly(), VILLA);
    expect([...nets.entries()]).toEqual([
      [ME, 0n],
      [SARA, 0n],
      [OMAR, 0n],
    ]);
  });

  it('ignores entries of other groups', () => {
    const nets = groupNets(villaAndKatara(), VILLA);
    expect(nets.has(NOOR)).toBe(false);
    expect(nets.get(ME)).toBe(-4334n);
  });

  it('throws UNKNOWN_GROUP for a missing group', () => {
    expectAppError(() => groupNets(villa(), 'nope'), 'UNKNOWN_GROUP');
  });
});

describe('groupTransfers', () => {
  it('simplifies Villa 14 to Omar→Sara 53.33 and You→Sara 43.34 (T28)', () => {
    expect(groupTransfers(villa(), VILLA)).toEqual([
      { from: OMAR, to: SARA, amount: 5333n },
      { from: ME, to: SARA, amount: 4334n },
    ]);
  });

  it('is empty when there are no entries', () => {
    expect(groupTransfers(villaGroupOnly(), VILLA)).toEqual([]);
  });
});

describe('myStatus', () => {
  it('gives my net and only the debts involving me', () => {
    expect(myStatus(villa(), VILLA)).toEqual({ net: -4334n, debts: [{ from: ME, to: SARA, amount: 4334n }] });
  });
});

describe('debtLine', () => {
  const s = villa();
  const group = getGroup(s, VILLA);
  it('says who pays whom in words', () => {
    expect(debtLine({ from: ME, to: SARA, amount: 4334n }, group, ME)).toBe('You pay Sara');
    expect(debtLine({ from: OMAR, to: SARA, amount: 5333n }, group, ME)).toBe('Omar pays Sara');
    expect(debtLine({ from: SARA, to: ME, amount: 100n }, group, ME)).toBe('Sara pays you');
  });
});

describe('entryLine', () => {
  const s = villa();
  const group = getGroup(s, VILLA);

  it('Karahi: you paid, you lent 66.66', () => {
    expect(entryLine(entry(s, 'e-karahi'), group, ME)).toEqual({
      title: 'Karahi dinner',
      subtitle: 'You paid QAR 100.00',
      effect: 'lent',
      amount: 6666n,
    });
  });

  it('Groceries: Omar paid, you borrowed 30.00', () => {
    expect(entryLine(entry(s, 'e-groceries'), group, ME)).toEqual({
      title: 'Groceries',
      subtitle: 'Omar paid QAR 90.00',
      effect: 'borrowed',
      amount: 3000n,
    });
  });

  it('not involved when I have no share', () => {
    const e = equalExpense('e-x', VILLA, 'Taxi', 4000n, SARA, [SARA, OMAR], 5000);
    expect(entryLine(e, group, ME)).toEqual({
      title: 'Taxi',
      subtitle: 'Sara paid QAR 40.00',
      effect: 'not-involved',
      amount: 0n,
    });
  });

  it('counts several payers', () => {
    const e = {
      ...equalExpense('e-y', VILLA, 'Dinner', 10000n, SARA, [ME, SARA], 5000),
      shares: [
        { personId: ME, paid: 4000n, owed: 5000n },
        { personId: SARA, paid: 6000n, owed: 5000n },
      ],
    };
    expect(entryLine(e, group, ME)).toEqual({
      title: 'Dinner',
      subtitle: '2 people paid QAR 100.00',
      effect: 'borrowed',
      amount: 1000n,
    });
  });

  it('shows a payment as "Sara paid you QAR 100.00"', () => {
    const p: PaymentEntry = {
      id: 'p1',
      groupId: VILLA,
      kind: 'payment',
      from: SARA,
      to: ME,
      method: 'fawran',
      total: 10000n,
      date: '2026-12-02',
      createdAt: 6000,
      shares: [
        { personId: SARA, paid: 10000n, owed: 0n },
        { personId: ME, paid: 0n, owed: 10000n },
      ],
    };
    expect(entryLine(p, group, ME)).toEqual({
      title: 'Sara paid you QAR 100.00',
      subtitle: 'Payment recorded · Fawran',
      effect: 'payment',
      amount: 10000n,
    });
    expect(entryLine({ ...p, from: OMAR, to: SARA, method: 'bank' }, group, ME).title).toBe(
      'Omar paid Sara QAR 100.00',
    );
    expect(entryLine({ ...p, from: ME, to: SARA, method: 'cash' }, group, ME)).toMatchObject({
      title: 'You paid Sara QAR 100.00',
      subtitle: 'Payment recorded · Cash',
    });
  });
});

describe('homeSummary', () => {
  it('nets you are owed 125.00 against you owe 43.34: overall you are owed 81.66', () => {
    const h = homeSummary(villaAndKatara());
    expect(h.overall).toEqual(['Overall, you are owed QAR 81.66']);
    expect(h.settled).toEqual([]);
    // Katara's latest entry (5000) is newer than Villa's (4000).
    expect(h.active.map((c) => c.group.id)).toEqual([KATARA, VILLA]);
    expect(h.active[1]).toMatchObject({ net: -4334n, debts: [{ from: ME, to: SARA, amount: 4334n }], lastActivityAt: 4000 });
    expect(h.active[0]).toMatchObject({ net: 12500n, debts: [{ from: NOOR, to: ME, amount: 12500n }], lastActivityAt: 5000 });
  });

  it('says "Overall, you owe" when the net is negative', () => {
    expect(homeSummary(villa()).overall).toEqual(['Overall, you owe QAR 43.34']);
  });

  it('gives one line per currency', () => {
    let s = villaAndKatara();
    s = { ...s, groups: s.groups.map((g) => (g.id === KATARA ? { ...g, currency: 'KWD' as const } : g)) };
    expect(homeSummary(s).overall).toEqual(['Overall, you owe QAR 43.34', 'Overall, you are owed KWD 12.500']);
  });

  it('treats a group with no entries as active, using its createdAt', () => {
    const h = homeSummary(villaGroupOnly());
    expect(h.overall).toEqual(['You are all settled up']);
    expect(h.active).toHaveLength(1);
    expect(h.active[0]).toMatchObject({ net: 0n, debts: [], lastActivityAt: 1000 });
    expect(h.settled).toEqual([]);
  });

  it('is all settled up with no profile and no groups', () => {
    expect(homeSummary({ version: 1, profile: null, groups: [], entries: [] })).toEqual({
      overall: ['You are all settled up'],
      active: [],
      settled: [],
    });
  });
});
