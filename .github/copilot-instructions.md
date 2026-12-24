# GlobeTrek Development Guidance

- Keep curated cities and transport edges in `src/lib/transport-data.ts`; only explicit edges make a mode available.
- Keep move validation, loop-free route search, benchmarks, and scoring in `src/lib/game-engine.ts`.
- Keep date-seeded daily challenge selection in `src/lib/daily-challenge.ts` and maintain solvability for every candidate pair.
- Update `src/lib/game-engine.test.ts` when changing geography, route limits, scoring weights, or challenge rotation.
- Treat all fares, durations, and route lines as deterministic gameplay estimates, never live navigation or schedules.
- Run `npm test`, `npm run lint`, and `npm run build` before handing off changes.