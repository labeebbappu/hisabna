import { formatWhen } from '../src/when';

test('formatWhen writes "4 Dec, 7:40 pm" in the profile time zone', () => {
  expect(formatWhen(Date.UTC(2026, 11, 4, 16, 40), 'Asia/Qatar')).toBe('4 Dec, 7:40 pm');
  expect(formatWhen(Date.UTC(2026, 11, 4, 0, 5), 'Asia/Qatar')).toBe('4 Dec, 3:05 am');
  expect(formatWhen(Date.UTC(2026, 11, 4, 9, 0), 'Asia/Qatar')).toBe('4 Dec, 12:00 pm');
});

test('formatWhen falls back to UTC for an unknown time zone', () => {
  expect(formatWhen(Date.UTC(2026, 11, 4, 16, 40), 'Not/AZone')).toBe('4 Dec, 4:40 pm');
});
