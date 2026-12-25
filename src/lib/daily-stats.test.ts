import { describe, expect, it } from "vitest";
import { DAILY_STATS_KEY, EMPTY_STATS, readDailyStats, recordDailyStats, saveDailyStats, summarizeDailyStats, type DailyResult } from "./daily-stats";

function result(date: string, score: number): DailyResult {
  return { date, score, number: 1, origin: "london", destination: "paris", costUsd: 100, durationMinutes: 300 };
}

describe("daily statistics", () => {
  it("saves and restores the streak, top score and average across sessions", () => {
    const values = new Map<string, string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
    let stats = recordDailyStats(EMPTY_STATS, result("2026-12-23", 600));
    stats = recordDailyStats(stats, result("2026-12-24", 900));
    saveDailyStats(storage, stats);
    expect(values.has(DAILY_STATS_KEY)).toBe(true);
    const restored = readDailyStats(storage);
    expect(summarizeDailyStats(restored, "2026-12-25")).toEqual({ currentStreak: 2, longestStreak: 2, topScore: 900, averageScore: 750 });
    expect(summarizeDailyStats(restored, "2026-12-26").currentStreak).toBe(0);
    const next = recordDailyStats(restored, result("2026-12-26", 700));
    expect(summarizeDailyStats(next, "2026-12-26")).toEqual({ currentStreak: 1, longestStreak: 2, topScore: 900, averageScore: 733 });
  });

  it("updates a repeat daily result without counting it twice", () => {
    let stats = recordDailyStats(EMPTY_STATS, result("2026-12-23", 600));
    stats = recordDailyStats(stats, result("2026-12-24", 900));
    stats = recordDailyStats(stats, result("2026-12-24", 800));
    expect(stats.completedDates).toHaveLength(2);
    expect(stats.scores).toEqual([600, 800]);
    expect(stats.results).toHaveLength(2);
    expect(summarizeDailyStats(stats, "2026-12-24")).toMatchObject({ currentStreak: 2, topScore: 800, averageScore: 700 });
  });

  it("handles empty or inaccessible storage and invalid cached dates", () => {
    const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); } };
    expect(readDailyStats(blocked)).toEqual(EMPTY_STATS);
    expect(() => saveDailyStats(blocked, EMPTY_STATS)).not.toThrow();
    expect(readDailyStats({ getItem: () => JSON.stringify({ ...EMPTY_STATS, completedDates: ["2026-99-99"] }) })).toEqual(EMPTY_STATS);
    expect(summarizeDailyStats(EMPTY_STATS, "2026-12-25")).toMatchObject({ currentStreak: 0, topScore: null, averageScore: null });
  });
});
