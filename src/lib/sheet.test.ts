import { describe, expect, it } from "vitest";
import { snapTarget, type Snap } from "./sheet.ts";

const snaps: Snap[] = [
  { target: "peek", height: 200 },
  { target: "half", height: 433 },
  { target: "full", height: 670 },
];

describe("snapTarget", () => {
  it("snaps back after a short slow pull", () => {
    expect(snapTarget(snaps, "half", 433, 470, false)).toBe("half");
    expect(snapTarget(snaps, "full", 670, 590, false)).toBe("full");
  });

  it("opens after 50px but closes only after 90px", () => {
    expect(snapTarget(snaps, "half", 433, 490, false)).toBe("full");
    expect(snapTarget(snaps, "full", 670, 600, false)).toBe("full");
    expect(snapTarget(snaps, "full", 670, 570, false)).toBe("half");
  });

  it("opens on a quick 20px flick but never closes on one", () => {
    expect(snapTarget(snaps, "half", 433, 458, true)).toBe("full");
    expect(snapTarget(snaps, "half", 433, 408, true)).toBe("half");
  });

  it("opens past the next height but closes one step at a time", () => {
    expect(snapTarget(snaps, "peek", 200, 650, false)).toBe("full");
    expect(snapTarget(snaps, "full", 670, 210, false)).toBe("half");
  });
});
