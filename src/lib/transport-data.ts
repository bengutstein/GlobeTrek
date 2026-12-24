import type { City, Connection, GeoPoint, TransportMode } from "./types";

export const cities: City[] = [
  { id: "london", name: "London", country: "United Kingdom", countryCode: "GB", coordinates: [51.5072, -0.1276], region: "Europe" },
  { id: "edinburgh", name: "Edinburgh", country: "United Kingdom", countryCode: "GB", coordinates: [55.9533, -3.1883], region: "Europe" },
  { id: "dublin", name: "Dublin", country: "Ireland", countryCode: "IE", coordinates: [53.3498, -6.2603], region: "Europe" },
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
];

const cityById = new Map(cities.map((city) => [city.id, city]));

function routeCoordinates(origin: City, destination: City, mode: TransportMode): GeoPoint[] {
  const [originLat, originLon] = origin.coordinates;
  const [destinationLat, destinationLon] = destination.coordinates;
  const lonDelta = ((destinationLon - originLon + 540) % 360) - 180;
  const curvature = mode === "fly" ? Math.min(13, Math.abs(lonDelta) * 0.12 + Math.abs(destinationLat - originLat) * 0.1) : 0.18;
  const direction = destinationLon >= originLon ? 1 : -1;
  return [origin.coordinates, [((originLat + destinationLat) / 2) + curvature * direction, originLon + lonDelta / 2], destination.coordinates];
}

const connections: Connection[] = [];

function corridor(originId: string, destinationId: string, mode: TransportMode, distanceKm: number, costUsd: number, durationMinutes: number, evidence: string, bidirectional = true) {
  const origin = cityById.get(originId);
  const destination = cityById.get(destinationId);
  if (!origin || !destination) throw new Error(`Unknown city in corridor: ${originId} -> ${destinationId}`);
  const add = (from: City, to: City) => connections.push({
    id: `${from.id}-${to.id}-${mode}`,
    origin: from.id,
    destination: to.id,
    mode,
    distanceKm,
    costUsd,
    durationMinutes,
    route: routeCoordinates(from, to, mode),
    evidence,
  });
  add(origin, destination);
  if (bidirectional) add(destination, origin);
}

const landDrive = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "drive", km, usd, minutes, evidence);
const landWalk = (from: string, to: string, km: number, minutes: number, evidence: string) => corridor(from, to, "walk", km, 0, minutes, evidence);
const flight = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "fly", km, usd, minutes, evidence);
const ferry = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "boat", km, usd, minutes, evidence);

landDrive("paris", "brussels", 312, 48, 210, "A1 / E19 motorway corridor");
landWalk("paris", "brussels", 312, 3900, "Continuous public-road pedestrian corridor via Arras and Mons");
landDrive("brussels", "amsterdam", 210, 35, 145, "E19 / A27 motorway corridor");
landWalk("brussels", "amsterdam", 210, 2700, "Continuous public-road pedestrian corridor through Breda");
landDrive("brussels", "berlin", 765, 118, 480, "E40 / A2 / A10 motorway corridor");
landDrive("paris", "lyon", 465, 68, 285, "A6 motorway corridor");
landWalk("paris", "lyon", 465, 0, "Continuous public-road pedestrian corridor on the central route");
landDrive("lyon", "milan", 450, 78, 330, "A43 / Fréjus road tunnel / A32 corridor");
landDrive("milan", "rome", 570, 84, 360, "A1 motorway corridor");
landWalk("milan", "rome", 570, 0, "Continuous public-road pedestrian corridor on the A1 parallel route");
landDrive("madrid", "barcelona", 620, 91, 390, "A-2 motorway corridor");
landWalk("madrid", "barcelona", 620, 0, "Continuous public-road pedestrian corridor via Zaragoza");
landDrive("madrid", "lisbon", 625, 88, 390, "A-5 / A6 motorway corridor");
landWalk("madrid", "lisbon", 625, 0, "Continuous public-road pedestrian corridor via Badajoz");
landDrive("barcelona", "lyon", 530, 82, 330, "AP-7 / A7 motorway corridor");
landDrive("london", "edinburgh", 670, 110, 420, "A1 / M1 motorway corridor");
landWalk("london", "edinburgh", 670, 0, "Continuous public-road pedestrian corridor on the east coast route");
landDrive("calais", "paris", 300, 44, 200, "A26 / A1 motorway corridor");
landWalk("calais", "paris", 300, 0, "Continuous public-road pedestrian corridor via Arras");
landDrive("new-york", "chicago", 1270, 188, 780, "I-80 / I-90 interstate corridor");
landDrive("chicago", "los-angeles", 2800, 410, 1680, "I-40 interstate corridor");
landDrive("miami", "new-york", 1280, 190, 810, "I-95 interstate corridor");
landDrive("los-angeles", "san-francisco", 615, 92, 390, "US-101 / I-5 corridor");
landWalk("los-angeles", "san-francisco", 615, 7800, "Continuous Pacific Coast public-road pedestrian corridor");
landDrive("tokyo", "osaka", 505, 74, 360, "Tomei / Meishin expressway corridor");
landWalk("tokyo", "osaka", 505, 6500, "Continuous Tokaido public-road pedestrian corridor");
landDrive("auckland", "wellington", 640, 94, 510, "State Highway 1, North Island route");
landWalk("auckland", "wellington", 640, 8200, "Continuous North Island public-road pedestrian corridor");
landDrive("picton", "christchurch", 340, 55, 270, "State Highway 1, South Island route");
landWalk("picton", "christchurch", 340, 4400, "Continuous South Island public-road pedestrian corridor");

ferry("london", "calais", 160, 68, 150, "Scheduled Dover–Calais passenger ferry service");
ferry("london", "amsterdam", 360, 115, 600, "Scheduled overnight passenger ferry service");
ferry("london", "dublin", 460, 92, 510, "Scheduled Holyhead–Dublin passenger ferry service");
ferry("athens", "santorini", 235, 58, 330, "Scheduled Piraeus–Santorini passenger ferry service");
ferry("wellington", "picton", 92, 51, 210, "Scheduled Cook Strait passenger ferry service");

flight("london", "rome", 1435, 128, 300, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "new-york", 5570, 438, 535, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "amsterdam", 430, 105, 255, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "rome", 1105, 112, 270, "Direct scheduled airport-pair service; includes airport processing");
flight("barcelona", "rome", 860, 104, 260, "Direct scheduled airport-pair service; includes airport processing");
flight("rome", "athens", 1050, 112, 270, "Direct scheduled airport-pair service; includes airport processing");
flight("athens", "istanbul", 560, 94, 230, "Direct scheduled airport-pair service; includes airport processing");
flight("madrid", "rome", 1365, 118, 285, "Direct scheduled airport-pair service; includes airport processing");
flight("new-york", "boston", 306, 90, 205, "Direct scheduled airport-pair service; includes airport processing");
flight("new-york", "chicago", 1145, 145, 260, "Direct scheduled airport-pair service; includes airport processing");
flight("new-york", "los-angeles", 3945, 265, 430, "Direct scheduled airport-pair service; includes airport processing");
flight("new-york", "miami", 1755, 165, 300, "Direct scheduled airport-pair service; includes airport processing");
flight("boston", "chicago", 1365, 155, 275, "Direct scheduled airport-pair service; includes airport processing");
flight("chicago", "miami", 1910, 175, 315, "Direct scheduled airport-pair service; includes airport processing");
flight("san-francisco", "tokyo", 8280, 625, 860, "Direct scheduled airport-pair service; includes airport processing");
flight("new-york", "tokyo", 10850, 790, 1030, "Direct scheduled airport-pair service; includes airport processing");
flight("los-angeles", "honolulu", 4110, 315, 540, "Direct scheduled airport-pair service; includes airport processing");
flight("tokyo", "seoul", 1160, 143, 265, "Direct scheduled airport-pair service; includes airport processing");
flight("seoul", "hong-kong", 2075, 225, 315, "Direct scheduled airport-pair service; includes airport processing");
flight("hong-kong", "sydney", 7390, 510, 690, "Direct scheduled airport-pair service; includes airport processing");
flight("sydney", "auckland", 2160, 220, 315, "Direct scheduled airport-pair service; includes airport processing");
flight("sydney", "los-angeles", 12050, 920, 1020, "Direct scheduled airport-pair service; includes airport processing");

export const transportConnections = connections;

export function getCity(id: string): City | undefined {
  return cityById.get(id);
}

export function getConnections(origin: string, destination: string): Connection[] {
  return connections.filter((connection) => connection.origin === origin && connection.destination === destination);
}

export function getOutgoingConnections(origin: string): Connection[] {
  return connections.filter((connection) => connection.origin === origin);
}