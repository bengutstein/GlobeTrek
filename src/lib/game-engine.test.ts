import { describe, expect, it } from "vitest";
import { DAILY_CHALLENGE_PAIRS, generateDailyChallenge } from "./daily-challenge";
import { calculateScore, canCompleteJourney, enumerateJourneys, enumerateParetoJourneys, getChallengeBenchmarks, validateMove } from "./game-engine";
import { normalizeSavedLegs } from "./persistence";
import { cities, getConnections, getOutgoingConnections } from "./transport-data";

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

  it("keeps representative cities and established rail connections available", () => {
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

  it("matches exhaustive scoring after adding inferred land routes", () => {
    for (const [origin, destination] of [["london", "rome"], ["calais", "amsterdam"], ["new-york", "chicago"]]) {
      const all = enumerateJourneys(origin, destination, 3);
      const nondominated = all.filter((candidate) => !all.some((other) =>
        other.costUsd <= candidate.costUsd && other.durationMinutes <= candidate.durationMinutes &&
        (other.costUsd < candidate.costUsd || other.durationMinutes < candidate.durationMinutes)));
      const key = (cost: number, duration: number) => `${cost}|${duration}`;
      const expected = new Set(nondominated.map((journey) => key(journey.costUsd, journey.durationMinutes)));
      const actual = new Set(enumerateParetoJourneys(origin, destination, 3).map((journey) => key(journey.costUsd, journey.durationMinutes)));
      expect(actual, `${origin} → ${destination}`).toEqual(expected);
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
    expect(validateMove("rome", "naples-it", "walk", ["rome"], 0).valid).toBe(true);
  });

  it("keeps operator-backed Channel services sourced and walking durations positive", () => {
    for (const [origin, destination, mode] of [["dover", "calais", "boat"], ["holyhead", "dublin", "boat"], ["harwich", "hook-of-holland", "boat"], ["paris", "amsterdam", "train"]] as const) {
      const connection = getConnections(origin, destination).find((edge) => edge.mode === mode);
      expect(connection?.sourceUrl).toMatch(/^https:\/\//);
      expect(connection?.checkedOn).toBe("2026-12-24");
      expect(getConnections(destination, origin).find((edge) => edge.mode === mode)?.sourceUrl).toBe(connection?.sourceUrl);
    }
    for (const city of cities) {
      for (const edge of getOutgoingConnections(city.id)) expect(edge.durationMinutes, edge.id).toBeGreaterThan(0);
    }
  });

  it("limits the atlas and retains sourced connections across several regions", () => {
    expect(cities.length).toBeLessThanOrEqual(300);
    expect(new Set(cities.map((city) => city.id)).size).toBe(cities.length);
    for (const [origin, destination, mode] of [["new-york", "philadelphia-us", "train"], ["toronto-ca", "montre-al-ca", "train"], ["tokyo", "kyoto-jp", "train"], ["buenos-aires-ar", "montevideo-uy", "boat"], ["wellington", "picton", "boat"]] as const) {
      expect(getConnections(origin, destination).find((edge) => edge.mode === mode)?.sourceUrl).toMatch(/^https:\/\//);
    }
  });

  it("connects every listed contiguous US city by road and walking but not Honolulu", () => {
    const mainland = cities.filter((city) => city.countryCode === "US" && city.id !== "honolulu");
    for (const from of mainland) {
      for (const to of mainland) {
        if (from.id === to.id) continue;
        const modes = getConnections(from.id, to.id).map((edge) => edge.mode);
        expect(modes, `${from.id} to ${to.id}`).toContain("drive");
        expect(modes, `${from.id} to ${to.id}`).toContain("walk");
      }
      expect(getConnections(from.id, "honolulu").some((edge) => edge.mode === "walk" || edge.mode === "drive")).toBe(false);
    }
    expect(getConnections("houston-us", "los-angeles").find((edge) => edge.mode === "fly")?.sourceUrl).toContain("southwest.com");
    expect(getConnections("houston-us", "los-angeles").find((edge) => edge.mode === "train")?.sourceUrl).toContain("amtrak.com");
  });

  it("combines connected land corridors without inventing sea crossings", () => {
    const inferred = getConnections("paris", "milan").find((edge) => edge.mode === "drive");
    const first = getConnections("paris", "lyon").find((edge) => edge.mode === "drive")!;
    const second = getConnections("lyon", "milan").find((edge) => edge.mode === "drive")!;
    expect(inferred?.evidence).toContain("via Lyon");
    expect(inferred?.distanceKm).toBe(first.distanceKm + second.distanceKm);
    expect(inferred?.costUsd).toBe(first.costUsd + second.costUsd);
    expect(inferred?.durationMinutes).toBe(first.durationMinutes + second.durationMinutes);
    expect(inferred?.route).toEqual([...first.route, ...second.route]);
    expect(getConnections("milan", "paris").some((edge) => edge.mode === "drive")).toBe(true);
    expect(getConnections("calais", "brussels").some((edge) => edge.mode === "walk" && edge.evidence.includes("via Paris"))).toBe(true);
    expect(getConnections("london", "rome").some((edge) => edge.mode === "drive")).toBe(true);
    expect(getConnections("london", "rome").some((edge) => edge.mode === "walk")).toBe(false);
    expect(getConnections("athens", "santorini").some((edge) => edge.mode === "drive" || edge.mode === "walk")).toBe(false);
  });

  it("does not invent airport services from geographic proximity", () => {
    expect(getOutgoingConnections("kyiv-ua").filter((edge) => edge.mode === "fly")).toEqual([]);
    expect(getOutgoingConnections("queens-us").filter((edge) => edge.mode === "fly")).toEqual([]);
    expect(getConnections("london", "buenos-aires-ar").filter((edge) => edge.mode === "fly")).toEqual([]);
    expect(getConnections("singapore-sg", "london").find((edge) => edge.mode === "fly")?.sourceUrl).toContain("singaporeair.com");
  });

  it("connects the reviewed international hubs through source-backed routes", () => {
    for (const [origin, destination] of [["singapore-sg", "jakarta-id"], ["singapore-sg", "tokyo"], ["addis-ababa-et", "nairobi-ke"], ["addis-ababa-et", "johannesburg-za"], ["buenos-aires-ar", "santiago-cl"], ["london", "dubai-ae"]]) {
      const forward = getConnections(origin, destination).find((edge) => edge.mode === "fly");
      const reverse = getConnections(destination, origin).find((edge) => edge.mode === "fly");
      expect(forward?.sourceUrl, `${origin}–${destination}`).toMatch(/^https:\/\//);
      expect(reverse?.sourceUrl).toBe(forward?.sourceUrl);
      expect(forward?.costUsd).toBeGreaterThan(0);
      expect(forward?.durationMinutes).toBeGreaterThan(0);
    }
    expect(canCompleteJourney("nairobi-ke", "tokyo", 6)).toBe(true);
    expect(canCompleteJourney("santiago-cl", "london", 6)).toBe(true);
  });

  it("offers cross-continent connections through airport hubs", () => {
    for (const [origin, destination] of [["madrid", "casablanca-ma"], ["new-york", "casablanca-ma"], ["new-york", "dakar-sn"], ["new-york", "accra-gh"], ["new-york", "santo-domingo-do"], ["dubai-ae", "nairobi-ke"], ["sydney", "santiago-cl"], ["chicago", "tokyo"], ["new-york", "johannesburg-za"], ["madrid", "guatemala-city-gt"]]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const flight = getConnections(from, to).find((edge) => edge.mode === "fly");
        expect(flight?.sourceUrl, `${from} → ${to}`).toMatch(/^https:\/\//);
        expect(flight?.costUsd).toBeGreaterThan(0);
      }
    }
    for (const [origin, destination] of [["chicago", "casablanca-ma"], ["los-angeles", "dakar-sn"], ["santo-domingo-do", "sydney"], ["madrid", "nairobi-ke"], ["guatemala-city-gt", "tokyo"]]) {
      expect(canCompleteJourney(origin, destination, 6), `${origin} → ${destination}`).toBe(true);
    }
  });

  it("exposes documented airport and Mediterranean ferry links in both directions", () => {
    for (const [origin, destination, mode] of [["naples-it", "palermo-it", "boat"], ["genoa-it", "palermo-it", "boat"], ["genoa-it", "tunis-tn", "boat"], ["genoa-it", "barcelona", "boat"], ["palermo-it", "tunis-tn", "boat"], ["barcelona", "algiers-dz", "boat"], ["valencia-es", "oran-dz", "boat"], ["dubai-ae", "mumbai-in", "fly"], ["dubai-ae", "cairo-eg", "fly"], ["dubai-ae", "bangkok-th", "fly"], ["sydney", "brisbane-au", "fly"]] as const) {
      const forward = getConnections(origin, destination).find((edge) => edge.mode === mode);
      const reverse = getConnections(destination, origin).find((edge) => edge.mode === mode);
      expect(forward?.sourceUrl, `${origin} → ${destination}`).toMatch(/^https:\/\//);
      expect(reverse?.sourceUrl).toBe(forward?.sourceUrl);
      expect(forward?.durationMinutes).toBeGreaterThan(0);
      expect(forward?.costUsd).toBeGreaterThan(0);
    }
    expect(getConnections("valencia-es", "algiers-dz").find((edge) => edge.mode === "boat")?.durationMinutes).toBe(840);
    expect(getConnections("algiers-dz", "valencia-es").find((edge) => edge.mode === "boat")?.durationMinutes).toBe(930);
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
