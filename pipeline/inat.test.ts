import { describe, expect, it } from "vitest";
import type { GetJson } from "./http.ts";
import { fetchAnimalSpecies, fetchObservations } from "./inat.ts";

const box = { swLat: 0, swLng: 0, neLat: 1, neLng: 1 };
const taxon = (id: number) => ({ id, name: `Species ${id}`, rank: "species" });

describe("fetchAnimalSpecies", () => {
  it("keeps paging after a short page while the total says more exist", async () => {
    const pages = [
      { total_results: 600, results: [taxon(1), taxon(2)].map((t) => ({ taxon: t })) },
      { total_results: 600, results: [taxon(3)].map((t) => ({ taxon: t })) },
    ];
    let calls = 0;
    const getJson: GetJson = async () => pages[calls++];

    expect((await fetchAnimalSpecies(getJson, box)).map((s) => s.id)).toEqual([1, 2, 3]);
  });
});

describe("fetchObservations", () => {
  it("asks for each taxon only once", async () => {
    const requested: string[] = [];
    const getJson: GetJson = async (url) => {
      requested.push(new URL(url).searchParams.get("taxon_id")!);
      return { total_results: 0, results: [] };
    };

    await fetchObservations(getJson, box, [5, 5, 6]);

    expect(requested).toEqual(["5,6"]);
  });
});
