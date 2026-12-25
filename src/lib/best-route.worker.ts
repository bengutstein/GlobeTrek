import { findBestRoute } from "./best-route";
import type { BestRouteResult } from "./best-route";
import type { ChallengeBenchmarks, Connection } from "./types";

type Request = { origin: string; destination: string; minimumLegs: number; benchmarks: ChallengeBenchmarks; seeds: Connection[][] };
const worker = self as unknown as { onmessage: ((event: MessageEvent<Request>) => void) | null; postMessage: (result: BestRouteResult | null) => void };

worker.onmessage = ({ data }) => {
  worker.postMessage(findBestRoute(data.origin, data.destination, data.minimumLegs, data.benchmarks, data.seeds));
};
