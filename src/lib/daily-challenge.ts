import { cities, getStepConnections } from "./transport-data";
import { MAX_LEGS } from "./game-engine";
import type { Connection, DailyChallenge } from "./types";

// Four intermediate stops require at least five travel legs.
export const DAILY_MIN_ROUTE_LEGS = 5;
export type GeneratedDailyChallenge = DailyChallenge & { referenceLegs: Connection[] };

const epoch = Date.UTC(2025, 0, 1);
let cached: GeneratedDailyChallenge | undefined;

function stableHash(value: string): number {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Choose a daily pair whose shortest possible journey has four or more stops.
// This shapes the puzzle itself without imposing an extra rule on the player.
export function generateDailyChallenge(date = new Date()): GeneratedDailyChallenge {
  const dateKey = date.toISOString().slice(0, 10);
  if (cached?.date === dateKey) return cached;
  const dayNumber = Math.floor((Date.parse(`${dateKey}T00:00:00Z`) - epoch) / 86_400_000);
  let seed = stableHash(dateKey);
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const start = Math.floor(random() * cities.length);
  for (let offset = 0; offset < cities.length; offset += 1) {
    const origin = cities[(start + offset) % cities.length];
    const paths = new Map<string, Connection[]>([[origin.id, []]]);
    const queue = [origin.id];
    for (let index = 0; index < queue.length; index += 1) {
      const current = queue[index];
      const path = paths.get(current)!;
      if (path.length >= MAX_LEGS) continue;
      const outgoing = new Map<string, Connection>();
      for (const edge of getStepConnections(current)) {
        const previous = outgoing.get(edge.destination);
        if (!previous || (previous.mode === "walk" && edge.mode !== "walk") || (previous.mode !== "walk" && edge.mode !== "walk" && edge.durationMinutes < previous.durationMinutes)) outgoing.set(edge.destination, edge);
      }
      for (const edge of outgoing.values()) {
        if (paths.has(edge.destination)) continue;
        paths.set(edge.destination, [...path, edge]);
        queue.push(edge.destination);
      }
    }
    const destinations = cities.filter((city) => (paths.get(city.id)?.length ?? 0) >= DAILY_MIN_ROUTE_LEGS);
    if (!destinations.length) continue;
    const destination = destinations[Math.floor(random() * destinations.length)];
    const referenceLegs = paths.get(destination.id)!;
    const category = origin.region !== destination.region ? "Intercontinental" : origin.countryCode !== destination.countryCode ? "International" : "Cross-country";
    cached = { number: dayNumber + 1, date: dateKey, category, origin: origin.id, destination: destination.id, referenceLegs };
    return cached;
  }
  throw new Error(`No daily journey requiring ${DAILY_MIN_ROUTE_LEGS} legs is available on this map`);
}
