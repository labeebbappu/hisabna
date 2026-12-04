import { describe, expect, it } from 'vitest';
import {
  deleteEntry,
  deletedEntries,
  getEntry,
  groupNets,
  homeSummary,
  liveEntries,
  personStatement,
  restoreEntry,
  statementPeople,
} from '../src/index.js';
import { KATARA, ME, OMAR, SARA, VILLA, villa, villaAndKatara } from './fixtures.js';
import { expectAppError } from './helpers.js';

describe('deleteEntry and restoreEntry', () => {
  it('sets deletedAt and appends deleted, keeping an added line for an old entry without history', () => {
    const s = deleteEntry(villa(), 'e-karahi', 9000);
    expect(getEntry(s, 'e-karahi')).toMatchObject({
      deletedAt: 9000,
      history: [
        { at: 2000, kind: 'added' },
        { at: 9000, kind: 'deleted' },
      ],
    });
  });

  it('a second delete changes nothing', () => {
    const once = deleteEntry(villa(), 'e-karahi', 9000);
    expect(deleteEntry(once, 'e-karahi', 9500)).toBe(once);
  });

  it('restore clears deletedAt and appends restored', () => {
    const s = restoreEntry(deleteEntry(villa(), 'e-karahi', 9000), 'e-karahi', 9100);
    const e = getEntry(s, 'e-karahi');
    expect('deletedAt' in e).toBe(false);
    expect(e.history?.map((h) => [h.at, h.kind])).toEqual([
      [2000, 'added'],
      [9000, 'deleted'],
      [9100, 'restored'],
    ]);
  });

  it('restoring a live entry changes nothing', () => {
    const s = villa();
    expect(restoreEntry(s, 'e-karahi', 9000)).toBe(s);
  });

  it('restoring brings balances back exactly (T21)', () => {
    const before = groupNets(villa(), VILLA);
    const deleted = deleteEntry(villa(), 'e-karahi', 9000);
    expect(groupNets(deleted, VILLA)).not.toEqual(before);
    expect(groupNets(restoreEntry(deleted, 'e-karahi', 9100), VILLA)).toEqual(before);
  });

  it('an unknown id throws UNKNOWN_ENTRY', () => {
    expectAppError(() => deleteEntry(villa(), 'nope', 1), 'UNKNOWN_ENTRY');
    expectAppError(() => restoreEntry(villa(), 'nope', 1), 'UNKNOWN_ENTRY');
    expect(expectAppError(() => getEntry(villa(), 'nope'), 'UNKNOWN_ENTRY').message).toBe('This entry no longer exists.');
  });
});

describe('liveEntries and deletedEntries', () => {
  it('splits the group entries, deleted newest first', () => {
    let s = deleteEntry(villa(), 'e-karahi', 9000);
    s = deleteEntry(s, 'e-groceries', 9500);
    expect(liveEntries(s, VILLA).map((e) => e.id)).toEqual(['e-kahramaa']);
    expect(deletedEntries(s, VILLA).map((e) => e.id)).toEqual(['e-groceries', 'e-karahi']);
    expect(deletedEntries(s, KATARA)).toEqual([]);
  });
});

describe('deleted entries count nowhere', () => {
  it('groupNets ignores them', () => {
    const s = deleteEntry(villa(), 'e-karahi', 9000);
    // Without Karahi: Kahramaa 240 (Sara paid) and Groceries 90 (Omar paid), split three ways.
    expect(groupNets(s, VILLA)).toEqual(
      new Map([
        [ME, -11000n],
        [SARA, 13000n],
        [OMAR, -2000n],
      ]),
    );
  });

  it('a group whose entries are all deleted is active, not settled', () => {
    let s = villa();
    for (const id of ['e-karahi', 'e-kahramaa', 'e-groceries']) s = deleteEntry(s, id, 9000);
    const h = homeSummary(s);
    expect(h.settled).toEqual([]);
    expect(h.active.map((c) => c.group.id)).toEqual([VILLA]);
  });

  it('a delete, restore or edit moves the group up Home', () => {
    expect(homeSummary(villaAndKatara()).active.map((c) => c.group.id)).toEqual([KATARA, VILLA]);
    const s = deleteEntry(villaAndKatara(), 'e-karahi', 9000);
    expect(homeSummary(s).active.map((c) => [c.group.id, c.lastActivityAt])).toEqual([
      [VILLA, 9000],
      [KATARA, 5000],
    ]);
  });

  it('statements leave them out', () => {
    const s = deleteEntry(villa(), 'e-karahi', 9000);
    const st = personStatement(s, VILLA, OMAR);
    expect(st.rows.map((r) => r.title)).toEqual(['Kahramaa bill', 'Groceries']);
    expect(st.net).toBe(-2000n);
    expect(statementPeople(s, VILLA).map((p) => [p.id, p.net])).toEqual([
      [SARA, 13000n],
      [OMAR, -2000n],
    ]);
  });
});
