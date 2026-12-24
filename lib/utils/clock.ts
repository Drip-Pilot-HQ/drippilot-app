export const DAY_MINUTES = 24 * 60;

/** "21:30" → 1290 */
export function toMinutes(clock: string): number {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}

/** "21:30" → "9:30 PM" */
export function formatClock(clock: string): string {
  const [hours, minutes] = clock.split(":");
  const hour = Number(hours);
  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

/** The minutes from one time of the day to the next time it is `end`. The same time twice is 0. */
export function minutesBetween(start: string, end: string): number {
  return (toMinutes(end) - toMinutes(start) + DAY_MINUTES) % DAY_MINUTES;
}

/** Also right for hours that go past midnight. */
export function isBetween(clock: string, start: string, end: string): boolean {
  return minutesBetween(start, clock) < minutesBetween(start, end);
}
