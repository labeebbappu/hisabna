import { describe, expect, it } from 'vitest';
import { deleteEntry, editExpense, entryDetail, entryDraft, recordPayment, restoreEntry } from '../src/index.js';
import { SARA, VILLA, villa } from './fixtures.js';
import { expectAppError } from './helpers.js';

describe('entryDetail', () => {
  it('describes an expense: title, split and one line per person in member order', () => {
    expect(entryDetail(villa(), 'e-karahi')).toEqual({
      kind: 'expense',
      title: 'Karahi dinner',
      total: 10000n,
      date: '2026-12-01',
      deleted: false,
      splitLabel: 'Split equally',
      lines: ['You paid QAR 100.00 and owe QAR 33.34', 'Sara owes QAR 33.33', 'Omar owes QAR 33.33'],
      history: [{ at: 2000, text: 'You added this expense' }],
      canEdit: true,
    });
  });

  it('describes a payment, which cannot be edited', () => {
    const s = recordPayment(villa(), { groupId: VILLA, from: SARA, to: 'me', amountText: '33.33', method: 'fawran' }, 'p1', 7000, '2026-12-03');
    expect(entryDetail(s, 'p1')).toMatchObject({
      kind: 'payment',
      title: 'Sara paid you QAR 33.33',
      splitLabel: null,
      lines: ['Recorded · Fawran'],
      history: [{ at: 7000, text: 'You recorded this payment' }],
      canEdit: false,
    });
  });

  it('lists the history newest first, one line per change of an edit', () => {
    let s = villa();
    s = editExpense(s, 'e-karahi', { ...entryDraft(s, 'e-karahi'), amountText: '120', description: 'Karahi' }, 8000);
    s = deleteEntry(s, 'e-karahi', 9000);
    s = restoreEntry(s, 'e-karahi', 9100);
    expect(entryDetail(s, 'e-karahi').history).toEqual([
      { at: 9100, text: 'You restored this expense' },
      { at: 9000, text: 'You deleted this expense' },
      { at: 8000, text: 'You changed the amount QAR 100.00 → QAR 120.00' },
      { at: 8000, text: 'You changed the description Karahi dinner → Karahi' },
      { at: 2000, text: 'You added this expense' },
    ]);
  });

  it('says who paid and the split in history', () => {
    let s = villa();
    s = editExpense(
      s,
      'e-karahi',
      { ...entryDraft(s, 'e-karahi'), paidBy: { mode: 'one', personId: SARA }, split: { method: 'exact', amounts: { me: '50', sara: '50' } } },
      8000,
    );
    expect(entryDetail(s, 'e-karahi').history.slice(0, 2).map((h) => h.text)).toEqual([
      'You changed who paid You → Sara',
      'You changed the split Equally · 3 people → Exact amounts: You 50.00, Sara 50.00',
    ]);
    expect(entryDetail(s, 'e-karahi').splitLabel).toBe('Exact amounts');
  });

  it('marks a deleted entry, which cannot be edited', () => {
    const d = entryDetail(deleteEntry(villa(), 'e-karahi', 9000), 'e-karahi');
    expect(d.deleted).toBe(true);
    expect(d.canEdit).toBe(false);
  });

  it('an unknown id throws UNKNOWN_ENTRY', () => {
    expectAppError(() => entryDetail(villa(), 'nope'), 'UNKNOWN_ENTRY');
  });
});
