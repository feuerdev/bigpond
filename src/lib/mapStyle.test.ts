import type { StyleSpecification } from "maplibre-gl";
import { describe, expect, it } from "vitest";
import { playfulStyle } from "./mapStyle.ts";

const style: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    { id: "water", type: "fill", source: "x", paint: { "fill-color": "grey", "fill-opacity": 1 } },
    { id: "label_city", type: "symbol", source: "x", layout: { "text-field": "{name}" } },
    { id: "highway", type: "line", source: "x" },
  ],
};

describe("playfulStyle", () => {
  it("recolours known layers and keeps their other paint", () => {
    const [water] = playfulStyle(style, "de").layers;
    expect(water).toMatchObject({ paint: { "fill-color": "#9fdfe0", "fill-opacity": 1 } });
  });

  it("labels places in the page language and hides small ones when zoomed out", () => {
    const [, city, highway] = playfulStyle(style, "de").layers;
    expect(city).toMatchObject({
      minzoom: 5,
      layout: {
        "text-field": ["coalesce", ["get", "name:de"], ["get", "name:latin"], ["get", "name"]],
      },
    });
    expect(highway).toEqual(style.layers[2]);
  });
});
