"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  CarFront,
  Compass,
  Copy,
  Footprints,
  Globe2,
  LocateFixed,
  MapPin,
  Plane,
  RotateCcw,
  Search,
  Ship,
  Sparkles,
  Trophy,
  TrainFront,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { generateDailyChallenge } from "@/lib/daily-challenge";
import { calculateScore, canCompleteJourney, getChallengeBenchmarks, MAX_LEGS, summarizeJourney, validateMove } from "@/lib/game-engine";
import { normalizeSavedLegs } from "@/lib/persistence";
import { cities, getCity, getConnections } from "@/lib/transport-data";
import type { ChallengeCategory, Connection, DailyChallenge, TransportMode } from "@/lib/types";

const WorldMap = dynamic(() => import("@/components/WorldMap"), {
  ssr: false,
  loading: () => <div className="map-loading"><Globe2 size={27} /><span>Unfolding the atlas…</span></div>,
});

type GameMode = "daily" | "practice";
type ResultRecord = { date: string; number: number; score: number; origin: string; destination: string; costUsd: number; durationMinutes: number };
type PlayerStats = { currentStreak: number; longestStreak: number; scores: number[]; results: ResultRecord[]; completedDates: string[] };
type SavedGame = { legs: Connection[]; finished: boolean };

const EMPTY_STATS: PlayerStats = { currentStreak: 0, longestStreak: 0, scores: [], results: [], completedDates: [] };
const PRACTICE_ROUTES: { category: ChallengeCategory; origin: string; destination: string }[] = [
  { category: "Regional", origin: "paris", destination: "amsterdam" },
  { category: "Cross-country", origin: "new-york", destination: "los-angeles" },
  { category: "International", origin: "london", destination: "rome" },
  { category: "Island hop", origin: "rome", destination: "santorini" },
  { category: "Intercontinental", origin: "new-york", destination: "tokyo" },
];

const MODE_INFO: Record<TransportMode, { label: string; icon: LucideIcon; className: string }> = {
  walk: { label: "Walk", icon: Footprints, className: "walk" },
  drive: { label: "Drive", icon: CarFront, className: "drive" },
  fly: { label: "Fly", icon: Plane, className: "fly" },
  boat: { label: "Boat", icon: Ship, className: "boat" },
  train: { label: "Train", icon: TrainFront, className: "train" },
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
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

function displayChallenge(challenge: DailyChallenge, number: number) {
  return { ...challenge, number };
}

function canContinueJourney(challenge: DailyChallenge, legs: Connection[]) {
  const citiesVisited = [challenge.origin, ...legs.map((leg) => leg.destination)];
  const current = citiesVisited[citiesVisited.length - 1];
  return canCompleteJourney(current, challenge.destination, MAX_LEGS - legs.length, citiesVisited.slice(0, -1));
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

export default function GamePage() {
  const [challenge, setChallenge] = useState(() => generateDailyChallenge(new Date()));
  const [mode, setMode] = useState<GameMode>("daily");
  const [legs, setLegs] = useState<Connection[]>(() => normalizeSavedLegs(readStored<SavedGame>(`globetrek:daily:${challenge.date}`, { legs: [], finished: false }).legs, challenge.origin));
  const [selectedCityId, setSelectedCityId] = useState(challenge.destination);
  const [searchValue, setSearchValue] = useState(() => `${getCity(challenge.destination)?.name}, ${getCity(challenge.destination)?.country}`);
  const [selectedMode, setSelectedMode] = useState<TransportMode | null>(null);
  const [travelingLeg, setTravelingLeg] = useState<Connection | null>(null);
  const [stats, setStats] = useState<PlayerStats>(() => readStored("globetrek:stats", EMPTY_STATS));
  const [clock, setClock] = useState(() => Date.now());
  const [copied, setCopied] = useState(false);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const origin = getCity(challenge.origin)!;
  const destination = getCity(challenge.destination)!;
  const currentCityId = legs.length ? legs[legs.length - 1].destination : challenge.origin;
  const currentCity = getCity(currentCityId)!;
  const visited = [challenge.origin, ...legs.map((leg) => leg.destination)];
  const reachedDestination = currentCityId === challenge.destination;
  const finished = reachedDestination || legs.length >= MAX_LEGS || !canContinueJourney(challenge, legs);
  const journey = summarizeJourney(legs);
  const benchmarks = useMemo(() => getChallengeBenchmarks(challenge.origin, challenge.destination), [challenge.destination, challenge.origin]);
  const score = finished && reachedDestination && benchmarks ? calculateScore(journey.costUsd, journey.durationMinutes, benchmarks) : 0;
  const selectedCity = getCity(selectedCityId);
  const selectedVisited = visited.includes(selectedCityId);
  const availableConnections = selectedCity && !selectedVisited ? getConnections(currentCityId, selectedCityId) : [];
  const currentQuote = selectedMode ? availableConnections.find((connection) => connection.mode === selectedMode) : undefined;
  const previewLeg = travelingLeg ?? currentQuote;
  const nextPuzzleAt = Math.floor(clock / 86_400_000) * 86_400_000 + 86_400_000;
  const dailyCompleted = stats.completedDates.includes(challenge.date);
  const activeSessionKey = mode === "daily" ? `globetrek:daily:${challenge.date}` : "globetrek:practice";
  const shareText = `🌍 GlobalTourist #${challenge.number}\n${origin.name} → ${destination.name}\n${legs.map((leg) => ({ walk: "🚶", drive: "🚗", fly: "✈️", boat: "⛴️", train: "🚆" })[leg.mode]).join(" ") || "—"}\nScore: ${score}/1000`;

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setClock(now);
      if (mode !== "daily") return;
      const daily = generateDailyChallenge(new Date(now));
      if (daily.date === challenge.date) return;
      setChallenge(daily);
      setSelectedCityId(daily.destination);
      const target = getCity(daily.destination)!;
      setSearchValue(`${target.name}, ${target.country}`);
      setSelectedMode(null);
      setTravelingLeg(null);
      setLegs(normalizeSavedLegs(readStored<SavedGame>(`globetrek:daily:${daily.date}`, { legs: [], finished: false }).legs, daily.origin));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [challenge.date, mode]);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  useEffect(() => {
    const saved: SavedGame = { legs, finished };
    localStorage.setItem(activeSessionKey, JSON.stringify(saved));
  }, [activeSessionKey, finished, legs]);

  function recordDailyResult(completedLegs: Connection[]) {
    if (mode !== "daily" || stats.completedDates.includes(challenge.date)) return;
    const dateBefore = new Date(`${challenge.date}T00:00:00Z`);
    dateBefore.setUTCDate(dateBefore.getUTCDate() - 1);
    const yesterday = dateBefore.toISOString().slice(0, 10);
    const completedJourney = summarizeJourney(completedLegs);
    const arrived = completedLegs[completedLegs.length - 1]?.destination === challenge.destination;
    const nextScore = arrived && benchmarks ? calculateScore(completedJourney.costUsd, completedJourney.durationMinutes, benchmarks) : 0;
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
    setSearchValue(`${city.name}, ${city.country}`);
    setSelectedMode(null);
  }

  function handleSearch(value: string) {
    setSearchValue(value);
    const normalized = value.trim().toLowerCase();
    const match = cities.find((city) => `${city.name}, ${city.country}`.toLowerCase() === normalized || city.name.toLowerCase() === normalized);
    if (match) {
      setSelectedCityId(match.id);
      setSelectedMode(null);
    }
  }

  function confirmLeg() {
    if (!currentQuote || !selectedMode || travelingLeg || finished) return;
    const validation = validateMove(currentCityId, selectedCityId, selectedMode, visited, legs.length);
    if (!validation.valid) return;
    setTravelingLeg(validation.connection);
    timeoutRef.current = setTimeout(() => {
      const completedLegs = [...legs, validation.connection];
      setLegs(completedLegs);
      setTravelingLeg(null);
      setSelectedCityId(challenge.destination);
      setSearchValue(`${destination.name}, ${destination.country}`);
      setSelectedMode(null);
      if (validation.connection.destination === challenge.destination || completedLegs.length >= MAX_LEGS || !canContinueJourney(challenge, completedLegs)) recordDailyResult(completedLegs);
    }, 1450);
  }

  function undoLeg() {
    if (finished || travelingLeg || legs.length === 0) return;
    setLegs((previous) => previous.slice(0, -1));
  }

  function startPractice() {
    const nextIndex = mode === "practice" ? (practiceIndex + 1) % PRACTICE_ROUTES.length : practiceIndex;
    const route = PRACTICE_ROUTES[nextIndex];
    setPracticeIndex(nextIndex);
    setMode("practice");
    setChallenge(displayChallenge({ ...challenge, category: route.category, origin: route.origin, destination: route.destination }, 0));
    setLegs([]);
    setSelectedCityId(route.destination);
    const target = getCity(route.destination)!;
    setSearchValue(`${target.name}, ${target.country}`);
    setSelectedMode(null);
    setTravelingLeg(null);
  }

  function returnToDaily() {
    const daily = generateDailyChallenge();
    setMode("daily");
    setChallenge(daily);
    setSelectedCityId(daily.destination);
    const target = getCity(daily.destination)!;
    setSearchValue(`${target.name}, ${target.country}`);
    setSelectedMode(null);
    setTravelingLeg(null);
    try {
      const saved = localStorage.getItem(`globetrek:daily:${daily.date}`);
      const savedGame = saved ? JSON.parse(saved) as SavedGame : { legs: [], finished: false };
      setLegs(normalizeSavedLegs(savedGame.legs, daily.origin));
    } catch {
      setLegs([]);
    }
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

  const routeModes = legs.map((leg) => MODE_INFO[leg.mode]);
  const averageScore = stats.scores.length ? Math.round(stats.scores.reduce((total, value) => total + value, 0) / stats.scores.length) : 0;
  const yesterday = new Date(`${challenge.date}T00:00:00Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const displayedStreak = stats.completedDates.includes(challenge.date) || stats.completedDates.includes(yesterday.toISOString().slice(0, 10)) ? stats.currentStreak : 0;

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="GlobalTourist home"><span className="brand-mark"><Globe2 size={21} strokeWidth={1.7} /></span><span>Global<span>Tourist</span></span></a>
      <div className="topbar-center"><span className="topbar-kicker">A DAILY GEOGRAPHY GAME</span><span className="topbar-divider" /><span className="issue-number">{mode === "daily" ? `FIELD NOTE Nº ${challenge.number}` : "PRACTICE ATLAS"}</span></div>
      <button className={`mode-switch ${mode === "practice" ? "mode-switch--practice" : ""}`} onClick={mode === "daily" ? startPractice : returnToDaily}>
        <RotateCcw size={15} />{mode === "daily" ? "Practice" : "Daily puzzle"}
      </button>
    </header>

    <section className="trip-heading" id="top">
      <div className="trip-heading-copy">
        <div className="eyebrow"><span className="eyebrow-dot" />{mode === "daily" ? challenge.category.toUpperCase() : "UNLIMITED PRACTICE"}<span className="eyebrow-divider">/</span>{new Date(`${challenge.date}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</div>
        <div className="destination-line">
          <div className="city-endpoint"><span className="endpoint-label">DEPARTURE</span><h1>{origin.name}</h1><p>{origin.country}</p></div>
          <div className="trip-connector"><span /><ArrowRight size={20} /><span /></div>
          <div className="city-endpoint city-endpoint--arrival"><span className="endpoint-label">DESTINATION</span><h1>{destination.name}</h1><p>{destination.country}</p></div>
        </div>
      </div>
      <div className="daily-status">
        <div className="daily-status-head"><span>{mode === "daily" ? "NEXT ROUTE IN" : "PRACTICE SESSION"}</span><Compass size={17} /></div>
        <strong>{mode === "daily" ? formatCountDown(nextPuzzleAt - clock) : "NO LIMIT"}</strong>
        <div className="daily-status-foot"><span>{mode === "daily" ? `PUZZLE ${challenge.number}` : "PLAY YOUR WAY"}</span><span className="status-live"><i />{mode === "daily" && dailyCompleted ? "COMPLETED" : finished ? "ROUTE ENDED" : "IN PROGRESS"}</span></div>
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
          <p className="eyebrow">{reachedDestination ? "DESTINATION REACHED" : "JOURNEY ENDED"}</p>
          <div className="final-score"><strong>{score}</strong><span>/ 1,000</span></div>
          <h2>{getTier(score, reachedDestination)}</h2>
          {!reachedDestination && <p className="result-copy">{legs.length >= MAX_LEGS ? "Six legs are up. The destination is still out there." : "No loop-free connection remains to reach the destination."}</p>}
          <div className="result-metrics"><span>{formatMoney(journey.costUsd)}<small>EXPENSES</small></span><span>{formatDuration(journey.durationMinutes)}<small>IN TRANSIT</small></span><span>{journey.distanceKm.toLocaleString()} km<small>DISTANCE</small></span></div>
          <div className="used-modes"><span>YOUR MODES</span>{routeModes.length ? routeModes.map((item, index) => <i key={`${item.label}-${index}`} className={`mode-dot mode-dot--${item.className}`} title={item.label}><item.icon size={13} /></i>) : <small>None</small>}</div>
          {benchmarks && <div className="comparison-list">
            <div><span>Cheapest possible</span><strong>{formatMoney(benchmarks.cheapestJourney.costUsd)} <i>· {formatDuration(benchmarks.cheapestJourney.durationMinutes)}</i></strong></div>
            <div><span>Fastest possible</span><strong>{formatMoney(benchmarks.fastestJourney.costUsd)} <i>· {formatDuration(benchmarks.fastestJourney.durationMinutes)}</i></strong></div>
            <div><span>Best balance</span><strong>{formatMoney(benchmarks.bestBalancedJourney.costUsd)} <i>· {formatDuration(benchmarks.bestBalancedJourney.durationMinutes)}</i></strong></div>
          </div>}
          {reachedDestination && benchmarks && <p className="result-copy">A balanced route: {routeName(benchmarks.bestBalancedJourney.legs)}.</p>}
          <button className="share-button" onClick={copyResult}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Copied" : "Copy spoiler-free result"}</button>
          {mode === "practice" ? <button className="text-action" onClick={startPractice}><RotateCcw size={14} />Try another route</button> : <p className="share-note">Shared results include the endpoints and modes, never your stopovers.</p>}
        </section> : <>
          <div className="move-panel">
            <div className="panel-title"><div><span className="section-index">01</span><h2>Choose your next stop</h2></div><span className="panel-title-note">FROM {currentCity.name.toUpperCase()}</span></div>
            <label className="search-field"><Search size={16} /><input list="city-options" value={searchValue} onChange={(event) => handleSearch(event.target.value)} placeholder="Search a city or country" aria-label="Search for a city" /><datalist id="city-options">{cities.map((city) => <option key={city.id} value={`${city.name}, ${city.country}`} />)}</datalist></label>
            <p className="current-location"><LocateFixed size={13} />You are in <strong>{currentCity.name}</strong>{selectedVisited && selectedCityId !== currentCityId && <span className="warning-text"> · Already visited</span>}</p>

            <div className="section-rule"><span>02</span><span>CHOOSE A WAY THERE</span><span className="rule-line" /></div>
            <div className="transport-options">
              {(Object.keys(MODE_INFO) as TransportMode[]).map((transport) => {
                const option = MODE_INFO[transport];
                const Icon = option.icon;
                const available = availableConnections.some((connection) => connection.mode === transport);
                return <button key={transport} className={`transport-option transport-option--${option.className} ${selectedMode === transport ? "is-selected" : ""} ${!available ? "is-unavailable" : ""}`} disabled={!available || travelingLeg !== null} onClick={() => setSelectedMode(transport)} title={available ? `Travel by ${option.label.toLowerCase()}` : `No curated ${option.label.toLowerCase()} connection for this city pair`}>
                  <Icon size={18} strokeWidth={1.8} /><span>{option.label}</span>{selectedMode === transport && <Check className="transport-check" size={13} />}
                </button>;
              })}
            </div>

            {currentQuote ? <div className="quote-panel">
              <div className="quote-header"><span>TRIP ESTIMATE</span><span className={`quote-mode quote-mode--${MODE_INFO[currentQuote.mode].className}`}>{MODE_INFO[currentQuote.mode].label.toUpperCase()}</span></div>
              <div className="quote-city-line"><span>{currentCity.name}</span><ArrowRight size={14} /><span>{selectedCity?.name}</span></div>
              <div className="quote-values"><span><strong>{formatMoney(currentQuote.costUsd)}</strong><small>COST</small></span><span><strong>{formatDuration(currentQuote.durationMinutes)}</strong><small>DURATION</small></span><span><strong>{currentQuote.distanceKm.toLocaleString()} km</strong><small>DISTANCE</small></span></div>
              <button className="confirm-button" onClick={confirmLeg} disabled={!selectedMode || !currentQuote || !!travelingLeg}>
                {travelingLeg ? <><span className="button-spinner" />On the way</> : <>Confirm journey leg<ArrowRight size={17} /></>}
              </button>
              <p className="estimate-note">{currentQuote.evidence}. Fixed game estimates; fares vary and exclude meals and accommodation. {currentQuote.sourceUrl ? <>Service reference: <a href={currentQuote.sourceUrl} target="_blank" rel="noreferrer">view source</a> (checked {currentQuote.checkedOn}); price is an estimate.</> : "This connection has not yet been source-verified."}</p>
            </div> : <div className="no-connection"><MapPin size={16} /><span>{selectedVisited ? "Choose a city you have not visited yet." : availableConnections.length ? "Choose a transport mode to see the trip estimate." : "No connection mapped yet. Our network is incomplete; try another city."}</span></div>}
          </div>

          <section className="route-ledger">
            <div className="ledger-heading"><h2>Journey log</h2><button onClick={undoLeg} disabled={legs.length === 0 || !!travelingLeg} aria-label="Undo last travel leg" title="Undo last leg"><Undo2 size={16} /></button></div>
            {legs.length ? <ol className="ledger-list">{legs.map((leg, index) => {
              const Icon = MODE_INFO[leg.mode].icon;
              return <li key={`${leg.id}-${index}`}><span className={`ledger-icon ledger-icon--${MODE_INFO[leg.mode].className}`}><Icon size={13} /></span><span className="ledger-route"><strong>{getCity(leg.origin)?.name}</strong><small>{MODE_INFO[leg.mode].label.toLowerCase()} to {getCity(leg.destination)?.name}</small></span><span className="ledger-number">{String(index + 1).padStart(2, "0")}</span></li>;
            })}</ol> : <div className="ledger-empty"><span>01</span><p>Your first leg is waiting.</p><ArrowLeftRight size={16} /></div>}
            {!finished && <div className="remaining-legs"><span>ROUTE CAPACITY</span><div>{Array.from({ length: MAX_LEGS }, (_, index) => <i key={index} className={index < legs.length ? "filled" : ""} />)}</div><small>{MAX_LEGS - legs.length} LEFT</small></div>}
          </section>
        </>}

        <section className="record-strip">
          <div className="record-icon"><Sparkles size={16} /></div>
          <div className="record-main"><span>YOUR FIELD RECORD</span><strong>{displayedStreak}<small> DAY STREAK</small></strong></div>
          <div className="record-detail"><span>BEST {stats.longestStreak} DAYS</span><span>AVG {stats.scores.length ? averageScore : "—"}</span></div>
        </section>
      </aside>

      <section className="map-column" aria-label="Interactive route map">
        <div className="map-frame">
          <div className="map-topline"><span><i />WORLD ATLAS</span><span>{cities.length} CITIES · {MAX_LEGS} LEGS MAX</span></div>
          <WorldMap originId={challenge.origin} destinationId={challenge.destination} currentId={currentCityId} selectedId={selectedCityId} completedLegs={legs} previewLeg={previewLeg ?? undefined} travelingLeg={travelingLeg ?? undefined} onSelectCity={chooseCity} />
          <div className="map-current-tag"><MapPin size={14} /><span>YOU ARE HERE</span><strong>{currentCity.name}</strong></div>
          {travelingLeg && <div className="map-travel-status"><span className="travel-status-pulse" />TRAVEL IN PROGRESS</div>}
          <div className="map-legend"><span><i className="legend-start" />START</span><span><i className="legend-current" />YOU</span><span><i className="legend-destination" />DESTINATION</span></div>
        </div>
        <div className="map-caption"><div><span className="caption-number">01 / MAP</span><span>Click a marked city to plan your next connection.</span></div><span className="map-scale-note">SCHEMATIC ROUTES · NOT LIVE NAVIGATION</span></div>

        {finished && <section className="postgame-panel">
          <div className="postgame-title"><div><span className="section-index">03</span><h2>After the journey</h2></div><span>{reachedDestination ? "ROUTE REVIEW" : "THE LONG WAY ROUND"}</span></div>
          <div className="postgame-grid"><div><span>YOUR ROUTE</span><strong>{routeName(legs)}</strong></div><div><span>LOWEST-LOSS ROUTE</span><strong>{benchmarks ? routeName(benchmarks.bestBalancedJourney.legs) : "No route found"}</strong></div><div><span>TRAVEL DISTANCE</span><strong>{journey.distanceKm.toLocaleString()} km</strong></div></div>
        </section>}
      </section>
    </section>

    <footer className="page-footer"><span>GLOBALTOURIST <i>·</i> PLAN THE PATH, NOT JUST THE ARRIVAL.</span><span>FIXED ESTIMATES · NO LIVE PRICES OR TIMETABLES</span><span className="footer-results">{stats.results.slice(0, 3).map((result) => <span key={result.date}>#{result.number} · {result.score}</span>)}</span></footer>
  </main>;
}
