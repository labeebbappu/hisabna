import { describe, expect, it } from 'vitest';
import {
  addExpense,
  addMember,
  createGroup,
  deleteEntry,
  deserialize,
  editChanges,
  editExpense,
  editPreview,
  emptyState,
  entryDraft,
  getEntry,
  getGroup,
  newDraft,
  recordPayment,
  removeMember,
  serialize,
  setProfile,
  shareSentence,
} from '../src/index.js';
import type { AppState, ExpenseDraft, ExpenseEntry } from '../src/index.js';
import { expectAppError } from './helpers.js';

const TODAY = '2026-12-03';

function base(): AppState {
  let s = setProfile(emptyState(), { id: 'me', name: 'Khalid', defaultCurrency: 'QAR', timeZone: 'Asia/Qatar' });
  s = createGroup(s, { name: 'Flat', type: 'home', currency: 'QAR' }, 'g1', 1000);
  s = addMember(s, 'g1', 'Sara', 'sara', 2000);
  s = addMember(s, 'g1', 'Omar', 'omar', 3000);
  return s;
}

function add(patch: Partial<ExpenseDraft>, s: AppState = base()): AppState {
  const draft = { ...newDraft(getGroup(s, 'g1'), 'me', TODAY), description: 'Groceries', amountText: '100', ...patch };
  return addExpense(s, 'g1', draft, 'e1', 5000);
}

const expense = (s: AppState) => getEntry(s, 'e1') as ExpenseEntry;

describe('round trip: save → entryDraft → editExpense changes nothing', () => {
  const cases: [string, Partial<ExpenseDraft>][] = [
    ['QAR 100.00 equally three ways, paid by You', {}],
    ['QAR 0.01 equally You and Sara, paid by Omar', {
      amountText: '0.01',
      paidBy: { mode: 'one', personId: 'omar' },
      split: { method: 'equal', included: ['me', 'sara'] },
    }],
    ['Exact Sara 40.00, You 60.00', { split: { method: 'exact', amounts: { me: '60', sara: '40' } } }],
    ['Sara 60.00 and You 40.00 paid', { paidBy: { mode: 'multiple', amounts: { sara: '60', me: '40' } } }],
    ['Omar paid, split between You and Sara', {
      paidBy: { mode: 'one', personId: 'omar' },
      split: { method: 'equal', included: ['me', 'sara'] },
    }],
  ];
  for (const [name, patch] of cases) {
    it(name, () => {
      const s = add(patch);
      expect(editChanges(s, 'e1', entryDraft(s, 'e1'))).toEqual([]);
      expect(editExpense(s, 'e1', entryDraft(s, 'e1'), 9000)).toBe(s);
    });
  }
});

describe('entryDraft', () => {
  it('rebuilds the fields', () => {
    const s = add({ paidBy: { mode: 'multiple', amounts: { sara: '60', me: '40' } } });
    expect(entryDraft(s, 'e1')).toEqual({
      amountText: '100.00',
      description: 'Groceries',
      paidBy: { mode: 'multiple', amounts: { me: '40.00', sara: '60.00' } },
      split: { method: 'equal', included: ['me', 'sara', 'omar'] },
      date: TODAY,
    });
  });

  it('keeps the original split people after someone joins', () => {
    const s = addMember(add({}), 'g1', 'Noor', 'noor', 6000);
    expect(entryDraft(s, 'e1').split).toEqual({ method: 'equal', included: ['me', 'sara', 'omar'] });
  });

  it('rebuilds an old expense without splitWith from the people who owe', () => {
    const s = add({ split: { method: 'equal', included: ['me', 'sara'] }, paidBy: { mode: 'one', personId: 'omar' } });
    const old: ExpenseEntry = { ...expense(s) };
    delete old.splitWith;
    const oldState = { ...s, entries: [old] };
    expect(entryDraft(oldState, 'e1').split).toEqual({ method: 'equal', included: ['me', 'sara'] });
  });

  it('rebuilds Exact amounts', () => {
    const s = add({ split: { method: 'exact', amounts: { me: '60', sara: '40' } } });
    expect(entryDraft(s, 'e1').split).toEqual({ method: 'exact', amounts: { me: '60.00', sara: '40.00' } });
  });

  it('refuses payments, deleted expenses and unknown ids', () => {
    let s = add({});
    s = recordPayment(s, { groupId: 'g1', from: 'sara', to: 'me', amountText: '10', method: 'cash' }, 'p1', 6000, TODAY);
    expect(expectAppError(() => entryDraft(s, 'p1'), 'CANT_EDIT').message).toBe(
      'Only expenses that are not deleted can be edited.',
    );
    expectAppError(() => entryDraft(deleteEntry(s, 'e1', 7000), 'e1'), 'CANT_EDIT');
    expectAppError(() => entryDraft(s, 'nope'), 'UNKNOWN_ENTRY');
  });
});

describe('editChanges and editExpense', () => {
  it('"100" and trailing spaces are no change', () => {
    const s = add({});
    const d = { ...entryDraft(s, 'e1'), amountText: '100', description: 'Groceries  ' };
    expect(editChanges(s, 'e1', d)).toEqual([]);
  });

  it('records an amount change and keeps id, createdAt and date', () => {
    const s = add({});
    const next = editExpense(s, 'e1', { ...entryDraft(s, 'e1'), amountText: '120' }, 9000);
    const e = expense(next);
    expect(e.total).toBe(12000n);
    expect(e).toMatchObject({ id: 'e1', createdAt: 5000, date: TODAY, kind: 'expense' });
    expect(e.history?.at(-1)).toEqual({
      at: 9000,
      kind: 'edited',
      changes: [{ field: 'amount', from: 'QAR 100.00', to: 'QAR 120.00' }],
    });
    expect(e.history).toHaveLength(2);
  });

  it('records description, payer and split changes in that order', () => {
    const s = add({});
    const d: ExpenseDraft = {
      ...entryDraft(s, 'e1'),
      description: 'Groceries and water',
      paidBy: { mode: 'multiple', amounts: { sara: '60', me: '40' } },
      split: { method: 'equal', included: ['me', 'sara'] },
    };
    expect(editChanges(s, 'e1', d)).toEqual([
      { field: 'description', from: 'Groceries', to: 'Groceries and water' },
      { field: 'paidBy', from: 'You', to: 'You 40.00, Sara 60.00' },
      { field: 'split', from: 'Equally · 3 people', to: 'Equally · 2 people' },
    ]);
  });

  it('a method switch with the same money is a split change', () => {
    const s = add({ amountText: '90' });
    const d: ExpenseDraft = { ...entryDraft(s, 'e1'), split: { method: 'exact', amounts: { me: '30', sara: '30', omar: '30' } } };
    expect(editChanges(s, 'e1', d)).toEqual([
      { field: 'split', from: 'Equally · 3 people', to: 'Exact amounts: You 30.00, Sara 30.00, Omar 30.00' },
    ]);
    const e = expense(editExpense(s, 'e1', d, 9000));
    expect(e.splitMethod).toBe('exact');
    expect('splitWith' in e).toBe(false);
  });

  it('says "1 person" for one', () => {
    const s = add({ paidBy: { mode: 'one', personId: 'sara' }, split: { method: 'equal', included: ['me'] } });
    const d: ExpenseDraft = { ...entryDraft(s, 'e1'), split: { method: 'equal', included: ['me', 'omar'] } };
    expect(editChanges(s, 'e1', d)).toEqual([{ field: 'split', from: 'Equally · 1 person', to: 'Equally · 2 people' }]);
  });

  it('rejects an invalid draft with the same message as adding', () => {
    const s = add({});
    const err = expectAppError(() => editExpense(s, 'e1', { ...entryDraft(s, 'e1'), description: ' ' }, 9000), 'INVALID_DRAFT');
    expect(err.message).toBe('Add a description.');
    expect(editChanges(s, 'e1', { ...entryDraft(s, 'e1'), description: ' ' })).toEqual([]);
  });

  it('refuses a payment or a deleted expense', () => {
    const s = add({});
    const d = entryDraft(s, 'e1');
    expectAppError(() => editExpense(deleteEntry(s, 'e1', 7000), 'e1', d, 9000), 'CANT_EDIT');
    const withPay = recordPayment(s, { groupId: 'g1', from: 'sara', to: 'me', amountText: '10', method: 'cash' }, 'p1', 6000, TODAY);
    expectAppError(() => editExpense(withPay, 'p1', d, 9000), 'CANT_EDIT');
  });
});

describe('shareSentence', () => {
  const s = base();
  const g = getGroup(s, 'g1');
  it('says what each person paid and owes', () => {
    expect(shareSentence(g, 'me', 'me', { personId: 'me', paid: 10000n, owed: 3334n })).toBe(
      'You paid QAR 100.00 and owe QAR 33.34',
    );
    expect(shareSentence(g, 'me', 'sara', { personId: 'sara', paid: 24000n, owed: 8000n })).toBe(
      'Sara paid QAR 240.00 and owes QAR 80.00',
    );
    expect(shareSentence(g, 'me', 'sara', { personId: 'sara', paid: 24000n, owed: 0n })).toBe('Sara paid QAR 240.00');
    expect(shareSentence(g, 'me', 'sara', { personId: 'sara', paid: 0n, owed: 3333n })).toBe('Sara owes QAR 33.33');
    expect(shareSentence(g, 'me', 'me', { personId: 'me', paid: 0n, owed: 3333n })).toBe('You owe QAR 33.33');
    expect(shareSentence(g, 'me', 'omar', undefined)).toBe('Omar is not in this expense');
    expect(shareSentence(g, 'me', 'me', undefined)).toBe('You are not in this expense');
  });
});

describe('editPreview', () => {
  it('shows old and new lines for everyone whose money changed', () => {
    const s = add({});
    expect(editPreview(s, 'e1', { ...entryDraft(s, 'e1'), amountText: '120' })).toEqual([
      { personId: 'me', from: 'You paid QAR 100.00 and owe QAR 33.34', to: 'You paid QAR 120.00 and owe QAR 40.00' },
      { personId: 'sara', from: 'Sara owes QAR 33.33', to: 'Sara owes QAR 40.00' },
      { personId: 'omar', from: 'Omar owes QAR 33.33', to: 'Omar owes QAR 40.00' },
    ]);
  });

  it('names a person who leaves', () => {
    const s = add({});
    const d: ExpenseDraft = { ...entryDraft(s, 'e1'), split: { method: 'equal', included: ['me', 'sara'] } };
    expect(editPreview(s, 'e1', d)).toEqual([
      { personId: 'me', from: 'You paid QAR 100.00 and owe QAR 33.34', to: 'You paid QAR 100.00 and owe QAR 50.00' },
      { personId: 'sara', from: 'Sara owes QAR 33.33', to: 'Sara owes QAR 50.00' },
      { personId: 'omar', from: 'Omar owes QAR 33.33', to: 'Omar is not in this expense' },
    ]);
  });

  it('is empty when nothing changed or the draft is invalid', () => {
    const s = add({});
    expect(editPreview(s, 'e1', entryDraft(s, 'e1'))).toEqual([]);
    expect(editPreview(s, 'e1', { ...entryDraft(s, 'e1'), amountText: '' })).toEqual([]);
  });
});

describe('review fixes', () => {
  it('a member who is only in splitWith cannot be removed, so saved state still loads', () => {
    const s = add({ amountText: '0.01', split: { method: 'equal', included: ['sara', 'omar'] } });
    expect(expense(s).splitWith).toEqual(['sara', 'omar']);
    expect(expense(s).shares.some((x) => x.personId === 'omar')).toBe(false);
    expectAppError(() => removeMember(s, 'g1', 'omar'), 'MEMBER_IN_USE');
    expect(deserialize(serialize(s))).toEqual(s);
  });

  it('swapping who is in an Equal split, same headcount, is a change that can be saved', () => {
    const s = add({ split: { method: 'equal', included: ['me', 'sara'] } });
    const d: ExpenseDraft = { ...entryDraft(s, 'e1'), split: { method: 'equal', included: ['me', 'omar'] } };
    expect(editChanges(s, 'e1', d)).toEqual([
      { field: 'split', from: 'Equally: You, Sara', to: 'Equally: You, Omar' },
    ]);
    const e = expense(editExpense(s, 'e1', d, 9000));
    expect(e.splitWith).toEqual(['me', 'omar']);
    expect(e.shares.find((x) => x.personId === 'omar')?.owed).toBe(5000n);
  });
});

describe('removing a member who is only in deleted entries', () => {
  it('says the entry is deleted', () => {
    const s = deleteEntry(add({}), 'e1', 7000);
    expect(expectAppError(() => removeMember(s, 'g1', 'omar'), 'MEMBER_IN_USE').message).toBe(
      'Omar is part of a deleted entry, so they can\'t be removed. Deleted entries can be restored.',
    );
  });
});
