# GlobeTrek

GlobeTrek is a daily geography strategy game built with Next.js, TypeScript, and Leaflet. Route each day's start and destination through a curated 38-city transport network. Every leg has a fixed estimated cost, duration, distance, and route; the challenge is to arrive within six legs while balancing expense against time.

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
- Walking, driving, rail, ferry, and direct airport-pair connections are separate graph edges. Road links include connected land corridors and the vehicle-carrying Channel Tunnel; pedestrian links are only added where a public walking route is available. Ferry journeys start and end at named ports; land access to ports is a separate leg. Airport-served cities connect to regional or international flight hubs; port-only towns do not get invented flights.
- Cities cannot be revisited, a journey is capped at six legs, and the game ends on arrival or when the cap is reached. Undo is available before the game ends.
- Daily categories rotate through regional, cross-country, international, island, and intercontinental trips. A date-stable hash chooses among curated pairs in each category. The engine checks that each selected pair has a valid journey within the leg limit.
- Benchmarks use a visited-set-aware Pareto label search over simple (loop-free) paths up to six legs, pruning routes dominated in both cost and time.
- `DEFAULT_SCORE_WEIGHTS` in `src/lib/game-engine.ts` configures the cost, time, and imbalance weights. Pass the same weights to `getChallengeBenchmarks` and `calculateScore` when running a playtest with different weights.
- Scores compare the player's journey to the cheapest, fastest, and lowest-loss valid journeys for the same challenge. A journey that uses all six legs without arriving receives zero.

## Data and estimates

The prototype contains hand-curated road corridors, pedestrian routes, passenger rail and ferry services, and direct airport pairs. The evidence string on each edge records the intended road, pedestrian corridor, port service, rail line, or airport-pair connection. These are static gameplay assumptions, not a guarantee of current service. Distances, costs, and durations are deterministic balancing estimates; flight durations include airport-processing time. They are not live prices, timetables, or turn-by-turn navigation.

The map uses OpenStreetMap raster tiles and displays OpenStreetMap contributor attribution. Connection lines are schematic illustrations between curated city coordinates, with an arced midpoint for flights; they are not road geometry. For a public, high-traffic deployment, follow the OpenStreetMap tile usage policy or configure a tile service that permits the expected traffic.

There is no account system or paid routing API. Daily status, streaks, average scores, and recent results are stored in browser local storage. Shared result text contains endpoints and transport modes but omits intermediate stops.
