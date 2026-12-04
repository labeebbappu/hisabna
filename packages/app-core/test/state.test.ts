import { describe, expect, it } from 'vitest';
import {
  addMember,
  createGroup,
  emptyState,
  getGroup,
  normalizePhone,
  removeMember,
  setProfile,
} from '../src/index.js';
import type { AppState, ExpenseEntry, Profile } from '../src/index.js';
import { expectAppError } from './helpers.js';

const profile: Profile = { id: 'me', name: 'Khalid', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' };

function withGroup(): AppState {
  const s = setProfile(emptyState(), profile);
  return createGroup(s, { name: 'Flat', type: 'home', currency: 'QAR' }, 'g1', 1000);
}

function deepFreeze<T>(x: T): T {
  if (x !== null && typeof x === 'object') {
    for (const v of Object.values(x)) deepFreeze(v);
    Object.freeze(x);
  }
  return x;
}

describe('emptyState', () => {
  it('has no profile, groups or entries', () => {
    expect(emptyState()).toEqual({ version: 1, profile: null, groups: [], entries: [] });
  });
});

describe('setProfile', () => {
  it('requires a name', () => {
    expectAppError(() => setProfile(emptyState(), { ...profile, name: '   ' }), 'NAME_REQUIRED');
  });

  it('rejects a name longer than 40 characters', () => {
    expectAppError(() => setProfile(emptyState(), { ...profile, name: 'a'.repeat(41) }), 'NAME_TOO_LONG');
  });

  it('accepts exactly 40 characters', () => {
    expect(setProfile(emptyState(), { ...profile, name: 'a'.repeat(40) }).profile?.name).toBe('a'.repeat(40));
  });

  it('trims the name', () => {
    expect(setProfile(emptyState(), { ...profile, name: ' Khalid ' }).profile).toEqual(profile);
  });

  it('keeps the first id when the profile is set again', () => {
    const s1 = setProfile(emptyState(), profile);
    const s2 = setProfile(s1, { ...profile, id: 'other', name: 'Khalid A' });
    expect(s2.profile?.id).toBe('me');
    expect(s2.profile?.name).toBe('Khalid A');
  });

  it('renames You in every group when the name changes, and leaves other members alone', () => {
    let s = withGroup();
    s = createGroup(s, { name: 'Trip', type: 'trip', currency: 'QAR' }, 'g2', 2000);
    s = addMember(s, 'g2', 'Sara', 'sara', 3000);
    const renamed = setProfile(s, { ...profile, name: ' Khalid A ' });
    for (const g of renamed.groups) {
      expect(g.members.find((m) => m.id === 'me')?.name).toBe('Khalid A');
    }
    expect(getGroup(renamed, 'g2').members.find((m) => m.id === 'sara')?.name).toBe('Sara');
  });

  it('keeps the same groups when the name is unchanged', () => {
    const s = withGroup();
    expect(setProfile(s, { ...profile, timeZone: 'Asia/Riyadh' }).groups).toBe(s.groups);
  });
});

describe('createGroup', () => {
  it('is idempotent on id: a second call with the same id changes nothing', () => {
    const once = withGroup();
    const twice = createGroup(once, { name: 'Flat', type: 'home', currency: 'QAR' }, 'g1', 2000);
    expect(twice).toBe(once);
    expect(twice.groups).toHaveLength(1);
  });

  it('needs a profile', () => {
    expectAppError(
      () => createGroup(emptyState(), { name: 'Flat', type: 'home', currency: 'QAR' }, 'g1', 1000),
      'NO_PROFILE',
    );
  });

  it('requires a name', () => {
    const s = setProfile(emptyState(), profile);
    expectAppError(() => createGroup(s, { name: '  ', type: 'home', currency: 'QAR' }, 'g1', 1000), 'NAME_REQUIRED');
  });

  it('rejects a name longer than 50 characters', () => {
    const s = setProfile(emptyState(), profile);
    expectAppError(
      () => createGroup(s, { name: 'a'.repeat(51), type: 'home', currency: 'QAR' }, 'g1', 1000),
      'NAME_TOO_LONG',
    );
  });

  it('adds the profile as the only member, the owner', () => {
    const s = withGroup();
    expect(getGroup(s, 'g1')).toEqual({
      id: 'g1',
      name: 'Flat',
      type: 'home',
      currency: 'QAR',
      createdAt: 1000,
      members: [{ id: 'me', name: 'Khalid', isOwner: true, isPlaceholder: false, joinedAt: 1000 }],
    });
  });
});

describe('getGroup', () => {
  it('throws UNKNOWN_GROUP for a missing id', () => {
    expectAppError(() => getGroup(emptyState(), 'nope'), 'UNKNOWN_GROUP');
  });
});

describe('addMember', () => {
  it('adds a trimmed placeholder', () => {
    const s = addMember(withGroup(), 'g1', ' Sara ', 'p2', 2000);
    expect(getGroup(s, 'g1').members[1]).toEqual({
      id: 'p2',
      name: 'Sara',
      isOwner: false,
      isPlaceholder: true,
      joinedAt: 2000,
    });
  });

  it('validates the name', () => {
    expectAppError(() => addMember(withGroup(), 'g1', ' ', 'p2', 2000), 'NAME_REQUIRED');
    expectAppError(() => addMember(withGroup(), 'g1', 'a'.repeat(41), 'p2', 2000), 'NAME_TOO_LONG');
  });

  it('rejects a name already in the group, ignoring case', () => {
    const s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000);
    const err = expectAppError(() => addMember(s, 'g1', 'sara', 'p3', 3000), 'DUPLICATE_MEMBER');
    expect(err.message).toBe('There is already a member called Sara. Use a different name, e.g. sara 2.');
  });

  it('rejects the owner name too', () => {
    expectAppError(() => addMember(withGroup(), 'g1', 'KHALID', 'p2', 2000), 'DUPLICATE_MEMBER');
  });

  it('rejects member 101', () => {
    let s = withGroup();
    for (let i = 2; i <= 100; i++) s = addMember(s, 'g1', `Member ${i}`, `p${i}`, i);
    expect(getGroup(s, 'g1').members).toHaveLength(100);
    const err = expectAppError(() => addMember(s, 'g1', 'One more', 'p101', 101), 'GROUP_FULL');
    expect(err.message).toBe('A group can have up to 100 members.');
  });

  it('throws UNKNOWN_GROUP for a missing group', () => {
    expectAppError(() => addMember(withGroup(), 'nope', 'Sara', 'p2', 2000), 'UNKNOWN_GROUP');
  });

  it('saves an E.164 phone with the member', () => {
    const s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000, '+97455551234');
    expect(getGroup(s, 'g1').members[1]?.phone).toBe('+97455551234');
  });

  it('stores no phone key when none is given', () => {
    const s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000);
    expect('phone' in (getGroup(s, 'g1').members[1] ?? {})).toBe(false);
  });

  it('rejects a phone that is not E.164', () => {
    expectAppError(() => addMember(withGroup(), 'g1', 'Sara', 'p2', 2000, '5555 1234'), 'BAD_PHONE');
  });

  it('rejects a number already in the group, however it was written', () => {
    const s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000, normalizePhone('+974 5555 1234', 'QA'));
    const err = expectAppError(
      () => addMember(s, 'g1', 'Sara K', 'p3', 3000, normalizePhone('00974 5555-1234', 'QA')),
      'DUPLICATE_PHONE',
    );
    expect(err.message).toBe('Sara already has this number in this group.');
  });

  it('allows the number again after that member is removed', () => {
    let s = addMember(withGroup(), 'g1', 'Sara', 'p2', 2000, '+97455551234');
    s = removeMember(s, 'g1', 'p2');
    expect(() => addMember(s, 'g1', 'Sara', 'p3', 3000, '+97455551234')).not.toThrow();
  });
});

describe('removeMember', () => {
  it('removes an unused placeholder', () => {
    const s = removeMember(addMember(withGroup(), 'g1', 'Sara', 'p2', 2000), 'g1', 'p2');
    expect(getGroup(s, 'g1').members.map((m) => m.id)).toEqual(['me']);
  });

  it('refuses a placeholder who is part of an entry', () => {
    const s = addMember(withGroup(), 'g1', 'Hamad', 'p2', 2000);
    const entry: ExpenseEntry = {
      id: 'e1',
      groupId: 'g1',
      kind: 'expense',
      description: 'Dinner',
      splitMethod: 'equal',
      total: 1000n,
      date: '2026-12-03',
      createdAt: 3000,
      shares: [
        { personId: 'me', paid: 1000n, owed: 500n },
        { personId: 'p2', paid: 0n, owed: 500n },
      ],
    };
    const withEntry: AppState = { ...s, entries: [entry] };
    const err = expectAppError(() => removeMember(withEntry, 'g1', 'p2'), 'MEMBER_IN_USE');
    expect(err.message).toBe("Hamad is part of an expense, so they can't be removed.");
  });

  it('refuses the owner', () => {
    const err = expectAppError(() => removeMember(withGroup(), 'g1', 'me'), 'MEMBER_IN_USE');
    expect(err.message).toBe("You can't remove the group owner.");
  });
});

describe('immutability', () => {
  it('actions never mutate their input', () => {
    const s0 = deepFreeze(emptyState());
    const s1 = deepFreeze(setProfile(s0, profile));
    const s2 = deepFreeze(createGroup(s1, { name: 'Flat', type: 'home', currency: 'QAR' }, 'g1', 1000));
    const s3 = deepFreeze(addMember(s2, 'g1', 'Sara', 'p2', 2000));
    const s4 = removeMember(s3, 'g1', 'p2');
    const s5 = setProfile(s1, { ...profile, name: 'Khalid A' });
    expect(s0.profile).toBeNull();
    expect(s1.groups).toHaveLength(0);
    expect(getGroup(s2, 'g1').members).toHaveLength(1);
    expect(getGroup(s3, 'g1').members).toHaveLength(2);
    expect(getGroup(s4, 'g1').members).toHaveLength(1);
    expect(s1.profile?.name).toBe('Khalid');
    expect(s5.profile?.name).toBe('Khalid A');
  });
});
