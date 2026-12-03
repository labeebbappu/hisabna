import { describe, expect, it } from 'vitest';
import { parseAmountField } from '../src/index.js';

const ok = (minor: bigint) => ({ ok: true, minor });

describe('parseAmountField', () => {
  it('reads plain amounts', () => {
    expect(parseAmountField('12.5', 'QAR')).toEqual(ok(1250n));
    expect(parseAmountField(' 100 ', 'QAR')).toEqual(ok(10000n));
  });

  it('treats empty, zero and a lone separator as nothing yet', () => {
    expect(parseAmountField('', 'QAR')).toEqual(ok(0n));
    expect(parseAmountField('0', 'QAR')).toEqual(ok(0n));
    expect(parseAmountField('0.00', 'QAR')).toEqual(ok(0n));
    expect(parseAmountField('.', 'QAR')).toEqual(ok(0n));
    expect(parseAmountField(',', 'QAR')).toEqual(ok(0n));
  });

  it('reads a leading decimal point', () => {
    expect(parseAmountField('.5', 'QAR')).toEqual(ok(50n));
    expect(parseAmountField(',75', 'QAR')).toEqual(ok(75n));
  });

  it('reads a comma or Arabic decimal separator as the decimal point', () => {
    expect(parseAmountField('12,5', 'QAR')).toEqual(ok(1250n));
    expect(parseAmountField('12٫5', 'QAR')).toEqual(ok(1250n));
  });

  it('treats any trailing separator as still typing', () => {
    expect(parseAmountField('12.', 'QAR')).toEqual(ok(1200n));
    expect(parseAmountField('12,', 'QAR')).toEqual(ok(1200n));
    expect(parseAmountField('12٫', 'QAR')).toEqual(ok(1200n));
    expect(parseAmountField('١٢٫', 'QAR')).toEqual(ok(1200n));
  });

  it('reads Arabic-Indic and extended Arabic-Indic digits', () => {
    expect(parseAmountField('١٢٫٥', 'QAR')).toEqual(ok(1250n));
    expect(parseAmountField('۱۲', 'QAR')).toEqual(ok(1200n));
  });

  it('rejects too many decimals', () => {
    expect(parseAmountField('1.234', 'QAR')).toEqual({ ok: false, code: 'TOO_MANY_DECIMALS' });
    expect(parseAmountField('1,234', 'QAR')).toEqual({ ok: false, code: 'TOO_MANY_DECIMALS' });
  });

  it('rejects thousands-style input with more than one separator', () => {
    expect(parseAmountField('1,234.5', 'QAR')).toEqual({ ok: false, code: 'INVALID_AMOUNT' });
    expect(parseAmountField('1.234,5', 'QAR')).toEqual({ ok: false, code: 'INVALID_AMOUNT' });
    expect(parseAmountField('1,234,567', 'KWD')).toEqual({ ok: false, code: 'INVALID_AMOUNT' });
    expect(parseAmountField('12..', 'QAR')).toEqual({ ok: false, code: 'INVALID_AMOUNT' });
    expect(parseAmountField('1.2.', 'QAR')).toEqual({ ok: false, code: 'INVALID_AMOUNT' });
  });

  it('rejects other junk', () => {
    expect(parseAmountField('abc', 'QAR')).toEqual({ ok: false, code: 'INVALID_AMOUNT' });
    expect(parseAmountField('-5', 'QAR')).toEqual({ ok: false, code: 'INVALID_AMOUNT' });
  });
});
