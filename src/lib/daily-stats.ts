export const DAILY_STATS_KEY = "globetrek:stats";

export type DailyResult = { date: string; number: number; score: number; origin: string; destination: string; costUsd: number; durationMinutes: number };
export type PlayerStats = { currentStreak: number; longestStreak: number; scores: number[]; results: DailyResult[]; completedDates: string[] };

export const EMPTY_STATS: PlayerStats = { currentStreak: 0, longestStreak: 0, scores: [], results: [], completedDates: [] };

function isValidDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function previousDate(date: string) {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

function streakEndingOn(dates: ReadonlySet<string>, date: string) {
  let day = date;
  let count = 0;
  while (dates.has(day)) {
    count += 1;
    day = previousDate(day);
  }
  return count;
}

export function summarizeDailyStats(stats: PlayerStats, today: string) {
  const dates = new Set(stats.completedDates);
  const streakDate = dates.has(today) ? today : previousDate(today);
  return {
    currentStreak: streakEndingOn(dates, streakDate),
    longestStreak: stats.longestStreak,
    topScore: stats.scores.length ? Math.max(...stats.scores) : null,
    averageScore: stats.scores.length ? Math.round(stats.scores.reduce((total, score) => total + score, 0) / stats.scores.length) : null,
  };
}

export function recordDailyStats(stats: PlayerStats, result: DailyResult): PlayerStats {
  const completedDates = [...stats.completedDates];
  const scores = [...stats.scores];
  const dateIndex = completedDates.indexOf(result.date);
  if (dateIndex < 0) {
    completedDates.push(result.date);
    scores.push(result.score);
  } else if (dateIndex < scores.length) {
    scores[dateIndex] = result.score;
  }
  const results = [result, ...stats.results.filter((entry) => entry.date !== result.date)].slice(0, 20);
  const dates = new Set(completedDates);
  const latestDate = [...dates].sort().at(-1)!;
  const currentStreak = streakEndingOn(dates, latestDate);
  const updatedStreak = streakEndingOn(dates, result.date);
  return { currentStreak, longestStreak: Math.max(stats.longestStreak, currentStreak, updatedStreak), scores, results, completedDates };
}

export function readDailyStats(storage: Pick<Storage, "getItem"> | null): PlayerStats {
  try {
    const raw = storage?.getItem(DAILY_STATS_KEY);
    if (!raw) return EMPTY_STATS;
    const stats = JSON.parse(raw) as PlayerStats;
    if (!stats || !Array.isArray(stats.scores) || !stats.scores.every((score) => Number.isFinite(score)) || !Array.isArray(stats.results) || !stats.results.every((result) => result && isValidDate(result.date) && Number.isFinite(result.score)) || !Array.isArray(stats.completedDates) || !stats.completedDates.every(isValidDate) || !Number.isFinite(stats.longestStreak) || !Number.isFinite(stats.currentStreak)) return EMPTY_STATS;
    return stats;
  } catch {
    return EMPTY_STATS;
  }
}

export function saveDailyStats(storage: Pick<Storage, "setItem"> | null, stats: PlayerStats) {
  try {
    storage?.setItem(DAILY_STATS_KEY, JSON.stringify(stats));
  } catch {
    // Continue the current game even if the browser blocks local storage.
  }
}
