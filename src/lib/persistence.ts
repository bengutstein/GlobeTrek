import { MAX_LEGS } from "./game-engine";
import { getConnections } from "./transport-data";
import type { Connection } from "./types";

export function normalizeSavedLegs(value: unknown, origin: string, maxLegs = MAX_LEGS): Connection[] {
  if (!Array.isArray(value) || maxLegs < 1) return [];

  const legs: Connection[] = [];
  const visited = new Set([origin]);
  let currentCity = origin;

  for (const candidate of value.slice(0, maxLegs)) {
    if (!candidate || typeof candidate !== "object") break;
    const savedLeg = candidate as { destination?: unknown; mode?: unknown };
    if (typeof savedLeg.destination !== "string" || typeof savedLeg.mode !== "string") break;
    const mode = savedLeg.mode === "drive" ? "bus" : savedLeg.mode;
    const connection = getConnections(currentCity, savedLeg.destination).find((edge) => edge.mode === mode);
    if (!connection || visited.has(connection.destination)) break;
    legs.push(connection);
    visited.add(connection.destination);
    currentCity = connection.destination;
  }

  return legs;
}
