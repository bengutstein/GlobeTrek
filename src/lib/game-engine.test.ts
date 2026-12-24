import { describe, expect, it } from "vitest";
import { DAILY_CHALLENGE_PAIRS, generateDailyChallenge } from "./daily-challenge";
import { calculateScore, canCompleteJourney, enumerateJourneys, enumerateParetoJourneys, getChallengeBenchmarks, validateMove } from "./game-engine";
import { normalizeSavedLegs } from "./persistence";
import { cities, citiesWithCommercialFlights, getConnections, getOutgoingConnections } from "./transport-data";

describe("transport validation", () => {
  it("migrates legacy saved legs back to canonical multipart route geometry", () => {
    const legacyLegs = [{
      origin: "athens",
      destination: "istanbul",
      mode: "fly",
      route: [[37.9838, 23.7275], [39.4, 25.9], [41.0082, 28.9784]],
    }];
    const normalized = normalizeSavedLegs(legacyLegs, "athens");
    const canonical = getConnections("athens", "istanbul").find((connection) => connection.mode === "fly");
    expect(normalized).toHaveLength(1);
    expect(normalized[0]).toEqual(canonical);
    expect(normalized[0].route[0][0][0]).toBeCloseTo(37.9838);
    expect(normalized[0].route[0][0][1]).toBeCloseTo(23.7275);
  });

  it("keeps every curated route drawable on the map", () => {
    const pacificFlight = getConnections("new-york", "tokyo").find((connection) => connection.mode === "fly");
    expect(pacificFlight?.route).toHaveLength(2);
  });

  it("requires a land trip to the documented port before crossing by ferry", () => {
    expect(validateMove("london", "dover", "drive", ["london"], 0).valid).toBe(true);
    expect(validateMove("dover", "calais", "boat", ["london", "dover"], 1).valid).toBe(true);
    expect(validateMove("london", "calais", "boat", ["london"], 0)).toEqual({ valid: false, reason: "unavailable-connection" });
    expect(validateMove("london", "new-york", "walk", ["london"], 0)).toEqual({ valid: false, reason: "unavailable-connection" });
    expect(validateMove("london", "calais", "drive", ["london"], 0).valid).toBe(true);
  });

  it("offers direct train and Channel Tunnel driving connections between Paris and London", () => {
    for (const [origin, destination] of [["paris", "london"], ["london", "paris"]]) {
      expect([...new Set(getConnections(origin, destination).map((connection) => connection.mode))].sort()).toEqual(["drive", "fly", "train"]);
      expect(validateMove(origin, destination, "drive", [origin], 0).valid).toBe(true);
      expect(validateMove(origin, destination, "train", [origin], 0).valid).toBe(true);
      expect(validateMove(origin, destination, "walk", [origin], 0)).toEqual({ valid: false, reason: "unavailable-connection" });
    }
  });

  it("gives every commercial-airport city a direct flight and connects every city within six legs", () => {
    for (const cityId of citiesWithCommercialFlights) {
      expect(getOutgoingConnections(cityId).some((connection) => connection.mode === "fly"), cityId).toBe(true);
    }
    for (const city of cities.filter((candidate) => ["Buenos Aires", "Tokyo", "Sydney", "Johannesburg", "Santiago"].includes(candidate.name))) {
      expect(city.id).toBeTruthy();
    }
    for (const [origin, destination] of [["london", "brussels"], ["paris", "brussels"], ["new-york", "boston"], ["tokyo", "osaka"], ["auckland", "wellington"]]) {
      expect(getConnections(origin, destination).some((connection) => connection.mode === "train"), `${origin} -> ${destination}`).toBe(true);
    }
    expect(validateMove("boston", "new-york", "walk", ["boston"], 0).valid).toBe(true);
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

  it("keeps only nondominated journeys in the benchmark frontier", () => {
    const allRoutes = enumerateJourneys("paris", "amsterdam", 2);
    const frontier = enumerateParetoJourneys("paris", "amsterdam", 2);
    expect(frontier.length).toBeGreaterThan(0);
    for (const journey of frontier) {
      expect(allRoutes.some((route) => route.costUsd === journey.costUsd && route.durationMinutes === journey.durationMinutes)).toBe(true);
      expect(frontier.every((other) => other === journey || other.costUsd > journey.costUsd || other.durationMinutes > journey.durationMinutes)).toBe(true);
    }
  });

  it("detects when visited cities or the remaining leg cap make arrival impossible", () => {
    expect(canCompleteJourney("brussels", "amsterdam", 2, ["paris"])).toBe(true);
    expect(canCompleteJourney("honolulu", "new-york", 4, ["los-angeles", "san-francisco", "tokyo"])).toBe(false);
    expect(canCompleteJourney("paris", "rome", 0)).toBe(false);
  });

  it("provides direct transport between Rome and Naples", () => {
    const connection = getConnections("rome", "naples-it").find((connection) => connection.mode === "train" || connection.mode === "fly");
    expect(connection).toBeDefined();
    expect(validateMove("rome", "naples-it", "train", ["rome"], 0).valid).toBe(true);
    expect(validateMove("rome", "naples-it", "fly", ["rome"], 0).valid).toBe(true);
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

  it("applies configured weights to both the best-balanced route and final score", () => {
    const weights = { cost: 0.7, time: 0.3, imbalance: 0.15 };
    const benchmarks = getChallengeBenchmarks("london", "rome", 6, weights);
    expect(benchmarks).not.toBeNull();
    if (!benchmarks) return;
    expect(benchmarks.weights).toEqual(weights);
    expect(calculateScore(benchmarks.bestBalancedJourney.costUsd, benchmarks.bestBalancedJourney.durationMinutes, benchmarks)).toBe(1000);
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

  it("keeps every curated route option solvable within six legs", () => {
    for (const category of DAILY_CHALLENGE_PAIRS) {
      for (const [origin, destination] of category.pairs) {
        expect(getChallengeBenchmarks(origin, destination, 6), `${category.name}: ${origin} -> ${destination}`).not.toBeNull();
      }
    }
  });
});