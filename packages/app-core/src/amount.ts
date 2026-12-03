import { type CurrencyCode, MoneyError, parseAmount } from '@hisabna/money';

export type ParsedField = { ok: true; minor: bigint } | { ok: false; code: MoneyError['code'] | 'INVALID_AMOUNT' };

/**
 * Parse amount field or keypad text while the user is still typing.
 * Empty, a trailing dot ("12.") and all zeros are allowed: zero (0n) means "nothing entered yet".
 * Arabic-Indic digits and the Arabic decimal separator are read by `parseAmount`.
 */
export function parseAmountField(text: string, currency: CurrencyCode): ParsedField {
  const trimmed = text.trim();
  const cleaned = trimmed.endsWith('.') ? trimmed.slice(0, -1) : trimmed;
  if (cleaned === '') return { ok: true, minor: 0n };
  try {
    return { ok: true, minor: parseAmount(cleaned, currency) };
  } catch (e) {
    if (!(e instanceof MoneyError)) throw e;
    if (e.code === 'AMOUNT_NOT_POSITIVE') return { ok: true, minor: 0n };
    return { ok: false, code: e.code };
  }
}
