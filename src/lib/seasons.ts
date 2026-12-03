const minimumSightings = 10;
const peakShare = 0.5;

export function peakMonths(months: number[]): number[][] {
  const total = months.reduce((sum, count) => sum + count, 0);
  if (total < minimumSightings) return [];
  const max = Math.max(...months);
  const peak = months.map((count) => count >= max * peakShare);
  if (peak.every(Boolean)) return [];

  const start = peak.findIndex((isPeak, i) => isPeak && !peak[(i + 11) % 12]);
  const ranges: number[][] = [];
  for (let offset = 0; offset < 12; offset++) {
    const month = (start + offset) % 12;
    if (!peak[month]) continue;
    const previous = (month + 11) % 12;
    if (peak[previous] && ranges.length > 0) ranges.at(-1)!.push(month);
    else ranges.push([month]);
  }
  return ranges;
}
