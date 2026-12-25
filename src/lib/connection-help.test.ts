import { describe, expect, it } from "vitest";
import { getAvailableHelpDestinations, getHelpDestinations, getHelpLine, HELP_MODES } from "./connection-help";
import { getCity, getConnections, getOutgoingConnections } from "./transport-data";

describe("connection help", () => {
  it("shows every outgoing connection grouped by destination and mode", () => {
    const groups = getHelpDestinations("london", HELP_MODES, ["london", "paris"]);
    const outgoing = getOutgoingConnections("london");
    expect(groups.flatMap((group) => group.connections)).toHaveLength(outgoing.length);
    expect(new Set(groups.map((group) => group.city.id)).size).toBe(groups.length);
    const paris = groups.find((group) => group.city.id === "paris");
    expect(paris?.visited).toBe(true);
    expect(paris?.modes).toEqual(expect.arrayContaining(["bus", "train", "fly"]));
    expect(paris?.connections.every((connection) => connection.destination === "paris")).toBe(true);
  });

  it("filters modes and updates destinations for the current city", () => {
    const flights = getHelpDestinations("nairobi-ke", ["fly"], []);
    expect(flights.length).toBeGreaterThan(0);
    expect(flights.every((group) => group.modes.length === 1 && group.modes[0] === "fly")).toBe(true);
    const trains = getHelpDestinations("nairobi-ke", ["train"], []);
    expect(trains.map((group) => group.city.id)).toContain("mombasa-ke");
    expect(trains.flatMap((group) => group.connections).every((edge) => edge.origin === "nairobi-ke")).toBe(true);
    expect(getHelpDestinations("nairobi-ke", [], [])).toEqual([]);
    expect(getHelpDestinations("unknown", HELP_MODES, [])).toEqual([]);
  });

  it("shows all usable modes from the current city and respects journey restrictions", () => {
    const groups = getAvailableHelpDestinations("paris", HELP_MODES, ["paris", "lyon"], 1, "milan", 5);
    const lyon = groups.find((group) => group.city.id === "lyon");
    expect(lyon?.visited).toBe(true);
    expect(lyon?.modes).toContain("bus");
    expect(groups.every((group) => group.city.id !== "milan")).toBe(true);
    expect(groups.some((group) => group.city.id === "brussels")).toBe(true);
    expect(groups.flatMap((group) => group.connections).every((connection) => connection.origin === "paris")).toBe(true);
    const brussels = getAvailableHelpDestinations("brussels", HELP_MODES, ["paris", "brussels"], 1, "milan", 0);
    expect(brussels.flatMap((group) => group.connections).every((connection) => connection.origin === "brussels")).toBe(true);
    expect(brussels.find((group) => group.city.id === "paris")?.visited).toBe(true);
  });

  it("draws schematic lines from the current city, including across the date line", () => {
    const inferred = getConnections("paris", "milan").find((connection) => connection.mode === "bus")!;
    const line = getHelpLine(inferred);
    expect(line[0][0][0]).toBeCloseTo(getCity("paris")!.coordinates[0]);
    expect(line[0][0][1]).toBeCloseTo(getCity("paris")!.coordinates[1]);
    expect(line.at(-1)?.at(-1)?.[0]).toBeCloseTo(getCity("milan")!.coordinates[0]);
    expect(line.at(-1)?.at(-1)?.[1]).toBeCloseTo(getCity("milan")!.coordinates[1]);
    const flight = getConnections("new-york", "tokyo").find((connection) => connection.mode === "fly")!;
    const dateLine = getHelpLine(flight);
    expect(dateLine).toHaveLength(2);
    for (const segment of dateLine) for (let index = 1; index < segment.length; index += 1) {
      expect(Math.abs(segment[index][1] - segment[index - 1][1])).toBeLessThanOrEqual(180);
    }
  });
});
