import { describe, expect, it } from "vitest";
import { kindOf } from "./kinds.ts";

const lineage = (...names: string[]) => names.map((name, id) => ({ id, rank: "", name }));
const chondrichthyes = ["Animalia", "Chordata", "Chondrichthyes", "Elasmobranchii", "Neoselachii"];

describe("kindOf", () => {
  it("tells rays from sharks", () => {
    expect(kindOf(lineage(...chondrichthyes, "Batoidea", "Myliobatiformes"))).toBe("ray");
    expect(kindOf(lineage(...chondrichthyes, "Selachii", "Lamniformes"))).toBe("shark");
  });

  it("uses the most specific match", () => {
    expect(kindOf(lineage("Animalia", "Chordata", "Reptilia", "Testudines"))).toBe("turtle");
    expect(kindOf(lineage("Animalia", "Cnidaria", "Medusozoa", "Cubozoa"))).toBe("jellyfish");
  });

  it("reads the flat phylum, class and order of a WoRMS record", () => {
    expect(kindOf(lineage("Chordata", "Teleostei", "Spariformes"))).toBe("fish");
    expect(kindOf(lineage("Chordata", "Elasmobranchii", "Myliobatiformes"))).toBe("ray");
    expect(kindOf(lineage("Chordata", "Elasmobranchii", "Carcharhiniformes"))).toBe("shark");
  });

  it("falls back to other", () => {
    expect(kindOf(lineage("Animalia", "Porifera", "Demospongiae"))).toBe("other");
  });
});
