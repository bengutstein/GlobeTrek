import { describe, expect, it } from "vitest";
import { getHelpDestinations, HELP_MODES } from "./connection-help";
import { getOutgoingConnections } from "./transport-data";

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
});
