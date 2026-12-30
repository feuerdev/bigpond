import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchNearby } from "./liveApi.ts";

const counted = (id: number, count: number) => ({
  count,
  taxon: { id, name: `Species ${id}`, rank: "species", ancestor_ids: [id] },
});

describe("fetchNearby", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("adds listed dangerous animals that are missing among the most seen", async () => {
    vi.stubGlobal("fetch", (url: string) => {
      const dangerous = new URL(url).searchParams.get("taxon_id") === "7,8";
      const results = dangerous
        ? [counted(2, 40), counted(7, 3)]
        : [counted(1, 90), counted(2, 40)];
      return Promise.resolve(Response.json({ results }));
    });

    const species = await fetchNearby(0, 0, "en", [7, 8], new AbortController().signal);

    expect(species.map((s) => s.inatId)).toEqual([1, 2, 7]);
  });
});
