export type TransportMode = "walk" | "bus" | "fly" | "boat" | "train";
export type GeoPoint = [latitude: number, longitude: number];

export type City = {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  coordinates: GeoPoint;
  region: "Europe" | "North America" | "Central America" | "Caribbean" | "South America" | "Africa" | "Asia" | "Oceania" | "Antarctica";
};

export type Connection = {
  id: string;
  origin: string;
  destination: string;
  mode: TransportMode;
  distanceKm: number;
  costUsd: number;
  durationMinutes: number;
  route: GeoPoint[][];
  evidence: string;
  sourceUrl?: string;
  checkedOn?: string;
  // Use the corridor geometry in the connection helper where a straight line is misleading.
  showRouteInHelp?: boolean;
  // Base legs of a combined bus itinerary; walking remains one game leg.
  segments?: Connection[];
};

export type Journey = {
  legs: Connection[];
  costUsd: number;
  durationMinutes: number;
  distanceKm: number;
};

export type ScoreWeights = { cost: number; time: number; imbalance: number };

export type ChallengeCategory = "Regional" | "Cross-country" | "International" | "Island hop" | "Intercontinental";

export type DailyChallenge = {
  number: number;
  date: string;
  category: ChallengeCategory;
  origin: string;
  destination: string;
};

export type ChallengeBenchmarks = {
  cheapestCostUsd: number;
  fastestMinutes: number;
  lowestLoss: number;
  cheapestJourney: Journey;
  fastestJourney: Journey;
  bestBalancedJourney: Journey;
  weights: ScoreWeights;
};
