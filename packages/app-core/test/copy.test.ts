import { describe, expect, it } from 'vitest';
import { formatMoney, personName } from '../src/index.js';
import type { Group } from '../src/index.js';

describe('formatMoney', () => {
  it('prefixes the currency code and uses the currency decimals', () => {
    expect(formatMoney(4334n, 'QAR')).toBe('QAR 43.34');
    expect(formatMoney(1000n, 'KWD')).toBe('KWD 1.000');
  });

  it('drops the sign: direction is shown by words, not a minus', () => {
    expect(formatMoney(-4334n, 'QAR')).toBe('QAR 43.34');
  });
});

describe('personName', () => {
  const group: Group = {
    id: 'g1',
    name: 'Flat',
    type: 'home',
    currency: 'QAR',
    createdAt: 1,
    members: [
      { id: 'me', name: 'Khalid', isOwner: true, isPlaceholder: false, joinedAt: 1 },
      { id: 'p2', name: 'Sara', isOwner: false, isPlaceholder: true, joinedAt: 2 },
    ],
  };

  it('says "You" for me', () => {
    expect(personName(group, 'me', 'me')).toBe('You');
  });

  it('uses the member name for others', () => {
    expect(personName(group, 'p2', 'me')).toBe('Sara');
  });
});
