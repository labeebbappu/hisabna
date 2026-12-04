import { describe, expect, it } from 'vitest';
import { formatPhone, isE164, normalizePhone } from '../src/index.js';
import { expectAppError } from './helpers.js';

describe('normalizePhone', () => {
  it('keeps an international number', () => expect(normalizePhone('+974 5555 1234', 'QA')).toBe('+97455551234'));
  it('adds the region country to a local number', () => expect(normalizePhone('5555 1234', 'QA')).toBe('+97455551234'));
  it('uses the given region', () => expect(normalizePhone('050 123 4567', 'AE')).toBe('+971501234567'));
  it('falls back to Qatar for a missing or unknown region', () => {
    expect(normalizePhone('5555 1234', null)).toBe('+97455551234');
    expect(normalizePhone('5555 1234', 'ZZ')).toBe('+97455551234');
  });
  it('ignores spaces, dashes, brackets and a 00 prefix', () => {
    expect(normalizePhone('00974 5555-1234', 'QA')).toBe('+97455551234');
    expect(normalizePhone('(5555) 1234', 'QA')).toBe('+97455551234');
  });
  it('drops a (0) written after the country code', () =>
    expect(normalizePhone('+974 (0) 5555 1234', 'QA')).toBe('+97455551234'));
  it('ignores direction marks copied with a number', () =>
    expect(normalizePhone('\u200E00974 5555 1234', 'US')).toBe('+97455551234'));
  it('rejects a number too long for its country', () => {
    expectAppError(() => normalizePhone('+974 5555 12345', 'QA'), 'BAD_PHONE');
  });
  it('reads Arabic-Indic digits', () => expect(normalizePhone('+٩٧٤ ٥٥٥٥ ١٢٣٤', 'QA')).toBe('+97455551234'));
  it('rejects text that is not a number', () => {
    const err = expectAppError(() => normalizePhone('call me', 'QA'), 'BAD_PHONE');
    expect(err.message).toBe("This phone number can't be read. Check it in your contacts.");
    expectAppError(() => normalizePhone('12', 'QA'), 'BAD_PHONE');
  });
});

describe('formatPhone', () => {
  it('shows the international format', () => expect(formatPhone('+97455551234')).toBe('+974 5555 1234'));
});

describe('isE164', () => {
  it('accepts E.164 only', () => {
    expect(isE164('+97455551234')).toBe(true);
    expect(isE164('97455551234')).toBe(false);
    expect(isE164('+974 5555 1234')).toBe(false);
  });
});
