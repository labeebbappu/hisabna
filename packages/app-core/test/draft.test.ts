import { describe, expect, it } from 'vitest';
import {
  addExpense,
  addMember,
  checkDraft,
  createGroup,
  emptyState,
  getGroup,
  newDraft,
  setProfile,
  everyoneSplit,
  payerChoice,
  toMultiplePayers,
} from '../src/index.js';
import type { AppState, ExpenseDraft, ExpenseEntry, Group } from '../src/index.js';
import type { CurrencyCode } from '@hisabna/money';
import { expectAppError } from './helpers.js';

const TODAY = '2026-12-03';

function setup(currency: CurrencyCode = 'QAR'): { s: AppState; group: Group } {
  let s = setProfile(emptyState(), { id: 'me', name: 'Khalid', defaultCurrency: currency, timeZone: 'Asia/Qatar' });
  s = createGroup(s, { name: 'Flat', type: 'home', currency }, 'g1', 1000);
  s = addMember(s, 'g1', 'Sara', 'sara', 2000);
  s = addMember(s, 'g1', 'Omar', 'omar', 3000);
  return { s, group: getGroup(s, 'g1') };
}

function draftOf(group: Group, patch: Partial<ExpenseDraft>): ExpenseDraft {
  return { ...newDraft(group, 'me', TODAY), description: 'Karahi dinner', ...patch };
}

describe('newDraft', () => {
  it('is paid by me, split equally between all members', () => {
    const { group } = setup();
    expect(newDraft(group, 'me', TODAY)).toEqual({
      amountText: '',
      description: '',
      paidBy: { mode: 'one', personId: 'me' },
      split: { method: 'equal', included: ['me', 'sara', 'omar'] },
      date: TODAY,
    });
  });

  it('lists members in join order', () => {
    const { group } = setup();
    const shuffled = { ...group, members: [...group.members].reverse() };
    const d = newDraft(shuffled, 'me', TODAY);
    expect(d.split).toEqual({ method: 'equal', included: ['me', 'sara', 'omar'] });
  });
});

describe('checkDraft: amount and description', () => {
  it('an empty amount has no total and no error, and cannot be saved', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '' }), group, 'me');
    expect(c.total).toBeNull();
    expect(c.amountError).toBeNull();
    expect(c.payers.footer).toBeNull();
    expect(c.split.preview).toBeNull();
    expect(c.shares).toBeNull();
    expect(c.canSave).toBe(false);
  });

  it('a zero amount has no total and cannot be saved', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '0.' }), group, 'me');
    expect(c.total).toBeNull();
    expect(c.amountError).toBeNull();
    expect(c.canSave).toBe(false);
  });

  it('accepts a trailing decimal point while typing', () => {
    const { group } = setup();
    expect(checkDraft(draftOf(group, { amountText: '12.' }), group, 'me').total).toBe(1200n);
  });

  it('rejects an amount above the maximum', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '10000000' }), group, 'me');
    expect(c.amountError).toBe('That amount is too large.');
    expect(c.canSave).toBe(false);
  });

  it('requires a description', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '100', description: '   ' }), group, 'me');
    expect(c.descriptionError).toBe('Add a description.');
    expect(c.canSave).toBe(false);
    expect(c.shares).toBeNull();
  });

  it('limits the description to 80 characters', () => {
    const { group } = setup();
    const ok = checkDraft(draftOf(group, { amountText: '100', description: ` ${'a'.repeat(80)} ` }), group, 'me');
    expect(ok.descriptionError).toBeNull();
    const long = checkDraft(draftOf(group, { amountText: '100', description: 'a'.repeat(81) }), group, 'me');
    expect(long.descriptionError).toBe('Use 80 characters or fewer.');
    expect(long.canSave).toBe(false);
  });
});

describe('checkDraft: equal split', () => {
  it('T09: QAR 100.00 paid by You over 3 gives You the extra unit', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '100.00' }), group, 'me');
    expect(c.total).toBe(10000n);
    expect(c.split.label).toBe('Split equally · 3 people');
    expect(c.split.preview).toEqual([
      { personId: 'me', owed: 3334n },
      { personId: 'sara', owed: 3333n },
      { personId: 'omar', owed: 3333n },
    ]);
    expect(c.shares).toEqual([
      { personId: 'me', paid: 10000n, owed: 3334n },
      { personId: 'sara', paid: 0n, owed: 3333n },
      { personId: 'omar', paid: 0n, owed: 3333n },
    ]);
    expect(c.canSave).toBe(true);
  });

  it('T10: KWD 1 over 3 gives 334/333/333', () => {
    const { group } = setup('KWD');
    const c = checkDraft(draftOf(group, { amountText: '1' }), group, 'me');
    expect(c.shares?.map((x) => x.owed)).toEqual([334n, 333n, 333n]);
    expect(c.canSave).toBe(true);
  });

  it('a payer outside the split pays but owes nothing', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, {
        amountText: '100',
        paidBy: { mode: 'one', personId: 'sara' },
        split: { method: 'equal', included: ['omar', 'me'] },
      }),
      group,
      'me',
    );
    expect(c.split.label).toBe('Split equally · 2 people');
    expect(c.shares).toEqual([
      { personId: 'me', paid: 0n, owed: 5000n },
      { personId: 'omar', paid: 0n, owed: 5000n },
      { personId: 'sara', paid: 10000n, owed: 0n },
    ]);
    expect(c.canSave).toBe(true);
  });

  it('needs at least one person', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '100', split: { method: 'equal', included: [] } }), group, 'me');
    expect(c.split.error).toBe('Choose at least one person.');
    expect(c.split.preview).toBeNull();
    expect(c.canSave).toBe(false);
  });

  it('labels one person in the singular', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '100', split: { method: 'equal', included: ['sara'] } }), group, 'me');
    expect(c.split.label).toBe('Split equally · 1 person');
    expect(c.canSave).toBe(true);
  });

  it('T17: only You included and You paid', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '100', split: { method: 'equal', included: ['me'] } }), group, 'me');
    expect(c.involvementError).toBe("This expense only involves you, so it doesn't change any balance.");
    expect(c.shares).toBeNull();
    expect(c.canSave).toBe(false);
  });

  it('T17: names another person who paid only for themselves', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, {
        amountText: '100',
        paidBy: { mode: 'one', personId: 'omar' },
        split: { method: 'equal', included: ['omar'] },
      }),
      group,
      'me',
    );
    expect(c.involvementError).toBe("This expense only involves Omar, so it doesn't change any balance.");
    expect(c.canSave).toBe(false);
  });
});

describe('checkDraft: multiple payers', () => {
  it('T12: payments short of the total', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', paidBy: { mode: 'multiple', amounts: { me: '60.00', sara: '10.00', omar: '' } } }),
      group,
      'me',
    );
    expect(c.payers.error).toBe('You are QAR 30.00 short.');
    expect(c.payers.footer).toBe('QAR 70.00 of QAR 100.00 — QAR 30.00 left');
    expect(c.canSave).toBe(false);
  });

  it('payments over the total', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', paidBy: { mode: 'multiple', amounts: { me: '60', sara: '50' } } }),
      group,
      'me',
    );
    expect(c.payers.error).toBe('You are QAR 10.00 over.');
    expect(c.payers.footer).toBe('QAR 110.00 of QAR 100.00 — QAR 10.00 over');
    expect(c.canSave).toBe(false);
  });

  it('payments that add up save, with the remainder going to the largest payer', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', paidBy: { mode: 'multiple', amounts: { me: '40', sara: '60', omar: '0.00' } } }),
      group,
      'me',
    );
    expect(c.payers.error).toBeNull();
    expect(c.payers.footer).toBe('QAR 100.00 of QAR 100.00 — QAR 0.00 left');
    expect(c.shares).toEqual([
      { personId: 'me', paid: 4000n, owed: 3333n },
      { personId: 'sara', paid: 6000n, owed: 3334n },
      { personId: 'omar', paid: 0n, owed: 3333n },
    ]);
    expect(c.canSave).toBe(true);
  });

  it('has no footer without a total', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { paidBy: { mode: 'multiple', amounts: { me: '60' } } }), group, 'me');
    expect(c.payers.footer).toBeNull();
    expect(c.payers.error).toBeNull();
  });

  it('rejects an unreadable payer amount', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', paidBy: { mode: 'multiple', amounts: { me: '1.234', sara: '60' } } }),
      group,
      'me',
    );
    expect(c.payers.error).toBe('Check the amounts.');
    expect(c.canSave).toBe(false);
  });
});

describe('checkDraft: exact split', () => {
  it('T13: amounts short of the total', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', split: { method: 'exact', amounts: { me: '30.00', sara: '35.00', omar: '15.00' } } }),
      group,
      'me',
    );
    expect(c.split.label).toBe('Split unequally');
    expect(c.split.error).toBe('QAR 20.00 left to assign.');
    expect(c.split.footer).toBe('QAR 80.00 of QAR 100.00 — QAR 20.00 left');
    expect(c.canSave).toBe(false);
  });

  it('amounts over the total', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', split: { method: 'exact', amounts: { me: '50', sara: '60' } } }),
      group,
      'me',
    );
    expect(c.split.error).toBe('QAR 10.00 too much.');
    expect(c.split.footer).toBe('QAR 110.00 of QAR 100.00 — QAR 10.00 over');
    expect(c.canSave).toBe(false);
  });

  it('amounts that add up save', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', split: { method: 'exact', amounts: { me: '40', sara: '35', omar: '25' } } }),
      group,
      'me',
    );
    expect(c.split.error).toBeNull();
    expect(c.split.preview).toEqual([
      { personId: 'me', owed: 4000n },
      { personId: 'sara', owed: 3500n },
      { personId: 'omar', owed: 2500n },
    ]);
    expect(c.shares).toEqual([
      { personId: 'me', paid: 10000n, owed: 4000n },
      { personId: 'sara', paid: 0n, owed: 3500n },
      { personId: 'omar', paid: 0n, owed: 2500n },
    ]);
    expect(c.canSave).toBe(true);
  });

  it('rejects an unreadable amount', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', split: { method: 'exact', amounts: { me: 'abc', sara: '100' } } }),
      group,
      'me',
    );
    expect(c.split.error).toBe('Check the amounts.');
    expect(c.canSave).toBe(false);
  });
});

describe('everyoneSplit', () => {
  it('re-splits a subset equally between every member, in join order', () => {
    const { group } = setup();
    const d = everyoneSplit(draftOf(group, { split: { method: 'equal', included: ['sara'] } }), group);
    expect(d.split).toEqual({ method: 'equal', included: ['me', 'sara', 'omar'] });
    expect(everyoneSplit(d, group)).toBe(d);
  });

  it('turns an exact split into an equal one over everyone', () => {
    const { group } = setup();
    const d = everyoneSplit(draftOf(group, { split: { method: 'exact', amounts: { me: '1', sara: '2' } } }), group);
    expect(d.split).toEqual({ method: 'equal', included: ['me', 'sara', 'omar'] });
  });

  it('saves splitWith as every member', () => {
    const { s, group } = setup();
    const d = everyoneSplit(draftOf(group, { amountText: '90', split: { method: 'equal', included: ['me', 'sara'] } }), group);
    const after = addExpense(s, 'g1', d, 'e1', 5000);
    expect((after.entries[0] as ExpenseEntry).splitWith).toEqual(['me', 'sara', 'omar']);
  });
});

describe('payerChoice', () => {
  it('is you, other or multiple', () => {
    expect(payerChoice({ mode: 'one', personId: 'me' }, 'me')).toBe('you');
    expect(payerChoice({ mode: 'one', personId: 'sara' }, 'me')).toBe('other');
    expect(payerChoice({ mode: 'multiple', amounts: {} }, 'me')).toBe('multiple');
  });
});

describe('toMultiplePayers', () => {
  it('starts the current payer with the whole amount', () => {
    const { group } = setup();
    const d = toMultiplePayers(draftOf(group, { amountText: '200', paidBy: { mode: 'one', personId: 'sara' } }));
    expect(d.paidBy).toEqual({ mode: 'multiple', amounts: { sara: '200' } });
  });

  it('leaves a multiple draft unchanged', () => {
    const { group } = setup();
    const d = draftOf(group, { paidBy: { mode: 'multiple', amounts: { me: '50' } } });
    expect(toMultiplePayers(d)).toBe(d);
  });
});

describe('addExpense', () => {
  it('is idempotent on id: a second call with the same id changes nothing', () => {
    const { s, group } = setup();
    const draft = draftOf(group, { amountText: '100', description: 'Karahi dinner' });
    const once = addExpense(s, 'g1', draft, 'e1', 5000);
    const twice = addExpense(once, 'g1', draft, 'e1', 6000);
    expect(twice).toBe(once);
    expect(twice.entries).toHaveLength(1);
  });

  it('throws INVALID_DRAFT for a draft that cannot be saved', () => {
    const { s, group } = setup();
    expectAppError(() => addExpense(s, 'g1', draftOf(group, { amountText: '' }), 'e1', 5000), 'INVALID_DRAFT');
  });

  it('appends one expense whose shares sum to the total', () => {
    const { s, group } = setup();
    const next = addExpense(s, 'g1', draftOf(group, { amountText: '100', description: ' Karahi dinner ' }), 'e1', 5000);
    expect(next.entries).toHaveLength(1);
    const e = next.entries[0] as ExpenseEntry;
    expect(e).toMatchObject({
      kind: 'expense',
      id: 'e1',
      groupId: 'g1',
      total: 10000n,
      date: TODAY,
      createdAt: 5000,
      description: 'Karahi dinner',
      splitMethod: 'equal',
    });
    expect(e.shares.reduce((a, x) => a + x.owed, 0n)).toBe(10000n);
    expect(e.shares.reduce((a, x) => a + x.paid, 0n)).toBe(10000n);
    expect(s.entries).toHaveLength(0);
  });
});

describe('checkDraft split.roundingNote', () => {
  it('names the payer when the only payer is in the split', () => {
    const { group } = setup();
    const c = checkDraft(draftOf(group, { amountText: '100' }), group, 'me');
    expect(c.split.roundingNote).toBe("100.00 doesn't divide evenly by 3. The extra 0.01 goes to the person who paid.");
  });

  it('gives it to the first people when no payer is in the split', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, {
        amountText: '100.01',
        paidBy: { mode: 'one', personId: 'sara' },
        split: { method: 'equal', included: ['me', 'omar'] },
      }),
      group,
      'me',
    );
    expect(c.split.roundingNote).toBe(
      "100.01 doesn't divide evenly by 2. The extra 0.01 goes to the first people in the group, 0.01 each.",
    );
  });

  it('says the largest payer with several payers', () => {
    const { group } = setup();
    const c = checkDraft(
      draftOf(group, { amountText: '100', paidBy: { mode: 'multiple', amounts: { me: '60', sara: '40' } } }),
      group,
      'me',
    );
    expect(c.split.roundingNote).toBe(
      "100.00 doesn't divide evenly by 3. The extra 0.01 goes to the person who paid the most.",
    );
  });

  it('uses the currency minor unit (KWD)', () => {
    const { group } = setup('KWD');
    const c = checkDraft(
      draftOf(group, {
        amountText: '1.001',
        paidBy: { mode: 'one', personId: 'sara' },
        split: { method: 'equal', included: ['me', 'omar'] },
      }),
      group,
      'me',
    );
    expect(c.split.roundingNote).toBe(
      "1.001 doesn't divide evenly by 2. The extra 0.001 goes to the first people in the group, 0.001 each.",
    );
  });

  it('is null for an even split, no total, nobody included, or Exact', () => {
    const { group } = setup();
    expect(checkDraft(draftOf(group, { amountText: '90' }), group, 'me').split.roundingNote).toBeNull();
    expect(checkDraft(draftOf(group, { amountText: '' }), group, 'me').split.roundingNote).toBeNull();
    expect(
      checkDraft(draftOf(group, { amountText: '100', split: { method: 'equal', included: [] } }), group, 'me').split
        .roundingNote,
    ).toBeNull();
    expect(
      checkDraft(
        draftOf(group, { amountText: '100', split: { method: 'exact', amounts: { me: '40', sara: '35', omar: '25' } } }),
        group,
        'me',
      ).split.roundingNote,
    ).toBeNull();
  });
});

describe('addExpense history and split people', () => {
  it('starts the history and keeps the Equal people, even those whose share is 0', () => {
    const { s, group } = setup();
    const draft = draftOf(group, {
      amountText: '0.01',
      paidBy: { mode: 'one', personId: 'omar' },
      split: { method: 'equal', included: ['me', 'sara'] },
    });
    const entry = addExpense(s, 'g1', draft, 'e1', 5000).entries[0] as ExpenseEntry;
    expect(entry.history).toEqual([{ at: 5000, kind: 'added' }]);
    expect(entry.splitWith).toEqual(['me', 'sara']);
    // No payer is in the split, so the one unit goes to the first member; Sara owes 0 and her row is dropped.
    expect(entry.shares).toEqual([
      { personId: 'me', paid: 0n, owed: 1n },
      { personId: 'omar', paid: 1n, owed: 0n },
    ]);
  });

  it('keeps splitWith in member order whatever order the draft lists them', () => {
    const { s, group } = setup();
    const draft = draftOf(group, { amountText: '30', split: { method: 'equal', included: ['omar', 'me'] } });
    const entry = addExpense(s, 'g1', draft, 'e1', 5000).entries[0] as ExpenseEntry;
    expect(entry.splitWith).toEqual(['me', 'omar']);
  });

  it('has no splitWith for Exact amounts', () => {
    const { s, group } = setup();
    const draft = draftOf(group, { amountText: '100', split: { method: 'exact', amounts: { me: '60', sara: '40' } } });
    const entry = addExpense(s, 'g1', draft, 'e1', 5000).entries[0] as ExpenseEntry;
    expect('splitWith' in entry).toBe(false);
    expect(entry.history).toEqual([{ at: 5000, kind: 'added' }]);
  });
});
