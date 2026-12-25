import type { City, Connection, GeoPoint, TransportMode } from "./types";
import { expandedCities } from "./expanded-cities";

const candidateCities: City[] = [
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
  { id: "fort-lauderdale-port", name: "Fort Lauderdale (Port Everglades)", country: "United States", countryCode: "US", coordinates: [26.0866, -80.1248], region: "North America" },
  { id: "bimini-port", name: "Bimini (Alice Town)", country: "Bahamas", countryCode: "BS", coordinates: [25.727, -79.299], region: "Caribbean" },
  { id: "san-juan-port", name: "San Juan (Pan American Pier)", country: "Puerto Rico", countryCode: "PR", coordinates: [18.4448, -66.0747], region: "Caribbean" },
  { id: "panama-city-pa", name: "Panama City", country: "Panama", countryCode: "PA", coordinates: [8.9824, -79.5199], region: "Central America" },
  { id: "los-angeles", name: "Los Angeles", country: "United States", countryCode: "US", coordinates: [34.0522, -118.2437], region: "North America" },
  { id: "san-francisco", name: "San Francisco", country: "United States", countryCode: "US", coordinates: [37.7749, -122.4194], region: "North America" },
  { id: "honolulu", name: "Honolulu", country: "United States", countryCode: "US", coordinates: [21.3099, -157.8581], region: "North America" },
  { id: "tokyo", name: "Tokyo", country: "Japan", countryCode: "JP", coordinates: [35.6762, 139.6503], region: "Asia" },
  { id: "osaka", name: "Osaka", country: "Japan", countryCode: "JP", coordinates: [34.6937, 135.5023], region: "Asia" },
  { id: "seoul", name: "Seoul", country: "South Korea", countryCode: "KR", coordinates: [37.5665, 126.978], region: "Asia" },
  { id: "hong-kong", name: "Hong Kong", country: "China", countryCode: "HK", coordinates: [22.3193, 114.1694], region: "Asia" },
  { id: "vientiane-la", name: "Vientiane", country: "Laos", countryCode: "LA", coordinates: [17.9757, 102.6331], region: "Asia" },
  { id: "tel-aviv-il", name: "Tel Aviv", country: "Israel", countryCode: "IL", coordinates: [32.0853, 34.7818], region: "Asia" },
  { id: "sydney", name: "Sydney", country: "Australia", countryCode: "AU", coordinates: [-33.8688, 151.2093], region: "Oceania" },
  { id: "auckland", name: "Auckland", country: "New Zealand", countryCode: "NZ", coordinates: [-36.8509, 174.7645], region: "Oceania" },
  { id: "wellington", name: "Wellington", country: "New Zealand", countryCode: "NZ", coordinates: [-41.2866, 174.7756], region: "Oceania" },
  { id: "picton", name: "Picton", country: "New Zealand", countryCode: "NZ", coordinates: [-41.2906, 174.0047], region: "Oceania" },
  { id: "christchurch", name: "Christchurch", country: "New Zealand", countryCode: "NZ", coordinates: [-43.5321, 172.6362], region: "Oceania" },
  ...expandedCities,
];

const cityById = new Map(candidateCities.map((city) => [city.id, city]));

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
  "boat|dover|calais": "https://www.poferries.com/en/travel-information/travelling-as-a-foot-passenger",
  "train|london|dover": "https://www.southeasternrailway.co.uk/trains/london-st-pancras-to-dover-priory",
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
  "boat|stockholm-se|helsinki-fi": "https://www.tallink.com/en/travelling/one-way/stockholm-helsinki-ferry",
  "train|new-york|boston": "https://www.amtrak.com/northeast-regional-train",
  "train|new-york|philadelphia-us": "https://www.amtrak.com/northeast-regional-train",
  "train|los-angeles|houston-us": "https://www.amtrak.com/sunset-limited-train",
  "fly|houston-us|los-angeles": "https://www.southwest.com/en/flights/flights-from-houston-hobby-to-los-angeles",
  "fly|houston-us|new-york": "https://www.flightsfrom.com/IAH-EWR",
  "fly|los-angeles|london": "https://www.britishairways.com/content/en/qa/flights/usa/california/los-angeles",
  "fly|los-angeles|paris": "https://wwws.airfrance.us/en-us/flights-from-los-angeles-to-paris",
  "fly|los-angeles|amsterdam": "https://www.klm.com/en-us/flights-from-los-angeles-to-amsterdam",
  "fly|los-angeles|rome": "https://www.ita-airways.com/lhg/us/en/o-d/cy-cy/los-angeles-rome",
  "fly|los-angeles|frankfurt-am-main-de": "https://www.lufthansa.com/lhg/us/en/o-d/cy-cy/los-angeles-frankfurt",
  "fly|los-angeles|munich-de": "https://www.lufthansa.com/lhg/us/en/o-d/cy-cy/los-angeles-munich",
  "fly|los-angeles|dublin": "https://www.aerlingus.com/en-us/flights-from-los-angeles-to-dublin",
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
  "fly|dubai-ae|karachi-pk": "https://www.emirates.com/english/destinations/dxb/khi/flights-from-dubai-to-karachi/",
  "fly|dubai-ae|dhaka-bd": "https://www.emirates.com/english/destinations/dxb/dac/flights-from-dubai-to-dhaka/",
  "fly|dubai-ae|colombo-lk": "https://www.emirates.com/english/destinations/dxb/cmb/flights-from-dubai-to-colombo/",
  "fly|dubai-ae|asmara-er": "https://www.flydubai.com/en-me/flights-from-dubai-to-asmara/",
  "fly|dubai-ae|djibouti-dj": "https://www.flydubai.com/en-ae/flights-from-dubai-to-djibouti/",
  "fly|dubai-ae|baku-az": "https://www.flydubai.com/en-ae/flights-from-dubai-to-baku/",
  "fly|dubai-ae|kabul-af": "https://www.flydubai.com/en-ae/flights-from-dubai-to-kabul/",
  "fly|dubai-ae|tashkent-uz": "https://www.flydubai.com/en-ae/flights-from-dubai-to-tashkent/",
  "fly|dubai-ae|almaty-kz": "https://www.flydubai.com/en-tz/flights-from-dubai-to-almaty/",
  "fly|addis-ababa-et|kinshasa-cd": "https://www.ethiopianairlines.com/en-cd/flights-from-kinshasa-to-addis-ababa",
  "fly|casablanca-ma|nouakchott-mr": "https://www.royalairmaroc.com/fr/vols-au-depart-de-nouakchott",
  "fly|istanbul|damascus-sy": "https://www.turkishairlines.com/en-sa/flights/flights-to-damascus/",
  "fly|istanbul|aleppo-sy": "https://www.turkishairlines.com/en-tr/book-flights-from-istanbul-to-syria",
  "fly|istanbul|beirut-lb": "https://www.turkishairlines.com/en-tr/flights-from-istanbul-to-beirut",
  "fly|casablanca-ma|tripoli-ly": "https://www.royalairmaroc.com/nl/vliegtickets-vanaf-casablanca-naar-tripoli",
  "fly|dubai-ae|jerusalem-il": "https://www.flydubai.com/en-ae/flights-from-dubai-to-tel-aviv/",
  "fly|kinshasa-cd|mbuji-mayi-cd": "https://www.caacongo.com/horaires-20-oct.pdf",
  "fly|cairo-eg|khartoum-sd": "https://atcnews.org/badr-airlines-resumes-international-operations-out-of-khartoum/",
  "fly|cairo-eg|aden-ye": "https://www.flightsfrom.com/ADE/destinations?airlines=IY",
  "fly|london|kingston-jm": "https://mediacentre.britishairways.com/news/13102026/british-airways-celebrates-80-years-of-connecting-jamaica-and-london",
  "fly|addis-ababa-et|antananarivo-mg": "https://corporate.ethiopianairlines.com/Press-release-open-page/madagascar-to-join-ethiopian-s-vast-intra-african-network-12-january-2017",
  "fly|beijing-cn|pyongyang-kp": "https://www.directflights.com/PEK-FNJ",
  "fly|singapore-sg|quezon-city-ph": "https://www.philippineairlines.com/us/en/pal-codeshare.html",
  "fly|quezon-city-ph|davao-ph": "https://www.philippineairlines.com/content/dam/palportal/migration/feature/timetable/261127-Domestic-W29-as-of-Nov-27-2026.pdf",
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
  "boat|fort-lauderdale-port|bimini-port": "https://www.baleariacaribbean.com/en/web/baleariacaribbean/fort-lauderdale-bimini",
  "boat|santo-domingo-do|san-juan-port": "https://www.ferriesdelcaribe.com/faqs.php",
  "fly|miami|havana-cu": "https://www.aa.com/en-us/flights-from-miami-to-havana",
  "fly|calgary-ca|toronto-ca": "https://www.aircanada.com/en-ca/flights-from-calgary-to-toronto",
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

const knownCoachServices: [string, string, number, number, string][] = [
  ["london", "paris", 70, 510, "https://global.flixbus.com/bus-routes/bus-london-paris"],
  ["paris", "brussels", 25, 225, "https://global.flixbus.com/bus-routes/bus-paris-brussels"],
  ["boston", "new-york", 49, 250, "https://www.flixbus.com/bus-routes/bus-new-york-ny-boston-ma"],
  ["new-york", "chicago", 140, 1050, "https://www.flixbus.com/bus-routes/bus-new-york-ny-chicago-il"],
  ["los-angeles", "san-francisco", 83, 465, "https://www.flixbus.com/bus-routes/bus-los-angeles-ca-san-francisco-ca"],
  ["tokyo", "osaka", 35, 540, "https://willer-travel.com/en/bus_search/tokyo/all/osaka/all/"],
  ["singapore-sg", "kuala-lumpur-my", 25, 420, "https://www.busonlineticket.com/booking/singapore-to-kuala-lumpur-bus-tickets.aspx"],
  ["phnom-penh-kh", "ho-chi-minh-city-vn", 28, 420, "https://12go.asia/en/travel/phnom-penh/ho-chi-minh-giant-ibis"],
  ["hanoi-vn", "da-nang-vn", 24, 930, "https://www.redbus.vn/en/bus-tickets/routes/ha-noi-to-da-nang"],
  ["da-nang-vn", "ho-chi-minh-city-vn", 30, 1170, "https://12go.asia/en/bus/da-nang/ho-chi-minh-city"],
  ["almaty-kz", "bishkek-kg", 15, 330, "https://12go.asia/en/travel/almaty/bishkek"],
  ["lahore-pk", "faisalabad-pk", 6, 180, "https://pkbuses.com/4-best-bus-companies-between-lahore-and-faisalabad"],
  ["kuala-lumpur-my", "kota-bharu-my", 15, 570, "https://12go.asia/en/travel/kuala-lumpur/kota-bharu"],
];
const landDrive = (from: string, to: string, km: number, _vehicleCost: number, minutes: number, _roadEvidence: string) => {
  void _roadEvidence;
  const service = knownCoachServices.find(([a, b]) => (a === from && b === to) || (a === to && b === from));
  if (service) {
    verifiedSources[`bus|${from}|${to}`] = service[4];
    corridor(from, to, "bus", km, service[2], service[3], "Published coach service; per-passenger fare and journey time are estimates and vary by date and direction");
    return;
  }
  const origin = cityById.get(from);
  const rate = origin?.region === "North America" ? 0.12 : origin?.region === "Europe" ? 0.08 : origin?.countryCode === "JP" ? 0.07 : 0.045;
  const fare = Math.max(3, Math.round(3 + km * rate));
  const duration = Math.max(25, Math.round(Math.max(minutes * 1.25, km / 65 * 60) + 20));
  corridor(from, to, "bus", km, fare, duration, "Estimated bus itinerary based on a road corridor; passenger service, transfers, schedules and border access not independently verified; fare per passenger");
};
const landWalk = (from: string, to: string, km: number, minutes: number, evidence: string) => corridor(from, to, "walk", km, 0, minutes, evidence);
const flight = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "fly", km, usd, minutes, evidence);
const ferry = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "boat", km, usd, minutes, evidence);
const rail = (from: string, to: string, km: number, usd: number, minutes: number, evidence: string) => corridor(from, to, "train", km, usd, minutes, evidence);

verifiedSources["bus|tel-aviv-il|jerusalem-il"] = "https://visit.tel-aviv.gov.il/move/jerusalem";
corridor("tel-aviv-il", "jerusalem-il", "bus", 65, 5, 65, "Intercity buses 405 or 480; one-way fare and travel time are estimates, schedules vary");
verifiedSources["train|tel-aviv-il|jerusalem-il"] = "https://visit.tel-aviv.gov.il/move/jerusalem";
rail("tel-aviv-il", "jerusalem-il", 65, 7, 50, "Israel Railways passenger train; station access, fare and travel time are estimates, schedules vary");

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
landDrive("miami", "fort-lauderdale-port", 50, 9, 55, "Estimated I-95 road access to Port Everglades");
landDrive("calgary-ca", "toronto-ca", 3215, 485, 2280, "Estimated road journey; route may cross the US border, stops and border delays excluded");
landDrive("toronto-ca", "montre-al-ca", 545, 82, 330, "Estimated Highway 401 / A-20 road corridor");
landDrive("toronto-ca", "ottawa-ca", 450, 68, 285, "Estimated Highway 401 / 416 road corridor");
landDrive("toronto-ca", "chicago", 835, 125, 510, "Estimated road corridor through Michigan; international border crossing");
landDrive("houston-us", "mexico-city-mx", 1606, 240, 1020, "Estimated road corridor through Texas; international border crossing");
landDrive("mexico-city-mx", "ecatepec-de-morelos-mx", 30, 6, 60, "Estimated Mexico City metropolitan road connection");
landDrive("mexico-city-mx", "puebla-mx", 135, 24, 120, "Estimated Mexico 150D road corridor");
landDrive("mexico-city-mx", "guadalajara-mx", 535, 95, 360, "Estimated Mexico 15D road corridor");
landDrive("mexico-city-mx", "guatemala-city-gt", 1510, 230, 1320, "Estimated road corridor via southern Mexico; international border crossing");
landDrive("guatemala-city-gt", "tegucigalpa-hn", 570, 85, 600, "Estimated road corridor through El Salvador; international borders");
landDrive("tegucigalpa-hn", "managua-ni", 350, 52, 330, "Estimated road corridor via the Honduran–Nicaraguan border");
verifiedSources["bus|managua-ni|panama-city-pa"] = "https://nicabuses.com/en/routes/managua-panama-ciudad-internacional";
corridor("managua-ni", "panama-city-pa", "bus", 1150, 95, 1800, "Managua–Panama City coach itinerary via San José, Costa Rica; transfer required; fare, travel time and border delays are estimates");
landDrive("havana-cu", "santiago-de-cuba-cu", 860, 130, 780, "Estimated Cuban mainland road corridor");
landDrive("santo-domingo-do", "santo-domingo-oeste-do", 18, 5, 40, "Estimated Santo Domingo metropolitan road connection");
landDrive("santo-domingo-do", "santiago-de-los-caballeros-do", 155, 25, 150, "Estimated Dominican Republic road corridor");
landDrive("santo-domingo-do", "port-au-prince-ht", 380, 58, 480, "Estimated road corridor; border access and operating conditions must be checked");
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
rail("london", "dover", 125, 30, 80, "Southeastern London St Pancras–Dover Priory; fare and journey time are estimates");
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

// Passenger services, not simply railway lines: schedules and fares can change.
const africanRailServices: [string, string, number, number, number, string, string][] = [
  ["casablanca-ma", "rabat-ma", 95, 7, 65, "ONCF Casablanca–Rabat passenger train", "https://www.oncf-voyages.ma/media/static/fr/images/Marrakech-Fes.pdf"],
  ["casablanca-ma", "fe-s-ma", 290, 17, 245, "ONCF Casablanca–Fès passenger train", "https://www.oncf-voyages.ma/media/static/fr/images/Marrakech-Fes.pdf"],
  ["casablanca-ma", "marrakesh-ma", 240, 15, 165, "ONCF Casablanca–Marrakech passenger train", "https://www.oncf-voyages.ma/media/static/fr/images/Marrakech-Fes.pdf"],
  ["rabat-ma", "fe-s-ma", 210, 13, 180, "ONCF Rabat–Fès passenger train", "https://www.oncf-voyages.ma/media/static/fr/images/Marrakech-Fes.pdf"],
  ["rabat-ma", "marrakesh-ma", 335, 20, 240, "ONCF Rabat–Marrakech passenger train", "https://www.oncf-voyages.ma/media/static/fr/images/Marrakech-Fes.pdf"],
  ["fe-s-ma", "marrakesh-ma", 530, 28, 420, "ONCF Fès–Marrakech passenger train", "https://www.oncf-voyages.ma/media/static/fr/images/Marrakech-Fes.pdf"],
  ["cairo-eg", "alexandria-eg", 210, 35, 165, "Egyptian National Railways Cairo–Alexandria express; foreign visitor fare varies", "https://www.seat61.com/Egypt"],
  ["algiers-dz", "oran-dz", 421, 10, 360, "SNTF Algiers–Oran passenger train", "https://www.sntf.dz/index.php?dd=20120519&ga=305&gd=37&h1=0500&h2=1700&lang=fr&option=com_sntf&view=train"],
  ["lagos-ng", "ibadan-ng", 157, 3, 165, "Nigerian Railway Corporation Lagos–Ibadan regular class", "https://nrc.gov.ng/fares/"],
  ["douala-cm", "yaounde-cm", 263, 10, 285, "Camrail Douala–Yaoundé express", "https://camrail.cm/fr_fr/offre-de-transport/"],
  ["nairobi-ke", "mombasa-ke", 472, 12, 330, "Kenya Railways Madaraka Express; city-to-terminus transfers are extra", "https://krc.co.ke/madaraka-express-passenger-service/"],
  ["johannesburg-za", "soweto-za", 25, 2, 50, "Metrorail Johannesburg Park–Soweto commuter service; station access is extra", "https://movinggauteng.co.za/timetables/524aa30854abff4c5b000001"],
];
for (const [origin, destination, distance, fare, duration, description, source] of africanRailServices) {
  verifiedSources[`train|${origin}|${destination}`] = source;
  rail(origin, destination, distance, fare, duration, `${description}; fare and duration are estimates, check the current timetable`);
}

// Passenger services and representative one-way fares. Fares in USD are
// approximate currency conversions; trains, classes and schedules vary.
const asianRailServices: [string, string, number, number, number, string, string][] = [
  ["tokyo", "yokohama-jp", 30, 4, 35, "JR local service; central Tokyo to Yokohama", "https://www.japan-guide.com/e/e3202.html"],
  ["nagoya-jp", "kyoto-jp", 147, 40, 40, "Tokaido Shinkansen", "https://www.seat61.com/Japan.htm"],
  ["nagoya-jp", "osaka", 186, 45, 55, "Tokaido Shinkansen to Shin-Osaka", "https://www.seat61.com/Japan.htm"],
  ["yokohama-jp", "osaka", 523, 95, 150, "Tokaido Shinkansen from Shin-Yokohama to Shin-Osaka", "https://www.seat61.com/Japan.htm"],
  ["beijing-cn", "tianjin-cn", 120, 10, 35, "Beijing South–Tianjin high-speed train", "https://www.seat61.com/China.htm"],
  ["beijing-cn", "guangzhou-cn", 2298, 130, 510, "Beijing–Guangzhou high-speed train", "https://www.seat61.com/China.htm"],
  ["shanghai-cn", "guangzhou-cn", 1780, 130, 450, "Shanghai–Guangzhou high-speed train", "https://www.seat61.com/China.htm"],
  ["guangzhou-cn", "hong-kong", 142, 30, 100, "Guangzhou–Hong Kong West Kowloon high-speed train; border formalities included approximately", "https://www.seat61.com/HongKong.htm"],
  ["shanghai-cn", "hong-kong", 1900, 150, 570, "Shanghai–Hong Kong high-speed train; border formalities included approximately", "https://www.seat61.com/HongKong.htm"],
  ["seoul", "busan-kr", 417, 41, 160, "KTX high-speed service", "https://koreabyseason.com/en/guides/ktx-tickets/"],
  ["seoul", "daejeon-kr", 166, 16, 60, "KTX high-speed service", "https://koreabyseason.com/en/guides/ktx-tickets/"],
  ["seoul", "daegu-kr", 293, 30, 105, "KTX to Dongdaegu station", "https://koreabyseason.com/en/guides/ktx-tickets/"],
  ["daejeon-kr", "daegu-kr", 127, 17, 50, "KTX to Dongdaegu station", "https://www.seat61.com/SouthKorea.htm"],
  ["daejeon-kr", "busan-kr", 251, 30, 105, "KTX high-speed service", "https://www.seat61.com/SouthKorea.htm"],
  ["daegu-kr", "busan-kr", 124, 14, 50, "KTX from Dongdaegu station", "https://www.seat61.com/SouthKorea.htm"],
  ["taipei-tw", "taichung-tw", 163, 23, 65, "Taiwan High Speed Rail; local station transfers are extra", "https://en.thsrc.com.tw/ArticleContent/4c3efc1d-e6df-4bfd-97b4-52e89f79ee5c"],
  ["taipei-tw", "tainan-tw", 309, 43, 115, "Taiwan High Speed Rail; local station transfers are extra", "https://en.thsrc.com.tw/ArticleContent/4c3efc1d-e6df-4bfd-97b4-52e89f79ee5c"],
  ["taipei-tw", "kaohsiung-tw", 345, 50, 120, "Taiwan High Speed Rail to Zuoying; local station transfer is extra", "https://en.thsrc.com.tw/ArticleContent/4c3efc1d-e6df-4bfd-97b4-52e89f79ee5c"],
  ["taichung-tw", "tainan-tw", 146, 21, 55, "Taiwan High Speed Rail; local station transfers are extra", "https://en.thsrc.com.tw/ArticleContent/4c3efc1d-e6df-4bfd-97b4-52e89f79ee5c"],
  ["tainan-tw", "kaohsiung-tw", 46, 8, 20, "Taiwan High Speed Rail to Zuoying; local station transfers are extra", "https://en.thsrc.com.tw/ArticleContent/4c3efc1d-e6df-4bfd-97b4-52e89f79ee5c"],
  ["taichung-tw", "kaohsiung-tw", 192, 28, 65, "Taiwan High Speed Rail to Zuoying; local station transfers are extra", "https://en.thsrc.com.tw/ArticleContent/4c3efc1d-e6df-4bfd-97b4-52e89f79ee5c"],
  ["delhi-in", "mumbai-in", 1384, 32, 945, "Indian Railways Rajdhani Express; estimated AC 3-tier sleeper fare", "https://www.seat61.com/India.htm"],
  ["delhi-in", "kolkata-in", 1447, 33, 1025, "Indian Railways Rajdhani Express to Howrah; estimated AC 3-tier sleeper fare", "https://www.seat61.com/India.htm"],
  ["mumbai-in", "bengaluru-in", 1153, 16, 1390, "Indian Railways Udyan Express; representative AC 3-tier sleeper fare", "https://www.ixigo.com/trains/11302"],
  ["karachi-pk", "lahore-pk", 1220, 20, 1110, "Pakistan Railways intercity train; representative economy or standard fare", "https://www.seat61.com/Pakistan.htm"],
  ["karachi-pk", "rawalpindi-pk", 1548, 21, 1600, "Pakistan Railways Tezgam Express; representative AC standard fare", "https://www.seat61.com/Pakistan.htm"],
  ["lahore-pk", "rawalpindi-pk", 290, 8, 300, "Pakistan Railways intercity train", "https://www.seat61.com/Pakistan.htm"],
  ["dhaka-bd", "chittagong-bd", 320, 8, 320, "Bangladesh Railway intercity service; representative seat fare", "https://www.seat61.com/Bangladesh.htm"],
  ["dhaka-bd", "khulna-bd", 212, 4, 225, "Bangladesh Railway Jahanabad Express via Padma Bridge; representative chair fare", "https://bangladeshrailways.com/dhaka-to-khulna-train-schedule/"],
  ["dhaka-bd", "ra-jsha-hi-bd", 303, 4, 350, "Bangladesh Railway Silk City Express; representative chair fare", "https://www.trainkothay.com/dhaka-to-rajshahi-silk-city-express-753/coaches-fare/"],
  ["hanoi-vn", "haiphong-vn", 102, 5, 155, "Vietnam Railways Hanoi–Hai Phong train", "https://www.seat61.com/Vietnam.htm"],
  ["hanoi-vn", "da-nang-vn", 791, 40, 1020, "Vietnam Railways north–south train; representative air-conditioned seat or sleeper fare", "https://www.seat61.com/Vietnam.htm"],
  ["da-nang-vn", "ho-chi-minh-city-vn", 935, 40, 1080, "Vietnam Railways north–south train; representative air-conditioned seat or sleeper fare", "https://www.seat61.com/Vietnam.htm"],
  ["hanoi-vn", "ho-chi-minh-city-vn", 1726, 60, 2040, "Vietnam Railways north–south train; representative air-conditioned seat or sleeper fare", "https://www.seat61.com/Vietnam.htm"],
  ["jakarta-id", "bandung-id", 173, 7, 190, "KAI conventional train between central stations", "https://www.seat61.com/Indonesia.htm"],
  ["jakarta-id", "surabaya-id", 725, 30, 690, "KAI intercity train on Java", "https://www.seat61.com/Indonesia.htm"],
  ["bandung-id", "surabaya-id", 700, 30, 720, "KAI intercity train on Java", "https://www.seat61.com/Indonesia.htm"],
  ["singapore-sg", "kuala-lumpur-my", 360, 25, 480, "KTM shuttle to Johor Bahru then ETS to Kuala Lumpur; separate tickets, city transfer and border processing estimated", "https://www.seat61.com/Malaysia.htm"],
  ["bangkok-th", "kuala-lumpur-my", 1500, 45, 1380, "Thai sleeper and Malaysian ETS trains; change at Padang Besar, buy separate tickets and allow for border processing", "https://www.seat61.com/Malaysia.htm"],
  ["bangkok-th", "vientiane-la", 650, 26, 780, "State Railway of Thailand overnight train to Vientiane Khamsavath; station transfers are extra", "https://www.laostickets.com/routes/vientiane-to-bangkok/"],
  ["jeddah-sa", "mecca-sa", 78, 20, 45, "Haramain high-speed train; Mecca entry restrictions apply", "https://www.seat61.com/Saudi-Arabia.htm"],
  ["jeddah-sa", "medina-sa", 372, 45, 125, "Haramain high-speed train", "https://www.seat61.com/Saudi-Arabia.htm"],
  ["mecca-sa", "medina-sa", 450, 55, 160, "Haramain high-speed train; Mecca entry restrictions apply", "https://www.seat61.com/Saudi-Arabia.htm"],
  ["tbilisi-ge", "yerevan-am", 310, 32, 635, "Overnight passenger train; service dates and border formalities vary", "https://www.seat61.com/georgia-armenia-and-azerbaijan-by-train.htm"],
];
for (const [origin, destination, distance, fare, duration, description, source] of asianRailServices) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === "train")) throw new Error(`Duplicate Asian train: ${origin} -> ${destination}`);
  verifiedSources[`train|${origin}|${destination}`] = source;
  rail(origin, destination, distance, fare, duration, `${description}; fare and time are estimates, check current schedules`);
}

// The Buenos Aires–Córdoba service is suspended; only the operating
// Buenos Aires–Rosario passenger service is represented among these nodes.
verifiedSources["train|buenos-aires-ar|rosario-ar"] = "https://www.argentina.gob.ar/transporte/trenes-argentinos/horarios-tarifas-y-recorridos/servicios-regionales-larga-distancia/buenosaires-rosario";
rail("buenos-aires-ar", "rosario-ar", 305, 10, 455, "Trenes Argentinos Retiro–Rosario Norte; fare in USD and travel time are estimates and service schedules vary");

ferry("harwich", "hook-of-holland", 190, 115, 390, "Stena Line ferry; approximate crossing time only");
ferry("dover", "calais", 42, 30, 210, "P&O Dover–Calais foot-passenger ferry; includes estimated check-in and disembarkation, times and fares vary");
ferry("holyhead", "dublin", 108, 92, 210, "Irish Ferries cruise ferry; crossing time only");
ferry("piraeus", "santorini", 235, 58, 330, "Scheduled Piraeus–Santorini passenger ferry service");
ferry("wellington", "picton", 92, 51, 210, "Scheduled Cook Strait passenger ferry service");
ferry("buenos-aires-ar", "montevideo-uy", 215, 90, 165, "Buquebus direct ferry; crossing time only");
ferry("fort-lauderdale-port", "bimini-port", 85, 235, 120, "Baleària Caribbean ferry; crossing time only, fares vary and check-in is extra");
ferry("santo-domingo-do", "san-juan-port", 400, 190, 840, "Ferries del Caribe overnight ferry; crossing time only, fare is an estimate");
ferry("naples-it", "palermo-it", 315, 75, 660, "GNV Naples–Palermo ferry; crossing time only, foot-passenger fare is an estimate");
ferry("genoa-it", "palermo-it", 790, 110, 1230, "GNV Genoa–Palermo ferry; crossing time only, foot-passenger fare is an estimate");
ferry("genoa-it", "tunis-tn", 850, 140, 1425, "GNV Genoa–Tunis ferry, may stop at Palermo; crossing time and fare are estimates");
ferry("genoa-it", "barcelona", 650, 120, 1230, "GNV Genoa–Barcelona ferry; crossing time only, departures vary seasonally");
ferry("palermo-it", "tunis-tn", 320, 85, 720, "GNV Palermo–Tunis ferry; crossing time only, fare is an estimate");
ferry("barcelona", "algiers-dz", 520, 110, 840, "Baleària Barcelona–Algiers ferry; seasonal schedule, crossing time and fare are estimates");
corridor("valencia-es", "algiers-dz", "boat", 425, 105, 840, "Baleària Valencia–Algiers ferry; crossing time only, fare is an estimate", false);
corridor("algiers-dz", "valencia-es", "boat", 425, 105, 930, "Baleària Algiers–Valencia ferry; crossing time only, fare is an estimate", false);
ferry("valencia-es", "oran-dz", 414, 120, 480, "Baleària Valencia–Oran ferry; crossing time only, fare is an estimate");
ferry("stockholm-se", "helsinki-fi", 400, 110, 1080, "Tallink Stockholm–Helsinki overnight ferry; fare and crossing time are estimates");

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
flight("houston-us", "new-york", 2261, 190, 335, "United IAH–Newark nonstop; fare and duration are estimates, including airport processing");
flight("los-angeles", "london", 8760, 550, 780, "British Airways LAX–London Heathrow nonstop; fare and airport processing are estimates");
flight("los-angeles", "paris", 9100, 550, 790, "Air France LAX–Paris Charles de Gaulle nonstop; fare and airport processing are estimates");
flight("los-angeles", "amsterdam", 8950, 550, 780, "KLM LAX–Amsterdam nonstop; fare and airport processing are estimates");
flight("los-angeles", "rome", 10200, 600, 820, "ITA Airways LAX–Rome Fiumicino nonstop; fare and airport processing are estimates");
flight("los-angeles", "frankfurt-am-main-de", 9320, 560, 780, "Lufthansa LAX–Frankfurt nonstop; fare and airport processing are estimates");
flight("los-angeles", "munich-de", 9600, 575, 845, "Lufthansa LAX–Munich nonstop; fare and airport processing are estimates");
flight("los-angeles", "dublin", 8330, 525, 735, "Aer Lingus LAX–Dublin nonstop; fare and airport processing are estimates");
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
flight("miami", "havana-cu", 370, 235, 200, "American Airlines MIA–HAV service; fare and airport processing are estimates");
flight("calgary-ca", "toronto-ca", 2700, 230, 360, "Air Canada YYC–YYZ service; fare and airport processing are estimates");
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
flight("dubai-ae", "karachi-pk", 1190, 210, 250, "Emirates DXB–KHI nonstop; fare and airport processing are estimates");
flight("dubai-ae", "dhaka-bd", 3550, 320, 390, "Emirates DXB–DAC nonstop; fare and airport processing are estimates");
flight("dubai-ae", "colombo-lk", 3290, 320, 390, "Emirates DXB–CMB nonstop; fare and airport processing are estimates");
flight("dubai-ae", "asmara-er", 2050, 450, 360, "flydubai Dubai–Asmara service; fare and airport processing are estimates");
flight("dubai-ae", "djibouti-dj", 2500, 650, 365, "flydubai Dubai–Djibouti service; fare and airport processing are estimates");
flight("dubai-ae", "baku-az", 1760, 250, 300, "flydubai Dubai–Baku service; fare and airport processing are estimates");
flight("dubai-ae", "kabul-af", 1688, 220, 310, "flydubai Dubai–Kabul service; fare and airport processing are estimates");
flight("dubai-ae", "tashkent-uz", 2200, 320, 390, "flydubai Dubai–Tashkent service; fare and airport processing are estimates");
flight("dubai-ae", "almaty-kz", 2850, 350, 435, "flydubai Dubai–Almaty service; fare and airport processing are estimates");
flight("addis-ababa-et", "kinshasa-cd", 2850, 550, 450, "Ethiopian Addis Ababa–Kinshasa air service; stops, fare and airport processing are estimates");
flight("casablanca-ma", "nouakchott-mr", 2300, 250, 330, "Royal Air Maroc Casablanca–Nouakchott service; fare and airport processing are estimates");
flight("casablanca-ma", "tripoli-ly", 2420, 340, 360, "Royal Air Maroc Casablanca–Tripoli service; fare and airport processing are estimates");
flight("istanbul", "damascus-sy", 1200, 200, 240, "Turkish Airlines Istanbul–Damascus service; availability, fare and airport processing are estimates");
flight("istanbul", "aleppo-sy", 900, 200, 240, "Turkish Airlines Istanbul–Aleppo service; availability, fare and airport processing are estimates");
flight("istanbul", "beirut-lb", 1000, 200, 245, "Turkish Airlines Istanbul–Beirut service; availability, fare and airport processing are estimates");
flight("dubai-ae", "jerusalem-il", 2130, 490, 410, "flydubai Dubai–Tel Aviv service; Jerusalem uses Ben Gurion Airport, ground access and fare are estimated");
flight("kinshasa-cd", "mbuji-mayi-cd", 920, 260, 220, "CAA Kinshasa–Mbuji-Mayi service; fare and airport processing are estimates");
flight("cairo-eg", "khartoum-sd", 1620, 300, 300, "Badr Airlines Cairo–Khartoum service; availability, fare and airport processing are estimates");
flight("cairo-eg", "aden-ye", 2430, 350, 340, "Yemenia Cairo–Aden service; availability, fare and airport processing are estimates");

// The airline publishes these destinations in its Addis Ababa network. Services
// may make intermediate stops; game prices and durations are only estimates.
const ethiopianNetwork: [string, number, number, number][] = [
  ["luanda-ao", 3600, 600, 480],
  ["mogadishu-so", 1050, 330, 260],
  ["lubumbashi-cd", 2700, 500, 420],
  ["brazzaville-cg", 2850, 550, 450],
  ["n-djamena-td", 2350, 520, 390],
  ["pointe-noire-cg", 3200, 600, 480],
  ["libreville-ga", 3050, 600, 460],
];
for (const [destination, km, cost, minutes] of ethiopianNetwork) {
  verifiedSources[`fly|addis-ababa-et|${destination}`] = "https://corporate.ethiopianairlines.com/AboutEthiopian/Destinations";
  flight("addis-ababa-et", destination, km, cost, minutes, "Ethiopian Airlines network service; stops, fare and airport processing are estimates");
}
flight("london", "kingston-jm", 7580, 700, 705, "British Airways London–Kingston service; fare and airport processing are estimates");

// Norman Manley flights. Fares, airport processing and ground access are estimates;
// schedules (including the seasonal Havana service) can change.
const kingstonFlights: [string, number, number, number, string, string][] = [
  ["miami", 951, 230, 250, "American Airlines KIN–MIA nonstop", "https://www.flightsfrom.com/KIN-MIA"],
  ["fort-lauderdale-port", 1010, 220, 270, "KIN–FLL nonstop with estimated ground access to Port Everglades", "https://www.flightsfrom.com/KIN-FLL"],
  ["new-york", 2535, 290, 365, "KIN–JFK nonstop", "https://www.flightsfrom.com/KIN-JFK"],
  ["toronto-ca", 2810, 320, 390, "KIN–YYZ nonstop", "https://www.flightsfrom.com/KIN-YYZ"],
  ["panama-city-pa", 1030, 280, 245, "Copa Airlines KIN–PTY nonstop", "https://www.flightsfrom.com/KIN-PTY"],
  ["havana-cu", 850, 300, 250, "Seasonal KIN–HAV nonstop; availability varies", "https://aviability.com/en/airport/kin-kingston-norman-manley/destinations"],
];
for (const [destination, km, cost, minutes, service, source] of kingstonFlights) {
  verifiedSources[`fly|kingston-jm|${destination}`] = source;
  flight("kingston-jm", destination, km, cost, minutes, `${service}; fare and total travel time are estimates`);
}
flight("addis-ababa-et", "antananarivo-mg", 3350, 450, 420, "Ethiopian ADD–TNR service; fare and airport processing are estimates");
flight("beijing-cn", "pyongyang-kp", 815, 320, 240, "Beijing–Pyongyang service; availability and entry restrictions vary, fare and time are estimates");
flight("singapore-sg", "quezon-city-ph", 2400, 250, 350, "Singapore–Manila nonstop; Quezon City uses Manila airport, ground access and fare are estimated");
flight("quezon-city-ph", "davao-ph", 980, 120, 260, "Manila–Davao service; Quezon City uses Manila airport, ground access and fare are estimated");

// Published hub services; prices are approximate one-way economy game values.
// Some published services may include stops and schedules change seasonally.
const internationalHubServices: [string, string, number, number, number, string, string][] = [
  ["madrid", "buenos-aires-ar", 10050, 500, 920, "Iberia", "https://www.iberia.com/es/on-board/on-board-menu/"],
  ["madrid", "lima-pe", 9500, 550, 850, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "bogota-co", 8050, 500, 770, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "caracas-ve", 7000, 460, 680, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "santiago-cl", 10700, 600, 980, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "sa-o-paulo-br", 8400, 460, 780, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "quito-ec", 8750, 550, 810, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "guayaquil-ec", 9100, 550, 850, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "montevideo-uy", 9950, 520, 900, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "mexico-city-mx", 9070, 500, 810, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "havana-cu", 7450, 450, 720, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "miami", 7130, 400, 700, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "chicago", 6740, 450, 680, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "los-angeles", 9370, 500, 900, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "san-francisco", 9340, 520, 900, "Iberia", "https://www.iberia.com/pe/on-board/on-board-menu/"],
  ["madrid", "tokyo", 10800, 700, 1020, "Iberia", "https://grupo.iberia.com/pressrelease/details/24168"],
  ["dubai-ae", "new-york", 11000, 750, 960, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "boston", 10750, 750, 940, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "chicago", 11650, 800, 1000, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "houston-us", 13150, 850, 1090, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "miami", 12500, 820, 1050, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "los-angeles", 13400, 900, 1120, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "san-francisco", 13050, 880, 1100, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "toronto-ca", 11100, 750, 970, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "montre-al-ca", 10650, 750, 930, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "sa-o-paulo-br", 12200, 850, 1050, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai-to-north-south-america/"],
  ["dubai-ae", "amsterdam", 5180, 420, 570, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
  ["dubai-ae", "paris", 5250, 420, 570, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
  ["dubai-ae", "madrid", 5670, 450, 600, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
  ["dubai-ae", "rome", 4330, 390, 510, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
  ["dubai-ae", "delhi-in", 2200, 250, 330, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
  ["dubai-ae", "beijing-cn", 5840, 440, 610, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
  ["dubai-ae", "jakarta-id", 6570, 500, 660, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
  ["dubai-ae", "tokyo", 7930, 600, 720, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
  ["dubai-ae", "melbourne-au", 11650, 800, 960, "Emirates", "https://www.emirates.com/english/destinations/flights-from-dubai/"],
];
for (const [origin, destination, distance, cost, duration, operator, source] of internationalHubServices) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === "fly")) throw new Error(`Duplicate flight: ${origin} -> ${destination}`);
  verifiedSources[`fly|${origin}|${destination}`] = source;
  flight(origin, destination, distance, cost, duration, `${operator} hub service; schedules, stops, fare and airport processing are estimates`);
}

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

// Scheduled nonstop airport pairs. Prices are illustrative one-way economy
// estimates; durations include approximately two hours of airport processing.
// Quezon City represents Metro Manila, with extra time for travel to MNL.
const asianFlightServices: [string, string, number, number, number, string][] = [
  ["bangkok-th", "hong-kong", 1700, 170, 300, "BKK-HKG"],
  ["bangkok-th", "kuala-lumpur-my", 1220, 115, 245, "BKK-KUL"],
  ["bangkok-th", "hanoi-vn", 990, 120, 235, "BKK-HAN"],
  ["bangkok-th", "ho-chi-minh-city-vn", 720, 110, 230, "BKK-SGN"],
  ["bangkok-th", "da-nang-vn", 850, 120, 230, "BKK-DAD"],
  ["bangkok-th", "yangon-mm", 600, 125, 215, "BKK-RGN"],
  ["bangkok-th", "jakarta-id", 2310, 180, 340, "BKK-CGK"],
  ["bangkok-th", "taipei-tw", 2500, 210, 350, "BKK-TPE"],
  ["bangkok-th", "seoul", 3670, 300, 435, "BKK-ICN"],
  ["bangkok-th", "tokyo", 4620, 340, 500, "BKK-NRT"],
  ["bangkok-th", "shanghai-cn", 2890, 240, 390, "BKK-PVG"],
  ["bangkok-th", "guangzhou-cn", 1700, 180, 300, "BKK-CAN"],
  ["bangkok-th", "delhi-in", 2930, 240, 390, "BKK-DEL"],
  ["bangkok-th", "mumbai-in", 3000, 250, 395, "BKK-BOM"],
  ["bangkok-th", "quezon-city-ph", 2200, 220, 390, "BKK-MNL"],
  ["kuala-lumpur-my", "jakarta-id", 1140, 110, 245, "KUL-CGK"],
  ["kuala-lumpur-my", "medan-id", 320, 90, 190, "KUL-KNO"],
  ["kuala-lumpur-my", "ho-chi-minh-city-vn", 1040, 115, 240, "KUL-SGN"],
  ["kuala-lumpur-my", "hanoi-vn", 2060, 170, 325, "KUL-HAN"],
  ["kuala-lumpur-my", "hong-kong", 2540, 210, 360, "KUL-HKG"],
  ["kuala-lumpur-my", "delhi-in", 3890, 280, 450, "KUL-DEL"],
  ["kuala-lumpur-my", "kathmandu-np", 3250, 260, 410, "KUL-KTM"],
  ["kuala-lumpur-my", "dhaka-bd", 2630, 230, 370, "KUL-DAC"],
  ["kuala-lumpur-my", "guangzhou-cn", 2580, 220, 365, "KUL-CAN"],
  ["kuala-lumpur-my", "tokyo", 5400, 380, 550, "KUL-NRT"],
  ["kuala-lumpur-my", "taipei-tw", 3230, 260, 425, "KUL-TPE"],
  ["kuala-lumpur-my", "quezon-city-ph", 2500, 220, 395, "KUL-MNL"],
  ["hong-kong", "taipei-tw", 800, 130, 220, "HKG-TPE"],
  ["hong-kong", "shanghai-cn", 1230, 160, 275, "HKG-PVG"],
  ["hong-kong", "beijing-cn", 1970, 200, 335, "HKG-PEK"],
  ["hong-kong", "hanoi-vn", 870, 150, 230, "HKG-HAN"],
  ["hong-kong", "kaohsiung-tw", 660, 120, 215, "HKG-KHH"],
  ["hong-kong", "quezon-city-ph", 1130, 160, 310, "HKG-MNL"],
  ["tokyo", "taipei-tw", 2100, 190, 355, "NRT-TPE"],
  ["tokyo", "shanghai-cn", 1800, 210, 325, "NRT-PVG"],
  ["tokyo", "hanoi-vn", 3700, 290, 450, "NRT-HAN"],
  ["tokyo", "ho-chi-minh-city-vn", 4340, 310, 490, "NRT-SGN"],
  ["tokyo", "busan-kr", 980, 150, 265, "NRT-PUS"],
  ["tokyo", "quezon-city-ph", 3000, 250, 460, "NRT-MNL"],
  ["seoul", "taipei-tw", 1460, 165, 275, "ICN-TPE"],
  ["seoul", "shanghai-cn", 870, 150, 245, "ICN-PVG"],
  ["seoul", "hanoi-vn", 2700, 220, 385, "ICN-HAN"],
  ["seoul", "ho-chi-minh-city-vn", 3590, 260, 435, "ICN-SGN"],
  ["seoul", "quezon-city-ph", 2600, 220, 405, "ICN-MNL"],
  ["delhi-in", "mumbai-in", 1150, 90, 260, "DEL-BOM"],
  ["delhi-in", "bengaluru-in", 1740, 115, 295, "DEL-BLR"],
  ["delhi-in", "kolkata-in", 1310, 95, 255, "DEL-CCU"],
  ["jakarta-id", "surabaya-id", 690, 85, 205, "CGK-SUB"],
  ["jakarta-id", "medan-id", 1410, 105, 255, "CGK-KNO"],
  ["ho-chi-minh-city-vn", "hanoi-vn", 1150, 95, 255, "SGN-HAN"],
  ["ho-chi-minh-city-vn", "da-nang-vn", 610, 75, 205, "SGN-DAD"],
  ["ho-chi-minh-city-vn", "phnom-penh-kh", 210, 150, 235, "SGN-KTI"],
  ["ho-chi-minh-city-vn", "hong-kong", 1500, 175, 285, "SGN-HKG"],
  ["ho-chi-minh-city-vn", "guangzhou-cn", 1600, 180, 295, "SGN-CAN"],
  ["ho-chi-minh-city-vn", "shanghai-cn", 2750, 220, 365, "SGN-PVG"],
  ["ho-chi-minh-city-vn", "beijing-cn", 3300, 270, 405, "SGN-PKX"],
  ["ho-chi-minh-city-vn", "taipei-tw", 2220, 190, 335, "SGN-TPE"],
  ["ho-chi-minh-city-vn", "jakarta-id", 1890, 170, 305, "SGN-CGK"],
  ["ho-chi-minh-city-vn", "delhi-in", 3670, 280, 450, "SGN-DEL"],
  ["ho-chi-minh-city-vn", "quezon-city-ph", 1620, 185, 360, "SGN-MNL"],
  ["ho-chi-minh-city-vn", "vientiane-la", 915, 140, 240, "SGN-VTE"],
  ["bangkok-th", "vientiane-la", 520, 130, 200, "BKK-VTE"],
  ["vientiane-la", "hanoi-vn", 480, 135, 200, "VTE-HAN"],
  ["vientiane-la", "phnom-penh-kh", 780, 180, 235, "VTE-KTI"],
  ["vientiane-la", "singapore-sg", 1870, 190, 320, "VTE-SIN"],
  ["riyadh-sa", "jeddah-sa", 850, 100, 240, "RUH-JED"],
  ["riyadh-sa", "medina-sa", 720, 100, 225, "RUH-MED"],
  ["riyadh-sa", "dubai-ae", 870, 150, 245, "RUH-DXB"],
  ["riyadh-sa", "cairo-eg", 1620, 190, 300, "RUH-CAI"],
  ["riyadh-sa", "amman-jo", 1300, 180, 275, "RUH-AMM"],
  ["riyadh-sa", "istanbul", 2440, 240, 380, "RUH-IST"],
  ["riyadh-sa", "london", 4950, 410, 570, "RUH-LHR"],
  ["riyadh-sa", "paris", 4670, 390, 540, "RUH-CDG"],
  ["riyadh-sa", "new-york", 10540, 800, 990, "RUH-JFK"],
  ["riyadh-sa", "delhi-in", 3050, 260, 405, "RUH-DEL"],
  ["riyadh-sa", "mumbai-in", 2800, 250, 390, "RUH-BOM"],
  ["riyadh-sa", "dhaka-bd", 4220, 310, 480, "RUH-DAC"],
  ["tel-aviv-il", "athens", 1200, 150, 250, "TLV-ATH"],
  ["tel-aviv-il", "rome", 2270, 200, 345, "TLV-FCO"],
  ["tel-aviv-il", "milan", 2660, 220, 370, "TLV-MXP"],
  ["tel-aviv-il", "paris", 3290, 260, 400, "TLV-CDG"],
  ["tel-aviv-il", "london", 3580, 280, 420, "TLV-LHR"],
  ["tel-aviv-il", "amsterdam", 3300, 270, 410, "TLV-AMS"],
  ["tel-aviv-il", "frankfurt-am-main-de", 3000, 240, 380, "TLV-FRA"],
  ["tel-aviv-il", "barcelona", 3070, 250, 390, "TLV-BCN"],
  ["tel-aviv-il", "budapest-hu", 2160, 180, 330, "TLV-BUD"],
  ["tel-aviv-il", "new-york", 9130, 720, 825, "TLV-JFK"],
  ["tel-aviv-il", "boston", 8870, 690, 820, "TLV-BOS"],
  ["tel-aviv-il", "toronto-ca", 9250, 740, 850, "TLV-YYZ"],
  ["tel-aviv-il", "dubai-ae", 2130, 280, 320, "TLV-DXB"],
  ["tel-aviv-il", "bangkok-th", 6980, 575, 840, "TLV-BKK"],
];
for (const [origin, destination, distance, fare, duration, airportPair] of asianFlightServices) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === "fly")) throw new Error(`Duplicate Asian flight: ${origin} -> ${destination}`);
  verifiedSources[`fly|${origin}|${destination}`] = `https://www.flightsfrom.com/${airportPair}`;
  const airportAccess = origin === "quezon-city-ph" || destination === "quezon-city-ph" ? "; Quezon City uses Manila airport, with ground transfer included as an estimate" : "";
  flight(origin, destination, distance, fare, duration, `${airportPair} nonstop; one-way fare and total duration including airport processing are estimates; schedules vary${airportAccess}`);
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

// Nonstop airport-pair services across the Americas. Flight durations include
// approximately two hours for airport processing; USD fares are game estimates.
const americasFlightServices: [string, string, number, number, number, string, string][] = [
  ["miami", "bogota-co", 2447, 230, 380, "MIA–BOG", "https://www.flightsfrom.com/MIA-BOG"],
  ["miami", "medelli-n-co", 2245, 210, 335, "MIA–MDE", "https://www.flightsfrom.com/MIA-MDE"],
  ["miami", "guayaquil-ec", 3125, 280, 395, "MIA–GYE", "https://www.flightsfrom.com/MIA-GYE"],
  ["miami", "lima-pe", 4241, 300, 475, "MIA–LIM", "https://www.flightsfrom.com/MIA-LIM"],
  ["miami", "sa-o-paulo-br", 6608, 470, 640, "MIA–GRU", "https://www.flightsfrom.com/MIA-GRU"],
  ["miami", "buenos-aires-ar", 7157, 500, 680, "MIA–EZE", "https://www.flightsfrom.com/MIA-EZE"],
  ["miami", "santiago-cl", 6693, 480, 630, "MIA–SCL", "https://www.flightsfrom.com/MIA-SCL"],
  ["new-york", "bogota-co", 4016, 310, 485, "JFK–BOG", "https://www.flightsfrom.com/JFK-BOG"],
  ["new-york", "lima-pe", 5897, 430, 610, "JFK–LIM", "https://www.flightsfrom.com/JFK-LIM"],
  ["new-york", "sa-o-paulo-br", 7725, 560, 705, "EWR–GRU", "https://www.flightsfrom.com/EWR-GRU"],
  ["chicago", "bogota-co", 4386, 380, 490, "ORD–BOG", "https://www.flightsfrom.com/ORD-BOG"],
  ["houston-us", "bogota-co", 3604, 340, 420, "IAH–BOG", "https://www.flightsfrom.com/IAH-BOG"],
  ["houston-us", "lima-pe", 5089, 420, 520, "IAH–LIM", "https://www.flightsfrom.com/IAH-LIM"],
  ["los-angeles", "lima-pe", 6756, 510, 640, "LAX–LIM", "https://www.flightsfrom.com/LAX-LIM"],
  ["toronto-ca", "bogota-co", 4391, 380, 500, "YYZ–BOG", "https://www.flightsfrom.com/YYZ-BOG"],
  ["toronto-ca", "lima-pe", 6233, 480, 605, "YYZ–LIM", "https://www.flightsfrom.com/YYZ-LIM"],
  ["mexico-city-mx", "bogota-co", 3176, 260, 415, "MEX–BOG", "https://www.flightsfrom.com/MEX-BOG"],
  ["mexico-city-mx", "lima-pe", 4267, 300, 490, "MEX–LIM", "https://www.flightsfrom.com/MEX-LIM"],
  ["mexico-city-mx", "sa-o-paulo-br", 7472, 500, 720, "MEX–GRU", "https://www.flightsfrom.com/MEX-GRU"],
  ["mexico-city-mx", "guadalajara-mx", 460, 65, 210, "MEX–GDL", "https://www.flightsfrom.com/MEX-GDL"],
  ["mexico-city-mx", "new-york", 3360, 280, 450, "MEX–JFK", "https://www.flightsfrom.com/MEX-JFK"],
  ["mexico-city-mx", "boston", 3685, 310, 490, "MEX–BOS", "https://www.flightsfrom.com/MEX-BOS"],
  ["mexico-city-mx", "philadelphia-us", 3230, 290, 440, "MEX–PHL", "https://www.flightsfrom.com/MEX-PHL"],
  ["mexico-city-mx", "chicago", 2730, 240, 390, "MEX–ORD", "https://www.flightsfrom.com/MEX-ORD"],
  ["mexico-city-mx", "miami", 2060, 220, 325, "MEX–MIA", "https://www.flightsfrom.com/MEX-MIA"],
  ["mexico-city-mx", "houston-us", 1210, 190, 260, "MEX–IAH", "https://www.flightsfrom.com/MEX-IAH"],
  ["mexico-city-mx", "phoenix-us", 2030, 260, 335, "MEX–PHX", "https://www.flightsfrom.com/MEX-PHX"],
  ["mexico-city-mx", "los-angeles", 2515, 230, 375, "MEX–LAX", "https://www.flightsfrom.com/MEX-LAX"],
  ["mexico-city-mx", "san-francisco", 3030, 260, 400, "MEX–SFO", "https://www.flightsfrom.com/MEX-SFO"],
  ["mexico-city-mx", "toronto-ca", 3265, 340, 425, "MEX–YYZ", "https://www.flightsfrom.com/MEX-YYZ"],
  ["mexico-city-mx", "montre-al-ca", 3730, 360, 450, "MEX–YUL", "https://www.flightsfrom.com/MEX-YUL"],
  ["mexico-city-mx", "calgary-ca", 3780, 370, 465, "MEX–YYC", "https://www.flightsfrom.com/MEX-YYC"],
  ["guatemala-city-gt", "bogota-co", 2114, 240, 320, "GUA–BOG", "https://www.flightsfrom.com/GUA-BOG"],
  ["miami", "guatemala-city-gt", 1640, 210, 300, "MIA–GUA", "https://www.flightsfrom.com/MIA-GUA"],
  ["miami", "managua-ni", 1646, 230, 300, "MIA–MGA", "https://www.flightsfrom.com/MIA-MGA"],
  ["panama-city-pa", "bogota-co", 759, 180, 230, "PTY–BOG", "https://www.flightsfrom.com/PTY-BOG"],
  ["panama-city-pa", "medelli-n-co", 526, 180, 215, "PTY–MDE", "https://www.flightsfrom.com/PTY-MDE"],
  ["panama-city-pa", "quito-ec", 1033, 200, 250, "PTY–UIO", "https://www.flightsfrom.com/PTY-UIO"],
  ["panama-city-pa", "lima-pe", 2372, 270, 370, "PTY–LIM", "https://www.flightsfrom.com/PTY-LIM"],
  ["panama-city-pa", "sa-o-paulo-br", 5112, 420, 550, "PTY–GRU", "https://www.flightsfrom.com/PTY-GRU"],
  ["panama-city-pa", "buenos-aires-ar", 5379, 430, 565, "PTY–EZE", "https://www.flightsfrom.com/PTY-EZE"],
  ["panama-city-pa", "santiago-cl", 4833, 420, 550, "PTY–SCL", "https://www.flightsfrom.com/PTY-SCL"],
  ["panama-city-pa", "miami", 1871, 230, 320, "PTY–MIA", "https://www.flightsfrom.com/PTY-MIA"],
  ["panama-city-pa", "guatemala-city-gt", 1364, 190, 270, "PTY–GUA", "https://www.flightsfrom.com/PTY-GUA"],
  ["panama-city-pa", "managua-ni", 821, 220, 230, "PTY–MGA", "https://www.flightsfrom.com/PTY-MGA"],
  ["panama-city-pa", "mexico-city-mx", 2423, 250, 365, "PTY–MEX", "https://www.flightsfrom.com/PTY-MEX"],
  ["panama-city-pa", "new-york", 3572, 320, 440, "PTY–JFK", "https://www.flightsfrom.com/PTY-JFK"],
  ["panama-city-pa", "houston-us", 2872, 300, 395, "PTY–IAH", "https://www.flightsfrom.com/PTY-IAH"],
  ["guatemala-city-gt", "mexico-city-mx", 1050, 160, 250, "GUA–MEX", "https://www.flightsfrom.com/GUA-MEX"],
  ["guatemala-city-gt", "guadalajara-mx", 1500, 180, 300, "GUA–GDL", "https://www.flightsfrom.com/GUA-GDL"],
  ["guatemala-city-gt", "los-angeles", 3550, 260, 440, "GUA–LAX", "https://www.flightsfrom.com/GUA-LAX"],
  ["guatemala-city-gt", "san-francisco", 3900, 280, 480, "GUA–SFO", "https://www.flightsfrom.com/GUA-SFO"],
  ["guatemala-city-gt", "houston-us", 1790, 220, 305, "GUA–IAH", "https://www.flightsfrom.com/GUA-IAH"],
  ["guatemala-city-gt", "chicago", 3070, 250, 410, "GUA–ORD", "https://www.flightsfrom.com/GUA-ORD"],
  ["guatemala-city-gt", "new-york", 3300, 260, 420, "GUA–JFK", "https://www.flightsfrom.com/GUA-JFK"],
  ["guatemala-city-gt", "montre-al-ca", 3700, 310, 460, "GUA–YUL", "https://www.flightsfrom.com/GUA-YUL"],
  ["guatemala-city-gt", "managua-ni", 575, 170, 205, "GUA–MGA", "https://www.flightsfrom.com/GUA-MGA"],
  ["guatemala-city-gt", "santo-domingo-do", 2100, 220, 330, "GUA–SDQ", "https://www.flightsfrom.com/GUA-SDQ"],
  ["managua-ni", "houston-us", 2170, 250, 330, "MGA–IAH", "https://www.flightsfrom.com/MGA-IAH"],
  ["managua-ni", "mexico-city-mx", 1650, 220, 290, "MGA–MEX", "https://www.flightsfrom.com/MGA-MEX"],
  ["managua-ni", "montre-al-ca", 3940, 350, 440, "MGA–YUL", "https://www.flightsfrom.com/MGA-YUL"],
  ["tegucigalpa-hn", "miami", 1700, 260, 360, "XPL–MIA", "https://www.flightsfrom.com/XPL-MIA"],
  ["tegucigalpa-hn", "houston-us", 1910, 290, 400, "XPL–IAH", "https://www.flightsfrom.com/XPL-IAH"],
  ["tegucigalpa-hn", "panama-city-pa", 1010, 250, 330, "XPL–PTY", "https://www.flightsfrom.com/XPL-PTY"],
  ["tegucigalpa-hn", "mexico-city-mx", 1370, 250, 355, "XPL–MEX", "https://www.flightsfrom.com/XPL-MEX"],
  ["tegucigalpa-hn", "madrid", 8400, 700, 810, "XPL–MAD", "https://www.flightsfrom.com/XPL-MAD"],
  ["tegucigalpa-hn", "barcelona", 9000, 720, 850, "XPL–BCN", "https://www.flightsfrom.com/XPL-BCN"],
  ["panama-city-pa", "havana-cu", 1590, 260, 300, "PTY–HAV", "https://www.flightsfrom.com/PTY-HAV"],
  ["panama-city-pa", "santo-domingo-do", 1480, 240, 275, "PTY–SDQ", "https://www.flightsfrom.com/PTY-SDQ"],
  ["panama-city-pa", "santiago-de-los-caballeros-do", 1495, 250, 280, "PTY–STI", "https://www.flightsfrom.com/PTY-STI"],
  ["panama-city-pa", "san-juan-port", 1740, 260, 320, "PTY–SJU", "https://www.flightsfrom.com/PTY-SJU"],
  ["panama-city-pa", "los-angeles", 4850, 350, 550, "PTY–LAX", "https://www.flightsfrom.com/PTY-LAX"],
  ["panama-city-pa", "san-francisco", 5350, 380, 570, "PTY–SFO", "https://www.flightsfrom.com/PTY-SFO"],
  ["panama-city-pa", "chicago", 3740, 320, 460, "PTY–ORD", "https://www.flightsfrom.com/PTY-ORD"],
  ["panama-city-pa", "guayaquil-ec", 1200, 210, 250, "PTY–GYE", "https://www.flightsfrom.com/PTY-GYE"],
];
for (const [origin, destination, distance, fare, duration, airportPair, source] of americasFlightServices) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === "fly")) throw new Error(`Duplicate Americas flight: ${origin} -> ${destination}`);
  verifiedSources[`fly|${origin}|${destination}`] = source;
  const airportAccess = origin === "tegucigalpa-hn" || destination === "tegucigalpa-hn" ? "; Tegucigalpa uses Palmerola airport near Comayagua, with ground transfer estimated" : origin === "san-juan-port" || destination === "san-juan-port" ? "; San Juan airport-to-pier ground transfer estimated" : "";
  flight(origin, destination, distance, fare, duration, `${airportPair} nonstop; one-way fare and total duration including airport processing are estimates; schedules vary${airportAccess}`);
}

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

// Approximate one-way private-car fuel and toll costs, not a car rental or
// per-passenger ticket. Road durations exclude meals, sleep and border delays.
const asianRoadCorridors: [string, string, number, number, number, string, string?][] = [
  ["tokyo", "yokohama-jp", 35, 9, 55, "Tokyo–Yokohama metropolitan roads"],
  ["tokyo", "nagoya-jp", 350, 75, 270, "Tomei and Shin-Tomei expressways"],
  ["tokyo", "kyoto-jp", 460, 100, 360, "Tomei and Meishin expressways", "https://www.japan-guide.com/e/e2363.html"],
  ["nagoya-jp", "kyoto-jp", 140, 30, 120, "Meishin Expressway"],
  ["nagoya-jp", "osaka", 190, 40, 165, "Meishin Expressway"],
  ["kyoto-jp", "osaka", 55, 12, 70, "Kyoto–Osaka road corridor"],
  ["beijing-cn", "tianjin-cn", 135, 18, 120, "Beijing–Tianjin road corridor"],
  ["beijing-cn", "shanghai-cn", 1220, 160, 900, "Beijing–Shanghai expressway corridor"],
  ["shanghai-cn", "guangzhou-cn", 1450, 190, 1080, "Shanghai–Guangzhou road corridor"],
  ["seoul", "incheon-kr", 38, 7, 55, "Seoul–Incheon metropolitan roads"],
  ["seoul", "daejeon-kr", 160, 22, 135, "Gyeongbu Expressway"],
  ["seoul", "busan-kr", 400, 55, 300, "Gyeongbu Expressway"],
  ["daejeon-kr", "daegu-kr", 150, 22, 125, "Gyeongbu Expressway"],
  ["daegu-kr", "busan-kr", 110, 16, 100, "Daegu–Busan road corridor"],
  ["taipei-tw", "taichung-tw", 165, 22, 135, "Taiwan west-coast road corridor"],
  ["taichung-tw", "tainan-tw", 170, 23, 140, "Taiwan west-coast road corridor"],
  ["tainan-tw", "kaohsiung-tw", 55, 8, 60, "Tainan–Kaohsiung road corridor"],
  ["jakarta-id", "bandung-id", 155, 25, 180, "Jakarta–Bandung toll road"],
  ["bandung-id", "surabaya-id", 756, 115, 720, "Trans-Java toll road", "https://cektol.id/blog/panduan-bandung-surabaya-tol/"],
  ["hanoi-vn", "haiphong-vn", 120, 18, 120, "Hanoi–Hai Phong road corridor"],
  ["hanoi-vn", "da-nang-vn", 770, 95, 780, "Vietnam north–south road corridor"],
  ["da-nang-vn", "ho-chi-minh-city-vn", 950, 120, 960, "Vietnam north–south road corridor"],
  ["phnom-penh-kh", "ho-chi-minh-city-vn", 240, 28, 420, "Cambodia–Vietnam cross-border coach corridor"],
  ["almaty-kz", "bishkek-kg", 240, 15, 330, "Kazakhstan–Kyrgyzstan cross-border coach corridor"],
  ["lahore-pk", "faisalabad-pk", 180, 6, 180, "Lahore–Faisalabad coach corridor"],
  ["kuala-lumpur-my", "kota-bharu-my", 450, 15, 570, "Kuala Lumpur–Kota Bharu coach corridor"],
  ["singapore-sg", "kuala-lumpur-my", 357, 45, 300, "Causeway and Malaysian expressway; border access and delays vary", "https://sgmylimotaxi.com/malaysia-road-trip-from-singapore/"],
  ["bangkok-th", "kuala-lumpur-my", 1453, 150, 1200, "Thailand–Malaysia road corridor; border access and delays vary", "https://www.rome2rio.com/s/Bangkok/Kuala-Lumpur"],
  ["delhi-in", "mumbai-in", 1420, 145, 1260, "Delhi–Mumbai highway corridor"],
  ["mumbai-in", "bengaluru-in", 980, 100, 840, "Mumbai–Bengaluru highway corridor"],
  ["delhi-in", "kolkata-in", 1530, 155, 1440, "Delhi–Kolkata highway corridor"],
  ["karachi-pk", "lahore-pk", 1220, 110, 1020, "Karachi–Lahore road corridor"],
  ["lahore-pk", "rawalpindi-pk", 275, 28, 240, "Lahore–Rawalpindi motorway corridor"],
  ["dhaka-bd", "chittagong-bd", 245, 30, 360, "Dhaka–Chattogram highway corridor"],
  ["dubai-ae", "abu-dhabi-ae", 140, 18, 100, "Dubai–Abu Dhabi highway corridor"],
  ["dubai-ae", "sharjah-ae", 35, 7, 55, "Dubai–Sharjah metropolitan roads"],
  ["jeddah-sa", "mecca-sa", 85, 12, 75, "Jeddah–Mecca road corridor; Mecca entry restrictions apply"],
  ["jeddah-sa", "medina-sa", 420, 45, 300, "Jeddah–Medina highway corridor"],
];
for (const [origin, destination, distance, cost, duration, description, source] of asianRoadCorridors) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === "bus")) throw new Error(`Duplicate Asian road: ${origin} -> ${destination}`);
  if (source) verifiedSources[`drive|${origin}|${destination}`] = source;
  landDrive(origin, destination, distance, cost, duration, `${description}; fuel, tolls and driving time are estimates, route and access may vary`);
}

// Cross-border coach services and itineraries through Laos. Transfer and
// border delays vary; fares are per passenger and timings are estimates.
const laosCoachServices: [string, string, number, number, number, string, string][] = [
  ["vientiane-la", "hanoi-vn", 760, 45, 1380, "Sleeper coach via Nam Phao–Cau Treo", "https://laosbustickets.com/vientiane-hanoi/"],
  ["vientiane-la", "da-nang-vn", 850, 55, 1320, "Sleeper coach via Savannakhet and Lao Bao", "https://laovietbus.com/en/danang-savannakhet"],
  ["vientiane-la", "phnom-penh-kh", 1030, 70, 1470, "Coach and onward vehicle via Pakse; transfer required", "https://buscps.com/en/routes/vientiane-phnom-penh"],
  ["vientiane-la", "bangkok-th", 650, 50, 720, "International coach via the Thai–Lao Friendship Bridge", "https://www.laostickets.com/routes/vientiane-to-bangkok/"],
];
for (const [origin, destination, distance, fare, duration, description, source] of laosCoachServices) {
  verifiedSources[`bus|${origin}|${destination}`] = source;
  corridor(origin, destination, "bus", distance, fare, duration, `${description}; one-way fare, duration and border processing are estimates, schedules vary`);
}

// Walking is modeled separately from driving: a motorway does not imply a
// pedestrian route. These same-country estimates exclude rest and lodging.
const asianWalkingEstimates: [string, string, number][] = [
  ["tokyo", "yokohama-jp", 35], ["tokyo", "nagoya-jp", 350], ["nagoya-jp", "kyoto-jp", 145], ["kyoto-jp", "osaka", 55],
  ["beijing-cn", "tianjin-cn", 140], ["beijing-cn", "shanghai-cn", 1250], ["shanghai-cn", "guangzhou-cn", 1500],
  ["seoul", "incheon-kr", 40], ["seoul", "daejeon-kr", 175], ["daejeon-kr", "daegu-kr", 155], ["daegu-kr", "busan-kr", 115],
  ["taipei-tw", "taichung-tw", 175], ["taichung-tw", "tainan-tw", 180], ["tainan-tw", "kaohsiung-tw", 55], ["taichung-tw", "kaohsiung-tw", 235],
  ["jakarta-id", "bandung-id", 180], ["bandung-id", "surabaya-id", 760],
  ["hanoi-vn", "haiphong-vn", 120], ["hanoi-vn", "da-nang-vn", 790], ["da-nang-vn", "ho-chi-minh-city-vn", 970],
  ["delhi-in", "mumbai-in", 1450], ["delhi-in", "kolkata-in", 1550], ["mumbai-in", "bengaluru-in", 1000],
  ["karachi-pk", "lahore-pk", 1250], ["lahore-pk", "rawalpindi-pk", 290], ["dhaka-bd", "chittagong-bd", 260],
  ["kuala-lumpur-my", "klang-my", 40], ["kuala-lumpur-my", "kampung-baru-subang-my", 30],
  ["quezon-city-ph", "caloocan-city-ph", 18],
  ["lahore-pk", "faisalabad-pk", 190], ["karachi-pk", "faisalabad-pk", 1150],
  ["dhaka-bd", "khulna-bd", 225], ["dhaka-bd", "ra-jsha-hi-bd", 260],
  ["bengaluru-in", "kolkata-in", 1900],
  ["kuala-lumpur-my", "kota-bharu-my", 470], ["klang-my", "kampung-baru-subang-my", 30],
  ["phnom-penh-kh", "takeo-kh", 80],
  ["davao-ph", "budta-ph", 280],
  ["tehran-ir", "karaj-ir", 50], ["tehran-ir", "isfahan-ir", 460], ["tehran-ir", "mashhad-ir", 900],
  ["amman-jo", "zarqa-jo", 35],
  ["ankara-tr", "adana-tr", 500], ["ankara-tr", "i-zmir-tr", 590],
];
for (const [origin, destination, distance] of asianWalkingEstimates) {
  landWalk(origin, destination, distance, Math.round(distance / 4 * 60), "Estimated walking journey; pedestrian route and access not independently verified, time excludes rests and accommodation");
}

// Published coach services between represented South American cities. Fares
// are representative one-way USD estimates; departures and border waits vary.
const southAmericanCoachServices: [string, string, number, number, number, string, string][] = [
  ["buenos-aires-ar", "rosario-ar", 305, 22, 255, "Buenos Aires–Rosario coach", "https://www.busbud.com/en/bus-buenos-aires-rosario/r/69y7pd-6dhus4"],
  ["rosario-ar", "co-rdoba-ar", 400, 24, 320, "Rosario–Córdoba coach", "https://www.busbud.com/es-us/autobus-rosario-cordoba/r/6dhus4-6d6m79"],
  ["buenos-aires-ar", "co-rdoba-ar", 700, 40, 600, "Buenos Aires–Córdoba coach", "https://www.busbud.com/en/bus-buenos-aires-cordoba/r/69y7pd-6d6m79"],
  ["buenos-aires-ar", "mendoza-ar", 1050, 75, 900, "Buenos Aires–Mendoza coach", "https://www.busbud.com/fr/bus-buenos-aires-mendoza/r/69y7pd-66phcu"],
  ["co-rdoba-ar", "mendoza-ar", 655, 40, 660, "Córdoba–Mendoza coach", "https://www.busbud.com/en/bus-cordoba-mendoza/r/6d6m79-66phcu"],
  ["mendoza-ar", "santiago-cl", 365, 40, 480, "Mendoza–Santiago coach via the Cristo Redentor crossing; mountain weather can close the pass", "https://www.busbud.com/en/bus-mendoza-santiago-de-chile/r/66phcu-66jcf4"],
  ["buenos-aires-ar", "montevideo-uy", 590, 65, 510, "Buenos Aires–Montevideo overland coach via an international bridge", "https://www.busbud.com/es-us/autobus-buenos-aires-montevideo/r/69y7pd-6cb1cf"],
  ["buenos-aires-ar", "asuncio-n-py", 1360, 130, 1140, "Buenos Aires–Asunción coach; crossing and weather disruptions may require a detour", "https://ventanita.com.py/rutas/retiro-buenos-aires-a-asuncion/"],
  ["asuncio-n-py", "sa-o-paulo-br", 1360, 105, 1290, "Asunción–São Paulo cross-border coach", "https://www.busbud.com/es-us/autobus-asuncion-sao-paulo/r/6ex006-6gyf4c"],
  ["sa-o-paulo-br", "rio-de-janeiro-br", 435, 30, 420, "São Paulo–Rio de Janeiro coach", "https://www.busbud.com/en/bus-sao-paulo-rio-de-janeiro/r/6gyf4c-75cm8y"],
  ["sa-o-paulo-br", "salvador-br", 1960, 140, 2460, "São Paulo–Salvador long-distance coach", "https://www.busbud.com/en/bus-sao-paulo-salvador/r/6gyf4c-7jsw5w"],
  ["salvador-br", "fortaleza-br", 1380, 70, 1500, "Salvador–Fortaleza coach", "https://www.busbud.com/pt/onibus-salvador-fortaleza/r/7jsw5w-7pkdfg"],
  ["bogota-co", "medelli-n-co", 420, 38, 650, "Bogotá–Medellín coach", "https://www.busbud.com/en/bus-bogota-medellin/r/d2g64p-d345rz"],
  ["bogota-co", "cali-co", 460, 35, 660, "Bogotá–Cali coach", "https://www.busbud.com/en/bus-bogota-cali/r/d2g64p-d29ed9"],
  ["bogota-co", "barranquilla-co", 1000, 65, 1230, "Bogotá–Barranquilla coach", "https://www.busbud.com/en/bus-bogota-barranquilla/r/d2g64p-d3fy9e"],
  ["quito-ec", "guayaquil-ec", 420, 23, 510, "Quito–Guayaquil coach", "https://www.busbud.com/en-ca/bus-quito-guayaquil/r/6rbnyr-6px5tv"],
  ["lima-pe", "trujillo-pe", 560, 28, 600, "Lima–Trujillo coach", "https://www.busbud.com/en/bus-lima-trujillo/r/6mc5rp-6nxccd"],
  ["lima-pe", "arequipa-pe", 1010, 38, 1080, "Lima–Arequipa coach", "https://www.busbud.com/es/autobus-lima-arequipa/r/6mc5rp-6mj4sn"],
  ["lima-pe", "quito-ec", 1950, 100, 2580, "Lima–Quito international coach", "https://www.busbud.com/es-us/autobus-lima-quito/r/6mc5rp-6rbnyr"],
  ["la-paz-bo", "lima-pe", 1640, 100, 1680, "La Paz–Lima coach itinerary via Desaguadero; change of bus may be required", "https://www.ticketsbolivia.com/travel-by-bus/la_paz-lima.php"],
  ["la-paz-bo", "cochabamba-bo", 390, 20, 480, "La Paz–Cochabamba coach", "https://www.busbud.com/es/autobus-la-paz-cochabamba/r/6mpd1k-6sbvn7"],
  ["cochabamba-bo", "santa-cruz-de-la-sierra-bo", 475, 25, 570, "Cochabamba–Santa Cruz coach", "https://www.busbud.com/en/bus-cochabamba-santa-cruz-de-la-sierra/r/6sbvn7-6sg4dx"],
];
for (const [origin, destination, distance, fare, duration, description, source] of southAmericanCoachServices) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === "bus")) throw new Error(`Duplicate South American coach: ${origin} -> ${destination}`);
  verifiedSources[`bus|${origin}|${destination}`] = source;
  corridor(origin, destination, "bus", distance, fare, duration, `${description}; one-way fare and journey time are estimates, schedules and border delays vary`);
}

// Explicitly selected mainland corridors. These are gameplay approximations,
// not routed directions, evidence of open borders, or live travel guidance.
const regionalRoadLinks: [string, string[]][] = [
  ["london", ["birmingham-gb", "liverpool-gb", "nottingham-gb", "sheffield-gb"]],
  ["paris", ["marseille-fr"]],
  ["amsterdam", ["rotterdam-nl"]],
  ["madrid", ["sevilla-es", "zaragoza-es", "ma-laga-es"]],
  ["milan", ["turin-it"]],
  ["berlin", ["hamburg-de", "munich-de", "ko-ln-de", "frankfurt-am-main-de", "warsaw-pl", "prague-cz"]],
  ["warsaw-pl", ["o-dz-pl", "krako-w-pl", "wroc-aw-pl", "riga-lv"]],
  ["munich-de", ["vienna-at"]],
  ["vienna-at", ["budapest-hu", "zagreb-hr"]],
  ["budapest-hu", ["belgrade-rs"]],
  ["belgrade-rs", ["sarajevo-ba", "sofia-bg"]],
  ["sofia-bg", ["bucharest-ro"]],
  ["hamburg-de", ["copenhagen-dk"]],
  ["copenhagen-dk", ["go-teborg-se", "stockholm-se", "oslo-no"]],
  ["istanbul", ["ankara-tr", "i-zmir-tr", "bursa-tr", "adana-tr", "tbilisi-ge"]],
  ["tbilisi-ge", ["yerevan-am"]],
  ["beijing-cn", ["tianjin-cn"]],
  ["tokyo", ["yokohama-jp"]],
  ["seoul", ["busan-kr", "incheon-kr", "daegu-kr", "daejeon-kr"]],
  ["mumbai-in", ["delhi-in", "bengaluru-in", "kolkata-in"]],
  ["karachi-pk", ["lahore-pk", "faisalabad-pk", "rawalpindi-pk"]],
  ["dhaka-bd", ["chittagong-bd", "khulna-bd", "ra-jsha-hi-bd"]],
  ["hanoi-vn", ["haiphong-vn"]],
  ["jakarta-id", ["bandung-id"]],
  ["phnom-penh-kh", ["takeo-kh"]],
  ["kuala-lumpur-my", ["kota-bharu-my", "klang-my", "kampung-baru-subang-my"]],
  ["taipei-tw", ["kaohsiung-tw", "taichung-tw", "tainan-tw"]],
  ["yangon-mm", ["mandalay-mm", "nay-pyi-taw-mm"]],
  ["dubai-ae", ["sharjah-ae", "abu-dhabi-ae", "muscat-om"]],
  ["cairo-eg", ["alexandria-eg"]],
  ["casablanca-ma", ["rabat-ma", "fe-s-ma", "marrakesh-ma"]],
  ["algiers-dz", ["boumerdas-dz", "te-bessa-dz"]],
  ["accra-gh", ["kumasi-gh"]],
  ["lagos-ng", ["kano-ng", "ibadan-ng", "kaduna-ng"]],
  ["johannesburg-za", ["durban-za", "soweto-za"]],
  ["nairobi-ke", ["mombasa-ke"]],
  ["sa-o-paulo-br", ["rio-de-janeiro-br", "salvador-br", "fortaleza-br"]],
  ["buenos-aires-ar", ["co-rdoba-ar", "rosario-ar", "mendoza-ar"]],
  ["sydney", ["adelaide-au"]],
  ["pyongyang-kp", ["hamhu-ng-kp"]],
  ["quezon-city-ph", ["caloocan-city-ph"]],
  ["davao-ph", ["budta-ph"]],
  ["nairobi-ke", ["kampala-ug", "dar-es-salaam-tz"]],
  ["johannesburg-za", ["harare-zw", "lusaka-zm", "maputo-mz"]],
  ["harare-zw", ["bulawayo-zw"]],
  ["maputo-mz", ["matola-mz"]],
  ["lusaka-zm", ["lilongwe-mw"]],
  ["lilongwe-mw", ["blantyre-mw"]],
  ["lagos-ng", ["cotonou-bj", "douala-cm"]],
  ["cotonou-bj", ["lome-tg"]],
  ["lome-tg", ["accra-gh"]],
  ["accra-gh", ["abidjan-ci"]],
  ["abidjan-ci", ["bouake-ci", "ouagadougou-bf"]],
  ["ouagadougou-bf", ["bamako-ml", "niamey-ne"]],
  ["bamako-ml", ["camayenne-gn"]],
  ["camayenne-gn", ["freetown-sl"]],
  ["freetown-sl", ["monrovia-lr"]],
  ["douala-cm", ["yaounde-cm"]],
  ["dubai-ae", ["riyadh-sa", "al-ah-madi-kw"]],
  ["riyadh-sa", ["jeddah-sa", "mecca-sa", "medina-sa", "amman-jo"]],
  ["amman-jo", ["zarqa-jo", "baghdad-iq"]],
  ["baghdad-iq", ["basrah-iq", "al-maws-il-al-jadi-dah-iq", "erbil-iq"]],
  ["ankara-tr", ["tehran-ir"]],
  ["tehran-ir", ["mashhad-ir", "isfahan-ir", "karaj-ir"]],
  ["delhi-in", ["kathmandu-np"]],
  ["buenos-aires-ar", ["asuncio-n-py", "santa-cruz-de-la-sierra-bo"]],
  ["santa-cruz-de-la-sierra-bo", ["cochabamba-bo"]],
  ["cochabamba-bo", ["la-paz-bo"]],
  ["la-paz-bo", ["lima-pe"]],
  ["lima-pe", ["arequipa-pe", "callao-pe", "trujillo-pe", "quito-ec"]],
  ["quito-ec", ["guayaquil-ec", "bogota-co"]],
  ["bogota-co", ["cali-co", "medelli-n-co", "barranquilla-co"]],
  ["bogota-co", ["caracas-ve"]],
  ["caracas-ve", ["maracay-ve", "valencia-ve", "maracaibo-ve"]],
  ["tashkent-uz", ["bishkek-kg", "dushanbe-tj", "ashgabat-tm"]],
  ["almaty-kz", ["ulan-bator-mn"]],
  ["bucharest-ro", ["chisinau-md"]],
  ["warsaw-pl", ["kyiv-ua"]],
  ["kyiv-ua", ["kharkiv-ua", "dnipro-ua"]],
  ["damascus-sy", ["homs-sy"]],
  ["tripoli-ly", ["benghazi-ly"]],
  ["khartoum-sd", ["omdurman-sd"]],
  ["aden-ye", ["sanaa-ye", "ta-izz-ye"]],
  ["sanaa-ye", ["al-h-udaydah-ye"]],
  ["tbilisi-ge", ["moscow-ru"]],
  ["moscow-ru", ["saint-petersburg-ru", "novosibirsk-ru", "yekaterinburg-ru", "minsk-by"]],
];
for (const [originId, destinations] of regionalRoadLinks) {
  const origin = cityById.get(originId);
  if (!origin) throw new Error(`Unknown regional road origin: ${originId}`);
  for (const destinationId of destinations) {
    const destination = cityById.get(destinationId);
    if (!destination) throw new Error(`Unknown regional road destination: ${destinationId}`);
    if (connections.some((edge) => edge.origin === originId && edge.destination === destinationId && edge.mode === "bus")) continue;
    const km = Math.max(1, Math.round(haversineKm(origin, destination) * 1.4));
    landDrive(originId, destinationId, km, Math.max(2, Math.round(km * 0.15)), Math.max(1, Math.round(km)), "Estimated mainland road connection; route, costs, border access and travel time not independently verified");
  }
}

// Reviewed road-passenger itineraries. Iraqi intercity trips may use shared
// cars or minibuses; the game groups these with buses. Values are estimates.
const middleEastRoadServices: [string, string, number, number, number, string, string, GeoPoint[]][] = [
  ["istanbul", "ankara-tr", 545, 24, 385, "Intercity coach between Istanbul and Ankara", "https://global.flixbus.com/bus-routes/bus-istanbul-ankara", []],
  ["baghdad-iq", "erbil-iq", 360, 27, 330, "Shared intercity road transport via Kirkuk; grouped under bus", "https://wb3dentransport.com/en/routes/baghdad-erbil", [[35.47, 44.39]]],
  ["baghdad-iq", "basrah-iq", 550, 31, 360, "Intercity shared car or bus along the southern highway; grouped under bus", "https://wb3dentransport.com/en/routes/baghdad-basra", [[31.04, 46.26]]],
  ["ankara-tr", "erbil-iq", 1550, 65, 1560, "Turkey–Iraq coach via Habur–Ibrahim Khalil; border waits and schedules vary", "https://wb3dentransport.com/en/routes/", [[37.15, 42.68], [36.86, 43.00]]],
  ["ankara-tr", "tehran-ir", 2082, 65, 2100, "Ankara–Tehran coach via Gürbulak–Bazargan; Karaj is not a playable stop", "https://www.agrintravel.com/blog/istanbul-to-tehran-by-bus.html", [[39.72, 44.35], [38.08, 46.29], [36.27, 49.99]]],
];
for (const [origin, destination, distance, fare, duration, description, source, via] of middleEastRoadServices) {
  const edges = connections.filter((edge) => edge.mode === "bus" &&
    ((edge.origin === origin && edge.destination === destination) || (edge.origin === destination && edge.destination === origin)));
  if (!edges.length) {
    verifiedSources[`bus|${origin}|${destination}`] = source;
    corridor(origin, destination, "bus", distance, fare, duration, description);
    edges.push(...connections.slice(-2));
  }
  for (const edge of edges) {
    Object.assign(edge, { distanceKm: distance, costUsd: fare, durationMinutes: duration,
      evidence: `${description}; fare, total time and border processing are estimates`, sourceUrl: source, checkedOn: "2026-12-25" });
    if (via.length) {
      const points = [cityById.get(edge.origin)!.coordinates, ...(edge.origin === origin ? via : [...via].reverse()), cityById.get(edge.destination)!.coordinates];
      edge.route = points.slice(1).flatMap((point, index) => routeCoordinates(
        { ...cityById.get(edge.origin)!, coordinates: points[index] },
        { ...cityById.get(edge.destination)!, coordinates: point }, "bus"));
      edge.showRouteInHelp = true;
    }
  }
}

// A Baghdad-to-Tehran minibus/coach itinerary is published by the operator.
// The reverse is a game estimate based on the same crossing, not a verified
// reverse timetable. Both directions can be interrupted by border closures.
const iraqIranBusSource = "https://wb3dentransport.com/en/routes/iraq-iran";
for (const [origin, destination] of [["baghdad-iq", "tehran-ir"], ["tehran-ir", "baghdad-iq"]] as const) {
  verifiedSources[`bus|${origin}|${destination}`] = iraqIranBusSource;
  const direction = origin === "baghdad-iq" ? "Published Baghdad–Tehran minibus and coach itinerary" : "Estimated reverse itinerary using the Baghdad–Tehran corridor; reverse service not independently verified";
  corridor(origin, destination, "bus", 870, 35, 1020, `${direction} via Munthiriya–Khosravi; fare, time, border access and transfers vary`, false);
  const edge = connections[connections.length - 1];
  const via: GeoPoint[] = [[34.39, 45.61], [34.31, 47.06], [34.8, 48.51]];
  const points = [cityById.get(origin)!.coordinates, ...(origin === "baghdad-iq" ? via : [...via].reverse()), cityById.get(destination)!.coordinates];
  edge.route = points.slice(1).flatMap((point, index) => routeCoordinates(
    { ...cityById.get(origin)!, coordinates: points[index] },
    { ...cityById.get(destination)!, coordinates: point }, "bus"));
  edge.showRouteInHelp = true;
  edge.checkedOn = "2026-12-25";
}

// Distances follow published corridors. Time and fuel/toll costs are game
// estimates; border waits, rest stops and changes in road access are excluded.
const africanRoadCorridors: [string, string, number, number, number, string, string][] = [
  ["johannesburg-za", "cape-town-za", 1400, 160, 900, "N1 corridor; driving time excludes rest stops", "https://tollroads.co.za/toll-fees/johannesburg-to-cape-town/"],
  ["cape-town-za", "durban-za", 1730, 190, 1080, "N2 coastal corridor; driving time excludes rest stops", "https://randtools.co.za/drive/cape-town-to-durban"],
  ["algiers-dz", "oran-dz", 415, 45, 285, "Algerian east–west motorway corridor", "https://wesselni.com.dz/guides/alger-oran-en-voiture"],
  ["algiers-dz", "tunis-tn", 815, 90, 660, "Algeria–Tunisia road corridor; border access and delays vary", "https://distance-entre-villes.fr/distance/alger-tunis/"],
  ["kampala-ug", "kigali-rw", 513, 75, 540, "Uganda–Rwanda Northern Corridor; border access and delays vary", "https://top.ttcanc.org/uploads/attachments/cmc04wrg20o19m9oa2bg14h9b-en-20th-edition-northern-corridor-transport-observatory-report.pdf"],
  ["addis-ababa-et", "djibouti-dj", 900, 130, 1050, "Ethiopia–Djibouti road corridor; border access and road conditions vary", "https://www.afdb.org/en/projects-and-operations/p-z1-db0-227"],
  ["lusaka-zm", "lubumbashi-cd", 550, 85, 720, "Road via Kasumbalesa; international border access and delays vary", "https://www.distancesfrom.com/zm/distance-from-Lusaka-to-Lubumbashi-via-KASUMBALESA-BORDER/DistanceHistory/3245976.aspx"],
  ["brazzaville-cg", "pointe-noire-cg", 535, 75, 480, "Republic of the Congo RN1 corridor", "https://www.lcr.cg/"],
  ["dakar-sn", "bamako-ml", 1366, 200, 1500, "Dakar–Bamako road corridor; border access, road conditions and delays vary", "https://ageroute.sn/dakar-bamako/"],
];
for (const [origin, destination, distance, cost, duration, description, source] of africanRoadCorridors) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === "bus")) throw new Error(`Duplicate African road: ${origin} -> ${destination}`);
  verifiedSources[`drive|${origin}|${destination}`] = source;
  landDrive(origin, destination, distance, cost, duration, `${description}; distance, fuel, tolls and time are estimates, not turn-by-turn routing`);
}

// RN1 links Mbuji-Mayi to both Kinshasa and Lubumbashi. The source establishes
// the road corridor only: coach availability and walkability are not verified.
// Distances and journey times are approximate and conditions can be poor.
const mbujiRoadCorridors: [string, string, number, number, number, GeoPoint[]][] = [
  ["kinshasa-cd", "mbuji-mayi-cd", 1300, 85, 2880, [[-5.04, 18.82], [-6.42, 20.80], [-5.90, 22.42]]],
  ["mbuji-mayi-cd", "lubumbashi-cd", 1050, 70, 2400, [[-7.00, 23.45], [-8.74, 24.99], [-10.98, 26.73]]],
];
for (const [origin, destination, distance, fare, busMinutes, via] of mbujiRoadCorridors) {
  for (const mode of ["bus", "walk"] as const) {
    const evidence = mode === "bus"
      ? "Estimated passenger itinerary via the RN1 road corridor; bus service, transfers and current road access are not independently verified; fare and duration vary"
      : "Estimated walking journey along the RN1 road corridor; pedestrian access and current road conditions are not independently verified; time excludes rest and accommodation";
    corridor(origin, destination, mode, distance, mode === "bus" ? fare : 0,
      mode === "bus" ? busMinutes : Math.round(distance / 4 * 60), evidence);
    for (const edge of connections.slice(-2)) {
      edge.sourceUrl = "https://wiki.openstreetmap.org/wiki/Congo-Kinshasa/Routes";
      edge.checkedOn = "2026-12-25";
      const points = [cityById.get(edge.origin)!.coordinates, ...(edge.origin === origin ? via : [...via].reverse()), cityById.get(edge.destination)!.coordinates];
      edge.route = points.slice(1).flatMap((point, index) => routeCoordinates(
        { ...cityById.get(edge.origin)!, coordinates: points[index] },
        { ...cityById.get(edge.destination)!, coordinates: point },
        mode,
      ));
      edge.showRouteInHelp = true;
    }
  }
}

// Both airports publish the domestic service; schedules are limited and vary.
verifiedSources["fly|lubumbashi-cd|mbuji-mayi-cd"] = "https://www.flightsfrom.com/FBM-MJM";
flight("lubumbashi-cd", "mbuji-mayi-cd", 751, 205, 200,
  "FBM–MJM nonstop; limited departures; estimated one-way fare and duration include airport processing");
for (const edge of connections.slice(-2)) edge.checkedOn = "2026-12-25";

// Walks are deliberately separate from driving: a road or motorway alone does
// not establish pedestrian access. These are provisional same-country routes,
// not verified footpaths; walking times exclude rest, meals and accommodation.
const africanWalkingEstimates: [string, string, number][] = [
  ["johannesburg-za", "soweto-za", 30],
  ["maputo-mz", "matola-mz", 18],
  ["casablanca-ma", "rabat-ma", 100],
  ["rabat-ma", "fe-s-ma", 210],
  ["casablanca-ma", "marrakesh-ma", 250],
  ["algiers-dz", "boumerdas-dz", 55],
  ["cairo-eg", "alexandria-eg", 230],
  ["lagos-ng", "ibadan-ng", 140],
  ["accra-gh", "kumasi-gh", 255],
  ["douala-cm", "yaounde-cm", 245],
];
for (const [origin, destination, distance] of africanWalkingEstimates) {
  landWalk(origin, destination, distance, Math.round(distance / 4 * 60), "Estimated walking journey; pedestrian access and footpath route are not independently verified, time excludes rests");
}

// Continental road links are approximate game estimates, not routed directions.
// Explicit exclusion keeps Honolulu and any future non-contiguous US city out.
landDrive("new-york", "philadelphia-us", 155, 20, 120, "Northeast road corridor");
landDrive("chicago", "houston-us", 1750, 160, 1080, "Chicago–Houston road corridor");
landDrive("houston-us", "phoenix-us", 1900, 170, 1140, "Houston–Phoenix road corridor");
landDrive("phoenix-us", "los-angeles", 600, 55, 390, "Phoenix–Los Angeles road corridor");
const continentalUsIds = ["new-york", "boston", "chicago", "miami", "fort-lauderdale-port", "los-angeles", "san-francisco", "philadelphia-us", "houston-us", "phoenix-us"];
const existingModes = new Set(connections.map((edge) => `${edge.origin}|${edge.destination}|${edge.mode}`));
for (let i = 0; i < continentalUsIds.length; i += 1) {
  for (let j = i + 1; j < continentalUsIds.length; j += 1) {
    const from = cityById.get(continentalUsIds[i]);
    const to = cityById.get(continentalUsIds[j]);
    if (!from || !to) continue;
    const directKm = haversineKm(from, to);
    if (!existingModes.has(`${from.id}|${to.id}|walk`)) {
      const km = Math.max(1, Math.round(directKm * 1.4));
      landWalk(from.id, to.id, km, Math.max(1, Math.round(km / 5 * 60)), "Estimated walking journey; pedestrian route and access not verified");
    }
  }
}

// A road connection suggests a possible walking corridor only within the
// same landmass. Pedestrian access and alternatives to motorways remain estimates.
const separateLandmasses: Record<string, string[][]> = {
  JP: [["tokyo", "yokohama-jp", "nagoya-jp", "kyoto-jp", "osaka"], ["sapporo-jp"]],
  ID: [["jakarta-id", "bandung-id", "surabaya-id"], ["medan-id"]],
  PH: [["quezon-city-ph", "caloocan-city-ph"], ["davao-ph", "budta-ph"]],
  NZ: [["auckland", "wellington"], ["picton", "christchurch"]],
  US: [["honolulu"]],
};
for (const edge of connections.filter((connection) => connection.mode === "bus")) {
  const from = cityById.get(edge.origin)!;
  const to = cityById.get(edge.destination)!;
  if (from.countryCode !== to.countryCode) continue;
  if (from.countryCode === "TR" && (from.id === "istanbul" || to.id === "istanbul")) continue;
  const groups = separateLandmasses[from.countryCode];
  if (groups) {
    const fromGroup = groups.findIndex((group) => group.includes(from.id));
    const toGroup = groups.findIndex((group) => group.includes(to.id));
    if (fromGroup !== toGroup || (fromGroup < 0 && from.countryCode !== "US")) continue;
  }
  if (connections.some((existing) => existing.origin === from.id && existing.destination === to.id && existing.mode === "walk")) continue;
  landWalk(from.id, to.id, Math.round(edge.distanceKm * 1.08), Math.round(edge.distanceKm * 1.08 / 4 * 60), "Estimated walking journey along a road corridor; pedestrian access and exact route are not independently verified; excludes rest and accommodation");
}

// Selected land borders with potential pedestrian crossings. These are
// gameplay estimates rather than verified turn-by-turn pedestrian routes.
for (const [from, to, km, note] of [
  ["toronto-ca", "chicago", 1000, "via the Peace Bridge at Buffalo"],
  ["houston-us", "mexico-city-mx", 1700, "via a pedestrian crossing at Laredo"],
  ["managua-ni", "panama-city-pa", 1250, "through Costa Rica via Peñas Blancas and Paso Canoas"],
  ["barcelona", "lyon", 650, "through the France–Spain land border"],
  ["lyon", "milan", 500, "through a France–Italy Alpine land crossing"],
  ["berlin", "warsaw-pl", 630, "through the Germany–Poland land border"],
  ["berlin", "prague-cz", 390, "through the Germany–Czechia land border"],
  ["munich-de", "vienna-at", 460, "through the Germany–Austria land border"],
  ["vienna-at", "budapest-hu", 260, "through the Austria–Hungary land border"],
  ["vienna-at", "zagreb-hr", 390, "through Slovenia"],
  ["accra-gh", "lome-tg", 210, "via the Aflao border crossing"],
  ["ankara-tr", "tbilisi-ge", 1500, "via the Sarpi border crossing"],
  ["tbilisi-ge", "yerevan-am", 290, "via the Sadakhlo border crossing"],
  ["phnom-penh-kh", "ho-chi-minh-city-vn", 250, "via the Bavet–Moc Bai border crossing"],
  ["lima-pe", "quito-ec", 2000, "via the Peru–Ecuador land border"],
  ["quito-ec", "bogota-co", 1150, "via the Rumichaca border crossing"],
  ["lima-pe", "la-paz-bo", 1700, "via the Desaguadero border crossing"],
  ["asuncio-n-py", "sa-o-paulo-br", 1550, "via the Friendship Bridge at Ciudad del Este"],
  ["buenos-aires-ar", "asuncio-n-py", 1500, "via the Posadas–Encarnación border crossing"],
  ["buenos-aires-ar", "cochabamba-bo", 2600, "via the La Quiaca–Villazón border crossing"],
] as [string, string, number, string][]) {
  if (!connections.some((edge) => edge.origin === from && edge.destination === to && edge.mode === "walk")) {
    landWalk(from, to, km, Math.round(km / 4 * 60), `Estimated walking journey ${note}; pedestrian route, border access and travel time not independently verified; excludes rests`);
  }
}

// These crossings have pedestrian facilities, but the full intercity paths,
// border eligibility and distances are estimates, not walking directions.
// Draw through the checkpoint instead of suggesting a straight border crossing.
const asianPedestrianCrossings: [string, string, number, string, GeoPoint, string][] = [
  ["almaty-kz", "bishkek-kg", 250, "Korday–Ak-Jol", [42.875, 74.606], "https://www.almaty-bishkek.org/uploads/reports/ABEC-BCP-Infrastructure-Kyrgyz-Republic-Report.pdf"],
  ["delhi-in", "kathmandu-np", 1250, "Sunauli–Belahiya", [27.47, 83.455], "https://trade.ntb.gov.np/travel-essentials/traveling-by-roadentry-points/"],
  ["bangkok-th", "kuala-lumpur-my", 1500, "Padang Besar", [6.66, 100.32], "https://www.mekongregion.com/hatyai/thailand-malaysia-checkpoints/"],
  ["hanoi-vn", "guangzhou-cn", 1650, "Lao Cai–Hekou", [22.51, 103.96], "https://www.vietnamtourism.com/en/crossing-the-border-between-vietnam-and-china-routes-and-checkpoints"],
  ["vientiane-la", "hanoi-vn", 800, "Nam Phao–Cau Treo", [18.39, 105.16], "https://bordercrossinghub.com/cau-treo-nam-phao-border-crossing/"],
];
for (const [from, to, km, crossing, coordinates, source] of asianPedestrianCrossings) {
  landWalk(from, to, km, Math.round(km / 4 * 60), `Estimated walking journey via ${crossing}; source describes the border crossing only. Full pedestrian route, distance and border access are not independently verified; excludes rest and accommodation`);
  const waypoint = { ...cityById.get(from)!, coordinates };
  for (const edge of connections.slice(-2)) {
    edge.route = [
      ...routeCoordinates(cityById.get(edge.origin)!, waypoint, "walk"),
      ...routeCoordinates(waypoint, cityById.get(edge.destination)!, "walk"),
    ];
    edge.sourceUrl = source;
    edge.checkedOn = "2026-12-24";
  }
}

// Published European passenger services. Fares are representative one-way USD
// estimates; train and coach times are station-to-station, while flight times
// include approximately two hours for airport processing. Timetables vary.
type EuropeanService = [string, string, number, number, number, string, string];
const europeanTrainServices: EuropeanService[] = [
  ["paris", "berlin", 1100, 110, 470, "Direct Paris–Berlin ICE; timetable and trackwork vary", "https://www.seat61.com/international-trains/trains-from-Paris.htm"],
  ["paris", "frankfurt-am-main-de", 580, 75, 225, "Direct Paris–Frankfurt ICE or TGV", "https://www.seat61.com/trains-and-routes/paris-to-germany-by-tgv-or-ice.htm"],
  ["paris", "munich-de", 840, 100, 345, "Direct Paris–Munich TGV; limited daily departures", "https://www.seat61.com/international-trains/trains-from-Paris.htm"],
  ["paris", "ko-ln-de", 500, 90, 210, "Direct Paris–Cologne Eurostar", "https://www.seat61.com/international-trains/trains-from-Paris.htm"],
  ["frankfurt-am-main-de", "amsterdam", 445, 75, 240, "Direct Frankfurt–Amsterdam ICE", "https://www.bahn.de/reisen/view/verbindung/frankfurt/amsterdam.shtml"],
  ["berlin", "warsaw-pl", 570, 55, 330, "Direct Berlin–Warsaw EuroCity", "https://www.seat61.com/trains-and-routes/berlin-to-warsaw-by-train.htm"],
  ["berlin", "munich-de", 623, 80, 255, "Berlin–Munich ICE passenger train", "https://www.bahn.de/reisen/view/verbindung/berlin/muenchen.shtml"],
  ["berlin", "frankfurt-am-main-de", 550, 75, 270, "Berlin–Frankfurt ICE passenger train", "https://www.bahn.de/reisen/view/verbindung/berlin/frankfurt.shtml"],
  ["berlin", "ko-ln-de", 575, 75, 300, "Berlin–Cologne ICE passenger train", "https://www.seat61.com/train-travel-in-germany.htm"],
  ["ko-ln-de", "frankfurt-am-main-de", 180, 45, 75, "Cologne–Frankfurt high-speed ICE", "https://www.seat61.com/train-travel-in-germany.htm"],
  ["ko-ln-de", "hamburg-de", 430, 65, 245, "Cologne–Hamburg passenger train", "https://www.seat61.com/train-travel-in-germany.htm"],
  ["ko-ln-de", "brussels", 220, 55, 115, "Direct Cologne–Brussels ICE or Eurostar", "https://www.seat61.com/Germany.htm"],
  ["ko-ln-de", "amsterdam", 265, 55, 160, "Direct Cologne–Amsterdam ICE", "https://www.bahn.de/reisen/view/verbindung/frankfurt/amsterdam.shtml"],
  ["frankfurt-am-main-de", "munich-de", 395, 65, 215, "Frankfurt–Munich ICE passenger train", "https://www.seat61.com/train-travel-in-germany.htm"],
  ["frankfurt-am-main-de", "hamburg-de", 550, 75, 255, "Frankfurt–Hamburg ICE passenger train", "https://www.seat61.com/train-travel-in-germany.htm"],
  ["birmingham-gb", "edinburgh", 470, 85, 255, "Direct Birmingham–Edinburgh passenger train", "https://www.nationalrail.co.uk/discover-by-train/great-british-destinations/visit-edinburgh-by-train/"],
  ["barcelona", "valencia-es", 350, 40, 185, "Direct Barcelona–Valencia Renfe Euromed", "https://www.renfe.com/es/en/inspirate/rutas/barcelona-valencia"],
  ["warsaw-pl", "o-dz-pl", 140, 18, 90, "Warsaw–Łódź PKP Intercity passenger train", "https://lodz.travel/en/convention/how-to-get-to-lodz"],
  ["warsaw-pl", "wroc-aw-pl", 355, 30, 240, "Direct Warsaw–Wrocław PKP Intercity", "https://schedules.czech-transport.com/en/4?cf=WARSAW&st=WROCLAW_GLOWNY&t=TRAIN"],
  ["krako-w-pl", "wroc-aw-pl", 280, 25, 180, "Direct Kraków–Wrocław intercity train", "https://www.chronotrains.com/en/direct/trip/5100028-Krakow-Glowny/3081368-Wroclaw?maxTime=9"],
  ["prague-cz", "krako-w-pl", 500, 45, 420, "Direct Prague–Kraków passenger train; schedules vary", "https://www.seat61.com/international-trains/trains-from-Krakow.htm"],
  ["prague-cz", "warsaw-pl", 750, 60, 520, "Direct Prague–Warsaw EuroCity", "https://www.seat61.com/international-trains/trains-from-Warsaw.htm"],
  ["prague-cz", "budapest-hu", 530, 50, 420, "Direct Prague–Budapest Railjet or EuroCity", "https://www.seat61.com/trains-and-routes/prague-to-budapest-by-train.htm"],
  ["vienna-at", "krako-w-pl", 470, 45, 335, "Direct Vienna–Kraków EuroCity", "https://www.seat61.com/international-trains/trains-from-Krakow.htm"],
  ["vienna-at", "warsaw-pl", 800, 65, 480, "Direct Vienna–Warsaw EuroCity", "https://www.seat61.com/international-trains/trains-from-Warsaw.htm"],
  ["vienna-at", "zagreb-hr", 430, 50, 390, "Direct Vienna–Zagreb passenger train", "https://www.seat61.com/international-trains/trains-from-Vienna.htm"],
  ["budapest-hu", "zagreb-hr", 370, 40, 390, "Direct Budapest–Zagreb InterCity; limited departures", "https://www.hzpp.hr/en/international/hungary"],
  ["budapest-hu", "bucharest-ro", 830, 75, 960, "Budapest–Bucharest overnight train; sleeper fare and schedules vary", "https://www.seat61.com/international-trains/trains-from-Budapest.htm"],
  ["copenhagen-dk", "stockholm-se", 650, 70, 330, "Copenhagen–Stockholm train itinerary; change at Malmö may be required", "https://www.seat61.com/international-trains/trains-from-Copenhagen.htm"],
  ["rome", "palermo-it", 940, 70, 720, "Rome–Palermo Intercity train, including the train ferry across the Strait of Messina", "https://www.seat61.com/trains-and-routes/trains-to-sicily.htm"],
  ["london", "birmingham-gb", 190, 35, 85, "London–Birmingham passenger train", "https://www.nationalrail.co.uk/journey-planner/"],
  ["london", "liverpool-gb", 310, 55, 145, "London–Liverpool passenger train", "https://www.nationalrail.co.uk/journey-planner/"],
  ["birmingham-gb", "liverpool-gb", 160, 25, 105, "Birmingham–Liverpool passenger train", "https://www.nationalrail.co.uk/journey-planner/"],
  ["london", "holyhead", 425, 65, 230, "London–Holyhead passenger train", "https://www.seat61.com/Ireland.htm"],
  ["paris", "marseille-fr", 750, 65, 200, "Paris–Marseille TGV", "https://www.seat61.com/train-travel-in-france"],
  ["lyon", "marseille-fr", 315, 35, 105, "Lyon–Marseille TGV", "https://www.seat61.com/train-travel-in-france"],
  ["paris", "turin-it", 740, 80, 350, "Paris–Turin TGV or Frecciarossa", "https://www.seat61.com/trains-and-routes/paris-to-milan-by-train.htm"],
  ["paris", "milan", 850, 95, 430, "Paris–Milan TGV or Frecciarossa", "https://www.seat61.com/trains-and-routes/paris-to-milan-by-train.htm"],
  ["barcelona", "marseille-fr", 500, 70, 310, "Barcelona–Marseille cross-border high-speed train", "https://www.seat61.com/trains-and-routes/ave-s100.htm"],
  ["madrid", "zaragoza-es", 310, 35, 90, "Madrid–Zaragoza high-speed train", "https://www.seat61.com/train-travel-in-spain.htm"],
  ["zaragoza-es", "barcelona", 310, 35, 90, "Zaragoza–Barcelona high-speed train", "https://www.seat61.com/train-travel-in-spain.htm"],
  ["madrid", "valencia-es", 390, 35, 115, "Madrid–Valencia high-speed train", "https://www.seat61.com/train-travel-in-spain.htm"],
  ["madrid", "sevilla-es", 470, 45, 165, "Madrid–Seville high-speed train", "https://www.seat61.com/train-travel-in-spain.htm"],
  ["madrid", "ma-laga-es", 515, 50, 170, "Madrid–Málaga high-speed train", "https://www.seat61.com/train-travel-in-spain.htm"],
  ["milan", "turin-it", 145, 25, 55, "Milan–Turin high-speed train", "https://www.seat61.com/train-travel-in-italy.htm"],
  ["milan", "genoa-it", 150, 20, 105, "Milan–Genoa Intercity train", "https://www.seat61.com/trains-and-routes/trenitalia-intercity-trains.htm"],
  ["turin-it", "genoa-it", 170, 20, 120, "Turin–Genoa passenger train", "https://www.seat61.com/stations/turin"],
  ["naples-it", "palermo-it", 710, 55, 575, "Naples–Palermo Intercity train, including the train ferry across the Strait of Messina", "https://www.seat61.com/trains-and-routes/trains-to-sicily.htm"],
  ["berlin", "hamburg-de", 290, 40, 110, "Berlin–Hamburg ICE", "https://www.seat61.com/international-trains/trains-from-Hamburg.htm"],
  ["berlin", "prague-cz", 375, 40, 255, "Berlin–Prague EuroCity", "https://www.seat61.com/trains-and-routes/berlin-to-prague-by-train.htm"],
  ["munich-de", "prague-cz", 440, 40, 340, "Munich–Prague direct train", "https://www.seat61.com/trains-and-routes/munich-to-prague-by-train.htm"],
  ["vienna-at", "prague-cz", 400, 35, 250, "Vienna–Prague Railjet or ComfortJet", "https://www.seat61.com/international-trains/trains-from-Vienna.htm"],
  ["vienna-at", "budapest-hu", 250, 30, 175, "Vienna–Budapest Railjet or EuroCity", "https://www.seat61.com/trains-and-routes/vienna-to-budapest-by-train.htm"],
  ["vienna-at", "munich-de", 440, 50, 250, "Vienna–Munich Railjet", "https://www.seat61.com/european-train-seat-maps"],
  ["warsaw-pl", "krako-w-pl", 300, 25, 150, "Warsaw–Kraków intercity train", "https://www.seat61.com/international-trains/trains-from-Warsaw.htm"],
  ["warsaw-pl", "kyiv-ua", 840, 65, 925, "Warsaw–Kyiv overnight sleeper; border checks and schedules vary", "https://www.seat61.com/international-trains/trains-from-Kyiv.htm"],
  ["hamburg-de", "copenhagen-dk", 490, 50, 285, "Hamburg–Copenhagen EuroCity Express", "https://www.seat61.com/international-trains/trains-from-Hamburg.htm"],
  ["copenhagen-dk", "go-teborg-se", 320, 45, 215, "Copenhagen–Gothenburg Öresund train", "https://www.seat61.com/international-trains/trains-from-Hamburg.htm"],
  ["go-teborg-se", "oslo-no", 350, 40, 220, "Gothenburg–Oslo passenger train", "https://www.seat61.com/trains-and-routes/copenhagen-to-oslo-by-train.htm"],
  ["stockholm-se", "oslo-no", 550, 55, 320, "Stockholm–Oslo SJ train", "https://www.seat61.com/international-trains/trains-from-Stockholm"],
  ["stockholm-se", "go-teborg-se", 455, 45, 195, "Stockholm–Gothenburg SJ train", "https://www.seat61.com/trains-and-routes/x2000.htm"],
];

// These are adjacent mapped stops; longer bus itineraries are assembled below
// from their constituent legs so intermediate cities still count in the game.
const europeanCoachServices: EuropeanService[] = [
  ["edinburgh", "liverpool-gb", 507, 40, 630, "Edinburgh–Liverpool coach", "https://global.flixbus.com/bus-routes/bus-edinburgh-liverpool"],
  ["birmingham-gb", "liverpool-gb", 160, 20, 130, "Birmingham–Liverpool coach", "https://global.flixbus.com/bus-routes/bus-birmingham-liverpool"],
  ["paris", "lyon", 465, 35, 360, "Paris–Lyon coach", "https://global.flixbus.com/bus-routes/bus-paris-lyon"],
  ["lyon", "marseille-fr", 315, 25, 245, "Lyon–Marseille coach", "https://global.flixbus.com/bus-routes/bus-lyon-marseille"],
  ["brussels", "amsterdam", 210, 22, 180, "Brussels–Amsterdam coach", "https://global.flixbus.com/bus-routes/bus-amsterdam-brussels"],
  ["madrid", "valencia-es", 355, 32, 260, "Madrid–Valencia coach", "https://www.alsa.com/en/bus-stations/madrid-sur-station"],
  ["barcelona", "valencia-es", 350, 32, 255, "Barcelona–Valencia coach", "https://www.alsa.com/en/bus-schedules"],
  ["madrid", "zaragoza-es", 320, 30, 230, "Madrid–Zaragoza coach", "https://www.alsa.com/en/madrid-zaragoza-barcelona"],
  ["zaragoza-es", "barcelona", 310, 28, 225, "Zaragoza–Barcelona coach", "https://www.alsa.com/en/coach/saragossa-barcelona"],
  ["sevilla-es", "ma-laga-es", 210, 22, 165, "Seville–Málaga coach", "https://www.alsa.com/en/web/bus/route/seville-malaga"],
  ["milan", "genoa-it", 150, 18, 125, "Milan–Genoa coach", "https://global.flixbus.com/bus-routes/bus-milan-genoa"],
  ["turin-it", "genoa-it", 170, 20, 145, "Turin–Genoa coach", "https://global.flixbus.com/bus-routes/bus-turin-genoa"],
  ["berlin", "prague-cz", 350, 30, 270, "Berlin–Prague coach", "https://global.flixbus.com/bus-routes/bus-berlin-prague"],
  ["munich-de", "prague-cz", 380, 35, 300, "Munich–Prague coach", "https://global.flixbus.com/bus-routes/bus-munich-prague"],
  ["prague-cz", "vienna-at", 330, 30, 270, "Prague–Vienna coach", "https://global.flixbus.com/bus-routes/bus-prague-vienna"],
  ["vienna-at", "budapest-hu", 245, 25, 190, "Vienna–Budapest coach", "https://global.flixbus.com/bus-routes/bus-vienna-budapest"],
  ["vienna-at", "zagreb-hr", 375, 35, 300, "Vienna–Zagreb coach", "https://global.flixbus.com/bus-routes/bus-vienna-zagreb"],
  ["zagreb-hr", "sarajevo-ba", 400, 40, 480, "Zagreb–Sarajevo coach; border time varies", "https://global.flixbus.com/bus-routes/bus-zagreb-sarajevo"],
  ["zagreb-hr", "belgrade-rs", 395, 40, 360, "Zagreb–Belgrade coach; border time varies", "https://global.flixbus.com/bus-routes/bus-zagreb-belgrade"],
  ["sofia-bg", "istanbul", 550, 40, 540, "Sofia–Istanbul coach; border time varies", "https://global.flixbus.com/bus-routes/bus-sofia-istanbul"],
  ["athens", "sofia-bg", 827, 85, 720, "Athens–Sofia coach; border time varies", "https://global.flixbus.com/bus-routes/bus-athens-sofia"],
  ["go-teborg-se", "oslo-no", 295, 30, 220, "Gothenburg–Oslo coach", "https://global.flixbus.com/bus-routes/bus-gothenburg-oslo"],
  ["go-teborg-se", "stockholm-se", 470, 40, 390, "Gothenburg–Stockholm coach", "https://global.flixbus.com/bus-routes/bus-gothenburg-stockholm"],
  ["warsaw-pl", "krako-w-pl", 295, 25, 270, "Warsaw–Kraków coach", "https://global.flixbus.com/bus-routes/bus-warsaw-krakow"],
  ["warsaw-pl", "wroc-aw-pl", 355, 30, 300, "Warsaw–Wrocław coach", "https://global.flixbus.com/bus-routes/bus-warsaw-wroclaw"],
  ["krako-w-pl", "wroc-aw-pl", 275, 25, 230, "Kraków–Wrocław coach", "https://global.flixbus.com/bus-routes/bus-krakow-wroclaw"],
];

const europeanFlightServices: EuropeanService[] = [
  ["vienna-at", "sofia-bg", 820, 100, 210, "VIE–SOF nonstop", "https://www.flightsfrom.com/VIE/destinations"],
  ["vienna-at", "belgrade-rs", 475, 95, 185, "VIE–BEG nonstop", "https://www.flightsfrom.com/VIE/destinations"],
  ["vienna-at", "sarajevo-ba", 510, 105, 185, "VIE–SJJ nonstop", "https://www.flightsfrom.com/VIE/destinations"],
  ["vienna-at", "budapest-hu", 215, 95, 175, "VIE–BUD nonstop", "https://www.flightsfrom.com/VIE/destinations"],
  ["vienna-at", "zagreb-hr", 270, 95, 175, "VIE–ZAG nonstop; service may be seasonal", "https://www.flightsfrom.com/VIE/destinations"],
  ["vienna-at", "bucharest-ro", 850, 105, 220, "VIE–OTP nonstop", "https://www.flightsfrom.com/VIE/destinations"],
  ["vienna-at", "frankfurt-am-main-de", 600, 110, 195, "VIE–FRA nonstop", "https://www.flightsfrom.com/VIE/destinations"],
  ["vienna-at", "berlin", 550, 100, 195, "VIE–BER nonstop", "https://www.flightsfrom.com/VIE/destinations"],
  ["vienna-at", "stockholm-se", 1250, 120, 225, "VIE–ARN nonstop", "https://www.flightsfrom.com/VIE/destinations"],
  ["prague-cz", "frankfurt-am-main-de", 410, 100, 180, "PRG–FRA nonstop", "https://www.flightsfrom.com/PRG/destinations"],
  ["prague-cz", "krako-w-pl", 390, 90, 190, "PRG–KRK nonstop", "https://www.flightsfrom.com/PRG/destinations"],
  ["prague-cz", "bucharest-ro", 1080, 105, 230, "PRG–OTP nonstop", "https://www.flightsfrom.com/PRG/destinations"],
  ["prague-cz", "chisinau-md", 1190, 110, 235, "PRG–RMO nonstop", "https://www.flightsfrom.com/PRG/destinations"],
  ["prague-cz", "palermo-it", 1440, 110, 255, "PRG–PMO nonstop", "https://www.flightsfrom.com/PRG/destinations"],
  ["prague-cz", "copenhagen-dk", 640, 100, 225, "PRG–CPH nonstop", "https://www.flightsfrom.com/PRG/destinations"],
  ["rome", "palermo-it", 425, 80, 180, "FCO–PMO nonstop", "https://www.flightsfrom.com/FCO/destinations"],
  ["rome", "genoa-it", 400, 85, 185, "FCO–GOA nonstop", "https://www.flightsfrom.com/FCO"],
  ["rome", "valencia-es", 1115, 110, 245, "FCO–VLC nonstop", "https://www.flightsfrom.com/FCO"],
  ["madrid", "sevilla-es", 390, 80, 195, "MAD–SVQ nonstop", "https://www.flightsfrom.com/MAD"],
  ["madrid", "ma-laga-es", 430, 80, 200, "MAD–AGP nonstop", "https://www.flightsfrom.com/MAD"],
  ["warsaw-pl", "frankfurt-am-main-de", 900, 110, 225, "WAW–FRA nonstop", "https://www.flightsfrom.com/WAW/destinations"],
  ["warsaw-pl", "copenhagen-dk", 670, 105, 205, "WAW–CPH nonstop", "https://www.flightsfrom.com/WAW/destinations"],
  ["warsaw-pl", "amsterdam", 1100, 110, 235, "WAW–AMS nonstop", "https://www.flightsfrom.com/WAW/destinations"],
  ["warsaw-pl", "paris", 1370, 120, 255, "WAW–CDG nonstop", "https://www.flightsfrom.com/WAW/destinations"],
];

for (const [mode, services] of [["train", europeanTrainServices], ["bus", europeanCoachServices], ["fly", europeanFlightServices]] as const) {
  for (const [origin, destination, distance, fare, duration, description, source] of services) {
    const evidence = `${description}; estimated one-way fare and travel time; service and schedules vary`;
    const existing = connections.filter((edge) => edge.mode === mode &&
      ((edge.origin === origin && edge.destination === destination) || (edge.origin === destination && edge.destination === origin)));
    // Preserve a previously documented service rather than duplicating it.
    if (existing.some((edge) => edge.sourceUrl)) continue;
    for (const edge of existing) {
      edge.distanceKm = distance;
      edge.costUsd = fare;
      edge.durationMinutes = duration;
      edge.evidence = evidence;
      edge.sourceUrl = source;
      edge.checkedOn = "2026-12-25";
    }
    if (existing.length === 0) {
      verifiedSources[`${mode}|${origin}|${destination}`] = source;
      corridor(origin, destination, mode, distance, fare, duration, evidence);
      for (const edge of connections.slice(-2)) edge.checkedOn = "2026-12-25";
    }
  }
}

// Regional services are based on published passenger routes. Prices are
// representative one-way USD estimates, not live quotes; flight durations
// include approximately two hours at airports unless noted otherwise.
type SouthAmericaAfricaService = [string, string, number, number, number, string, string];
const southAmericaAfricaTrainServices: SouthAmericaAfricaService[] = [
  ["algiers-dz", "te-bessa-dz", 650, 12, 665, "SNTF overnight Algiers–Tébessa passenger train; limited weekly departures", "https://www.sntf.dz/index.php/component/sntf/?dd=20260911&ga=411&gd=37&h1=0000&h2=2359&o=hd&view=train"],
];
const southAmericaAfricaCoachServices: SouthAmericaAfricaService[] = [
  ["trujillo-pe", "quito-ec", 1400, 75, 1400, "Trujillo–Quito international coach; limited departures and border delays vary", "https://www.rome2rio.com/s/Trujillo/Quito"],
  ["medelli-n-co", "barranquilla-co", 700, 50, 810, "Medellín–Barranquilla coach", "https://www.busbud.com/en/bus-barranquilla-medellin/r/d3fy9e-d345rz"],
  ["johannesburg-za", "durban-za", 570, 30, 500, "Johannesburg–Durban coach", "https://www.busbud.com/en-za/bus-johannesburg-durban/r/ke7fyn-kdwn4h"],
  ["johannesburg-za", "cape-town-za", 1400, 55, 1140, "Johannesburg–Cape Town Intercape coach", "https://www.intercape.co.za/cape-town-to-johannesburg-by-bus/"],
  ["johannesburg-za", "maputo-mz", 550, 40, 580, "Johannesburg–Maputo coach; border delays vary", "https://www.busbud.com/en-za/bus-johannesburg-maputo/r/ke7fyn-kerhm3"],
  ["harare-zw", "bulawayo-zw", 440, 35, 390, "Harare–Bulawayo coach", "https://www.busbud.com/en/bus-bulawayo-harare/r/kskm67-ksy465"],
  ["harare-zw", "lusaka-zm", 500, 130, 1140, "Harare–Lusaka coach; border delays vary", "https://www.busbud.com/en-za/bus-harare-lusaka/r/ksy465-ktk07e"],
  ["nairobi-ke", "mombasa-ke", 490, 22, 525, "Nairobi–Mombasa coach", "https://www.busbud.com/en/bus-mombasa-nairobi/r/kzk0yt-kzf0ty"],
  ["nairobi-ke", "kampala-ug", 660, 20, 930, "Nairobi–Kampala coach; border delays vary", "https://www.busbud.com/en/bus-nairobi-kampala/r/kzf0ty-s8p1v3"],
  ["nairobi-ke", "dar-es-salaam-tz", 800, 45, 1010, "Nairobi–Dar es Salaam coach; border delays vary", "https://www.busbud.com/en-za/bus-nairobi-dar-es-salaam/r/kzf0ty-kygcjt"],
  ["casablanca-ma", "marrakesh-ma", 245, 20, 215, "Casablanca–Marrakech CTM coach", "https://www.busbud.com/fr/bus-casablanca-marrakech/r/evfx4e-evd7cy"],
  ["accra-gh", "lome-tg", 195, 30, 930, "Accra–Lomé coach; border delays and operator schedules vary", "https://www.busbud.com/en-gb/bus-accra-lome/r/ebzzg0-s10fgg"],
  ["abidjan-ci", "bouake-ci", 350, 15, 360, "Abidjan–Bouaké UTS coach", "https://uts.monxpress.ci/"],
];
const southAmericaAfricaFlightServices: SouthAmericaAfricaService[] = [
  ["santa-cruz-de-la-sierra-bo", "la-paz-bo", 550, 85, 185, "VVI–LPB nonstop", "https://www.flightsfrom.com/VVI/destinations"],
  ["santa-cruz-de-la-sierra-bo", "cochabamba-bo", 330, 75, 175, "VVI–CBB nonstop", "https://www.flightsfrom.com/VVI/destinations"],
  ["santa-cruz-de-la-sierra-bo", "lima-pe", 1900, 180, 290, "VVI–LIM nonstop", "https://www.flightsfrom.com/VVI/destinations"],
  ["santa-cruz-de-la-sierra-bo", "sa-o-paulo-br", 2000, 190, 300, "VVI–GRU nonstop", "https://www.flightsfrom.com/VVI/destinations"],
  ["santa-cruz-de-la-sierra-bo", "asuncio-n-py", 1000, 180, 230, "VVI–ASU nonstop", "https://www.flightsfrom.com/VVI/departures?departureDate=2026-12-22"],
  ["buenos-aires-ar", "co-rdoba-ar", 650, 80, 205, "AEP–COR nonstop", "https://www.flightsfrom.com/AEP/departures?departureDate=2026-12-25"],
  ["buenos-aires-ar", "mendoza-ar", 980, 100, 235, "AEP–MDZ nonstop", "https://www.flightsfrom.com/AEP/departures?departureDate=2026-12-25"],
  ["buenos-aires-ar", "rosario-ar", 285, 75, 180, "AEP–ROS nonstop; limited departures", "https://www.flightsfrom.com/AEP/departures?departureDate=2026-12-25"],
  ["buenos-aires-ar", "montevideo-uy", 220, 150, 175, "AEP–MVD nonstop", "https://www.flightsfrom.com/AEP/departures?departureDate=2026-12-25"],
  ["quito-ec", "lima-pe", 1340, 160, 255, "UIO–LIM nonstop", "https://www.flightsfrom.com/UIO-LIM"],
  ["accra-gh", "kumasi-gh", 200, 90, 165, "ACC–KMS nonstop", "https://www.flightsfrom.com/ACC"],
  ["accra-gh", "abidjan-ci", 420, 170, 185, "ACC–ABJ nonstop", "https://www.flightsfrom.com/ACC"],
  ["accra-gh", "lome-tg", 170, 150, 165, "ACC–LFW nonstop", "https://www.flightsfrom.com/ACC"],
  ["accra-gh", "monrovia-lr", 1250, 240, 245, "ACC–ROB nonstop; includes estimated airport ground transfer", "https://www.flightsfrom.com/ACC"],
  ["accra-gh", "freetown-sl", 1580, 250, 265, "ACC–FNA nonstop; airport-to-city transfer across the estuary estimated", "https://www.flightsfrom.com/ACC"],
  ["algiers-dz", "oran-dz", 355, 85, 185, "ALG–ORN nonstop", "https://www.flightsfrom.com/ALG"],
  ["algiers-dz", "tunis-tn", 630, 140, 205, "ALG–TUN nonstop", "https://www.flightsfrom.com/ALG-TUN"],
  ["oran-dz", "tunis-tn", 985, 160, 230, "ORN–TUN nonstop; limited departures", "https://www.flightsfrom.com/ORN-TUN"],
  ["bogota-co", "medelli-n-co", 230, 65, 175, "BOG–MDE nonstop", "https://www.flightsfrom.com/BOG/destinations"],
  ["bogota-co", "cali-co", 280, 65, 180, "BOG–CLO nonstop", "https://www.flightsfrom.com/BOG/destinations"],
  ["bogota-co", "barranquilla-co", 700, 75, 210, "BOG–BAQ nonstop", "https://www.flightsfrom.com/BOG/destinations"],
  ["bogota-co", "quito-ec", 730, 155, 215, "BOG–UIO nonstop", "https://www.flightsfrom.com/BOG/destinations"],
  ["bogota-co", "lima-pe", 1890, 200, 300, "BOG–LIM nonstop", "https://www.flightsfrom.com/BOG/destinations"],
  ["bogota-co", "santiago-cl", 4240, 280, 480, "BOG–SCL nonstop", "https://www.flightsfrom.com/BOG/destinations"],
  ["lima-pe", "arequipa-pe", 765, 65, 200, "LIM–AQP nonstop", "https://www.flightsfrom.com/LIM/destinations"],
  ["lima-pe", "trujillo-pe", 490, 65, 190, "LIM–TRU nonstop", "https://www.flightsfrom.com/LIM/destinations"],
  ["lima-pe", "santiago-cl", 2450, 190, 325, "LIM–SCL nonstop", "https://www.flightsfrom.com/LIM/destinations"],
  ["lima-pe", "sa-o-paulo-br", 3470, 240, 400, "LIM–GRU nonstop", "https://www.flightsfrom.com/LIM/destinations"],
  ["lima-pe", "buenos-aires-ar", 3150, 230, 380, "LIM–AEP nonstop", "https://www.flightsfrom.com/LIM/destinations"],
  ["sa-o-paulo-br", "rio-de-janeiro-br", 340, 70, 175, "GRU–GIG nonstop", "https://www.flightsfrom.com/GRU/destinations"],
  ["sa-o-paulo-br", "salvador-br", 1450, 110, 255, "GRU–SSA nonstop", "https://www.flightsfrom.com/GRU/destinations"],
  ["sa-o-paulo-br", "fortaleza-br", 2370, 150, 315, "GRU–FOR nonstop", "https://www.flightsfrom.com/GRU/destinations"],
  ["johannesburg-za", "lubumbashi-cd", 1570, 320, 280, "JNB–FBM nonstop", "https://www.flightsfrom.com/JNB-FBM"],
  ["nairobi-ke", "lubumbashi-cd", 1900, 300, 270, "NBO–FBM nonstop; limited weekly departures", "https://www.flightsfrom.com/NBO-FBM"],
  ["kinshasa-cd", "lubumbashi-cd", 1561, 260, 270, "FIH–FBM nonstop", "https://www.flightsfrom.com/FIH-FBM"],
  ["johannesburg-za", "durban-za", 480, 95, 185, "JNB–DUR nonstop", "https://www.flightsfrom.com/JNB/destinations"],
  ["johannesburg-za", "harare-zw", 960, 180, 220, "JNB–HRE nonstop", "https://www.flightsfrom.com/JNB/destinations"],
  ["johannesburg-za", "lusaka-zm", 1200, 200, 240, "JNB–LUN nonstop", "https://www.flightsfrom.com/JNB/destinations"],
  ["johannesburg-za", "maputo-mz", 440, 160, 195, "JNB–MPM nonstop", "https://www.flightsfrom.com/JNB/destinations"],
  ["johannesburg-za", "nairobi-ke", 2910, 300, 365, "JNB–NBO nonstop", "https://www.flightsfrom.com/JNB/destinations"],
  ["nairobi-ke", "mombasa-ke", 425, 90, 175, "NBO–MBA nonstop", "https://www.flightsfrom.com/NBO/destinations"],
  ["nairobi-ke", "kampala-ug", 520, 180, 245, "NBO–EBB nonstop; includes estimated Entebbe–Kampala ground transfer", "https://www.flightsfrom.com/NBO/destinations"],
  ["nairobi-ke", "dar-es-salaam-tz", 670, 180, 200, "NBO–DAR nonstop", "https://www.flightsfrom.com/NBO/destinations"],
  ["nairobi-ke", "kigali-rw", 760, 190, 210, "NBO–KGL nonstop", "https://www.flightsfrom.com/NBO/destinations"],
  ["lagos-ng", "accra-gh", 400, 160, 180, "LOS–ACC nonstop", "https://www.flightsfrom.com/LOS/destinations"],
  ["lagos-ng", "kano-ng", 830, 110, 190, "LOS–KAN nonstop", "https://www.flightsfrom.com/LOS/destinations"],
  ["lagos-ng", "casablanca-ma", 3190, 350, 390, "LOS–CMN nonstop", "https://www.flightsfrom.com/LOS/destinations"],
  ["casablanca-ma", "marrakesh-ma", 220, 100, 170, "CMN–RAK nonstop", "https://www.flightsfrom.com/CMN/destinations"],
  ["casablanca-ma", "cairo-eg", 3670, 330, 415, "CMN–CAI nonstop", "https://www.flightsfrom.com/CMN/destinations"],
  ["casablanca-ma", "dakar-sn", 2300, 280, 325, "CMN–DSS nonstop; includes estimated Dakar airport ground transfer", "https://www.flightsfrom.com/CMN/destinations"],
  ["casablanca-ma", "bamako-ml", 2080, 270, 315, "CMN–BKO nonstop", "https://www.flightsfrom.com/CMN/destinations"],
  ["casablanca-ma", "tunis-tn", 1660, 220, 265, "CMN–TUN nonstop", "https://www.flightsfrom.com/CMN/destinations"],
];
for (const [mode, services] of [["train", southAmericaAfricaTrainServices], ["bus", southAmericaAfricaCoachServices], ["fly", southAmericaAfricaFlightServices]] as const) {
  for (const [origin, destination, distance, fare, duration, description, source] of services) {
    const evidence = `${description}; one-way fare and travel time are estimates, schedules vary`;
    const existing = connections.filter((edge) => edge.mode === mode &&
      ((edge.origin === origin && edge.destination === destination) || (edge.origin === destination && edge.destination === origin)));
    if (existing.some((edge) => edge.sourceUrl)) continue;
    for (const edge of existing) {
      edge.distanceKm = distance;
      edge.costUsd = fare;
      edge.durationMinutes = duration;
      edge.evidence = evidence;
      edge.sourceUrl = source;
      edge.checkedOn = "2026-12-25";
    }
    if (existing.length === 0) {
      verifiedSources[`${mode}|${origin}|${destination}`] = source;
      corridor(origin, destination, mode, distance, fare, duration, evidence);
      for (const edge of connections.slice(-2)) edge.checkedOn = "2026-12-25";
    }
  }
}

// Published passenger services for Southeast Asia and North America. Fares
// are one-way USD estimates; flight times include airport processing and any
// explicitly noted city-to-airport transfer. Schedules and fares vary.
type NorthAmericaSoutheastAsiaService = [string, string, number, number, number, string, string];
const northAmericaSoutheastAsiaTrains: NorthAmericaSoutheastAsiaService[] = [
  ["toronto-ca", "ottawa-ca", 450, 75, 270, "VIA Rail Toronto–Ottawa passenger train", "https://www.viarail.ca/en/plan/train-schedules/toronto-ottawa-montreal"],
  ["ottawa-ca", "montre-al-ca", 195, 45, 125, "VIA Rail Ottawa–Montréal passenger train", "https://www.viarail.ca/en/plan/train-schedules/toronto-ottawa-montreal"],
  ["new-york", "toronto-ca", 875, 140, 750, "Amtrak and VIA Rail Maple Leaf; international border processing included approximately", "https://www.amtrak.com/maple-leaf-train"],
  ["new-york", "montre-al-ca", 610, 110, 695, "Amtrak Adirondack; international border processing included approximately", "https://www.amtrak.com/adirondack-train"],
  ["boston", "philadelphia-us", 520, 100, 345, "Amtrak Northeast Regional via New York", "https://www.amtrak.com/northeast-regional-train"],
  ["philadelphia-us", "miami", 2200, 145, 1500, "Amtrak Silver Meteor", "https://www.amtrak.com/silver-meteor-train"],
  ["los-angeles", "san-francisco", 760, 110, 760, "Amtrak Coast Starlight to Emeryville with connecting bus to San Francisco", "https://taketrains.com/guides/us/los-angeles-to-san-francisco-by-train"],
  ["yangon-mm", "mandalay-mm", 620, 18, 600, "Myanmar Railways Yangon–Mandalay express via Nay Pyi Taw", "https://www.myanmaritv.com/news/rail-transportation-demu-train-services-expanded-yangon-mandalay-route"],
  ["yangon-mm", "nay-pyi-taw-mm", 370, 12, 300, "Myanmar Railways Yangon–Nay Pyi Taw passenger train", "https://railways.gov.mm/train-schedule?lang=en"],
  ["nay-pyi-taw-mm", "mandalay-mm", 250, 10, 300, "Myanmar Railways Nay Pyi Taw–Mandalay passenger train", "https://railways.gov.mm/train-schedule?lang=en"],
  ["kuala-lumpur-my", "kota-bharu-my", 620, 25, 900, "KTM train via Gemas to Wakaf Bharu, with local transfer to Kota Bharu; train changes required", "https://www.seat61.com/Malaysia.htm"],
];
const northAmericaSoutheastAsiaCoaches: NorthAmericaSoutheastAsiaService[] = [
  ["los-angeles", "phoenix-us", 605, 70, 460, "Los Angeles–Phoenix coach", "https://www.flixbus.com/bus-routes/bus-los-angeles-ca-phoenix-tempe-az"],
  ["toronto-ca", "ottawa-ca", 450, 40, 300, "Toronto–Ottawa coach", "https://www.flixbus.com/bus-routes/bus-ottawa-on-toronto-on"],
  ["chicago", "toronto-ca", 840, 90, 800, "Chicago–Toronto coach itinerary; border delays and transfers vary", "https://www.flixbus.com/bus-routes/bus-chicago-il-toronto-on"],
  ["new-york", "montre-al-ca", 600, 110, 490, "New York–Montréal coach; border delays vary", "https://global.flixbus.com/bus-routes/bus-montreal-qc-new-york-ny"],
  ["montre-al-ca", "ottawa-ca", 200, 35, 180, "Montréal–Ottawa coach", "https://www.flixbus.ca/bus-routes/ottawa-on-montreal-pq"],
  ["new-york", "toronto-ca", 790, 105, 650, "New York–Toronto coach; border delays vary", "https://global.flixbus.com/bus-routes/bus-new-york-ny-toronto-on"],
  ["philadelphia-us", "miami", 2040, 260, 1550, "Philadelphia–Miami coach itinerary", "https://www.flixbus.com/bus-routes/bus-philadelphia-pa-miami-fl"],
  ["chicago", "houston-us", 1750, 145, 1500, "Chicago–Houston coach itinerary; transfer may be required", "https://global.flixbus.com/bus-routes/bus-chicago-il-houston-tx"],
  ["houston-us", "mexico-city-mx", 1900, 120, 1940, "Houston–Mexico City coach itinerary; transfers and border delays vary", "https://www.busbud.com/en/bus-houston-mexico-city/r/9vk1mf-9g3w81"],
  ["yangon-mm", "mandalay-mm", 630, 25, 600, "Yangon–Mandalay express coach", "https://shwemandalarexpress.com.mm/buses/Yangon/Mandalay?departureDate=2026-12-09&passenger=local&seat=1"],
  ["yangon-mm", "nay-pyi-taw-mm", 370, 18, 330, "Yangon–Nay Pyi Taw express coach", "https://www.shwemandalarexpress.com.mm/"],
];
const northAmericaSoutheastAsiaFlights: NorthAmericaSoutheastAsiaService[] = [
  ["phoenix-us", "los-angeles", 595, 100, 205, "PHX–LAX nonstop", "https://www.flightsfrom.com/PHX/destinations"],
  ["phoenix-us", "chicago", 2310, 180, 345, "PHX–ORD nonstop", "https://www.flightsfrom.com/PHX/destinations"],
  ["phoenix-us", "new-york", 3450, 240, 425, "PHX–JFK nonstop", "https://www.flightsfrom.com/PHX/destinations"],
  ["phoenix-us", "miami", 3180, 240, 400, "PHX–MIA nonstop", "https://www.flightsfrom.com/PHX/destinations"],
  ["phoenix-us", "houston-us", 1650, 165, 305, "PHX–HOU nonstop", "https://www.flightsfrom.com/HOU-PHX"],
  ["philadelphia-us", "boston", 450, 110, 205, "PHL–BOS nonstop", "https://www.flightsfrom.com/PHL/departures?departureDate=2026-12-25"],
  ["philadelphia-us", "chicago", 1080, 150, 255, "PHL–ORD nonstop", "https://www.flightsfrom.com/PHL/destinations"],
  ["philadelphia-us", "miami", 1630, 170, 290, "PHL–MIA nonstop", "https://www.flightsfrom.com/PHL/destinations"],
  ["philadelphia-us", "houston-us", 2150, 195, 335, "PHL–IAH nonstop", "https://www.flightsfrom.com/PHL/departures?departureDate=2026-12-25"],
  ["philadelphia-us", "phoenix-us", 3350, 240, 415, "PHL–PHX nonstop", "https://www.flightsfrom.com/PHL/departures?departureDate=2026-12-25"],
  ["philadelphia-us", "los-angeles", 3860, 250, 445, "PHL–LAX nonstop", "https://www.flightsfrom.com/PHL/destinations"],
  ["philadelphia-us", "san-francisco", 4050, 260, 465, "PHL–SFO nonstop", "https://www.flightsfrom.com/PHL/destinations"],
  ["toronto-ca", "montre-al-ca", 510, 130, 200, "YYZ–YUL nonstop", "https://www.flightsfrom.com/YYZ/destinations"],
  ["toronto-ca", "new-york", 590, 180, 220, "YYZ–JFK nonstop", "https://www.flightsfrom.com/YYZ/destinations"],
  ["ottawa-ca", "toronto-ca", 365, 120, 185, "YOW–YYZ nonstop", "https://www.flightsfrom.com/YOW"],
  ["ottawa-ca", "montre-al-ca", 150, 120, 175, "YOW–YUL nonstop", "https://www.flightsfrom.com/YOW"],
  ["ottawa-ca", "new-york", 540, 180, 220, "YOW–EWR nonstop", "https://www.flightsfrom.com/YOW"],
  ["ottawa-ca", "chicago", 1040, 210, 260, "YOW–ORD nonstop", "https://www.flightsfrom.com/YOW"],
  ["ottawa-ca", "boston", 500, 185, 210, "YOW–BOS nonstop", "https://www.flightsfrom.com/YOW"],
  ["ottawa-ca", "calgary-ca", 2880, 250, 385, "YOW–YYC nonstop", "https://www.flightsfrom.com/YOW"],
  ["calgary-ca", "montre-al-ca", 3010, 260, 385, "YYC–YUL nonstop", "https://www.flightsfrom.com/YYC/departures?departureDate=2026-12-24"],
  ["calgary-ca", "los-angeles", 1940, 230, 335, "YYC–LAX nonstop", "https://www.flightsfrom.com/YYC"],
  ["calgary-ca", "new-york", 3280, 300, 400, "YYC–JFK nonstop", "https://www.flightsfrom.com/YYC"],
  ["calgary-ca", "chicago", 2230, 270, 340, "YYC–ORD nonstop", "https://www.flightsfrom.com/YYC"],
  ["bangkok-th", "phnom-penh-kh", 525, 120, 225, "BKK–KTI nonstop; Phnom Penh airport ground transfer estimated", "https://www.flightsfrom.com/KTI-BKK"],
  ["kuala-lumpur-my", "phnom-penh-kh", 1050, 130, 275, "KUL–KTI nonstop; Phnom Penh airport ground transfer estimated", "https://www.flightsfrom.com/KUL-KTI"],
  ["kuala-lumpur-my", "da-nang-vn", 1700, 145, 285, "KUL–DAD nonstop", "https://www.flightsfrom.com/KUL-DAD"],
  ["kuala-lumpur-my", "kota-bharu-my", 390, 70, 185, "KUL–KBR nonstop", "https://www.flightsfrom.com/KUL-KBR"],
  ["hanoi-vn", "da-nang-vn", 630, 75, 200, "HAN–DAD nonstop", "https://www.flightsfrom.com/HAN-DAD"],
  ["yangon-mm", "mandalay-mm", 560, 110, 205, "RGN–MDL nonstop", "https://www.flightsfrom.com/RGN-MDL"],
  ["yangon-mm", "nay-pyi-taw-mm", 320, 100, 190, "RGN–NYT nonstop", "https://www.flightsfrom.com/RGN-NYT"],
  ["yangon-mm", "kuala-lumpur-my", 1700, 180, 285, "RGN–KUL nonstop", "https://www.flightsfrom.com/RGN/destinations"],
  ["yangon-mm", "hanoi-vn", 1070, 160, 250, "RGN–HAN nonstop", "https://www.flightsfrom.com/RGN/destinations"],
  ["yangon-mm", "phnom-penh-kh", 1150, 180, 275, "RGN–KTI nonstop; Phnom Penh airport ground transfer estimated", "https://www.flightsfrom.com/KTI"],
];
for (const [mode, services] of [["train", northAmericaSoutheastAsiaTrains], ["bus", northAmericaSoutheastAsiaCoaches], ["fly", northAmericaSoutheastAsiaFlights]] as const) {
  for (const [origin, destination, distance, fare, duration, description, source] of services) {
    const evidence = `${description}; one-way fare and travel time are estimates, schedules vary`;
    const existing = connections.filter((edge) => edge.mode === mode &&
      ((edge.origin === origin && edge.destination === destination) || (edge.origin === destination && edge.destination === origin)));
    if (existing.some((edge) => edge.sourceUrl)) continue;
    for (const edge of existing) {
      edge.distanceKm = distance;
      edge.costUsd = fare;
      edge.durationMinutes = duration;
      edge.evidence = evidence;
      edge.sourceUrl = source;
      edge.checkedOn = "2026-12-25";
    }
    if (existing.length === 0) {
      verifiedSources[`${mode}|${origin}|${destination}`] = source;
      corridor(origin, destination, mode, distance, fare, duration, evidence);
      for (const edge of connections.slice(-2)) edge.checkedOn = "2026-12-25";
    }
  }
}

// Sourced rail services in India and China. Fares are illustrative one-way
// economy estimates; station access, schedules and service classes vary.
const indiaChinaTrains: EuropeanService[] = [
  ["delhi-in", "mumbai-in", 1384, 40, 960, "Mumbai Rajdhani overnight train between New Delhi and Mumbai Central", "https://www.confirmtkt.com/train-schedule/12952"],
  ["delhi-in", "kolkata-in", 1449, 40, 1025, "Howrah Rajdhani overnight train between New Delhi and Howrah", "https://www.confirmtkt.com/train-schedule/12302"],
  ["delhi-in", "bengaluru-in", 2360, 65, 2040, "Bengaluru Rajdhani between Hazrat Nizamuddin and KSR Bengaluru", "https://www.confirmtkt.com/train-schedule/22692"],
  ["mumbai-in", "bengaluru-in", 1136, 30, 1325, "Udyan Express between Mumbai CSMT and Bengaluru", "https://m.indiarailinfo.com/train/pdf/22330"],
  ["mumbai-in", "kolkata-in", 1965, 45, 2015, "Howrah Mail between Mumbai CSMT and Howrah", "https://indiarailinfo.com/train/pdf/660"],
  ["beijing-cn", "tianjin-cn", 120, 9, 40, "Beijing–Tianjin intercity high-speed train", "https://www.travelchinaguide.com/china-trains/high-speed/beijing-tianjin-intercity.htm"],
  ["tianjin-cn", "shanghai-cn", 1215, 85, 300, "Tianjin–Shanghai high-speed train", "https://www.travelchinaguide.com/china-trains/shanghai-tianjin.htm"],
  ["beijing-cn", "guangzhou-cn", 2298, 145, 540, "Beijing–Guangzhou high-speed train", "https://www.travelchinaguide.com/china-trains/beijing-guangzhou/index.htm"],
  ["shanghai-cn", "guangzhou-cn", 1790, 120, 450, "Shanghai–Guangzhou high-speed train", "https://www.travelchinaguide.com/china-trains/shanghai-guangzhou-highspeed.htm"],
  ["guangzhou-cn", "hong-kong", 142, 35, 90, "Guangzhou–Hong Kong West Kowloon high-speed train; border processing varies", "https://www.travelchinaguide.com/china-trains/guangzhou-hongkong.htm"],
];

// Published nonstop airport pairs; prices and total durations including airport
// processing are one-way game estimates. Flight schedules may vary by season.
const indiaChinaAtlanticFlights: [string, string, number, number, number, string][] = [
  ["mumbai-in", "bengaluru-in", 835, 80, 235, "BOM-BLR"],
  ["mumbai-in", "kolkata-in", 1650, 110, 300, "BOM-CCU"],
  ["mumbai-in", "kathmandu-np", 1590, 180, 300, "BOM-KTM"],
  ["mumbai-in", "colombo-lk", 1530, 170, 280, "BOM-CMB"],
  ["mumbai-in", "london", 7210, 520, 720, "BOM-LHR"],
  ["mumbai-in", "paris", 7010, 520, 700, "BOM-CDG"],
  ["mumbai-in", "new-york", 12550, 850, 1110, "BOM-EWR"],
  ["delhi-in", "london", 6700, 510, 700, "DEL-LHR"],
  ["delhi-in", "paris", 6600, 500, 710, "DEL-CDG"],
  ["delhi-in", "new-york", 11770, 820, 1110, "DEL-JFK"],
  ["delhi-in", "toronto-ca", 11700, 850, 1150, "DEL-YYZ"],
  ["beijing-cn", "shanghai-cn", 1100, 125, 285, "PEK-PVG"],
  ["beijing-cn", "guangzhou-cn", 1890, 155, 320, "PEK-CAN"],
  ["shanghai-cn", "guangzhou-cn", 1210, 125, 285, "PVG-CAN"],
  ["chicago", "london", 6350, 520, 615, "ORD-LHR"],
  ["chicago", "paris", 6700, 520, 620, "ORD-CDG"],
  ["chicago", "frankfurt-am-main-de", 6980, 550, 640, "ORD-FRA"],
  ["chicago", "dublin", 5890, 480, 590, "ORD-DUB"],
  ["boston", "london", 5260, 450, 540, "BOS-LHR"],
  ["boston", "paris", 5540, 480, 570, "BOS-CDG"],
  ["houston-us", "london", 7780, 550, 700, "IAH-LHR"],
  ["miami", "london", 7150, 540, 665, "MIA-LHR"],
  ["miami", "paris", 7380, 550, 680, "MIA-CDG"],
  ["sa-o-paulo-br", "lisbon", 7977, 600, 720, "GRU-LIS"],
  ["sa-o-paulo-br", "london", 9500, 700, 825, "GRU-LHR"],
  ["sa-o-paulo-br", "paris", 9454, 700, 805, "GRU-CDG"],
  ["sa-o-paulo-br", "frankfurt-am-main-de", 9810, 720, 825, "GRU-FRA"],
  ["sa-o-paulo-br", "amsterdam", 9800, 720, 830, "GRU-AMS"],
  ["sa-o-paulo-br", "casablanca-ma", 7930, 680, 720, "GRU-CMN"],
  ["sa-o-paulo-br", "cape-town-za", 6360, 650, 590, "GRU-CPT"],
  ["sa-o-paulo-br", "luanda-ao", 6570, 680, 650, "GRU-NBJ"],
  ["sa-o-paulo-br", "addis-ababa-et", 10570, 820, 840, "GRU-ADD"],
  ["montre-al-ca", "casablanca-ma", 5706, 560, 550, "YUL-CMN"],
  ["montre-al-ca", "algiers-dz", 6309, 580, 610, "YUL-ALG"],
  ["rio-de-janeiro-br", "lisbon", 7710, 600, 710, "GIG-LIS"],
  ["rio-de-janeiro-br", "paris", 9170, 700, 800, "GIG-CDG"],
];

// Scheduled nonstop links from the Indian cities on the map to African and
// East Asian hubs. One-way fares and total times include game estimates for
// airport processing; services and prices vary by date.
const indiaAfricaEastAsiaFlights: [string, string, number, number, number, string][] = [
  ["mumbai-in", "nairobi-ke", 4556, 450, 495, "BOM-NBO"],
  ["mumbai-in", "addis-ababa-et", 3854, 420, 445, "BOM-ADD"],
  ["mumbai-in", "dar-es-salaam-tz", 4708, 440, 495, "BOM-DAR"],
  ["mumbai-in", "cairo-eg", 4362, 350, 520, "BOM-CAI"],
  ["delhi-in", "addis-ababa-et", 4577, 450, 515, "DEL-ADD"],
  ["delhi-in", "cairo-eg", 4425, 420, 565, "DEL-CAI"],
  ["bengaluru-in", "addis-ababa-et", 4291, 440, 495, "BLR-ADD"],
  ["delhi-in", "tokyo", 5890, 570, 625, "DEL-HND"],
  ["delhi-in", "seoul", 4677, 500, 570, "DEL-ICN"],
  ["delhi-in", "hong-kong", 3768, 330, 475, "DEL-HKG"],
  ["delhi-in", "shanghai-cn", 4313, 390, 510, "DEL-PVG"],
  ["delhi-in", "guangzhou-cn", 3669, 320, 445, "DEL-CAN"],
  ["mumbai-in", "tokyo", 6825, 600, 675, "BOM-NRT"],
  ["mumbai-in", "hong-kong", 4297, 360, 480, "BOM-HKG"],
  ["bengaluru-in", "tokyo", 6737, 590, 645, "BLR-NRT"],
  ["bengaluru-in", "hong-kong", 3976, 350, 485, "BLR-HKG"],
  ["kolkata-in", "shanghai-cn", 3442, 300, 390, "CCU-PVG"],
];

for (const [mode, services] of [
  ["train", indiaChinaTrains],
  ["fly", [...indiaChinaAtlanticFlights, ...indiaAfricaEastAsiaFlights].map(([origin, destination, distance, fare, duration, pair]): EuropeanService =>
    [origin, destination, distance, fare, duration, `${pair} nonstop; airport processing included`, `https://www.flightsfrom.com/${pair}`])],
] as const) {
  for (const [origin, destination, distance, fare, duration, description, source] of services) {
    const existing = connections.filter((edge) => edge.mode === mode &&
      ((edge.origin === origin && edge.destination === destination) || (edge.origin === destination && edge.destination === origin)));
    if (existing.some((edge) => edge.sourceUrl)) continue;
    const evidence = `${description}; one-way fare and travel time are estimates; schedules vary`;
    for (const edge of existing) {
      Object.assign(edge, { distanceKm: distance, costUsd: fare, durationMinutes: duration, evidence, sourceUrl: source, checkedOn: "2026-12-25" });
    }
    if (!existing.length) {
      verifiedSources[`${mode}|${origin}|${destination}`] = source;
      corridor(origin, destination, mode, distance, fare, duration, evidence);
      for (const edge of connections.slice(-2)) edge.checkedOn = "2026-12-25";
    }
  }
}

// The Ethiopian–Djibouti railway currently requires a change at Dire Dawa.
// Eastbound typically requires an overnight wait; the reverse connection is
// shorter. Timetables are date-sensitive and the two tickets are separate.
for (const [origin, destination, duration] of [
  ["addis-ababa-et", "djibouti-dj", 2580],
  ["djibouti-dj", "addis-ababa-et", 1440],
] as const) {
  verifiedSources[`train|${origin}|${destination}`] = "https://ethiopiarailway.com/train-schedule/";
  corridor(origin, destination, "train", 750, 60, duration,
    "Two Ethiopian–Djibouti railway services with a change and separately purchased tickets at Dire Dawa; wait, fare and station transfers are estimates and vary by date", false);
  connections[connections.length - 1].checkedOn = "2026-12-25";
}

// Direct scheduled flights from the UK, France and Spain to African cities.
// Fares are representative one-way USD estimates; durations include about
// two hours of airport processing and an additional Dakar airport transfer.
const europeAfricaFlights: [string, string, number, number, number, string][] = [
  ["london", "casablanca-ma", 2105, 210, 320, "LHR-CMN"],
  ["london", "marrakesh-ma", 2277, 190, 350, "LGW-RAK"],
  ["london", "tunis-tn", 1800, 200, 290, "LGW-TUN"],
  ["london", "cairo-eg", 3549, 310, 430, "LHR-CAI"],
  ["london", "lagos-ng", 5030, 520, 535, "LHR-LOS"],
  ["london", "accra-gh", 5128, 510, 535, "LHR-ACC"],
  ["london", "nairobi-ke", 6879, 580, 665, "LHR-NBO"],
  ["london", "cape-town-za", 9735, 720, 830, "LHR-CPT"],
  ["birmingham-gb", "marrakesh-ma", 2385, 190, 340, "BHX-RAK"],
  ["liverpool-gb", "marrakesh-ma", 2463, 185, 350, "LPL-RAK"],
  ["edinburgh", "marrakesh-ma", 2580, 205, 365, "EDI-RAK"],
  ["paris", "casablanca-ma", 1900, 180, 300, "CDG-CMN"],
  ["paris", "marrakesh-ma", 2100, 185, 320, "CDG-RAK"],
  ["paris", "algiers-dz", 1378, 170, 265, "CDG-ALG"],
  ["paris", "tunis-tn", 1495, 170, 275, "CDG-TUN"],
  ["paris", "cairo-eg", 3226, 300, 390, "CDG-CAI"],
  ["paris", "dakar-sn", 4239, 420, 525, "CDG-DSS"],
  ["paris", "abidjan-ci", 4928, 500, 525, "CDG-ABJ"],
  ["paris", "douala-cm", 5076, 530, 580, "CDG-DLA"],
  ["paris", "nairobi-ke", 6490, 570, 625, "CDG-NBO"],
  ["paris", "antananarivo-mg", 8750, 720, 770, "CDG-TNR"],
  ["lyon", "casablanca-ma", 1710, 180, 290, "LYS-CMN"],
  ["lyon", "marrakesh-ma", 1860, 180, 305, "LYS-RAK"],
  ["lyon", "algiers-dz", 1110, 155, 245, "LYS-ALG"],
  ["lyon", "tunis-tn", 1140, 155, 245, "LYS-TUN"],
  ["marseille-fr", "casablanca-ma", 1510, 165, 275, "MRS-CMN"],
  ["marseille-fr", "marrakesh-ma", 1690, 170, 290, "MRS-RAK"],
  ["marseille-fr", "algiers-dz", 770, 145, 220, "MRS-ALG"],
  ["marseille-fr", "tunis-tn", 840, 145, 225, "MRS-TUN"],
  ["marseille-fr", "oran-dz", 1000, 155, 240, "MRS-ORN"],
  ["madrid", "marrakesh-ma", 1068, 145, 250, "MAD-RAK"],
  ["madrid", "rabat-ma", 790, 135, 220, "MAD-RBA"],
  ["madrid", "algiers-dz", 750, 150, 225, "MAD-ALG"],
  ["madrid", "cairo-eg", 3367, 290, 410, "MAD-CAI"],
  ["madrid", "dakar-sn", 3170, 340, 450, "MAD-DSS"],
  ["barcelona", "casablanca-ma", 1232, 160, 260, "BCN-CMN"],
  ["barcelona", "marrakesh-ma", 1411, 165, 275, "BCN-RAK"],
  ["barcelona", "algiers-dz", 523, 135, 205, "BCN-ALG"],
  ["barcelona", "tunis-tn", 863, 145, 230, "BCN-TUN"],
  ["sevilla-es", "marrakesh-ma", 677, 130, 205, "SVQ-RAK"],
  ["ma-laga-es", "casablanca-ma", 470, 130, 200, "AGP-CMN"],
  ["ma-laga-es", "marrakesh-ma", 660, 130, 215, "AGP-RAK"],
  ["valencia-es", "casablanca-ma", 1040, 155, 245, "VLC-CMN"],
];
for (const [origin, destination, distance, fare, duration, airportPair] of europeAfricaFlights) {
  if (connections.some((edge) => edge.mode === "fly" && edge.origin === origin && edge.destination === destination)) {
    throw new Error(`Duplicate Europe–Africa flight: ${origin} -> ${destination}`);
  }
  verifiedSources[`fly|${origin}|${destination}`] = `https://www.flightsfrom.com/${airportPair}`;
  const airportAccess = destination === "dakar-sn" ? "; Dakar airport-to-city transfer included approximately" : "";
  flight(origin, destination, distance, fare, duration, `${airportPair} nonstop; one-way fare and total duration including airport processing are estimates; schedules vary${airportAccess}`);
  for (const edge of connections.slice(-2)) edge.checkedOn = "2026-12-25";
}

// Additional published Europe–Africa nonstops. Both directions were checked
// separately; durations reflect representative schedules plus two hours of
// airport processing, and fares are approximate one-way USD economy prices.
const additionalEuropeAfricaFlights: [string, string, number, number, number, number, string][] = [
  ["lisbon", "casablanca-ma", 621, 145, 215, 210, "LIS-CMN"],
  ["lisbon", "dakar-sn", 2807, 310, 435, 420, "LIS-DSS"],
  ["lisbon", "luanda-ao", 5842, 560, 660, 695, "LIS-NBJ"],
  ["lisbon", "maputo-mz", 8446, 700, 760, 785, "LIS-MPM"],
  ["brussels", "kigali-rw", 6396, 650, 630, 720, "BRU-KGL"],
  ["brussels", "kinshasa-cd", 6269, 650, 610, 605, "BRU-FIH"],
  ["brussels", "dakar-sn", 4492, 420, 560, 530, "BRU-DSS"],
  ["brussels", "accra-gh", 5084, 470, 530, 530, "BRU-ACC"],
  ["brussels", "abidjan-ci", 5163, 490, 540, 550, "BRU-ABJ"],
  ["frankfurt-am-main-de", "addis-ababa-et", 5378, 510, 530, 565, "FRA-ADD"],
  ["frankfurt-am-main-de", "cape-town-za", 9445, 750, 835, 855, "FRA-CPT"],
  ["frankfurt-am-main-de", "cairo-eg", 2937, 290, 375, 400, "FRA-CAI"],
  ["frankfurt-am-main-de", "johannesburg-za", 8737, 700, 780, 805, "FRA-JNB"],
  ["frankfurt-am-main-de", "lagos-ng", 4884, 500, 515, 510, "FRA-LOS"],
  ["amsterdam", "nairobi-ke", 6714, 600, 635, 670, "AMS-NBO"],
  ["amsterdam", "accra-gh", 5243, 490, 510, 525, "AMS-ACC"],
  ["amsterdam", "johannesburg-za", 9067, 720, 775, 795, "AMS-JNB"],
  ["amsterdam", "cairo-eg", 3304, 300, 455, 425, "AMS-CAI"],
  ["rome", "tunis-tn", 579, 145, 205, 205, "FCO-TUN"],
  ["rome", "algiers-dz", 966, 160, 240, 240, "FCO-ALG"],
  ["rome", "casablanca-ma", 1986, 200, 315, 310, "FCO-CMN"],
  ["rome", "cairo-eg", 2161, 240, 320, 360, "FCO-CAI"],
  ["rome", "addis-ababa-et", 4506, 480, 485, 515, "FCO-ADD"],
  ["rome", "marrakesh-ma", 2136, 190, 340, 325, "FCO-RAK"],
  ["milan", "cairo-eg", 2630, 260, 395, 380, "MXP-CAI"],
  ["milan", "addis-ababa-et", 5011, 510, 520, 575, "MXP-ADD"],
  ["milan", "casablanca-ma", 1957, 190, 310, 305, "MXP-CMN"],
  ["milan", "dakar-sn", 4226, 420, 540, 570, "MXP-DSS"],
  ["istanbul", "cairo-eg", 1267, 200, 270, 275, "IST-CAI"],
  ["istanbul", "addis-ababa-et", 3743, 400, 445, 480, "IST-ADD"],
  ["istanbul", "nairobi-ke", 4833, 470, 525, 555, "IST-NBO"],
  ["istanbul", "algiers-dz", 2268, 230, 350, 340, "IST-ALG"],
  ["istanbul", "tunis-tn", 1677, 205, 305, 295, "IST-TUN"],
];
for (const [origin, destination, distance, fare, outboundMinutes, returnMinutes, airportPair] of additionalEuropeAfricaFlights) {
  const [originAirport, destinationAirport] = airportPair.split("-");
  const airportAccess = destination === "dakar-sn" ? "; includes estimated Dakar airport-to-city transfer" :
    destination === "luanda-ao" ? "; includes estimated Luanda airport-to-city transfer" : "";
  for (const [from, to, minutes, pair] of [
    [origin, destination, outboundMinutes, airportPair],
    [destination, origin, returnMinutes, `${destinationAirport}-${originAirport}`],
  ] as const) {
    if (connections.some((edge) => edge.mode === "fly" && edge.origin === from && edge.destination === to)) {
      throw new Error(`Duplicate Europe–Africa flight: ${from} -> ${to}`);
    }
    verifiedSources[`fly|${from}|${to}`] = `https://www.flightsfrom.com/${pair}`;
    corridor(from, to, "fly", distance, fare, minutes,
      `${pair} nonstop; one-way fare and duration including airport processing are estimates; schedules vary${airportAccess}`, false);
    connections[connections.length - 1].checkedOn = "2026-12-25";
  }
}

// These motorway coach corridors pass through mapped intermediate cities.
// Let the itinerary builder combine the shorter legs and count those stops.
for (let index = connections.length - 1; index >= 0; index -= 1) {
  const edge = connections[index];
  const pair = new Set([edge.origin, edge.destination]);
  if (edge.mode === "bus" && ((pair.has("madrid") && pair.has("barcelona")) ||
    (pair.has("paris") && pair.has("marseille-fr")) ||
    (pair.has("buenos-aires-ar") && pair.has("co-rdoba-ar")))) connections.splice(index, 1);
}

// These satellite cities overlap their larger neighboring cities on the map.
// Keep the catalog intact for the curated source data, but remove their edges
// before building itineraries so no journey passes through a hidden stop.
const omittedMetroCities = new Set([
  "soweto-za", "ecatepec-de-morelos-mx", "callao-pe", "karaj-ir",
  "caloocan-city-ph", "santo-domingo-oeste-do", "boumerdas-dz",
  "omdurman-sd", "klang-my", "kampung-baru-subang-my", "zarqa-jo", "matola-mz",
  "yokohama-jp", "incheon-kr", "sharjah-ae", "tainan-tw", "rotterdam-nl",
  "maracay-ve", "nottingham-gb", "sheffield-gb", "takeo-kh", "haiphong-vn",
]);
for (let index = connections.length - 1; index >= 0; index -= 1) {
  if (omittedMetroCities.has(connections[index].origin) || omittedMetroCities.has(connections[index].destination)) connections.splice(index, 1);
}

// Schematic land corridors follow Vietnam's north–south route and the
// Cambodia border crossing instead of cutting directly across the coastline.
const vietnamLandRoutes: [string, string, GeoPoint[]][] = [
  ["hanoi-vn", "da-nang-vn", [[18.68, 105.68], [16.46, 107.59]]],
  ["da-nang-vn", "ho-chi-minh-city-vn", [[13.78, 109.22], [12.24, 109.19], [10.95, 108.10]]],
  ["hanoi-vn", "ho-chi-minh-city-vn", [[18.68, 105.68], [16.46, 107.59], [16.06778, 108.22083], [13.78, 109.22], [12.24, 109.19], [10.95, 108.10]]],
  ["phnom-penh-kh", "ho-chi-minh-city-vn", [[11.25, 105.31], [11.08, 106.18]]],
  ["vientiane-la", "hanoi-vn", [[18.39, 105.16], [18.68, 105.68]]],
  ["vientiane-la", "da-nang-vn", [[16.55, 104.76], [16.62, 106.61], [16.46, 107.59]]],
  ["vientiane-la", "phnom-penh-kh", [[15.12, 105.8], [13.52, 105.97]]],
  ["vientiane-la", "bangkok-th", [[17.88, 102.74], [17.41, 102.79], [16.43, 102.83], [14.98, 102.10]]],
];
for (const [from, to, via] of vietnamLandRoutes) {
  for (const edge of connections) {
    if (edge.mode === "fly" || edge.mode === "boat") continue;
    if (!((edge.origin === from && edge.destination === to) || (edge.origin === to && edge.destination === from))) continue;
    const points = [cityById.get(edge.origin)!.coordinates, ...(edge.origin === from ? via : [...via].reverse()), cityById.get(edge.destination)!.coordinates];
    edge.route = points.slice(1).flatMap((point, index) => routeCoordinates(
      { ...cityById.get(edge.origin)!, coordinates: points[index] },
      { ...cityById.get(edge.destination)!, coordinates: point },
      edge.mode,
    ));
    edge.showRouteInHelp = true;
  }
}

// The Baku–Tbilisi road is physically connected via Red Bridge, but ordinary
// passenger road entry is currently restricted. These two modes are conditional
// game estimates, not claims that passenger services or crossings are open.
const georgiaAzerbaijanRoadNotice = "Conditional game estimate via Red Bridge; Azerbaijan currently restricts ordinary passenger road crossings, and bus service and pedestrian access are not verified";
const georgiaAzerbaijanRoadSource = "https://georgianappa.com/en/news/azerbaijan-georgia-land-border-closed-until-january-2027-red-bridge";
for (const [mode, fare, duration] of [["bus", 35, 660], ["walk", 0, 9000]] as const) {
  verifiedSources[`${mode}|tbilisi-ge|baku-az`] = georgiaAzerbaijanRoadSource;
  corridor("tbilisi-ge", "baku-az", mode, 600, fare, duration, `${georgiaAzerbaijanRoadNotice}; costs and times are estimates`);
  for (const edge of connections.slice(-2)) {
    const crossing: GeoPoint = [41.32, 45.09];
    const point = { ...cityById.get(edge.origin)!, coordinates: crossing };
    edge.route = [...routeCoordinates(cityById.get(edge.origin)!, point, mode), ...routeCoordinates(point, cityById.get(edge.destination)!, mode)];
    edge.showRouteInHelp = true;
    edge.checkedOn = "2026-12-25";
  }
}
verifiedSources["train|tbilisi-ge|baku-az"] = "https://migration.gov.az/en/news_detail/16833";
rail("tbilisi-ge", "baku-az", 580, 35, 580, "Baku–Tbilisi passenger train; eligibility for Azerbaijan entry, fare, schedule and border processing vary");
verifiedSources["fly|tbilisi-ge|baku-az"] = "https://www.flightsfrom.com/GYD-TBS";
flight("tbilisi-ge", "baku-az", 450, 160, 190, "TBS–GYD nonstop; estimated fare and airport processing, schedules vary");

// Give isolated cities an additional documented airport connection where one
// is available. Airport and ground transfers, fares and schedules are estimates.
const additionalAccessFlights: [string, string, number, number, number, string, string][] = [
  ["bimini-port", "miami", 100, 230, 235, "MIA–BIM flight plus taxi and water taxi to Alice Town", "https://www.discoverbahamas.com/directory/south-bimini-airport-listing-3535.aspx"],
  ["alexandria-eg", "jeddah-sa", 1570, 220, 310, "ALY–JED nonstop", "https://www.flightsfrom.com/JED-ALY"],
  ["kabul-af", "istanbul", 3612, 370, 460, "KBL–IST nonstop", "https://www.flightsfrom.com/KBL-IST"],
  ["dar-es-salaam-tz", "johannesburg-za", 2440, 300, 345, "DAR–JNB nonstop", "https://www.flightsfrom.com/DAR-JNB"],
  ["mogadishu-so", "istanbul", 4940, 520, 560, "MGQ–IST nonstop", "https://www.flightsfrom.com/MGQ-IST"],
  ["khartoum-sd", "jeddah-sa", 973, 250, 240, "KRT–JED nonstop; service availability may change", "https://www.flightsfrom.com/KRT-JED"],
  ["beirut-lb", "paris", 3190, 300, 400, "BEY–CDG nonstop; service availability may change", "https://www.flightsfrom.com/BEY-CDG"],
  ["perth-au", "melbourne-au", 2700, 200, 335, "PER–MEL nonstop", "https://www.flightsfrom.com/PER-MEL"],
  ["sapporo-jp", "seoul", 1429, 180, 305, "CTS–ICN nonstop", "https://www.flightsfrom.com/ICN-CTS"],
  ["aleppo-sy", "cairo-eg", 867, 210, 245, "ALP–CAI nonstop; service availability may change", "https://www.flightsfrom.com/ALP-CAI"],
  ["budta-ph", "quezon-city-ph", 890, 120, 285, "CBO–MNL nonstop; estimated transfers to Budta and Quezon City", "https://www.flightsfrom.com/CBO/destinations"],
  ["adelaide-au", "melbourne-au", 650, 120, 210, "ADL–MEL nonstop", "https://www.flightsfrom.com/ADL-MEL"],
  ["ulan-bator-mn", "beijing-cn", 1170, 210, 270, "UBN–PEK nonstop", "https://www.flightsfrom.com/UBN/destinations"],
  ["n-djamena-td", "casablanca-ma", 3380, 420, 460, "NDJ–CMN nonstop", "https://www.flightsfrom.com/NDJ-CMN"],
  ["nouakchott-mr", "dakar-sn", 400, 180, 240, "NKC–DSS nonstop; estimated airport ground transfer", "https://www.flightsfrom.com/NKC/departures?departureDate=2026-12-14"],
  ["benghazi-ly", "istanbul", 1550, 270, 300, "BEN–IST nonstop", "https://www.flightsfrom.com/BEN-IST"],
  ["libreville-ga", "paris", 5467, 550, 585, "LBV–CDG nonstop", "https://www.flightsfrom.com/LBV-CDG"],
  ["asmara-er", "jeddah-sa", 714, 210, 205, "ASM–JED nonstop; limited and seasonal departures", "https://www.flightsfrom.com/JED-ASM"],
  ["helsinki-fi", "london", 1857, 180, 320, "HEL–LHR nonstop", "https://www.flightsfrom.com/HEL-LHR"],
  ["santiago-de-cuba-cu", "kingston-jm", 250, 230, 200, "SCU–KIN nonstop; limited departures", "https://www.flightsfrom.com/SCU/destinations?airlines=JY"],
  ["minsk-by", "baku-az", 2350, 260, 365, "MSQ–GYD nonstop", "https://www.flightsfrom.com/MSQ-GYD"],
  ["yaounde-cm", "libreville-ga", 433, 180, 200, "NSI–LBV nonstop", "https://www.flightsfrom.com/NSI-LBV"],
  ["mombasa-ke", "addis-ababa-et", 1460, 220, 270, "MBA–ADD nonstop; availability varies", "https://www.flightsfrom.com/MBA-ADD"],
  ["muscat-om", "london", 5863, 490, 635, "MCT–LHR nonstop", "https://www.flightsfrom.com/MCT-LHR"],
  ["niamey-ne", "istanbul", 4039, 450, 470, "NIM–IST nonstop; limited departures", "https://www.flightsfrom.com/NIM-IST"],
  ["riga-lv", "helsinki-fi", 365, 110, 195, "RIX–HEL nonstop", "https://www.flightsfrom.com/RIX-HEL"],
  ["ashgabat-tm", "istanbul", 2520, 300, 350, "ASB–IST nonstop", "https://www.flightsfrom.com/ASB-IST"],
  ["bulawayo-zw", "johannesburg-za", 700, 180, 220, "BUQ–JNB nonstop", "https://www.flightsfrom.com/BUQ-JNB"],
  ["dushanbe-tj", "istanbul", 3350, 340, 415, "DYU–IST nonstop", "https://www.flightsfrom.com/DYU-IST"],
  ["al-ah-madi-kw", "istanbul", 2420, 260, 395, "KWI–IST nonstop; estimated ground access from Al Ahmadi", "https://www.flightsfrom.com/KWI-IST"],
  ["abu-dhabi-ae", "london", 5500, 500, 610, "AUH–LHR nonstop", "https://www.flightsfrom.com/AUH-LHR"],
  ["blantyre-mw", "johannesburg-za", 1490, 220, 265, "BLZ–JNB nonstop", "https://www.flightsfrom.com/BLZ-JNB"],
];
for (const [origin, destination, distance, fare, duration, description, source] of additionalAccessFlights) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === "fly")) continue;
  verifiedSources[`fly|${origin}|${destination}`] = source;
  flight(origin, destination, distance, fare, duration, `${description}; one-way fare and total travel time are estimates, schedules vary`);
  for (const edge of connections.slice(-2)) edge.checkedOn = "2026-12-25";
}

// Replace the earlier straight-line estimate with a published road journey;
// this also prevents inferred Ankara journeys from detouring through Bursa.
for (const edge of connections) {
  if (edge.mode === "bus" && ((edge.origin === "istanbul" && edge.destination === "bursa-tr") || (edge.origin === "bursa-tr" && edge.destination === "istanbul"))) {
    Object.assign(edge, { distanceKm: 165, costUsd: 15, durationMinutes: 150,
      evidence: "Istanbul–Bursa coach via the Osmangazi Bridge; fare and travel time are estimates",
      sourceUrl: "https://kaleseyahat.com.tr/otobus-bileti/istanbul-bursa", checkedOn: "2026-12-25" });
  }
}
verifiedSources["bus|bursa-tr|ankara-tr"] = "https://www.flixbus.com/bus-routes/bus-bursa-ankara";
corridor("bursa-tr", "ankara-tr", "bus", 390, 22, 330, "Bursa–Ankara intercity coach; fare and time are estimates");
verifiedSources["bus|bouake-ci|ouagadougou-bf"] = "https://catrans.voyage/lignes/4";
corridor("bouake-ci", "ouagadougou-bf", "bus", 820, 50, 900, "International coach corridor via Bouaké; border waits and segment fare are estimates");

verifiedSources["bus|homs-sy|aleppo-sy"] = "https://comesyria.com/en/guides/aleppo-to-hama-and-homs";
corridor("homs-sy", "aleppo-sy", "bus", 187, 15, 180, "Homs–Aleppo coach via Hama; fare, timing and service availability vary");

// International Iran corridors use documented crossings. Walking is an
// approximate road-access possibility, not a verified pedestrian itinerary;
// crossing permissions, services, weather and border delays can change.
const iranOverlandNotice = "Iran border access and pedestrian eligibility are not independently verified";
const iranOverlandServices: [string, string, "bus" | "walk", number, number, number, string, string, GeoPoint[]][] = [
  ["yerevan-am", "tehran-ir", "bus", 1150, 60, 1440,
    "Yerevan–Tehran coach via Agarak–Norduz and Tabriz; timetable, fare and border delays vary",
    "https://goldentree.am/en", [[38.87, 46.25], [38.08, 46.29], [36.27, 50.0]]],
  ["erbil-iq", "tehran-ir", "bus", 950, 60, 1200,
    "Estimated road itinerary via Haji Omaran–Tamarchin; shared vehicles, coach transfers and schedules are not independently verified",
    "https://www.iraqtourism.org/iran-iraq-border/", [[36.67, 45.05], [37.55, 45.07], [36.27, 50.0]]],
  ["yerevan-am", "tehran-ir", "walk", 1250, 0, 18750,
    "Estimated walking corridor via Agarak–Norduz and Tabriz; road and footpath access are not independently verified; excludes rest and accommodation",
    "https://armeniannationaltour.com/guides/norduz-agarak-yerevan/", [[38.87, 46.25], [38.08, 46.29], [36.27, 50.0]]],
  ["baghdad-iq", "tehran-ir", "walk", 950, 0, 14250,
    "Estimated walking corridor via Munthiriya–Khosravi and Kermanshah; road and footpath access are not independently verified; excludes rest and accommodation",
    "https://wb3dentransport.com/en/routes/iraq-iran", [[34.39, 45.61], [34.31, 47.06], [34.8, 48.51]]],
  ["erbil-iq", "tehran-ir", "walk", 1050, 0, 15750,
    "Estimated walking corridor via Haji Omaran–Tamarchin and Urmia; road and footpath access are not independently verified; excludes rest and accommodation",
    "https://www.iraqtourism.org/iran-iraq-border/", [[36.67, 45.05], [37.55, 45.07], [36.27, 50.0]]],
  ["ankara-tr", "tehran-ir", "walk", 2250, 0, 33750,
    "Estimated walking corridor via Gürbulak–Bazargan and Tabriz; road and footpath access are not independently verified; excludes rest and accommodation",
    "https://www.agrintravel.com/blog/istanbul-to-tehran-by-bus.html", [[39.72, 44.35], [38.08, 46.29], [36.27, 50.0]]],
];
for (const [origin, destination, mode, distance, fare, duration, description, source, via] of iranOverlandServices) {
  if (connections.some((edge) => edge.origin === origin && edge.destination === destination && edge.mode === mode)) continue;
  verifiedSources[`${mode}|${origin}|${destination}`] = source;
  corridor(origin, destination, mode, distance, fare, duration, `${description}; ${iranOverlandNotice}`);
  for (const edge of connections.slice(-2)) {
    const points = [cityById.get(edge.origin)!.coordinates, ...(edge.origin === origin ? via : [...via].reverse()), cityById.get(edge.destination)!.coordinates];
    edge.route = points.slice(1).flatMap((point, index) => routeCoordinates(
      { ...cityById.get(edge.origin)!, coordinates: points[index] },
      { ...cityById.get(edge.destination)!, coordinates: point }, mode));
    edge.showRouteInHelp = true;
    edge.checkedOn = "2026-12-25";
  }
}

// Combine existing edges of the same land mode. Combined bus itineraries keep
// their base legs so mapped intermediate cities count; walking remains one leg.
for (const mode of ["bus", "walk"] as const) {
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
        ...(path.edges.some((edge) => edge.showRouteInHelp) ? { showRouteInHelp: true } : {}),
        ...(mode === "bus" ? { segments: path.edges } : {}),
        evidence: `${mode === "bus" ? `Estimated bus itinerary via ${via}; combined per-passenger fares and times, transfers and services not independently verified` : `Inferred walking journey via ${via}; combined estimates, route not independently verified`}${path.edges.some((edge) => edge.evidence.includes(georgiaAzerbaijanRoadNotice)) ? "; includes Georgia–Azerbaijan road crossing, currently restricted to ordinary passenger travel" : ""}${path.edges.some((edge) => edge.evidence.includes(iranOverlandNotice)) ? `; ${iranOverlandNotice}` : ""}`,
      });
    }
  }
}

// The city catalog is broader than the curated graph. Only expose the strongly
// connected component containing the daily game's hub; keep the full catalog
// so a city becomes playable automatically when its routes are added.
function reachableFromHub(reverse: boolean): Set<string> {
  const adjacency = new Map<string, string[]>();
  for (const edge of connections) {
    const from = reverse ? edge.destination : edge.origin;
    const to = reverse ? edge.origin : edge.destination;
    const neighbors = adjacency.get(from) ?? [];
    neighbors.push(to);
    adjacency.set(from, neighbors);
  }
  const visited = new Set(["london"]);
  const queue = ["london"];
  for (let index = 0; index < queue.length; index += 1) {
    for (const next of adjacency.get(queue[index]) ?? []) {
      if (visited.has(next)) continue;
      visited.add(next);
      queue.push(next);
    }
  }
  return visited;
}

const reachable = reachableFromHub(false);
const returning = reachableFromHub(true);
const playableIds = new Set([...reachable].filter((id) => returning.has(id)));
export const cities = candidateCities.filter((city) => playableIds.has(city.id));
export const transportConnections = connections.filter((edge) => playableIds.has(edge.origin) && playableIds.has(edge.destination));
const outgoingByCity = new Map<string, Connection[]>();
for (const connection of transportConnections) {
  const outgoing = outgoingByCity.get(connection.origin) ?? [];
  outgoing.push(connection);
  outgoingByCity.set(connection.origin, outgoing);
}

export function getCity(id: string): City | undefined {
  return playableIds.has(id) ? cityById.get(id) : undefined;
}

export function getConnections(origin: string, destination: string): Connection[] {
  return (outgoingByCity.get(origin) ?? []).filter((connection) => connection.destination === destination);
}

export function getOutgoingConnections(origin: string): Connection[] {
  return outgoingByCity.get(origin) ?? [];
}

export function expandConnection(connection: Connection): Connection[] {
  return connection.mode === "bus" && connection.segments ? connection.segments : [connection];
}

// Route searches count underlying bus legs rather than their combined quote.
export function getStepConnections(origin: string): Connection[] {
  return getOutgoingConnections(origin).filter((connection) => !connection.segments);
}
