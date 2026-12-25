import { expandConnection, getCity, getConnections, getStepConnections } from "./transport-data";
import type { ChallengeBenchmarks, Connection, Journey, ScoreWeights, TransportMode } from "./types";

export const MAX_LEGS = 20;
export type MoveError = "unknown-city" | "same-city" | "visited-city" | "leg-limit" | "unavailable-connection" | "destination-too-early" | "destination-passed";

export function validateMove(origin: string, destination: string, mode: TransportMode, visited: string[], legCount: number, challenge?: { destination: string; minimumLegs: number }): { valid: true; connection: Connection; legs: Connection[] } | { valid: false; reason: MoveError } {
  if (!getCity(origin) || !getCity(destination)) return { valid: false, reason: "unknown-city" };
  if (origin === destination) return { valid: false, reason: "same-city" };
  if (visited.includes(destination)) return { valid: false, reason: "visited-city" };
  if (legCount >= MAX_LEGS) return { valid: false, reason: "leg-limit" };
  const connection = getConnections(origin, destination).find((candidate) => candidate.mode === mode);
  if (!connection) return { valid: false, reason: "unavailable-connection" };
  const legs = expandConnection(connection);
  if (legCount + legs.length > MAX_LEGS) return { valid: false, reason: "leg-limit" };
  if (legs.some((leg) => visited.includes(leg.destination))) return { valid: false, reason: "visited-city" };
  if (challenge) {
    const destinationIndex = legs.findIndex((leg) => leg.destination === challenge.destination);
    if (destinationIndex >= 0 && destinationIndex !== legs.length - 1) return { valid: false, reason: "destination-passed" };
    if (destinationIndex >= 0 && legCount + destinationIndex + 1 < challenge.minimumLegs) return { valid: false, reason: "destination-too-early" };
  }
  return { valid: true, connection, legs };
}

function journeyFromLegs(legs: Connection[]): Journey {
  return legs.reduce<Journey>((journey, leg) => ({
    legs: [...journey.legs, leg],
    costUsd: journey.costUsd + leg.costUsd,
    durationMinutes: journey.durationMinutes + leg.durationMinutes,
    distanceKm: journey.distanceKm + leg.distanceKm,
  }), { legs: [], costUsd: 0, durationMinutes: 0, distanceKm: 0 });
}

export function enumerateJourneys(origin: string, destination: string, maxLegs = MAX_LEGS): Journey[] {
  if (!getCity(origin) || !getCity(destination) || origin === destination || maxLegs < 1) return [];
  const journeys: Journey[] = [];
  const visit = (cityId: string, visited: Set<string>, legs: Connection[]) => {
    if (cityId === destination) {
      journeys.push(journeyFromLegs(legs));
      return;
    }
    if (legs.length >= maxLegs) return;
    for (const connection of getStepConnections(cityId)) {
      if (visited.has(connection.destination)) continue;
      visited.add(connection.destination);
      legs.push(connection);
      visit(connection.destination, visited, legs);
      legs.pop();
      visited.delete(connection.destination);
    }
  };
  visit(origin, new Set([origin]), []);
  return journeys;
}

type RouteLabel = {
  cityId: string;
  visited: Set<string>;
  legs: Connection[];
  costUsd: number;
  durationMinutes: number;
  distanceKm: number;
};

function dominatesLabel(first: RouteLabel, second: RouteLabel): boolean {
  // All edge costs are nonnegative and durations positive. If substituting a
  // dominating prefix creates a cycle later, removing that cycle produces a
  // valid path with no more legs, cost, or time.
  return first.legs.length <= second.legs.length && first.costUsd <= second.costUsd && first.durationMinutes <= second.durationMinutes;
}

function dominatesJourney(first: RouteLabel, second: RouteLabel): boolean {
  return first.costUsd <= second.costUsd && first.durationMinutes <= second.durationMinutes;
}

export function enumerateParetoJourneys(origin: string, destination: string, maxLegs = MAX_LEGS): Journey[] {
  if (!getCity(origin) || !getCity(destination) || origin === destination || maxLegs < 1) return [];

  const initial: RouteLabel = { cityId: origin, visited: new Set([origin]), legs: [], costUsd: 0, durationMinutes: 0, distanceKm: 0 };
  const labels = new Map<string, RouteLabel[]>([[origin, [initial]]]);
  const pending = [initial];
  let destinationLabels: RouteLabel[] = [];

  // Seed the destination frontier with direct legs so it can safely prune
  // partial journeys that already cost at least as much and take as long.
  for (const connection of getConnections(origin, destination).filter((edge) => !edge.segments)) {
    const candidate: RouteLabel = { cityId: destination, visited: new Set([origin, destination]), legs: [connection], costUsd: connection.costUsd, durationMinutes: connection.durationMinutes, distanceKm: connection.distanceKm };
    if (destinationLabels.some((label) => dominatesJourney(label, candidate))) continue;
    destinationLabels = destinationLabels.filter((label) => !dominatesJourney(candidate, label)).concat(candidate);
  }

  while (pending.length) {
    const current = pending.pop()!;
    if (!labels.get(current.cityId)?.includes(current)) continue;
    if (current.cityId === destination) {
      if (destinationLabels.some((label) => dominatesJourney(label, current))) continue;
      destinationLabels = destinationLabels.filter((label) => !dominatesJourney(current, label));
      destinationLabels.push(current);
      continue;
    }
    if (destinationLabels.some((label) => dominatesJourney(label, current))) continue;
    if (current.legs.length >= maxLegs) continue;

    for (const connection of getStepConnections(current.cityId)) {
      if (current.visited.has(connection.destination)) continue;
      const next: RouteLabel = {
        cityId: connection.destination,
        visited: new Set(current.visited).add(connection.destination),
        legs: [...current.legs, connection],
        costUsd: current.costUsd + connection.costUsd,
        durationMinutes: current.durationMinutes + connection.durationMinutes,
        distanceKm: current.distanceKm + connection.distanceKm,
      };
      const frontier = labels.get(next.cityId) ?? [];
      if (frontier.some((label) => dominatesLabel(label, next))) continue;
      labels.set(next.cityId, frontier.filter((label) => !dominatesLabel(next, label)).concat(next));
      pending.push(next);
    }
  }

  return destinationLabels.map(({ legs, costUsd, durationMinutes, distanceKm }) => ({ legs, costUsd, durationMinutes, distanceKm }));
}

export function canCompleteJourney(origin: string, destination: string, maxLegs: number, blockedCities: string[] = []): boolean {
  if (!getCity(origin) || !getCity(destination) || maxLegs < 0) return false;
  if (origin === destination) return true;
  const visited = new Set(blockedCities.filter((cityId) => cityId !== origin));
  visited.add(origin);
  const queue = [{ cityId: origin, legs: 0 }];
  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index];
    if (current.legs >= maxLegs) continue;
    for (const connection of getStepConnections(current.cityId)) {
      if (visited.has(connection.destination)) continue;
      if (connection.destination === destination) return true;
      visited.add(connection.destination);
      queue.push({ cityId: connection.destination, legs: current.legs + 1 });
    }
  }
  return false;
}

export function destinationLocked(cityId: string, destination: string, completedLegs: number, minimumLegs: number): boolean {
  return cityId === destination && completedLegs + 1 < minimumLegs;
}

// Before the minimum is reached, explore simple paths without visiting the
// destination early. Once it is reached, ordinary reachability is sufficient.
export function canCompleteWithMinimum(origin: string, destination: string, remaining: number, minimum: number, blockedCities: string[] = []): boolean {
  if (minimum <= 0) return canCompleteJourney(origin, destination, remaining, blockedCities);
  if (remaining < minimum || origin === destination || !canCompleteJourney(origin, destination, remaining, blockedCities)) return false;
  const visited = new Set(blockedCities);
  visited.add(origin);
  // Exhaustive simple-path search can grow exponentially on the dense world
  // graph. If the budget is exhausted, stay in progress instead of declaring
  // a viable route blocked; the player can still undo a dead-end leg.
  let budget = 150;
  const search = (current: string, left: number, required: number): boolean => {
    if (--budget < 0) return true;
    if (required <= 1) return canCompleteJourney(current, destination, left, [...visited].filter((id) => id !== current));
    const destinations = new Set<string>();
    for (const edge of getStepConnections(current)) {
      if (edge.destination === destination || visited.has(edge.destination) || destinations.has(edge.destination)) continue;
      destinations.add(edge.destination);
      visited.add(edge.destination);
      if (search(edge.destination, left - 1, required - 1)) return true;
      visited.delete(edge.destination);
    }
    return false;
  };
  return search(origin, remaining, minimum);
}

export function getJourneyStatus(origin: string, destination: string, legs: Connection[], minimumLegs = 0): "arrived" | "leg-limit" | "blocked" | "in-progress" {
  const visited = [origin, ...legs.map((leg) => leg.destination)];
  const current = visited[visited.length - 1];
  if (current === destination) return legs.length >= minimumLegs ? "arrived" : "blocked";
  if (legs.length >= MAX_LEGS) return "leg-limit";
  return canCompleteWithMinimum(current, destination, MAX_LEGS - legs.length, minimumLegs - legs.length, visited.slice(0, -1)) ? "in-progress" : "blocked";
}

export const DEFAULT_SCORE_WEIGHTS: ScoreWeights = { cost: 0.5, time: 0.5, imbalance: 0.25 };

// Daily scores use a known valid itinerary rather than a shorter route that
// would violate the minimum. It is a reference, not an optimality claim.
export function getReferenceBenchmarks(legs: Connection[]): ChallengeBenchmarks {
  const journey = journeyFromLegs(legs);
  return { cheapestCostUsd: journey.costUsd, fastestMinutes: journey.durationMinutes, lowestLoss: 0, cheapestJourney: journey, fastestJourney: journey, bestBalancedJourney: journey, weights: DEFAULT_SCORE_WEIGHTS };
}

export function calculateLoss(costUsd: number, durationMinutes: number, cheapestCostUsd: number, fastestMinutes: number, weights = DEFAULT_SCORE_WEIGHTS): number {
  const costLoss = Math.log((costUsd + 25) / (cheapestCostUsd + 25));
  const timeLoss = Math.log(durationMinutes / fastestMinutes);
  return weights.cost * costLoss + weights.time * timeLoss + weights.imbalance * Math.abs(costLoss - timeLoss);
}

export function getChallengeBenchmarks(origin: string, destination: string, maxLegs = MAX_LEGS, weights = DEFAULT_SCORE_WEIGHTS): ChallengeBenchmarks | null {
  const journeys = enumerateParetoJourneys(origin, destination, maxLegs);
  if (journeys.length === 0) return null;
  const cheapestJourney = journeys.reduce((best, journey) => journey.costUsd < best.costUsd ? journey : best);
  const fastestJourney = journeys.reduce((best, journey) => journey.durationMinutes < best.durationMinutes ? journey : best);
  const scoreLoss = (journey: Journey) => calculateLoss(journey.costUsd, journey.durationMinutes, cheapestJourney.costUsd, fastestJourney.durationMinutes, weights);
  const lowestLoss = Math.min(...journeys.map(scoreLoss));
  const bestBalancedJourney = journeys.reduce((best, journey) => scoreLoss(journey) < scoreLoss(best) ? journey : best);
  return { cheapestCostUsd: cheapestJourney.costUsd, fastestMinutes: fastestJourney.durationMinutes, lowestLoss, cheapestJourney, fastestJourney, bestBalancedJourney, weights };
}

export function calculateScore(costUsd: number, durationMinutes: number, benchmarks: ChallengeBenchmarks, weights = benchmarks.weights): number {
  const loss = calculateLoss(costUsd, durationMinutes, benchmarks.cheapestCostUsd, benchmarks.fastestMinutes, weights);
  return Math.max(0, Math.min(1000, Math.round(1000 * Math.exp(-(loss - benchmarks.lowestLoss)))));
}

export function summarizeJourney(legs: Connection[]): Journey {
  return journeyFromLegs(legs);
}
