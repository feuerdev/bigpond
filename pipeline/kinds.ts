import type { Lineage } from "./worms.ts";

export const kinds = [
  "fish",
  "shark",
  "ray",
  "jellyfish",
  "anemone",
  "urchin",
  "star",
  "snail",
  "shell",
  "octopus",
  "crab",
  "turtle",
  "snake",
  "mammal",
  "worm",
  "other",
] as const;
export type Kind = (typeof kinds)[number];

const kindByTaxon: Record<string, Kind> = {
  Actinopterygii: "fish",
  Teleostei: "fish",
  Holocephali: "fish",
  Myxini: "fish",
  Elasmobranchii: "shark",
  Selachii: "shark",
  Batoidea: "ray",
  Myliobatiformes: "ray",
  Rajiformes: "ray",
  Torpediniformes: "ray",
  Rhinopristiformes: "ray",
  Scyphozoa: "jellyfish",
  Cubozoa: "jellyfish",
  Hydrozoa: "jellyfish",
  Staurozoa: "jellyfish",
  Ctenophora: "jellyfish",
  Anthozoa: "anemone",
  Echinoidea: "urchin",
  Asteroidea: "star",
  Ophiuroidea: "star",
  Crinoidea: "star",
  Gastropoda: "snail",
  Polyplacophora: "snail",
  Bivalvia: "shell",
  Cephalopoda: "octopus",
  Malacostraca: "crab",
  Testudines: "turtle",
  Squamata: "snake",
  Mammalia: "mammal",
  Annelida: "worm",
  Platyhelminthes: "worm",
  Nemertea: "worm",
  Sipuncula: "worm",
};

export function kindOf(lineage: Lineage): Kind {
  for (const node of [...lineage].reverse()) {
    const kind = kindByTaxon[node.name];
    if (kind) return kind;
  }
  return "other";
}
