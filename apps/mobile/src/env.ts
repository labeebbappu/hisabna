import type { CurrencyCode } from '@hisabna/money';
import { randomUUID } from 'expo-crypto';
import { getCalendars, getLocales } from 'expo-localization';

/** The currencies offered on the Profile screen, in chip order (design decision 5). */
export const PROFILE_CURRENCIES = ['QAR', 'SAR', 'AED', 'KWD', 'BHD', 'OMR'] as const satisfies readonly CurrencyCode[];

const REGION_CURRENCY: Readonly<Record<string, CurrencyCode>> = {
  QA: 'QAR',
  SA: 'SAR',
  AE: 'AED',
  KW: 'KWD',
  BH: 'BHD',
  OM: 'OMR',
};

const REGION_TIME_ZONE: Readonly<Record<string, string>> = {
  QA: 'Asia/Qatar',
  SA: 'Asia/Riyadh',
  AE: 'Asia/Dubai',
  KW: 'Asia/Kuwait',
  BH: 'Asia/Bahrain',
  OM: 'Asia/Muscat',
};

const FALLBACK_CURRENCY: CurrencyCode = 'QAR';
const FALLBACK_TIME_ZONE = 'Asia/Qatar';
const UTC_ZONES = new Set(['UTC', 'Etc/UTC', 'GMT', 'Etc/GMT']);

function isProfileCurrency(code: string | null | undefined): code is CurrencyCode {
  return (PROFILE_CURRENCIES as readonly string[]).includes(code ?? '');
}

export type DeviceInfo = { regionCode: string | null; currencyCode: string | null; timeZone: string | null };

/**
 * Decision 5: region first (QA→QAR … OM→OMR), else the locale's currency if it is one we offer, else QAR.
 * The time zone is the device's, but a known region never defaults to UTC.
 */
export function defaultsFor(info: DeviceInfo): { currency: CurrencyCode; timeZone: string } {
  const region = info.regionCode?.toUpperCase() ?? null;
  const regionCurrency = region ? REGION_CURRENCY[region] : undefined;
  const regionZone = region ? REGION_TIME_ZONE[region] : undefined;
  const currency = regionCurrency ?? (isProfileCurrency(info.currencyCode) ? info.currencyCode : FALLBACK_CURRENCY);

  const zone = info.timeZone && info.timeZone.length > 0 ? info.timeZone : null;
  const timeZone = zone && !(UTC_ZONES.has(zone) && regionZone) ? zone : (regionZone ?? zone ?? FALLBACK_TIME_ZONE);
  return { currency, timeZone };
}

export function deviceDefaults(): { currency: CurrencyCode; timeZone: string } {
  const locale = getLocales()[0];
  const calendar = getCalendars()[0];
  return defaultsFor({
    regionCode: locale?.regionCode ?? null,
    currencyCode: locale?.currencyCode ?? null,
    timeZone: calendar?.timeZone ?? null,
  });
}

/** The device's region (`QA`, `AE`…), used as the country for phone numbers written without one. */
export function deviceRegion(): string | null {
  return getLocales()[0]?.regionCode?.toUpperCase() ?? null;
}

export function newId(): string {
  return randomUUID();
}

export function now(): number {
  return Date.now();
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Today's date as YYYY-MM-DD in the device time zone. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
