import type { City, Connection, GeoPoint, TransportMode } from "./types";
import { expandedCities } from "./expanded-cities";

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

const cityById = new Map(cities.map((city) => [city.id, city]));

function routeCoordinates(origin: City, destination: City, mode: TransportMode): GeoPoint[][] {
  const [originLat, originLon] = origin.coordinates;
  const [destinationLat, destinationLon] = destination.coordinates;
  const lonDelta = ((destinationLon - originLon + 540) % 360) - 180;
  const curvature = mode === "fly" ? Math.min(13, Math.abs(lonDelta) * 0.12 + Math.abs(destinationLat - originLat) * 0.1) : 0.18;
  const direction = destinationLon >= originLon ? 1 : -1;
  const controlLat = ((originLat + destinationLat) / 2) + curvature * direction;
  const samples: { latitude: number; longitude: number }[] = [];

  for (let index = 0; index <= 16; index += 1) {
    const progress = index / 16;
    const inverse = 1 - progress;
    const latitude = inverse * inverse * originLat + 2 * inverse * progress * controlLat + progress * progress * destinationLat;
    samples.push({ latitude, longitude: originLon + lonDelta * progress });
  }

  const segments: GeoPoint[][] = [[]];
  for (let index = 0; index < samples.length; index += 1) {
    const point = samples[index];
    const longitude = ((point.longitude + 180) % 360 + 360) % 360 - 180;
    if (index > 0) {
      const previous = samples[index - 1];
      const previousLongitude = ((previous.longitude + 180) % 360 + 360) % 360 - 180;
      if (Math.abs(longitude - previousLongitude) > 180) {
        const boundary = previous.longitude < point.longitude ? 180 : -180;
        const ratio = (boundary - previous.longitude) / (point.longitude - previous.longitude);
        const crossingLatitude = previous.latitude + (point.latitude - previous.latitude) * ratio;
        segments[segments.length - 1].push([crossingLatitude, boundary]);
        segments.push([[crossingLatitude, -boundary]]);
      }
    }
    segments[segments.length - 1].push([point.latitude, longitude]);
  }

  return segments.filter((segment) => segment.length > 1);
}

const connections: Connection[] = [];

// Operator sources establish the service; game prices and times remain estimates.
const verifiedSources: Record<string, string> = {
  "train|london|paris": "https://www.eurostar.com/uk-en/about-eurostar/our-company",
  "train|london|brussels": "https://www.eurostar.com/uk-en/about-eurostar/our-company",
  "train|london|amsterdam": "https://www.eurostar.com/uk-en/about-eurostar/our-company",
  "train|paris|brussels": "https://www.eurostar.com/uk-en/about-eurostar/our-company",
  "train|paris|amsterdam": "https://www.eurostar.com/uk-en/about-eurostar/our-company",
  "train|brussels|amsterdam": "https://www.eurostar.com/uk-en/about-eurostar/our-company",
  "boat|dover|calais": "https://www.dfds.com/en-gb/passenger-ferries/ferry-crossings/ferries-to-france/dover-calais",
  "boat|harwich|hook-of-holland": "https://www.stenaline.co.uk/rail-and-sail/to-holland/faqs",
  "boat|holyhead|dublin": "https://www.irishferries.com/ie-en/routes-and-times/dublin-holyhead/",
  "boat|naples-it|palermo-it": "https://www.gnv.it/en/ferries-destinations/sicily/naples-palermo",
  "boat|genoa-it|palermo-it": "https://www.gnv.it/en/ferries-destinations/sicily/genoa-palermo",
  "boat|genoa-it|tunis-tn": "https://www.gnv.it/en/ferries-destinations/tunisia/genoa-tunis",
  "boat|genoa-it|barcelona": "https://www.gnv.it/it/porti/liguria/genova",
  "boat|palermo-it|tunis-tn": "https://www.gnv.it/en/ferries-destinations/tunisia/palermo-tunis",
  "boat|barcelona|algiers-dz": "https://www.balearia.com/en/routes-timetables/ferry-barcelona-algiers",
  "boat|valencia-es|algiers-dz": "https://www.balearia.com/en/routes-timetables/ferry-valencia-algiers",
  "boat|algiers-dz|valencia-es": "https://www.balearia.com/en/routes-timetables/ferry-algiers-valencia",
  "boat|valencia-es|oran-dz": "https://www.balearia.com/en/routes-timetables/ferry-valencia-oran",
  "train|new-york|boston": "https://www.amtrak.com/northeast-regional-train",
  "train|new-york|philadelphia-us": "https://www.amtrak.com/northeast-regional-train",
  "train|los-angeles|houston-us": "https://www.amtrak.com/sunset-limited-train",
  "fly|houston-us|los-angeles": "https://www.southwest.com/en/flights/flights-from-houston-hobby-to-los-angeles",
  "fly|singapore-sg|london": "https://www.singaporeair.com/sg/en/plan-travel/destinations/flights-to-london/",
  "fly|sydney|melbourne-au": "https://www.qantas.com/en-au/book/flight-deals/from-melbourne-to-sydney",
  "fly|tokyo|sapporo-jp": "https://www.ana.co.jp/guide/plan/fare/domestic/pdf/sale_26w_01_261208.pdf",
  "fly|sydney|singapore-sg": "https://flightrewardfinder.qantas.com/?d=SIN&o=SYD&pg=1&st=direct",
  "fly|dubai-ae|cape-town-za": "https://www.flysaa.com/about-us/leading-carrier/media-center/media-releases/newsroom",
  "fly|johannesburg-za|cape-town-za": "https://www.flysaa.com/cyber-monday",
  "fly|dubai-ae|mumbai-in": "https://www.emirates.com/english/destinations/dxb/bom/flights-from-dubai-to-mumbai/",
  "fly|dubai-ae|cairo-eg": "https://www.emirates.com/english/destinations/dxb/cai/flights-from-dubai-to-cairo/",
  "fly|dubai-ae|bangkok-th": "https://www.emirates.com/english/destinations/dxb/bkk/flights-from-dubai-to-bangkok/",
  "fly|sydney|brisbane-au": "https://www.qantas.com/en-au/book/flight-deals/from-sydney-to-brisbane",
  "fly|madrid|casablanca-ma": "https://www.iberia.com/es/cheap-flights/Madrid-Casablanca/",
  "fly|new-york|casablanca-ma": "https://www.royalairmaroc.com/en_us/flights-from-new-york-to-casablanca",
  "fly|new-york|dakar-sn": "https://news.delta.com/three-countries-20-years-connection-delta-strengthens-its-commitment-africa",
  "fly|new-york|accra-gh": "https://news.delta.com/three-countries-20-years-connection-delta-strengthens-its-commitment-africa",
  "fly|new-york|santo-domingo-do": "https://www.jetblue.com/en/flights-from-new-york-to-santo-domingo",
  "fly|dubai-ae|nairobi-ke": "https://www.emirates.com/english/destinations/dxb/nbo/flights-from-dubai-to-nairobi/",
  "fly|sydney|santiago-cl": "https://www.qantas.com/en-au/book/flight-deals/from-sydney-to-santiago",
  "fly|chicago|tokyo": "https://united.mediaroom.com/2026-05-14-United-Adds-Nonstop-Service-to-Sapporo%2C-New-Flight-Between-Chicago-and-Tokyo-Narita",
  "fly|new-york|johannesburg-za": "https://www.airportoverview.com/flights/track/UA/188",
  "fly|madrid|guatemala-city-gt": "https://www.airportoverview.com/routes/MAD/GUA",
  "train|new-york|chicago": "https://www.amtrak.com/lake-shore-limited-train",
  "train|new-york|miami": "https://www.amtrak.com/silver-meteor-train",
  "train|beijing-cn|shanghai-cn": "https://www.seat61.com/beijing-to-shanghai-by-train.htm",
  "train|paris|lyon": "https://www.sncf-connect.com/train/trajet/paris/lyon",
  "train|madrid|barcelona": "https://www.renfe.com/es/en/promociones/rebajas-en-tren",
  "train|toronto-ca|montre-al-ca": "https://www.viarail.ca/en/plan/train-schedules/toronto-kingston-montreal",
  "train|tokyo|osaka": "https://global.jr-central.co.jp/en/onlinebooking/contents/kyoto/",
  "train|tokyo|kyoto-jp": "https://global.jr-central.co.jp/en/onlinebooking/contents/kyoto/",
  "train|kyoto-jp|osaka": "https://global.jr-central.co.jp/en/onlinebooking/contents/kyoto/",
  "train|tokyo|nagoya-jp": "https://global.jr-central.co.jp/en/onlinebooking/contents/kyoto/",
  "train|auckland|wellington": "https://www.greatjourneysnz.com/scenic-trains/northern-explorer-train/",
  "train|picton|christchurch": "https://www.greatjourneysnz.com/travel-experience/booking-help/",
  "boat|wellington|picton": "https://www.interislander.co.nz/about/interislander-ferry-faqs",
  "boat|buenos-aires-ar|montevideo-uy": "https://www.buquebus.com/info/arribos-y-partidas",
};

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
    sourceUrl: verifiedSources[`${mode}|${originId}|${destinationId}`],
    checkedOn: verifiedSources[`${mode}|${originId}|${destinationId}`] ? "2026-12-24" : undefined,
  });
  add(origin, destination);
  if (bidirectional) add(destination, origin);
}

const landDrive = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "drive", km, usd, minutes, evidence);
const landWalk = (from: string, to: string, km: number, minutes: number, evidence: string) => corridor(from, to, "walk", km, 0, minutes, evidence);
const flight = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "fly", km, usd, minutes, evidence);
const ferry = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "boat", km, usd, minutes, evidence);
const rail = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "train", km, usd, minutes, evidence);

landDrive("paris", "brussels", 312, 48, 210, "A1 / E19 motorway corridor");
landWalk("paris", "brussels", 312, 3900, "Continuous public-road pedestrian corridor via Arras and Mons");
landDrive("brussels", "amsterdam", 210, 35, 145, "E19 / A27 motorway corridor");
landWalk("brussels", "amsterdam", 210, 2700, "Continuous public-road pedestrian corridor through Breda");
landDrive("brussels", "berlin", 765, 118, 480, "E40 / A2 / A10 motorway corridor");
landWalk("brussels", "berlin", 820, 10500, "Public-road pedestrian corridor via Cologne and Hanover");
landDrive("berlin", "amsterdam", 655, 102, 420, "A2 / E30 road corridor via Hanover");
landWalk("berlin", "amsterdam", 700, 9000, "Public-road pedestrian corridor via Osnabrück and Deventer");
landDrive("paris", "lyon", 465, 68, 285, "A6 motorway corridor");
landWalk("paris", "lyon", 465, 5580, "Estimated pedestrian corridor on the central route");
landDrive("lyon", "milan", 450, 78, 330, "A43 / Fréjus road tunnel / A32 corridor");
landDrive("milan", "rome", 570, 84, 360, "A1 motorway corridor");
landWalk("milan", "rome", 570, 6840, "Estimated pedestrian corridor on the A1 parallel route");
landDrive("madrid", "barcelona", 620, 91, 390, "A-2 motorway corridor");
landWalk("madrid", "barcelona", 620, 7440, "Estimated pedestrian corridor via Zaragoza");
landDrive("madrid", "lisbon", 625, 88, 390, "A-5 / A6 motorway corridor");
landWalk("madrid", "lisbon", 625, 7500, "Estimated pedestrian corridor via Badajoz");
landDrive("barcelona", "lyon", 530, 82, 330, "AP-7 / A7 motorway corridor");
landDrive("london", "edinburgh", 670, 110, 420, "A1 / M1 motorway corridor");
landWalk("london", "edinburgh", 670, 8040, "Estimated pedestrian corridor on the east coast route");
landDrive("london", "paris", 455, 185, 390, "M20 / LeShuttle vehicle-carrying Channel Tunnel / A16 corridor");
rail("london", "paris", 495, 130, 175, "Direct Eurostar service through the Channel Tunnel; includes station processing");
landDrive("london", "calais", 290, 160, 250, "M20 / LeShuttle vehicle-carrying Channel Tunnel / A16 corridor");
landDrive("london", "brussels", 375, 195, 300, "M20 / LeShuttle vehicle-carrying Channel Tunnel / E40 corridor");
landDrive("london", "amsterdam", 540, 210, 420, "M20 / LeShuttle vehicle-carrying Channel Tunnel / A4 corridor");
landDrive("london", "dover", 123, 22, 105, "A2 / M2 road corridor");
landWalk("london", "dover", 155, 1860, "North Downs Way and connecting public footpaths");
landDrive("london", "holyhead", 425, 67, 310, "M40 / M6 / A55 road corridor");
landDrive("london", "harwich", 136, 24, 115, "A12 road corridor");
landDrive("hook-of-holland", "amsterdam", 84, 13, 65, "A4 road corridor");
landWalk("athens", "piraeus", 12, 150, "Urban pavement and pedestrian street network");
landDrive("athens", "piraeus", 12, 25, 35, "Urban road connection to Piraeus passenger port");
landDrive("athens", "istanbul", 1090, 165, 840, "Egnatia Odos / A2 / O-3 international road corridor");
landWalk("athens", "istanbul", 1120, 15000, "Public-road pedestrian corridor via Thessaloniki and Alexandroupoli");
landDrive("istanbul", "berlin", 1715, 260, 1080, "E80 / E75 / A1 road corridor via the Bosphorus bridges and Balkans");
landWalk("istanbul", "berlin", 1840, 24000, "Public-road pedestrian corridor via Sofia, Belgrade, and Budapest");
landDrive("calais", "paris", 300, 44, 200, "A26 / A1 motorway corridor");
landWalk("calais", "paris", 300, 3600, "Estimated pedestrian corridor via Arras");
landDrive("new-york", "chicago", 1270, 188, 780, "I-80 / I-90 interstate corridor");
landDrive("chicago", "los-angeles", 2800, 410, 1680, "I-40 interstate corridor");
landWalk("chicago", "los-angeles", 2800, 36000, "Historic Route 66 and connecting public roads");
landDrive("miami", "new-york", 2060, 300, 1200, "Estimated I-95 road corridor");
landWalk("miami", "new-york", 2200, 26400, "Estimated pedestrian journey via public roads; route not verified");
landDrive("boston", "new-york", 350, 55, 245, "I-95 / US-1 connected road corridor");
landWalk("boston", "new-york", 350, 4500, "Public-road pedestrian corridor via New Haven and coastal towns");
landDrive("los-angeles", "san-francisco", 615, 92, 390, "US-101 / I-5 corridor");
landWalk("los-angeles", "san-francisco", 615, 7800, "Continuous Pacific Coast public-road pedestrian corridor");
landDrive("tokyo", "osaka", 505, 74, 360, "Tomei / Meishin expressway corridor");
landWalk("tokyo", "osaka", 505, 6500, "Continuous Tokaido public-road pedestrian corridor");
landDrive("auckland", "wellington", 640, 94, 510, "State Highway 1, North Island route");
landWalk("auckland", "wellington", 640, 8200, "Continuous North Island public-road pedestrian corridor");
landDrive("picton", "christchurch", 340, 55, 270, "State Highway 1, South Island route");
landWalk("picton", "christchurch", 340, 4400, "Continuous South Island public-road pedestrian corridor");
landDrive("rome", "naples-it", 225, 40, 120, "A1 motorway corridor");
landWalk("rome", "naples-it", 225, 2700, "Estimated pedestrian corridor on the A1 parallel route");
rail("rome", "naples-it", 225, 29, 70, "Direct high-speed Frecciarossa service");

rail("london", "edinburgh", 670, 95, 270, "Direct LNER passenger rail service");
rail("london", "brussels", 373, 110, 125, "Direct Eurostar service through the Channel Tunnel");
rail("london", "amsterdam", 357, 125, 240, "Direct Eurostar service through the Channel Tunnel");
rail("calais", "paris", 300, 54, 112, "Passenger rail corridor via Lille");
rail("paris", "brussels", 264, 62, 82, "Direct high-speed passenger rail service");
rail("paris", "amsterdam", 510, 95, 200, "Direct Eurostar service; journey time varies");
rail("brussels", "amsterdam", 210, 70, 115, "Direct high-speed passenger rail service");
rail("brussels", "berlin", 770, 105, 435, "Passenger rail corridor via Cologne");
rail("amsterdam", "berlin", 655, 85, 360, "Direct ICE passenger rail service");
rail("paris", "lyon", 465, 55, 120, "TGV; fares vary, SNCF lists tickets from €10");
rail("paris", "barcelona", 1030, 140, 390, "Direct TGV passenger rail service");
rail("barcelona", "lyon", 530, 95, 310, "Cross-border TGV passenger rail corridor");
rail("lyon", "milan", 450, 110, 300, "Cross-border passenger rail through the Alps");
rail("milan", "rome", 570, 65, 180, "Direct Frecciarossa passenger rail service");
rail("madrid", "barcelona", 620, 70, 165, "Direct AVE; fares vary, Renfe lists promotional tickets from €35");
rail("athens", "piraeus", 12, 2, 20, "Athens Metro Line 1 passenger rail service");
rail("new-york", "boston", 306, 88, 240, "Direct Amtrak Northeast Regional service");
rail("new-york", "philadelphia-us", 150, 45, 90, "Amtrak Northeast Regional; estimated station-to-station journey");
rail("toronto-ca", "montre-al-ca", 540, 90, 330, "VIA Rail corridor; estimated station-to-station journey");
rail("new-york", "chicago", 1270, 125, 1140, "Direct Amtrak Lake Shore Limited service");
rail("new-york", "miami", 1755, 150, 1650, "Direct Amtrak Silver Service corridor");
rail("chicago", "los-angeles", 3280, 160, 2400, "Direct Amtrak Southwest Chief service");
rail("los-angeles", "houston-us", 2570, 190, 2200, "Amtrak Sunset Limited; service runs three times weekly, travel time varies");
rail("tokyo", "osaka", 505, 120, 150, "Direct Tokaido Shinkansen service");
rail("beijing-cn", "shanghai-cn", 1318, 96, 300, "High-speed train; second-class online example $96, fare and departure vary");
rail("tokyo", "kyoto-jp", 476, 110, 140, "Tokaido Shinkansen; estimated station-to-station journey");
rail("kyoto-jp", "osaka", 43, 25, 20, "Tokaido Shinkansen between Kyoto and Shin-Osaka");
rail("tokyo", "nagoya-jp", 366, 90, 105, "Tokaido Shinkansen; estimated station-to-station journey");
rail("auckland", "wellington", 681, 105, 600, "Northern Explorer passenger rail service");
rail("picton", "christchurch", 340, 70, 300, "Coastal Pacific passenger rail service");

ferry("dover", "calais", 50, 130, 100, "DFDS Dover–Calais ferry; vehicle required, crossing time only");
ferry("harwich", "hook-of-holland", 190, 115, 390, "Stena Line ferry; approximate crossing time only");
ferry("holyhead", "dublin", 108, 92, 210, "Irish Ferries cruise ferry; crossing time only");
ferry("piraeus", "santorini", 235, 58, 330, "Scheduled Piraeus–Santorini passenger ferry service");
ferry("wellington", "picton", 92, 51, 210, "Scheduled Cook Strait passenger ferry service");
ferry("buenos-aires-ar", "montevideo-uy", 215, 90, 165, "Buquebus direct ferry; crossing time only");
ferry("naples-it", "palermo-it", 315, 75, 660, "GNV Naples–Palermo ferry; crossing time only, foot-passenger fare is an estimate");
ferry("genoa-it", "palermo-it", 790, 110, 1230, "GNV Genoa–Palermo ferry; crossing time only, foot-passenger fare is an estimate");
ferry("genoa-it", "tunis-tn", 850, 140, 1425, "GNV Genoa–Tunis ferry, may stop at Palermo; crossing time and fare are estimates");
ferry("genoa-it", "barcelona", 650, 120, 1230, "GNV Genoa–Barcelona ferry; crossing time only, departures vary seasonally");
ferry("palermo-it", "tunis-tn", 320, 85, 720, "GNV Palermo–Tunis ferry; crossing time only, fare is an estimate");
ferry("barcelona", "algiers-dz", 520, 110, 840, "Baleària Barcelona–Algiers ferry; seasonal schedule, crossing time and fare are estimates");
corridor("valencia-es", "algiers-dz", "boat", 425, 105, 840, "Baleària Valencia–Algiers ferry; crossing time only, fare is an estimate", false);
corridor("algiers-dz", "valencia-es", "boat", 425, 105, 930, "Baleària Algiers–Valencia ferry; crossing time only, fare is an estimate", false);
ferry("valencia-es", "oran-dz", 414, 120, 480, "Baleària Valencia–Oran ferry; crossing time only, fare is an estimate");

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
flight("houston-us", "los-angeles", 2237, 210, 330, "Southwest HOU–LAX nonstop; estimated duration includes airport processing");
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
flight("london", "paris", 340, 95, 220, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "brussels", 320, 92, 210, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "amsterdam", 360, 96, 225, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "edinburgh", 534, 90, 225, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "dublin", 460, 75, 200, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "madrid", 1720, 130, 330, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "barcelona", 1138, 110, 300, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "lisbon", 1580, 135, 335, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "athens", 2390, 195, 400, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "istanbul", 2490, 205, 415, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "milan", 955, 115, 270, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "brussels", 264, 82, 195, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "berlin", 878, 100, 260, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "madrid", 1050, 110, 275, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "lisbon", 1450, 120, 310, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "athens", 2100, 180, 380, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "istanbul", 2250, 190, 395, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "lyon", 465, 85, 190, "Direct scheduled airport-pair service; includes airport processing");
flight("amsterdam", "berlin", 575, 90, 225, "Direct scheduled airport-pair service; includes airport processing");
flight("amsterdam", "madrid", 1480, 120, 320, "Direct scheduled airport-pair service; includes airport processing");
flight("amsterdam", "rome", 1297, 115, 290, "Direct scheduled airport-pair service; includes airport processing");
flight("berlin", "rome", 1180, 120, 285, "Direct scheduled airport-pair service; includes airport processing");
flight("berlin", "istanbul", 1740, 160, 350, "Direct scheduled airport-pair service; includes airport processing");
flight("brussels", "rome", 1175, 115, 290, "Direct scheduled airport-pair service; includes airport processing");
flight("madrid", "barcelona", 506, 82, 215, "Direct scheduled airport-pair service; includes airport processing");
flight("madrid", "lisbon", 502, 80, 215, "Direct scheduled airport-pair service; includes airport processing");
flight("milan", "paris", 640, 92, 225, "Direct scheduled airport-pair service; includes airport processing");
flight("milan", "madrid", 1180, 115, 290, "Direct scheduled airport-pair service; includes airport processing");
flight("lyon", "rome", 750, 105, 240, "Direct scheduled airport-pair service; includes airport processing");
flight("athens", "santorini", 235, 82, 180, "Direct scheduled airport-pair service; includes airport processing");
flight("athens", "berlin", 1800, 165, 345, "Direct scheduled airport-pair service; includes airport processing");
flight("edinburgh", "amsterdam", 660, 90, 230, "Direct scheduled airport-pair service; includes airport processing");
flight("dublin", "paris", 780, 95, 235, "Direct scheduled airport-pair service; includes airport processing");
flight("istanbul", "new-york", 8050, 650, 800, "Direct scheduled airport-pair service; includes airport processing");
flight("paris", "new-york", 5830, 470, 580, "Direct scheduled airport-pair service; includes airport processing");
flight("amsterdam", "new-york", 5850, 470, 585, "Direct scheduled airport-pair service; includes airport processing");
flight("rome", "new-york", 6880, 550, 700, "Direct scheduled airport-pair service; includes airport processing");
flight("madrid", "new-york", 5760, 450, 600, "Direct scheduled airport-pair service; includes airport processing");
flight("boston", "los-angeles", 4180, 260, 440, "Direct scheduled airport-pair service; includes airport processing");
flight("boston", "san-francisco", 4340, 270, 450, "Direct scheduled airport-pair service; includes airport processing");
flight("chicago", "los-angeles", 2800, 180, 360, "Direct scheduled airport-pair service; includes airport processing");
flight("chicago", "san-francisco", 2960, 185, 365, "Direct scheduled airport-pair service; includes airport processing");
flight("miami", "los-angeles", 3760, 245, 420, "Direct scheduled airport-pair service; includes airport processing");
flight("miami", "san-francisco", 4150, 260, 440, "Direct scheduled airport-pair service; includes airport processing");
flight("los-angeles", "san-francisco", 560, 82, 205, "Direct scheduled airport-pair service; includes airport processing");
flight("san-francisco", "new-york", 4130, 265, 445, "Direct scheduled airport-pair service; includes airport processing");
flight("san-francisco", "honolulu", 3850, 280, 520, "Direct scheduled airport-pair service; includes airport processing");
flight("honolulu", "tokyo", 6200, 420, 690, "Direct scheduled airport-pair service; includes airport processing");
flight("tokyo", "osaka", 505, 95, 200, "Direct scheduled airport-pair service; includes airport processing");
flight("tokyo", "hong-kong", 2900, 260, 360, "Direct scheduled airport-pair service; includes airport processing");
flight("tokyo", "sydney", 7800, 550, 690, "Direct scheduled airport-pair service; includes airport processing");
flight("osaka", "seoul", 840, 125, 230, "Direct scheduled airport-pair service; includes airport processing");
flight("osaka", "hong-kong", 2480, 220, 335, "Direct scheduled airport-pair service; includes airport processing");
flight("seoul", "london", 8850, 720, 850, "Direct scheduled airport-pair service; includes airport processing");
flight("seoul", "sydney", 8300, 590, 740, "Direct scheduled airport-pair service; includes airport processing");
flight("hong-kong", "london", 9610, 680, 880, "Direct scheduled airport-pair service; includes airport processing");
flight("hong-kong", "san-francisco", 11100, 780, 900, "Direct scheduled airport-pair service; includes airport processing");
flight("hong-kong", "los-angeles", 11600, 820, 930, "Direct scheduled airport-pair service; includes airport processing");
flight("sydney", "san-francisco", 11940, 850, 960, "Direct scheduled airport-pair service; includes airport processing");
flight("sydney", "christchurch", 2130, 190, 315, "Direct scheduled airport-pair service; includes airport processing");
flight("sydney", "wellington", 2220, 200, 330, "Direct scheduled airport-pair service; includes airport processing");
flight("auckland", "los-angeles", 10500, 700, 880, "Direct scheduled airport-pair service; includes airport processing");
flight("auckland", "christchurch", 746, 82, 185, "Direct scheduled airport-pair service; includes airport processing");
flight("auckland", "wellington", 490, 75, 165, "Direct scheduled airport-pair service; includes airport processing");
flight("wellington", "christchurch", 305, 70, 150, "Direct scheduled airport-pair service; includes airport processing");
flight("london", "johannesburg-za", 9060, 760, 700, "Direct scheduled airport-pair service; includes airport processing");
flight("singapore-sg", "london", 10890, 700, 960, "Singapore Airlines SIN–LHR nonstop; duration includes estimated airport processing");
flight("sydney", "melbourne-au", 710, 110, 210, "Qantas SYD–MEL service; duration includes estimated airport processing");
flight("tokyo", "sapporo-jp", 830, 130, 220, "ANA HND–CTS nonstop; example promotional fare ¥11,770 on selected dates, plus estimated airport processing");
flight("sydney", "singapore-sg", 6300, 430, 605, "Qantas SYD–SIN nonstop; duration includes estimated airport processing");
flight("dubai-ae", "cape-town-za", 7650, 650, 755, "Emirates DXB–CPT nonstop; duration includes estimated airport processing");
flight("johannesburg-za", "cape-town-za", 1270, 130, 260, "SAA JNB–CPT service; promotional one-way fares from ZAR 1,499, availability varies");
flight("dubai-ae", "mumbai-in", 1930, 240, 310, "Emirates DXB–BOM nonstop; fare and airport processing are estimates");
flight("dubai-ae", "cairo-eg", 2420, 300, 365, "Emirates DXB–CAI nonstop; fare and airport processing are estimates");
flight("dubai-ae", "bangkok-th", 4900, 380, 510, "Emirates DXB–BKK nonstop; fare and airport processing are estimates");
flight("sydney", "brisbane-au", 735, 120, 215, "Qantas SYD–BNE service; fare and airport processing are estimates");
flight("madrid", "casablanca-ma", 835, 140, 225, "Iberia MAD–CMN service; fare and airport processing are estimates");
flight("new-york", "casablanca-ma", 5810, 570, 580, "Royal Air Maroc JFK–CMN nonstop; fare and airport processing are estimates");
flight("new-york", "dakar-sn", 6150, 650, 600, "Delta JFK–DSS nonstop; frequency varies seasonally, fare and airport processing are estimates");
flight("new-york", "accra-gh", 8200, 750, 760, "Delta JFK–ACC nonstop; fare and airport processing are estimates");
flight("new-york", "santo-domingo-do", 2500, 210, 340, "JetBlue JFK–SDQ service; fare and airport processing are estimates");
flight("dubai-ae", "nairobi-ke", 3550, 350, 435, "Emirates DXB–NBO nonstop; fare and airport processing are estimates");
flight("sydney", "santiago-cl", 11350, 900, 870, "Qantas SYD–SCL nonstop; fare and airport processing are estimates");
flight("chicago", "tokyo", 10140, 750, 940, "United ORD–NRT nonstop; fare and airport processing are estimates");
flight("new-york", "johannesburg-za", 12850, 950, 1005, "United EWR–JNB nonstop; fare and airport processing are estimates");
flight("madrid", "guatemala-city-gt", 8530, 650, 830, "Iberia MAD–GUA nonstop; fare and airport processing are estimates");

// Explicitly published nonstop destinations, with fixed economy game estimates.
// Distances are approximate city-to-city air distances; airport access and
// schedules are not represented as separate legs.
const singaporeServices: [string, number, number, number][] = [
  ["jakarta-id", 900, 120, 230],
  ["kuala-lumpur-my", 315, 90, 180],
  ["bangkok-th", 1430, 170, 270],
  ["surabaya-id", 1370, 150, 260],
  ["ho-chi-minh-city-vn", 1090, 140, 245],
  ["hanoi-vn", 2200, 210, 325],
  ["medan-id", 625, 110, 205],
  ["phnom-penh-kh", 1140, 155, 245],
  ["da-nang-vn", 1700, 190, 295],
  ["yangon-mm", 1930, 210, 310],
  ["tokyo", 5310, 410, 540],
  ["shanghai-cn", 3820, 290, 445],
  ["hong-kong", 2580, 230, 350],
  ["beijing-cn", 4490, 340, 495],
  ["seoul", 4660, 330, 505],
  ["taipei-tw", 3230, 275, 405],
  ["osaka", 4930, 370, 520],
  ["guangzhou-cn", 2640, 230, 350],
  ["melbourne-au", 6050, 430, 590],
  ["perth-au", 3920, 300, 440],
  ["brisbane-au", 6150, 450, 600],
];
for (const [destination, distance, cost, duration] of singaporeServices) {
  verifiedSources[`fly|singapore-sg|${destination}`] = "https://www.singaporeair.com/sg/en/plan-travel/destinations/flights-from-singapore/";
  flight("singapore-sg", destination, distance, cost, duration, "Singapore Airlines nonstop service; economy fare and total duration are game estimates");
}

verifiedSources["fly|buenos-aires-ar|santiago-cl"] = "https://www.latamairlines.com/ar/es/destinos/chile/vuelos-desde-buenos-aires-a-santiago";
flight("buenos-aires-ar", "santiago-cl", 1140, 200, 270, "LATAM nonstop EZE–SCL; fare and airport processing are estimates");
verifiedSources["fly|sa-o-paulo-br|buenos-aires-ar"] = "https://www.latamairlines.com/br/pt/destinos/argentina/voos-de-sao-paulo-para-buenos-aires";
flight("sa-o-paulo-br", "buenos-aires-ar", 1680, 240, 300, "LATAM nonstop GRU–AEP; fare and airport processing are estimates");
verifiedSources["fly|sa-o-paulo-br|santiago-cl"] = "https://www.latamairlines.com/br/pt/destinos/chile/voos-para-santiago";
flight("sa-o-paulo-br", "santiago-cl", 2610, 280, 375, "LATAM nonstop GRU–SCL; fare and airport processing are estimates");
verifiedSources["fly|sa-o-paulo-br|johannesburg-za"] = "https://voyager.flysaa.com/en/web/south-african-airways/manage-fly/before-flying/at-the-airport/sao-paulo-guarulhos-international-airport";
flight("sa-o-paulo-br", "johannesburg-za", 7450, 700, 750, "SAA nonstop GRU–JNB; fare and airport processing are estimates");
verifiedSources["fly|london|dubai-ae"] = "https://www.emirates.com/english/destinations/lgw/dxb/flights-from-london-gatwick-to-dubai/";
flight("london", "dubai-ae", 5500, 510, 540, "Emirates LGW–DXB nonstop; fare and airport processing are estimates");

const addisServices: [string, number, number, number, string][] = [
  ["nairobi-ke", 1170, 260, 250, "https://www.ethiopianairlines.com/en-us/flights-to-addis-ababa"],
  ["kigali-rw", 1610, 370, 280, "https://www.airportoverview.com/routes/ADD/KGL"],
  ["lagos-ng", 3890, 450, 445, "https://www.airportoverview.com/routes/ADD/LOS"],
  ["johannesburg-za", 4070, 450, 450, "https://www.airportoverview.com/routes/ADD/JNB"],
  ["dubai-ae", 2530, 310, 370, "https://www.trip.com/hot/ethiopian-airlines%28et%29-flights-from-addis-ababa-to-dubai/"],
];
for (const [destination, distance, cost, duration, source] of addisServices) {
  verifiedSources[`fly|addis-ababa-et|${destination}`] = source;
  flight("addis-ababa-et", destination, distance, cost, duration, "Ethiopian Airlines nonstop; economy fare and airport processing are estimates");
}

function haversineKm(first: City, second: City): number {
  const toRadians = (degrees: number) => degrees * Math.PI / 180;
  const lat1 = toRadians(first.coordinates[0]);
  const lat2 = toRadians(second.coordinates[0]);
  const latDelta = lat2 - lat1;
  const lonDelta = toRadians(second.coordinates[1] - first.coordinates[1]);
  const a = Math.sin(latDelta / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(lonDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Continental road links are approximate game estimates, not routed directions.
// Explicit exclusion keeps Honolulu and any future non-contiguous US city out.
const continentalUsIds = ["new-york", "boston", "chicago", "miami", "los-angeles", "san-francisco", "philadelphia-us", "houston-us", "queens-us", "phoenix-us"];
const existingModes = new Set(connections.map((edge) => `${edge.origin}|${edge.destination}|${edge.mode}`));
for (let i = 0; i < continentalUsIds.length; i += 1) {
  for (let j = i + 1; j < continentalUsIds.length; j += 1) {
    const from = cityById.get(continentalUsIds[i]);
    const to = cityById.get(continentalUsIds[j]);
    if (!from || !to) continue;
    const directKm = haversineKm(from, to);
    if (!existingModes.has(`${from.id}|${to.id}|drive`)) {
      const km = Math.max(1, Math.round(directKm * 1.3));
      landDrive(from.id, to.id, km, Math.max(2, Math.round(km * 0.15)), Math.max(1, Math.round(km / 80 * 60)), "Estimated continental road journey; distance and map line are approximate, not routed directions");
    }
    if (!existingModes.has(`${from.id}|${to.id}|walk`)) {
      const km = Math.max(1, Math.round(directKm * 1.4));
      landWalk(from.id, to.id, km, Math.max(1, Math.round(km / 5 * 60)), "Estimated walking journey; pedestrian route and access not verified");
    }
  }
}

// Combine only existing edges of the same land mode. A connection is one game
// leg even when it passes through other mapped cities; its geometry and totals
// are assembled from the underlying edges, which may themselves be estimates.
for (const mode of ["drive", "walk"] as const) {
  const baseEdges = connections.filter((edge) => edge.mode === mode);
  const outgoing = new Map<string, Connection[]>();
  for (const edge of baseEdges) outgoing.set(edge.origin, [...(outgoing.get(edge.origin) ?? []), edge]);
  for (const origin of outgoing.keys()) {
    const paths = new Map<string, { distance: number; edges: Connection[] }>([[origin, { distance: 0, edges: [] }]]);
    const settled = new Set<string>();
    while (true) {
      let next: string | undefined;
      for (const [cityId, path] of paths) {
        if (!settled.has(cityId) && (next === undefined || path.distance < paths.get(next)!.distance)) next = cityId;
      }
      if (next === undefined) break;
      settled.add(next);
      const path = paths.get(next)!;
      for (const edge of outgoing.get(next) ?? []) {
        const distance = path.distance + edge.distanceKm;
        if (distance < (paths.get(edge.destination)?.distance ?? Infinity)) paths.set(edge.destination, { distance, edges: [...path.edges, edge] });
      }
    }
    for (const [destination, path] of paths) {
      if (path.edges.length < 2 || baseEdges.some((edge) => edge.origin === origin && edge.destination === destination)) continue;
      const via = path.edges.slice(0, -1).map((edge) => cityById.get(edge.destination)?.name ?? edge.destination).join(" → ");
      connections.push({
        id: `${origin}-${destination}-${mode}`,
        origin,
        destination,
        mode,
        distanceKm: path.distance,
        costUsd: path.edges.reduce((sum, edge) => sum + edge.costUsd, 0),
        durationMinutes: path.edges.reduce((sum, edge) => sum + edge.durationMinutes, 0),
        route: path.edges.flatMap((edge) => edge.route),
        evidence: `Inferred ${mode === "drive" ? "driving" : "walking"} journey via ${via}; combined estimates, route not independently verified`,
      });
    }
  }
}

export const transportConnections = connections;
const outgoingByCity = new Map<string, Connection[]>();
for (const connection of connections) {
  const outgoing = outgoingByCity.get(connection.origin) ?? [];
  outgoing.push(connection);
  outgoingByCity.set(connection.origin, outgoing);
}

export function getCity(id: string): City | undefined {
  return cityById.get(id);
}

export function getConnections(origin: string, destination: string): Connection[] {
  return (outgoingByCity.get(origin) ?? []).filter((connection) => connection.destination === destination);
}

export function getOutgoingConnections(origin: string): Connection[] {
  return outgoingByCity.get(origin) ?? [];
}
