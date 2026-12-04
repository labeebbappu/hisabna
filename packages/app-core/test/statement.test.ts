import { buildEntryShares, splitEqual } from '@hisabna/ledger';
import { describe, expect, it } from 'vitest';
import { addMember, emptyState, personStatement, recordPayment, statementPeople } from '../src/index.js';
import type { AppState, ExpenseEntry } from '../src/index.js';
import { KATARA, ME, OMAR, SARA, VILLA, villa, villaAndKatara, villaGroupOnly } from './fixtures.js';
import { expectAppError } from './helpers.js';

const sum = (xs: bigint[]) => xs.reduce((a, b) => a + b, 0n);

describe('personStatement', () => {
  it("builds Omar's statement with names, not You", () => {
    const st = personStatement(villa(), VILLA, OMAR);
    expect(st.groupName).toBe('Villa 14 flatmates');
    expect(st.currency).toBe('QAR');
    expect(st.personName).toBe('Omar');
    expect(st.net).toBe(-5333n);
    expect(st.balanceLine).toBe('Omar owes QAR 53.33 in total');
    expect(st.settle).toEqual([{ from: 'Omar', to: 'Sara', amount: 5333n }]);
    expect(st.rows.map((r) => [r.title, r.paidBy, r.total, r.share, r.effect])).toEqual([
      ['Karahi dinner', 'Khalid', 10000n, 3333n, -3333n],
      ['Kahramaa bill', 'Sara', 24000n, 8000n, -8000n],
      ['Groceries', 'Omar', 9000n, 3000n, 6000n],
    ]);
  });

  it('rows always add up to the balance', () => {
    for (const id of [SARA, OMAR]) {
      const st = personStatement(villa(), VILLA, id);
      expect(sum(st.rows.map((r) => r.effect))).toBe(st.net);
    }
  });

  it('says gets back for a creditor and names the user by profile name', () => {
    const st = personStatement(villa(), VILLA, SARA);
    expect(st.balanceLine).toBe('Sara gets back QAR 96.67 in total');
    // Same order as the Balances screen: the simplifier's order (largest debt first).
    expect(st.settle).toEqual([
      { from: 'Omar', to: 'Sara', amount: 5333n },
      { from: 'Khalid', to: 'Sara', amount: 4334n },
    ]);
  });

  it('lists a payment as "From paid To" with no share', () => {
    const s = recordPayment(
      villa(),
      { groupId: VILLA, from: OMAR, to: SARA, amountText: '53.33', method: 'fawran' },
      'p1',
      9000,
      '2026-12-02',
    );
    const last = personStatement(s, VILLA, OMAR).rows.at(-1);
    expect(last).toEqual({
      kind: 'payment',
      date: '2026-12-02',
      title: 'Omar paid Sara',
      parties: { from: 'Omar', to: 'Sara' },
      paidBy: 'Omar',
      total: 5333n,
      share: null,
      effect: 5333n,
    });
  });

  it('names every payer of a multi-payer expense, in member order', () => {
    const payments = [
      { personId: SARA, paid: 6000n },
      { personId: ME, paid: 4000n },
    ];
    const shared: ExpenseEntry = {
      id: 'e-two',
      groupId: VILLA,
      kind: 'expense',
      description: 'Taxi',
      splitMethod: 'equal',
      total: 10000n,
      date: '2026-12-01',
      createdAt: 5000,
      shares: buildEntryShares(splitEqual(10000n, [ME, SARA, OMAR], payments), payments),
    };
    const s: AppState = { ...villaGroupOnly(), entries: [shared] };
    const row = personStatement(s, VILLA, SARA).rows[0];
    expect(row?.paidBy).toBe('Khalid, Sara');
    const saraShare = shared.shares.find((x) => x.personId === SARA);
    expect(row?.effect).toBe(6000n - (saraShare?.owed ?? 0n));
  });

  it('leaves out entries the person had no part in', () => {
    const titles = personStatement(villaAndKatara(), VILLA, SARA).rows.map((r) => r.title);
    expect(titles).not.toContain('Hotel');
    expect(personStatement(villaAndKatara(), KATARA, 'noor').rows.map((r) => r.title)).toEqual(['Hotel']);
  });

  it('throws NO_PROFILE without a profile', () => {
    expectAppError(() => personStatement({ ...villa(), profile: null }, VILLA, OMAR), 'NO_PROFILE');
  });
});

describe('statementPeople', () => {
  it('lists others with a non-zero net, in member order, with their phone', () => {
    const base = villa();
    const s: AppState = {
      ...base,
      groups: base.groups.map((g) =>
        g.id === VILLA ? { ...g, members: g.members.map((m) => (m.id === SARA ? { ...m, phone: '+97455551234' } : m)) } : g,
      ),
    };
    expect(statementPeople(s, VILLA)).toEqual([
      { id: SARA, name: 'Sara', net: 9667n, phone: '+97455551234' },
      { id: OMAR, name: 'Omar', net: -5333n },
    ]);
  });

  it('is empty when nobody owes anything', () => {
    expect(statementPeople(addMember(villaGroupOnly(), VILLA, 'Noor', 'n', 9), VILLA)).toEqual([]);
  });

  it('throws NO_PROFILE without a profile', () => {
    expectAppError(() => statementPeople({ ...emptyState(), groups: villa().groups }, VILLA), 'NO_PROFILE');
  });
});
