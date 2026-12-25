import fs from "node:fs";
import path from "node:path";
import cities from "all-the-cities";

const outputPath = path.join(process.cwd(), "src/lib/expanded-cities.ts");

const existingIds = new Set([
  "london", "dover", "edinburgh", "holyhead", "dublin", "harwich", "hook-of-holland", "calais", "paris", "brussels", "amsterdam", "berlin", "lyon", "rome", "milan", "madrid", "barcelona", "lisbon", "athens", "piraeus", "santorini", "istanbul", "new-york", "boston", "chicago", "miami", "los-angeles", "san-francisco", "honolulu", "tokyo", "osaka", "seoul", "hong-kong", "sydney", "auckland", "wellington", "picton", "christchurch",
  "fort-lauderdale-port", "bimini-port", "san-juan-port", "panama-city-pa", "vientiane-la", "tel-aviv-il",
]);

// Remove boroughs that are already represented by a city node. Filter after
// ranking so removing one does not silently replace it with a different city.
const excludedIds = new Set(["queens-us"]);

const africa = new Set(["DZ","AO","BJ","BW","BF","BI","CM","CV","CF","TD","KM","CG","CD","CI","DJ","EG","GQ","ER","SZ","ET","GA","GM","GH","GN","GW","KE","LS","LR","LY","MG","MW","ML","MR","MU","MA","MZ","NA","NE","NG","RW","ST","SN","SC","SL","SO","ZA","SS","SD","TZ","TG","TN","UG","ZM","ZW"]);
const europe = new Set(["AL","AD","AT","BY","BE","BA","BG","HR","CZ","DK","EE","FI","FR","DE","GR","HU","IS","IE","IT","LV","LT","LU","MK","MT","MD","MC","ME","NL","NO","PL","PT","RO","RU","RS","SK","SI","ES","SE","CH","UA","GB"]);
const northAmerica = new Set(["US","CA","MX","GL","BM","PM"]);
const centralAmerica = new Set(["BZ","CR","SV","GT","HN","NI","PA"]);
const caribbean = new Set(["AG","BS","BB","CU","DM","DO","GD","HT","JM","KN","LC","VC","TT","AW","BQ","CW","SX","KY","TC","VG","AI","MF","GP","MQ","PR","VI","BL"]);
const southAmerica = new Set(["AR","BO","BR","CL","CO","EC","FK","GY","PY","PE","SR","UY","VE"]);
const asia = new Set(["AF","AM","AZ","BH","BD","BT","BN","KH","CN","CY","GE","IN","ID","IR","IQ","IL","JO","JP","KZ","KW","KG","LA","LB","MY","MV","MN","MM","NP","KP","OM","PK","PH","QA","SA","SG","LK","SY","TW","TJ","TH","TR","TM","AE","UZ","VN","YE","PS","HK","MO"]);
const oceania = new Set(["AU","NZ","FJ","PG","SB","VU","FM","MH","PW","KI","TV","NR","WS","TO","NC","PF","GU","AS","MP","CK","NU","TK"]);

function region(country) {
  if (africa.has(country)) return "Africa";
  if (southAmerica.has(country)) return "South America";
  if (centralAmerica.has(country)) return "Central America";
  if (caribbean.has(country)) return "Caribbean";
  if (asia.has(country)) return "Asia";
  if (oceania.has(country)) return "Oceania";
  if (northAmerica.has(country)) return "North America";
  if (europe.has(country)) return "Europe";
  return "Asia";
}

function slug(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "city";
}

const usedIds = new Set(existingIds);
const selected = [];
const existingCenters = [
  { countryCode: "US", coordinates: [40.7128, -74.006] },
  { countryCode: "JP", coordinates: [35.6762, 139.6503] },
  { countryCode: "HK", coordinates: [22.3193, 114.1694] },
];
const ranked = [...cities].sort((a, b) => (b.population || 0) - (a.population || 0));
// Preserve cities referenced by the curated network and spread the remaining
// slots across countries instead of selecting only the largest metropolitan areas.
const requiredIds = new Set(["naples-it", "buenos-aires-ar", "montevideo-uy", "johannesburg-za", "toronto-ca", "montre-al-ca", "philadelphia-us", "kyoto-jp", "nagoya-jp"]);
const countryCounts = new Map();
const ordered = [...ranked.filter((city) => requiredIds.has(slug(`${city.name}-${city.country?.toLowerCase()}`))), ...ranked];

for (const city of ordered) {
  if (selected.length >= 262) break;
  if (!city.name || !city.country || city.country === "AQ") continue;
  const id = slug(`${city.name}-${city.country.toLowerCase()}`);
  if (usedIds.has(id) || usedIds.has(slug(city.name))) continue;
  if (!requiredIds.has(id) && (countryCounts.get(city.country) ?? 0) >= 4) continue;
  // Avoid duplicate city centres and boroughs in the same urban area.
  if (!requiredIds.has(id) && [...selected, ...existingCenters].some((other) => other.countryCode === city.country && Math.abs(other.coordinates[0] - city.loc.coordinates[1]) < 0.08 && Math.abs(other.coordinates[1] - city.loc.coordinates[0]) < 0.08)) continue;
  usedIds.add(id);
  countryCounts.set(city.country, (countryCounts.get(city.country) ?? 0) + 1);
  selected.push({
    id,
    name: city.name,
    country: city.country,
    countryCode: city.country,
    coordinates: [city.loc.coordinates[1], city.loc.coordinates[0]],
    region: region(city.country),
  });
}

const publishedCities = selected.filter((city) => !excludedIds.has(city.id));
const escapeString = (value) => JSON.stringify(value);
const lines = [
  "import type { City } from \"./types\";",
  "",
  "export const expandedCities: City[] = [",
  ...publishedCities.map((city) => `  { id: ${escapeString(city.id)}, name: ${escapeString(city.name)}, country: ${escapeString(city.country)}, countryCode: ${escapeString(city.countryCode)}, coordinates: [${city.coordinates[0]}, ${city.coordinates[1]}], region: ${escapeString(city.region)} },`),
  "];",
  "",
  `export const expandedCommercialFlightIds = [${publishedCities.filter((city) => city.countryCode !== "AQ").map((city) => escapeString(city.id)).join(", ")}];`,
  "",
];

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, lines.join("\n"), "utf8");
console.log(`Generated ${publishedCities.length} cities (${publishedCities.filter((city) => city.countryCode !== "AQ").length} commercial-airport candidates).`);
