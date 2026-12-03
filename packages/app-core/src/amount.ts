import { type CurrencyCode, MoneyError, parseAmount } from '@hisabna/money';

export type ParsedField = { ok: true; minor: bigint } | { ok: false; code: MoneyError['code'] | 'INVALID_AMOUNT' };

/** Any decimal separator a keyboard may produce: dot, comma, Arabic decimal separator (U+066B). */
const SEPARATORS = /[.,٫]/g;
/** Invisible marks that RTL keyboards and pasted text insert: LRM, RLM, Arabic letter mark. */
const INVISIBLE_MARKS = /[‎‏؜]/g;

/**
 * Parse amount field or keypad text while the user is still typing.
 * Empty, a trailing separator ("12." / "12,") and all zeros are allowed: zero (0n) means "nothing entered yet".
 * A single `.`, `,` or `٫` is the decimal separator; a leading one reads as "0.". More than one
 * separator (thousands-style "1,234.5") is rejected rather than guessed at.
 * Arabic-Indic digits are read by `parseAmount`.
 */
export function parseAmountField(text: string, currency: CurrencyCode): ParsedField {
  const trimmed = text.replace(INVISIBLE_MARKS, '').trim();
  const separators = trimmed.match(SEPARATORS)?.length ?? 0;
  if (separators > 1) return { ok: false, code: 'INVALID_AMOUNT' };
  let cleaned = trimmed.replace(SEPARATORS, '.');
  if (cleaned.endsWith('.')) cleaned = cleaned.slice(0, -1);
  if (cleaned.startsWith('.')) cleaned = `0${cleaned}`;
  if (cleaned === '') return { ok: true, minor: 0n };
  try {
    return { ok: true, minor: parseAmount(cleaned, currency) };
  } catch (e) {
    if (!(e instanceof MoneyError)) throw e;
    if (e.code === 'AMOUNT_NOT_POSITIVE') return { ok: true, minor: 0n };
    return { ok: false, code: e.code };
  }
}
