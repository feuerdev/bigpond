import type { StyleSpecification } from "maplibre-gl";
import { describe, expect, it } from "vitest";
import { playfulStyle } from "./mapStyle.ts";

const style: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    { id: "water", type: "fill", source: "x", paint: { "fill-color": "grey", "fill-opacity": 1 } },
    { id: "label_city", type: "symbol", source: "x", paint: { "text-color": "#000" } },
  ],
};

describe("playfulStyle", () => {
  it("recolours known layers and keeps their other paint and the rest", () => {
    const [water, city] = playfulStyle(style).layers;
    expect(water).toMatchObject({ paint: { "fill-color": "#9fdfe0", "fill-opacity": 1 } });
    expect(city).toBe(style.layers[1]);
  });
});
