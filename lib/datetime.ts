const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseUtc(iso?: string): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Deterministic UTC date for SSR + client hydration. */
export function formatUtcDate(iso?: string): string {
  const date = parseUtc(iso);
  if (!date) return '';
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function formatUtcDateLong(iso?: string): string {
  const date = parseUtc(iso);
  if (!date) return '';
  return `${MONTHS_LONG[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

export function formatUtcDateTime(iso?: string): string {
  const date = parseUtc(iso);
  if (!date) return '';
  let hours = date.getUTCHours();
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${formatUtcDate(iso)}, ${hours}:${minutes} ${suffix} UTC`;
}

export function formatUtcWeekdayDate(iso?: string): string {
  const date = parseUtc(iso);
  if (!date) return '';
  return `${WEEKDAYS[date.getUTCDay()]}, ${formatUtcDateLong(iso)}`;
}

export function utcYear(iso?: string): number {
  const date = parseUtc(iso) || new Date();
  return date.getUTCFullYear();
}
