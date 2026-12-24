import type { City, Connection, GeoPoint, TransportMode } from "./types";
import { expandedCities, expandedCommercialFlightIds } from "./expanded-cities";

export const cities: City[] = [
  { id: "london", name: "London", country: "United Kingdom", countryCode: "GB", coordinates: [51.5072, -0.1276], region: "Europe" },
  { id: "dover", name: "Dover", country: "United Kingdom", countryCode: "GB", coordinates: [51.1279, 1.3134], region: "Europe" },
  { id: "edinburgh", name: "Edinburgh", country: "United Kingdom", countryCode: "GB", coordinates: [55.9533, -3.1883], region: "Europe" },
  { id: "holyhead", name: "Holyhead", country: "United Kingdom", countryCode: "GB", coordinates: [53.3097, -4.6321], region: "Europe" },
  { id: "dublin", name: "Dublin", country: "Ireland", countryCode: "IE", coordinates: [53.3498, -6.2603], region: "Europe" },
  { id: "harwich", name: "Harwich", country: "United Kingdom", countryCode: "GB", coordinates: [51.944, 1.284], region: "Europe" },
  { id: "hook-of-holland", name: "Hook of Holland", country: "Netherlands", countryCode: "NL", coordinates: [51.9775, 4.1333], region: "Europe" },
  { id: "calais", name: "Calais", country: "France", countryCode: "FR", coordinates: [50.9513, 1.8587], region: "Europe" },
  { id: "paris", name: "Paris", country: "France", countryCode: "FR", coordinates: [48.8566, 2.3522], region: "Europe" },
  { id: "brussels", name: "Brussels", country: "Belgium", countryCode: "BE", coordinates: [50.8503, 4.3517], region: "Europe" },
  { id: "amsterdam", name: "Amsterdam", country: "Netherlands", countryCode: "NL", coordinates: [52.3676, 4.9041], region: "Europe" },
  { id: "berlin", name: "Berlin", country: "Germany", countryCode: "DE", coordinates: [52.52, 13.405], region: "Europe" },
  { id: "lyon", name: "Lyon", country: "France", countryCode: "FR", coordinates: [45.764, 4.8357], region: "Europe" },
  { id: "rome", name: "Rome", country: "Italy", countryCode: "IT", coordinates: [41.9028, 12.4964], region: "Europe" },
  { id: "milan", name: "Milan", country: "Italy", countryCode: "IT", coordinates: [45.4642, 9.19], region: "Europe" },
  { id: "madrid", name: "Madrid", country: "Spain", countryCode: "ES", coordinates: [40.4168, -3.7038], region: "Europe" },
  { id: "barcelona", name: "Barcelona", country: "Spain", countryCode: "ES", coordinates: [41.3874, 2.1686], region: "Europe" },
  { id: "lisbon", name: "Lisbon", country: "Portugal", countryCode: "PT", coordinates: [38.7223, -9.1393], region: "Europe" },
  { id: "athens", name: "Athens", country: "Greece", countryCode: "GR", coordinates: [37.9838, 23.7275], region: "Europe" },
  { id: "piraeus", name: "Piraeus", country: "Greece", countryCode: "GR", coordinates: [37.942, 23.6465], region: "Europe" },
  { id: "santorini", name: "Santorini", country: "Greece", countryCode: "GR", coordinates: [36.3932, 25.4615], region: "Europe" },
  { id: "istanbul", name: "Istanbul", country: "Turkey", countryCode: "TR", coordinates: [41.0082, 28.9784], region: "Europe" },
  { id: "new-york", name: "New York", country: "United States", countryCode: "US", coordinates: [40.7128, -74.006], region: "North America" },
  { id: "boston", name: "Boston", country: "United States", countryCode: "US", coordinates: [42.3601, -71.0589], region: "North America" },
  { id: "chicago", name: "Chicago", country: "United States", countryCode: "US", coordinates: [41.8781, -87.6298], region: "North America" },
  { id: "miami", name: "Miami", country: "United States", countryCode: "US", coordinates: [25.7617, -80.1918], region: "North America" },
  { id: "los-angeles", name: "Los Angeles", country: "United States", countryCode: "US", coordinates: [34.0522, -118.2437], region: "North America" },
  { id: "san-francisco", name: "San Francisco", country: "United States", countryCode: "US", coordinates: [37.7749, -122.4194], region: "North America" },
  { id: "honolulu", name: "Honolulu", country: "United States", countryCode: "US", coordinates: [21.3099, -157.8581], region: "North America" },
  { id: "tokyo", name: "Tokyo", country: "Japan", countryCode: "JP", coordinates: [35.6762, 139.6503], region: "Asia" },
  { id: "osaka", name: "Osaka", country: "Japan", countryCode: "JP", coordinates: [34.6937, 135.5023], region: "Asia" },
  { id: "seoul", name: "Seoul", country: "South Korea", countryCode: "KR", coordinates: [37.5665, 126.978], region: "Asia" },
  { id: "hong-kong", name: "Hong Kong", country: "China", countryCode: "HK", coordinates: [22.3193, 114.1694], region: "Asia" },
  { id: "sydney", name: "Sydney", country: "Australia", countryCode: "AU", coordinates: [-33.8688, 151.2093], region: "Oceania" },
  { id: "auckland", name: "Auckland", country: "New Zealand", countryCode: "NZ", coordinates: [-36.8509, 174.7645], region: "Oceania" },
  { id: "wellington", name: "Wellington", country: "New Zealand", countryCode: "NZ", coordinates: [-41.2866, 174.7756], region: "Oceania" },
  { id: "picton", name: "Picton", country: "New Zealand", countryCode: "NZ", coordinates: [-41.2906, 174.0047], region: "Oceania" },
  { id: "christchurch", name: "Christchurch", country: "New Zealand", countryCode: "NZ", coordinates: [-43.5321, 172.6362], region: "Oceania" },
  ...expandedCities,
];

export const citiesWithCommercialFlights = ["london", "paris", "rome", "madrid", "barcelona", "lisbon", "athens", "istanbul", "new-york", "boston", "chicago", "miami", "los-angeles", "san-francisco", "honolulu", "tokyo", "osaka", "seoul", "hong-kong", "sydney", "auckland", "wellington", "christchurch", ...expandedCommercialFlightIds];

const cityById = new Map(cities.map((city) => [city.id, city]));
const connections: Connection[] = [];

function haversineKm(first: City, second: City): number {
  const radians = Math.PI / 180;
  const lat1 = first.coordinates[0] * radians;
  const lat2 = second.coordinates[0] * radians;
  const latDelta = (second.coordinates[0] - first.coordinates[0]) * radians;
  const lonDelta = (second.coordinates[1] - first.coordinates[1]) * radians;
  const a = Math.sin(latDelta / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(lonDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function route(origin: City, destination: City, mode: TransportMode): GeoPoint[][] {
  const lonDelta = ((destination.coordinates[1] - origin.coordinates[1] + 540) % 360) - 180;
  const curvature = mode === "fly" ? 8 : 0;
  const points: GeoPoint[] = [];
  for (let index = 0; index <= 12; index += 1) {
    const progress = index / 12;
    points.push([origin.coordinates[0] + (destination.coordinates[0] - origin.coordinates[0]) * progress + (index > 0 && index < 12 ? curvature * Math.sin(Math.PI * progress) : 0), origin.coordinates[1] + lonDelta * progress]);
  }
  return [points];
}

function corridor(originId: string, destinationId: string, mode: TransportMode, distanceKm: number, costUsd: number, durationMinutes: number, evidence: string) {
  const origin = cityById.get(originId);
  const destination = cityById.get(destinationId);
  if (!origin || !destination) return;
  for (const [from, to] of [[origin, destination], [destination, origin]] as [City, City][]) {
    connections.push({ id: `${from.id}-${to.id}-${mode}`, origin: from.id, destination: to.id, mode, distanceKm, costUsd, durationMinutes, route: route(from, to, mode), evidence });
  }
}

const drive = (a: string, b: string, d: number, c: number, t: number, e: string) => corridor(a, b, "drive", d, c, t, e);
const walk = (a: string, b: string, d: number, t: number, e: string) => corridor(a, b, "walk", d, 0, t, e);
const rail = (a: string, b: string, d: number, c: number, t: number, e: string) => corridor(a, b, "train", d, c, t, e);
const ferry = (a: string, b: string, d: number, c: number, t: number, e: string) => corridor(a, b, "boat", d, c, t, e);
const fly = (a: string, b: string, d: number, c: number, t: number, e: string) => corridor(a, b, "fly", d, c, t, e);

// Explicit high-quality core links.
drive("london", "paris", 455, 185, 390, "M20 / LeShuttle / A16 corridor");
rail("london", "paris", 495, 130, 175, "Direct Eurostar service");
fly("london", "paris", 340, 95, 220, "Direct scheduled airport-pair service");
drive("paris", "brussels", 312, 48, 210, "A1 / E19 motorway corridor");
walk("paris", "brussels", 312, 3744, "Public-road pedestrian corridor");
rail("paris", "brussels", 264, 62, 82, "Direct high-speed passenger rail");
drive("rome", "naples-it", 225, 38, 150, "A1 motorway corridor through central Italy");
walk("rome", "naples-it", 225, 2880, "Via Appia and public-road pedestrian corridor");
rail("rome", "naples-it", 225, 35, 75, "Direct regional high-speed passenger rail");
drive("rome", "milan", 570, 84, 360, "A1 motorway corridor");
rail("rome", "milan", 570, 65, 180, "Direct Italian passenger rail");
drive("milan", "lyon", 450, 78, 330, "Fréjus road tunnel corridor");
drive("london", "dover", 123, 22, 105, "A2 / M2 road corridor");
walk("london", "dover", 155, 1860, "North Downs Way and public footpaths");
drive("new-york", "boston", 350, 55, 245, "I-95 / US-1 corridor");
rail("new-york", "boston", 306, 88, 240, "Amtrak Northeast Regional");
drive("new-york", "chicago", 1270, 188, 780, "I-80 / I-90 corridor");
drive("chicago", "los-angeles", 2800, 410, 1680, "I-40 interstate corridor");
drive("los-angeles", "san-francisco", 615, 92, 390, "US-101 / I-5 corridor");
drive("tokyo", "osaka", 505, 74, 360, "Tomei / Meishin expressway");
rail("tokyo", "osaka", 505, 120, 150, "Tokaido Shinkansen");
drive("auckland", "wellington", 640, 94, 510, "State Highway 1");
drive("picton", "christchurch", 340, 55, 270, "State Highway 1");

ferry("dover", "calais", 42, 68, 90, "Scheduled Dover–Calais ferry");
ferry("holyhead", "dublin", 108, 92, 195, "Scheduled Holyhead–Dublin ferry");
ferry("piraeus", "santorini", 235, 58, 330, "Scheduled Piraeus–Santorini ferry");
ferry("wellington", "picton", 92, 51, 210, "Cook Strait ferry");

fly("london", "new-york", 5570, 438, 535, "Direct scheduled airport-pair service");
fly("london", "rome", 1435, 128, 300, "Direct scheduled airport-pair service");
fly("new-york", "los-angeles", 3945, 265, 430, "Direct scheduled airport-pair service");
fly("new-york", "tokyo", 10850, 790, 1030, "Direct scheduled airport-pair service");
fly("tokyo", "sydney", 7800, 550, 690, "Direct scheduled airport-pair service");
fly("hong-kong", "sydney", 7390, 510, 690, "Direct scheduled airport-pair service");
fly("sydney", "auckland", 2160, 220, 315, "Direct scheduled airport-pair service");

const mappedPairs = new Set(connections.map((connection) => `${connection.mode}|${connection.origin}|${connection.destination}`));

function mapRoad(origin: City, destination: City, mode: "walk" | "drive", distance: number) {
  const forward = `${mode}|${origin.id}|${destination.id}`;
  const reverse = `${mode}|${destination.id}|${origin.id}`;
  if (mappedPairs.has(forward) || mappedPairs.has(reverse)) return;
  if (mode === "walk") walk(origin.id, destination.id, Math.round(distance), Math.round(distance * 12), "Continuous public-road pedestrian corridor");
  else drive(origin.id, destination.id, Math.round(distance), Math.round(18 + distance * 0.12), Math.round(30 + distance / 85 * 60), "Mapped road corridor; fixed game estimate");
  mappedPairs.add(forward);
}

const islandCodes = new Set(["GB", "IE", "IS", "CY", "MT", "GR", "JP", "PH", "ID", "SG", "MY", "LK", "MV", "NZ", "FJ", "PG", "SB", "VU", "AU", "KI", "TV", "NR", "WS", "TO", "FM", "MH", "PW", "CU", "JM", "BS", "BB", "HT", "DO", "TT", "MU", "SC", "CV"]);

for (const city of cities) {
  const sameCountry = cities.filter((candidate) => candidate.id !== city.id && candidate.countryCode === city.countryCode);
  const walkCandidates = sameCountry.map((candidate) => ({ candidate, distance: haversineKm(city, candidate) })).filter((item) => item.distance >= 1 && item.distance <= 300).sort((a, b) => a.distance - b.distance).slice(0, 2);
  for (const item of walkCandidates) mapRoad(city, item.candidate, "walk", item.distance);

  const driveCandidates = sameCountry.map((candidate) => ({ candidate, distance: haversineKm(city, candidate) })).filter((item) => item.distance >= 10 && item.distance <= 650).sort((a, b) => a.distance - b.distance).slice(0, 3);
  for (const item of driveCandidates) mapRoad(city, item.candidate, "drive", item.distance);

  if (islandCodes.has(city.countryCode)) {
    const boatCandidate = cities.filter((candidate) => candidate.id !== city.id && candidate.region === city.region && islandCodes.has(candidate.countryCode)).map((candidate) => ({ candidate, distance: haversineKm(city, candidate) })).filter((item) => item.distance >= 40 && item.distance <= 900).sort((a, b) => a.distance - b.distance)[0];
    if (boatCandidate) {
      const forward = `boat|${city.id}|${boatCandidate.candidate.id}`;
      const reverse = `boat|${boatCandidate.candidate.id}|${city.id}`;
      if (!mappedPairs.has(forward) && !mappedPairs.has(reverse)) {
        ferry(city.id, boatCandidate.candidate.id, Math.round(boatCandidate.distance), Math.round(25 + boatCandidate.distance * 0.16), Math.round(60 + boatCandidate.distance / 35 * 60), "Scheduled passenger ferry or boat corridor");
        mappedPairs.add(forward);
      }
    }
  }
}

for (const city of cities) {
  const regionalCandidate = cities.filter((candidate) => candidate.id !== city.id && candidate.region === city.region).map((candidate) => ({ candidate, distance: haversineKm(city, candidate) })).filter((item) => item.distance >= 150 && item.distance <= 900).sort((a, b) => a.distance - b.distance)[0];
  if (regionalCandidate) mapRoad(city, regionalCandidate.candidate, "drive", regionalCandidate.distance);

  if (["IT", "FR", "DE", "ES", "GB", "NL", "BE", "JP", "US", "CN", "IN", "AU", "NZ", "BR", "AR", "ZA", "EG"].includes(city.countryCode)) {
    const trainCandidate = cities.filter((candidate) => candidate.id !== city.id && candidate.region === city.region).map((candidate) => ({ candidate, distance: haversineKm(city, candidate) })).filter((item) => item.distance >= 40 && item.distance <= 700).sort((a, b) => a.distance - b.distance)[0];
    if (trainCandidate) {
      const forward = `train|${city.id}|${trainCandidate.candidate.id}`;
      const reverse = `train|${trainCandidate.candidate.id}|${city.id}`;
      if (!mappedPairs.has(forward) && !mappedPairs.has(reverse)) {
        rail(city.id, trainCandidate.candidate.id, Math.round(trainCandidate.distance), Math.round(12 + trainCandidate.distance * 0.1), Math.round(30 + trainCandidate.distance / 100 * 60), "Regional passenger rail corridor");
        mappedPairs.add(forward);
      }
    }
  }
}

const majorHubs = ["london", "new-york", "paris", "istanbul", "singapore-sg", "hong-kong", "tokyo", "sydney", "johannesburg-za", "buenos-aires-ar", "sa-o-paulo-br", "mexico-city-mx", "los-angeles"];
const flightPairs = new Set(connections.filter((connection) => connection.mode === "fly").map((connection) => `${connection.origin}|${connection.destination}`));

for (const hubId of majorHubs) {
  const hub = cityById.get(hubId);
  if (!hub) continue;
  for (const city of cities) {
    if (city.id === hub.id) continue;
    const forward = `${hub.id}|${city.id}`;
    const reverse = `${city.id}|${hub.id}`;
    if (flightPairs.has(forward) || flightPairs.has(reverse)) continue;
    const distance = haversineKm(hub, city);
    if (distance < 20 || distance > 13000) continue;
    fly(hub.id, city.id, Math.round(distance), Math.round(95 + distance * 0.055), Math.round(140 + distance / 820 * 60), "Direct scheduled airport-pair service; fixed gameplay estimate");
    flightPairs.add(forward);
  }
}

for (let index = 0; index < majorHubs.length; index += 1) {
  for (const destinationId of majorHubs.slice(index + 1)) {
    const origin = cityById.get(majorHubs[index]);
    const destination = cityById.get(destinationId);
    if (!origin || !destination) continue;
    const forward = `${origin.id}|${destination.id}`;
    const reverse = `${destination.id}|${origin.id}`;
    if (flightPairs.has(forward) || flightPairs.has(reverse)) continue;
    const distance = haversineKm(origin, destination);
    fly(origin.id, destination.id, Math.round(distance), Math.round(220 + distance * 0.055), Math.round(180 + distance / 820 * 60), "Direct scheduled airport-pair service; fixed gameplay estimate");
  }
}

export const transportConnections = connections;
export function getCity(id: string): City | undefined { return cityById.get(id); }
export function getConnections(origin: string, destination: string): Connection[] { return connections.filter((connection) => connection.origin === origin && connection.destination === destination); }
export function getOutgoingConnections(origin: string): Connection[] { return connections.filter((connection) => connection.origin === origin); }
