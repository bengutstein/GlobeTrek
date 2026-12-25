import { describe, expect, it } from "vitest";
import { getAvailableHelpDestinations } from "./connection-help";
import { validateMove } from "./game-engine";
import { getConnections } from "./transport-data";

describe("India–Africa and East Asia flights", () => {
  const routes: [string, string, string][] = [
    ["mumbai-in", "nairobi-ke", "BOM-NBO"], ["mumbai-in", "addis-ababa-et", "BOM-ADD"],
    ["mumbai-in", "dar-es-salaam-tz", "BOM-DAR"], ["mumbai-in", "cairo-eg", "BOM-CAI"],
    ["delhi-in", "addis-ababa-et", "DEL-ADD"], ["delhi-in", "cairo-eg", "DEL-CAI"],
    ["bengaluru-in", "addis-ababa-et", "BLR-ADD"], ["delhi-in", "tokyo", "DEL-HND"],
    ["delhi-in", "seoul", "DEL-ICN"], ["delhi-in", "hong-kong", "DEL-HKG"],
    ["delhi-in", "shanghai-cn", "DEL-PVG"], ["delhi-in", "guangzhou-cn", "DEL-CAN"],
    ["mumbai-in", "tokyo", "BOM-NRT"], ["mumbai-in", "hong-kong", "BOM-HKG"],
    ["bengaluru-in", "tokyo", "BLR-NRT"], ["bengaluru-in", "hong-kong", "BLR-HKG"],
    ["kolkata-in", "shanghai-cn", "CCU-PVG"],
  ];

  it("offers each sourced nonstop route in both directions as a single playable flight", () => {
    for (const [a, b, pair] of routes) for (const [origin, destination] of [[a, b], [b, a]]) {
      const flights = getConnections(origin, destination).filter((connection) => connection.mode === "fly");
      expect(flights, `${origin} to ${destination}`).toHaveLength(1);
      expect(flights[0].sourceUrl).toBe(`https://www.flightsfrom.com/${pair}`);
      expect(flights[0].evidence).toContain("nonstop");
      expect(flights[0].costUsd).toBeGreaterThan(0);
      expect(flights[0].durationMinutes).toBeGreaterThan(120);
      const move = validateMove(origin, destination, "fly", [origin], 0);
      expect(move.valid).toBe(true);
      if (move.valid) expect(move.legs).toHaveLength(1);
      expect(getAvailableHelpDestinations(origin, ["fly"], [origin], 0, destination, 0).find((group) => group.city.id === destination)).toBeDefined();
    }
  });
});
