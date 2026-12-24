import fs from "node:fs";
import path from "node:path";
import cities from "all-the-cities";

const outputPath = path.join(process.cwd(), "src/lib/expanded-cities.ts");

const existingIds = new Set([
  "london", "dover", "edinburgh", "holyhead", "dublin", "harwich", "hook-of-holland", "calais", "paris", "brussels", "amsterdam", "berlin", "lyon", "rome", "milan", "madrid", "barcelona", "lisbon", "athens", "piraeus", "santorini", "istanbul", "new-york", "boston", "chicago", "miami", "los-angeles", "san-francisco", "honolulu", "tokyo", "osaka", "seoul", "hong-kong", "sydney", "auckland", "wellington", "picton", "christchurch",
]);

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
const ranked = [...cities].sort((a, b) => (b.population || 0) - (a.population || 0));

for (const city of ranked) {
  if (selected.length >= 497) break;
  if (!city.name || !city.country || city.country === "AQ") continue;
  const id = slug(`${city.name}-${city.country.toLowerCase()}`);
  if (usedIds.has(id) || usedIds.has(slug(city.name))) continue;
  usedIds.add(id);
  selected.push({
    id,
    name: city.name,
    country: city.country,
    countryCode: city.country,
    coordinates: [city.loc.coordinates[1], city.loc.coordinates[0]],
    region: region(city.country),
  });
}

selected.push(
  { id: "mc-murdo-station", name: "McMurdo Station", country: "Antarctica", countryCode: "AQ", coordinates: [-77.8419, 166.6863], region: "Antarctica" },
  { id: "amundsen-scott-station", name: "Amundsen-Scott South Pole Station", country: "Antarctica", countryCode: "AQ", coordinates: [-90, 0], region: "Antarctica" },
  { id: "esperanza-base", name: "Esperanza Base", country: "Antarctica", countryCode: "AQ", coordinates: [-63.398, -56.996], region: "Antarctica" },
);

const escapeString = (value) => JSON.stringify(value);
const lines = [
  "import type { City } from \"./types\";",
  "",
  "export const expandedCities: City[] = [",
  ...selected.map((city) => `  { id: ${escapeString(city.id)}, name: ${escapeString(city.name)}, country: ${escapeString(city.country)}, countryCode: ${escapeString(city.countryCode)}, coordinates: [${city.coordinates[0]}, ${city.coordinates[1]}], region: ${escapeString(city.region)} },`),
  "];",
  "",
  `export const expandedCommercialFlightIds = [${selected.filter((city) => city.countryCode !== "AQ").map((city) => escapeString(city.id)).join(", ")}];`,
  "",
];

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, lines.join("\n"), "utf8");
console.log(`Generated ${selected.length} cities (${selected.filter((city) => city.countryCode !== "AQ").length} commercial-airport candidates).`);
