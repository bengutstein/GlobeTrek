import { cities } from "./transport-data";
import type { City } from "./types";

const regionNames = typeof Intl.DisplayNames === "function" ? new Intl.DisplayNames(["en"], { type: "region" }) : null;

export function cityCountry(city: City): string {
  return city.country === city.countryCode ? regionNames?.of(city.countryCode) ?? city.country : city.country;
}

export function cityLabel(city: City): string {
  return `${city.name}, ${cityCountry(city)}`;
}

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLocaleLowerCase();
}

export function findExactCity(query: string) {
  const text = normalize(query);
  if (!text) return undefined;
  return cities.find((city) => normalize(city.name) === text || normalize(cityLabel(city)) === text || normalize(`${city.name}, ${city.country}`) === text);
}

export function searchCities(query: string, limit = 8) {
  const text = normalize(query);
  if (!text) return [];
  return cities
    .filter((city) => normalize(cityLabel(city)).includes(text) || normalize(`${city.name}, ${city.country}`).includes(text))
    .sort((a, b) => Number(normalize(b.name).startsWith(text)) - Number(normalize(a.name).startsWith(text)) || a.name.localeCompare(b.name))
    .slice(0, limit);
}
