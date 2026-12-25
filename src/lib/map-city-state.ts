export type MapCityKind = "city" | "reachable" | "hub" | "reachable-hub" | "start" | "start-current" | "start-unreachable" | "current" | "destination" | "selected" | "unreachable";

type MapCityContext = {
  currentId: string;
  originId: string;
  destinationId: string;
  selectedId: string;
  reachableCities: ReadonlySet<string>;
  hubCities: ReadonlySet<string>;
  journeyComplete: boolean;
  selectionEnabled: boolean;
};

export function canSelectMapCity(cityId: string, context: Pick<MapCityContext, "currentId" | "reachableCities" | "journeyComplete" | "selectionEnabled">): boolean {
  return context.selectionEnabled && !context.journeyComplete && cityId !== context.currentId && context.reachableCities.has(cityId);
}

export function mapCityKind(cityId: string, context: MapCityContext): MapCityKind {
  if (cityId === context.currentId) return cityId === context.originId ? "start-current" : "current";
  if (!context.journeyComplete && !context.reachableCities.has(cityId)) return cityId === context.originId ? "start-unreachable" : "unreachable";
  if (cityId === context.destinationId) return "destination";
  if (cityId === context.originId) return "start";
  if (cityId === context.selectedId) return "selected";
  if (context.hubCities.has(cityId)) return context.journeyComplete ? "hub" : "reachable-hub";
  return context.journeyComplete ? "city" : "reachable";
}
