import { describe, expect, it } from "vitest";
import { getAvailableHelpDestinations, HELP_MODES } from "./connection-help";
import { validateMove } from "./game-engine";
import { getConnections } from "./transport-data";
import type { TransportMode } from "./types";

describe("India, China and transatlantic services", () => {
  const pairs: [string, string, TransportMode][] = [
    ["delhi-in", "mumbai-in", "train"], ["delhi-in", "kolkata-in", "train"],
    ["delhi-in", "bengaluru-in", "train"], ["mumbai-in", "bengaluru-in", "train"],
    ["mumbai-in", "kolkata-in", "train"], ["beijing-cn", "tianjin-cn", "train"],
    ["tianjin-cn", "shanghai-cn", "train"], ["beijing-cn", "guangzhou-cn", "train"],
    ["shanghai-cn", "guangzhou-cn", "train"], ["guangzhou-cn", "hong-kong", "train"],
    ["mumbai-in", "bengaluru-in", "fly"], ["mumbai-in", "colombo-lk", "fly"],
    ["delhi-in", "london", "fly"], ["beijing-cn", "guangzhou-cn", "fly"],
    ["chicago", "paris", "fly"], ["miami", "london", "fly"],
    ["sa-o-paulo-br", "lisbon", "fly"], ["sa-o-paulo-br", "paris", "fly"],
    ["sa-o-paulo-br", "casablanca-ma", "fly"], ["sa-o-paulo-br", "cape-town-za", "fly"],
    ["sa-o-paulo-br", "luanda-ao", "fly"], ["sa-o-paulo-br", "addis-ababa-et", "fly"],
    ["montre-al-ca", "casablanca-ma", "fly"], ["montre-al-ca", "algiers-dz", "fly"],
  ];

  it("offers sourced, playable services in both directions", () => {
    for (const [a, b, mode] of pairs) for (const [origin, destination] of [[a, b], [b, a]]) {
      const service = getConnections(origin, destination).find((connection) => connection.mode === mode && connection.sourceUrl);
      expect(service, `${origin} → ${destination} by ${mode}`).toBeDefined();
      expect(service!.costUsd).toBeGreaterThan(0);
      expect(service!.durationMinutes).toBeGreaterThan(0);
      expect(validateMove(origin, destination, mode, [origin], 0).valid).toBe(true);
      expect(getAvailableHelpDestinations(origin, HELP_MODES, [origin], 0, "sydney", 0).find((item) => item.city.id === destination)?.modes).toContain(mode);
    }
  });

  it("uses plausible timetabled rail durations", () => {
    const train = (a: string, b: string) => getConnections(a, b).find((edge) => edge.mode === "train")!;
    expect(train("delhi-in", "mumbai-in").durationMinutes).toBeGreaterThanOrEqual(900);
    expect(train("delhi-in", "bengaluru-in").durationMinutes).toBeGreaterThanOrEqual(2000);
    expect(train("mumbai-in", "kolkata-in").durationMinutes).toBeGreaterThanOrEqual(1900);
    expect(train("guangzhou-cn", "hong-kong").durationMinutes).toBeLessThan(180);
  });
});
