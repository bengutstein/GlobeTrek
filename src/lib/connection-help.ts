import { getCity, getOutgoingConnections } from "./transport-data";
import type { City, Connection, TransportMode } from "./types";

export const HELP_MODES: TransportMode[] = ["walk", "bus", "fly", "boat", "train"];
export const MODE_COLORS: Record<TransportMode, string> = {
  walk: "#c47645",
  bus: "#387b67",
  fly: "#476f9d",
  boat: "#238d9a",
  train: "#b07833",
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
