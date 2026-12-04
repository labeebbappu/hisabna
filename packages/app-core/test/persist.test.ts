import { describe, expect, it } from 'vitest';
import { addMember, createGroup, deserialize, emptyState, serialize, setProfile } from '../src/index.js';
import type { AppState, ExpenseEntry, PaymentEntry } from '../src/index.js';
import { expectAppError } from './helpers.js';

function sample(): AppState {
  let s = setProfile(emptyState(), { id: 'me', name: 'Khalid', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' });
  s = createGroup(s, { name: 'Flat', type: 'home', currency: 'QAR' }, 'g1', 1000);
  s = addMember(s, 'g1', 'Sara', 'p2', 2000);
  return {
    ...s,
    entries: [
      {
        id: 'e1',
        groupId: 'g1',
        kind: 'expense',
        description: 'Big',
        splitMethod: 'exact',
        total: 9007199254740993n,
        date: '2026-12-03',
        createdAt: 3000,
        shares: [
          { personId: 'me', paid: 9007199254740993n, owed: 9007199254740992n },
          { personId: 'p2', paid: 0n, owed: 1n },
        ],
      },
      {
        id: 'e2',
        groupId: 'g1',
        kind: 'payment',
        from: 'p2',
        to: 'me',
        method: 'fawran',
        total: 1n,
        date: '2026-12-03',
        createdAt: 4000,
        shares: [
          { personId: 'p2', paid: 1n, owed: 0n },
          { personId: 'me', paid: 0n, owed: 1n },
        ],
      },
    ],
  };
}

describe('persist', () => {
  it('round-trips a state with large bigints exactly', () => {
    const s = sample();
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('round-trips a member phone', () => {
    const s = addMember(sample(), 'g1', 'Omar', 'p3', 5000, '+97455551234');
    const back = deserialize(serialize(s));
    expect(back).toEqual(s);
    expect(back.groups[0]?.members[2]?.phone).toBe('+97455551234');
  });

  it('loads a save made before phones existed, with no phone key', () => {
    const json = serialize(sample());
    expect(json).not.toContain('phone');
    const member = deserialize(json).groups[0]?.members[1] ?? {};
    expect('phone' in member).toBe(false);
  });

  it('rejects a member phone that is not E.164', () => {
    const raw = JSON.parse(serialize(sample()));
    raw.groups[0].members[1].phone = '5555';
    expectAppError(() => deserialize(JSON.stringify(raw)), 'BAD_STATE');
  });

  it('round-trips the empty state', () => {
    expect(deserialize(serialize(emptyState()))).toEqual(emptyState());
  });

  it('stores bigints as decimal strings', () => {
    expect(serialize(sample())).toContain('"total":"9007199254740993"');
  });

  it('rejects a wrong version', () => {
    expectAppError(() => deserialize('{"version":2}'), 'BAD_STATE');
  });

  it('rejects text that is not JSON', () => {
    expectAppError(() => deserialize('not json'), 'BAD_STATE');
  });

  it('rejects a wrong shape', () => {
    expectAppError(() => deserialize('{"version":1,"profile":null,"groups":{},"entries":[]}'), 'BAD_STATE');
    const bad = serialize(sample()).replace('"total":"9007199254740993"', '"total":"12.5"');
    expectAppError(() => deserialize(bad), 'BAD_STATE');
    const badKind = serialize(sample()).replace('"kind":"payment"', '"kind":"refund"');
    expectAppError(() => deserialize(badKind), 'BAD_STATE');
  });

  it('rejects an entry whose group does not exist', () => {
    const s = sample();
    const orphan = { ...s, entries: s.entries.map((e) => ({ ...e, groupId: 'gone' })) };
    expectAppError(() => deserialize(serialize(orphan)), 'BAD_STATE');
  });

  it('rejects an expense share for someone who is not in the group', () => {
    const bad = serialize(sample()).replace('{"personId":"p2","paid":"0","owed":"1"}', '{"personId":"ghost","paid":"0","owed":"1"}');
    expect(bad).toContain('ghost');
    expectAppError(() => deserialize(bad), 'BAD_STATE');
  });

  it('rejects a payment from or to someone who is not in the group', () => {
    const badFrom = serialize(sample()).replace('"from":"p2"', '"from":"ghost"');
    expect(badFrom).toContain('ghost');
    expectAppError(() => deserialize(badFrom), 'BAD_STATE');
    const badTo = serialize(sample()).replace('"to":"me"', '"to":"ghost"');
    expect(badTo).toContain('ghost');
    expectAppError(() => deserialize(badTo), 'BAD_STATE');
  });

  it('rejects a payment share for someone who is not in the group', () => {
    const bad = serialize(sample()).replace('{"personId":"p2","paid":"1","owed":"0"}', '{"personId":"ghost","paid":"1","owed":"0"}');
    expect(bad).toContain('ghost');
    expectAppError(() => deserialize(bad), 'BAD_STATE');
  });

  it('round-trips deletedAt, history and splitWith', () => {
    const base = sample();
    const [e1, e2] = base.entries;
    const s: AppState = {
      ...base,
      entries: [
        {
          ...(e1 as ExpenseEntry),
          splitMethod: 'equal',
          splitWith: ['me', 'p2'],
          deletedAt: 6000,
          history: [
            { at: 3000, kind: 'added' },
            { at: 5000, kind: 'edited', changes: [{ field: 'amount', from: 'QAR 1.00', to: 'QAR 2.00' }] },
            { at: 6000, kind: 'deleted' },
          ],
        },
        { ...(e2 as PaymentEntry), history: [{ at: 4000, kind: 'added' }] },
      ],
    };
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('loads an old save without history, deletedAt or splitWith, and adds none of the keys', () => {
    const loaded = deserialize(serialize(sample()));
    for (const e of loaded.entries) {
      expect('history' in e).toBe(false);
      expect('deletedAt' in e).toBe(false);
      expect('splitWith' in e).toBe(false);
    }
  });

  it('rejects bad history, deletedAt or splitWith', () => {
    const withEntry = (patch: Record<string, unknown>) => {
      const raw = JSON.parse(serialize(sample()));
      raw.entries[0] = { ...raw.entries[0], ...patch };
      return JSON.stringify(raw);
    };
    const bad = [
      { history: [{ at: 1, kind: 'renamed' }] },
      { history: [{ at: '1', kind: 'added' }] },
      { history: [{ at: 1, kind: 'edited', changes: [{ field: 'date', from: 'a', to: 'b' }] }] },
      { history: [{ at: 1, kind: 'edited', changes: [{ field: 'amount', from: 1, to: 'b' }] }] },
      { history: { at: 1, kind: 'added' } },
      { deletedAt: 'yesterday' },
      { splitWith: ['me', 'stranger'] },
      { splitWith: 'me' },
    ];
    for (const patch of bad) expectAppError(() => deserialize(withEntry(patch)), 'BAD_STATE');
  });
});
