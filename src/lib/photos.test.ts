import { describe, expect, it } from "vitest";
import { photoSrcset, photoUrl } from "./photos.ts";

const photo = {
  url: "https://inaturalist-open-data.s3.amazonaws.com/photos/223313/medium.jpeg",
  attribution: "(c) Someone, some rights reserved (CC BY)",
  license: "cc-by" as const,
  source: "https://www.inaturalist.org/photos/223313",
};

describe("photoUrl", () => {
  it("swaps the iNaturalist size in the file name", () => {
    expect(photoUrl(photo, "large")).toBe(
      "https://inaturalist-open-data.s3.amazonaws.com/photos/223313/large.jpeg",
    );
  });

  it("lists widths for srcset", () => {
    expect(photoSrcset(photo, ["small", "medium"])).toBe(
      "https://inaturalist-open-data.s3.amazonaws.com/photos/223313/small.jpeg 240w, https://inaturalist-open-data.s3.amazonaws.com/photos/223313/medium.jpeg 500w",
    );
  });
});
