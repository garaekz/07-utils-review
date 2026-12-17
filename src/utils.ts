/**
 * Shared string, date and array helpers.
 */

import { Temporal } from "@js-temporal/polyfill";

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

export type ParsedIsoDate =
  | Temporal.PlainDate
  | Temporal.PlainDateTime
  | Temporal.Instant;

/**
 * Keeps dates and unzoned date-times independent of the host time zone.
 * A Z or numeric offset identifies an exact instant. Invalid input returns null.
 */
export function parseIsoDate(value: string): ParsedIsoDate | null {
  // Limit the accepted syntax and select the Temporal type before parsing.
  const isoPattern =
    /^\d{4}-\d{2}-\d{2}(?:T(\d{2}:\d{2}(?::[0-5]\d(?:\.\d+)?)?)(Z|[+-]\d{2}:?\d{2})?)?$/;
  const match = isoPattern.exec(value);
  if (!match) {
    return null;
  }

  const [, time, offset] = match;
  try {
    if (!time) {
      return Temporal.PlainDate.from(value);
    }
    return offset
      ? Temporal.Instant.from(value)
      : Temporal.PlainDateTime.from(value);
  } catch (error) {
    if (error instanceof RangeError) {
      return null;
    }
    throw error;
  }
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
