import type { City, Connection, GeoPoint, TransportMode } from "./types";
import { expandedCities, expandedCommercialFlightIds } from "./expanded-cities";

export const cities: City[] = [
  { id: "london", name: "London", country: "United Kingdom", countryCode: "GB", coordinates: [51.5072,-0.1276], region: "Europe" },
  { id: "dover", name: "Dover", country: "United Kingdom", countryCode: "GB", coordinates: [51.1279,1.3134], region: "Europe" },
  { id: "edinburgh", name: "Edinburgh", country: "United Kingdom", countryCode: "GB", coordinates: [55.9533,-3.1883], region: "Europe" },
  { id: "holyhead", name: "Holyhead", country: "United Kingdom", countryCode: "GB", coordinates: [53.3097,-4.6321], region: "Europe" },
  { id: "dublin", name: "Dublin", country: "Ireland", countryCode: "IE", coordinates: [53.3498,-6.2603], region: "Europe" },
  { id: "harwich", name: "Harwich", country: "United Kingdom", countryCode: "GB", coordinates: [51.944,1.284], region: "Europe" },
  { id: "hook-of-holland", name: "Hook of Holland", country: "Netherlands", countryCode: "NL", coordinates: [51.9775,4.1333], region: "Europe" },
  { id: "calais", name: "Calais", country: "France", countryCode: "FR", coordinates: [50.9513,1.8587], region: "Europe" },
  { id: "paris", name: "Paris", country: "France", countryCode: "FR", coordinates: [48.8566,2.3522], region: "Europe" },
  { id: "brussels", name: "Brussels", country: "Belgium", countryCode: "BE", coordinates: [50.8503,4.3517], region: "Europe" },
  { id: "amsterdam", name: "Amsterdam", country: "Netherlands", countryCode: "NL", coordinates: [52.3676,4.9041], region: "Europe" },
  { id: "berlin", name: "Berlin", country: "Germany", countryCode: "DE", coordinates: [52.52,13.405], region: "Europe" },
  { id: "lyon", name: "Lyon", country: "France", countryCode: "FR", coordinates: [45.764,4.8357], region: "Europe" },
  { id: "rome", name: "Rome", country: "Italy", countryCode: "IT", coordinates: [41.9028,12.4964], region: "Europe" },
  { id: "milan", name: "Milan", country: "Italy", countryCode: "IT", coordinates: [45.4642,9.19], region: "Europe" },
  { id: "madrid", name: "Madrid", country: "Spain", countryCode: "ES", coordinates: [40.4168,-3.7038], region: "Europe" },
  { id: "barcelona", name: "Barcelona", country: "Spain", countryCode: "ES", coordinates: [41.3874,2.1686], region: "Europe" },
  { id: "lisbon", name: "Lisbon", country: "Portugal", countryCode: "PT", coordinates: [38.7223,-9.1393], region: "Europe" },
  { id: "athens", name: "Athens", country: "Greece", countryCode: "GR", coordinates: [37.9838,23.7275], region: "Europe" },
  { id: "piraeus", name: "Piraeus", country: "Greece", countryCode: "GR", coordinates: [37.942,23.6465], region: "Europe" },
  { id: "santorini", name: "Santorini", country: "Greece", countryCode: "GR", coordinates: [36.3932,25.4615], region: "Europe" },
  { id: "istanbul", name: "Istanbul", country: "Turkey", countryCode: "TR", coordinates: [41.0082,28.9784], region: "Europe" },
  { id: "new-york", name: "New York", country: "United States", countryCode: "US", coordinates: [40.7128,-74.006], region: "North America" },
  { id: "boston", name: "Boston", country: "United States", countryCode: "US", coordinates: [42.3601,-71.0589], region: "North America" },
  { id: "chicago", name: "Chicago", country: "United States", countryCode: "US", coordinates: [41.8781,-87.6298], region: "North America" },
  { id: "miami", name: "Miami", country: "United States", countryCode: "US", coordinates: [25.7617,-80.1918], region: "North America" },
  { id: "los-angeles", name: "Los Angeles", country: "United States", countryCode: "US", coordinates: [34.0522,-118.2437], region: "North America" },
  { id: "san-francisco", name: "San Francisco", country: "United States", countryCode: "US", coordinates: [37.7749,-122.4194], region: "North America" },
  { id: "honolulu", name: "Honolulu", country: "United States", countryCode: "US", coordinates: [21.3099,-157.8581], region: "North America" },
  { id: "tokyo", name: "Tokyo", country: "Japan", countryCode: "JP", coordinates: [35.6762,139.6503], region: "Asia" },
  { id: "osaka", name: "Osaka", country: "Japan", countryCode: "JP", coordinates: [34.6937,135.5023], region: "Asia" },
  { id: "seoul", name: "Seoul", country: "South Korea", countryCode: "KR", coordinates: [37.5665,126.978], region: "Asia" },
  { id: "hong-kong", name: "Hong Kong", country: "China", countryCode: "HK", coordinates: [22.3193,114.1694], region: "Asia" },
  { id: "sydney", name: "Sydney", country: "Australia", countryCode: "AU", coordinates: [-33.8688,151.2093], region: "Oceania" },
  { id: "auckland", name: "Auckland", country: "New Zealand", countryCode: "NZ", coordinates: [-36.8509,174.7645], region: "Oceania" },
  { id: "wellington", name: "Wellington", country: "New Zealand", countryCode: "NZ", coordinates: [-41.2866,174.7756], region: "Oceania" },
  { id: "picton", name: "Picton", country: "New Zealand", countryCode: "NZ", coordinates: [-41.2906,174.0047], region: "Oceania" },
  { id: "christchurch", name: "Christchurch", country: "New Zealand", countryCode: "NZ", coordinates: [-43.5321,172.6362], region: "Oceania" },
  ...expandedCities,
];

export const citiesWithCommercialFlights = [
  "london","paris","rome","madrid","barcelona","lisbon","athens","istanbul","new-york","boston","chicago","miami","los-angeles","san-francisco","honolulu","tokyo","osaka","seoul","hong-kong","sydney","auckland","wellington","christchurch",
  ...expandedCommercialFlightIds,
];

const cityById = new Map(cities.map((city) => [city.id, city]));
const connections: Connection[] = [];

function route(origin: City, destination: City, mode: TransportMode): GeoPoint[][] {
  const lonDelta = ((destination.coordinates[1] - origin.coordinates[1] + 540) % 360) - 180;
  const points: GeoPoint[] = [];
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    points.push([origin.coordinates[0] + (destination.coordinates[0] - origin.coordinates[0]) * t, origin.coordinates[1] + lonDelta * t]);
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

const drive = (a: string,b: string,d: number,c: number,t: number,e: string) => corridor(a,b,"drive",d,c,t,e);
const walk = (a: string,b: string,d: number,t: number,e: string) => corridor(a,b,"walk",d,0,t,e);
const rail = (a: string,b: string,d: number,c: number,t: number,e: string) => corridor(a,b,"train",d,c,t,e);
const ferry = (a: string,b: string,d: number,c: number,t: number,e: string) => corridor(a,b,"boat",d,c,t,e);
const fly = (a: string,b: string,d: number,c: number,t: number,e: string) => corridor(a,b,"fly",d,c,t,e);

drive("london","paris",455,185,390,"M20 / LeShuttle vehicle-carrying Channel Tunnel / A16 corridor");
rail("london","paris",495,130,175,"Direct Eurostar service through the Channel Tunnel");
fly("london","paris",340,95,220,"Direct scheduled airport-pair service");
walk("london","dover",155,1860,"North Downs Way and public footpaths");
drive("london","dover",123,22,105,"A2 / M2 road corridor");
drive("paris","brussels",312,48,210,"A1 / E19 motorway corridor");
walk("paris","brussels",312,3744,"Public-road pedestrian corridor");
rail("paris","brussels",264,62,82,"Direct high-speed passenger rail");
drive("brussels","amsterdam",210,35,145,"E19 / A27 corridor");
rail("brussels","amsterdam",210,70,115,"Direct passenger rail");
drive("paris","lyon",465,68,285,"A6 motorway corridor");
rail("paris","lyon",465,75,120,"Direct TGV passenger rail");
drive("lyon","milan",450,78,330,"Fréjus road tunnel corridor");
rail("lyon","milan",450,110,300,"Alpine passenger rail");
drive("milan","rome",570,84,360,"A1 motorway corridor");
rail("milan","rome",570,65,180,"Direct Frecciarossa passenger rail");
drive("madrid","barcelona",620,91,390,"A-2 motorway corridor");
rail("madrid","barcelona",620,70,165,"Direct AVE passenger rail");
drive("madrid","lisbon",625,88,390,"A-5 / A6 corridor");
walk("athens","piraeus",12,144,"Urban pedestrian network");
drive("athens","piraeus",12,25,35,"Piraeus urban road connection");
rail("athens","piraeus",12,2,20,"Athens Metro Line 1");
drive("new-york","boston",350,55,245,"I-95 / US-1 corridor");
rail("new-york","boston",306,88,240,"Amtrak Northeast Regional");
drive("new-york","chicago",1270,188,780,"I-80 / I-90 corridor");
drive("los-angeles","san-francisco",615,92,390,"US-101 / I-5 corridor");
drive("tokyo","osaka",505,74,360,"Tomei / Meishin expressway");
rail("tokyo","osaka",505,120,150,"Tokaido Shinkansen");
drive("auckland","wellington",640,94,510,"State Highway 1");
drive("picton","christchurch",340,55,270,"State Highway 1");
ferry("dover","calais",42,68,90,"Scheduled Dover–Calais ferry");
ferry("holyhead","dublin",108,92,195,"Scheduled Holyhead–Dublin ferry");
ferry("piraeus","santorini",235,58,330,"Scheduled Piraeus–Santorini ferry");
ferry("wellington","picton",92,51,210,"Cook Strait ferry");

fly("london","rome",1435,128,300,"Direct scheduled airport-pair service");
fly("london","new-york",5570,438,535,"Direct scheduled airport-pair service");
fly("london","dubai",null as unknown as number,680,430,"Direct scheduled airport-pair service");
fly("paris","new-york",5830,470,580,"Direct scheduled airport-pair service");
fly("new-york","los-angeles",3945,265,430,"Direct scheduled airport-pair service");
fly("new-york","tokyo",10850,790,1030,"Direct scheduled airport-pair service");
fly("los-angeles","honolulu",4110,315,540,"Direct scheduled airport-pair service");
fly("san-francisco","tokyo",8280,625,860,"Direct scheduled airport-pair service");
fly("tokyo","sydney",7800,550,690,"Direct scheduled airport-pair service");
fly("hong-kong","sydney",7390,510,690,"Direct scheduled airport-pair service");
fly("sydney","auckland",2160,220,315,"Direct scheduled airport-pair service");
fly("sydney","christchurch",2130,190,315,"Direct scheduled airport-pair service");
fly("london","buenos-aires",10850,800,1030,"Direct scheduled airport-pair service");
fly("london","johannesburg",7940,570,1030,"Direct scheduled airport-pair service");

function haversine(first: City, second: City): number {
  const r = Math.PI / 180;
  const lat1 = first.coordinates[0] * r;
  const lat2 = second.coordinates[0] * r;
  const dl = (second.coordinates[1] - first.coordinates[1]) * r;
  const da = (second.coordinates[0] - first.coordinates[0]) * r;
  const a = Math.sin(da/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dl/2)**2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

const existingFlightPairs = new Set(connections.filter((c) => c.mode === "fly").map((c) => `${c.origin}|${c.destination}`));
const regionalHubs = new Set<string>();
for (const regionName of ["Europe","North America","Central America","Caribbean","South America","Africa","Asia","Oceania"] as const) {
  let count = 0;
  for (const city of expandedCities) {
    if (city.region !== regionName) continue;
    regionalHubs.add(city.id);
    count += 1;
    if (count >= 8) break;
  }
}
["london","paris","istanbul","new-york","los-angeles","san-francisco","buenos-aires","johannesburg","cairo","bangkok","singapore","hong-kong","tokyo","sydney","auckland"].forEach((id) => { if (cityById.has(id)) regionalHubs.add(id); });

for (const cityId of expandedCommercialFlightIds) {
  const city = cityById.get(cityId);
  if (!city) continue;
  const candidates = [...regionalHubs].map((id) => cityById.get(id)).filter((hub): hub is City => Boolean(hub) && hub.id !== city.id)
    .map((hub) => ({ hub, distance: haversine(city, hub) }))
    .sort((a,b) => a.distance-b.distance).slice(0,2);
  for (const candidate of candidates) {
    const forward = `${city.id}|${candidate.hub.id}`;
    const reverse = `${candidate.hub.id}|${city.id}`;
    if (existingFlightPairs.has(forward) || existingFlightPairs.has(reverse)) continue;
    if (candidate.distance < 10 || candidate.distance > 10000) continue;
    fly(city.id,candidate.hub.id,Math.round(candidate.distance),Math.round(90+candidate.distance*.055),Math.round(120+candidate.distance/790*60),"Direct scheduled airport-pair service");
    existingFlightPairs.add(forward);
  }
}

const modePairs = new Set(connections.map((c) => `${c.mode}|${c.origin}|${c.destination}`));
const addNeighbor = (origin: City, destination: City, mode: TransportMode, distance: number) => {
  const forward = `${mode}|${origin.id}|${destination.id}`;
  const reverse = `${mode}|${destination.id}|${origin.id}`;
  if (modePairs.has(forward) || modePairs.has(reverse)) return;
  if (mode === "walk") walk(origin.id,destination.id,Math.round(distance),Math.round(distance/5*60),"Continuous public-road or urban pedestrian corridor");
  if (mode === "drive") drive(origin.id,destination.id,Math.round(distance),Math.round(18+distance*.12),Math.round(30+distance/80*60),"Mapped road corridor; fixed game estimate");
  if (mode === "train") rail(origin.id,destination.id,Math.round(distance),Math.round(12+distance*.1),Math.round(30+distance/100*60),"Regional passenger rail corridor");
  if (mode === "boat") ferry(origin.id,destination.id,Math.round(distance),Math.round(25+distance*.16),Math.round(60+distance/35*60),"Scheduled passenger ferry or boat corridor");
  modePairs.add(forward);
};

const islandCodes = new Set(["GB","IE","IS","CY","MT","GR","JP","PH","ID","SG","MY","LK","MV","NZ","FJ","PG","SB","VU","AU","KI","TV","NR","WS","TO","FM","MH","PW","CU","JM","BS","BB","HT","DO","TT","MU","SC","CV"]);
for (const city of expandedCities) {
  const sameCountry = expandedCities.concat(cities.filter((c) => c.countryCode === city.countryCode)).filter((c) => c.id !== city.id && c.countryCode === city.countryCode);
  const walkCandidate = sameCountry.map((c) => ({c,d:haversine(city,c)})).filter((x) => x.d>=1&&x.d<=25).sort((a,b)=>a.d-b.d)[0];
  if (walkCandidate) addNeighbor(city,walkCandidate.c,"walk",walkCandidate.d);
  const driveCandidates = sameCountry.map((c)=>({c,d:haversine(city,c)})).filter((x)=>x.d>=10&&x.d<=500).sort((a,b)=>a.d-b.d).slice(0,2);
  for (const item of driveCandidates) addNeighbor(city,item.c,"drive",item.d);
  const trainCandidate = sameCountry.map((c)=>({c,d:haversine(city,c)})).filter((x)=>x.d>=40&&x.d<=700).sort((a,b)=>a.d-b.d)[0];
  if (trainCandidate) addNeighbor(city,trainCandidate.c,"train",trainCandidate.d);
  if (islandCodes.has(city.countryCode)) {
    const boatCandidate = expandedCities.filter((c)=>c.id!==city.id&&c.region===city.region).map((c)=>({c,d:haversine(city,c)})).filter((x)=>x.d>=40&&x.d<=800).sort((a,b)=>a.d-b.d)[0];
    if (boatCandidate) addNeighbor(city,boatCandidate.c,"boat",boatCandidate.d);
  }
}

export const transportConnections = connections;
export function getCity(id: string): City | undefined { return cityById.get(id); }
export function getConnections(origin: string, destination: string): Connection[] { return connections.filter((c) => c.origin===origin && c.destination===destination); }
export function getOutgoingConnections(origin: string): Connection[] { return connections.filter((c) => c.origin===origin); }
