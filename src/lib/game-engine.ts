import { getCity, getConnections, getOutgoingConnections } from "./transport-data";
import type { ChallengeBenchmarks, Connection, Journey, TransportMode } from "./types";

export const MAX_LEGS = 6;
export type MoveError = "unknown-city" | "same-city" | "visited-city" | "leg-limit" | "unavailable-connection";

export function validateMove(origin: string, destination: string, mode: TransportMode, visited: string[], legCount: number): { valid: true; connection: Connection } | { valid: false; reason: MoveError } {
  if (!getCity(origin) || !getCity(destination)) return { valid: false, reason: "unknown-city" };
  if (origin === destination) return { valid: false, reason: "same-city" };
  if (visited.includes(destination)) return { valid: false, reason: "visited-city" };
  if (legCount >= MAX_LEGS) return { valid: false, reason: "leg-limit" };
  const connection = getConnections(origin, destination).find((candidate) => candidate.mode === mode);
  if (!connection) return { valid: false, reason: "unavailable-connection" };
  return { valid: true, connection };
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
    for (const connection of getOutgoingConnections(cityId)) {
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

export type ScoreWeights = { cost: number; time: number; imbalance: number };
export const DEFAULT_SCORE_WEIGHTS: ScoreWeights = { cost: 0.5, time: 0.5, imbalance: 0.25 };

export function calculateLoss(costUsd: number, durationMinutes: number, cheapestCostUsd: number, fastestMinutes: number, weights = DEFAULT_SCORE_WEIGHTS): number {
  const costLoss = Math.log((costUsd + 25) / (cheapestCostUsd + 25));
  const timeLoss = Math.log(durationMinutes / fastestMinutes);
  return weights.cost * costLoss + weights.time * timeLoss + weights.imbalance * Math.abs(costLoss - timeLoss);
}

export function getChallengeBenchmarks(origin: string, destination: string, maxLegs = MAX_LEGS): ChallengeBenchmarks | null {
  const journeys = enumerateJourneys(origin, destination, maxLegs);
  if (journeys.length === 0) return null;
  const cheapestJourney = journeys.reduce((best, journey) => journey.costUsd < best.costUsd ? journey : best);
  const fastestJourney = journeys.reduce((best, journey) => journey.durationMinutes < best.durationMinutes ? journey : best);
  const scoreLoss = (journey: Journey) => calculateLoss(journey.costUsd, journey.durationMinutes, cheapestJourney.costUsd, fastestJourney.durationMinutes);
  const lowestLoss = Math.min(...journeys.map(scoreLoss));
  const bestBalancedJourney = journeys.reduce((best, journey) => scoreLoss(journey) < scoreLoss(best) ? journey : best);
  return { cheapestCostUsd: cheapestJourney.costUsd, fastestMinutes: fastestJourney.durationMinutes, lowestLoss, cheapestJourney, fastestJourney, bestBalancedJourney };
}

export function calculateScore(costUsd: number, durationMinutes: number, benchmarks: ChallengeBenchmarks, weights = DEFAULT_SCORE_WEIGHTS): number {
  const loss = calculateLoss(costUsd, durationMinutes, benchmarks.cheapestCostUsd, benchmarks.fastestMinutes, weights);
  return Math.max(0, Math.min(1000, Math.round(1000 * Math.exp(-(loss - benchmarks.lowestLoss)))));
}

export function summarizeJourney(legs: Connection[]): Journey {
  return journeyFromLegs(legs);
}