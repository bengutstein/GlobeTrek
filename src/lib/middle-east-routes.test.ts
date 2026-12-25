import { describe, expect, it } from "vitest";
import { getAvailableHelpDestinations } from "./connection-help";
import { validateMove } from "./game-engine";
import { normalizeSavedLegs } from "./persistence";
import { expandConnection, getConnections } from "./transport-data";

const bus = (origin: string, destination: string) => getConnections(origin, destination).find((edge) => edge.mode === "bus")!;

describe("Middle East road connections", () => {
  it("makes Baghdad and Tehran reachable by road in both directions", () => {
    for (const [origin, destination] of [["baghdad-iq", "tehran-ir"], ["tehran-ir", "baghdad-iq"]]) {
      const connection = bus(origin, destination);
      expect(connection.sourceUrl).toBe("https://wb3dentransport.com/en/routes/iraq-iran");
      expect(connection.distanceKm).toBe(870);
      expect(connection.durationMinutes).toBe(1020);
      expect(connection.costUsd).toBe(35);
      expect(connection.showRouteInHelp).toBe(true);
      expect(connection.route.flat().some(([latitude, longitude]) => Math.abs(latitude - 34.39) < 0.0001 && Math.abs(longitude - 45.61) < 0.0001)).toBe(true);
      expect(validateMove(origin, destination, "bus", [origin], 0).valid).toBe(true);
      expect(getAvailableHelpDestinations(origin, ["bus"], [origin], 0, destination, 0).map((group) => group.city.id)).toContain(destination);
    }
    expect(bus("tehran-ir", "baghdad-iq").evidence).toContain("reverse service not independently verified");
  });

  it("uses the Turkey–Iran border and counts Ankara in the Istanbul itinerary", () => {
    const fromAnkara = bus("ankara-tr", "tehran-ir");
    expect(expandConnection(fromAnkara).map((leg) => leg.destination)).toEqual(["tehran-ir"]);
    expect(fromAnkara.distanceKm).toBe(2082);
    expect(fromAnkara.route.flat().some(([latitude, longitude]) => Math.abs(latitude - 39.72) < 0.0001 && Math.abs(longitude - 44.35) < 0.0001)).toBe(true);
    const fromIstanbul = bus("istanbul", "tehran-ir");
    expect(expandConnection(fromIstanbul).map((leg) => leg.destination)).toEqual(["ankara-tr", "tehran-ir"]);
    expect(validateMove("istanbul", "tehran-ir", "bus", ["istanbul"], 19).valid).toBe(false);
    expect(normalizeSavedLegs([{ destination: "tehran-ir", mode: "bus" }], "ankara-tr").map((leg) => leg.destination)).toEqual(["tehran-ir"]);
  });

  it("offers a sourced Iraq–Turkey route and sensible local estimates", () => {
    for (const [origin, destination] of [["ankara-tr", "erbil-iq"], ["erbil-iq", "ankara-tr"], ["baghdad-iq", "erbil-iq"], ["baghdad-iq", "basrah-iq"]]) {
      expect(bus(origin, destination).sourceUrl).toMatch(/^https:\/\//);
      expect(validateMove(origin, destination, "bus", [origin], 0).valid).toBe(true);
    }
    expect(bus("baghdad-iq", "erbil-iq").durationMinutes).toBe(330);
    expect(bus("baghdad-iq", "basrah-iq").costUsd).toBe(31);
  });
});
