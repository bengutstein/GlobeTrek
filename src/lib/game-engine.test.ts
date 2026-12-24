import { describe, expect, it } from "vitest";
import { generateDailyChallenge } from "./daily-challenge";
import { calculateScore, enumerateJourneys, getChallengeBenchmarks, validateMove } from "./game-engine";

describe("transport validation", () => {
  it("allows curated connections and rejects unsupported ocean crossings", () => {
    expect(validateMove("london", "calais", "boat", ["london"], 0).valid).toBe(true);
    expect(validateMove("london", "new-york", "walk", ["london"], 0)).toEqual({ valid: false, reason: "unavailable-connection" });
    expect(validateMove("london", "calais", "drive", ["london"], 0)).toEqual({ valid: false, reason: "unavailable-connection" });
  });

  it("rejects revisits and journeys over the six-leg limit", () => {
    expect(validateMove("paris", "brussels", "drive", ["paris", "brussels"], 1)).toEqual({ valid: false, reason: "visited-city" });
    expect(validateMove("paris", "brussels", "drive", ["paris"], 6)).toEqual({ valid: false, reason: "leg-limit" });
  });

  it("enumerates only loop-free journeys within the leg cap", () => {
    const routes = enumerateJourneys("rome", "santorini", 3);
    expect(routes.length).toBeGreaterThan(0);
    expect(routes.every((journey) => journey.legs.length <= 3)).toBe(true);
    expect(routes.every((journey) => new Set(journey.legs.map((leg) => leg.origin)).size === journey.legs.length)).toBe(true);
  });
});

describe("journey scoring", () => {
  it("scores the best balanced journey at 1,000 and clamps large losses", () => {
    const benchmarks = getChallengeBenchmarks("london", "rome");
    expect(benchmarks).not.toBeNull();
    if (!benchmarks) return;
    expect(calculateScore(benchmarks.bestBalancedJourney.costUsd, benchmarks.bestBalancedJourney.durationMinutes, benchmarks)).toBe(1000);
    expect(calculateScore(1e12, 1e12, benchmarks)).toBe(0);
  });
});

describe("daily challenge generation", () => {
  it("is deterministic by UTC date and rotates its category", () => {
    const localDate = new Date("2026-12-24T23:00:00-08:00");
    expect(generateDailyChallenge(localDate)).toEqual(generateDailyChallenge(new Date("2026-12-25T00:00:00Z")));
    expect(generateDailyChallenge(new Date("2026-12-24T00:00:00Z")).category).not.toBe(
      generateDailyChallenge(new Date("2026-12-25T00:00:00Z")).category,
    );
  });

  it("produces a solvable puzzle every day for a full category cycle", () => {
    for (let offset = 0; offset < 35; offset += 1) {
      const challenge = generateDailyChallenge(new Date(Date.UTC(2026, 0, 1 + offset)));
      expect(getChallengeBenchmarks(challenge.origin, challenge.destination)).not.toBeNull();
    }
  });
});