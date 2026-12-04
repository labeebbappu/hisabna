import type { Statement } from '@hisabna/app-core';
import { formatDay, statementFileName, statementHtml } from '../src/statement/html';

const omar: Statement = {
  groupName: 'Villa 14 flatmates',
  currency: 'QAR',
  personName: 'Omar',
  net: -5333n,
  balanceLine: 'Omar owes QAR 53.33 in total',
  settle: [{ text: 'Omar pays Sara', amount: 5333n }],
  rows: [
    { kind: 'expense', date: '2026-12-01', title: 'Karahi dinner', paidBy: 'Khalid', total: 10000n, share: 3333n, effect: -3333n },
    { kind: 'expense', date: '2026-12-01', title: 'Kahramaa bill', paidBy: 'Sara', total: 24000n, share: 8000n, effect: -8000n },
    { kind: 'expense', date: '2026-12-01', title: 'Groceries', paidBy: 'Omar', total: 9000n, share: 3000n, effect: 6000n },
  ],
};

const madeOn = { madeOn: new Date(2026, 11, 4), locale: 'en-GB' };

test('the PDF says the balance, the settle lines and every row', () => {
  const html = statementHtml(omar, madeOn);
  for (const t of [
    'Hisabna statement',
    'Villa 14 flatmates',
    'Made on 4 Dec 2026',
    'Omar owes QAR 53.33 in total',
    'To settle',
    'Omar pays Sara',
    'QAR 53.33',
    'Debts are simplified: fewer payments, same totals.',
    'Activity',
    'Karahi dinner',
    'Their share',
    '↑ borrowed',
    '↓ lent',
    'Balance',
    'Hisabna records payments. Money moves in your bank app or Fawran.',
    'Sent from Hisabna',
  ]) {
    expect(html).toContain(t);
  }
});

test('payment rows use paid and received', () => {
  const paid = statementHtml(
    { ...omar, rows: [{ kind: 'payment', date: '2026-12-02', title: 'Omar paid Sara', paidBy: 'Omar', total: 5333n, share: null, effect: 5333n }] },
    madeOn,
  );
  expect(paid).toContain('↓ paid');
  const received = statementHtml(
    { ...omar, rows: [{ kind: 'payment', date: '2026-12-02', title: 'Omar paid Sara', paidBy: 'Omar', total: 5333n, share: null, effect: -5333n }] },
    madeOn,
  );
  expect(received).toContain('↑ received');
});

test('names and descriptions are escaped, never markup', () => {
  const html = statementHtml(
    { ...omar, personName: 'Tom & "Jerry" <b>', rows: [{ ...omar.rows[0]!, title: '<script>x</script>' }] },
    madeOn,
  );
  expect(html).toContain('Tom &amp; &quot;Jerry&quot; &lt;b&gt;');
  expect(html).toContain('&lt;script&gt;x&lt;/script&gt;');
  expect(html).not.toContain('<b>');
  expect(html).not.toContain('<script>');
});

test('text cells read in their own direction', () => {
  const html = statementHtml({ ...omar, personName: 'سارة', rows: [{ ...omar.rows[0]!, title: 'عشاء' }] }, madeOn);
  expect(html).toMatch(/<td[^>]*dir="auto"[^>]*>عشاء<\/td>/);
  expect(html).toMatch(/dir="auto"[^>]*>سارة</);
});

test('formatDay writes day, short month and year', () => {
  expect(formatDay('2026-12-04', 'en-GB')).toBe('4 Dec 2026');
});

test('the file name drops characters a file name cannot have', () => {
  expect(statementFileName('Flat 3/B: Doha', 'Sara')).toBe('Hisabna - Flat 3B Doha - Sara.pdf');
  expect(statementFileName('Villa 14 flatmates', 'Omar')).toBe('Hisabna - Villa 14 flatmates - Omar.pdf');
});
