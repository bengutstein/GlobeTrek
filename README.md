# GlobalTourist

GlobalTourist is a daily geography strategy game built with Next.js, TypeScript, and Leaflet. Route each day's start and destination through a global atlas of up to 300 locations. Every leg has a fixed estimated cost, duration, distance, and schematic route; the challenge is to arrive within six legs while balancing expense against time.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The daily puzzle is generated from the current UTC date. Practice mode cycles through five sample routes and does not affect streaks or average score.

Useful checks:

```bash
npm test
npm run lint
npm run build
```

## Deploy to Vercel

1. Push the project to a Git provider supported by Vercel.
2. Import the repository in the Vercel dashboard.
3. Keep the detected Next.js framework preset and default build settings.
4. Deploy. No environment variables or paid routing services are required.

The app is statically prerendered by Next.js; game state, the daily date, and player records are initialized in the browser. Progress and statistics use local storage and are not synchronized between devices.

## Game rules and scoring

- Pick any city marker or search for a city, then choose one of the explicitly listed modes for that city pair.
- Walking, driving, rail, ferry, and flight connections are separate graph edges. Walking and driving journeys can combine existing same-mode corridors into one game leg; the displayed route passes through the intermediate cities and sums their estimates. Driving links include the vehicle-carrying Channel Tunnel; walking cannot use it. Ferry and flight edges are not used to infer land journeys.
- Cities cannot be revisited, a journey is capped at six legs, and the game ends on arrival or when the cap is reached. Undo is available before the game ends.
- Daily categories rotate through regional, cross-country, international, island, and intercontinental trips. A date-stable hash chooses among curated pairs in each category. The engine checks that each selected pair has a valid journey within the leg limit.
- Benchmarks use a visited-set-aware Pareto label search over simple (loop-free) paths up to six legs, pruning routes dominated in both cost and time.
- `DEFAULT_SCORE_WEIGHTS` in `src/lib/game-engine.ts` configures the cost, time, and imbalance weights. Pass the same weights to `getChallengeBenchmarks` and `calculateScore` when running a playtest with different weights.
- Scores compare the player's journey to the cheapest, fastest, and lowest-loss valid journeys for the same challenge. A journey that uses all six legs without arriving receives zero.

## Data and estimates

The prototype contains hand-entered corridors; proximity-generated flight services have been removed. Many cities therefore do not yet have any mapped connections. Selected edges link to operator sources checked on 24 December 2026; other legacy corridors still need a service-by-service audit. Sources establish the existence of a service, not the game's prices or all its assumptions. Ferry times are crossing times and exclude check-in and transfers. Distances, costs, and durations are static gameplay estimates, not live prices, timetables, or turn-by-turn navigation. The Dover–Calais DFDS option requires a vehicle; the game does not yet track vehicle ownership between legs.

Every listed city in the contiguous US has a driving and walking option to every other listed mainland city. Newly generated options use straight-line distance multipliers and are not verified road or pedestrian routes; times omit rest stops. Passenger trains are offered only on represented service corridors, not automatically between all cities. Honolulu is excluded from mainland land links.

Inferred land connections require an existing chain of road or pedestrian links. A missing route does not mean a journey is impossible: many cities have no mapped land corridors yet. Inferred routes inherit the uncertainty of their underlying estimates and are not independently verified. Since intermediate cities are passed through rather than selected as stops, a combined land route counts as one game leg.

The map uses OpenStreetMap raster tiles and displays OpenStreetMap contributor attribution. Connection lines are schematic illustrations between curated city coordinates, with an arced midpoint for flights; they are not road geometry. For a public, high-traffic deployment, follow the OpenStreetMap tile usage policy or configure a tile service that permits the expected traffic.

There is no account system or paid routing API. Daily status, streaks, average scores, and recent results are stored in browser local storage. Shared result text contains endpoints and transport modes but omits intermediate stops.
