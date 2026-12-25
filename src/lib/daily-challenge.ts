import { cities, getCity, getStepConnections } from "./transport-data";
import type { Connection, DailyChallenge } from "./types";

export const DAILY_REFERENCE_LEGS = 5;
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

// Use the UTC date as a seed so every player gets the same route. Construct a
// reference itinerary first so each daily puzzle has a valid route and baseline.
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
    const visited = new Set([origin.id]);
    const referenceLegs: Connection[] = [];
    let current = origin.id;
    for (let leg = 0; leg < DAILY_REFERENCE_LEGS; leg += 1) {
      // Choose the city first so routes with several modes do not dominate.
      const byDestination = new Map<string, Connection[]>();
      for (const edge of getStepConnections(current)) {
        if (!visited.has(edge.destination)) byDestination.set(edge.destination, [...(byDestination.get(edge.destination) ?? []), edge]);
      }
      const choices = [...byDestination.values()];
      if (!choices.length) break;
      const options = choices[Math.floor(random() * choices.length)];
      // Prefer public transport for a useful cost/time reference; use walking
      // where it is the only available mode.
      const transport = options.filter((edge) => edge.mode !== "walk");
      const available = transport.length ? transport : options;
      const selected = available[Math.floor(random() * available.length)];
      referenceLegs.push(selected);
      current = selected.destination;
      visited.add(current);
    }
    if (referenceLegs.length !== DAILY_REFERENCE_LEGS) continue;
    const destination = getCity(current)!;
    const category = origin.region !== destination.region ? "Intercontinental" : origin.countryCode !== destination.countryCode ? "International" : "Cross-country";
    cached = { number: dayNumber + 1, date: dateKey, category, origin: origin.id, destination: current, referenceLegs };
    return cached;
  }
  throw new Error(`No ${DAILY_REFERENCE_LEGS}-leg reference journey is available on this map`);
}
