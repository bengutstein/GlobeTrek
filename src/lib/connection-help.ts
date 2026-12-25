import { getCity, getOutgoingConnections } from "./transport-data";
import { validateMove } from "./game-engine";
import type { City, Connection, GeoPoint, TransportMode } from "./types";

export const HELP_MODES: TransportMode[] = ["walk", "bus", "fly", "boat", "train"];
export const MODE_COLORS: Record<TransportMode, string> = {
  walk: "#c47645",
  bus: "#387b67",
  fly: "#476f9d",
  boat: "#238d9a",
  train: "#b07833",
};
export const MODE_DASHES: Record<TransportMode, string> = {
  walk: "2 7",
  bus: "12 5",
  fly: "6 5",
  boat: "3 8",
  train: "12 4 2 4",
};

export type HelpDestination = {
  city: City;
  modes: TransportMode[];
  connections: Connection[];
  visited: boolean;
};

export function getHelpDestinations(origin: string, enabledModes: readonly TransportMode[], visited: readonly string[]): HelpDestination[] {
  const modes = new Set(enabledModes);
  const visitedCities = new Set(visited);
  const grouped = new Map<string, HelpDestination>();
  for (const connection of getOutgoingConnections(origin)) {
    if (!modes.has(connection.mode)) continue;
    const city = getCity(connection.destination);
    if (!city) continue;
    let group = grouped.get(city.id);
    if (!group) {
      group = { city, modes: [], connections: [], visited: visitedCities.has(city.id) };
      grouped.set(city.id, group);
    }
    if (!group.modes.includes(connection.mode)) group.modes.push(connection.mode);
    group.connections.push(connection);
  }
  return [...grouped.values()].map((group) => ({ ...group, modes: HELP_MODES.filter((mode) => group.modes.includes(mode)) }))
    .sort((a, b) => a.city.name.localeCompare(b.city.name) || a.city.country.localeCompare(b.city.country));
}

export function getAvailableHelpDestinations(origin: string, enabledModes: readonly TransportMode[], visited: readonly string[], legCount: number, destination: string, minimumLegs: number): HelpDestination[] {
  return getHelpDestinations(origin, enabledModes, visited).flatMap((group) => {
    const connections = group.connections.filter((connection) => validateMove(origin, group.city.id, connection.mode, [...visited], legCount, { destination, minimumLegs }).valid);
    return connections.length ? [{ ...group, connections, modes: group.modes.filter((mode) => connections.some((connection) => connection.mode === mode)) }] : [];
  });
}

// These are schematic lines, not turn-by-turn routes. Drawing each option from
// the current city to its destination keeps inferred itineraries distinguishable
// even when their underlying paths share the same corridors.
export function getHelpLine(connection: Connection): GeoPoint[][] {
  if (connection.showRouteInHelp) return connection.route;
  const from = getCity(connection.origin);
  const to = getCity(connection.destination);
  if (!from || !to) return [];
  const [startLat, startLon] = from.coordinates;
  const [endLat, endLon] = to.coordinates;
  const delta = ((endLon - startLon + 540) % 360) - 180;
  const bend = { walk: -0.08, bus: -0.04, fly: 0.08, boat: 0.04, train: 0 }[connection.mode] * Math.min(100, Math.hypot(delta, endLat - startLat));
  const pieces: GeoPoint[][] = [[]];
  let previousLon = startLon;
  let previousLat = startLat;
  for (let index = 0; index <= 24; index += 1) {
    const progress = index / 24;
    const longitude = startLon + delta * progress;
    const latitude = Math.max(-85, Math.min(85, startLat + (endLat - startLat) * progress + Math.sin(Math.PI * progress) * bend));
    const wrapped = ((longitude + 180) % 360 + 360) % 360 - 180;
    if (index > 0 && Math.abs(wrapped - (((previousLon + 180) % 360 + 360) % 360 - 180)) > 180) {
      const boundary = longitude > previousLon ? 180 : -180;
      const crossingLat = previousLat + (latitude - previousLat) * ((boundary - previousLon) / (longitude - previousLon));
      pieces[pieces.length - 1].push([crossingLat, boundary]);
      pieces.push([[crossingLat, -boundary]]);
    }
    pieces[pieces.length - 1].push([latitude, wrapped]);
    previousLon = longitude;
    previousLat = latitude;
  }
  return pieces.filter((piece) => piece.length > 1);
}
