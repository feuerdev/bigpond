export type Abundance = "common" | "sometimes" | "rare";

const commonShare = 0.8;
const sometimesShare = 0.95;

export function abundances<T>(items: T[], count: (item: T) => number): Map<T, Abundance> {
  const total = items.reduce((sum, item) => sum + count(item), 0);
  const sorted = items.toSorted((a, b) => count(b) - count(a));
  const result = new Map<T, Abundance>();
  let before = 0;
  for (const item of sorted) {
    const share = before / total;
    result.set(
      item,
      share < commonShare ? "common" : share < sometimesShare ? "sometimes" : "rare",
    );
    before += count(item);
  }
  return result;
}
