import { getLocales } from 'expo-localization';
import { defaultsFor, deviceRegion, today } from '../src/env';

jest.mock('expo-localization', () => ({ getLocales: jest.fn(() => []), getCalendars: jest.fn(() => []) }));


test('the device region picks the currency and never defaults to UTC', () => {
  expect(defaultsFor({ regionCode: 'SA', currencyCode: 'USD', timeZone: 'UTC' })).toEqual({
    currency: 'SAR',
    timeZone: 'Asia/Riyadh',
  });
  expect(defaultsFor({ regionCode: 'OM', currencyCode: null, timeZone: 'Asia/Muscat' })).toEqual({
    currency: 'OMR',
    timeZone: 'Asia/Muscat',
  });
});

test("outside the six regions the locale's currency is used if offered, else QAR", () => {
  expect(defaultsFor({ regionCode: 'GB', currencyCode: 'KWD', timeZone: 'Europe/London' }).currency).toBe('KWD');
  expect(defaultsFor({ regionCode: 'US', currencyCode: 'USD', timeZone: 'America/New_York' }).currency).toBe('QAR');
  expect(defaultsFor({ regionCode: null, currencyCode: null, timeZone: null })).toEqual({
    currency: 'QAR',
    timeZone: 'Asia/Qatar',
  });
});

test('today is YYYY-MM-DD', () => {
  expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test('the device region is the first locale region, upper-cased, or null', () => {
  (getLocales as jest.Mock).mockReturnValueOnce([{ regionCode: 'qa' }]);
  expect(deviceRegion()).toBe('QA');
  (getLocales as jest.Mock).mockReturnValueOnce([{ regionCode: null }]);
  expect(deviceRegion()).toBeNull();
});
