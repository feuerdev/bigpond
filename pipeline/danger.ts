import { readFile } from "node:fs/promises";

export type Tier = "yellow" | "red";

export type DangerEntry = {
  name: string;
  rank: string;
  aphiaId: number;
  inatId: number | null;
  tier: Tier;
  short: { en: string; de: string };
  reason: { en: string; de: string };
  sources: { title: string; url: string }[];
};

export type Danger = { tier: Tier; entry: number };

export async function loadDangerList(file: string): Promise<DangerEntry[]> {
  return JSON.parse(await readFile(file, "utf8")) as DangerEntry[];
}

export function dangerFor(lineage: number[], list: DangerEntry[]): Danger | undefined {
  for (const id of [...lineage].reverse()) {
    const entry = list.find((candidate) => candidate.aphiaId === id);
    if (entry) return { tier: entry.tier, entry: entry.aphiaId };
  }
  return undefined;
}
