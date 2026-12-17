import { Temporal } from "@js-temporal/polyfill";
import { describe, expect, it } from "vitest";
import { chunk, formatDuration, parseIsoDate, slugify } from "./utils";

describe("slugify", () => {
  it.each([
    ["Hello World", "hello-world"],
    ["What's new?", "whats-new"],
    ["  Foo\t-- bar -\nbaz  ", "foo-bar-baz"],
    ["--Title---", "title"],
    ["Cafe\u0301 東京 2024", "café-東京-2024"],
    [" ?! -- ", ""],
    ["", ""],
  ])("turns %j into %j", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });
});

describe("formatDuration", () => {
  it.each([
    [0, "0s"],
    [499, "0s"],
    [500, "1s"],
    [42_000, "42s"],
    [59_499, "59s"],
    [59_500, "1m 0s"],
    [119_999, "2m 0s"],
    [125_000, "2m 5s"],
    [3_599_500, "1h 0m 0s"],
    [3_723_000, "1h 2m 3s"],
    [86_400_000, "24h 0m 0s"],
  ])("formats %i milliseconds as %s", (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });

  it.each([-1, NaN, Infinity])("rejects invalid duration %s", (ms) => {
    expect(() => formatDuration(ms)).toThrow(RangeError);
  });
});

describe("parseIsoDate", () => {
  it.each(["2024-03-15", "2024-02-29"])("keeps %s as a calendar date", (input) => {
    const date = parseIsoDate(input);
    expect(date).toBeInstanceOf(Temporal.PlainDate);
    expect(date?.toString()).toBe(input);
  });

  it.each([
    ["2024-03-15T10:30", "2024-03-15T10:30:00"],
    ["2024-03-10T02:30:00.123456789", "2024-03-10T02:30:00.123456789"],
  ])("preserves the wall time in %s without choosing a zone", (input, expected) => {
    const dateTime = parseIsoDate(input);
    expect(dateTime).toBeInstanceOf(Temporal.PlainDateTime);
    expect(dateTime?.toString()).toBe(expected);
  });

  it.each([
    ["2024-03-15T10:30:00Z", "2024-03-15T10:30:00Z"],
    ["2024-03-01T00:30:00.123+02:00", "2024-02-29T22:30:00.123Z"],
    ["2024-12-31T23:30-02:00", "2025-01-01T01:30:00Z"],
    ["2024-03-15T10:30:00.123456789+0530", "2024-03-15T05:00:00.123456789Z"],
  ])("resolves %s to the instant %s", (input, expected) => {
    const instant = parseIsoDate(input);
    expect(instant).toBeInstanceOf(Temporal.Instant);
    expect(instant?.toString()).toBe(expected);
  });

  it.each([
    "not a date",
    "2024-3-5",
    "2024-03-15 (extra)",
    "2024-03-15 10:30:00 GMT",
    "2024-03-15 10:30",
    "2024-03-15T10:30Z[Europe/Paris]",
    "2024-13-01",
    "2024-01-00",
    "2023-02-29",
    "2024-02-30",
    "2024-04-31T23:30:00-02:00",
    "2024-03-15T25:00:00Z",
    "2024-03-15T10:30:60Z",
    "2024-03-15T10:30:00.1234567890",
    "2024-03-15T10:30:00+02:60",
  ])("rejects %j", (input) => {
    expect(parseIsoDate(input)).toBeNull();
  });
});

describe("chunk", () => {
  it("keeps the partial final chunk without modifying the input", () => {
    const items = Object.freeze([1, 2, 3, 4, 5]);
    expect(chunk(items, 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it("omits an empty tail for an exact multiple", () => {
    expect(chunk([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]]);
  });

  it("returns one chunk when size exceeds the input length", () => {
    expect(chunk([1, 2], 3)).toEqual([[1, 2]]);
  });

  it("returns an empty array for empty input", () => {
    expect(chunk([], 3)).toEqual([]);
  });

  it.each([0, -1, 1.5, NaN, Infinity])("rejects invalid size %s", (size) => {
    // Check empty input first so a missing guard fails before the loop can hang.
    expect(() => chunk([], size)).toThrow(RangeError);
    expect(() => chunk([1], size)).toThrow(RangeError);
  });
});
