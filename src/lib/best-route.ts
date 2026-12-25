import { calculateLoss, MAX_LEGS, summarizeJourney, validateMove } from "./game-engine";
import { cities, getStepConnections } from "./transport-data";
import type { ChallengeBenchmarks, Connection, Journey } from "./types";

export type BestRouteResult = { journey: Journey; optimal: boolean };

// Lower bounds ignore the minimum-leg requirement. They are therefore
// optimistic and can guide the search without excluding a better valid route.
function lowerBounds(destination: string, metric: "costUsd" | "durationMinutes"): Map<string, number> {
  const incoming = new Map<string, Connection[]>();
  for (const city of cities) for (const edge of getStepConnections(city.id)) {
    const edges = incoming.get(edge.destination) ?? [];
    edges.push(edge);
    incoming.set(edge.destination, edges);
  }
  const distances = new Map<string, number>([[destination, 0]]);
  const settled = new Set<string>();
  while (true) {
    let next: string | undefined;
    for (const [city, distance] of distances) if (!settled.has(city) && (next === undefined || distance < distances.get(next)!)) next = city;
    if (next === undefined) break;
    settled.add(next);
    for (const edge of incoming.get(next) ?? []) {
      const candidate = distances.get(next)! + edge[metric];
      if (candidate < (distances.get(edge.origin) ?? Infinity)) distances.set(edge.origin, candidate);
    }
  }
  return distances;
}

function validSeed(origin: string, destination: string, legs: Connection[], minimumLegs: number): Connection[] | undefined {
  if (legs.length < minimumLegs || legs.length > MAX_LEGS) return undefined;
  const visited = [origin];
  const canonical: Connection[] = [];
  for (const leg of legs) {
    const result = validateMove(visited[visited.length - 1], leg.destination, leg.mode, visited, canonical.length, { destination, minimumLegs });
    if (!result.valid || result.legs.length !== 1) return undefined;
    canonical.push(result.legs[0]);
    visited.push(leg.destination);
  }
  return visited[visited.length - 1] === destination ? canonical : undefined;
}

type Candidate = { city: string; legs: Connection[]; visited: Set<string>; cost: number; duration: number; bound: number };

// A bounded beam keeps completion responsive on large, dense maps. If no
// candidates are discarded, the optimistic bounds prove the result optimal;
// otherwise callers must present it as the best route found, not a guarantee.
export function findBestRoute(origin: string, destination: string, minimumLegs: number, benchmarks: ChallengeBenchmarks, seeds: Connection[][], beamWidth = 120): BestRouteResult | null {
  let best: Journey | undefined;
  let bestLoss = Infinity;
  const loss = (cost: number, duration: number) => calculateLoss(cost, duration, benchmarks.cheapestCostUsd, benchmarks.fastestMinutes, benchmarks.weights);
  for (const seed of seeds) {
    const legs = validSeed(origin, destination, seed, minimumLegs);
    if (!legs) continue;
    const journey = summarizeJourney(legs);
    const candidateLoss = loss(journey.costUsd, journey.durationMinutes);
    if (candidateLoss < bestLoss) { best = journey; bestLoss = candidateLoss; }
  }
  const costs = lowerBounds(destination, "costUsd");
  const times = lowerBounds(destination, "durationMinutes");
  const bound = (city: string, cost: number, duration: number) => loss(cost + (costs.get(city) ?? Infinity), duration + (times.get(city) ?? Infinity));
  let frontier: Candidate[] = [{ city: origin, legs: [], visited: new Set([origin]), cost: 0, duration: 0, bound: bound(origin, 0, 0) }];
  let truncated = false;
  for (let depth = 1; depth <= MAX_LEGS && frontier.length; depth += 1) {
    const next: Candidate[] = [];
    for (const candidate of frontier) for (const edge of getStepConnections(candidate.city)) {
      if ((minimumLegs <= 0 && candidate.visited.has(edge.destination)) || (edge.destination === destination && depth < minimumLegs)) continue;
      const cost = candidate.cost + edge.costUsd;
      const duration = candidate.duration + edge.durationMinutes;
      if (edge.destination === destination) {
        const candidateLoss = loss(cost, duration);
        if (candidateLoss < bestLoss) { best = summarizeJourney([...candidate.legs, edge]); bestLoss = candidateLoss; }
        continue;
      }
      if (depth === MAX_LEGS) continue;
      const estimate = bound(edge.destination, cost, duration);
      if (!Number.isFinite(estimate) || estimate >= bestLoss) continue;
      next.push({ city: edge.destination, legs: [...candidate.legs, edge], visited: new Set([...candidate.visited, edge.destination]), cost, duration, bound: estimate });
    }
    next.sort((a, b) => a.bound - b.bound);
    if (next.length > beamWidth) truncated = true;
    frontier = next.slice(0, beamWidth);
  }
  return best ? { journey: best, optimal: !truncated } : null;
}
