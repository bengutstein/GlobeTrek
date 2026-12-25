import { describe, expect, it } from "vitest";
import { searchCities } from "./city-search";
import { getAvailableHelpDestinations, getHelpLine, HELP_MODES } from "./connection-help";
import { DAILY_MIN_ROUTE_LEGS, generateDailyChallenge } from "./daily-challenge";
import { calculateLoss, calculateScore, canCompleteJourney, canCompleteWithMinimum, destinationLocked, enumerateJourneys, enumerateParetoJourneys, getChallengeBenchmarks, getJourneyStatus, getReferenceBenchmarks, MAX_LEGS, validateMove } from "./game-engine";
import { findBestRoute } from "./best-route";
import { normalizeSavedLegs } from "./persistence";
import { generatePracticeRoute } from "./practice-challenge";
import { cities, expandConnection, getCity, getConnections, getOutgoingConnections, transportConnections } from "./transport-data";

describe("transport validation", () => {
  it("offers Paris–London, Paris–Berlin and other European trains on the map and in both directions", () => {
    for (const [origin, destination] of [
      ["paris", "london"], ["paris", "berlin"], ["paris", "frankfurt-am-main-de"],
      ["paris", "munich-de"], ["paris", "ko-ln-de"], ["berlin", "warsaw-pl"],
      ["berlin", "munich-de"], ["barcelona", "valencia-es"],
      ["vienna-at", "zagreb-hr"], ["budapest-hu", "bucharest-ro"],
    ]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const trains = getConnections(from, to).filter((edge) => edge.mode === "train");
        expect(trains, `${from} to ${to}`).toHaveLength(1);
        expect(trains[0].sourceUrl).toMatch(/^https:\/\//);
        expect(trains[0].costUsd).toBeGreaterThan(0);
        expect(trains[0].durationMinutes).toBeGreaterThan(0);
        expect(validateMove(from, to, "train", [from], 0).valid).toBe(true);
        const help = getAvailableHelpDestinations(from, HELP_MODES, [from], 0, "honolulu", 0);
        expect(help.find((item) => item.city.id === to)?.modes).toContain("train");
      }
    }
    const parisBerlin = getConnections("paris", "berlin").find((edge) => edge.mode === "train")!;
    expect(parisBerlin.evidence).toContain("Direct Paris–Berlin ICE");
    expect(parisBerlin.durationMinutes).toBe(470);
    const sweden = getConnections("copenhagen-dk", "stockholm-se").find((edge) => edge.mode === "train")!;
    expect(sweden.evidence).toContain("change at Malmö");
  });

  it("connects Mbuji-Mayi to Kinshasa and Lubumbashi by road and air", () => {
    for (const [from, to] of [["kinshasa-cd", "mbuji-mayi-cd"], ["mbuji-mayi-cd", "kinshasa-cd"], ["lubumbashi-cd", "mbuji-mayi-cd"], ["mbuji-mayi-cd", "lubumbashi-cd"]]) {
      for (const mode of ["fly", "bus", "walk"] as const) {
        const edge = getConnections(from, to).find((connection) => connection.mode === mode && !connection.segments);
        expect(edge, `${from} to ${to} by ${mode}`).toBeDefined();
        expect(validateMove(from, to, mode, [from], 0).valid).toBe(true);
        if (mode !== "fly") {
          expect(edge!.evidence).toContain("not independently verified");
          expect(edge!.showRouteInHelp).toBe(true);
          expect(edge!.route.length).toBeGreaterThan(1);
        }
      }
    }
    for (const origin of ["johannesburg-za", "nairobi-ke", "kinshasa-cd"]) {
      const flightToLubumbashi = getConnections(origin, "lubumbashi-cd").find((edge) => edge.mode === "fly");
      expect(flightToLubumbashi?.sourceUrl, origin).toMatch(/^https:\/\//);
      expect(validateMove(origin, "lubumbashi-cd", "fly", [origin], 0).valid).toBe(true);
    }
    const flight = getConnections("lubumbashi-cd", "mbuji-mayi-cd").find((edge) => edge.mode === "fly")!;
    expect(flight.sourceUrl).toBe("https://www.flightsfrom.com/FBM-MJM");
    expect(flight.durationMinutes).toBe(200);
    const bus = getConnections("kinshasa-cd", "lubumbashi-cd").find((edge) => edge.mode === "bus");
    expect(bus).toBeDefined();
    expect(expandConnection(bus!).map((edge) => edge.destination)).toEqual(["mbuji-mayi-cd", "lubumbashi-cd"]);
  });

  it("offers additional European hub flights to Africa with independently sourced return services", () => {
    for (const [origin, destination, forwardAirports, returnAirports] of [
      ["lisbon", "luanda-ao", "LIS-NBJ", "NBJ-LIS"],
      ["lisbon", "maputo-mz", "LIS-MPM", "MPM-LIS"],
      ["brussels", "kinshasa-cd", "BRU-FIH", "FIH-BRU"],
      ["brussels", "kigali-rw", "BRU-KGL", "KGL-BRU"],
      ["frankfurt-am-main-de", "addis-ababa-et", "FRA-ADD", "ADD-FRA"],
      ["amsterdam", "nairobi-ke", "AMS-NBO", "NBO-AMS"],
      ["rome", "cairo-eg", "FCO-CAI", "CAI-FCO"],
      ["milan", "dakar-sn", "MXP-DSS", "DSS-MXP"],
      ["istanbul", "tunis-tn", "IST-TUN", "TUN-IST"],
    ]) {
      for (const [from, to, pair] of [[origin, destination, forwardAirports], [destination, origin, returnAirports]]) {
        const flights = getConnections(from, to).filter((edge) => edge.mode === "fly");
        expect(flights, `${from} to ${to}`).toHaveLength(1);
        expect(flights[0].sourceUrl).toBe(`https://www.flightsfrom.com/${pair}`);
        expect(flights[0].costUsd).toBeGreaterThan(0);
        expect(flights[0].durationMinutes).toBeGreaterThan(120);
        expect(validateMove(from, to, "fly", [from], 0).valid).toBe(true);
      }
    }
    const outbound = getConnections("brussels", "kigali-rw").find((edge) => edge.mode === "fly")!;
    const inbound = getConnections("kigali-rw", "brussels").find((edge) => edge.mode === "fly")!;
    expect(inbound.durationMinutes).toBeGreaterThan(outbound.durationMinutes);
    expect(getConnections("lisbon", "luanda-ao").find((edge) => edge.mode === "fly")?.evidence).toContain("airport-to-city transfer");
    expect(getConnections("milan", "dakar-sn").find((edge) => edge.mode === "fly")?.evidence).toContain("airport-to-city transfer");
  });

  it("connects UK, French and Spanish cities to African destinations by air", () => {
    for (const [origin, destination, airportPair] of [
      ["london", "lagos-ng", "LHR-LOS"],
      ["london", "nairobi-ke", "LHR-NBO"],
      ["birmingham-gb", "marrakesh-ma", "BHX-RAK"],
      ["paris", "abidjan-ci", "CDG-ABJ"],
      ["lyon", "algiers-dz", "LYS-ALG"],
      ["marseille-fr", "tunis-tn", "MRS-TUN"],
      ["madrid", "dakar-sn", "MAD-DSS"],
      ["barcelona", "casablanca-ma", "BCN-CMN"],
      ["sevilla-es", "marrakesh-ma", "SVQ-RAK"],
    ]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const flights = getConnections(from, to).filter((edge) => edge.mode === "fly");
        expect(flights, `${from} to ${to}`).toHaveLength(1);
        expect(flights[0].sourceUrl).toBe(`https://www.flightsfrom.com/${airportPair}`);
        expect(flights[0].durationMinutes).toBeGreaterThan(120);
        expect(flights[0].costUsd).toBeGreaterThan(0);
        expect(validateMove(from, to, "fly", [from], 0).valid).toBe(true);
      }
    }
    expect(getConnections("madrid", "dakar-sn").find((edge) => edge.mode === "fly")?.evidence).toContain("airport-to-city transfer");
  });

  it("offers sourced European trains, coaches and regional flights in both directions", () => {
    for (const [origin, destination, mode] of [
      ["berlin", "prague-cz", "train"],
      ["vienna-at", "budapest-hu", "train"],
      ["naples-it", "palermo-it", "train"],
      ["madrid", "valencia-es", "bus"],
      ["zagreb-hr", "sarajevo-ba", "bus"],
      ["vienna-at", "sarajevo-ba", "fly"],
      ["prague-cz", "krako-w-pl", "fly"],
    ] as const) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const services = getConnections(from, to).filter((edge) => edge.mode === mode && !edge.segments);
        expect(services, `${from} to ${to}`).toHaveLength(1);
        expect(services[0].sourceUrl).toMatch(/^https:\/\//);
        expect(services[0].durationMinutes).toBeGreaterThan(0);
        expect(services[0].costUsd).toBeGreaterThan(0);
      }
    }
  });

  it("counts intermediate cities on European coach journeys", () => {
    for (const [from, to, stops] of [
      ["madrid", "barcelona", ["zaragoza-es", "barcelona"]],
      ["paris", "marseille-fr", ["lyon", "marseille-fr"]],
      ["berlin", "vienna-at", ["prague-cz", "vienna-at"]],
    ] as const) {
      const bus = getConnections(from, to).find((edge) => edge.mode === "bus");
      expect(bus).toBeDefined();
      expect(expandConnection(bus!).map((edge) => edge.destination)).toEqual(stops);
    }
  });

  it("removes Queens from the map, search and transport network", () => {
    expect(getCity("queens-us")).toBeUndefined();
    expect(cities.some((city) => city.id === "queens-us")).toBe(false);
    expect(searchCities("Queens").some((city) => city.id === "queens-us")).toBe(false);
    expect(transportConnections.some((edge) => edge.origin === "queens-us" || edge.destination === "queens-us")).toBe(false);
    expect(normalizeSavedLegs([{ destination: "queens-us", mode: "bus" }], "new-york")).toEqual([]);
    expect(getCity("new-york")).toBeDefined();
  });

  it("omits overlapping metro stops without leaving them in itineraries", () => {
    const removed = new Set(["soweto-za", "ecatepec-de-morelos-mx", "callao-pe", "karaj-ir", "caloocan-city-ph", "santo-domingo-oeste-do", "boumerdas-dz", "omdurman-sd", "klang-my", "kampung-baru-subang-my", "zarqa-jo", "matola-mz", "yokohama-jp", "incheon-kr", "sharjah-ae", "tainan-tw", "rotterdam-nl", "maracay-ve", "nottingham-gb", "sheffield-gb", "takeo-kh", "haiphong-vn"]);
    for (const id of removed) expect(getCity(id)).toBeUndefined();
    for (const edge of transportConnections) {
      for (const step of expandConnection(edge)) {
        expect(removed.has(step.origin)).toBe(false);
        expect(removed.has(step.destination)).toBe(false);
      }
    }
    for (const id of ["johannesburg-za", "mexico-city-mx", "lima-pe", "athens", "piraeus", "dover", "calais", "fort-lauderdale-port"]) expect(getCity(id)).toBeDefined();
  });

  it("exposes only cities that can reach every other city within the leg limit", () => {
    const cityIds = new Set(cities.map((city) => city.id));
    for (const connection of transportConnections) {
      expect(cityIds.has(connection.origin)).toBe(true);
      expect(cityIds.has(connection.destination)).toBe(true);
    }
    for (const origin of cities) {
      const distance = new Map([[origin.id, 0]]);
      const queue = [origin.id];
      for (let index = 0; index < queue.length; index += 1) {
        const current = queue[index];
        const steps = distance.get(current)!;
        if (steps >= MAX_LEGS) continue;
        for (const edge of getOutgoingConnections(current)) {
          if (distance.has(edge.destination)) continue;
          distance.set(edge.destination, steps + 1);
          queue.push(edge.destination);
        }
      }
      expect(distance.size, origin.id).toBe(cities.length);
    }
    expect(getCity("kyiv-ua")).toBeDefined();
  });

  it("adds reviewed services and labels estimated regional road connections", () => {
    for (const [origin, destination, mode] of [
      ["dubai-ae", "asmara-er", "fly"],
      ["kinshasa-cd", "mbuji-mayi-cd", "fly"],
      ["stockholm-se", "helsinki-fi", "boat"],
    ]) {
      const forward = getConnections(origin, destination).find((edge) => edge.mode === mode);
      const reverse = getConnections(destination, origin).find((edge) => edge.mode === mode);
      expect(forward?.sourceUrl).toMatch(/^https:\/\//);
      expect(reverse?.sourceUrl).toBe(forward?.sourceUrl);
    }
    const road = getConnections("tashkent-uz", "bishkek-kg").find((edge) => edge.mode === "bus");
    expect(road?.evidence).toContain("not independently verified");
    expect(getConnections("bishkek-kg", "tashkent-uz").some((edge) => edge.mode === "bus")).toBe(true);
  });

  it("migrates legacy saved legs back to canonical multipart route geometry", () => {
    const legacyLegs = [{
      origin: "athens",
      destination: "istanbul",
      mode: "fly",
      route: [[37.9838, 23.7275], [39.4, 25.9], [41.0082, 28.9784]],
    }];
    const normalized = normalizeSavedLegs(legacyLegs, "athens");
    const canonical = getConnections("athens", "istanbul").find((connection) => connection.mode === "fly");
    expect(normalized).toHaveLength(1);
    expect(normalized[0]).toEqual(canonical);
    expect(normalized[0].route[0][0][0]).toBeCloseTo(37.9838);
    expect(normalized[0].route[0][0][1]).toBeCloseTo(23.7275);
  });

  it("migrates saved driving legs to bus fares and estimates", () => {
    const [leg] = normalizeSavedLegs([{ destination: "paris", mode: "drive" }], "london");
    expect(leg).toEqual(getConnections("london", "paris").find((edge) => edge.mode === "bus"));
    expect(leg.costUsd).toBe(70);
    expect(leg.durationMinutes).toBe(510);
    expect(leg.sourceUrl).toContain("flixbus.com");
    expect(transportConnections.every((edge) => edge.mode !== ("drive" as string))).toBe(true);
  });

  it("keeps every curated route drawable on the map", () => {
    const pacificFlight = getConnections("new-york", "tokyo").find((connection) => connection.mode === "fly");
    expect(pacificFlight?.route).toHaveLength(2);
  });

  it("requires a land trip to the documented port before crossing by ferry", () => {
    expect(validateMove("london", "dover", "bus", ["london"], 0).valid).toBe(true);
    expect(validateMove("holyhead", "dublin", "boat", ["london", "holyhead"], 1).valid).toBe(true);
    expect(validateMove("dover", "calais", "boat", ["london", "dover"], 1).valid).toBe(true);
    expect(getConnections("london", "dover").find((edge) => edge.mode === "train")?.sourceUrl).toContain("southeasternrailway.co.uk");
    expect(getConnections("dover", "calais").find((edge) => edge.mode === "boat")?.sourceUrl).toContain("poferries.com");
    expect(validateMove("london", "calais", "boat", ["london"], 0)).toEqual({ valid: false, reason: "unavailable-connection" });
    expect(validateMove("london", "new-york", "walk", ["london"], 0)).toEqual({ valid: false, reason: "unavailable-connection" });
    expect(validateMove("london", "calais", "bus", ["london"], 0).valid).toBe(true);
  });

  it("offers direct train and Channel Tunnel driving connections between Paris and London", () => {
    for (const [origin, destination] of [["paris", "london"], ["london", "paris"]]) {
      expect([...new Set(getConnections(origin, destination).map((connection) => connection.mode))].sort()).toEqual(["bus", "fly", "train"]);
      expect(validateMove(origin, destination, "bus", [origin], 0).valid).toBe(true);
      expect(validateMove(origin, destination, "train", [origin], 0).valid).toBe(true);
      expect(validateMove(origin, destination, "walk", [origin], 0)).toEqual({ valid: false, reason: "unavailable-connection" });
    }
  });

  it("keeps representative cities and established rail connections available", () => {
    for (const city of cities.filter((candidate) => ["Buenos Aires", "Tokyo", "Sydney", "Johannesburg", "Santiago"].includes(candidate.name))) {
      expect(city.id).toBeTruthy();
    }
    for (const [origin, destination] of [["london", "brussels"], ["paris", "brussels"], ["new-york", "boston"], ["tokyo", "osaka"], ["auckland", "wellington"]]) {
      expect(getConnections(origin, destination).some((connection) => connection.mode === "train"), `${origin} -> ${destination}`).toBe(true);
    }
    expect(validateMove("boston", "new-york", "walk", ["boston"], 0).valid).toBe(true);
  });

  it("allows revisiting cities while enforcing the twenty-leg limit", () => {
    expect(validateMove("paris", "brussels", "bus", ["paris", "brussels", "paris"], 2).valid).toBe(true);
    expect(validateMove("paris", "paris", "bus", ["paris"], 0)).toEqual({ valid: false, reason: "same-city" });
    expect(MAX_LEGS).toBe(20);
    expect(validateMove("paris", "brussels", "bus", ["paris"], 19).valid).toBe(true);
    expect(validateMove("paris", "brussels", "bus", ["paris"], 20)).toEqual({ valid: false, reason: "leg-limit" });
  });

  it("restores repeat visits and expanded bus stops without losing history", () => {
    const saved = [
      { destination: "paris", mode: "train" },
      { destination: "london", mode: "train" },
      { destination: "paris", mode: "train" },
      { destination: "milan", mode: "bus" },
    ];
    const restored = normalizeSavedLegs(saved, "london");
    expect(restored.map((leg) => leg.destination)).toEqual(["paris", "london", "paris", "lyon", "milan"]);
    expect(normalizeSavedLegs(saved, "london", 4)).toHaveLength(3);
    expect(restored.reduce((sum, leg) => sum + leg.costUsd, 0)).toBeGreaterThan(0);
    expect(canCompleteWithMinimum("honolulu", "boston", 4, 4)).toBe(true);
  });

  it("restores journeys with more than six saved legs", () => {
    const saved = [
      { destination: "paris", mode: "train" }, { destination: "brussels", mode: "train" },
      { destination: "amsterdam", mode: "train" }, { destination: "berlin", mode: "train" },
      { destination: "istanbul", mode: "fly" }, { destination: "athens", mode: "fly" },
      { destination: "piraeus", mode: "train" }, { destination: "santorini", mode: "boat" },
    ];
    expect(normalizeSavedLegs(saved, "london")).toHaveLength(8);
  });

  it("enumerates only loop-free journeys within the leg cap", () => {
    const routes = enumerateJourneys("rome", "santorini", 3);
    expect(routes.length).toBeGreaterThan(0);
    expect(routes.every((journey) => journey.legs.length <= 3)).toBe(true);
    expect(routes.every((journey) => new Set(journey.legs.map((leg) => leg.origin)).size === journey.legs.length)).toBe(true);
  });

  it("keeps only nondominated journeys in the benchmark frontier", () => {
    const allRoutes = enumerateJourneys("paris", "amsterdam", 2);
    const frontier = enumerateParetoJourneys("paris", "amsterdam", 2);
    expect(frontier.length).toBeGreaterThan(0);
    for (const journey of frontier) {
      expect(allRoutes.some((route) => route.costUsd === journey.costUsd && route.durationMinutes === journey.durationMinutes)).toBe(true);
      expect(frontier.every((other) => other === journey || other.costUsd > journey.costUsd || other.durationMinutes > journey.durationMinutes)).toBe(true);
    }
  });

  it("matches exhaustive scoring after adding inferred land routes", () => {
    for (const [origin, destination] of [["london", "rome"], ["calais", "amsterdam"], ["new-york", "chicago"]]) {
      const all = enumerateJourneys(origin, destination, 3);
      const nondominated = all.filter((candidate) => !all.some((other) =>
        other.costUsd <= candidate.costUsd && other.durationMinutes <= candidate.durationMinutes &&
        (other.costUsd < candidate.costUsd || other.durationMinutes < candidate.durationMinutes)));
      const key = (cost: number, duration: number) => `${cost}|${duration}`;
      const expected = new Set(nondominated.map((journey) => key(journey.costUsd, journey.durationMinutes)));
      const actual = new Set(enumerateParetoJourneys(origin, destination, 3).map((journey) => key(journey.costUsd, journey.durationMinutes)));
      expect(actual, `${origin} → ${destination}`).toEqual(expected);
    }
  });

  it("detects when visited cities or the remaining leg cap make arrival impossible", () => {
    expect(canCompleteJourney("brussels", "amsterdam", 2, ["paris"])).toBe(true);
    expect(canCompleteJourney("honolulu", "new-york", 4, ["los-angeles", "san-francisco", "tokyo"])).toBe(false);
    expect(canCompleteJourney("paris", "rome", 0)).toBe(false);
  });

  it("allows returning through visited cities and recognizes arrival even on the final leg", () => {
    const path = ["new-york", "los-angeles", "san-francisco", "tokyo", "honolulu"];
    const legs = path.slice(1).map((destination, index) => getConnections(path[index], destination).find((edge) => edge.mode === "fly")!);
    expect(legs.every(Boolean)).toBe(true);
    expect(getJourneyStatus("new-york", "boston", legs)).toBe("in-progress");
    expect(getJourneyStatus("new-york", "boston", legs.slice(0, -1))).toBe("in-progress");
    expect(getJourneyStatus("new-york", "honolulu", legs)).toBe("arrived");
    const capped = Array.from({ length: MAX_LEGS }, () => legs[0]);
    expect(getJourneyStatus("new-york", "boston", capped)).toBe("leg-limit");
    expect(getJourneyStatus("new-york", "los-angeles", capped)).toBe("arrived");
  });

  it("adds international hub flights with sources and reverse connections", () => {
    for (const [origin, destination] of [["madrid", "bogota-co"], ["madrid", "tokyo"], ["dubai-ae", "toronto-ca"], ["dubai-ae", "sa-o-paulo-br"], ["dubai-ae", "jakarta-id"]]) {
      const outbound = getConnections(origin, destination).find((edge) => edge.mode === "fly");
      const inbound = getConnections(destination, origin).find((edge) => edge.mode === "fly");
      expect(outbound?.sourceUrl, `${origin}–${destination}`).toMatch(/^https:\/\//);
      expect(outbound?.evidence).toContain("estimates");
      expect(inbound?.sourceUrl).toBe(outbound?.sourceUrl);
    }
  });

  it("connects Tel Aviv and Jerusalem and adds Riyadh and Tel Aviv flights", () => {
    expect(getCity("tel-aviv-il")?.name).toBe("Tel Aviv");
    for (const [origin, destination] of [["tel-aviv-il", "jerusalem-il"], ["jerusalem-il", "tel-aviv-il"]]) {
      const options = getConnections(origin, destination);
      expect(options.map((edge) => edge.mode)).toEqual(expect.arrayContaining(["bus", "train", "walk"]));
      expect(options.find((edge) => edge.mode === "bus")?.sourceUrl).toBe("https://visit.tel-aviv.gov.il/move/jerusalem");
      expect(validateMove(origin, destination, "bus", [origin], 0).valid).toBe(true);
    }
    for (const [origin, destination, pair] of [
      ["riyadh-sa", "jeddah-sa", "RUH-JED"], ["riyadh-sa", "dubai-ae", "RUH-DXB"],
      ["riyadh-sa", "london", "RUH-LHR"], ["riyadh-sa", "new-york", "RUH-JFK"],
      ["tel-aviv-il", "athens", "TLV-ATH"], ["tel-aviv-il", "rome", "TLV-FCO"],
      ["tel-aviv-il", "paris", "TLV-CDG"], ["tel-aviv-il", "new-york", "TLV-JFK"],
      ["tel-aviv-il", "dubai-ae", "TLV-DXB"],
      ["tel-aviv-il", "bangkok-th", "TLV-BKK"],
    ]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const flights = getConnections(from, to).filter((edge) => edge.mode === "fly");
        expect(flights).toHaveLength(1);
        expect(flights[0].sourceUrl).toBe(`https://www.flightsfrom.com/${pair}`);
        expect(flights[0].costUsd).toBeGreaterThan(0);
        expect(validateMove(from, to, "fly", [from], 0).valid).toBe(true);
      }
    }
    expect(getConnections("riyadh-sa", "tel-aviv-il").some((edge) => edge.mode === "fly")).toBe(false);
  });

  it("offers Houston–New York flights in both directions", () => {
    for (const [origin, destination] of [["houston-us", "new-york"], ["new-york", "houston-us"]]) {
      const flight = getConnections(origin, destination).find((edge) => edge.mode === "fly");
      expect(flight?.sourceUrl).toBe("https://www.flightsfrom.com/IAH-EWR");
      expect(flight?.costUsd).toBeGreaterThan(0);
      expect(validateMove(origin, destination, "fly", [origin], 0).valid).toBe(true);
    }
  });

  it("adds sourced nonstop flights across the Americas in both directions", () => {
    for (const [origin, destination] of [
      ["miami", "bogota-co"], ["miami", "medelli-n-co"], ["miami", "guayaquil-ec"], ["miami", "lima-pe"], ["miami", "sa-o-paulo-br"], ["miami", "buenos-aires-ar"], ["miami", "santiago-cl"],
      ["new-york", "bogota-co"], ["new-york", "lima-pe"], ["new-york", "sa-o-paulo-br"], ["chicago", "bogota-co"], ["houston-us", "bogota-co"], ["houston-us", "lima-pe"], ["los-angeles", "lima-pe"],
      ["toronto-ca", "bogota-co"], ["toronto-ca", "lima-pe"], ["mexico-city-mx", "bogota-co"], ["mexico-city-mx", "lima-pe"], ["mexico-city-mx", "sa-o-paulo-br"], ["guatemala-city-gt", "bogota-co"],
      ["miami", "guatemala-city-gt"], ["miami", "managua-ni"], ["panama-city-pa", "bogota-co"], ["panama-city-pa", "medelli-n-co"], ["panama-city-pa", "quito-ec"], ["panama-city-pa", "lima-pe"], ["panama-city-pa", "sa-o-paulo-br"], ["panama-city-pa", "buenos-aires-ar"], ["panama-city-pa", "santiago-cl"], ["panama-city-pa", "miami"], ["panama-city-pa", "guatemala-city-gt"], ["panama-city-pa", "managua-ni"], ["panama-city-pa", "mexico-city-mx"], ["panama-city-pa", "new-york"], ["panama-city-pa", "houston-us"],
    ]) {
      const outbound = getConnections(origin, destination).filter((edge) => edge.mode === "fly");
      const inbound = getConnections(destination, origin).filter((edge) => edge.mode === "fly");
      expect(outbound, `${origin} → ${destination}`).toHaveLength(1);
      expect(inbound).toHaveLength(1);
      expect(outbound[0].sourceUrl).toMatch(/^https:\/\/www\.flightsfrom\.com\//);
      expect(inbound[0].sourceUrl).toBe(outbound[0].sourceUrl);
      expect(outbound[0].costUsd).toBeGreaterThan(0);
      expect(outbound[0].durationMinutes).toBeGreaterThan(120);
      expect(validateMove(origin, destination, "fly", [origin], 0).valid).toBe(true);
    }
  });

  it("connects Panama to Central America without inventing a road through the Darién Gap", () => {
    expect(getCity("panama-city-pa")?.name).toBe("Panama City");
    for (const [origin, destination] of [["managua-ni", "panama-city-pa"], ["panama-city-pa", "managua-ni"]]) {
      const modes = getConnections(origin, destination);
      expect(modes.map((edge) => edge.mode)).toEqual(expect.arrayContaining(["bus", "walk", "fly"]));
      expect(modes.find((edge) => edge.mode === "bus")?.evidence).toContain("San José");
    }
    expect(getConnections("panama-city-pa", "bogota-co").some((edge) => edge.mode === "walk" || edge.mode === "bus")).toBe(false);
  });

  it("connects Central American cities to major hubs and the Caribbean", () => {
    for (const [origin, destination, pair] of [
      ["guatemala-city-gt", "houston-us", "GUA-IAH"], ["guatemala-city-gt", "managua-ni", "GUA-MGA"],
      ["managua-ni", "mexico-city-mx", "MGA-MEX"], ["tegucigalpa-hn", "panama-city-pa", "XPL-PTY"],
      ["tegucigalpa-hn", "madrid", "XPL-MAD"], ["panama-city-pa", "santo-domingo-do", "PTY-SDQ"],
      ["panama-city-pa", "san-juan-port", "PTY-SJU"], ["panama-city-pa", "los-angeles", "PTY-LAX"],
    ]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const flights = getConnections(from, to).filter((edge) => edge.mode === "fly");
        expect(flights).toHaveLength(1);
        expect(flights[0].sourceUrl).toBe(`https://www.flightsfrom.com/${pair}`);
        expect(validateMove(from, to, "fly", [from], 0).valid).toBe(true);
      }
    }
    const honduras = getConnections("tegucigalpa-hn", "panama-city-pa").find((edge) => edge.mode === "fly");
    expect(honduras?.evidence).toContain("ground transfer");
    expect(honduras?.durationMinutes).toBeGreaterThan(300);
  });

  it("connects Mexico City to North American airports in both directions", () => {
    for (const [destination, airport] of [
      ["guadalajara-mx", "GDL"], ["new-york", "JFK"], ["boston", "BOS"], ["philadelphia-us", "PHL"],
      ["chicago", "ORD"], ["miami", "MIA"], ["houston-us", "IAH"], ["phoenix-us", "PHX"],
      ["los-angeles", "LAX"], ["san-francisco", "SFO"], ["toronto-ca", "YYZ"],
      ["montre-al-ca", "YUL"], ["calgary-ca", "YYC"],
    ]) {
      for (const [from, to] of [["mexico-city-mx", destination], [destination, "mexico-city-mx"]]) {
        const flights = getConnections(from, to).filter((edge) => edge.mode === "fly");
        expect(flights).toHaveLength(1);
        expect(flights[0].sourceUrl).toBe(`https://www.flightsfrom.com/MEX-${airport}`);
        expect(flights[0].costUsd).toBeGreaterThan(0);
        expect(validateMove(from, to, "fly", [from], 0).valid).toBe(true);
      }
    }
  });

  it("offers Los Angeles flights to European hubs in both directions", () => {
    for (const destination of ["london", "paris", "amsterdam", "rome", "frankfurt-am-main-de", "munich-de", "dublin", "madrid"]) {
      const outgoing = getConnections("los-angeles", destination).find((edge) => edge.mode === "fly");
      const returning = getConnections(destination, "los-angeles").find((edge) => edge.mode === "fly");
      expect(outgoing?.sourceUrl, destination).toMatch(/^https:\/\//);
      expect(returning?.sourceUrl, destination).toBe(outgoing?.sourceUrl);
      expect(validateMove("los-angeles", destination, "fly", ["los-angeles"], 0).valid, destination).toBe(true);
      expect(outgoing?.evidence).toContain("estimate");
    }
  });

  it("connects African cities with documented rail and road corridors", () => {
    for (const [origin, destination, mode] of [
      ["nairobi-ke", "mombasa-ke", "train"],
      ["lagos-ng", "ibadan-ng", "train"],
      ["casablanca-ma", "marrakesh-ma", "train"],
      ["douala-cm", "yaounde-cm", "train"],
    ]) {
      const forward = getConnections(origin, destination).find((edge) => edge.mode === mode);
      const reverse = getConnections(destination, origin).find((edge) => edge.mode === mode);
      expect(forward?.sourceUrl, `${origin}–${destination}`).toMatch(/^https:\/\//);
      expect(reverse?.sourceUrl).toBe(forward?.sourceUrl);
      expect(forward?.evidence).toContain("estimate");
    }
    expect(getConnections("johannesburg-za", "cape-town-za").find((edge) => edge.mode === "bus")?.sourceUrl).toContain("intercape.co.za");
    const walk = getConnections("cairo-eg", "alexandria-eg").find((edge) => edge.mode === "walk");
    expect(walk?.costUsd).toBe(0);
    expect(walk?.evidence).toContain("not independently verified");
    expect(getConnections("rabat-ma", "marrakesh-ma").find((edge) => edge.mode === "walk")?.evidence).toContain("via Casablanca");
    expect(getConnections("casablanca-ma", "algiers-dz").some((edge) => edge.mode === "bus" || edge.mode === "walk")).toBe(false);
    expect(getConnections("kinshasa-cd", "brazzaville-cg").some((edge) => edge.mode === "bus" || edge.mode === "walk")).toBe(false);
    expect(getConnections("johannesburg-za", "durban-za").some((edge) => edge.mode === "train")).toBe(false);
  });

  it("adds documented regional services across South America and Africa", () => {
    for (const [origin, destination, mode] of [
      ["bogota-co", "medelli-n-co", "fly"],
      ["lima-pe", "arequipa-pe", "fly"],
      ["santa-cruz-de-la-sierra-bo", "la-paz-bo", "fly"],
      ["nairobi-ke", "kampala-ug", "fly"],
      ["johannesburg-za", "durban-za", "fly"],
      ["accra-gh", "kumasi-gh", "fly"],
      ["nairobi-ke", "kampala-ug", "bus"],
      ["harare-zw", "lusaka-zm", "bus"],
      ["algiers-dz", "te-bessa-dz", "train"],
    ] as const) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const options = getConnections(from, to).filter((edge) => edge.mode === mode && !edge.segments);
        expect(options, `${from} to ${to}`).toHaveLength(1);
        expect(options[0].sourceUrl).toMatch(/^https:\/\//);
        expect(options[0].costUsd).toBeGreaterThan(0);
        expect(options[0].durationMinutes).toBeGreaterThan(0);
      }
    }
    const east = getConnections("addis-ababa-et", "djibouti-dj").find((edge) => edge.mode === "train");
    const west = getConnections("djibouti-dj", "addis-ababa-et").find((edge) => edge.mode === "train");
    expect(east?.evidence).toContain("change");
    expect(east!.durationMinutes).toBeGreaterThan(west!.durationMinutes);
    const argentinaBus = getConnections("buenos-aires-ar", "co-rdoba-ar").find((edge) => edge.mode === "bus");
    expect(expandConnection(argentinaBus!).map((edge) => edge.destination)).toEqual(["rosario-ar", "co-rdoba-ar"]);
  });

  it("offers sourced Southeast Asian and North American passenger services in both directions", () => {
    for (const [origin, destination, mode] of [
      ["bangkok-th", "phnom-penh-kh", "fly"],
      ["hanoi-vn", "da-nang-vn", "fly"],
      ["yangon-mm", "mandalay-mm", "train"],
      ["kuala-lumpur-my", "kota-bharu-my", "train"],
      ["ottawa-ca", "montre-al-ca", "train"],
      ["new-york", "toronto-ca", "train"],
      ["phoenix-us", "los-angeles", "fly"],
      ["calgary-ca", "chicago", "fly"],
      ["los-angeles", "phoenix-us", "bus"],
      ["montre-al-ca", "ottawa-ca", "bus"],
    ] as const) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const services = getConnections(from, to).filter((edge) => edge.mode === mode && !edge.segments);
        expect(services, `${from} to ${to}`).toHaveLength(1);
        expect(services[0].sourceUrl).toMatch(/^https:\/\//);
        expect(services[0].costUsd).toBeGreaterThan(0);
        expect(services[0].durationMinutes).toBeGreaterThan(0);
      }
    }
    const californiaTrain = getConnections("los-angeles", "san-francisco").find((edge) => edge.mode === "train");
    expect(californiaTrain?.evidence).toContain("connecting bus");
    // The Thailand–Cambodia land border is closed; their air link remains available.
    expect(getConnections("bangkok-th", "phnom-penh-kh").some((edge) => edge.mode === "bus" && !edge.segments)).toBe(false);
  });

  it("adds direct Asian hub and domestic flights in both directions", () => {
    for (const [origin, destination, airportPair] of [["bangkok-th", "hanoi-vn", "BKK-HAN"], ["kuala-lumpur-my", "kathmandu-np", "KUL-KTM"], ["hong-kong", "taipei-tw", "HKG-TPE"], ["tokyo", "busan-kr", "NRT-PUS"], ["seoul", "ho-chi-minh-city-vn", "ICN-SGN"], ["delhi-in", "mumbai-in", "DEL-BOM"], ["jakarta-id", "surabaya-id", "CGK-SUB"], ["ho-chi-minh-city-vn", "hanoi-vn", "SGN-HAN"], ["bangkok-th", "quezon-city-ph", "BKK-MNL"]]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const flights = getConnections(from, to).filter((edge) => edge.mode === "fly");
        expect(flights).toHaveLength(1);
        expect(flights[0].sourceUrl).toBe(`https://www.flightsfrom.com/${airportPair}`);
        expect(flights[0].costUsd).toBeGreaterThan(0);
        expect(flights[0].durationMinutes).toBeGreaterThan(120);
        expect(validateMove(from, to, "fly", [from], 0).valid).toBe(true);
      }
    }
    expect(getConnections("bangkok-th", "quezon-city-ph").find((edge) => edge.mode === "fly")?.evidence).toContain("Quezon City uses Manila airport");
  });

  it("adds Asian passenger rail, road and walking connections without crossing water or closed borders", () => {
    for (const [origin, destination] of [["seoul", "busan-kr"], ["beijing-cn", "tianjin-cn"], ["taipei-tw", "kaohsiung-tw"], ["delhi-in", "mumbai-in"], ["jakarta-id", "bandung-id"], ["tbilisi-ge", "yerevan-am"], ["dhaka-bd", "khulna-bd"], ["bangkok-th", "kuala-lumpur-my"]]) {
      const outbound = getConnections(origin, destination).find((edge) => edge.mode === "train");
      const inbound = getConnections(destination, origin).find((edge) => edge.mode === "train");
      expect(outbound?.sourceUrl, `${origin}–${destination}`).toMatch(/^https:\/\//);
      expect(inbound?.sourceUrl).toBe(outbound?.sourceUrl);
      expect(outbound?.durationMinutes).toBeGreaterThan(0);
    }
    expect(getConnections("singapore-sg", "kuala-lumpur-my").map((edge) => edge.mode)).toEqual(expect.arrayContaining(["bus", "train"]));
    expect(getConnections("singapore-sg", "kuala-lumpur-my").some((edge) => edge.mode === "walk")).toBe(false);
    expect(getConnections("seoul", "busan-kr").find((edge) => edge.mode === "train")?.costUsd).toBe(41);
    const walking = getConnections("seoul", "busan-kr").find((edge) => edge.mode === "walk");
    expect(walking?.evidence).toContain("not independently verified");
    expect(walking?.costUsd).toBe(0);
    expect(getConnections("tokyo", "seoul").some((edge) => edge.mode === "bus" || edge.mode === "walk")).toBe(false);
    const cambodiaCoach = getConnections("bangkok-th", "phnom-penh-kh").find((edge) => edge.mode === "bus");
    expect(cambodiaCoach?.segments?.map((edge) => edge.destination)).toEqual(["vientiane-la", "phnom-penh-kh"]);
    expect(getConnections("bangkok-th", "phnom-penh-kh").some((edge) => edge.mode === "walk")).toBe(false);
  });

  it("connects additional Asian bus corridors and pedestrian networks in both directions", () => {
    for (const [origin, destination] of [["phnom-penh-kh", "ho-chi-minh-city-vn"], ["almaty-kz", "bishkek-kg"], ["lahore-pk", "faisalabad-pk"], ["kuala-lumpur-my", "kota-bharu-my"]]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const bus = getConnections(from, to).find((edge) => edge.mode === "bus");
        expect(bus?.sourceUrl, `${from} -> ${to}`).toMatch(/^https:\/\//);
        expect(bus?.costUsd).toBeGreaterThan(0);
        expect(validateMove(from, to, "bus", [from], 0).valid).toBe(true);
      }
    }
    for (const [origin, destination] of [["lahore-pk", "faisalabad-pk"], ["dhaka-bd", "ra-jsha-hi-bd"], ["taichung-tw", "kaohsiung-tw"], ["tehran-ir", "isfahan-ir"], ["ankara-tr", "adana-tr"]]) {
      const walk = getConnections(origin, destination).find((edge) => edge.mode === "walk");
      expect(walk, `${origin} -> ${destination}`).toBeDefined();
      expect(walk?.costUsd).toBe(0);
      expect(walk?.evidence).toContain("not independently verified");
      expect(validateMove(destination, origin, "walk", [destination], 0).valid).toBe(true);
    }
    expect(getConnections("phnom-penh-kh", "ho-chi-minh-city-vn").some((edge) => edge.mode === "walk")).toBe(true);
    expect(getConnections("tokyo", "sapporo-jp").some((edge) => edge.mode === "bus" || edge.mode === "walk")).toBe(false);
  });

  it("connects selected Asian pedestrian border crossings in both directions", () => {
    for (const [origin, destination, checkpoint] of [["almaty-kz", "bishkek-kg", [42.875, 74.606]], ["delhi-in", "kathmandu-np", [27.47, 83.455]], ["bangkok-th", "kuala-lumpur-my", [6.66, 100.32]], ["hanoi-vn", "guangzhou-cn", [22.51, 103.96]]] as const) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const walk = getConnections(from, to).find((edge) => edge.mode === "walk");
        expect(walk?.costUsd).toBe(0);
        expect(walk?.sourceUrl).toMatch(/^https:\/\//);
        expect(walk?.evidence).toContain("Full pedestrian route");
        expect(walk?.route.some((segment) => segment.some((point) => Math.abs(point[0] - checkpoint[0]) < 0.00001 && Math.abs(point[1] - checkpoint[1]) < 0.00001))).toBe(true);
      }
    }
    expect(getConnections("hanoi-vn", "shanghai-cn").some((edge) => edge.mode === "walk")).toBe(true);
    expect(getConnections("singapore-sg", "bangkok-th").some((edge) => edge.mode === "walk")).toBe(false);
    expect(getConnections("bangkok-th", "phnom-penh-kh").some((edge) => edge.mode === "walk")).toBe(false);
  });

  it("keeps Ho Chi Minh City connections usable and follows the Vietnam land corridor", () => {
    const saigon = "ho-chi-minh-city-vn";
    for (const [destination, modes] of [["da-nang-vn", ["walk", "bus", "train", "fly"]], ["hanoi-vn", ["walk", "bus", "train", "fly"]], ["phnom-penh-kh", ["walk", "bus", "fly"]]] as const) {
      for (const mode of modes) {
        for (const [from, to] of [[saigon, destination], [destination, saigon]]) {
          const result = validateMove(from, to, mode, [from], 0);
          expect(result.valid, `${from} to ${to} by ${mode}`).toBe(true);
        }
      }
      expect(getAvailableHelpDestinations(saigon, HELP_MODES, [saigon], 0, "london", 0).find((item) => item.city.id === destination)?.modes).toEqual(expect.arrayContaining([...modes]));
    }
    const bus = getConnections(saigon, "hanoi-vn").find((edge) => edge.mode === "bus")!;
    expect(expandConnection(bus).map((edge) => edge.destination)).toEqual(["da-nang-vn", "hanoi-vn"]);
    expect(bus.costUsd).toBe(54);
    expect(validateMove(saigon, "hanoi-vn", "bus", [saigon, "da-nang-vn", saigon], 2)).toMatchObject({ valid: true, legs: expandConnection(bus) });
    expect(validateMove(saigon, "hanoi-vn", "walk", [saigon, "da-nang-vn"], 1).valid).toBe(true);
    const walk = getConnections(saigon, "hanoi-vn").find((edge) => edge.mode === "walk")!;
    expect(walk.costUsd).toBe(0);
    expect(walk.showRouteInHelp).toBe(true);
    expect(getHelpLine(walk)).toEqual(walk.route);
    expect(walk.route.length).toBeGreaterThan(2);
    expect(getConnections(saigon, "phnom-penh-kh").find((edge) => edge.mode === "fly")?.sourceUrl).toBe("https://www.flightsfrom.com/SGN-KTI");
    for (const [destination, pair] of [["hong-kong", "SGN-HKG"], ["guangzhou-cn", "SGN-CAN"], ["shanghai-cn", "SGN-PVG"], ["beijing-cn", "SGN-PKX"], ["taipei-tw", "SGN-TPE"], ["jakarta-id", "SGN-CGK"], ["delhi-in", "SGN-DEL"], ["quezon-city-ph", "SGN-MNL"]]) {
      for (const [from, to] of [[saigon, destination], [destination, saigon]]) {
        const flight = getConnections(from, to).find((edge) => edge.mode === "fly");
        expect(flight?.sourceUrl).toBe(`https://www.flightsfrom.com/${pair}`);
        expect(validateMove(from, to, "fly", [from], 0).valid).toBe(true);
        const end = getHelpLine(flight!).at(-1)?.at(-1);
        expect(end?.[0]).toBeCloseTo(getCity(to)!.coordinates[0]);
        expect(end?.[1]).toBeCloseTo(getCity(to)!.coordinates[1]);
      }
    }
  });

  it("connects Vietnam, Laos, Cambodia and Thailand through Vientiane", () => {
    expect(getCity("vientiane-la")?.countryCode).toBe("LA");
    for (const [origin, destination, modes] of [
      ["vientiane-la", "bangkok-th", ["bus", "train", "fly"]],
      ["vientiane-la", "hanoi-vn", ["bus", "walk", "fly"]],
      ["vientiane-la", "da-nang-vn", ["bus"]],
      ["vientiane-la", "phnom-penh-kh", ["bus", "fly"]],
      ["vientiane-la", "ho-chi-minh-city-vn", ["bus", "walk", "fly"]],
    ] as const) {
      for (const mode of modes) for (const [from, to] of [[origin, destination], [destination, origin]]) {
        expect(validateMove(from, to, mode, [from], 0).valid, `${from} to ${to} by ${mode}`).toBe(true);
      }
    }
    const coach = getConnections("ho-chi-minh-city-vn", "bangkok-th").find((edge) => edge.mode === "bus")!;
    expect(expandConnection(coach).map((edge) => edge.destination)).toEqual(["phnom-penh-kh", "vientiane-la", "bangkok-th"]);
    expect(getConnections("vientiane-la", "bangkok-th").some((edge) => edge.mode === "walk")).toBe(false);
    expect(getConnections("vientiane-la", "phnom-penh-kh").find((edge) => edge.mode === "bus")?.evidence).toContain("transfer required");
  });

  it("connects South American cities with sourced coaches, walking estimates, and operating rail", () => {
    for (const [origin, destination] of [["mendoza-ar", "santiago-cl"], ["buenos-aires-ar", "montevideo-uy"], ["asuncio-n-py", "sa-o-paulo-br"], ["bogota-co", "medelli-n-co"], ["la-paz-bo", "lima-pe"], ["lima-pe", "quito-ec"], ["rosario-ar", "co-rdoba-ar"]]) {
      const outbound = getConnections(origin, destination).find((edge) => edge.mode === "bus");
      const inbound = getConnections(destination, origin).find((edge) => edge.mode === "bus");
      expect(outbound?.sourceUrl, `${origin} -> ${destination}`).toMatch(/^https:\/\//);
      expect(inbound?.sourceUrl).toBe(outbound?.sourceUrl);
      expect(outbound?.costUsd).toBeGreaterThan(0);
      expect(outbound?.durationMinutes).toBeGreaterThan(0);
    }
    const southAmericanCities = cities.filter((city) => city.region === "South America");
    for (const from of southAmericanCities) for (const to of southAmericanCities) {
      if (from.id !== to.id) expect(getConnections(from.id, to.id).some((edge) => edge.mode === "bus"), `${from.id} -> ${to.id}`).toBe(true);
    }
    const santiagoTrip = getConnections("santiago-cl", "buenos-aires-ar").find((edge) => edge.mode === "bus")!;
    expect(expandConnection(santiagoTrip).map((edge) => edge.destination)).toEqual(["mendoza-ar", "buenos-aires-ar"]);
    const walk = getConnections("bogota-co", "lima-pe").find((edge) => edge.mode === "walk")!;
    expect(expandConnection(walk)).toEqual([walk]);
    expect(walk.costUsd).toBe(0);
    expect(walk.evidence).toContain("not independently verified");
    expect(getConnections("santiago-cl", "mendoza-ar").some((edge) => edge.mode === "walk")).toBe(false);
    expect(getConnections("buenos-aires-ar", "rosario-ar").find((edge) => edge.mode === "train")?.sourceUrl).toContain("argentina.gob.ar");
    expect(getConnections("buenos-aires-ar", "co-rdoba-ar").some((edge) => edge.mode === "train")).toBe(false);
  });

  it("counts every mapped bus segment while a long walk remains one leg", () => {
    const bus = getConnections("paris", "milan").find((edge) => edge.mode === "bus")!;
    const steps = expandConnection(bus);
    expect(steps.map((step) => step.destination)).toEqual(["lyon", "milan"]);
    expect(validateMove("paris", "milan", "bus", ["paris"], 0)).toMatchObject({ valid: true, legs: steps });
    expect(validateMove("paris", "milan", "bus", ["paris", "lyon", "paris"], 2)).toMatchObject({ valid: true, legs: steps });
    expect(validateMove("paris", "milan", "bus", ["paris"], 19)).toEqual({ valid: false, reason: "leg-limit" });
    expect(validateMove("paris", "milan", "bus", ["paris"], 3, { destination: "milan", minimumLegs: 5 }).valid).toBe(true);
    expect(validateMove("paris", "milan", "bus", ["paris"], 2, { destination: "milan", minimumLegs: 5 })).toEqual({ valid: false, reason: "destination-too-early" });
    expect(validateMove("paris", "milan", "bus", ["paris"], 4, { destination: "lyon", minimumLegs: 5 })).toEqual({ valid: false, reason: "destination-passed" });
    expect(normalizeSavedLegs([bus], "paris")).toEqual(steps);
    const crossCountry = getConnections("new-york", "los-angeles").find((edge) => edge.mode === "bus")!;
    expect(expandConnection(crossCountry).map((step) => step.destination)).toEqual(["chicago", "los-angeles"]);
    const walk = getConnections("paris", "milan").find((edge) => edge.mode === "walk")!;
    expect(expandConnection(walk)).toEqual([walk]);
    expect(validateMove("paris", "milan", "walk", ["paris", "lyon"], 1).valid).toBe(true);
    expect(getConnections("london", "paris").some((edge) => edge.mode === "walk")).toBe(false);
    expect(getConnections("tokyo", "sapporo-jp").some((edge) => edge.mode === "walk")).toBe(false);
  });

  it("provides direct transport between Rome and Naples", () => {
    const connection = getConnections("rome", "naples-it").find((connection) => connection.mode === "train" || connection.mode === "fly");
    expect(connection).toBeDefined();
    expect(validateMove("rome", "naples-it", "train", ["rome"], 0).valid).toBe(true);
    expect(validateMove("rome", "naples-it", "walk", ["rome"], 0).valid).toBe(true);
  });

  it("keeps operator-backed Channel services sourced and walking durations positive", () => {
    for (const [origin, destination, mode] of [["holyhead", "dublin", "boat"], ["harwich", "hook-of-holland", "boat"], ["paris", "amsterdam", "train"]] as const) {
      const connection = getConnections(origin, destination).find((edge) => edge.mode === mode);
      expect(connection?.sourceUrl).toMatch(/^https:\/\//);
      expect(connection?.checkedOn).toBe("2026-12-24");
      expect(getConnections(destination, origin).find((edge) => edge.mode === mode)?.sourceUrl).toBe(connection?.sourceUrl);
    }
    for (const city of cities) {
      for (const edge of getOutgoingConnections(city.id)) expect(edge.durationMinutes, edge.id).toBeGreaterThan(0);
    }
  });

  it("limits the atlas and retains sourced connections across several regions", () => {
    expect(cities.length).toBeLessThanOrEqual(303);
    expect(new Set(cities.map((city) => city.id)).size).toBe(cities.length);
    for (const [origin, destination, mode] of [["new-york", "philadelphia-us", "train"], ["toronto-ca", "montre-al-ca", "train"], ["tokyo", "kyoto-jp", "train"], ["buenos-aires-ar", "montevideo-uy", "boat"], ["wellington", "picton", "boat"]] as const) {
      expect(getConnections(origin, destination).find((edge) => edge.mode === mode)?.sourceUrl).toMatch(/^https:\/\//);
    }
  });

  it("connects every listed contiguous US city by road and walking but not Honolulu", () => {
    const mainland = cities.filter((city) => city.countryCode === "US" && city.id !== "honolulu");
    for (const from of mainland) {
      for (const to of mainland) {
        if (from.id === to.id) continue;
        const modes = getConnections(from.id, to.id).map((edge) => edge.mode);
        expect(modes, `${from.id} to ${to.id}`).toContain("bus");
        expect(modes, `${from.id} to ${to.id}`).toContain("walk");
      }
      expect(getConnections(from.id, "honolulu").some((edge) => edge.mode === "walk" || edge.mode === "bus")).toBe(false);
    }
    expect(getConnections("houston-us", "los-angeles").find((edge) => edge.mode === "fly")?.sourceUrl).toContain("southwest.com");
    expect(getConnections("houston-us", "los-angeles").find((edge) => edge.mode === "train")?.sourceUrl).toContain("amtrak.com");
  });

  it("connects mainland North America and serves island ports without inventing a Cuba ferry", () => {
    const mainland = cities.filter((city) => ["US", "CA", "MX", "GT", "HN", "NI"].includes(city.countryCode) && city.id !== "honolulu");
    for (const from of mainland) {
      for (const to of mainland) {
        if (from.id !== to.id) expect(getConnections(from.id, to.id).some((edge) => edge.mode === "bus"), `${from.id} → ${to.id}`).toBe(true);
      }
    }
    expect(getConnections("calgary-ca", "toronto-ca").find((edge) => edge.mode === "bus")?.distanceKm).toBe(3215);
    expect(getConnections("miami", "havana-cu").find((edge) => edge.mode === "fly")?.sourceUrl).toContain("aa.com");
    expect(getConnections("miami", "havana-cu").some((edge) => edge.mode === "boat" || edge.mode === "bus")).toBe(false);
    for (const [origin, destination] of [["fort-lauderdale-port", "bimini-port"], ["santo-domingo-do", "san-juan-port"]]) {
      expect(getConnections(origin, destination).find((edge) => edge.mode === "boat")?.sourceUrl).toMatch(/^https:\/\//);
      expect(getConnections(destination, origin).find((edge) => edge.mode === "boat")).toBeDefined();
    }
    expect(getConnections("miami", "bimini-port").some((edge) => edge.mode === "bus")).toBe(false);
  });

  it("combines connected land corridors without inventing sea crossings", () => {
    const inferred = getConnections("paris", "milan").find((edge) => edge.mode === "bus");
    const first = getConnections("paris", "lyon").find((edge) => edge.mode === "bus")!;
    const second = getConnections("lyon", "milan").find((edge) => edge.mode === "bus")!;
    expect(inferred?.evidence).toContain("via Lyon");
    expect(inferred?.distanceKm).toBe(first.distanceKm + second.distanceKm);
    expect(inferred?.costUsd).toBe(first.costUsd + second.costUsd);
    expect(inferred?.durationMinutes).toBe(first.durationMinutes + second.durationMinutes);
    expect(inferred?.route).toEqual([...first.route, ...second.route]);
    expect(getConnections("milan", "paris").some((edge) => edge.mode === "bus")).toBe(true);
    expect(getConnections("calais", "brussels").some((edge) => edge.mode === "walk" && edge.evidence.includes("via Paris"))).toBe(true);
    expect(getConnections("london", "rome").some((edge) => edge.mode === "bus")).toBe(true);
    expect(getConnections("london", "rome").some((edge) => edge.mode === "walk")).toBe(false);
    expect(getConnections("athens", "santorini").some((edge) => edge.mode === "bus" || edge.mode === "walk")).toBe(false);
  });

  it("does not invent airport services from geographic proximity", () => {
    expect(getOutgoingConnections("kyiv-ua").filter((edge) => edge.mode === "fly")).toEqual([]);
    expect(getConnections("london", "buenos-aires-ar").filter((edge) => edge.mode === "fly")).toEqual([]);
    expect(getConnections("singapore-sg", "london").find((edge) => edge.mode === "fly")?.sourceUrl).toContain("singaporeair.com");
  });

  it("connects the reviewed international hubs through source-backed routes", () => {
    for (const [origin, destination] of [["singapore-sg", "jakarta-id"], ["singapore-sg", "tokyo"], ["addis-ababa-et", "nairobi-ke"], ["addis-ababa-et", "johannesburg-za"], ["buenos-aires-ar", "santiago-cl"], ["london", "dubai-ae"]]) {
      const forward = getConnections(origin, destination).find((edge) => edge.mode === "fly");
      const reverse = getConnections(destination, origin).find((edge) => edge.mode === "fly");
      expect(forward?.sourceUrl, `${origin}–${destination}`).toMatch(/^https:\/\//);
      expect(reverse?.sourceUrl).toBe(forward?.sourceUrl);
      expect(forward?.costUsd).toBeGreaterThan(0);
      expect(forward?.durationMinutes).toBeGreaterThan(0);
    }
    expect(canCompleteJourney("nairobi-ke", "tokyo", 6)).toBe(true);
    expect(canCompleteJourney("santiago-cl", "london", 6)).toBe(true);
  });

  it("offers cross-continent connections through airport hubs", () => {
    for (const [origin, destination] of [["madrid", "casablanca-ma"], ["new-york", "casablanca-ma"], ["new-york", "dakar-sn"], ["new-york", "accra-gh"], ["new-york", "santo-domingo-do"], ["dubai-ae", "nairobi-ke"], ["sydney", "santiago-cl"], ["chicago", "tokyo"], ["new-york", "johannesburg-za"], ["madrid", "guatemala-city-gt"]]) {
      for (const [from, to] of [[origin, destination], [destination, origin]]) {
        const flight = getConnections(from, to).find((edge) => edge.mode === "fly");
        expect(flight?.sourceUrl, `${from} → ${to}`).toMatch(/^https:\/\//);
        expect(flight?.costUsd).toBeGreaterThan(0);
      }
    }
    for (const [origin, destination] of [["chicago", "casablanca-ma"], ["los-angeles", "dakar-sn"], ["santo-domingo-do", "sydney"], ["madrid", "nairobi-ke"], ["guatemala-city-gt", "tokyo"]]) {
      expect(canCompleteJourney(origin, destination, 6), `${origin} → ${destination}`).toBe(true);
    }
  });

  it("exposes documented airport and Mediterranean ferry links in both directions", () => {
    for (const [origin, destination, mode] of [["naples-it", "palermo-it", "boat"], ["genoa-it", "palermo-it", "boat"], ["genoa-it", "tunis-tn", "boat"], ["genoa-it", "barcelona", "boat"], ["palermo-it", "tunis-tn", "boat"], ["barcelona", "algiers-dz", "boat"], ["valencia-es", "oran-dz", "boat"], ["dubai-ae", "mumbai-in", "fly"], ["dubai-ae", "cairo-eg", "fly"], ["dubai-ae", "bangkok-th", "fly"], ["sydney", "brisbane-au", "fly"]] as const) {
      const forward = getConnections(origin, destination).find((edge) => edge.mode === mode);
      const reverse = getConnections(destination, origin).find((edge) => edge.mode === mode);
      expect(forward?.sourceUrl, `${origin} → ${destination}`).toMatch(/^https:\/\//);
      expect(reverse?.sourceUrl).toBe(forward?.sourceUrl);
      expect(forward?.durationMinutes).toBeGreaterThan(0);
      expect(forward?.costUsd).toBeGreaterThan(0);
    }
    expect(getConnections("valencia-es", "algiers-dz").find((edge) => edge.mode === "boat")?.durationMinutes).toBe(840);
    expect(getConnections("algiers-dz", "valencia-es").find((edge) => edge.mode === "boat")?.durationMinutes).toBe(930);
  });
});

describe("journey scoring", () => {
  it("scores the best balanced journey at 1,000 and clamps large losses", () => {
    const benchmarks = getChallengeBenchmarks("london", "rome");
    expect(benchmarks).not.toBeNull();
    if (!benchmarks) return;
    expect(calculateScore(benchmarks.bestBalancedJourney.costUsd, benchmarks.bestBalancedJourney.durationMinutes, benchmarks)).toBe(1000);
    expect(calculateScore(1e12, 1e12, benchmarks)).toBe(0);
  });

  it("applies configured weights to both the best-balanced route and final score", () => {
    const weights = { cost: 0.7, time: 0.3, imbalance: 0.15 };
    const benchmarks = getChallengeBenchmarks("london", "rome", 6, weights);
    expect(benchmarks).not.toBeNull();
    if (!benchmarks) return;
    expect(benchmarks.weights).toEqual(weights);
    expect(calculateScore(benchmarks.bestBalancedJourney.costUsd, benchmarks.bestBalancedJourney.durationMinutes, benchmarks)).toBe(1000);
  });
});

describe("daily challenge generation", () => {
  it("finds a valid comparison route no worse than the supplied reference", () => {
    const challenge = generateDailyChallenge(new Date("2026-12-24T00:00:00Z"));
    const benchmarks = getReferenceBenchmarks(challenge.referenceLegs);
    const result = findBestRoute(challenge.origin, challenge.destination, 0, benchmarks, [challenge.referenceLegs], 20);
    expect(result).not.toBeNull();
    const journey = result!.journey;
    expect(journey.legs.length).toBeGreaterThanOrEqual(1);
    expect(journey.legs.length).toBeLessThanOrEqual(MAX_LEGS);
    expect(getJourneyStatus(challenge.origin, challenge.destination, journey.legs, 0)).toBe("arrived");
    const visited = [challenge.origin];
    for (const [index, leg] of journey.legs.entries()) {
      expect(validateMove(visited.at(-1)!, leg.destination, leg.mode, visited, index, { destination: challenge.destination, minimumLegs: 0 }).valid).toBe(true);
      visited.push(leg.destination);
    }
    expect(calculateLoss(journey.costUsd, journey.durationMinutes, benchmarks.cheapestCostUsd, benchmarks.fastestMinutes)).toBeLessThanOrEqual(0);
  });
  it("is deterministic by UTC date", () => {
    const localDate = new Date("2026-12-24T23:00:00-08:00");
    expect(generateDailyChallenge(localDate)).toEqual(generateDailyChallenge(new Date("2026-12-25T00:00:00Z")));
  });

  it("draws worldwide endpoints whose shortest route has at least four stops", () => {
    const origins = new Set<string>();
    const regions = new Set<string>();
    for (let offset = 0; offset < 60; offset += 1) {
      const challenge = generateDailyChallenge(new Date(Date.UTC(2026, 0, 1 + offset)));
      const legs = challenge.referenceLegs;
      expect(legs.length).toBeGreaterThanOrEqual(DAILY_MIN_ROUTE_LEGS);
      expect(legs.length).toBeLessThanOrEqual(MAX_LEGS);
      expect(canCompleteJourney(challenge.origin, challenge.destination, DAILY_MIN_ROUTE_LEGS - 1)).toBe(false);
      expect(legs[0].origin).toBe(challenge.origin);
      expect(legs.at(-1)?.destination).toBe(challenge.destination);
      const visited = [challenge.origin];
      for (const [index, leg] of legs.entries()) {
        expect(validateMove(visited.at(-1)!, leg.destination, leg.mode, visited, index).valid).toBe(true);
        visited.push(leg.destination);
      }
      expect(new Set(visited).size).toBe(legs.length + 1);
      if (offset < 10) {
        for (let index = 0; index < legs.length; index += 1) {
          expect(getJourneyStatus(challenge.origin, challenge.destination, legs.slice(0, index), 0)).toBe("in-progress");
        }
      }
      expect(getJourneyStatus(challenge.origin, challenge.destination, legs, 0)).toBe("arrived");
      const reference = getReferenceBenchmarks(legs);
      expect(calculateScore(reference.cheapestCostUsd, reference.fastestMinutes, reference)).toBe(1000);
      origins.add(challenge.origin);
      regions.add(getCity(challenge.origin)!.region);
    }
    expect(origins.size).toBeGreaterThan(30);
    expect(regions.size).toBeGreaterThan(3);
  });

  it("allows a daily destination on the first leg", () => {
    expect(destinationLocked("paris", "paris", 0, 0)).toBe(false);
    expect(canCompleteWithMinimum("london", "paris", 1, 0)).toBe(true);
    const short = getConnections("london", "paris").find((edge) => edge.mode === "fly")!;
    expect(validateMove("london", "paris", "fly", ["london"], 0, { destination: "paris", minimumLegs: 0 }).valid).toBe(true);
    expect(getJourneyStatus("london", "paris", [short], 0)).toBe("arrived");
  });
});

describe("practice route generation", () => {
  it("draws varied reachable city pairs and does not immediately repeat a route", () => {
    let seed = 42;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const origins = new Set<string>();
    const regions = new Set<string>();
    let previous: ReturnType<typeof generatePracticeRoute> | undefined;
    for (let index = 0; index < 40; index += 1) {
      const route = generatePracticeRoute(previous, random);
      expect(route.origin).not.toBe(route.destination);
      expect(!previous || route.origin !== previous.origin || route.destination !== previous.destination).toBe(true);
      expect(canCompleteJourney(route.origin, route.destination, MAX_LEGS)).toBe(true);
      origins.add(route.origin);
      regions.add(cities.find((city) => city.id === route.origin)!.region);
      previous = route;
    }
    expect(origins.size).toBeGreaterThan(5);
    expect(regions.size).toBeGreaterThan(2);
  });
});
