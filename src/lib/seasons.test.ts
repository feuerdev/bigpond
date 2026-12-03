import { describe, expect, it } from "vitest";
import { monthlyEffort, peakMonths } from "./seasons.ts";

const flat = Array<number>(12).fill(100);

describe("peakMonths", () => {
  it("returns the shortest window that holds most sightings", () => {
    expect(peakMonths([0, 0, 0, 0, 1, 8, 10, 9, 6, 1, 0, 0], flat)).toEqual([5, 6, 7]);
  });

  it("wraps around the new year", () => {
    expect(peakMonths([20, 16, 0, 0, 0, 0, 0, 0, 0, 0, 2, 18], flat)).toEqual([11, 0]);
  });

  it("ignores a summer peak that only follows how many people go diving", () => {
    const effort = [10, 10, 20, 40, 80, 120, 160, 160, 100, 40, 20, 10];
    expect(
      peakMonths(
        effort.map((count) => count / 4),
        effort,
      ),
    ).toEqual([]);
  });

  it("says nothing for animals seen all year", () => {
    expect(peakMonths([3, 2, 4, 5, 6, 8, 9, 8, 7, 5, 3, 3], flat)).toEqual([]);
  });

  it("says nothing for scattered or few sightings", () => {
    expect(peakMonths([5, 0, 5, 0, 5, 0, 5, 0, 5, 0, 5, 0], flat)).toEqual([]);
    expect(peakMonths([1, 0, 2, 0, 0, 0, 3, 0, 0, 0, 0, 0], flat)).toEqual([]);
  });
});

describe("monthlyEffort", () => {
  it("adds up all species per month", () => {
    expect(
      monthlyEffort([
        [1, 2, ...Array(10).fill(0)],
        [3, 0, ...Array(10).fill(1)],
      ]),
    ).toEqual([4, 2, ...Array(10).fill(1)]);
  });
});
