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

  it("names the uploader of a CC0 photo", () => {
    expect(
      shortCredit({
        url: "",
        source: "",
        attribution: "no rights reserved, uploaded by Maria Lopez",
        license: "cc0",
      }),
    ).toBe("Maria Lopez · CC0");
  });

  it("decodes an ampersand in the name", () => {
    expect(shortCredit(photo("(c) Tom &amp; Ana, some rights reserved (CC BY)", "cc-by"))).toBe(
      "© Tom & Ana · CC BY",
    );
  });

  it("drops the copyright sign for public domain photos", () => {
    expect(
      shortCredit(photo("Daderot, no known copyright restrictions (public domain)", "pd")),
    ).toBe("Daderot · Public domain");
  });
});
