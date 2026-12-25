"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { getHelpLine, MODE_COLORS, MODE_DASHES } from "@/lib/connection-help";
import { canSelectMapCity, mapCityKind, type MapCityKind } from "@/lib/map-city-state";
import { cityCountry } from "@/lib/city-search";
import { minimumWorldZoom } from "@/lib/map-bounds";
import { cities, getCity, transportConnections } from "@/lib/transport-data";
import type { Connection, GeoPoint } from "@/lib/types";

type WorldMapProps = {
  originId: string;
  destinationId: string;
  currentId: string;
  selectedId: string;
  completedLegs: Connection[];
  travelingLeg?: Connection;
  helpConnections: Connection[];
  showConnectionLines: boolean;
  journeyComplete: boolean;
  selectionEnabled: boolean;
  onSelectCity: (cityId: string) => void;
  onTravelComplete: () => void;
};

// Web Mercator's usable latitude range, with just one copy of the world.
const WORLD_BOUNDS: L.LatLngBoundsExpression = [[-85.05112878, -180], [85.05112878, 180]];

// A hub has flights to at least eight distinct cities in the game network.
const flightDestinations = new Map<string, Set<string>>();
for (const connection of transportConnections) {
  if (connection.mode !== "fly") continue;
  const destinations = flightDestinations.get(connection.origin) ?? new Set<string>();
  destinations.add(connection.destination);
  flightDestinations.set(connection.origin, destinations);
}
const hubCities = new Set([...flightDestinations].filter(([, destinations]) => destinations.size >= 8).map(([id]) => id));

function markerIcon(kind: MapCityKind | "traveler") {
  const icon = kind === "traveler"
    ? "<span class=\"traveler-glyph\">✦</span>"
    : `<span class="atlas-marker atlas-marker--${kind}"><i></i></span>`;
  return L.divIcon({ className: "atlas-marker-shell", html: icon, iconSize: kind === "traveler" ? [34, 34] : [22, 22], iconAnchor: kind === "traveler" ? [17, 17] : [11, 11] });
}

function MapInteractions({ onSelectCity, currentId, reachableCities, journeyComplete, selectionEnabled }: { onSelectCity: (cityId: string) => void; currentId: string; reachableCities: ReadonlySet<string>; journeyComplete: boolean; selectionEnabled: boolean }) {
  useMapEvents({
    click(event) {
      let closest: { id: string; distance: number } | undefined;
      for (const city of cities) {
        const point = L.latLng(city.coordinates);
        const distance = event.latlng.distanceTo(point);
        if (!closest || distance < closest.distance) closest = { id: city.id, distance };
      }
      if (closest && closest.distance < 150_000 && canSelectMapCity(closest.id, { currentId, reachableCities, journeyComplete, selectionEnabled })) onSelectCity(closest.id);
    },
  });
  return null;
}

function KeepMapWithinWorld() {
  const map = useMap();

  useEffect(() => {
    const updateBounds = () => {
      map.invalidateSize({ animate: false, pan: false });
      const size = map.getSize();
      map.setMinZoom(minimumWorldZoom(size.x, size.y));
      map.panInsideBounds(WORLD_BOUNDS, { animate: false });
    };
    updateBounds();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateBounds);
    observer?.observe(map.getContainer());
    window.addEventListener("resize", updateBounds);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateBounds);
    };
  }, [map]);

  return null;
}

function ChallengeViewport({ originId, destinationId, currentId }: { originId: string; destinationId: string; currentId: string }) {
  const map = useMap();

  useEffect(() => {
    const origin = getCity(originId);
    if (!origin) return;
    // Start wide enough to show outgoing options, not only the puzzle endpoints.
    map.setView(origin.coordinates, map.getMinZoom(), { animate: false });
  }, [destinationId, map, originId]);

  useEffect(() => {
    const current = getCity(currentId);
    if (current) map.panTo(current.coordinates, { animate: false });
  }, [currentId, map]);

  return null;
}

function MovingTraveler({ connection, onComplete }: { connection?: Connection; onComplete: () => void }) {
  if (!connection) return null;
  return <TravelerAnimation key={connection.id} connection={connection} onComplete={onComplete} />;
}

function TravelerAnimation({ connection, onComplete }: { connection: Connection; onComplete: () => void }) {
  const [position, setPosition] = useState<GeoPoint>(connection.route[0][0]);
  const completeRef = useRef(onComplete);

  useEffect(() => { completeRef.current = onComplete; }, [onComplete]);

  useEffect(() => {
    let frame = 0;
    const startedAt = performance.now();
    const segments = Array.isArray(connection.route)
      ? connection.route.filter((segment) => Array.isArray(segment) && segment.length >= 2 && segment.every((point) => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)))
      : [];
    const totalSteps = segments.reduce((total, segment) => total + segment.length - 1, 0);
    if (totalSteps < 1) {
      completeRef.current();
      return;
    }
    const advance = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / 1400);
      let remainingSteps = progress * totalSteps;
      for (let index = 0; index < segments.length; index += 1) {
        const points = segments[index];
        const segmentSteps = points.length - 1;
        if (remainingSteps <= segmentSteps || index === segments.length - 1) {
          const localProgress = Math.min(segmentSteps, remainingSteps);
          const step = Math.min(segmentSteps - 1, Math.floor(localProgress));
          const ratio = progress === 1 ? 1 : Math.min(1, localProgress - step);
          const from = points[step];
          const to = points[step + 1];
          if (from && to) setPosition([from[0] + (to[0] - from[0]) * ratio, from[1] + (to[1] - from[1]) * ratio]);
          break;
        }
        remainingSteps -= segmentSteps;
      }
      if (progress < 1) frame = requestAnimationFrame(advance);
      else completeRef.current();
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [connection]);

  if (!position) return null;
  return <Marker position={position} icon={markerIcon("traveler")} zIndexOffset={1200} interactive={false} />;
}

function RouteLines({ legs, travelingLeg, helpConnections }: { legs: Connection[]; travelingLeg?: Connection; helpConnections: Connection[] }) {
  return <>
    {helpConnections.flatMap((connection, index) => getHelpLine(connection).map((segment, segmentIndex) => <Polyline key={`help-${connection.id}-${index}-${segmentIndex}`} positions={segment} pathOptions={{ color: MODE_COLORS[connection.mode], weight: 3, opacity: 0.75, dashArray: MODE_DASHES[connection.mode], interactive: false }} />))}
    {legs.flatMap((leg, index) => leg.route.map((segment, segmentIndex) => <Polyline key={`${leg.id}-${index}-${segmentIndex}`} positions={segment} pathOptions={{ color: MODE_COLORS[leg.mode], weight: 4, opacity: 0.9, lineCap: "round", interactive: false }} />))}
    {travelingLeg?.route.map((segment, index) => <Polyline key={`traveling-${index}`} positions={segment} pathOptions={{ color: MODE_COLORS[travelingLeg.mode], weight: 5, opacity: 0.96, interactive: false }} />)}
  </>;
}

export default function WorldMap({ originId, destinationId, currentId, selectedId, completedLegs, travelingLeg, helpConnections, showConnectionLines, journeyComplete, selectionEnabled, onSelectCity, onTravelComplete }: WorldMapProps) {
  const origin = getCity(originId);
  const reachableCities = useMemo(() => new Set(helpConnections.map((connection) => connection.destination)), [helpConnections]);

  return <MapContainer className="world-map" center={origin?.coordinates ?? [18, 0]} zoom={2} minZoom={2} maxZoom={10} maxBounds={WORLD_BOUNDS} maxBoundsViscosity={1} scrollWheelZoom zoomControl>
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      noWrap
    />
    <KeepMapWithinWorld />
    <ChallengeViewport originId={originId} destinationId={destinationId} currentId={currentId} />
    <MapInteractions onSelectCity={onSelectCity} currentId={currentId} reachableCities={reachableCities} journeyComplete={journeyComplete} selectionEnabled={selectionEnabled} />
    <RouteLines legs={completedLegs} travelingLeg={travelingLeg} helpConnections={showConnectionLines && !journeyComplete ? helpConnections : []} />
    {cities.map((city) => {
      const context = { currentId, destinationId, originId, selectedId, reachableCities, hubCities, journeyComplete, selectionEnabled };
      const kind = mapCityKind(city.id, context);
      const selectable = canSelectMapCity(city.id, context);
      return <Marker key={city.id} position={city.coordinates} icon={markerIcon(kind)} interactive={selectable} keyboard={selectable} eventHandlers={selectable ? { click: () => onSelectCity(city.id) } : {}}>
        <Tooltip direction="top" offset={[0, -8]}>{city.name}, {cityCountry(city)}</Tooltip>
      </Marker>;
    })}
    <MovingTraveler connection={travelingLeg} onComplete={onTravelComplete} />
  </MapContainer>;
}
