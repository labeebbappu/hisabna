import { type CurrencyCode, decimalsOf, maxMinor } from '@hisabna/money';

export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'back';

/** Minor units of keypad text ("12.", "0.5"). The text is digits with at most one dot. */
function minorOf(text: string, decimals: number): bigint {
  const [intPart = '', fracPart = ''] = text.split('.');
  return BigInt(`0${intPart}${fracPart.padEnd(decimals, '0')}`);
}

/**
 * Apply one key press to the amount text. A key that would make the text invalid
 * (a second dot, a dot in JPY, too many decimals, above the maximum) is ignored.
 */
export function applyKey(text: string, key: Key, currency: CurrencyCode): string {
  if (key === 'back') return text.slice(0, -1);
  const decimals = decimalsOf(currency);
  const dot = text.indexOf('.');
  if (key === '.') {
    if (decimals === 0 || dot !== -1) return text;
    return text === '' ? '0.' : `${text}.`;
  }
  if (dot !== -1 && text.length - dot - 1 >= decimals) return text;
  const next = text === '0' ? key : text + key;
  return minorOf(next, decimals) > maxMinor(currency) ? text : next;
}
