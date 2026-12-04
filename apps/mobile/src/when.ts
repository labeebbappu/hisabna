function parts(at: number, timeZone: string): Intl.DateTimeFormatPart[] {
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true };
  try {
    return new Intl.DateTimeFormat('en-GB', { ...options, timeZone }).formatToParts(at);
  } catch {
    // An unknown time zone name: UTC is still a real time.
    return new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).formatToParts(at);
  }
}

/** "4 Dec, 7:40 pm": when something happened, in the profile's time zone. */
export function formatWhen(at: number, timeZone: string): string {
  const p = Object.fromEntries(parts(at, timeZone).map((x) => [x.type, x.value]));
  return `${p.day} ${p.month}, ${p.hour}:${p.minute} ${String(p.dayPeriod).toLowerCase()}`;
}
