import { type CountryCode, isSupportedCountry, parsePhoneNumberFromString } from 'libphonenumber-js';
import { AppError } from './errors.js';

/** Used when the device region is missing or not a country the phone library knows. */
const FALLBACK_REGION: CountryCode = 'QA';

const BAD_PHONE_MESSAGE = "This phone number can't be read. Check it in your contacts.";

/** Direction marks that contacts and copied text often carry around numbers (LRM, RLM, embeddings, isolates). */
const DIRECTION_MARKS = /[‎‏‪-‮⁦-⁩]/g;

/** Arabic-Indic (٠–٩) and Eastern Arabic-Indic (۰–۹) digits, as contacts may store either. */
const ARABIC_DIGITS = /[٠-٩۰-۹]/g;

/**
 * Text the phone library can read: no direction marks, ASCII digits, a leading 00 as +,
 * and no "(0)" after the country code (`+974 (0) 5555 1234`).
 */
function clean(raw: string): string {
  return raw
    .replace(DIRECTION_MARKS, '')
    .replace(ARABIC_DIGITS, (d) => String((d.codePointAt(0) ?? 0) & 0xf))
    .trim()
    .replace(/^00/, '+')
    .replace(/^(\+\d{1,3})\s*\(0\)/, '$1');
}

function regionOf(region: string | null): CountryCode {
  const upper = region?.toUpperCase() ?? '';
  return isSupportedCountry(upper) ? upper : FALLBACK_REGION;
}

export function badPhone(): AppError {
  return new AppError('BAD_PHONE', BAD_PHONE_MESSAGE);
}

/**
 * A phone number as E.164 (`+97455551234`). A number without a country code takes `region`'s country
 * (Qatar when the region is missing or unknown). Throws AppError('BAD_PHONE') when it can't be read.
 */
export function normalizePhone(raw: string, region: string | null): string {
  const parsed = parsePhoneNumberFromString(clean(raw), regionOf(region));
  // Valid, not just possible: a wrong length or an impossible prefix would save digits that reach nobody.
  if (!parsed?.isValid()) throw badPhone();
  return parsed.number;
}

/** An E.164 number for display: `+974 5555 1234`. */
export function formatPhone(e164: string): string {
  return parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
}

export function isE164(x: string): boolean {
  return /^\+[1-9]\d{6,14}$/.test(x);
}
