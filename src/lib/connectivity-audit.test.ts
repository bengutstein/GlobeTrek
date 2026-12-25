import { describe, expect, it } from "vitest";
import { getAvailableHelpDestinations } from "./connection-help";
import { validateMove } from "./game-engine";
import { cities, getConnections, getOutgoingConnections } from "./transport-data";

describe("world map connectivity", () => {
  it("gives every playable city at least two destinations when supported by the map", () => {
    const exceptions = cities.filter((city) => new Set(getOutgoingConnections(city.id).map((edge) => edge.destination)).size < 2).map((city) => city.id);
    // Hamhung has no other verified playable neighbor without passing Pyongyang.
    expect(exceptions).toEqual(["hamhu-ng-kp"]);
  });

  it("connects Baku and Tbilisi and labels restricted road crossings", () => {
    for (const [origin, destination] of [["tbilisi-ge", "baku-az"], ["baku-az", "tbilisi-ge"]]) {
      for (const mode of ["bus", "walk", "train", "fly"] as const) {
        const edge = getConnections(origin, destination).find((connection) => connection.mode === mode);
        expect(edge, `${origin} to ${destination} by ${mode}`).toBeDefined();
        expect(validateMove(origin, destination, mode, [origin], 0).valid).toBe(true);
        expect(getAvailableHelpDestinations(origin, [mode], [origin], 0, destination, 0).find((group) => group.city.id === destination)).toBeDefined();
        if (mode === "bus" || mode === "walk") {
          expect(edge!.evidence).toContain("currently restricts ordinary passenger road crossings");
          expect(edge!.showRouteInHelp).toBe(true);
          expect(edge!.route.flat().some(([lat, lon]) => Math.abs(lat - 41.32) < 0.001 && Math.abs(lon - 45.09) < 0.001)).toBe(true);
        }
      }
    }
    expect(getConnections("baku-az", "istanbul").find((edge) => edge.mode === "bus")?.evidence).toContain("currently restricted");
  });

  it("adds sourced routes to formerly isolated cities", () => {
    for (const [origin, destination] of [["bimini-port", "miami"], ["alexandria-eg", "jeddah-sa"], ["kabul-af", "istanbul"], ["budta-ph", "quezon-city-ph"], ["santiago-de-cuba-cu", "kingston-jm"], ["helsinki-fi", "london"]]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const edge = getConnections(from, to).find((connection) => connection.mode === "fly");
        expect(edge?.sourceUrl, `${from} to ${to}`).toMatch(/^https:\/\//);
        expect(validateMove(from, to, "fly", [from], 0).valid).toBe(true);
      }
    }
  });
});
