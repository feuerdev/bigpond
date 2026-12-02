import { describe, expect, it } from "vitest";
import { boundingBox, contains, toWkt, type Area, type Ring } from "./geo.ts";

const square = (x: number, y: number, size: number): Ring => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
  [x, y],
];

const islandWithLagoon: Area = {
  type: "Polygon",
  coordinates: [square(0, 0, 10), square(4, 4, 2)],
};

const twoIslands: Area = {
  type: "MultiPolygon",
  coordinates: [[square(0, 0, 1)], [square(5, 5, 1)]],
};

describe("contains", () => {
  it("accepts points inside the outer ring and rejects points in a hole", () => {
    expect(contains(islandWithLagoon, [1, 1])).toBe(true);
    expect(contains(islandWithLagoon, [5, 5])).toBe(false);
    expect(contains(islandWithLagoon, [11, 1])).toBe(false);
  });

  it("checks every polygon of a multipolygon", () => {
    expect(contains(twoIslands, [5.5, 5.5])).toBe(true);
    expect(contains(twoIslands, [3, 3])).toBe(false);
  });
});

describe("boundingBox", () => {
  it("spans all polygons", () => {
    expect(boundingBox(twoIslands)).toEqual({ swLat: 0, swLng: 0, neLat: 6, neLng: 6 });
  });
});

describe("toWkt", () => {
  it("writes longitude before latitude", () => {
    expect(toWkt({ type: "Polygon", coordinates: [square(1, 2, 1)] })).toBe(
      "POLYGON((1 2,2 2,2 3,1 3,1 2))",
    );
  });
});
