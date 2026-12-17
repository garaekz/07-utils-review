import { Temporal } from "@js-temporal/polyfill";
import { describe, expect, it } from "vitest";
import { chunk, formatDuration, parseIsoDate, slugify } from "./utils";

describe("slugify", () => {
  it("lowercases and joins words with dashes", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("removes punctuation", () => {
    expect(slugify("What's new?")).toBe("whats-new");
  });
});

describe("formatDuration", () => {
  it("formats seconds", () => {
    expect(formatDuration(42_000)).toBe("42s");
  });

  it("formats minutes and seconds", () => {
    expect(formatDuration(125_000)).toBe("2m 5s");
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
  it("splits an array into chunks", () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it("returns an empty array for empty input", () => {
    expect(chunk([], 3)).toEqual([]);
  });
});
