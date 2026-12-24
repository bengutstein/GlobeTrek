import { getChallengeBenchmarks } from "./game-engine";
import type { ChallengeCategory, DailyChallenge } from "./types";

export const DAILY_CHALLENGE_PAIRS: { name: ChallengeCategory; pairs: [string, string][] }[] = [
  { name: "Regional", pairs: [["paris", "amsterdam"], ["madrid", "barcelona"], ["tokyo", "osaka"], ["brussels", "berlin"]] },
  { name: "Cross-country", pairs: [["new-york", "los-angeles"], ["miami", "chicago"], ["auckland", "wellington"], ["london", "edinburgh"]] },
  { name: "International", pairs: [["london", "rome"], ["madrid", "lisbon"], ["athens", "istanbul"], ["paris", "berlin"]] },
  { name: "Island hop", pairs: [["rome", "santorini"], ["athens", "santorini"], ["auckland", "picton"], ["london", "dublin"]] },
  { name: "Intercontinental", pairs: [["new-york", "tokyo"], ["san-francisco", "tokyo"], ["sydney", "los-angeles"], ["london", "new-york"]] },
];

const epoch = Date.UTC(2025, 0, 1);

function stableHash(value: string): number {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function generateDailyChallenge(date = new Date()): DailyChallenge {
  const dateKey = date.toISOString().slice(0, 10);
  const dayNumber = Math.floor((Date.parse(`${dateKey}T00:00:00Z`) - epoch) / 86_400_000);
  const category = DAILY_CHALLENGE_PAIRS[((dayNumber % DAILY_CHALLENGE_PAIRS.length) + DAILY_CHALLENGE_PAIRS.length) % DAILY_CHALLENGE_PAIRS.length];
  const [origin, destination] = category.pairs[stableHash(dateKey) % category.pairs.length];
  const challenge = { number: dayNumber + 1, date: dateKey, category: category.name, origin, destination };
  if (!getChallengeBenchmarks(origin, destination)) throw new Error(`Daily challenge is not solvable: ${origin} -> ${destination}`);
  return challenge;
}