import { describe, expect, it } from "vitest";
import { getAvailableHelpDestinations } from "./connection-help";
import { canSelectMapCity, mapCityKind } from "./map-city-state";

describe("map city availability", () => {
  const context = {
    currentId: "london", originId: "paris", destinationId: "tokyo", selectedId: "tokyo",
    reachableCities: new Set(["paris", "brussels"]), hubCities: new Set(["brussels", "tokyo"]),
    journeyComplete: false, selectionEnabled: true,
  };

  it("greys unavailable cities while keeping the destination identifiable", () => {
    expect(mapCityKind("tokyo", context)).toBe("destination-unreachable");
    expect(canSelectMapCity("tokyo", context)).toBe(false);
    expect(mapCityKind("tokyo", { ...context, reachableCities: new Set(["tokyo"]) })).toBe("destination");
    expect(mapCityKind("tokyo", { ...context, currentId: "tokyo", journeyComplete: true })).toBe("destination-current");
    expect(mapCityKind("brussels", context)).toBe("reachable-hub");
    expect(canSelectMapCity("brussels", context)).toBe(true);
    expect(canSelectMapCity("paris", context)).toBe(true); // Returning to a visited city is allowed.
    expect(canSelectMapCity("london", context)).toBe(false);
  });

  it("keeps the starting city identifiable when you are there or cannot return", () => {
    expect(mapCityKind("london", { ...context, originId: "london" })).toBe("start-current");
    const unreachableStart = { ...context, reachableCities: new Set(["brussels"]) };
    expect(mapCityKind("paris", unreachableStart)).toBe("start-unreachable");
    expect(canSelectMapCity("paris", unreachableStart)).toBe(false);
    expect(mapCityKind("paris", context)).toBe("start");
  });

  it("uses the filtered, valid connections for selection", () => {
    const destinations = getAvailableHelpDestinations("nairobi-ke", ["train"], ["nairobi-ke"], 0, "london", 0);
    const filtered = { ...context, currentId: "nairobi-ke", reachableCities: new Set(destinations.map((group) => group.city.id)) };
    expect(canSelectMapCity("mombasa-ke", filtered)).toBe(true);
    expect(canSelectMapCity("london", filtered)).toBe(false);
    expect(mapCityKind("london", filtered)).toBe("unreachable");
  });

  it("disables selection during travel and restores normal markers for route review", () => {
    expect(canSelectMapCity("paris", { ...context, selectionEnabled: false })).toBe(false);
    const finished = { ...context, journeyComplete: true };
    expect(canSelectMapCity("brussels", finished)).toBe(false);
    expect(mapCityKind("tokyo", finished)).toBe("destination");
    expect(mapCityKind("brussels", finished)).toBe("hub");
  });
});
