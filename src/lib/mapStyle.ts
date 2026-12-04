import type { StyleSpecification } from "maplibre-gl";

export const mapStyleUrl = "https://tiles.openfreemap.org/styles/positron";

const paint: Record<string, Record<string, string>> = {
  background: { "background-color": "#fff8ee" },
  water: { "fill-color": "#9fdfe0" },
  park: { "fill-color": "#e3f5ea" },
  landcover_wood: { "fill-color": "#e8f2e0" },
  landuse_residential: { "fill-color": "#fbefdc" },
  boundary_2: { "line-color": "#d8c9b0" },
  boundary_3: { "line-color": "#d8c9b0" },
  boundary_disputed: { "line-color": "#d8c9b0" },
  water_name_point_label: { "text-color": "#0b6f7a" },
  water_name_line_label: { "text-color": "#0b6f7a" },
};

export function playfulStyle(style: StyleSpecification): StyleSpecification {
  return {
    ...style,
    layers: style.layers.map((layer) =>
      paint[layer.id] && "paint" in layer
        ? ({ ...layer, paint: { ...layer.paint, ...paint[layer.id] } } as typeof layer)
        : layer,
    ),
  };
}
