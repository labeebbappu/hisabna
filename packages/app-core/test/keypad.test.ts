import { describe, expect, it } from 'vitest';
import { applyKey } from '../src/index.js';

describe('applyKey', () => {
  it('appends digits', () => {
    expect(applyKey('', '1', 'QAR')).toBe('1');
    expect(applyKey('12', '3', 'QAR')).toBe('123');
    expect(applyKey('1.2', '3', 'QAR')).toBe('1.23');
  });

  it('replaces a lone leading zero', () => {
    expect(applyKey('0', '5', 'QAR')).toBe('5');
    expect(applyKey('0', '0', 'QAR')).toBe('0');
  });

  it('starts a decimal with 0.', () => {
    expect(applyKey('', '.', 'QAR')).toBe('0.');
    expect(applyKey('12', '.', 'QAR')).toBe('12.');
  });

  it('ignores a second decimal point', () => {
    expect(applyKey('1.2', '.', 'QAR')).toBe('1.2');
  });

  it('ignores a decimal point in a currency without decimals', () => {
    expect(applyKey('12', '.', 'JPY')).toBe('12');
  });

  it('ignores a digit past the currency decimals', () => {
    expect(applyKey('1.23', '4', 'QAR')).toBe('1.23');
    expect(applyKey('1.234', '5', 'KWD')).toBe('1.234');
    expect(applyKey('1.23', '4', 'KWD')).toBe('1.234');
  });

  it('ignores a digit that would exceed the maximum', () => {
    expect(applyKey('9999999', '0', 'QAR')).toBe('9999999');
    expect(applyKey('9999999.', '1', 'QAR')).toBe('9999999.');
    expect(applyKey('9999999.', '0', 'QAR')).toBe('9999999.0');
    expect(applyKey('999999', '9', 'JPY')).toBe('9999999');
    expect(applyKey('9999999', '9', 'JPY')).toBe('9999999');
  });

  it('back drops one character', () => {
    expect(applyKey('1.23', 'back', 'QAR')).toBe('1.2');
    expect(applyKey('1.', 'back', 'QAR')).toBe('1');
    expect(applyKey('', 'back', 'QAR')).toBe('');
  });
});
