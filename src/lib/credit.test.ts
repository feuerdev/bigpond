import { describe, expect, it } from "vitest";
import { shortCredit } from "./credit.ts";

const photo = (attribution: string, license: "cc-by" | "pd") => ({
  url: "",
  source: "",
  attribution,
  license,
});

describe("shortCredit", () => {
  it("keeps the photographer and licence", () => {
    expect(
      shortCredit(
        photo(
          "(c) Ewout Knoester, some rights reserved (CC BY), uploaded by Ewout Knoester",
          "cc-by",
        ),
      ),
    ).toBe("© Ewout Knoester · CC BY");
  });

  it("drops the copyright sign for public domain photos", () => {
    expect(
      shortCredit(photo("Daderot, no known copyright restrictions (public domain)", "pd")),
    ).toBe("Daderot · Public domain");
  });
});
