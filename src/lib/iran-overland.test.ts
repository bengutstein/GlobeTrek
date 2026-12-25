import { describe, expect, it } from "vitest";
import { getAvailableHelpDestinations } from "./connection-help";
import { validateMove } from "./game-engine";
import { getConnections } from "./transport-data";
import type { TransportMode } from "./types";

describe("Iran overland routes", () => {
  const routes: [string, string, TransportMode][] = [
    ["yerevan-am", "tehran-ir", "bus"], ["erbil-iq", "tehran-ir", "bus"],
    ["yerevan-am", "tehran-ir", "walk"], ["baghdad-iq", "tehran-ir", "walk"],
    ["erbil-iq", "tehran-ir", "walk"], ["ankara-tr", "tehran-ir", "walk"],
  ];

  it("offers each border corridor in both directions and displays it in help", () => {
    for (const [a, b, mode] of routes) for (const [origin, destination] of [[a, b], [b, a]]) {
      const edge = getConnections(origin, destination).find((connection) => connection.mode === mode);
      expect(edge, `${origin} to ${destination} by ${mode}`).toBeDefined();
      expect(edge!.sourceUrl).toMatch(/^https:\/\//);
      expect(edge!.showRouteInHelp).toBe(true);
      expect(edge!.evidence).toContain("Iran border access and pedestrian eligibility are not independently verified");
      expect(validateMove(origin, destination, mode, [origin], 0).valid).toBe(true);
      expect(getAvailableHelpDestinations(origin, [mode], [origin], 0, destination, 0).find((item) => item.city.id === destination)).toBeDefined();
      if (mode === "walk") expect(edge!.costUsd).toBe(0);
    }
  });

  it("keeps long walks as one leg and carries border caveats into inferred journeys", () => {
    const result = validateMove("tbilisi-ge", "tehran-ir", "walk", ["tbilisi-ge"], 0);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.legs).toHaveLength(1);
      expect(result.connection.evidence).toContain("Iran border access and pedestrian eligibility are not independently verified");
    }
    const coach = getConnections("yerevan-am", "tehran-ir").find((edge) => edge.mode === "bus")!;
    expect(coach.durationMinutes).toBe(1440);
    expect(coach.route.flat().some(([lat, lon]) => Math.abs(lat - 38.87) < 0.001 && Math.abs(lon - 46.25) < 0.001)).toBe(true);
  });
});
