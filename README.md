# GlobalTourist

GlobalTourist is a daily geography strategy game built with Next.js, TypeScript, and Leaflet. Route each day's start and destination through a connected global transport network, including three Caribbean ferry access points. Every leg has a fixed estimated cost, duration, distance, and schematic route; the daily challenge is to arrive in 5–20 legs while balancing expense against time.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The daily puzzle is generated from the current UTC date. Practice mode draws random city pairs that are reachable within 20 legs and does not affect streaks or average score. Cities without mapped connections are excluded.

Useful checks:

```bash
npm test
npm run lint
npm run build
```

## Deploy to Vercel

1. Commit the changes you want to release and push the branch to the project's GitHub repository. Vercel deploys the committed repository contents, not uncommitted local changes.
2. In the Vercel dashboard, choose **Add New → Project** and import the repository.
3. Use the repository root and the detected **Next.js** framework preset. Keep the default build settings; `npm run build` also generates the city catalog. Select Node.js 24.x in the project settings if a specific runtime is needed.
4. No environment variables are required. Review the project settings and deploy when ready. Vercel treats the first deployment as production, including when deploying from a non-production branch.
5. On the deployed URL, check the map tiles and attribution, city search, connection help, a complete journey, practice mode, and progress after a reload on an iPhone. Check the UTC daily puzzle again after midnight.

The app is statically prerendered by Next.js; game state, the daily date, and player records are initialized in the browser. Progress and statistics use local storage and are not synchronized between devices.

## Game rules and scoring

- Pick any city marker or search for a city, then choose one of the explicitly listed modes for that city pair.
- Available destinations from your current city appear below the map, with mode colors on the map and in the list. Filter by mode or select a destination to plan your next leg; routes that violate the journey rules are omitted.
- Walking, bus, rail, ferry, and flight connections are separate graph edges. Combined bus itineraries count each mapped intermediate city as a visited stop and consume one leg per segment. A connected long-distance walk counts as one leg. Ferry and flight edges are not used to infer land journeys.
- Cities cannot be revisited and a journey is capped at 20 legs. Daily journeys require at least five legs; practice has no minimum. A journey ends on arrival; if the cap is reached or no onward route remains, undo a leg to try a different route.
- Each UTC date seeds a reproducible selection across the playable world. The game generates a valid five-leg reference itinerary first, so every daily challenge can be completed within the rules. The destination may be reachable in fewer legs, but cannot be selected before the fifth leg.
- Benchmarks use a Pareto label search over simple (loop-free) paths up to 20 legs, pruning routes dominated in cost, time, and leg count.
- `DEFAULT_SCORE_WEIGHTS` in `src/lib/game-engine.ts` configures the cost, time, and imbalance weights. Pass the same weights to `getChallengeBenchmarks` and `calculateScore` when running a playtest with different weights.
- Practice scores compare the player's journey to the cheapest, fastest, and lowest-loss valid journeys for the same challenge. Daily scores compare cost and time with the generated five-leg reference itinerary, which is valid but not necessarily optimal. A journey that uses all 20 legs without arriving receives zero.
- After arrival, practice shows the best-balanced benchmark. Daily mode runs a bounded background search for a higher-scoring route that respects the minimum, maximum, and no-revisit rules. It compares against both the player's journey and the reference route; if the search cannot prove optimality, the result is labeled as the best route found.

## Data and estimates

The prototype contains hand-entered corridors; proximity-generated flight services have been removed. The map and search expose only cities that can both reach and return from the main network. Other catalog entries remain in the data but are hidden until connected. Selected edges link to operator sources checked on 24 December 2026; other legacy corridors still need a service-by-service audit. Sources establish the existence of a service, not the game's prices or all its assumptions. Some regional road links use straight-line distance multiplied by 1.4, with approximate cost and time; their routes, border access and current availability have not been verified. Inferred longer road journeys combine those estimates and do not provide turn-by-turn directions. Ferry times are generally crossing times and exclude check-in and transfers; the P&O Dover–Calais foot-passenger estimate includes an allowance for check-in and disembarkation. Distances, costs, and durations are static gameplay estimates, not live prices, timetables, or turn-by-turn navigation.

Continental US bus and walking options include inferred itineraries. Bus availability and transfers are not verified for most routes, and pedestrian paths are approximate. Passenger trains are offered only on represented service corridors, not automatically between all cities. Honolulu is excluded from mainland land links.

The mainland road network links the listed cities in Canada, the contiguous US, Mexico, Guatemala, Honduras, Nicaragua and Panama; the Managua–Panama City coach itinerary changes buses in Costa Rica. Cross-border links are approximate game estimates, may pass through additional countries, and exclude unpredictable border delays. The Darién Gap has no through-road between Panama and Colombia, so it is not represented as a bus or walking link. Fort Lauderdale's Port Everglades and Bimini are separate stops for the Bahamas ferry; Santo Domingo connects by ferry to San Juan. The game does not model a Miami–Havana ferry: a scheduled service could not be verified. A Miami–Havana flight is available instead.

Panama City is included as an additional gateway node. Documented nonstop airport pairs link Panama and North American hubs with cities across South America. Flight fares are fixed one-way USD game estimates; total times include approximate airport processing, and real schedules and fares vary.

Inferred land connections require an existing chain of road or pedestrian links. Walking connections also use selected same-landmass road corridors and documented border crossings; their exact pedestrian paths and access remain unverified. A missing route does not mean a journey is impossible: many cities have no mapped land corridors yet. Inferred routes inherit the uncertainty of their underlying estimates and are not independently verified. Intermediate mapped cities count as stops for buses but not for walking.

African passenger trains are limited to identified services; timetables and ticket prices can change, and some stations require separate transfers. African walking links are provisional estimates, not verified pedestrian routes. Walking times exclude rest and accommodation. Road links with international borders also exclude unpredictable border delays and do not guarantee current access.

Asian rail options use representative passenger services and approximate one-way USD fares; some station transfers, international formalities or changes of train may be required. Bus fares are estimated per passenger. Except for explicitly sourced coach services, bus routes are inferred from road corridors and may require unverified services or transfers; times and border delays vary. Walking estimates assume around 4 km/h of walking time with no direct fare; footpaths and access are unverified and meals, rest and accommodation are excluded. Closed borders are not treated as pedestrian or road links merely because cities are nearby.

South American coaches include published domestic and cross-border services with representative fares and journey times. The Mendoza–Santiago route may close for mountain weather, and international trips can incur border delays or bus changes. Walking links use estimated road corridors and selected land crossings, not verified pedestrian routes. Passenger rail is limited to the operating Buenos Aires–Rosario service among the current South American city nodes; the Buenos Aires–Córdoba train is suspended.

The map uses OpenStreetMap raster tiles and displays OpenStreetMap contributor attribution. Connection lines are schematic illustrations between curated city coordinates, with an arced midpoint for flights; they are not road geometry. The public tile service is best-effort and may block heavy usage. Before a public launch, review the [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/) and use a suitable tile provider if the expected traffic requires one.

There is no account system or paid routing API. Daily status, streaks, average scores, and recent results are stored in browser local storage. Shared result text contains endpoints and transport modes but omits intermediate stops.
