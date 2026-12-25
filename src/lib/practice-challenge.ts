import { MAX_LEGS } from "./game-engine";
import { cities, getOutgoingConnections } from "./transport-data";
import type { ChallengeCategory } from "./types";

type PracticeRoute = { category: ChallengeCategory; origin: string; destination: string };

// Breadth-first search finds every destination that fits within the leg limit.
// Choosing an origin first avoids making highly connected hubs dominate the draw.
export function generatePracticeRoute(previous?: Pick<PracticeRoute, "origin" | "destination">, random = Math.random): PracticeRoute {
  const origins = cities.filter((city) => getOutgoingConnections(city.id).length > 0);
  if (origins.length === 0) throw new Error("Practice mode requires at least one connection");

  const start = Math.floor(random() * origins.length);
  for (let offset = 0; offset < origins.length; offset += 1) {
    const origin = origins[(start + offset) % origins.length];
    const distance = new Map<string, number>([[origin.id, 0]]);
    const queue = [origin.id];
    for (let index = 0; index < queue.length; index += 1) {
      const current = queue[index];
      const steps = distance.get(current)!;
      if (steps >= MAX_LEGS) continue;
      for (const edge of getOutgoingConnections(current)) {
        if (distance.has(edge.destination)) continue;
        distance.set(edge.destination, steps + 1);
        queue.push(edge.destination);
      }
    }
    const destinations = cities.filter((city) => city.id !== origin.id && distance.has(city.id) && !(previous?.origin === origin.id && previous.destination === city.id));
    if (!destinations.length) continue;
    const destination = destinations[Math.floor(random() * destinations.length)];
    const category: ChallengeCategory = origin.region !== destination.region ? "Intercontinental" : origin.countryCode !== destination.countryCode ? "International" : "Cross-country";
    return { category, origin: origin.id, destination: destination.id };
  }
  throw new Error("No alternative practice journey is available");
}
