import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";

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

const minZoom: Record<string, number> = { label_town: 8, label_state: 7, label_city: 5 };

export function playfulStyle(style: StyleSpecification, lang: string): StyleSpecification {
  const name: ExpressionSpecification = [
    "coalesce",
    ["get", `name:${lang}`],
    ["get", "name:latin"],
    ["get", "name"],
  ];
  return {
    ...style,
    layers: style.layers.map((layer) => {
      const changed = { ...layer } as typeof layer & Record<string, unknown>;
      if (paint[layer.id] && "paint" in layer)
        changed.paint = { ...layer.paint, ...paint[layer.id] };
      if (minZoom[layer.id]) changed.minzoom = minZoom[layer.id];
      if (layer.type === "symbol" && /^(label|water_name)_/.test(layer.id)) {
        changed.layout = { ...layer.layout, "text-field": name };
      }
      return changed;
    }) as StyleSpecification["layers"],
  };
}
