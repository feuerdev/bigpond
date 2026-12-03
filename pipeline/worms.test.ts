import { describe, expect, it } from "vitest";
import type { GetJson } from "./http.ts";
import { matchNames } from "./worms.ts";

const record = (name: string, matchType: string) => ({
  AphiaID: 1,
  scientificname: name,
  status: "accepted",
  rank: "Species",
  valid_AphiaID: 1,
  kingdom: "Animalia",
  isMarine: 1,
  match_type: matchType,
});

describe("matchNames", () => {
  it("only accepts exact name matches", async () => {
    const getJson: GetJson = async () => [
      [record("Coris julis", "exact")],
      [record("Pama pama", "near_2")],
    ];

    const matches = await matchNames(getJson, ["Dama dama", "Coris julis"]);

    expect([...matches.keys()]).toEqual(["Coris julis"]);
  });
});
