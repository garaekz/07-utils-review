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
  it("parses a UTC date-time", () => {
    expect(parseIsoDate("2024-03-15T10:30:00Z")?.toISOString()).toBe(
      "2024-03-15T10:30:00.000Z",
    );
  });

  it("returns null for invalid input", () => {
    expect(parseIsoDate("not a date")).toBeNull();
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
