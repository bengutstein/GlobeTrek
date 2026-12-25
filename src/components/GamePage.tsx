"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  BusFront,
  Compass,
  Copy,
  Footprints,
  Globe2,
  CircleHelp,
  LocateFixed,
  MapPin,
  Plane,
  RotateCcw,
  Search,
  Ship,
  Sparkles,
  Trophy,
  TrainFront,
  type LucideIcon,
} from "lucide-react";
import { generateDailyChallenge } from "@/lib/daily-challenge";
import { cityCountry, cityLabel, findExactCity, searchCities } from "@/lib/city-search";
import { getAvailableHelpDestinations, HELP_MODES, MODE_COLORS } from "@/lib/connection-help";
import { calculateLoss, calculateScore, getChallengeBenchmarks, getJourneyStatus, getReferenceBenchmarks, MAX_LEGS, summarizeJourney, validateMove } from "@/lib/game-engine";
import type { BestRouteResult } from "@/lib/best-route";
import { normalizeSavedLegs } from "@/lib/persistence";
import { generatePracticeRoute } from "@/lib/practice-challenge";
import { cities, expandConnection, getCity, getConnections } from "@/lib/transport-data";
import type { Connection, DailyChallenge, TransportMode } from "@/lib/types";

const WorldMap = dynamic(() => import("@/components/WorldMap"), {
  ssr: false,
  loading: () => <div className="map-loading"><Globe2 size={27} /><span>Unfolding the atlas…</span></div>,
});

type GameMode = "daily" | "practice";
type ResultRecord = { date: string; number: number; score: number; origin: string; destination: string; costUsd: number; durationMinutes: number };
type PlayerStats = { currentStreak: number; longestStreak: number; scores: number[]; results: ResultRecord[]; completedDates: string[] };
type SavedGame = { legs: Connection[]; finished: boolean; origin?: string; destination?: string };

const EMPTY_STATS: PlayerStats = { currentStreak: 0, longestStreak: 0, scores: [], results: [], completedDates: [] };

const MODE_INFO: Record<TransportMode, { label: string; icon: LucideIcon; className: string }> = {
  walk: { label: "Walk", icon: Footprints, className: "walk" },
  bus: { label: "Bus", icon: BusFront, className: "bus" },
  fly: { label: "Fly", icon: Plane, className: "fly" },
  boat: { label: "Boat", icon: Ship, className: "boat" },
  train: { label: "Train", icon: TrainFront, className: "train" },
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function formatDistance(distanceKm: number) {
  return `${Math.round(distanceKm * 0.621371).toLocaleString("en-US")} mi`;
}

function formatDuration(minutes: number) {
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const remainder = minutes % 60;
  if (days) return `${days}d ${hours}h`;
  if (hours) return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
  return `${remainder}m`;
}

function formatCountDown(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, "0");
  const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

function getTier(score: number, reached: boolean) {
  if (!reached) return "Journey incomplete";
  if (score === 1000) return "Master Navigator";
  if (score >= 900) return "Expert Explorer";
  if (score >= 750) return "Seasoned Traveler";
  if (score >= 500) return "Adventurer";
  return "Scenic Route";
}

function routeName(legs: Connection[]) {
  if (!legs.length) return "No legs yet";
  return legs.map((leg) => getCity(leg.origin)?.name ?? leg.origin).concat(getCity(legs[legs.length - 1].destination)?.name ?? "").join(" → ");
}

function displayChallenge<T extends DailyChallenge>(challenge: T, number: number): T {
  return { ...challenge, number };
}

function readDailyLegs(challenge: DailyChallenge): Connection[] {
  const saved = readStored<SavedGame>(`globetrek:daily:${challenge.date}`, { legs: [], finished: false });
  if (saved.origin !== challenge.origin || saved.destination !== challenge.destination) return [];
  return normalizeSavedLegs(saved.legs, challenge.origin);
}

function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function openRulesDialog(dialog: HTMLDialogElement | null) {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  dialog.querySelector<HTMLElement>("#rules-title")?.focus({ preventScroll: true });
  dialog.scrollTop = 0;
}

function ScoringExplanation({ mode }: { mode: GameMode }) {
  return <details className="scoring-explanation">
    <summary>How scoring works</summary>
    <div>
      <p>Your score considers both the cost and travel time of your journey. Cheaper, faster routes generally score higher, and a good balance between the two helps.</p>
      <p>{mode === "daily" ? "Your journey is compared with a generated reference route, which is not necessarily the best route." : "Your journey is compared with the cheapest and fastest routes on the map. The best balance between cost and time earns 1,000 points."}</p>
      <p>For example, if a daily reference costs $75 and takes 10 hours, a $175 journey taking 10 hours scores about 595 points. If it takes 20 hours instead, it scores 500.</p>
      <p>Stops and distance do not directly affect your score, though they can change cost and time.{mode === "daily" && " A daily score of 1,000 does not necessarily mean you found the best route."}</p>
    </div>
  </details>;
}

export default function GamePage() {
  const rulesDialog = useRef<HTMLDialogElement>(null);
  const [challenge, setChallenge] = useState(() => generateDailyChallenge(new Date()));
  const [mode, setMode] = useState<GameMode>("daily");
  const [legs, setLegs] = useState<Connection[]>(() => readDailyLegs(challenge));
  const [selectedCityId, setSelectedCityId] = useState(challenge.destination);
  const [searchValue, setSearchValue] = useState(() => cityLabel(getCity(challenge.destination)!));
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchIndex, setSearchIndex] = useState(0);
  const [selectedMode, setSelectedMode] = useState<TransportMode | null>(null);
  const [travelingLeg, setTravelingLeg] = useState<Connection | null>(null);
  const [stats, setStats] = useState<PlayerStats>(() => readStored("globetrek:stats", EMPTY_STATS));
  const [clock, setClock] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const [showConnectionLines, setShowConnectionLines] = useState(false);
  const [helpModes, setHelpModes] = useState<TransportMode[]>(HELP_MODES);
  const [routeResult, setRouteResult] = useState<{ key: string; result: BestRouteResult | null } | null>(null);
  const [routeView, setRouteView] = useState<"best" | "yours">("yours");

  useEffect(() => {
    const dialog = rulesDialog.current;
    openRulesDialog(dialog);
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  const origin = getCity(challenge.origin)!;
  const destination = getCity(challenge.destination)!;
  const currentCityId = legs.length ? legs[legs.length - 1].destination : challenge.origin;
  const currentCity = getCity(currentCityId)!;
  const visited = [challenge.origin, ...legs.map((leg) => leg.destination)];
  const minimumLegs = 0;
  const journeyStatus = useMemo(() => getJourneyStatus(challenge.origin, challenge.destination, legs, minimumLegs), [challenge.origin, challenge.destination, legs, minimumLegs]);
  const reachedDestination = journeyStatus === "arrived";
  const finished = reachedDestination;
  const journey = summarizeJourney(legs);
  const benchmarks = useMemo(() => mode === "daily" ? getReferenceBenchmarks(challenge.referenceLegs) : getChallengeBenchmarks(challenge.origin, challenge.destination), [mode, challenge.destination, challenge.origin, challenge.referenceLegs]);
  const score = finished && reachedDestination && benchmarks ? calculateScore(journey.costUsd, journey.durationMinutes, benchmarks) : 0;
  const routeSearchKey = `${mode}|${challenge.date}|${challenge.origin}|${challenge.destination}|${legs.map((leg) => leg.id).join(",")}`;
  const searchedRoute = routeResult?.key === routeSearchKey ? routeResult.result : undefined;
  const searchComplete = routeResult?.key === routeSearchKey;
  const fallbackJourney = benchmarks && finished && calculateLoss(journey.costUsd, journey.durationMinutes, benchmarks.cheapestCostUsd, benchmarks.fastestMinutes, benchmarks.weights) < calculateLoss(benchmarks.bestBalancedJourney.costUsd, benchmarks.bestBalancedJourney.durationMinutes, benchmarks.cheapestCostUsd, benchmarks.fastestMinutes, benchmarks.weights) ? journey : benchmarks?.bestBalancedJourney;
  const bestRoute = mode === "practice" ? benchmarks?.bestBalancedJourney : searchedRoute?.journey ?? fallbackJourney;
  const bestRouteLabel = mode === "practice" || searchedRoute?.optimal ? "Best balanced route" : searchComplete && searchedRoute === null ? "Comparison route" : "Best route found";
  const selectedCity = getCity(selectedCityId);
  const searchResults = useMemo(() => searchCities(searchValue), [searchValue]);
  const moveRule = { destination: challenge.destination, minimumLegs };
  const possibleConnections = selectedCity && selectedCityId !== currentCityId ? getConnections(currentCityId, selectedCityId) : [];
  const moveResults = possibleConnections.map((connection) => ({ connection, result: validateMove(currentCityId, selectedCityId, connection.mode, visited, legs.length, moveRule) }));
  const availableConnections = moveResults.filter(({ result }) => result.valid).map(({ connection }) => connection);
  const unavailableReason = moveResults.find(({ result }) => !result.valid)?.result;
  const currentQuote = selectedMode ? availableConnections.find((connection) => connection.mode === selectedMode) : undefined;
  const helpDestinations = useMemo(() => {
    const visitedCities = [challenge.origin, ...legs.map((leg) => leg.destination)];
    return getAvailableHelpDestinations(currentCityId, helpModes, visitedCities, legs.length, challenge.destination, minimumLegs);
  }, [challenge.origin, challenge.destination, currentCityId, helpModes, legs, minimumLegs]);
  const helpConnections = useMemo(() => helpDestinations.flatMap((group) => group.connections), [helpDestinations]);
  const nextPuzzleAt = Math.floor(clock / 86_400_000) * 86_400_000 + 86_400_000;
  const dailyCompleted = stats.completedDates.includes(challenge.date);
  const activeSessionKey = mode === "daily" ? `globetrek:daily:${challenge.date}` : "globetrek:practice";
  const shareText = `🌍 GlobalTourist #${challenge.number}\n${origin.name} → ${destination.name}\n${legs.map((leg) => ({ walk: "🚶", bus: "🚌", fly: "✈️", boat: "⛴️", train: "🚆" })[leg.mode]).join(" ") || "—"}\nScore: ${score}/1000`;

  useEffect(() => {
    if (!finished || mode !== "daily" || !benchmarks) return;
    let worker: Worker;
    try {
      worker = new Worker(new URL("../lib/best-route.worker.ts", import.meta.url), { type: "module" });
    } catch {
      queueMicrotask(() => setRouteResult({ key: routeSearchKey, result: null }));
      return;
    }
    worker.onmessage = (event: MessageEvent<BestRouteResult | null>) => setRouteResult({ key: routeSearchKey, result: event.data });
    worker.onerror = () => setRouteResult({ key: routeSearchKey, result: null });
    worker.postMessage({ origin: challenge.origin, destination: challenge.destination, minimumLegs, benchmarks, seeds: [challenge.referenceLegs, legs] });
    return () => worker.terminate();
  }, [finished, mode, benchmarks, challenge.origin, challenge.destination, challenge.referenceLegs, legs, minimumLegs, routeSearchKey]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setClock(now);
      if (mode !== "daily") return;
      if (new Date(now).toISOString().slice(0, 10) === challenge.date) return;
      const daily = generateDailyChallenge(new Date(now));
      setChallenge(daily);
      setSelectedCityId(daily.destination);
      const target = getCity(daily.destination)!;
      setSearchValue(cityLabel(target));
      setSearchOpen(false);
      setSelectedMode(null);
      setTravelingLeg(null);
      setRouteView("yours");
      setLegs(readDailyLegs(daily));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [challenge.date, mode]);

  useEffect(() => {
    const saved: SavedGame = { legs, finished, origin: challenge.origin, destination: challenge.destination };
    localStorage.setItem(activeSessionKey, JSON.stringify(saved));
  }, [activeSessionKey, finished, legs, challenge.origin, challenge.destination]);

  function recordDailyResult(completedLegs: Connection[]) {
    if (mode !== "daily") return;
    const dateBefore = new Date(`${challenge.date}T00:00:00Z`);
    dateBefore.setUTCDate(dateBefore.getUTCDate() - 1);
    const yesterday = dateBefore.toISOString().slice(0, 10);
    const completedJourney = summarizeJourney(completedLegs);
    const arrived = completedLegs[completedLegs.length - 1]?.destination === challenge.destination;
    const nextScore = arrived && benchmarks ? calculateScore(completedJourney.costUsd, completedJourney.durationMinutes, benchmarks) : 0;
    const previousIndex = stats.results.findIndex((result) => result.date === challenge.date);
    if (stats.completedDates.includes(challenge.date)) {
      if (previousIndex < 0) return;
      const scores = [...stats.scores];
      const scoreIndex = scores.length - 1 - previousIndex;
      if (scoreIndex >= 0) scores[scoreIndex] = nextScore;
      const results = [...stats.results];
      results[previousIndex] = { date: challenge.date, number: challenge.number, score: nextScore, origin: challenge.origin, destination: challenge.destination, costUsd: completedJourney.costUsd, durationMinutes: completedJourney.durationMinutes };
      const nextStats = { ...stats, scores, results };
      setStats(nextStats);
      localStorage.setItem("globetrek:stats", JSON.stringify(nextStats));
      return;
    }
    const nextStreak = stats.completedDates.includes(yesterday) ? stats.currentStreak + 1 : 1;
    const nextStats: PlayerStats = {
      currentStreak: nextStreak,
      longestStreak: Math.max(stats.longestStreak, nextStreak),
      scores: [...stats.scores, nextScore],
      results: [{ date: challenge.date, number: challenge.number, score: nextScore, origin: challenge.origin, destination: challenge.destination, costUsd: completedJourney.costUsd, durationMinutes: completedJourney.durationMinutes }, ...stats.results].slice(0, 20),
      completedDates: [...stats.completedDates, challenge.date],
    };
    setStats(nextStats);
    localStorage.setItem("globetrek:stats", JSON.stringify(nextStats));
  }

  function chooseCity(cityId: string) {
    const city = getCity(cityId);
    if (!city) return;
    setSelectedCityId(cityId);
    setSearchValue(cityLabel(city));
    setSelectedMode(null);
    setSearchOpen(false);
  }

  function toggleHelpMode(transport: TransportMode) {
    setHelpModes((current) => current.includes(transport) ? current.filter((item) => item !== transport) : [...current, transport]);
  }

  function chooseHelpCity(cityId: string) {
    chooseCity(cityId);
    if (window.matchMedia("(max-width: 760px)").matches) {
      document.getElementById("trip-planner")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }
  }

  function openTripPlanner() {
    document.getElementById("trip-planner")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  function handleSearch(value: string) {
    setSearchValue(value);
    setSelectedCityId(findExactCity(value)?.id ?? "");
    setSelectedMode(null);
    setSearchIndex(0);
    setSearchOpen(true);
  }

  function confirmLeg() {
    if (!currentQuote || !selectedMode || travelingLeg || finished || journeyStatus === "leg-limit") return;
    const validation = validateMove(currentCityId, selectedCityId, selectedMode, visited, legs.length, moveRule);
    if (!validation.valid) return;
    setTravelingLeg(validation.connection);
  }

  function finishTravel() {
    if (!travelingLeg) return;
    const completedLegs = [...legs, ...expandConnection(travelingLeg)];
    setLegs(completedLegs);
    setTravelingLeg(null);
    setSelectedCityId(challenge.destination);
    setSearchValue(cityLabel(destination));
    setSearchOpen(false);
    setSelectedMode(null);
    if (travelingLeg.destination === challenge.destination) {
      setRouteView("yours");
      recordDailyResult(completedLegs);
    }
  }

  function startPractice() {
    const route = generatePracticeRoute(mode === "practice" ? challenge : undefined);
    setMode("practice");
    setChallenge(displayChallenge({ ...challenge, category: route.category, origin: route.origin, destination: route.destination }, 0));
    setLegs([]);
    setSelectedCityId(route.destination);
    const target = getCity(route.destination)!;
    setSearchValue(cityLabel(target));
    setSearchOpen(false);
    setSelectedMode(null);
    setTravelingLeg(null);
    setRouteView("yours");
  }

  function returnToDaily() {
    const daily = generateDailyChallenge();
    setMode("daily");
    setChallenge(daily);
    setSelectedCityId(daily.destination);
    const target = getCity(daily.destination)!;
    setSearchValue(cityLabel(target));
    setSearchOpen(false);
    setSelectedMode(null);
    setTravelingLeg(null);
    setRouteView("yours");
    setLegs(readDailyLegs(daily));
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const displayedLegs = finished && routeView === "best" && bestRoute && (mode !== "daily" || searchComplete) ? bestRoute.legs : legs;
  const visibleMapModes = HELP_MODES.filter((transport) => displayedLegs.some((leg) => leg.mode === transport) || travelingLeg?.mode === transport);
  const routeModes = legs.map((leg) => MODE_INFO[leg.mode]);
  const averageScore = stats.scores.length ? Math.round(stats.scores.reduce((total, value) => total + value, 0) / stats.scores.length) : 0;
  const yesterday = new Date(`${challenge.date}T00:00:00Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const displayedStreak = stats.completedDates.includes(challenge.date) || stats.completedDates.includes(yesterday.toISOString().slice(0, 10)) ? stats.currentStreak : 0;

  return <main className="app-shell">
    <dialog ref={rulesDialog} className="rules-dialog" aria-labelledby="rules-title" aria-describedby="rules-intro">
      <div className="rules-content">
        <p className="rules-kicker">WELCOME TO GLOBALTOURIST</p>
        <h2 id="rules-title" tabIndex={-1}>See the world, one stop at a time.</h2>
        <p id="rules-intro" className="rules-intro">Get from your starting city to your destination while balancing the cost and time of your journey.</p>
        <ol className="rules-list">
          <li><strong>Choose your next city.</strong> Colored cities are reachable from your current city; grey cities are unavailable. A purple ring marks your starting city even when you are there or cannot return directly. Tap a colored city or use the connections list. Transport filters change which cities are available. Tap the question mark on the map to show or hide dashed lines to available cities.</li>
          <li><strong>Pick how to travel.</strong> Compare the estimated cost and time, then confirm your move.</li>
          <li><strong>Plan your route.</strong> You have up to {MAX_LEGS} legs and can return to cities you have visited. Each trip counts toward your total; bus journeys count the mapped stops they pass through, while walking counts as one leg.</li>
          <li><strong>Reach your destination.</strong> Your score rewards a balance of cost and time. Explore the daily route or try a random practice journey.</li>
        </ol>
        <p className="rules-note">Routes, fares and travel times are game estimates.</p>
        <button type="button" className="rules-dismiss" onClick={() => rulesDialog.current?.close()}>Start exploring <ArrowRight size={18} /></button>
      </div>
    </dialog>
    <header className="topbar">
      <a className="brand" href="#top" aria-label="GlobalTourist home"><span className="brand-mark"><Globe2 size={21} strokeWidth={1.7} /></span><span>Global<span>Tourist</span></span></a>
      <div className="topbar-center"><span className="topbar-kicker">The travel game</span><span className="topbar-divider" /><span className="issue-number">{mode === "daily" ? `No. ${challenge.number}` : "Practice"}</span></div>
      <div className="topbar-actions">
        <button type="button" className="rules-open" aria-label="How to play" title="How to play" onClick={() => openRulesDialog(rulesDialog.current)}><CircleHelp size={19} /></button>
        <button className={`mode-switch ${mode === "practice" ? "mode-switch--practice" : ""}`} onClick={mode === "daily" ? startPractice : returnToDaily}>
          <RotateCcw size={15} />{mode === "daily" ? "Practice" : "Daily puzzle"}
        </button>
      </div>
    </header>

    <section className="trip-heading" id="top">
      <div className="trip-heading-copy">
        <div className="eyebrow"><span className="eyebrow-dot" />{mode === "daily" ? "TODAY'S JOURNEY" : "PRACTICE JOURNEY"}<span className="eyebrow-divider">·</span>{mode === "daily" ? new Date(`${challenge.date}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" }) : challenge.category.toUpperCase()}</div>
        <div className="destination-line">
          <div className="city-endpoint"><span className="endpoint-label">FROM</span><h1>{origin.name}</h1><p>{cityCountry(origin)}</p></div>
          <div className="trip-connector"><span /><ArrowRight size={20} /><span /></div>
          <div className="city-endpoint city-endpoint--arrival"><span className="endpoint-label">TO</span><h1>{destination.name}</h1><p>{cityCountry(destination)}</p></div>
        </div>
      </div>
      <div className="daily-status">
        <div className="daily-status-head"><span>{mode === "daily" ? "NEXT ROUTE IN" : "PRACTICE SESSION"}</span><Compass size={17} /></div>
        <strong>{mode === "daily" ? formatCountDown(nextPuzzleAt - clock) : "NO LIMIT"}</strong>
        <div className="daily-status-foot"><span>{mode === "daily" ? `PUZZLE ${challenge.number}` : "PLAY YOUR WAY"}</span><span className="status-live"><i />{finished && (mode !== "daily" || dailyCompleted) ? "COMPLETED" : "IN PROGRESS"}</span></div>
      </div>
    </section>

    <section className="play-layout">
      <aside className="control-column">
        <div className="live-stats" aria-label="Journey totals">
          <div className="live-stat"><span>SPENT</span><strong>{formatMoney(journey.costUsd)}</strong><small>USD · EST.</small></div>
          <div className="live-stat"><span>ELAPSED</span><strong>{formatDuration(journey.durationMinutes)}</strong><small>TRAVEL TIME</small></div>
          <div className="live-stat"><span>LEGS</span><strong>{legs.length}<i> / {MAX_LEGS}</i></strong><small>COMPLETED</small></div>
        </div>

        {finished ? <section className="result-panel">
          <div className="result-emblem"><Trophy size={22} /></div>
          <p className="eyebrow">DESTINATION REACHED</p>
          <div className="final-score"><strong>{score}</strong><span>/ 1,000</span></div>
          <h2>{getTier(score, reachedDestination)}</h2>
          <div className="result-metrics"><span>{formatMoney(journey.costUsd)}<small>EXPENSES</small></span><span>{formatDuration(journey.durationMinutes)}<small>IN TRANSIT</small></span><span>{formatDistance(journey.distanceKm)}<small>DISTANCE</small></span></div>
          <div className="used-modes"><span>YOUR MODES</span>{routeModes.length ? routeModes.map((item, index) => <i key={`${item.label}-${index}`} className={`mode-dot mode-dot--${item.className}`} title={item.label}><item.icon size={13} /></i>) : <small>None</small>}</div>
          {mode === "daily" && benchmarks && <div className="comparison-list"><div><span>Reference route</span><strong>{formatMoney(benchmarks.bestBalancedJourney.costUsd)} <i>· {formatDuration(benchmarks.bestBalancedJourney.durationMinutes)}</i></strong></div></div>}
          {mode === "practice" && benchmarks && <div className="comparison-list">
            <div><span>Cheapest possible</span><strong>{formatMoney(benchmarks.cheapestJourney.costUsd)} <i>· {formatDuration(benchmarks.cheapestJourney.durationMinutes)}</i></strong></div>
            <div><span>Fastest possible</span><strong>{formatMoney(benchmarks.fastestJourney.costUsd)} <i>· {formatDuration(benchmarks.fastestJourney.durationMinutes)}</i></strong></div>
            <div><span>Best balance</span><strong>{formatMoney(benchmarks.bestBalancedJourney.costUsd)} <i>· {formatDuration(benchmarks.bestBalancedJourney.durationMinutes)}</i></strong></div>
          </div>}
          <ScoringExplanation mode={mode} />
          {reachedDestination && <section className="best-route" aria-live="polite">
            <div className="best-route-heading"><h3>{mode === "daily" && !searchComplete ? "Finding a better route…" : "Route comparison"}</h3>{routeView === "best" && bestRoute && (mode !== "daily" || searchComplete) && <span>{formatMoney(bestRoute.costUsd)} · {formatDuration(bestRoute.durationMinutes)}</span>}</div>
            {mode === "daily" && !searchComplete ? <p>Comparing possible journeys within the leg limit.</p> : bestRoute ? <>
              <button type="button" className="text-action" onClick={() => setRouteView((view) => view === "best" ? "yours" : "best")}>{routeView === "best" ? "Show your route on map" : "Show comparison route on map"}</button>
              {routeView === "best" && <><p>{bestRouteLabel}</p><ol className="best-route-legs">{bestRoute.legs.map((leg, index) => {
                const Icon = MODE_INFO[leg.mode].icon;
                return <li key={`${leg.id}-${index}`}><Icon size={16} /><span><strong>{getCity(leg.origin)?.name} → {getCity(leg.destination)?.name}</strong><small>{MODE_INFO[leg.mode].label} · {formatMoney(leg.costUsd)} · {formatDuration(leg.durationMinutes)}</small></span></li>;
              })}</ol>
              {mode === "daily" && !searchedRoute?.optimal && <p>{searchedRoute ? "This is the best route found in a limited search; another route may score higher." : "Route search was unavailable. This is the better of your journey and the reference route."}</p>}
              </>}
            </> : <p>Route comparison is unavailable.</p>}
          </section>}
          <button className="share-button" onClick={copyResult}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy spoiler-free result"}</button>
          {mode === "practice" ? <button className="text-action" onClick={startPractice}><RotateCcw size={14} />Try another route</button> : <p className="share-note">Shared results include the endpoints and modes, never your stopovers.</p>}
        </section> : <>
          <div className="move-panel" id="trip-planner">
            <div className="panel-title"><div><h2>Plan your next stop</h2></div></div>
            <div className="city-search" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }}>
              <label className="search-field"><Search size={18} /><input type="search" value={searchValue} onChange={(event) => handleSearch(event.target.value)} onFocus={() => setSearchOpen(true)} onKeyDown={(event) => {
                if (event.key === "ArrowDown" && searchResults.length) { event.preventDefault(); setSearchOpen(true); setSearchIndex((index) => Math.min(index + 1, searchResults.length - 1)); }
                if (event.key === "ArrowUp" && searchResults.length) { event.preventDefault(); setSearchIndex((index) => Math.max(index - 1, 0)); }
                if (event.key === "Enter" && searchOpen && searchResults[searchIndex]) { event.preventDefault(); chooseCity(searchResults[searchIndex].id); }
                if (event.key === "Escape") setSearchOpen(false);
              }} placeholder="Search for a city" aria-label="Search for a city" role="combobox" aria-autocomplete="list" aria-expanded={searchOpen && searchResults.length > 0} aria-controls={searchOpen && searchResults.length ? "city-search-results" : undefined} aria-activedescendant={searchOpen && searchResults[searchIndex] ? `city-result-${searchResults[searchIndex].id}` : undefined} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" /></label>
              {searchOpen && searchValue.trim() && (searchResults.length ? <ul className="city-search-results" id="city-search-results" role="listbox" aria-label="Matching cities">{searchResults.map((city, index) => <li key={city.id} role="presentation"><button type="button" id={`city-result-${city.id}`} role="option" aria-selected={index === searchIndex} className={index === searchIndex ? "is-active" : ""} onPointerDown={(event) => event.preventDefault()} onClick={() => chooseCity(city.id)}><span>{city.name}<small>{cityCountry(city)}</small></span>{visited.includes(city.id) && <small>Visited</small>}</button></li>)}</ul> : <div className="city-search-empty">No cities found.</div>)}
            </div>
            <p className="current-location"><LocateFixed size={13} />You are in <strong>{currentCity.name}</strong></p>
            {journeyStatus === "leg-limit" && <p className="warning-text" role="status">You have used all {MAX_LEGS} legs for this journey.</p>}

            <div className="section-rule"><span>HOW WILL YOU TRAVEL?</span><span className="rule-line" /></div>
            <div className="transport-options">
              {(Object.keys(MODE_INFO) as TransportMode[]).map((transport) => {
                const option = MODE_INFO[transport];
                const Icon = option.icon;
                const connection = availableConnections.find((item) => item.mode === transport);
                const available = !!connection;
                return <button key={transport} type="button" aria-pressed={selectedMode === transport} className={`transport-option transport-option--${option.className} ${selectedMode === transport ? "is-selected" : ""} ${!available ? "is-unavailable" : ""}`} disabled={!available || travelingLeg !== null} onClick={() => setSelectedMode(transport)} title={available ? `Travel by ${option.label.toLowerCase()}` : `No curated ${option.label.toLowerCase()} connection for this city pair`}>
                  <Icon size={18} strokeWidth={1.8} /><span>{option.label}</span>{connection && <small>{formatMoney(connection.costUsd)} · {formatDuration(connection.durationMinutes)}</small>}{selectedMode === transport && <Check className="transport-check" size={13} />}
                </button>;
              })}
            </div>

            {currentQuote ? <div className="quote-panel">
              <div className="quote-header"><span>TRIP ESTIMATE</span><span className={`quote-mode quote-mode--${MODE_INFO[currentQuote.mode].className}`}>{MODE_INFO[currentQuote.mode].label.toUpperCase()}</span></div>
              <div className="quote-city-line"><span>{currentCity.name}</span><ArrowRight size={14} /><span>{selectedCity?.name}</span></div>
              {currentQuote.segments && <p className="current-location">Via {currentQuote.segments.slice(0, -1).map((leg) => getCity(leg.destination)?.name).join(" → ")} · {currentQuote.segments.length} legs</p>}
              <div className="quote-values"><span><strong>{formatMoney(currentQuote.costUsd)}</strong><small>COST</small></span><span><strong>{formatDuration(currentQuote.durationMinutes)}</strong><small>DURATION</small></span><span><strong>{formatDistance(currentQuote.distanceKm)}</strong><small>DISTANCE</small></span></div>
              <button className="confirm-button" onClick={confirmLeg} disabled={!selectedMode || !currentQuote || !!travelingLeg || journeyStatus === "leg-limit"}>
                {travelingLeg ? <><span className="button-spinner" />On the way</> : <>Confirm journey leg<ArrowRight size={17} /></>}
              </button>
              <p className="estimate-note">{currentQuote.evidence}. Fixed game estimates; fares vary and exclude meals and accommodation. {currentQuote.sourceUrl ? <>Service reference: <a href={currentQuote.sourceUrl} target="_blank" rel="noreferrer">view source</a> (checked {currentQuote.checkedOn}); price is an estimate.</> : "This connection has not yet been source-verified."}</p>
            </div> : <div className="no-connection"><MapPin size={16} /><span>{!selectedCity ? "Choose a city from the search or map." : selectedCityId === currentCityId ? "Choose a different city." : availableConnections.length ? "Choose a transport mode to see the trip estimate." : unavailableReason && !unavailableReason.valid ? ({ "destination-too-early": `Reach the destination on leg ${minimumLegs} or later.`, "destination-passed": "This itinerary passes through your destination. Choose it as your stop instead.", "leg-limit": `This itinerary would exceed ${MAX_LEGS} legs.`, "unknown-city": "Choose a city on the map.", "same-city": "Choose a different city.", "unavailable-connection": "No connection mapped yet." })[unavailableReason.reason] : "No connection mapped yet. Try another city or open connection help."}</span></div>}
            <ScoringExplanation mode={mode} />
          </div>

          <section className="route-ledger">
            <div className="ledger-heading"><h2>Journey log</h2></div>
            {legs.length ? <ol className="ledger-list">{legs.map((leg, index) => {
              const Icon = MODE_INFO[leg.mode].icon;
              return <li key={`${leg.id}-${index}`}><span className={`ledger-icon ledger-icon--${MODE_INFO[leg.mode].className}`}><Icon size={13} /></span><span className="ledger-route"><strong>{getCity(leg.origin)?.name}</strong><small>{MODE_INFO[leg.mode].label.toLowerCase()} to {getCity(leg.destination)?.name}</small></span><span className="ledger-number">{String(index + 1).padStart(2, "0")}</span></li>;
            })}</ol> : <div className="ledger-empty"><p>No legs yet.</p><ArrowLeftRight size={16} /></div>}
            {!finished && <div className="remaining-legs"><span>LEGS REMAINING</span><div>{Array.from({ length: MAX_LEGS }, (_, index) => <i key={index} className={index < legs.length ? "filled" : ""} />)}</div><small>{MAX_LEGS - legs.length} LEFT</small></div>}
          </section>
        </>}

        <section className="record-strip">
          <div className="record-icon"><Sparkles size={16} /></div>
          <div className="record-main"><span>YOUR STATS</span><strong>{displayedStreak}<small> DAY STREAK</small></strong></div>
          <div className="record-detail"><span>BEST {stats.longestStreak} DAYS</span><span>AVG {stats.scores.length ? averageScore : "—"}</span></div>
        </section>
      </aside>

      <section className="map-column" aria-label="Interactive route map">
        <div className="map-frame">
          <div className="map-topline"><span><i />WORLD ATLAS</span><span>{cities.length} CITIES · {MAX_LEGS} LEGS MAX</span></div>
          <WorldMap originId={challenge.origin} destinationId={challenge.destination} currentId={currentCityId} selectedId={selectedCityId} completedLegs={displayedLegs} travelingLeg={travelingLeg ?? undefined} helpConnections={helpConnections} showConnectionLines={showConnectionLines} journeyComplete={finished} selectionEnabled={!finished && !travelingLeg && journeyStatus !== "leg-limit"} onSelectCity={chooseCity} onTravelComplete={finishTravel} />
          {!finished && <button type="button" className="map-connections-toggle" aria-label="Show connection lines" title={showConnectionLines ? "Hide connection lines" : "Show connection lines"} aria-pressed={showConnectionLines} onClick={() => setShowConnectionLines((visible) => !visible)}>?</button>}
          <div className="map-current-tag"><MapPin size={14} /><span>YOU ARE HERE</span><strong>{currentCity.name}</strong></div>
          {travelingLeg && <div className="map-travel-status"><span className="travel-status-pulse" />TRAVEL IN PROGRESS</div>}
          {visibleMapModes.length > 0 && <div className="map-mode-key" aria-label="Journey route colors">{visibleMapModes.map((transport) => <span key={transport}><svg width="30" height="8" viewBox="0 0 30 8" aria-hidden="true"><line x1="1.5" y1="4" x2="28.5" y2="4" stroke={MODE_COLORS[transport]} strokeWidth="3" strokeOpacity="0.8" strokeLinecap="round" /></svg>{MODE_INFO[transport].label}</span>)}</div>}
          <div className="map-legend"><span><i className="legend-start" />START</span><span><i className="legend-current" />YOU</span><span><i className="legend-reachable" />AVAILABLE</span><span><i className="legend-hub" />HUB</span><span><i className="legend-unreachable" />UNAVAILABLE</span><span><i className="legend-destination" />DESTINATION</span></div>
        </div>
        <div className="map-caption"><div><span className="caption-number">MAP</span><span>{finished ? (routeView === "best" && bestRoute && (mode !== "daily" || searchComplete) ? `Showing ${bestRouteLabel.toLowerCase()}.` : "Showing your completed route.") : `${showConnectionLines ? "Dashed lines show available connections. " : ""}Colored cities are reachable from ${currentCity.name}; grey cities are unavailable. Tap a colored city to plan your next stop.`}</span></div><span className="map-scale-note">ROUTES ARE APPROXIMATE</span></div>
        {!finished && selectedCity && helpDestinations.some((group) => group.city.id === selectedCityId) && <button type="button" className="map-plan-button" onClick={openTripPlanner}>Plan a trip to {selectedCity.name}<ArrowRight size={16} /></button>}

        <section className="connection-help" id="connection-help" aria-labelledby="connection-help-heading">
          <div className="help-header"><div><span className="help-kicker">AVAILABLE CONNECTIONS</span><h2 id="connection-help-heading">From {currentCity.name}</h2></div><span className="help-count">{helpDestinations.length} {helpDestinations.length === 1 ? "DESTINATION" : "DESTINATIONS"}</span></div>
          <p className="help-intro">Choose a mode to filter the map and list. Select a city to plan a leg.</p>
          <div className="help-filters" role="group" aria-label="Filter connections by transport mode">{HELP_MODES.map((transport) => {
            const option = MODE_INFO[transport];
            const Icon = option.icon;
            const active = helpModes.includes(transport);
            return <button key={transport} type="button" className={`help-filter ${active ? "is-active" : ""}`} aria-pressed={active} onClick={() => toggleHelpMode(transport)}><i style={{ backgroundColor: MODE_COLORS[transport] }} /><Icon size={13} style={{ color: MODE_COLORS[transport] }} />{option.label}</button>;
          })}</div>
          {helpDestinations.length ? <ul className="help-destinations">{helpDestinations.map(({ city, modes: availableModes, visited: alreadyVisited }) => <li key={city.id}>
            <button className={`help-destination ${selectedCityId === city.id ? "is-selected" : ""}`} type="button" disabled={finished || !!travelingLeg || journeyStatus === "leg-limit"} onClick={() => chooseHelpCity(city.id)}>
              <span className="help-city"><strong>{city.name}</strong><small>{cityCountry(city)}{alreadyVisited ? " · Visited" : ""}</small></span>
              <span className="help-city-modes">{availableModes.map((transport) => <span key={transport} className="help-mode-badge"><i style={{ backgroundColor: MODE_COLORS[transport] }} />{MODE_INFO[transport].label}</span>)}</span>
              <ArrowRight size={15} className="help-city-arrow" />
            </button>
          </li>)}</ul> : <p className="help-empty">No connections match these modes. Turn a mode on to see its destinations.</p>}
          <p className="help-note">The list and map show available stops for the selected transport modes. Dashed connection lines use the same mode colors as the filters.</p>
        </section>

        {finished && <section className="postgame-panel">
          <div className="postgame-title"><div><span className="section-index">03</span><h2>After the journey</h2></div><span>{reachedDestination ? "ROUTE REVIEW" : "THE LONG WAY ROUND"}</span></div>
          <div className="postgame-grid"><div><span>YOUR ROUTE</span><strong>{routeName(legs)}</strong></div><div><span>{bestRouteLabel.toUpperCase()}</span><strong>{mode === "daily" && !searchComplete ? "Finding a route…" : !bestRoute ? "No route found" : routeView === "best" ? routeName(bestRoute.legs) : "Select the comparison route to view it."}</strong></div><div><span>TRAVEL DISTANCE</span><strong>{formatDistance(journey.distanceKm)}</strong></div></div>
        </section>}
      </section>
    </section>

    <footer className="page-footer"><span>GlobalTourist</span><span>Prices and travel times are estimates.</span><span className="footer-results">{stats.results.slice(0, 3).map((result) => <span key={result.date}>#{result.number} · {result.score}</span>)}</span></footer>
  </main>;
}
