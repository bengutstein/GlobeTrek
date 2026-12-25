import { describe, expect, it } from "vitest";
import { minimumWorldZoom } from "./map-bounds";

describe("world map viewport", () => {
  it.each([
    [320, 500, 2],
    [1024, 500, 2],
    [1025, 500, 3],
    [800, 1500, 3],
    [2049, 700, 4],
  ])("fits a single world at %i by %i pixels", (width, height, expected) => {
    const zoom = minimumWorldZoom(width, height);
    expect(zoom).toBe(expected);
    expect(256 * 2 ** zoom).toBeGreaterThanOrEqual(Math.max(width, height));
  });
});
