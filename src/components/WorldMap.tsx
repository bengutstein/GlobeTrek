"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { cities, getCity } from "@/lib/transport-data";
import type { Connection, GeoPoint } from "@/lib/types";

type WorldMapProps = {
  originId: string;
  destinationId: string;
  currentId: string;
  selectedId: string;
  completedLegs: Connection[];
  previewLeg?: Connection;
  travelingLeg?: Connection;
  onSelectCity: (cityId: string) => void;
};

function markerIcon(kind: "city" | "start" | "current" | "destination" | "selected" | "traveler") {
  const icon = kind === "traveler"
    ? "<span class=\"traveler-glyph\">✦</span>"
    : `<span class="atlas-marker atlas-marker--${kind}"><i></i></span>`;
  return L.divIcon({ className: "atlas-marker-shell", html: icon, iconSize: kind === "traveler" ? [34, 34] : [22, 22], iconAnchor: kind === "traveler" ? [17, 17] : [11, 11] });
}

function MapInteractions({ onSelectCity }: { onSelectCity: (cityId: string) => void }) {
  useMapEvents({
    click(event) {
      let closest: { id: string; distance: number } | undefined;
      for (const city of cities) {
        const point = L.latLng(city.coordinates);
        const distance = event.latlng.distanceTo(point);
        if (!closest || distance < closest.distance) closest = { id: city.id, distance };
      }
      if (closest && closest.distance < 150_000) onSelectCity(closest.id);
    },
  });
  return null;
}

function ChallengeViewport({ originId, destinationId }: { originId: string; destinationId: string }) {
  const map = useMap();

  useEffect(() => {
    const origin = getCity(originId);
    const destination = getCity(destinationId);
    if (!origin || !destination) return;
    const longitudeGap = Math.abs(((destination.coordinates[1] - origin.coordinates[1] + 540) % 360) - 180);
    const latitudeGap = Math.abs(destination.coordinates[0] - origin.coordinates[0]);
    if (longitudeGap < 32 && latitudeGap < 18) {
      map.fitBounds([origin.coordinates, destination.coordinates], { padding: [72, 72], maxZoom: 5, animate: false });
    } else {
      map.setView([16, 0], 2, { animate: false });
    }
  }, [destinationId, map, originId]);

  return null;
}

function MovingTraveler({ connection }: { connection?: Connection }) {
  if (!connection) return null;
  return <TravelerAnimation key={connection.id} connection={connection} />;
}

function TravelerAnimation({ connection }: { connection: Connection }) {
  const [position, setPosition] = useState<GeoPoint>(connection.route[0][0]);

  useEffect(() => {
    let frame = 0;
    const startedAt = performance.now();
    const segments = Array.isArray(connection.route)
      ? connection.route.filter((segment) => Array.isArray(segment) && segment.length >= 2 && segment.every((point) => Array.isArray(point) && point.length === 2 && point.every(Number.isFinite)))
      : [];
    const totalSteps = segments.reduce((total, segment) => total + segment.length - 1, 0);
    if (totalSteps < 1) return;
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
    };
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [connection]);

  if (!position) return null;
  return <Marker position={position} icon={markerIcon("traveler")} zIndexOffset={1200} interactive={false} />;
}

function RouteLines({ legs, previewLeg, travelingLeg }: { legs: Connection[]; previewLeg?: Connection; travelingLeg?: Connection }) {
  const lineOptions = useMemo(() => ({ color: "#315f53", weight: 4, opacity: 0.88, lineCap: "round" as const, lineJoin: "round" as const }), []);

  return <>
    {legs.flatMap((leg, index) => leg.route.map((segment, segmentIndex) => <Polyline key={`${leg.id}-${index}-${segmentIndex}`} positions={segment} pathOptions={{ color: modeColor(leg.mode), weight: 4, opacity: 0.9, lineCap: "round" }} />))}
    {previewLeg?.route.map((segment, index) => <Polyline key={`preview-${index}`} positions={segment} pathOptions={{ ...lineOptions, color: modeColor(previewLeg.mode), dashArray: "8 8", opacity: 0.68 }} />)}
    {travelingLeg?.route.map((segment, index) => <Polyline key={`traveling-${index}`} positions={segment} className="traveling-route" pathOptions={{ color: modeColor(travelingLeg.mode), weight: 5, opacity: 0.96 }} />)}
  </>;
}

function modeColor(mode: Connection["mode"]): string {
  return { walk: "#c47645", drive: "#387b67", fly: "#476f9d", boat: "#238d9a", train: "#b07833" }[mode];
}

export default function WorldMap({ originId, destinationId, currentId, selectedId, completedLegs, previewLeg, travelingLeg, onSelectCity }: WorldMapProps) {
  const origin = getCity(originId);

  return <MapContainer className="world-map" center={origin?.coordinates ?? [18, 0]} zoom={2} minZoom={2} maxZoom={10} scrollWheelZoom zoomControl worldCopyJump>
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
    <ChallengeViewport originId={originId} destinationId={destinationId} />
    <MapInteractions onSelectCity={onSelectCity} />
    <RouteLines legs={completedLegs} previewLeg={previewLeg} travelingLeg={travelingLeg} />
    {cities.map((city) => {
      const kind = city.id === destinationId ? "destination" : city.id === originId ? "start" : city.id === currentId ? "current" : city.id === selectedId ? "selected" : "city";
      return <Marker key={city.id} position={city.coordinates} icon={markerIcon(kind)} eventHandlers={{ click: () => onSelectCity(city.id) }}>
        <Tooltip direction="top" offset={[0, -8]}>{city.name}, {city.country}</Tooltip>
      </Marker>;
    })}
    <MovingTraveler connection={travelingLeg} />
  </MapContainer>;
}