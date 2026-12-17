/**
 * Shared string, date and array helpers.
 */

/**
 * Turns a title into a lowercase Unicode slug with single hyphen separators.
 *
 * @example slugify("Hello World") // "hello-world"
 */
export function slugify(input: string): string {
  return input
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Formats milliseconds to the nearest second, with no limit on hours.
 * @throws {RangeError} for negative or non-finite durations.
 *
 * @example formatDuration(3_723_000) // "1h 2m 3s"
 * @example formatDuration(125_000)   // "2m 5s"
 * @example formatDuration(42_000)    // "42s"
 */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) {
    throw new RangeError("Duration must be a finite, non-negative number");
  }

  const totalSeconds = Math.round(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

/**
 * Parses YYYY-MM-DD or an ISO date-time such as 2024-03-15T10:30:00Z.
 * Dates use UTC. Date-times without a zone use local time.
 * Returns null for invalid input.
 */
export function parseIsoDate(value: string): Date | null {
  const isoPattern =
    /^(\d{4}-\d{2}-(\d{2}))(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
  const match = isoPattern.exec(value);
  if (!match) {
    return null;
  }

  // Date normalizes overflowing days. Check before applying a time zone offset.
  const [, datePart, day] = match;
  const calendarDate = new Date(datePart);
  if (calendarDate.getUTCDate() !== Number(day)) {
    return null;
  }
  if (value === datePart) {
    return calendarDate;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Splits an array into chunks of the given size. The last chunk may be
 * shorter.
 * @throws {RangeError} if size is not a positive integer.
 *
 * @example chunk([1, 2, 3, 4, 5], 2) // [[1, 2], [3, 4], [5]]
 */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size <= 0) {
    throw new RangeError("Chunk size must be a positive integer");
  }

  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
}
