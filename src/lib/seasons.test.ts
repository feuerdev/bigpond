import { describe, expect, it } from "vitest";
import { peakMonths } from "./seasons.ts";

describe("peakMonths", () => {
  it("returns the busy months as ranges", () => {
    expect(peakMonths([0, 0, 0, 0, 1, 8, 10, 9, 6, 1, 0, 0])).toEqual([[5, 6, 7, 8]]);
  });

  it("joins a range across the new year", () => {
    expect(peakMonths([10, 8, 0, 0, 0, 0, 0, 0, 0, 0, 1, 9])).toEqual([[11, 0, 1]]);
  });

  it("says nothing with too few sightings or no season", () => {
    expect(peakMonths([1, 0, 2, 0, 0, 0, 3, 0, 0, 0, 0, 0])).toEqual([]);
    expect(peakMonths(Array(12).fill(5))).toEqual([]);
  });
});
