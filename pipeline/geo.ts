export type Position = [number, number];
export type Ring = Position[];
export type Area =
  { type: "Polygon"; coordinates: Ring[] } | { type: "MultiPolygon"; coordinates: Ring[][] };

export type BoundingBox = { swLat: number; swLng: number; neLat: number; neLng: number };

function polygons(area: Area): Ring[][] {
  return area.type === "Polygon" ? [area.coordinates] : area.coordinates;
}

export function boundingBox(area: Area): BoundingBox {
  const positions = polygons(area).flat(2);
  const lngs = positions.map(([lng]) => lng);
  const lats = positions.map(([, lat]) => lat);
  return {
    swLat: Math.min(...lats),
    swLng: Math.min(...lngs),
    neLat: Math.max(...lats),
    neLng: Math.max(...lngs),
  };
}

function ringContains(ring: Ring, [lng, lat]: Position): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export function contains(area: Area, position: Position): boolean {
  return polygons(area).some(
    ([outer, ...holes]) =>
      outer !== undefined &&
      ringContains(outer, position) &&
      !holes.some((hole) => ringContains(hole, position)),
  );
}

export function toWkt(area: Area): string {
  const ring = (r: Ring) => `(${r.map(([lng, lat]) => `${lng} ${lat}`).join(",")})`;
  const polygon = (p: Ring[]) => `(${p.map(ring).join(",")})`;
  return area.type === "Polygon"
    ? `POLYGON${polygon(area.coordinates)}`
    : `MULTIPOLYGON(${area.coordinates.map(polygon).join(",")})`;
}
