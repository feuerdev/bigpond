import { monthNames, type Lang } from "./i18n.ts";

const minimumSightings = 30;
const longestSeason = 6;
const minimumShareInSeason = 0.6;
const minimumConcentration = 2.5;

export function peakMonths(months: number[], effort: number[]): number[] {
  const total = months.reduce((sum, count) => sum + count, 0);
  if (total < minimumSightings) return [];
  const rates = months.map((count, i) => (effort[i] ? count / effort[i]! : 0));
  const rateSum = rates.reduce((sum, rate) => sum + rate, 0);
  if (rateSum === 0) return [];

  for (let length = 1; length <= longestSeason; length++) {
    let best: { months: number[]; share: number } | undefined;
    for (let start = 0; start < 12; start++) {
      const window = Array.from({ length }, (_, i) => (start + i) % 12);
      const share = window.reduce((sum, month) => sum + rates[month]!, 0) / rateSum;
      if (share >= minimumShareInSeason && share > (best?.share ?? 0))
        best = { months: window, share };
    }
    if (best) return (best.share * 12) / length >= minimumConcentration ? best.months : [];
  }
  return [];
}

export function monthlyEffort(speciesMonths: number[][]): number[] {
  return Array.from({ length: 12 }, (_, i) =>
    speciesMonths.reduce((sum, months) => sum + (months[i] ?? 0), 0),
  );
}

export function seasonLabel(months: number[], effort: number[], lang: Lang): string | undefined {
  const peak = peakMonths(months, effort);
  if (peak.length === 0) return undefined;
  const names = monthNames[lang];
  return peak.length === 1 ? names[peak[0]!] : `${names[peak[0]!]}–${names[peak.at(-1)!]}`;
}
