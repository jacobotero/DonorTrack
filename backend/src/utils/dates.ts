// Donation dates are plain calendar dates, stored as UTC midnight. A user ahead
// of UTC can legitimately enter a "today" that hasn't started in UTC yet, so
// allow for the furthest-ahead timezone (UTC+14).
export function isFutureDate(date: Date): boolean {
  return date.getTime() > Date.now() + 14 * 60 * 60 * 1000;
}
