import { describe, expect, it } from "vitest";
import { getAvailableHelpDestinations, HELP_MODES } from "./connection-help";
import { getConnections } from "./transport-data";

describe("Kingston flight connections", () => {
  it("offers sourced flights in both directions with valid estimates", () => {
    const destinations = ["miami", "fort-lauderdale-port", "new-york", "toronto-ca", "panama-city-pa", "havana-cu"];
    const help = getAvailableHelpDestinations("kingston-jm", HELP_MODES, ["kingston-jm"], 0, "london", 0);
    for (const destination of destinations) {
      expect(help.find((group) => group.city.id === destination)?.modes).toContain("fly");
      for (const [origin, target] of [["kingston-jm", destination], [destination, "kingston-jm"]]) {
        const flight = getConnections(origin, target).find((connection) => connection.mode === "fly" && connection.sourceUrl);
        expect(flight, `${origin} to ${target}`).toBeDefined();
        expect(flight!.distanceKm).toBeGreaterThan(0);
        expect(flight!.costUsd).toBeGreaterThan(0);
        expect(flight!.durationMinutes).toBeGreaterThan(0);
      }
    }
  });
});
