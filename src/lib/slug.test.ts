import { describe, expect, it } from "vitest";
import { slugify } from "./slug.ts";

describe("slugify", () => {
  it("spells out German umlauts and drops other accents", () => {
    expect(slugify("Drückerfische")).toBe("drueckerfische");
    expect(slugify("Meerbrassen & Zahnbrassen")).toBe("meerbrassen-zahnbrassen");
    expect(slugify("Rascasses (poissons-scorpions)")).toBe("rascasses-poissons-scorpions");
    expect(slugify("Señoritas")).toBe("senoritas");
  });
});
