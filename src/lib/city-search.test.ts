import { describe, expect, it } from "vitest";
import { cityCountry, cityLabel, findExactCity, searchCities } from "./city-search";
import { getCity } from "./transport-data";

describe("city search", () => {
  it("finds cities without requiring accents and displays country names", () => {
    const city = getCity("fe-s-ma")!;
    expect(cityCountry(city)).toBe("Morocco");
    expect(cityLabel(city)).toBe("Fès, Morocco");
    expect(findExactCity("fes, Morocco")?.id).toBe(city.id);
    expect(searchCities("fes").some((result) => result.id === city.id)).toBe(true);
    expect(searchCities("Morocco").some((result) => result.id === city.id)).toBe(true);
  });

  it("does not treat a partial search as a selected city", () => {
    expect(findExactCity("Lond")).toBeUndefined();
    expect(searchCities("Lond")[0].id).toBe("london");
    expect(searchCities("")).toEqual([]);
    expect(searchCities("a", 3)).toHaveLength(3);
  });
});
