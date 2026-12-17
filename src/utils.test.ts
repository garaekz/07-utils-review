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
